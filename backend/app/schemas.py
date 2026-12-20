from __future__ import annotations

import re
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    computed_field,
    field_validator,
    model_validator,
)


def normalize_phone(value: str) -> str:
    phone = re.sub(r"[\s().-]", "", value.strip())
    if not re.fullmatch(r"\+?[0-9]{7,15}", phone):
        raise ValueError("Enter a valid phone number.")

    digits = phone[1:] if phone.startswith("+") else phone
    if digits.startswith("880"):
        national_number = digits[3:]
        if len(national_number) == 11 and national_number.startswith("01"):
            return national_number
        if len(national_number) == 10 and national_number.startswith("1"):
            return f"0{national_number}"

    return phone


def phone_lookup_values(value: str) -> tuple[str, ...]:
    phone = normalize_phone(value)
    if len(phone) != 11 or not phone.startswith("01"):
        return (phone,)

    subscriber_number = phone[1:]
    return (
        phone,
        f"+880{subscriber_number}",
        f"880{subscriber_number}",
        f"+880{phone}",
        f"880{phone}",
    )


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=120)
    phone: str = Field(min_length=7, max_length=32)
    referral_code: str | None = Field(default=None, max_length=64)
    password: str = Field(min_length=8, max_length=128)
    selected_products: list[str] = Field(min_length=2, max_length=2)
    privacy_policy_accepted: bool

    @field_validator("full_name")
    @classmethod
    def clean_full_name(cls, value: str) -> str:
        full_name = value.strip()
        if not full_name:
            raise ValueError("Enter your full name.")
        return full_name

    @field_validator("phone")
    @classmethod
    def clean_phone(cls, value: str) -> str:
        return normalize_phone(value)

    @field_validator("referral_code")
    @classmethod
    def clean_referral_code(cls, value: str | None) -> str | None:
        if value is None:
            return None
        code = value.strip()
        return code.upper() or None

    @model_validator(mode="after")
    def validate_registration(self) -> RegisterRequest:
        if len(set(self.selected_products)) != 2:
            raise ValueError("Choose two different products.")
        if not self.privacy_policy_accepted:
            raise ValueError("You must accept the Privacy Policy.")
        return self


class LoginRequest(BaseModel):
    phone: str = Field(min_length=7, max_length=32)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("phone")
    @classmethod
    def clean_phone(cls, value: str) -> str:
        return normalize_phone(value)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    phone: str
    referral_code: str | None
    own_referral_code: str
    selected_products: list[str]
    wallet_balance: Decimal
    privacy_policy_accepted_at: datetime
    created_at: datetime


class AuthResponse(BaseModel):
    user: UserResponse


class PurchaseOrderItemRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    quantity: int = Field(ge=1, le=20)


class CreatePurchaseOrderRequest(BaseModel):
    order_type: Literal["activation", "shop"]
    items: list[PurchaseOrderItemRequest] = Field(default_factory=list, max_length=8)
    payment_method: Literal["bkash", "nagad"]
    transaction_id: str = Field(min_length=4, max_length=128)

    @field_validator("transaction_id")
    @classmethod
    def clean_transaction_id(cls, value: str) -> str:
        transaction_id = value.strip().upper()
        if not transaction_id:
            raise ValueError("Enter the payment transaction ID.")
        return transaction_id

    @model_validator(mode="after")
    def validate_order_items(self) -> CreatePurchaseOrderRequest:
        if self.order_type == "shop" and not self.items:
            raise ValueError("Choose at least one shop product.")
        if self.order_type == "activation" and self.items:
            raise ValueError("Activation orders do not accept custom products.")
        if len({item.name for item in self.items}) != len(self.items):
            raise ValueError("Each shop product can only be listed once.")
        return self


class PurchaseOrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_type: str
    items: list[dict[str, object]]
    total_amount: Decimal
    status: str
    payment_method: str
    transaction_id: str
    review_note: str | None
    created_at: datetime
    reviewed_at: datetime | None


class PaymentConfigResponse(BaseModel):
    bkash_number: str | None
    nagad_number: str | None
    activation_price: Decimal
    shop_products: dict[str, Decimal]


class PublicStatsResponse(BaseModel):
    total_users: int
    active_users: int
    total_chp_members: int


class ReferralGenerationResponse(BaseModel):
    generation: int
    member_count: int
    earnings: Decimal


class DirectReferralActivationResponse(BaseModel):
    member_id: str
    latest_activation_at: datetime | None
    expires_at: datetime | None
    days_remaining: int | None
    is_active: bool


class ReferralSummaryResponse(BaseModel):
    referral_code: str
    direct_referrals: int
    activation_window_days: int
    direct_referral_activations: list[DirectReferralActivationResponse]
    activated_direct_referrals: int
    required_activated_direct_referrals: int
    share_and_earn_enabled: bool
    total_earnings: Decimal
    generations: list[ReferralGenerationResponse]


