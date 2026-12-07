from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    thread_id: str | None = Field(default=None, min_length=1, max_length=100)


class Citation(BaseModel):
    source: str
    excerpt: str


class ChatResponse(BaseModel):
    thread_id: str
    answer: str
    agent: Literal["patient", "appointments", "knowledge", "general"]
    citations: list[Citation] = Field(default_factory=list)
    safety_notice: str | None = None


class KnowledgeDocument(BaseModel):
    source: str = Field(min_length=1, max_length=200)
    text: str = Field(min_length=30, max_length=30000)


class KnowledgeIngestResponse(BaseModel):
    source: str
    chunks_added: int


class EvaluationRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    answer: str = Field(min_length=1, max_length=5000)
    expected_facts: list[str] = Field(min_length=1, max_length=20)
    sources: list[str] = Field(default_factory=list, max_length=20)


class EvaluationResponse(BaseModel):
    groundedness: float = Field(ge=0, le=1)
    fact_coverage: float = Field(ge=0, le=1)
    passed: bool
    rationale: str


class AppointmentCreate(BaseModel):
    patient_id: str = Field(min_length=1, max_length=100)
    starts_at: datetime
    duration_minutes: int = Field(default=30, ge=10, le=240)
    reason: str = Field(min_length=2, max_length=500)
    dentist: str = Field(min_length=2, max_length=120)


class AppointmentView(BaseModel):
    id: int
    patient_id: str
    patient_name: str
    starts_at: datetime
    duration_minutes: int
    reason: str
    dentist: str
    status: str


class AppointmentList(BaseModel):
    appointments: list[AppointmentView]


class AgentAnswer(BaseModel):
    answer: str = Field(description="A concise answer grounded in tool results and supplied sources.")
    citations: list[Citation] = Field(default_factory=list)
