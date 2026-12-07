from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    service_name: str = "suraksha-ai"
    llm_provider: str = "gemini"
    fallback_llm_provider: str = "groq"
    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    openai_embedding_model: str = "text-embedding-3-small"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash"
    gemini_embedding_model: str = "gemini-embedding-001"
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-20b"
    database_url: str = "postgresql+psycopg://suraksha:suraksha@localhost:5432/suraksha_ai"
    redis_url: str = "redis://localhost:6379/0"
    spring_api_url: str = "http://localhost:8080/api"
    clinic_timezone: str = "Asia/Kolkata"
    ai_allowed_origins: str = "http://localhost:4200"
    mcp_allowed_hosts: str = "localhost:*,127.0.0.1:*,[::1]:*"
    mcp_allowed_origins: str = "http://localhost:4200"
    ai_ingest_api_key: str = ""
    ai_max_input_chars: int = 4000
    ai_max_tool_steps: int = 8
    ai_log_level: str = "INFO"
    pgvector_collection: str = "suraksha_clinic_knowledge"

    @property
    def llm_api_key(self) -> str:
        if self.llm_provider.strip().lower() == "gemini":
            return self.gemini_api_key
        if self.llm_provider.strip().lower() == "openai":
            return self.openai_api_key
        if self.llm_provider.strip().lower() == "groq":
            return self.groq_api_key
        return ""

    @property
    def fallback_llm_api_key(self) -> str:
        provider = self.fallback_llm_provider.strip().lower()
        if provider == "groq":
            return self.groq_api_key
        if provider == "openai":
            return self.openai_api_key
        if provider == "gemini":
            return self.gemini_api_key
        return ""

    @property
    def chat_api_configured(self) -> bool:
        return bool(self.llm_api_key or self.fallback_llm_api_key)

    @property
    def embeddings_api_key(self) -> str:
        provider = self.llm_provider.strip().lower()
        if provider == "gemini":
            return self.gemini_api_key
        if provider == "openai":
            return self.openai_api_key
        return ""

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.ai_allowed_origins.split(",") if origin.strip()]

    @property
    def mcp_hosts(self) -> list[str]:
        return [host.strip() for host in self.mcp_allowed_hosts.split(",") if host.strip()]

    @property
    def mcp_origins(self) -> list[str]:
        return [origin.strip() for origin in self.mcp_allowed_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
