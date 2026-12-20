from collections.abc import Generator
from urllib.parse import parse_qsl, unquote, urlsplit

from sqlalchemy import create_engine, inspect, text
from sqlalchemy.engine import Engine, URL
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings


def build_database_url(database_url: str) -> URL | str:
    parsed = urlsplit(database_url)
    if parsed.scheme not in {"postgresql", "postgresql+psycopg"}:
        return database_url
    if parsed.hostname is None:
        raise ValueError("DATABASE_URL must include a PostgreSQL host.")

    return URL.create(
        drivername=parsed.scheme,
        username=unquote(parsed.username) if parsed.username is not None else None,
        password=unquote(parsed.password) if parsed.password is not None else None,
        host=parsed.hostname,
        port=parsed.port,
        database=unquote(parsed.path.lstrip("/")) or None,
        query=dict(parse_qsl(parsed.query, keep_blank_values=True)),
    )


class Base(DeclarativeBase):
    pass


engine: Engine = create_engine(
    build_database_url(settings.database_url),
    pool_pre_ping=True,
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db() -> Generator[Session, None, None]:
    with SessionLocal() as session:
        yield session


def check_database_connection() -> None:
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))


def ensure_wallet_balance_column(target_engine: Engine) -> None:
    columns = {
        column["name"] for column in inspect(target_engine).get_columns("users")
    }
    if "wallet_balance" in columns:
        return

    if_not_exists = (
        " IF NOT EXISTS" if target_engine.dialect.name == "postgresql" else ""
    )
    with target_engine.begin() as connection:
        connection.execute(
            text(
                "ALTER TABLE users ADD COLUMN"
                f"{if_not_exists} wallet_balance NUMERIC(12, 2)"
                " NOT NULL DEFAULT 0.00"
            )
        )


def ensure_user_member_type_column(target_engine: Engine) -> None:
    columns = {
        column["name"] for column in inspect(target_engine).get_columns("users")
    }
    if "member_type" not in columns:
        if_not_exists = (
            " IF NOT EXISTS" if target_engine.dialect.name == "postgresql" else ""
        )
        with target_engine.begin() as connection:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN"
                    f"{if_not_exists} member_type VARCHAR(16)"
                    " NOT NULL DEFAULT 'user'"
                )
            )

    with target_engine.begin() as connection:
        connection.execute(
            text(
                "CREATE INDEX IF NOT EXISTS "
                "ix_users_member_type ON users (member_type)"
            )
        )


def ensure_referral_columns(target_engine: Engine) -> None:
    columns = {
        column["name"] for column in inspect(target_engine).get_columns("users")
    }
    if "own_referral_code" not in columns:
        if_not_exists = (
            " IF NOT EXISTS" if target_engine.dialect.name == "postgresql" else ""
        )
        with target_engine.begin() as connection:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN"
                    f"{if_not_exists} own_referral_code VARCHAR(32)"
                )
            )
    if "referred_by_user_id" not in columns:
        if_not_exists = (
            " IF NOT EXISTS" if target_engine.dialect.name == "postgresql" else ""
        )
        with target_engine.begin() as connection:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN"
                    f"{if_not_exists} referred_by_user_id INTEGER"
                    " REFERENCES users(id)"
                )
            )

    with target_engine.begin() as connection:
        connection.execute(
            text(
                "UPDATE users SET own_referral_code = 'CH' || "
                "CASE WHEN id < 10 THEN '0' || CAST(id AS VARCHAR) "
                "ELSE CAST(id AS VARCHAR) END "
                "WHERE own_referral_code IS NULL"
            )
        )
        connection.execute(
            text(
                "CREATE UNIQUE INDEX IF NOT EXISTS "
                "uq_users_own_referral_code ON users (own_referral_code)"
            )
        )
        connection.execute(
            text(
                "CREATE INDEX IF NOT EXISTS "
                "ix_users_referred_by_user_id ON users (referred_by_user_id)"
            )
        )


def ensure_purchase_order_review_note_column(target_engine: Engine) -> None:
    columns = {
        column["name"]
        for column in inspect(target_engine).get_columns("purchase_orders")
    }
    if "review_note" in columns:
        return

    if_not_exists = (
        " IF NOT EXISTS" if target_engine.dialect.name == "postgresql" else ""
    )
    with target_engine.begin() as connection:
        connection.execute(
            text(
                "ALTER TABLE purchase_orders ADD COLUMN"
                f"{if_not_exists} review_note VARCHAR(300)"
            )
        )


def ensure_catalog_product_cost_and_discount_columns(target_engine: Engine) -> None:
    columns = {
        column["name"]
        for column in inspect(target_engine).get_columns("catalog_products")
    }
    missing_columns = {
        "cost_price": "NUMERIC(12, 2)",
        "discount_amount": "NUMERIC(12, 2)",
    }
    if_not_exists = (
        " IF NOT EXISTS" if target_engine.dialect.name == "postgresql" else ""
    )
    with target_engine.begin() as connection:
        for column_name, column_type in missing_columns.items():
            if column_name not in columns:
                connection.execute(
                    text(
                        f"ALTER TABLE catalog_products ADD COLUMN"
                        f"{if_not_exists} {column_name} {column_type}"
                        " NOT NULL DEFAULT 0.00"
                    )
                )


def ensure_catalog_product_secondary_image_column(target_engine: Engine) -> None:
    columns = {
        column["name"]
        for column in inspect(target_engine).get_columns("catalog_products")
    }
    if "image_url_2" in columns:
        return

    if_not_exists = (
        " IF NOT EXISTS" if target_engine.dialect.name == "postgresql" else ""
    )
    with target_engine.begin() as connection:
        connection.execute(
            text(
                "ALTER TABLE catalog_products ADD COLUMN"
                f"{if_not_exists} image_url_2 VARCHAR(512)"
            )
        )
