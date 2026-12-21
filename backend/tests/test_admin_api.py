import unittest
from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.admin_service import bootstrap_super_admin, create_admin_account
from app.database import Base, get_db
from app.content_service import initialize_homepage_content
from app.main import MEDIA_DIR, app
from app.schemas import CreateAdminRequest


class AdminApiTests(unittest.TestCase):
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

        def override_get_db():
            yield self.db

        self.previous_get_db_override = app.dependency_overrides.get(get_db)
        app.dependency_overrides[get_db] = override_get_db
        self.client = TestClient(app)
        self.uploaded_paths: list[Path] = []

        root = bootstrap_super_admin(
            self.db,
            "root@example.com",
            "safe-super-admin-password",
            "Root Admin",
        )
        if root is None:
            self.fail("Super-admin bootstrap did not create an account.")
        self.root_id = root.id
        create_admin_account(
            self.db,
            CreateAdminRequest(
                full_name="Staff Admin",
                email="staff@example.com",
                password="safe-staff-admin-password",
            ),
            root.id,
        )

    def tearDown(self) -> None:
        if self.previous_get_db_override is None:
            app.dependency_overrides.pop(get_db, None)
        else:
            app.dependency_overrides[get_db] = self.previous_get_db_override
        for path in self.uploaded_paths:
            path.unlink(missing_ok=True)
        self.db.close()
        self.engine.dispose()

    def test_admin_endpoints_require_admin_session_cookie(self) -> None:
        response = self.client.get("/api/admin/orders")

        self.assertEqual(response.status_code, 401)

    def test_super_admin_can_manage_staff_but_staff_cannot(self) -> None:
        staff_login = self.client.post(
            "/api/admin/auth/login",
            json={
                "email": "STAFF@example.com",
                "password": "safe-staff-admin-password",
            },
        )
        self.assertEqual(staff_login.status_code, 200)
        self.assertEqual(
            self.client.get("/api/admin/team").status_code,
            403,
        )
        self.assertEqual(
            self.client.get("/api/admin/orders").status_code,
            200,
        )

        self.client.post("/api/admin/auth/logout")
        root_login = self.client.post(
            "/api/admin/auth/login",
            json={
                "email": "root@example.com",
                "password": "safe-super-admin-password",
            },
        )
        self.assertEqual(root_login.status_code, 200)
        team = self.client.get("/api/admin/team")
        self.assertEqual(team.status_code, 200)
        self.assertEqual(len(team.json()), 2)

        created = self.client.post(
            "/api/admin/team",
            json={
                "full_name": "New Admin",
                "email": "new@example.com",
                "password": "safe-new-admin-password",
            },
        )
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.json()["role"], "admin")

        disabled = self.client.patch(
            f"/api/admin/team/{created.json()['id']}",
            json={"is_active": False},
        )
        self.assertEqual(disabled.status_code, 200)
        self.assertFalse(disabled.json()["is_active"])

    def test_admin_login_returns_generic_error_for_invalid_credentials(self) -> None:
        response = self.client.post(
            "/api/admin/auth/login",
            json={"email": "root@example.com", "password": "incorrect-password"},
        )

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["detail"], "Email or password is incorrect.")

    def test_homepage_catalog_and_upload_routes_require_admin_and_use_database(self) -> None:
        self.assertEqual(self.client.get("/api/admin/homepage").status_code, 401)
        self.assertEqual(
            self.client.get("/api/admin/products?category=activation").status_code,
            401,
        )
        self.assertEqual(
            self.client.post(
                "/api/admin/uploads",
                files={"file": ("image.png", b"not an image", "image/png")},
            ).status_code,
            401,
        )

        initialize_homepage_content(self.db)
        login = self.client.post(
            "/api/admin/auth/login",
            json={
                "email": "root@example.com",
                "password": "safe-super-admin-password",
            },
        )
        self.assertEqual(login.status_code, 200)

        homepage = self.client.get("/api/admin/homepage")
        self.assertEqual(homepage.status_code, 200)
        content = homepage.json()
        content["hero"]["title_lead"] = "Build together"
        content["activation"]["price"] = "425.00"
        saved = self.client.put("/api/admin/homepage", json=content)
        self.assertEqual(saved.status_code, 200)

        product = self.client.post(
            "/api/admin/products",
            json={
                "category": "activation",
                "name": "Member Product",
                "description": "Managed product content.",
                "price": "250.00",
                "image_url": "/media/member-product.png",
                "sort_order": 0,
                "is_active": True,
            },
        )
        self.assertEqual(product.status_code, 201)
        self.assertEqual(
            len(self.client.get("/api/public/products?category=activation").json()),
            1,
        )
        registration_payload = {
            "full_name": "Catalog Member",
            "phone": "01712345678",
            "referral_code": None,
            "password": "safe-password-123",
            "selected_products": [],
            "privacy_policy_accepted": True,
        }
        registration_without_products = self.client.post(
            "/api/auth/register",
            json=registration_payload,
        )
        self.assertEqual(registration_without_products.status_code, 201)
        self.assertEqual(
            registration_without_products.json()["user"]["selected_products"],
            [],
        )
        second_product = self.client.post(
            "/api/admin/products",
            json={
                "category": "activation",
                "name": "Second Member Product",
                "description": "Another managed product.",
                "price": "275.00",
                "image_url": "/media/second-member-product.png",
                "image_url_2": "/media/second-member-product-2.png",
                "sort_order": 1,
                "is_active": True,
            },
        )
        self.assertEqual(second_product.status_code, 201)
        registration_payload["selected_products"] = [
            "Member Product",
            "Second Member Product",
        ]
        registration_payload["phone"] = "01712345679"
        accepted_registration = self.client.post(
            "/api/auth/register",
            json=registration_payload,
        )
        self.assertEqual(accepted_registration.status_code, 201)
        payment_config = self.client.get("/api/payments/config")
        self.assertEqual(payment_config.status_code, 200)
        self.assertEqual(payment_config.json()["activation_price"], "425.00")

        invalid_upload = self.client.post(
            "/api/admin/uploads",
            files={"file": ("image.png", b"not an image", "image/png")},
        )
        self.assertEqual(invalid_upload.status_code, 415)

        uploaded = self.client.post(
            "/api/admin/uploads",
            files={"file": ("image.png", b"\x89PNG\r\n\x1a\nimage-data", "image/png")},
        )
        self.assertEqual(uploaded.status_code, 201)
        image_path = MEDIA_DIR / Path(uploaded.json()["url"]).name
        self.uploaded_paths.append(image_path)
        self.assertEqual(self.client.get(uploaded.json()["url"]).content, b"\x89PNG\r\n\x1a\nimage-data")


if __name__ == "__main__":
    unittest.main()
