import logging
import os
import tempfile
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from math import ceil
from pathlib import Path
from typing import Literal
from uuid import uuid4

from fastapi import Depends, FastAPI, File, HTTPException, Query, Request, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import func, literal, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session, aliased

from app.config import settings
from app.content_service import get_homepage_content, initialize_homepage_content
from app.admin_service import (
    AdminAccountNotFoundError,
    DuplicateAdminEmailError,
    ProtectedSuperAdminError,
    authenticate_admin,
    bootstrap_super_admin,
    create_admin_account,
    get_admin_for_session,
    list_admin_accounts,
    revoke_admin_session,
    set_admin_active,
)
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
    ensure_catalog_product_cost_and_discount_columns,
    ensure_catalog_product_secondary_image_column,
    ensure_referral_columns,
    ensure_user_member_type_column,
    ensure_wallet_balance_column,
    get_db,
    SessionLocal,
)
from app.models import (
    AdminAccount,
    CatalogProduct,
    PurchaseOrder,
    ReferralCommission,
    SiteContent,
    User,
)
from app.schemas import (
    AdminAccountResponse,
    AdminAuthResponse,
    AdminLoginRequest,
    AdminOverviewResponse,
    AdminStatusRequest,
    AdminOrderResponse,
    AuthResponse,
    CatalogProductCreate,
    CatalogProductResponse,
    CatalogProductUpdate,
    CreatePurchaseOrderRequest,
    CreateAdminRequest,
    DirectReferralActivationResponse,
    LoginRequest,
    HomepageContent,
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
    UploadedImageResponse,
)
from app.security import ADMIN_SESSION_COOKIE_NAME, SESSION_COOKIE_NAME

ACTIVATION_WINDOW_DAYS = 30
SHARE_AND_EARN_REQUIRED_ACTIVATIONS = 3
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


def resolve_media_directory() -> Path:
    configured_dir = os.getenv("MEDIA_DIR")
    if configured_dir:
        media_dir = Path(configured_dir)
    elif os.getenv("VERCEL"):
        media_dir = Path(tempfile.gettempdir()) / "community-hub-media"
    else:
        media_dir = Path(__file__).resolve().parents[1] / "media"

    media_dir.mkdir(parents=True, exist_ok=True)
    return media_dir


MEDIA_DIR = resolve_media_directory()
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
IMAGE_FORMATS = {
    b"\xff\xd8\xff": ".jpg",
    b"\x89PNG\r\n\x1a\n": ".png",
}


def image_extension(contents: bytes) -> str | None:
    for signature, extension in IMAGE_FORMATS.items():
        if contents.startswith(signature):
            return extension
    if (
        len(contents) >= 12
        and contents.startswith(b"RIFF")
        and contents[8:12] == b"WEBP"
    ):
        return ".webp"
    return None


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncGenerator[None, None]:
    Base.metadata.create_all(bind=engine)
    ensure_wallet_balance_column(engine)
    ensure_user_member_type_column(engine)
    ensure_referral_columns(engine)
    ensure_purchase_order_review_note_column(engine)
    ensure_catalog_product_cost_and_discount_columns(engine)
    ensure_catalog_product_secondary_image_column(engine)
    with SessionLocal() as db:
        initialize_homepage_content(db)
        bootstrap_super_admin(
            db,
            settings.super_admin_email,
            settings.super_admin_password.get_secret_value(),
            settings.super_admin_name,
        )
    yield


app = FastAPI(title="Community Hub API", version="0.1.0", lifespan=lifespan)
app.mount("/media", StaticFiles(directory=str(MEDIA_DIR)), name="media")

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


def set_admin_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=ADMIN_SESSION_COOKIE_NAME,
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


def get_current_admin(
    request: Request,
    db: Session = Depends(get_db),
) -> AdminAccount:
    token = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)
    if token is None:
        raise HTTPException(status_code=401, detail="Admin login is required.")

    admin = get_admin_for_session(db, token)
    if admin is None:
        raise HTTPException(status_code=401, detail="Admin session has expired.")
    return admin


def require_super_admin(
    admin: AdminAccount = Depends(get_current_admin),
) -> AdminAccount:
    if admin.role != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Super-admin access is required for this action.",
        )
    return admin


def member_id(user_id: int) -> str:
    return f"CH{user_id:02d}"


