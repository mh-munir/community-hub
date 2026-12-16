import unittest
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from pydantic import ValidationError
from sqlalchemy import create_engine, inspect, select, text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import Settings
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
    build_database_url,
    ensure_purchase_order_review_note_column,
    ensure_referral_columns,
    ensure_user_member_type_column,
    ensure_wallet_balance_column,
)
from app.models import UserSession
from app.schemas import LoginRequest, RegisterRequest, UserResponse, normalize_phone
from app.security import verify_password


class AuthServiceTests(unittest.TestCase):
    def setUp(self) -> None:
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(bind=self.engine)
        self.session_factory = sessionmaker(
            bind=self.engine,
            autoflush=False,
            expire_on_commit=False,
        )
        self.db = self.session_factory()

    def tearDown(self) -> None:
        self.db.close()
        self.engine.dispose()

    def test_database_url_accepts_raw_special_characters_in_password(self) -> None:
        database_url = build_database_url(
            "postgresql+psycopg://db-user:p@ss%word@db.example.com:6543/postgres"
            "?sslmode=require"
        )

        self.assertEqual(database_url.host, "db.example.com")
        self.assertEqual(database_url.port, 6543)
        self.assertEqual(database_url.password, "p@ss%word")
        self.assertEqual(database_url.query["sslmode"], "require")

    def test_cors_origins_include_apex_and_canonical_www_domains(self) -> None:
        settings = Settings(
            frontend_origins="http://localhost:3000,https://communityhubbd.com"
        )

        self.assertIn("http://localhost:3000", settings.cors_origins)
        self.assertIn("https://communityhubbd.com", settings.cors_origins)
        self.assertIn("https://www.communityhubbd.com", settings.cors_origins)

    def test_phone_formats_normalize_to_legacy_local_number(self) -> None:
        expected_phone = "01812345678"

        self.assertEqual(normalize_phone(expected_phone), expected_phone)
        self.assertEqual(normalize_phone("+8801812345678"), expected_phone)
        self.assertEqual(normalize_phone("8801812345678"), expected_phone)
        self.assertEqual(normalize_phone("+88001812345678"), expected_phone)

    def test_registration_hashes_password_and_creates_private_session(self) -> None:
        request = self.register_request()

        user, token = register_user(self.db, request)

        self.assertNotEqual(user.password_hash, request.password)
        self.assertTrue(verify_password(request.password, user.password_hash))
        self.assertEqual(user.selected_products, request.selected_products)
        self.assertEqual(user.own_referral_code, "CH01")
        self.assertEqual(user.member_type, "user")
        self.assertEqual(user.wallet_balance, Decimal("0.00"))
        user_response = UserResponse.model_validate(user)
        self.assertEqual(user_response.wallet_balance, Decimal("0.00"))
        self.assertIn('"wallet_balance":"0.00"', user_response.model_dump_json())
        self.assertEqual(get_user_for_session(self.db, token), user)

    def test_existing_users_table_gets_zero_wallet_balance_column(self) -> None:
        legacy_engine = create_engine("sqlite://")
        try:
            with legacy_engine.begin() as connection:
                connection.execute(text("CREATE TABLE users (id INTEGER PRIMARY KEY)"))

            ensure_wallet_balance_column(legacy_engine)

            column_names = {
                column["name"]
                for column in inspect(legacy_engine).get_columns("users")
            }
            self.assertIn("wallet_balance", column_names)
            with legacy_engine.begin() as connection:
                connection.execute(text("INSERT INTO users (id) VALUES (1)"))
                balance = connection.execute(
                    text("SELECT wallet_balance FROM users WHERE id = 1")
                ).scalar_one()
            self.assertEqual(balance, 0)
        finally:
            legacy_engine.dispose()

    def test_existing_users_default_to_regular_member_type(self) -> None:
        legacy_engine = create_engine("sqlite://")
        try:
            with legacy_engine.begin() as connection:
                connection.execute(text("CREATE TABLE users (id INTEGER PRIMARY KEY)"))
                connection.execute(text("INSERT INTO users (id) VALUES (1), (2)"))

            ensure_user_member_type_column(legacy_engine)

            with legacy_engine.connect() as connection:
                member_types = connection.execute(
                    text("SELECT member_type FROM users ORDER BY id")
                ).scalars().all()
            self.assertEqual(member_types, ["user", "user"])
            self.assertIn(
                "ix_users_member_type",
                {
                    index["name"]
                    for index in inspect(legacy_engine).get_indexes("users")
                },
            )
        finally:
            legacy_engine.dispose()

    def test_existing_users_get_referral_codes_during_migration(self) -> None:
        legacy_engine = create_engine("sqlite://")
        try:
            with legacy_engine.begin() as connection:
                connection.execute(text("CREATE TABLE users (id INTEGER PRIMARY KEY)"))
                connection.execute(text("INSERT INTO users (id) VALUES (1), (12)"))

            ensure_referral_columns(legacy_engine)

            with legacy_engine.connect() as connection:
                codes = connection.execute(
                    text(
                        "SELECT id, own_referral_code FROM users "
                        "ORDER BY id"
                    )
                ).all()
            self.assertEqual(codes, [(1, "CH01"), (12, "CH12")])
        finally:
            legacy_engine.dispose()

    def test_existing_purchase_orders_get_review_note_column(self) -> None:
        legacy_engine = create_engine("sqlite://")
        try:
            with legacy_engine.begin() as connection:
                connection.execute(
                    text("CREATE TABLE purchase_orders (id INTEGER PRIMARY KEY)")
                )

            ensure_purchase_order_review_note_column(legacy_engine)

            column_names = {
                column["name"]
                for column in inspect(legacy_engine).get_columns("purchase_orders")
            }
            self.assertIn("review_note", column_names)

            ensure_purchase_order_review_note_column(legacy_engine)
        finally:
            legacy_engine.dispose()

    def test_login_rejects_wrong_password_and_accepts_correct_password(self) -> None:
        register_user(self.db, self.register_request())

        wrong_password = authenticate_user(
            self.db,
            LoginRequest(phone="+8801712345678", password="incorrect-password"),
        )
        correct_password = authenticate_user(
            self.db,
            LoginRequest(phone="+8801712345678", password="safe-password-123"),
        )

        self.assertIsNone(wrong_password)
        self.assertIsNotNone(correct_password)
        if correct_password is not None:
            user, token = correct_password
            self.assertEqual(user.phone, "01712345678")
            self.assertEqual(get_user_for_session(self.db, token), user)

    def test_login_accepts_legacy_international_phone_storage(self) -> None:
        user, _ = register_user(self.db, self.register_request())
        user.phone = "+8801712345678"
        self.db.commit()

        result = authenticate_user(
            self.db,
            LoginRequest(phone="01712 345 678", password="safe-password-123"),
        )

        self.assertIsNotNone(result)
        if result is not None:
            authenticated_user, _ = result
            self.assertEqual(authenticated_user.id, user.id)

    def test_registration_rejects_duplicate_phone(self) -> None:
        request = self.register_request()
        register_user(self.db, request)

        with self.assertRaises(DuplicatePhoneError):
            register_user(self.db, request)

    def test_registration_rejects_legacy_international_phone_duplicate(self) -> None:
        request = self.register_request()
        user, _ = register_user(self.db, request)
        user.phone = "+8801712345678"
        self.db.commit()

        with self.assertRaises(DuplicatePhoneError):
            register_user(self.db, request)

    def test_registration_saves_referral_sponsor_and_rejects_unknown_code(self) -> None:
        sponsor, _ = register_user(self.db, self.register_request())
        referred_user, _ = register_user(
            self.db,
            self.register_request(
                full_name="Referred Member",
                phone="+8801712345679",
                referral_code=sponsor.own_referral_code,
            ),
        )

        self.assertEqual(referred_user.referred_by_user_id, sponsor.id)
        self.assertEqual(referred_user.referral_code, sponsor.own_referral_code)
        self.assertEqual(referred_user.own_referral_code, "CH02")

        with self.assertRaises(InvalidReferralCodeError):
            register_user(
                self.db,
                self.register_request(
                    full_name="Invalid Referral",
                    phone="+8801712345680",
                    referral_code="UNKNOWN",
                ),
            )

    def test_registration_requires_two_products_and_privacy_consent(self) -> None:
        with self.assertRaises(ValidationError):
            self.register_request(selected_products=["Botanical Skincare Set"])

        with self.assertRaises(ValidationError):
            self.register_request(privacy_policy_accepted=False)

    def test_expired_and_revoked_sessions_do_not_authenticate(self) -> None:
        user, token = register_user(self.db, self.register_request())
        session = self.db.scalar(
            select(UserSession).where(UserSession.user_id == user.id)
        )
        self.assertIsNotNone(session)
        if session is None:
            self.fail("Registration did not persist its session.")

        session.expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)
        self.db.commit()
        self.assertIsNone(get_user_for_session(self.db, token))

        session.expires_at = datetime.now(timezone.utc) + timedelta(days=1)
        self.db.commit()
        revoke_session(self.db, token)
        self.assertIsNone(get_user_for_session(self.db, token))

    @staticmethod
    def register_request(**overrides: object) -> RegisterRequest:
        values: dict[str, object] = {
            "full_name": "Test Member",
            "phone": "+880 1712-345678",
            "password": "safe-password-123",
            "selected_products": [
                "Botanical Skincare Set",
                "Moisturizer & Serum Set",
            ],
            "privacy_policy_accepted": True,
        }
        values.update(overrides)
        return RegisterRequest.model_validate(values)


if __name__ == "__main__":
    unittest.main()