class ReferralNetworkMemberResponse(BaseModel):
    member_id: str
    direct_referrals: int
    children: list[ReferralNetworkMemberResponse] = Field(default_factory=list)


class ReferralNetworkResponse(BaseModel):
    total_team_members: int
    direct_referrals: int
    members: list[ReferralNetworkMemberResponse]


class AdminOrderResponse(PurchaseOrderResponse):
    user_id: int
    member_id: str
    full_name: str
    phone: str


class RejectOrderRequest(BaseModel):
    reason: str = Field(min_length=3, max_length=300)

    @field_validator("reason")
    @classmethod
    def clean_reason(cls, value: str) -> str:
        reason = value.strip()
        if not reason:
            raise ValueError("Enter a reason for rejecting the order.")
        return reason


def normalize_email(value: str) -> str:
    email = value.strip().lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise ValueError("Enter a valid email address.")
    return email


class AdminLoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def clean_email(cls, value: str) -> str:
        return normalize_email(value)


class CreateAdminRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=12, max_length=128)

    @field_validator("full_name")
    @classmethod
    def clean_admin_name(cls, value: str) -> str:
        full_name = value.strip()
        if not full_name:
            raise ValueError("Enter the administrator's name.")
        return full_name

    @field_validator("email")
    @classmethod
    def clean_admin_email(cls, value: str) -> str:
        return normalize_email(value)


class AdminStatusRequest(BaseModel):
    is_active: bool


class AdminAccountResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: Literal["admin", "super_admin"]
    is_active: bool
    created_at: datetime


class AdminAuthResponse(BaseModel):
    admin: AdminAccountResponse


class AdminOverviewResponse(BaseModel):
    total_users: int
    total_activation_sales: int
    activation_sales_value: Decimal
    total_chp: int
    total_chp_investment: Decimal
    shop_products: int
    shop_product_sales_value: Decimal
    total_investment: Decimal
    pending_orders: int
    approved_orders: int
    rejected_orders: int
    approved_order_value: Decimal
    active_admins: int


class HomepageBrandContent(BaseModel):
    logo_url: str = Field(min_length=1, max_length=512)
    logo_alt: str = Field(min_length=1, max_length=160)

    @field_validator("logo_url")
    @classmethod
    def validate_logo_url(cls, value: str) -> str:
        return validate_asset_path(value)


class HomepageNavigationContent(BaseModel):
    home: str = Field(min_length=1, max_length=80)
    activation: str = Field(min_length=1, max_length=80)
    how_it_works: str = Field(min_length=1, max_length=80)
    about: str = Field(min_length=1, max_length=80)
    shop: str = Field(min_length=1, max_length=80)
    login: str = Field(min_length=1, max_length=80)
    signup: str = Field(min_length=1, max_length=80)


class HomepageHeroContent(BaseModel):
    badge: str = Field(min_length=1, max_length=120)
    title_lead: str = Field(min_length=1, max_length=120)
    title_highlight: str = Field(min_length=1, max_length=120)
    tagline: str = Field(min_length=1, max_length=300)
    primary_button: str = Field(min_length=1, max_length=80)
    secondary_button: str = Field(min_length=1, max_length=80)
    image_url: str = Field(min_length=1, max_length=512)
    image_alt: str = Field(min_length=1, max_length=300)
    stats_labels: list[str] = Field(min_length=3, max_length=3)

    @field_validator("image_url")
    @classmethod
    def validate_image_url(cls, value: str) -> str:
        return validate_asset_path(value)


class HomepageFeature(BaseModel):
    icon: Literal[
        "sprout",
        "users",
        "support",
        "compass",
        "lock",
        "globe",
        "target",
        "heart",
        "lightbulb",
    ] = "sprout"
    title: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1, max_length=500)


class HomepageSectionContent(BaseModel):
    eyebrow: str = Field(min_length=1, max_length=120)
    title: str = Field(min_length=1, max_length=180)
    description: str = Field(min_length=1, max_length=600)


class HomepageFeatureSection(HomepageSectionContent):
    items: list[HomepageFeature] = Field(min_length=1, max_length=8)


class HomepageActivationContent(BaseModel):
    eyebrow: str = Field(min_length=1, max_length=120)
    title_lead: str = Field(min_length=1, max_length=120)
    title_highlight: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1, max_length=600)
    highlights: list[str] = Field(min_length=1, max_length=8)
    price_label: str = Field(min_length=1, max_length=80)
    price: Decimal = Field(gt=0, le=1_000_000)
    note: str = Field(min_length=1, max_length=600)
    product_badge: str = Field(min_length=1, max_length=80)
    product_button: str = Field(min_length=1, max_length=80)


class HomepageStep(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1, max_length=500)


class HomepageStepsContent(HomepageSectionContent):
    steps: list[HomepageStep] = Field(min_length=1, max_length=8)