def get_order_amount(
    payload: CreatePurchaseOrderRequest,
    user: User,
    db: Session,
) -> tuple[Decimal, list[dict[str, object]]]:
    if payload.order_type == "activation":
        activation_price = get_homepage_content(db).activation.price
        return activation_price, [
            {
                "name": "Activation Plan",
                "quantity": 1,
                "unit_price": str(activation_price),
                "selected_products": user.selected_products,
            }
        ]

    items: list[dict[str, object]] = []
    total = Decimal("0.00")
    product_names = [item.name for item in payload.items]
    products = db.scalars(
        select(CatalogProduct).where(
            CatalogProduct.category == "shop",
            CatalogProduct.is_active.is_(True),
            CatalogProduct.name.in_(product_names),
        )
    ).all()
    products_by_name = {product.name: product for product in products}
    for item in payload.items:
        product = products_by_name.get(item.name)
        if product is None:
            raise HTTPException(status_code=422, detail="Choose a valid shop product.")
        unit_price = max(
            Decimal("0.00"),
            product.price - product.discount_amount,
        )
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


@app.get("/api/public/homepage", response_model=HomepageContent)
def public_homepage_content(db: Session = Depends(get_db)) -> HomepageContent:
    try:
        return get_homepage_content(db)
    except LookupError as exc:
        raise HTTPException(
            status_code=503,
            detail="Homepage content is not available.",
        ) from exc


