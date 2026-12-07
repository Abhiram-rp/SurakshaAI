import asyncio

from langchain_core.documents import Document
from langchain_postgres import PGVector
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.config import settings
from app.models import create_embeddings


def _embeddings():
    if not settings.embeddings_api_key:
        raise RuntimeError(f"Configure the API key for LLM_PROVIDER={settings.llm_provider!r} for knowledge embeddings.")
    return create_embeddings()


def _store() -> PGVector:
    return PGVector(
        embeddings=_embeddings(),
        collection_name=settings.pgvector_collection,
        connection=settings.database_url,
        use_jsonb=True,
    )


def _split_document(source: str, text: str) -> list[Document]:
    splitter = RecursiveCharacterTextSplitter(chunk_size=900, chunk_overlap=120)
    chunks = splitter.create_documents([text], metadatas=[{"source": source}])
    return chunks


async def ingest_document(source: str, text: str) -> int:
    chunks = _split_document(source, text)

    def add_chunks():
        return _store().add_documents(chunks)

    await asyncio.to_thread(add_chunks)
    return len(chunks)


async def retrieve_context(query: str) -> list[dict[str, str]]:

    def search():
        return _store().similarity_search(query, 5)

    docs = await asyncio.to_thread(search)
    return [
        {"source": str(doc.metadata.get("source", "Clinic knowledge base")), "excerpt": doc.page_content[:1200]}
        for doc in docs
    ]
