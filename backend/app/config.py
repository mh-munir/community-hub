from pydantic import Field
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
    admin_review_token: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> list[str]:
        configured_origins = [
            origin.strip()
            for origin in self.frontend_origins.split(",")
            if origin.strip()
        ]
        return list(dict.fromkeys([*configured_origins, *PRODUCTION_FRONTEND_ORIGINS]))


settings = Settings()