@app.get("/api/public/products", response_model=list[CatalogProductResponse])
def public_products(
    category: Literal["activation", "shop"] | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[CatalogProductResponse]:
    statement = select(CatalogProduct).where(CatalogProduct.is_active.is_(True))
    if category is not None:
        statement = statement.where(CatalogProduct.category == category)
    products = db.scalars(
        statement.order_by(CatalogProduct.sort_order, CatalogProduct.id)
    ).all()
    return [CatalogProductResponse.model_validate(product) for product in products]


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
    available_products = set(
        db.scalars(
            select(CatalogProduct.name).where(
                CatalogProduct.category == "activation",
                CatalogProduct.is_active.is_(True),
                CatalogProduct.name.in_(payload.selected_products),
            )
        ).all()
    )
    if available_products != set(payload.selected_products):
        raise HTTPException(
            status_code=422,
            detail="Choose two available activation products.",
        )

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
def payment_config(db: Session = Depends(get_db)) -> PaymentConfigResponse:
    activation_price = get_homepage_content(db).activation.price
    shop_products = db.scalars(
        select(CatalogProduct)
        .where(
            CatalogProduct.category == "shop",
            CatalogProduct.is_active.is_(True),
        )
        .order_by(CatalogProduct.sort_order, CatalogProduct.id)
    ).all()
    return PaymentConfigResponse(
        bkash_number=settings.bkash_payment_number.strip() or None,
        nagad_number=settings.nagad_payment_number.strip() or None,
        activation_price=activation_price,
        shop_products={
            product.name: max(
                Decimal("0.00"),
                product.price - product.discount_amount,
            )
            for product in shop_products
        },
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

    amount, items = get_order_amount(payload, user, db)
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


@app.post("/api/admin/auth/login", response_model=AdminAuthResponse)
def admin_login(
    payload: AdminLoginRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AdminAuthResponse:
    result = authenticate_admin(db, payload)
    if result is None:
        raise HTTPException(
            status_code=401,
            detail="Email or password is incorrect.",
        )

    admin, token = result
    set_admin_session_cookie(response, token)
    return AdminAuthResponse(admin=AdminAccountResponse.model_validate(admin))


@app.get("/api/admin/auth/me", response_model=AdminAccountResponse)
def current_admin(
    admin: AdminAccount = Depends(get_current_admin),
) -> AdminAccountResponse:
    return AdminAccountResponse.model_validate(admin)


@app.post("/api/admin/auth/logout")
def admin_logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    token = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)
    if token is not None:
        revoke_admin_session(db, token)
    response.delete_cookie(
        key=ADMIN_SESSION_COOKIE_NAME,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )
    return {"status": "logged out"}


@app.get(
    "/api/admin/overview",
    response_model=AdminOverviewResponse,
    dependencies=[Depends(get_current_admin)],
)
def admin_overview(db: Session = Depends(get_db)) -> AdminOverviewResponse:
    total_users = db.scalar(select(func.count(User.id))) or 0
    total_activation_sales = db.scalar(
        select(func.count(PurchaseOrder.id)).where(
            PurchaseOrder.order_type == "activation",
            PurchaseOrder.status == "approved",
        )
    ) or 0
    activation_sales_value = db.scalar(
        select(func.coalesce(func.sum(PurchaseOrder.total_amount), 0)).where(
            PurchaseOrder.order_type == "activation",
            PurchaseOrder.status == "approved",
        )
    ) or Decimal("0.00")
    total_chp = db.scalar(
        select(func.count(User.id)).where(User.member_type == "chp")
    ) or 0
    total_chp_investment = db.scalar(
        select(func.coalesce(func.sum(PurchaseOrder.total_amount), 0))
        .join(User, PurchaseOrder.user_id == User.id)
        .where(
            User.member_type == "chp",
            PurchaseOrder.order_type == "activation",
            PurchaseOrder.status == "approved",
        )
    ) or Decimal("0.00")
    shop_products = db.scalar(
        select(func.count(CatalogProduct.id)).where(
            CatalogProduct.category == "shop",
            CatalogProduct.is_active.is_(True),
        )
    ) or 0
    shop_product_sales_value = db.scalar(
        select(func.coalesce(func.sum(PurchaseOrder.total_amount), 0)).where(
            PurchaseOrder.order_type == "shop",
            PurchaseOrder.status == "approved",
        )
    ) or Decimal("0.00")
    total_investment = db.scalar(
        select(func.coalesce(func.sum(CatalogProduct.cost_price), 0)).where(
            CatalogProduct.is_active.is_(True)
        )
    ) or Decimal("0.00")
    pending_orders = db.scalar(
        select(func.count(PurchaseOrder.id)).where(
            PurchaseOrder.status == "pending_review"
        )
    ) or 0
    approved_orders = db.scalar(
        select(func.count(PurchaseOrder.id)).where(
            PurchaseOrder.status == "approved"
        )
    ) or 0
    rejected_orders = db.scalar(
        select(func.count(PurchaseOrder.id)).where(
            PurchaseOrder.status == "rejected"
        )
    ) or 0
    approved_order_value = db.scalar(
        select(func.coalesce(func.sum(PurchaseOrder.total_amount), 0)).where(
            PurchaseOrder.status == "approved"
        )
    ) or Decimal("0.00")
    active_admins = db.scalar(
        select(func.count(AdminAccount.id)).where(AdminAccount.is_active.is_(True))
    ) or 0
    return AdminOverviewResponse(
        total_users=total_users,
        total_activation_sales=total_activation_sales,
        activation_sales_value=activation_sales_value,
        total_chp=total_chp,
        total_chp_investment=total_chp_investment,
        shop_products=shop_products,
        shop_product_sales_value=shop_product_sales_value,
        total_investment=total_investment,
        pending_orders=pending_orders,
        approved_orders=approved_orders,
        rejected_orders=rejected_orders,
        approved_order_value=approved_order_value,
        active_admins=active_admins,
    )


@app.get(
    "/api/admin/homepage",
    response_model=HomepageContent,
    dependencies=[Depends(get_current_admin)],
)
def admin_homepage_content(db: Session = Depends(get_db)) -> HomepageContent:
    try:
        return get_homepage_content(db)
    except LookupError as exc:
        raise HTTPException(
            status_code=503,
            detail="Homepage content is not available.",
        ) from exc


@app.put(
    "/api/admin/homepage",
    response_model=HomepageContent,
    dependencies=[Depends(get_current_admin)],
)
def update_homepage_content(
    payload: HomepageContent,
    db: Session = Depends(get_db),
) -> HomepageContent:
    record = db.get(SiteContent, 1)
    if record is None:
        record = SiteContent(id=1, content=payload.model_dump(mode="json"))
        db.add(record)
    else:
        record.content = payload.model_dump(mode="json")
    db.commit()
    db.refresh(record)
    return HomepageContent.model_validate(record.content)


@app.get(
    "/api/admin/products",
    response_model=list[CatalogProductResponse],
    dependencies=[Depends(get_current_admin)],
)
def admin_products(
    category: Literal["activation", "shop"] = Query(...),
    db: Session = Depends(get_db),
) -> list[CatalogProductResponse]:
    products = db.scalars(
        select(CatalogProduct)
        .where(CatalogProduct.category == category)
        .order_by(CatalogProduct.sort_order, CatalogProduct.id)
    ).all()
    return [CatalogProductResponse.model_validate(product) for product in products]


@app.post(
    "/api/admin/products",
    response_model=CatalogProductResponse,
    status_code=201,
    dependencies=[Depends(get_current_admin)],
)
def create_catalog_product(
    payload: CatalogProductCreate,
    db: Session = Depends(get_db),
) -> CatalogProductResponse:
    product = CatalogProduct(**payload.model_dump())
    db.add(product)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A product with this name already exists in this catalog.",
        ) from exc
    db.refresh(product)
    return CatalogProductResponse.model_validate(product)


@app.patch(
    "/api/admin/products/{product_id}",
    response_model=CatalogProductResponse,
    dependencies=[Depends(get_current_admin)],
)
def update_catalog_product(
    product_id: int,
    payload: CatalogProductUpdate,
    db: Session = Depends(get_db),
) -> CatalogProductResponse:
    product = db.get(CatalogProduct, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")

    updates = payload.model_dump(exclude_unset=True)
    next_price = updates.get("price", product.price)
    next_discount = updates.get("discount_amount", product.discount_amount)
    if next_discount > next_price:
        raise HTTPException(
            status_code=422,
            detail="Discount cannot be greater than the selling price.",
        )

    for field_name, value in updates.items():
        setattr(product, field_name, value)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A product with this name already exists in this catalog.",
        ) from exc
    db.refresh(product)
    return CatalogProductResponse.model_validate(product)


@app.delete(
    "/api/admin/products/{product_id}",
    dependencies=[Depends(get_current_admin)],
)
def delete_catalog_product(
    product_id: int,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    product = db.get(CatalogProduct, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")
    db.delete(product)
    db.commit()
    return {"status": "deleted"}


@app.post(
    "/api/admin/uploads",
    response_model=UploadedImageResponse,
    status_code=201,
    dependencies=[Depends(get_current_admin)],
)
async def upload_admin_image(
    file: UploadFile = File(...),
) -> UploadedImageResponse:
    contents = await file.read(MAX_IMAGE_SIZE_BYTES + 1)
    await file.close()
    if len(contents) > MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(status_code=413, detail="Image must be 5 MB or smaller.")

    extension = image_extension(contents)
    if extension is None:
        raise HTTPException(
            status_code=415,
            detail="Upload a valid JPEG, PNG, or WebP image.",
        )

    filename = f"{uuid4().hex}{extension}"
    (MEDIA_DIR / filename).write_bytes(contents)
    return UploadedImageResponse(url=f"/media/{filename}")


@app.get(
    "/api/admin/team",
    response_model=list[AdminAccountResponse],
    dependencies=[Depends(require_super_admin)],
)
def admin_team(db: Session = Depends(get_db)) -> list[AdminAccountResponse]:
    return [
        AdminAccountResponse.model_validate(admin)
        for admin in list_admin_accounts(db)
    ]


@app.post(
    "/api/admin/team",
    response_model=AdminAccountResponse,
    status_code=201,
)
def add_admin_to_team(
    payload: CreateAdminRequest,
    current_admin: AdminAccount = Depends(require_super_admin),
    db: Session = Depends(get_db),
) -> AdminAccountResponse:
    try:
        admin = create_admin_account(db, payload, current_admin.id)
    except DuplicateAdminEmailError as exc:
        raise HTTPException(
            status_code=409,
            detail="An admin account with this email already exists.",
        ) from exc
    return AdminAccountResponse.model_validate(admin)


@app.patch(
    "/api/admin/team/{admin_id}",
    response_model=AdminAccountResponse,
)
def update_admin_status(
    admin_id: int,
    payload: AdminStatusRequest,
    _: AdminAccount = Depends(require_super_admin),
    db: Session = Depends(get_db),
) -> AdminAccountResponse:
    try:
        admin = set_admin_active(db, admin_id, payload.is_active)
    except AdminAccountNotFoundError as exc:
        raise HTTPException(status_code=404, detail="Admin account not found.") from exc
    except ProtectedSuperAdminError as exc:
        raise HTTPException(
            status_code=409,
            detail="Super-admin access cannot be changed here.",
        ) from exc
    return AdminAccountResponse.model_validate(admin)


@app.get(
    "/api/admin/orders",
    response_model=list[AdminOrderResponse],
    dependencies=[Depends(get_current_admin)],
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
    dependencies=[Depends(get_current_admin)],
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
    dependencies=[Depends(get_current_admin)],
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
