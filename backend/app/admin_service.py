from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.config import settings
from app.models import AdminAccount, AdminSession
from app.schemas import AdminLoginRequest, CreateAdminRequest
from app.security import hash_password, hash_session_token, new_session_token, verify_password


class DuplicateAdminEmailError(Exception):
    pass


class AdminAccountNotFoundError(Exception):
    pass


class ProtectedSuperAdminError(Exception):
    pass


def bootstrap_super_admin(
    db: Session,
    email: str,
    password: str,
    full_name: str,
) -> AdminAccount | None:
    if not email and not password:
        return None
    if not email or not password:
        raise ValueError("Both super admin email and password are required.")

    normalized_email = email.strip().lower()
    existing = db.scalar(
        select(AdminAccount).where(AdminAccount.email == normalized_email)
    )
    if existing is not None:
        if existing.role != "super_admin" or not existing.is_active:
            raise ValueError(
                "The configured super admin email is already assigned to an "
                "inactive or non-super-admin account."
            )
        return existing

    existing_super_admin = db.scalar(
        select(AdminAccount.id).where(AdminAccount.role == "super_admin")
    )
    if existing_super_admin is not None:
        raise ValueError(
            "A super admin already exists. Keep SUPER_ADMIN_EMAIL unchanged."
        )

    admin = AdminAccount(
        email=normalized_email,
        full_name=full_name.strip() or "Community Hub Super Admin",
        password_hash=hash_password(password),
        role="super_admin",
        is_active=True,
    )
    db.add(admin)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        existing = db.scalar(
            select(AdminAccount).where(AdminAccount.email == normalized_email)
        )
        if existing is not None and existing.role == "super_admin" and existing.is_active:
            return existing
        raise
    db.refresh(admin)
    return admin


def authenticate_admin(
    db: Session,
    request: AdminLoginRequest,
) -> tuple[AdminAccount, str] | None:
    admin = db.scalar(
        select(AdminAccount).where(AdminAccount.email == request.email)
    )
    if (
        admin is None
        or not admin.is_active
        or admin.role not in {"admin", "super_admin"}
        or not verify_password(request.password, admin.password_hash)
    ):
        return None

    token = new_session_token()
    db.add(
        AdminSession(
            admin=admin,
            token_hash=hash_session_token(token),
            expires_at=datetime.now(timezone.utc)
            + timedelta(seconds=settings.session_ttl_seconds),
        )
    )
    db.commit()
    return admin, token


def get_admin_for_session(db: Session, token: str) -> AdminAccount | None:
    admin_session = db.scalar(
        select(AdminSession)
        .options(joinedload(AdminSession.admin))
        .where(
            AdminSession.token_hash == hash_session_token(token),
            AdminSession.expires_at > datetime.now(timezone.utc),
        )
    )
    if admin_session is None or not admin_session.admin.is_active:
        return None
    return admin_session.admin


def revoke_admin_session(db: Session, token: str) -> None:
    admin_session = db.scalar(
        select(AdminSession).where(
            AdminSession.token_hash == hash_session_token(token)
        )
    )
    if admin_session is not None:
        db.delete(admin_session)
        db.commit()


def create_admin_account(
    db: Session,
    request: CreateAdminRequest,
    created_by_admin_id: int,
) -> AdminAccount:
    admin = AdminAccount(
        email=request.email,
        full_name=request.full_name,
        password_hash=hash_password(request.password),
        role="admin",
        is_active=True,
        created_by_admin_id=created_by_admin_id,
    )
    db.add(admin)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        existing = db.scalar(
            select(AdminAccount.id).where(AdminAccount.email == request.email)
        )
        if existing is not None:
            raise DuplicateAdminEmailError from exc
        raise
    db.refresh(admin)
    return admin


def list_admin_accounts(db: Session) -> list[AdminAccount]:
    return list(
        db.scalars(
            select(AdminAccount).order_by(
                AdminAccount.role.desc(),
                AdminAccount.created_at.desc(),
                AdminAccount.id.desc(),
            )
        ).all()
    )


def set_admin_active(
    db: Session,
    admin_id: int,
    is_active: bool,
) -> AdminAccount:
    admin = db.scalar(
        select(AdminAccount).where(AdminAccount.id == admin_id).with_for_update()
    )
    if admin is None:
        raise AdminAccountNotFoundError
    if admin.role == "super_admin":
        raise ProtectedSuperAdminError

    admin.is_active = is_active
    db.commit()
    db.refresh(admin)
    return admin
