import unittest
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import settings
from app.database import Base
from app.main import (
    approve_purchase_order,
    create_purchase_order,
    get_order_amount,
    public_stats,
    require_super_admin,
    referral_network,
    referral_summary,
)
from app.models import (
    AdminAccount,
    CatalogProduct,
    PurchaseOrder,
    ReferralCommission,
    User,
)
from app.schemas import CreatePurchaseOrderRequest


class ReferralCommissionTests(unittest.TestCase):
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

    def test_approved_order_credits_fixed_rewards_to_ten_generations_once(self) -> None:
        members: list[User] = []
        parent_id = None
        for index in range(11):
            member = User(
                full_name=f"Member {index + 1}",
                phone=f"+88017{index:08d}",
                own_referral_code=f"CH{index + 1:02d}",
                referred_by_user_id=parent_id,
                password_hash="test-hash",
                selected_products=[],
                wallet_balance=Decimal("0.00"),
            )
            self.db.add(member)
            self.db.flush()
            members.append(member)
            parent_id = member.id

        buyer = members[-1]
        order = PurchaseOrder(
            user_id=buyer.id,
            order_type="shop",
            items=[
                {
                    "name": "Botanical Skincare Set",
                    "quantity": 1,
                    "unit_price": "300.00",
                }
            ],
            total_amount=Decimal("300.00"),
            status="pending_review",
            payment_method="bkash",
            transaction_id="TXN-REFERRAL-001",
        )
        self.db.add(order)
        self.db.commit()

        approved = approve_purchase_order(order.id, self.db)

        self.assertEqual(approved.status, "approved")
        commissions = self.db.scalars(
            select(ReferralCommission).order_by(ReferralCommission.generation)
        ).all()
        self.assertEqual(len(commissions), 10)
        self.assertEqual(
            [commission.amount for commission in commissions],
            [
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
            ],
        )
        self.assertEqual(
            sum((commission.amount for commission in commissions), Decimal("0.00")),
            Decimal("46.00"),
        )
        self.assertEqual(
            [member.wallet_balance for member in members[:-1]],
            [
                Decimal("1.00"),
                Decimal("1.00"),
                Decimal("1.00"),
                Decimal("1.00"),
                Decimal("2.00"),
                Decimal("4.00"),
                Decimal("6.00"),
                Decimal("8.00"),
                Decimal("10.00"),
                Decimal("12.00"),
            ],
        )

        with self.assertRaises(HTTPException) as error:
            approve_purchase_order(order.id, self.db)
        self.assertEqual(error.exception.status_code, 409)
        self.assertEqual(
            self.db.query(ReferralCommission).count(),
            10,
        )

    def test_order_price_is_calculated_from_server_catalog(self) -> None:
        member = User(
            full_name="Buyer",
            phone="+8801712345678",
            own_referral_code="CH01",
            password_hash="test-hash",
            selected_products=[],
        )
        request = CreatePurchaseOrderRequest(
            order_type="shop",
            items=[{"name": "Botanical Skincare Set", "quantity": 2}],
            payment_method="bkash",
            transaction_id="TXN-PRICE-001",
        )
        self.db.add(
            CatalogProduct(
                category="shop",
                name="Botanical Skincare Set",
                description="",
                price=Decimal("300.00"),
                image_url="/product.png",
            )
        )
        self.db.commit()

        amount, items = get_order_amount(request, member, self.db)

        self.assertEqual(amount, Decimal("600.00"))
        self.assertEqual(items[0]["unit_price"], "300.00")

    def test_public_stats_count_registered_users_from_database(self) -> None:
        empty_stats = public_stats(self.db)
        self.assertEqual(empty_stats.total_users, 0)
        self.assertEqual(empty_stats.active_users, 0)
        self.assertEqual(empty_stats.total_chp_members, 0)

        now = datetime.now(timezone.utc)
        self.db.add_all(
            [
                User(
                    full_name="Member 0",
                    phone="+8801700000020",
                    own_referral_code="CH30",
                    password_hash="test-hash",
                    selected_products=[],
                    member_type="user",
                ),
                User(
                    full_name="Member 1",
                    phone="+8801700000021",
                    own_referral_code="CH31",
                    password_hash="test-hash",
                    selected_products=[],
                    member_type="user",
                ),
                User(
                    full_name="CHP Member",
                    phone="+8801700000022",
                    own_referral_code="CH32",
                    password_hash="test-hash",
                    selected_products=[],
                    member_type="chp",
                ),
            ]
        )
        self.db.flush()
        users = self.db.scalars(select(User).order_by(User.id)).all()
        self.db.add_all(
            [
                PurchaseOrder(
                    user_id=users[0].id,
                    order_type="activation",
                    items=[],
                    total_amount=Decimal("350.00"),
                    status="approved",
                    payment_method="bkash",
                    transaction_id="TXN-PUBLIC-STATS-ACTIVE",
                    reviewed_at=now - timedelta(days=10),
                ),
                PurchaseOrder(
                    user_id=users[1].id,
                    order_type="activation",
                    items=[],
                    total_amount=Decimal("350.00"),
                    status="approved",
                    payment_method="bkash",
                    transaction_id="TXN-PUBLIC-STATS-EXPIRED",
                    reviewed_at=now - timedelta(days=31),
                ),
                PurchaseOrder(
                    user_id=users[2].id,
                    order_type="activation",
                    items=[],
                    total_amount=Decimal("350.00"),
                    status="pending_review",
                    payment_method="bkash",
                    transaction_id="TXN-PUBLIC-STATS-PENDING",
                    reviewed_at=now,
                ),
            ]
        )
        self.db.commit()

        stats = public_stats(self.db)

        self.assertEqual(stats.total_users, 3)
        self.assertEqual(stats.active_users, 1)
        self.assertEqual(stats.total_chp_members, 1)

    def test_referral_network_returns_nested_member_ids_and_direct_counts(self) -> None:
        root = User(
            full_name="Root",
            phone="+8801700000001",
            own_referral_code="CH01",
            password_hash="test-hash",
            selected_products=[],
        )
        self.db.add(root)
        self.db.flush()

        first_child = User(
            full_name="First Child",
            phone="+8801700000002",
            own_referral_code="CH02",
            referred_by_user_id=root.id,
            password_hash="test-hash",
            selected_products=[],
        )
        second_child = User(
            full_name="Second Child",
            phone="+8801700000003",
            own_referral_code="CH03",
            referred_by_user_id=root.id,
            password_hash="test-hash",
            selected_products=[],
        )
        self.db.add_all([first_child, second_child])
        self.db.flush()
        grandchild = User(
            full_name="Grandchild",
            phone="+8801700000004",
            own_referral_code="CH04",
            referred_by_user_id=first_child.id,
            password_hash="test-hash",
            selected_products=[],
        )
        self.db.add(grandchild)
        self.db.commit()

        network = referral_network(root, self.db)

        self.assertEqual(network.total_team_members, 3)
        self.assertEqual(network.direct_referrals, 2)
        self.assertEqual(
            [member.member_id for member in network.members],
            ["CH02", "CH03"],
        )
        self.assertEqual(network.members[0].direct_referrals, 1)
        self.assertEqual(network.members[0].children[0].member_id, "CH04")
        self.assertEqual(network.members[0].children[0].direct_referrals, 0)
        self.assertEqual(network.members[1].direct_referrals, 0)

    def test_share_and_earn_requires_three_recent_directly_referred_activations(
        self,
    ) -> None:
        now = datetime.now(timezone.utc)
        sponsor = User(
            full_name="Sponsor",
            phone="+8801700000010",
            own_referral_code="CH20",
            password_hash="test-hash",
            selected_products=[],
        )
        self.db.add(sponsor)
        self.db.flush()

        referrals = [
            User(
                full_name=f"Referral {index}",
                phone=f"+88017000000{index + 11}",
                own_referral_code=f"CH{index + 21}",
                referred_by_user_id=sponsor.id,
                password_hash="test-hash",
                selected_products=[],
            )
            for index in range(3)
        ]
        grandchild = User(
            full_name="Grandchild",
            phone="+8801700000014",
            own_referral_code="CH24",
            referred_by_user_id=referrals[0].id,
            password_hash="test-hash",
            selected_products=[],
        )
        self.db.add_all([*referrals, grandchild])
        self.db.flush()

        orders = [
            PurchaseOrder(
                user_id=referrals[0].id,
                order_type="activation",
                items=[],
                total_amount=Decimal("350.00"),
                status="approved",
                payment_method="bkash",
                transaction_id="TXN-ACTIVATION-REF-001",
                reviewed_at=now - timedelta(days=31),
            ),
            PurchaseOrder(
                user_id=referrals[1].id,
                order_type="activation",
                items=[],
                total_amount=Decimal("350.00"),
                status="approved",
                payment_method="bkash",
                transaction_id="TXN-ACTIVATION-REF-002",
                reviewed_at=now - timedelta(days=10),
            ),
            PurchaseOrder(
                user_id=referrals[2].id,
                order_type="activation",
                items=[],
                total_amount=Decimal("350.00"),
                status="pending_review",
                payment_method="bkash",
                transaction_id="TXN-ACTIVATION-REF-003",
            ),
            PurchaseOrder(
                user_id=referrals[2].id,
                order_type="shop",
                items=[],
                total_amount=Decimal("300.00"),
                status="approved",
                payment_method="bkash",
                transaction_id="TXN-SHOP-REF-003",
                reviewed_at=now,
            ),
            PurchaseOrder(
                user_id=grandchild.id,
                order_type="activation",
                items=[],
                total_amount=Decimal("350.00"),
                status="approved",
                payment_method="bkash",
                transaction_id="TXN-ACTIVATION-GRANDCHILD",
                reviewed_at=now,
            ),
        ]
        self.db.add_all(orders)
        self.db.commit()

        summary = referral_summary(sponsor, self.db)

        self.assertEqual(summary.direct_referrals, 3)
        self.assertEqual(summary.activation_window_days, 30)
        self.assertEqual(len(summary.direct_referral_activations), 3)
        self.assertEqual(
            [activation.member_id for activation in summary.direct_referral_activations],
            ["CH02", "CH03", "CH04"],
        )
        self.assertEqual(
            [activation.is_active for activation in summary.direct_referral_activations],
            [False, True, False],
        )
        self.assertEqual(
            summary.direct_referral_activations[1].expires_at,
            now + timedelta(days=20),
        )
        self.assertEqual(summary.direct_referral_activations[1].days_remaining, 20)
        self.assertEqual(summary.activated_direct_referrals, 1)
        self.assertEqual(summary.required_activated_direct_referrals, 3)
        self.assertFalse(summary.share_and_earn_enabled)

        self.db.add(
            PurchaseOrder(
                user_id=referrals[2].id,
                order_type="activation",
                items=[],
                total_amount=Decimal("350.00"),
                status="approved",
                payment_method="bkash",
                transaction_id="TXN-ACTIVATION-REF-003-APPROVED",
                reviewed_at=now,
            )
        )
        self.db.commit()

        summary = referral_summary(sponsor, self.db)

        self.assertEqual(summary.activated_direct_referrals, 2)
        self.assertFalse(summary.share_and_earn_enabled)

        self.db.add(
            PurchaseOrder(
                user_id=referrals[0].id,
                order_type="activation",
                items=[],
                total_amount=Decimal("350.00"),
                status="approved",
                payment_method="bkash",
                transaction_id="TXN-ACTIVATION-REF-001-RENEWAL",
                reviewed_at=now,
            )
        )
        self.db.commit()

        summary = referral_summary(sponsor, self.db)

        self.assertEqual(summary.activated_direct_referrals, 3)
        self.assertTrue(summary.share_and_earn_enabled)

    def test_order_submission_requires_payment_config_and_unique_transaction_id(self) -> None:
        member = User(
            full_name="Buyer",
            phone="+8801712345678",
            own_referral_code="CH01",
            password_hash="test-hash",
            selected_products=[],
        )
        self.db.add(member)
        self.db.add(
            CatalogProduct(
                category="shop",
                name="Botanical Skincare Set",
                description="",
                price=Decimal("300.00"),
                image_url="/product.png",
            )
        )
        self.db.commit()
        request = CreatePurchaseOrderRequest(
            order_type="shop",
            items=[{"name": "Botanical Skincare Set", "quantity": 1}],
            payment_method="bkash",
            transaction_id="TXN-ORDER-001",
        )
        previous_number = settings.bkash_payment_number
        try:
            settings.bkash_payment_number = ""
            with self.assertRaises(HTTPException) as not_configured:
                create_purchase_order(request, member, self.db)
            self.assertEqual(not_configured.exception.status_code, 503)

            settings.bkash_payment_number = "01700000000"
            order = create_purchase_order(request, member, self.db)
            self.assertEqual(order.total_amount, Decimal("300.00"))
            self.assertEqual(order.status, "pending_review")

            with self.assertRaises(HTTPException) as duplicate_transaction:
                create_purchase_order(request, member, self.db)
            self.assertEqual(duplicate_transaction.exception.status_code, 409)
        finally:
            settings.bkash_payment_number = previous_number

    def test_admin_management_requires_super_admin_role(self) -> None:
        regular_admin = AdminAccount(
            email="staff@example.com",
            full_name="Staff Admin",
            password_hash="test-hash",
            role="admin",
        )
        super_admin = AdminAccount(
            email="root@example.com",
            full_name="Super Admin",
            password_hash="test-hash",
            role="super_admin",
        )

        with self.assertRaises(HTTPException) as forbidden:
            require_super_admin(regular_admin)
        self.assertEqual(forbidden.exception.status_code, 403)
        self.assertIs(require_super_admin(super_admin), super_admin)


if __name__ == "__main__":
    unittest.main()
