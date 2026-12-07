import logging
import asyncio
from contextlib import AsyncExitStack, asynccontextmanager
from datetime import date, datetime
from uuid import uuid4

from fastapi import FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from langchain.mcp import MCPAdapter
from langchain_core.messages import HumanMessage
from langgraph.checkpoint.redis import AsyncRedisSaver
from starlette.routing import Mount

from app.config import settings
from app.database import cancel_appointment, create_appointment, database_lifespan, list_appointments
from app.evaluation import evaluate_response
from app.graph import build_graph
from app.knowledge import ingest_document
from app.mcp_server import mcp_server, mcp_transport_security
from app.safety import appointment_write_action as detect_write_action
from app.safety import require_ingest_key, validate_user_message
from app.schemas import (
    AppointmentCreate,
    AppointmentList,
    AppointmentView,
    ChatRequest,
    ChatResponse,
    EvaluationRequest,
    EvaluationResponse,
    KnowledgeDocument,
    KnowledgeIngestResponse,
)


logging.basicConfig(level=settings.ai_log_level.upper())
logger = logging.getLogger("suraksha.ai")
mcp_app = mcp_server.streamable_http_app(
    streamable_http_path="/",
    transport_security=mcp_transport_security,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with AsyncExitStack() as stack:
        await stack.enter_async_context(database_lifespan())
        checkpointer = await stack.enter_async_context(AsyncRedisSaver.from_conn_string(settings.redis_url))
        await checkpointer.asetup()
        await stack.enter_async_context(mcp_server.session_manager.run())
        app.state.graph = None
        app.state.checkpointer = checkpointer
        app.state.graph_lock = asyncio.Lock()
        yield


app = FastAPI(
    title="Suraksha AI",
    description="Clinic operations assistant, appointment manager, and source-grounded clinic knowledge service.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url=None,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=[
        "Content-Type",
        "X-Ingest-Key",
        "Mcp-Method",
        "Mcp-Protocol-Version",
        "Mcp-Request-Id",
        "Mcp-Session-Id",
    ],
    expose_headers=["Mcp-Session-Id", "Mcp-Protocol-Version"],
)


@app.get("/health")
async def health(request: Request) -> dict[str, str | bool]:
    return {
        "status": "ok",
        "llm_configured": settings.chat_api_configured,
        "fallback_llm_configured": bool(settings.fallback_llm_api_key),
        "embeddings_configured": bool(settings.embeddings_api_key),
        "service": settings.service_name,
    }


@app.post("/api/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest, request: Request) -> ChatResponse:
    message = validate_user_message(payload.message, settings.ai_max_input_chars)
    if not settings.chat_api_configured:
        raise HTTPException(status_code=503, detail="Set an API key for the primary LLM or its fallback to enable the assistant.")
    graph = await _get_graph(request.app)
    thread_id = payload.thread_id or str(uuid4())
    write_action = detect_write_action(message)
    if write_action == "none" and payload.thread_id:
        prior = await graph.aget_state({"configurable": {"thread_id": thread_id}})
        prior_messages = prior.values.get("messages", [])
        last_message = prior_messages[-1] if prior_messages else None
        if (
            prior.values.get("agent") == "appointments"
            and prior.values.get("write_action") in ("book", "cancel")
            and getattr(last_message, "type", "") == "ai"
            and str(getattr(last_message, "content", "")).rstrip().endswith("?")
        ):
            write_action = prior.values["write_action"]
    try:
        result = await graph.ainvoke(
            {"messages": [HumanMessage(content=message)], "write_action": write_action},
            config={
                "configurable": {"thread_id": thread_id},
                "recursion_limit": settings.ai_max_tool_steps * 3,
            },
        )
    except Exception as exc:
        logger.exception("Assistant request failed; thread_id=%s", thread_id)
        if "injection" in str(exc).lower() or "blocked" in str(exc).lower():
            raise HTTPException(status_code=400, detail="The assistant could not process that request safely.") from exc
        raise HTTPException(status_code=502, detail="The assistant could not complete this request.") from exc
    return ChatResponse(
        thread_id=thread_id,
        answer=result.get("answer", "I could not prepare an answer. Please try again."),
        agent=result.get("agent", "general"),
        citations=result.get("citations", []),
        safety_notice=(
            "AI responses support clinic administration and are not a diagnosis or treatment recommendation. "
            "Confirm clinical decisions with a licensed dentist."
        ),
    )


async def _get_graph(application: FastAPI):
    if application.state.graph is not None:
        return application.state.graph
    async with application.state.graph_lock:
        if application.state.graph is None:
            async with MCPAdapter("http://127.0.0.1:8001/mcp") as adapter:
                mcp_tools = await adapter.list_tools()
            application.state.graph = build_graph(application.state.checkpointer, mcp_tools)
    return application.state.graph


@app.post("/api/knowledge/documents", response_model=KnowledgeIngestResponse, status_code=201)
async def add_knowledge_document(
    payload: KnowledgeDocument,
    x_ingest_key: str | None = Header(default=None, alias="X-Ingest-Key"),
) -> KnowledgeIngestResponse:
    require_ingest_key(x_ingest_key, settings.ai_ingest_api_key)
    if not settings.embeddings_api_key:
        raise HTTPException(status_code=503, detail=f"Set the API key for LLM_PROVIDER={settings.llm_provider!r} before adding knowledge documents.")
    chunks_added = await ingest_document(payload.source, payload.text)
    return KnowledgeIngestResponse(source=payload.source, chunks_added=chunks_added)


@app.post("/api/evaluate", response_model=EvaluationResponse)
async def evaluate(payload: EvaluationRequest) -> EvaluationResponse:
    try:
        return await evaluate_response(payload)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("LLM evaluation failed")
        raise HTTPException(status_code=502, detail="Evaluation could not be completed.") from exc


@app.get("/api/appointments", response_model=AppointmentList)
async def get_appointments(
    from_date: date | None = Query(default=None),
    patient_id: str | None = Query(default=None, max_length=100),
) -> AppointmentList:
    rows = await list_appointments(from_date, patient_id)
    return AppointmentList(appointments=[AppointmentView(**row) for row in rows])


@app.post("/api/appointments", response_model=AppointmentView, status_code=201)
async def post_appointment(payload: AppointmentCreate) -> AppointmentView:
    if payload.starts_at.tzinfo is None:
        raise HTTPException(status_code=422, detail="starts_at must include an explicit timezone offset.")
    try:
        from app.clinic_api import get_patient_summary

        patient = await get_patient_summary(payload.patient_id)
        row = await create_appointment(
            payload.patient_id,
            patient["name"],
            payload.starts_at,
            payload.duration_minutes,
            payload.reason,
            payload.dentist,
        )
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Appointment could not be created")
        raise HTTPException(status_code=502, detail="Patient validation or appointment booking failed.") from exc
    return AppointmentView(**row)


@app.delete("/api/appointments/{appointment_id}", status_code=204)
async def delete_appointment(appointment_id: int) -> None:
    result = await cancel_appointment(appointment_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Appointment not found or already cancelled.")


# The MCP server exposes the same read and scheduling operations to MCP clients.
app.router.routes.append(Mount("/mcp", app=mcp_app))
