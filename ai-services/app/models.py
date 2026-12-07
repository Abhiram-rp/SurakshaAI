import logging

from langchain_core.embeddings import Embeddings
from langchain_core.language_models import BaseChatModel
from langchain_core.outputs import ChatResult
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_groq import ChatGroq
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from pydantic import ConfigDict

from app.config import settings

logger = logging.getLogger("suraksha.ai.models")


class FallbackChatModel(BaseChatModel):
    """Try the configured primary model, then the secondary provider on errors."""

    primary: BaseChatModel
    fallback: BaseChatModel
    primary_provider: str
    fallback_provider: str
    model_config = ConfigDict(arbitrary_types_allowed=True)

    @property
    def _llm_type(self) -> str:
        return f"{self.primary_provider}-with-{self.fallback_provider}-fallback"

    def _generate(self, messages, stop=None, run_manager=None, **kwargs) -> ChatResult:
        try:
            return self.primary._generate(messages, stop=stop, run_manager=run_manager, **kwargs)
        except Exception as primary_error:
            logger.warning(
                "Primary chat provider %s failed; trying %s (%s)",
                self.primary_provider,
                self.fallback_provider,
                type(primary_error).__name__,
            )
            return self.fallback._generate(messages, stop=stop, run_manager=run_manager, **kwargs)

    async def _agenerate(self, messages, stop=None, run_manager=None, **kwargs) -> ChatResult:
        try:
            return await self.primary._agenerate(messages, stop=stop, run_manager=run_manager, **kwargs)
        except Exception as primary_error:
            logger.warning(
                "Primary chat provider %s failed; trying %s (%s)",
                self.primary_provider,
                self.fallback_provider,
                type(primary_error).__name__,
            )
            return await self.fallback._agenerate(messages, stop=stop, run_manager=run_manager, **kwargs)

    def bind_tools(self, tools, **kwargs):
        primary = self.primary.bind_tools(tools, **kwargs)
        fallback = self.fallback.bind_tools(tools, **kwargs)
        return primary.with_fallbacks([fallback])

    def with_structured_output(self, schema, *, include_raw=False, **kwargs):
        primary = self.primary.with_structured_output(schema, include_raw=include_raw, **kwargs)
        fallback = self.fallback.with_structured_output(schema, include_raw=include_raw, **kwargs)
        return primary.with_fallbacks([fallback])


def _create_provider_model(provider: str, *, temperature: float) -> BaseChatModel:
    if provider == "gemini":
        return ChatGoogleGenerativeAI(
            model=settings.gemini_model,
            api_key=settings.gemini_api_key,
            temperature=temperature,
            max_retries=2,
            timeout=30,
        )
    if provider == "openai":
        return ChatOpenAI(
            model=settings.openai_model,
            api_key=settings.openai_api_key,
            temperature=temperature,
            max_retries=2,
            timeout=30,
        )
    if provider == "groq":
        return ChatGroq(
            model=settings.groq_model,
            api_key=settings.groq_api_key,
            temperature=temperature,
            max_retries=2,
            timeout=30,
        )
    raise RuntimeError("LLM provider must be 'gemini', 'openai', or 'groq'.")


def _provider_key(provider: str) -> str:
    return {
        "gemini": settings.gemini_api_key,
        "openai": settings.openai_api_key,
        "groq": settings.groq_api_key,
    }.get(provider, "")


def create_chat_model(*, temperature: float = 0) -> BaseChatModel:
    provider = settings.llm_provider.strip().lower()
    fallback_provider = settings.fallback_llm_provider.strip().lower()
    if provider not in ("gemini", "openai", "groq"):
        raise RuntimeError("LLM_PROVIDER must be 'gemini', 'openai', or 'groq'.")
    if fallback_provider not in ("", "gemini", "openai", "groq"):
        raise RuntimeError("FALLBACK_LLM_PROVIDER must be empty, 'gemini', 'openai', or 'groq'.")

    primary_key = _provider_key(provider)
    fallback_key = _provider_key(fallback_provider) if fallback_provider and fallback_provider != provider else ""
    if not primary_key and not fallback_key:
        raise RuntimeError(f"Configure an API key for {provider} or its fallback provider.")
    if not primary_key:
        logger.warning("Primary chat provider %s has no API key; using %s directly", provider, fallback_provider)
        return _create_provider_model(fallback_provider, temperature=temperature)

    primary = _create_provider_model(provider, temperature=temperature)
    if not fallback_key:
        return primary
    fallback = _create_provider_model(fallback_provider, temperature=temperature)
    return FallbackChatModel(
        primary=primary,
        fallback=fallback,
        primary_provider=provider,
        fallback_provider=fallback_provider,
    )


def create_embeddings() -> Embeddings:
    provider = settings.llm_provider.strip().lower()
    if provider == "gemini":
        return GoogleGenerativeAIEmbeddings(
            model=settings.gemini_embedding_model,
            google_api_key=settings.gemini_api_key,
        )
    if provider == "openai":
        return OpenAIEmbeddings(
            model=settings.openai_embedding_model,
            api_key=settings.openai_api_key,
        )
    raise RuntimeError("LLM_PROVIDER must be 'gemini' or 'openai' to provide embeddings.")
