from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.config import settings
from app.models import User, UserSession
from app.schemas import LoginRequest, RegisterRequest, phone_lookup_values
from app.security import (
    hash_password,
    hash_session_token,
    new_session_token,
    verify_password,
)


class DuplicatePhoneError(Exception):
    pass


class InvalidReferralCodeError(Exception):
    pass


def register_user(db: Session, request: RegisterRequest) -> tuple[User, str]:
    phone_values = phone_lookup_values(request.phone)
    existing_user_id = db.scalar(
        select(User.id).where(User.phone.in_(phone_values))
    )
    if existing_user_id is not None:
        raise DuplicatePhoneError

    referrer = None
    if request.referral_code is not None:
        referrer = db.scalar(
            select(User).where(User.own_referral_code == request.referral_code)
        )
        if referrer is None:
            raise InvalidReferralCodeError

    user = User(
        full_name=request.full_name,
        phone=request.phone,
        referral_code=request.referral_code,
        referred_by_user_id=referrer.id if referrer is not None else None,
        password_hash=hash_password(request.password),
        selected_products=request.selected_products,
    )
    token = new_session_token()
    session = UserSession(
        user=user,
        token_hash=hash_session_token(token),
        expires_at=datetime.now(timezone.utc)
        + timedelta(seconds=settings.session_ttl_seconds),
    )
    db.add(user)
    db.add(session)

    try:
        db.flush()
        user.own_referral_code = f"CH{user.id:02d}"
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        existing_user_id = db.scalar(
            select(User.id).where(User.phone.in_(phone_values))
        )
        if existing_user_id is not None:
            raise DuplicatePhoneError from exc
        raise

    db.refresh(user)
    return user, token


def authenticate_user(
    db: Session,
    request: LoginRequest,
) -> tuple[User, str] | None:
    users = db.scalars(
        select(User)
        .where(User.phone.in_(phone_lookup_values(request.phone)))
        .limit(2)
    ).all()
    if len(users) != 1:
        return None

    user = users[0]
    if not verify_password(request.password, user.password_hash):
        return None

    token = new_session_token()
    db.add(
        UserSession(
            user=user,
            token_hash=hash_session_token(token),
            expires_at=datetime.now(timezone.utc)
            + timedelta(seconds=settings.session_ttl_seconds),
        )
    )
    db.commit()
    return user, token


def get_user_for_session(db: Session, token: str) -> User | None:
    user_session = db.scalar(
        select(UserSession)
        .options(joinedload(UserSession.user))
        .where(
            UserSession.token_hash == hash_session_token(token),
            UserSession.expires_at > datetime.now(timezone.utc),
        )
    )
    return user_session.user if user_session is not None else None


def revoke_session(db: Session, token: str) -> None:
    user_session = db.scalar(
        select(UserSession).where(
            UserSession.token_hash == hash_session_token(token)
        )
    )
    if user_session is not None:
        db.delete(user_session)
        db.commit()
