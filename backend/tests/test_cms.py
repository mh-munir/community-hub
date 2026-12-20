import unittest
from decimal import Decimal

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.content_service import get_homepage_content, initialize_homepage_content
from app.database import Base
from app.main import (
    admin_overview,
    admin_products,
    create_catalog_product,
    delete_catalog_product,
    get_order_amount,
    public_products,
    update_catalog_product,
    update_homepage_content,
)
from app.models import CatalogProduct, PurchaseOrder, User
from app.schemas import (
    CatalogProductCreate,
    CatalogProductUpdate,
    CreatePurchaseOrderRequest,
    HomepageContent,
)


class ContentManagementTests(unittest.TestCase):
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
        initialize_homepage_content(self.db)

    def tearDown(self) -> None:
        self.db.close()
        self.engine.dispose()

    def test_homepage_content_persists_and_activation_fee_drives_orders(self) -> None:
        content = get_homepage_content(self.db)
        values = content.model_dump(mode="json")
        values["activation"]["price"] = "425.00"
        updated = update_homepage_content(
            HomepageContent.model_validate(values),
            self.db,
        )
        self.assertEqual(updated.activation.price, Decimal("425.00"))

        buyer = User(
            full_name="Buyer",
            phone="+8801712345678",
            own_referral_code="CH01",
            password_hash="test-hash",
            selected_products=[],
        )
        request = CreatePurchaseOrderRequest(
            order_type="activation",
            items=[],
            payment_method="bkash",
            transaction_id="TXN-CMS-ACTIVATION",
        )

        amount, items = get_order_amount(request, buyer, self.db)

        self.assertEqual(amount, Decimal("425.00"))
        self.assertEqual(items[0]["unit_price"], "425.00")

    def test_product_catalog_crud_and_public_filtering_use_database_records(self) -> None:
        activation = create_catalog_product(
            CatalogProductCreate(
                category="activation",
                name="Member Product",
                description="Activation product details.",
                price="245.00",
                cost_price="180.00",
                discount_amount="20.00",
                image_url="/media/member-product.png",
                sort_order=1,
                is_active=True,
            ),
            self.db,
        )
        shop = create_catalog_product(
            CatalogProductCreate(
                category="shop",
                name="Store Product",
                description="Shop product details.",
                price="310.00",
                image_url="/media/store-product.png",
                sort_order=0,
                is_active=True,
            ),
            self.db,
        )
        hidden = CatalogProduct(
            category="shop",
            name="Hidden Product",
            description="Not published.",
            price=Decimal("100.00"),
            image_url="/media/hidden.png",
            is_active=False,
        )
        self.db.add(hidden)
        self.db.commit()

        activation_products = public_products("activation", self.db)
        shop_products = public_products("shop", self.db)
        self.assertEqual([product.id for product in activation_products], [activation.id])
        self.assertEqual(activation.effective_price, Decimal("225.00"))
        self.assertEqual(activation.profit_amount, Decimal("45.00"))
        self.assertEqual([product.id for product in shop_products], [shop.id])

        updated = update_catalog_product(
            shop.id,
            CatalogProductUpdate(price="315.00", is_active=False),
            self.db,
        )
        self.assertEqual(updated.price, Decimal("315.00"))
        self.assertFalse(updated.is_active)
        self.assertEqual(admin_products("shop", self.db)[1].name, "Hidden Product")

        result = delete_catalog_product(activation.id, self.db)
        self.assertEqual(result["status"], "deleted")
        self.assertEqual(public_products("activation", self.db), [])

    def test_admin_overview_aggregates_activation_chp_and_investments(self) -> None:
        regular = User(
            full_name="Regular Member",
            phone="+8801711111111",
            own_referral_code="CH01",
            password_hash="test-hash",
            selected_products=[],
            member_type="user",
        )
        chp = User(
            full_name="CHP Member",
            phone="+8801722222222",
            own_referral_code="CH02",
            password_hash="test-hash",
            selected_products=["One", "Two"],
            member_type="chp",
        )
        self.db.add_all([regular, chp])
        self.db.flush()
        self.db.add_all(
            [
                PurchaseOrder(
                    user_id=chp.id,
                    order_type="activation",
                    items=[{"name": "Activation Plan", "quantity": 1}],
                    total_amount=Decimal("350.00"),
                    status="approved",
                    payment_method="bkash",
                    transaction_id="TXN-OVERVIEW-ACTIVATION",
                ),
                PurchaseOrder(
                    user_id=regular.id,
                    order_type="shop",
                    items=[{"name": "Shop Item", "quantity": 1}],
                    total_amount=Decimal("300.00"),
                    status="approved",
                    payment_method="nagad",
                    transaction_id="TXN-OVERVIEW-SHOP",
                ),
                CatalogProduct(
                    category="activation",
                    name="Activation Product",
                    description="",
                    price=Decimal("300.00"),
                    cost_price=Decimal("180.00"),
                    discount_amount=Decimal("0.00"),
                    image_url="/media/activation.png",
                    is_active=True,
                ),
                CatalogProduct(
                    category="shop",
                    name="Shop Product",
                    description="",
                    price=Decimal("250.00"),
                    cost_price=Decimal("150.00"),
                    discount_amount=Decimal("0.00"),
                    image_url="/media/shop.png",
                    is_active=True,
                ),
            ]
        )
        self.db.commit()

        overview = admin_overview(self.db)

        self.assertEqual(overview.total_activation_sales, 1)
        self.assertEqual(overview.activation_sales_value, Decimal("350.00"))
        self.assertEqual(overview.total_chp, 1)
        self.assertEqual(overview.total_chp_investment, Decimal("350.00"))
        self.assertEqual(overview.shop_products, 1)
        self.assertEqual(overview.shop_product_sales_value, Decimal("300.00"))
        self.assertEqual(overview.total_investment, Decimal("330.00"))


if __name__ == "__main__":
    unittest.main()
