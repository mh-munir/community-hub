import unittest

from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.admin_service import (
    AdminAccountNotFoundError,
    DuplicateAdminEmailError,
    ProtectedSuperAdminError,
    authenticate_admin,
    bootstrap_super_admin,
    create_admin_account,
    get_admin_for_session,
    revoke_admin_session,
    set_admin_active,
)
from app.config import Settings
from app.database import Base
from app.models import AdminAccount
from app.schemas import AdminLoginRequest, CreateAdminRequest
from app.security import verify_password


class AdminServiceTests(unittest.TestCase):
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

    def test_bootstrap_creates_one_super_admin_without_resetting_password(self) -> None:
        first = bootstrap_super_admin(
            self.db,
            " Root@Example.com ",
            "safe-super-admin-password",
            "Root Admin",
        )
        second = bootstrap_super_admin(
            self.db,
            "root@example.com",
            "different-password-that-must-not-reset",
            "Root Admin",
        )

        self.assertIsNotNone(first)
        self.assertIsNotNone(second)
        if first is None or second is None:
            self.fail("Super-admin bootstrap did not create an account.")
        self.assertEqual(first.id, second.id)
        self.assertEqual(first.role, "super_admin")
        self.assertTrue(verify_password("safe-super-admin-password", first.password_hash))
        self.assertFalse(
            verify_password(
                "different-password-that-must-not-reset",
                second.password_hash,
            )
        )
        self.assertIsNone(bootstrap_super_admin(self.db, "", "", ""))
        with self.assertRaises(ValueError):
            bootstrap_super_admin(
                self.db,
                "another-root@example.com",
                "another-safe-super-admin-password",
                "Another Root",
            )

    def test_bootstrap_does_not_promote_an_existing_admin(self) -> None:
        existing = AdminAccount(
            email="staff@example.com",
            full_name="Staff Admin",
            password_hash="existing-hash",
            role="admin",
        )
        self.db.add(existing)
        self.db.commit()

        with self.assertRaises(ValueError):
            bootstrap_super_admin(
                self.db,
                "staff@example.com",
                "safe-super-admin-password",
                "Staff Admin",
            )

    def test_super_admin_bootstrap_configuration_requires_a_strong_pair(self) -> None:
        with self.assertRaises(ValidationError):
            Settings(
                super_admin_email="root@example.com",
                super_admin_password="",
            )
        with self.assertRaises(ValidationError):
            Settings(
                super_admin_email="root@example.com",
                super_admin_password="short",
            )

        configured = Settings(
            super_admin_email=" ROOT@example.com ",
            super_admin_password="safe-super-admin-password",
        )
        self.assertEqual(configured.super_admin_email, "root@example.com")

    def test_admin_email_login_creates_revocable_session(self) -> None:
        admin = bootstrap_super_admin(
            self.db,
            "root@example.com",
            "safe-super-admin-password",
            "Root Admin",
        )
        self.assertIsNotNone(admin)

        result = authenticate_admin(
            self.db,
            AdminLoginRequest(
                email=" ROOT@example.com ",
                password="safe-super-admin-password",
            ),
        )

        self.assertIsNotNone(result)
        if result is None:
            self.fail("Valid admin login failed.")
        authenticated_admin, token = result
        self.assertEqual(authenticated_admin.role, "super_admin")
        self.assertEqual(get_admin_for_session(self.db, token), authenticated_admin)

        revoke_admin_session(self.db, token)
        self.assertIsNone(get_admin_for_session(self.db, token))

    def test_inactive_admin_cannot_login_or_use_existing_session(self) -> None:
        root = bootstrap_super_admin(
            self.db,
            "root@example.com",
            "safe-super-admin-password",
            "Root Admin",
        )
        self.assertIsNotNone(root)
        if root is None:
            self.fail("Super-admin bootstrap did not create an account.")
        admin = create_admin_account(
            self.db,
            CreateAdminRequest(
                full_name="Staff Admin",
                email="staff@example.com",
                password="safe-staff-admin-password",
            ),
            root.id,
        )
        login = authenticate_admin(
            self.db,
            AdminLoginRequest(
                email="staff@example.com",
                password="safe-staff-admin-password",
            ),
        )
        self.assertIsNotNone(login)
        if login is None:
            self.fail("Active admin could not log in.")
        _, token = login

        set_admin_active(self.db, admin.id, False)

        self.assertIsNone(
            authenticate_admin(
                self.db,
                AdminLoginRequest(
                    email="staff@example.com",
                    password="safe-staff-admin-password",
                ),
            )
        )
        self.assertIsNone(get_admin_for_session(self.db, token))

    def test_admin_lifecycle_protects_super_admin_and_reports_missing_accounts(self) -> None:
        root = bootstrap_super_admin(
            self.db,
            "root@example.com",
            "safe-super-admin-password",
            "Root Admin",
        )
        self.assertIsNotNone(root)
        if root is None:
            self.fail("Super-admin bootstrap did not create an account.")

        staff = create_admin_account(
            self.db,
            CreateAdminRequest(
                full_name="Staff Admin",
                email="staff@example.com",
                password="safe-staff-admin-password",
            ),
            root.id,
        )
        self.assertEqual(staff.role, "admin")
        self.assertEqual(staff.created_by_admin_id, root.id)

        with self.assertRaises(DuplicateAdminEmailError):
            create_admin_account(
                self.db,
                CreateAdminRequest(
                    full_name="Duplicate",
                    email="STAFF@example.com",
                    password="safe-another-password",
                ),
                root.id,
            )
        with self.assertRaises(ProtectedSuperAdminError):
            set_admin_active(self.db, root.id, False)
        with self.assertRaises(AdminAccountNotFoundError):
            set_admin_active(self.db, 999, False)


if __name__ == "__main__":
    unittest.main()
