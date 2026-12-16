from __future__ import annotations

import re
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

ALLOWED_REGISTRATION_PRODUCTS = {
    "Botanical Skincare Set",
    "Moisturizer & Serum Set",
    "Natural Body Care Set",
    "Daily Skincare Set",
}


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
        if any(
            product not in ALLOWED_REGISTRATION_PRODUCTS
            for product in self.selected_products
        ):
            raise ValueError("Choose products from the available registration list.")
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
