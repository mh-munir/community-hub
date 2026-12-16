import logging
import secrets
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from math import ceil

from fastapi import Depends, FastAPI, Header, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, literal, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session, aliased

from app.config import settings
from app.auth_service import (
    DuplicatePhoneError,
    InvalidReferralCodeError,
    authenticate_user,
    get_user_for_session,
    register_user,
    revoke_session,
)
from app.database import (
    Base,
    check_database_connection,
    engine,
    ensure_purchase_order_review_note_column,
    ensure_referral_columns,
    ensure_user_member_type_column,
    ensure_wallet_balance_column,
    get_db,
)
from app.models import PurchaseOrder, ReferralCommission, User
from app.schemas import (
    AdminOrderResponse,
    AuthResponse,
    CreatePurchaseOrderRequest,
    DirectReferralActivationResponse,
    LoginRequest,
    PaymentConfigResponse,
    PublicStatsResponse,
    PurchaseOrderResponse,
    ReferralGenerationResponse,
    ReferralNetworkMemberResponse,
    ReferralNetworkResponse,
    ReferralSummaryResponse,
    RegisterRequest,
    RejectOrderRequest,
    UserResponse,
)
from app.security import SESSION_COOKIE_NAME

ACTIVATION_PRICE = Decimal("350.00")
ACTIVATION_WINDOW_DAYS = 30
SHARE_AND_EARN_REQUIRED_ACTIVATIONS = 3
SHOP_PRODUCT_PRICES = {
    "Botanical Skincare Set": Decimal("300.00"),
    "Moisturizer & Serum Set": Decimal("250.00"),
    "Natural Body Care Set": Decimal("200.00"),
    "Daily Skincare Set": Decimal("350.00"),
    "Botanical Cleanser Set": Decimal("250.00"),
    "Hydration Boost Set": Decimal("300.00"),
    "Natural Care Essentials": Decimal("350.00"),
    "Everyday Moisturizer Set": Decimal("200.00"),
}
GENERATION_REWARDS = (
    Decimal("12.00"),
    Decimal("10.00"),
    Decimal("8.00"),
    Decimal("6.00"),
    Decimal("4.00"),
    Decimal("2.00"),
    Decimal("1.00"),
    Decimal("1.00"),
    Decimal("1.00"),
    Decimal("1.00"),
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncGenerator[None, None]:
    Base.metadata.create_all(bind=engine)
    ensure_wallet_balance_column(engine)
    ensure_user_member_type_column(engine)
    ensure_referral_columns(engine)
    ensure_purchase_order_review_note_column(engine)
    yield


app = FastAPI(title="Community Hub API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        max_age=settings.session_ttl_seconds,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get(SESSION_COOKIE_NAME)
    if token is None:
        raise HTTPException(status_code=401, detail="Please log in to continue.")

    user = get_user_for_session(db, token)
    if user is None:
        raise HTTPException(status_code=401, detail="Your session has expired.")
    return user


def require_admin_review_token(
    x_admin_token: str | None = Header(default=None),
) -> None:
    configured_token = settings.admin_review_token
    if not configured_token:
        raise HTTPException(
            status_code=503,
            detail="Admin review is not configured.",
        )
    if x_admin_token is None or not secrets.compare_digest(
        x_admin_token,
        configured_token,
    ):
        raise HTTPException(status_code=401, detail="Invalid admin review token.")


def member_id(user_id: int) -> str:
    return f"CH{user_id:02d}"


def get_order_amount(
    payload: CreatePurchaseOrderRequest,
    user: User,
) -> tuple[Decimal, list[dict[str, object]]]:
    if payload.order_type == "activation":
        return ACTIVATION_PRICE, [
            {
                "name": "Activation Plan",
                "quantity": 1,
                "unit_price": str(ACTIVATION_PRICE),
                "selected_products": user.selected_products,
            }
        ]

    items: list[dict[str, object]] = []
    total = Decimal("0.00")
    for item in payload.items:
        unit_price = SHOP_PRODUCT_PRICES.get(item.name)
        if unit_price is None:
            raise HTTPException(status_code=422, detail="Choose a valid shop product.")
        total += unit_price * item.quantity
        items.append(
            {
                "name": item.name,
                "quantity": item.quantity,
                "unit_price": str(unit_price),
            }
        )
    return total, items


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "Community Hub API"}


@app.get("/api/health")
def health() -> dict[str, str]:
    try:
        check_database_connection()
    except SQLAlchemyError as exc:
        logger.exception("Database health check failed")
        raise HTTPException(
            status_code=503,
            detail="Database unavailable",
        ) from exc

    return {"status": "ok", "database": "connected"}


@app.get("/api/public/stats", response_model=PublicStatsResponse)
def public_stats(db: Session = Depends(get_db)) -> PublicStatsResponse:
    total_users = db.scalar(select(func.count(User.id))) or 0
    now = datetime.now(timezone.utc)
    active_users = (
        db.scalar(
            select(func.count(func.distinct(PurchaseOrder.user_id))).where(
                PurchaseOrder.order_type == "activation",
                PurchaseOrder.status == "approved",
                PurchaseOrder.reviewed_at >= now
                - timedelta(days=ACTIVATION_WINDOW_DAYS),
                PurchaseOrder.reviewed_at <= now,
            )
        )
        or 0
    )
    total_chp_members = (
        db.scalar(
            select(func.count(User.id)).where(User.member_type == "chp")
        )
        or 0
    )
    return PublicStatsResponse(
        total_users=total_users,
        active_users=active_users,
        total_chp_members=total_chp_members,
    )


@app.post("/api/auth/register", response_model=AuthResponse, status_code=201)
def register(
    payload: RegisterRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    try:
        user, token = register_user(db, payload)
    except DuplicatePhoneError as exc:
        raise HTTPException(
            status_code=409,
            detail="An account with this phone number already exists.",
        ) from exc
    except InvalidReferralCodeError as exc:
        raise HTTPException(
            status_code=422,
            detail="The referral code is invalid.",
        ) from exc

    set_session_cookie(response, token)
    return AuthResponse(user=UserResponse.model_validate(user))


@app.post("/api/auth/login", response_model=AuthResponse)
def login(
    payload: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    result = authenticate_user(db, payload)
    if result is None:
        raise HTTPException(
            status_code=401,
            detail="Phone number or password is incorrect.",
        )

    user, token = result
    set_session_cookie(response, token)
    return AuthResponse(user=UserResponse.model_validate(user))


@app.get("/api/auth/me", response_model=UserResponse)
def current_user(user: User = Depends(get_current_user)) -> UserResponse:
    return UserResponse.model_validate(user)


@app.post("/api/auth/logout")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    token = request.cookies.get(SESSION_COOKIE_NAME)
    if token is not None:
        revoke_session(db, token)
    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )
    return {"status": "logged out"}


@app.get("/api/payments/config", response_model=PaymentConfigResponse)
def payment_config() -> PaymentConfigResponse:
    return PaymentConfigResponse(
        bkash_number=settings.bkash_payment_number.strip() or None,
        nagad_number=settings.nagad_payment_number.strip() or None,
        activation_price=ACTIVATION_PRICE,
        shop_products=SHOP_PRODUCT_PRICES,
    )


@app.post(
    "/api/orders",
    response_model=PurchaseOrderResponse,
    status_code=201,
)
def create_purchase_order(
    payload: CreatePurchaseOrderRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PurchaseOrderResponse:
    payment_number = (
        settings.bkash_payment_number
        if payload.payment_method == "bkash"
        else settings.nagad_payment_number
    )
    if not payment_number.strip():
        raise HTTPException(
            status_code=503,
            detail=f"{payload.payment_method.title()} payments are not configured.",
        )

    amount, items = get_order_amount(payload, user)
    order = PurchaseOrder(
        user_id=user.id,
        order_type=payload.order_type,
        items=items,
        total_amount=amount,
        status="pending_review",
        payment_method=payload.payment_method,
        transaction_id=payload.transaction_id,
    )
    db.add(order)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="This transaction ID has already been submitted.",
        ) from exc
    db.refresh(order)
    return PurchaseOrderResponse.model_validate(order)


@app.get("/api/orders/me", response_model=list[PurchaseOrderResponse])
def my_purchase_orders(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[PurchaseOrderResponse]:
    orders = db.scalars(
        select(PurchaseOrder)
        .where(PurchaseOrder.user_id == user.id)
        .order_by(PurchaseOrder.created_at.desc())
    ).all()
    return [PurchaseOrderResponse.model_validate(order) for order in orders]


@app.get("/api/referrals/me", response_model=ReferralSummaryResponse)
def referral_summary(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ReferralSummaryResponse:
    generation_counts: list[int] = []
    frontier = [user.id]
    for _ in GENERATION_REWARDS:
        children = db.scalars(
            select(User.id).where(User.referred_by_user_id.in_(frontier))
        ).all()
        generation_counts.append(len(children))
        frontier = list(children)

    direct_referral_users = db.scalars(
        select(User)
        .where(User.referred_by_user_id == user.id)
        .order_by(User.id)
    ).all()
    latest_activations: dict[int, datetime | None] = {}
    if direct_referral_users:
        latest_activations = dict(
            db.execute(
                select(
                    PurchaseOrder.user_id,
                    func.max(PurchaseOrder.reviewed_at),
                )
                .where(
                    PurchaseOrder.user_id.in_(
                        [referral.id for referral in direct_referral_users]
                    ),
                    PurchaseOrder.order_type == "activation",
                    PurchaseOrder.status == "approved",
                )
                .group_by(PurchaseOrder.user_id)
            ).all()
        )

    now = datetime.now(timezone.utc)
    direct_referral_activations: list[DirectReferralActivationResponse] = []
    for referral in direct_referral_users:
        latest_activation = latest_activations.get(referral.id)
        if latest_activation is not None:
            if latest_activation.tzinfo is None:
                latest_activation = latest_activation.replace(tzinfo=timezone.utc)
            else:
                latest_activation = latest_activation.astimezone(timezone.utc)
        expires_at = (
            latest_activation + timedelta(days=ACTIVATION_WINDOW_DAYS)
            if latest_activation is not None
            else None
        )
        is_active = (
            latest_activation is not None
            and expires_at is not None
            and latest_activation <= now < expires_at
        )
        days_remaining = (
            max(0, ceil((expires_at - now).total_seconds() / 86400))
            if expires_at is not None
            else None
        )
        direct_referral_activations.append(
            DirectReferralActivationResponse(
                member_id=member_id(referral.id),
                latest_activation_at=latest_activation,
                expires_at=expires_at,
                days_remaining=days_remaining,
                is_active=is_active,
            )
        )
    activated_direct_referrals = sum(
        activation.is_active for activation in direct_referral_activations
    )

    earnings = db.execute(
        select(
            ReferralCommission.generation,
            func.sum(ReferralCommission.amount),
        )
        .where(ReferralCommission.user_id == user.id)
        .group_by(ReferralCommission.generation)
    ).all()
    earnings_by_generation = {
        generation: amount for generation, amount in earnings
    }
    generations = [
        ReferralGenerationResponse(
            generation=index,
            member_count=count,
            earnings=earnings_by_generation.get(index, Decimal("0.00")),
        )
        for index, count in enumerate(generation_counts, start=1)
    ]
    return ReferralSummaryResponse(
        referral_code=user.own_referral_code or member_id(user.id),
        direct_referrals=generation_counts[0],
        activation_window_days=ACTIVATION_WINDOW_DAYS,
        direct_referral_activations=direct_referral_activations,
        activated_direct_referrals=activated_direct_referrals,
        required_activated_direct_referrals=SHARE_AND_EARN_REQUIRED_ACTIVATIONS,
        share_and_earn_enabled=(
            activated_direct_referrals >= SHARE_AND_EARN_REQUIRED_ACTIVATIONS
        ),
        total_earnings=sum(
            (generation.earnings for generation in generations),
            start=Decimal("0.00"),
        ),
        generations=generations,
    )


@app.get("/api/referrals/network", response_model=ReferralNetworkResponse)
def referral_network(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ReferralNetworkResponse:
    tree = (
        select(
            User.id.label("user_id"),
            User.referred_by_user_id.label("parent_user_id"),
            literal(1).label("generation"),
        )
        .where(User.referred_by_user_id == user.id)
        .cte(name="referral_network", recursive=True)
    )
    child_user = aliased(User)
    tree = tree.union_all(
        select(
            child_user.id.label("user_id"),
            child_user.referred_by_user_id.label("parent_user_id"),
            (tree.c.generation + 1).label("generation"),
        )
        .join(tree, child_user.referred_by_user_id == tree.c.user_id)
        .where(tree.c.generation < len(GENERATION_REWARDS))
    )

    rows = db.execute(
        select(tree.c.user_id, tree.c.parent_user_id, tree.c.generation).order_by(
            tree.c.generation,
            tree.c.parent_user_id,
            tree.c.user_id,
        )
    ).all()
    children_by_parent: dict[int, list[int]] = {}
    for member_user_id, parent_user_id, _ in rows:
        children_by_parent.setdefault(parent_user_id, []).append(member_user_id)

    def build_member(member_user_id: int) -> ReferralNetworkMemberResponse:
        children = children_by_parent.get(member_user_id, [])
        return ReferralNetworkMemberResponse(
            member_id=member_id(member_user_id),
            direct_referrals=len(children),
            children=[build_member(child_id) for child_id in children],
        )

    members = [build_member(member_id) for member_id in children_by_parent.get(user.id, [])]
    return ReferralNetworkResponse(
        total_team_members=len(rows),
        direct_referrals=len(members),
        members=members,
    )


@app.get(
    "/api/admin/orders",
    response_model=list[AdminOrderResponse],
    dependencies=[Depends(require_admin_review_token)],
)
def pending_purchase_orders(db: Session = Depends(get_db)) -> list[AdminOrderResponse]:
    orders = db.scalars(
        select(PurchaseOrder)
        .where(PurchaseOrder.status == "pending_review")
        .order_by(PurchaseOrder.created_at.asc())
    ).all()
    return [
        AdminOrderResponse(
            **PurchaseOrderResponse.model_validate(order).model_dump(),
            user_id=order.user_id,
            member_id=member_id(order.user.id),
            full_name=order.user.full_name,
            phone=order.user.phone,
        )
        for order in orders
    ]


@app.post(
    "/api/admin/orders/{order_id}/approve",
    response_model=AdminOrderResponse,
    dependencies=[Depends(require_admin_review_token)],
)
def approve_purchase_order(
    order_id: int,
    db: Session = Depends(get_db),
) -> AdminOrderResponse:
    order = db.scalar(
        select(PurchaseOrder)
        .where(PurchaseOrder.id == order_id)
        .with_for_update()
    )
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found.")
    if order.status != "pending_review":
        raise HTTPException(status_code=409, detail="Order is no longer pending review.")

    buyer = db.get(User, order.user_id)
    if buyer is None:
        raise HTTPException(status_code=404, detail="Order owner not found.")

    parent_id = buyer.referred_by_user_id
    for generation, reward in enumerate(GENERATION_REWARDS, start=1):
        if parent_id is None:
            break
        sponsor = db.scalar(
            select(User).where(User.id == parent_id).with_for_update()
        )
        if sponsor is None:
            break
        sponsor.wallet_balance += reward
        db.add(
            ReferralCommission(
                user_id=sponsor.id,
                source_user_id=buyer.id,
                order_id=order.id,
                generation=generation,
                amount=reward,
            )
        )
        parent_id = sponsor.referred_by_user_id

    order.status = "approved"
    order.reviewed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(order)
    return AdminOrderResponse(
        **PurchaseOrderResponse.model_validate(order).model_dump(),
        user_id=order.user_id,
        member_id=member_id(buyer.id),
        full_name=buyer.full_name,
        phone=buyer.phone,
    )


@app.post(
    "/api/admin/orders/{order_id}/reject",
    response_model=AdminOrderResponse,
    dependencies=[Depends(require_admin_review_token)],
)
def reject_purchase_order(
    order_id: int,
    payload: RejectOrderRequest,
    db: Session = Depends(get_db),
) -> AdminOrderResponse:
    order = db.scalar(
        select(PurchaseOrder)
        .where(PurchaseOrder.id == order_id)
        .with_for_update()
    )
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found.")
    if order.status != "pending_review":
        raise HTTPException(status_code=409, detail="Order is no longer pending review.")

    buyer = db.get(User, order.user_id)
    if buyer is None:
        raise HTTPException(status_code=404, detail="Order owner not found.")

    order.status = "rejected"
    order.review_note = payload.reason
    order.reviewed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(order)
    return AdminOrderResponse(
        **PurchaseOrderResponse.model_validate(order).model_dump(),
        user_id=order.user_id,
        member_id=member_id(buyer.id),
        full_name=buyer.full_name,
        phone=buyer.phone,
    )
