from __future__ import annotations

import re

from pydantic import Field
from pydantic import SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


PRODUCTION_FRONTEND_ORIGINS = (
    "https://communityhubbd.com",
    "https://www.communityhubbd.com",
)


class Settings(BaseSettings):
    database_url: str = (
        "postgresql+psycopg://community_hub:community_hub"
        "@localhost:5432/community_hub"
    )
    frontend_origins: str = "http://localhost:3000"
    session_ttl_seconds: int = Field(default=2_592_000, gt=0)
    cookie_secure: bool = False
    bkash_payment_number: str = ""
    nagad_payment_number: str = ""
    super_admin_email: str = ""
    super_admin_password: SecretStr = SecretStr("")
    super_admin_name: str = "Community Hub Super Admin"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("super_admin_email")
    @classmethod
    def normalize_super_admin_email(cls, value: str) -> str:
        return value.strip().lower()

    @model_validator(mode="after")
    def validate_super_admin_bootstrap(self) -> Settings:
        password = self.super_admin_password.get_secret_value()
        if bool(self.super_admin_email) != bool(password):
            raise ValueError(
                "Configure both SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD "
                "to bootstrap the first super admin."
            )
        if self.super_admin_email and not re.fullmatch(
            r"[^@\s]+@[^@\s]+\.[^@\s]+",
            self.super_admin_email,
        ):
            raise ValueError("SUPER_ADMIN_EMAIL must be a valid email address.")
        if password and len(password) < 12:
            raise ValueError("SUPER_ADMIN_PASSWORD must be at least 12 characters.")
        return self

    @property
    def cors_origins(self) -> list[str]:
        configured_origins = [
            origin.strip()
            for origin in self.frontend_origins.split(",")
            if origin.strip()
        ]
        return list(dict.fromkeys([*configured_origins, *PRODUCTION_FRONTEND_ORIGINS]))


settings = Settings()