class HomepageAboutContent(HomepageSectionContent):
    button_label: str = Field(min_length=1, max_length=80)
    reasons: list[HomepageFeature] = Field(min_length=1, max_length=8)


class HomepageShopContent(BaseModel):
    eyebrow: str = Field(min_length=1, max_length=120)
    title: str = Field(min_length=1, max_length=180)
    description: str = Field(min_length=1, max_length=600)


class HomepageFooterContent(BaseModel):
    description: str = Field(min_length=1, max_length=500)
    social_note: str = Field(min_length=1, max_length=300)
    quick_links_heading: str = Field(min_length=1, max_length=100)
    programme_heading: str = Field(min_length=1, max_length=100)
    programme_name: str = Field(min_length=1, max_length=100)
    programme_description: str = Field(min_length=1, max_length=160)
    programme_secondary_name: str = Field(min_length=1, max_length=100)
    copyright_text: str = Field(min_length=1, max_length=200)
    tagline: str = Field(min_length=1, max_length=200)


class HomepageContent(BaseModel):
    brand: HomepageBrandContent
    navigation: HomepageNavigationContent
    hero: HomepageHeroContent
    benefits: HomepageFeatureSection
    activation: HomepageActivationContent
    how_it_works: HomepageStepsContent
    about: HomepageAboutContent
    shop: HomepageShopContent
    footer: HomepageFooterContent


class CatalogProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=1000)
    price: Decimal = Field(gt=0, le=1_000_000)
    cost_price: Decimal = Field(default=Decimal("0.00"), ge=0, le=1_000_000)
    discount_amount: Decimal = Field(default=Decimal("0.00"), ge=0, le=1_000_000)
    image_url: str = Field(min_length=1, max_length=512)
    image_url_2: str | None = Field(default=None, max_length=512)
    sort_order: int = Field(default=0, ge=0, le=10000)
    is_active: bool = True

    @model_validator(mode="after")
    def validate_pricing(self) -> CatalogProductBase:
        if self.discount_amount > self.price:
            raise ValueError("Discount cannot be greater than the selling price.")
        return self

    @field_validator("name", "description")
    @classmethod
    def trim_product_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("name")
    @classmethod
    def validate_product_name(cls, value: str) -> str:
        if not value:
            raise ValueError("Enter a product name.")
        return value

    @field_validator("image_url")
    @classmethod
    def validate_product_image_url(cls, value: str) -> str:
        return validate_asset_path(value)

    @field_validator("image_url_2")
    @classmethod
    def validate_secondary_product_image_url(cls, value: str | None) -> str | None:
        return validate_asset_path(value) if value is not None else None


class CatalogProductCreate(CatalogProductBase):
    category: Literal["activation", "shop"]


class CatalogProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=1000)
    price: Decimal | None = Field(default=None, gt=0, le=1_000_000)
    cost_price: Decimal | None = Field(default=None, ge=0, le=1_000_000)
    discount_amount: Decimal | None = Field(default=None, ge=0, le=1_000_000)
    image_url: str | None = Field(default=None, min_length=1, max_length=512)
    image_url_2: str | None = Field(default=None, max_length=512)
    sort_order: int | None = Field(default=None, ge=0, le=10000)
    is_active: bool | None = None

    @model_validator(mode="after")
    def validate_discount_fields(self) -> CatalogProductUpdate:
        if (
            self.price is not None
            and self.discount_amount is not None
            and self.discount_amount > self.price
        ):
            raise ValueError("Discount cannot be greater than the selling price.")
        return self

    @field_validator("name", "description")
    @classmethod
    def trim_updated_product_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return value.strip()

    @field_validator("name")
    @classmethod
    def validate_updated_product_name(cls, value: str | None) -> str | None:
        if value == "":
            raise ValueError("Enter a product name.")
        return value

    @field_validator("image_url")
    @classmethod
    def validate_updated_product_image_url(cls, value: str | None) -> str | None:
        return validate_asset_path(value) if value is not None else None

    @field_validator("image_url_2")
    @classmethod
    def validate_updated_secondary_product_image_url(cls, value: str | None) -> str | None:
        return validate_asset_path(value) if value is not None else None


class CatalogProductResponse(CatalogProductBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category: Literal["activation", "shop"]
    created_at: datetime
    updated_at: datetime

    @computed_field
    @property
    def effective_price(self) -> Decimal:
        return max(Decimal("0.00"), self.price - self.discount_amount)

    @computed_field
    @property
    def profit_amount(self) -> Decimal:
        return self.effective_price - self.cost_price


class UploadedImageResponse(BaseModel):
    url: str


def validate_asset_path(value: str) -> str:
    path = value.strip()
    if (
        not path.startswith("/")
        or path.startswith("//")
        or "\\" in path
        or ".." in path.split("/")
    ):
        raise ValueError("Use a local image path.")
    return path
