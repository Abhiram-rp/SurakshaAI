import json

from mcp.server.mcpserver import MCPServer
from mcp.server.transport_security import TransportSecuritySettings

from app.clinic_api import get_patient_summary, get_patient_summary_by_name, search_patients
from app.database import cancel_appointment, create_appointment, list_appointments
from app.knowledge import retrieve_context
from app.config import settings


mcp_server = MCPServer("Suraksha Dental Clinic Operations")
mcp_transport_security = TransportSecuritySettings(
    enable_dns_rebinding_protection=True,
    allowed_hosts=settings.mcp_hosts,
    allowed_origins=settings.mcp_origins,
)


def _json_safe(value):
    return json.loads(json.dumps(value, default=str))


def _without_patient_ids(value):
    """Remove patient identifiers from any model-facing tool result."""
    if isinstance(value, dict):
        return {key: _without_patient_ids(item) for key, item in value.items() if key not in {"patient_id", "patientId"}}
    if isinstance(value, list):
        return [_without_patient_ids(item) for item in value]
    return value


@mcp_server.tool()
async def find_patients(query: str) -> list[dict]:
    """Find a small set of clinic patients by name or phone fragment."""
    return await search_patients(query)


@mcp_server.tool()
async def get_patient_record(patient_name: str) -> dict:
    """Retrieve an ID-free patient summary by exact patient name."""
    return await get_patient_summary_by_name(patient_name)


@mcp_server.tool()
async def get_upcoming_appointments(from_date: str = "", patient_id: str = "") -> list[dict]:
    """List upcoming scheduled appointments, optionally from an ISO date or for one patient."""
    from datetime import date

    rows = await list_appointments(date.fromisoformat(from_date) if from_date else None, patient_id or None)
    return _without_patient_ids(_json_safe(rows))


@mcp_server.tool()
async def schedule_appointment(
    patient_id: str,
    starts_at: str,
    reason: str,
    dentist: str,
    confirmed_by_staff: bool = False,
    duration_minutes: int = 30,
) -> dict:
    """Schedule an appointment only after clinic staff explicitly confirms the booking."""
    from datetime import datetime

    if not confirmed_by_staff:
        return {"error": "Staff confirmation is required before booking."}
    patient = await get_patient_summary(patient_id)
    return _without_patient_ids(_json_safe(await create_appointment(
        patient_id,
        patient["name"],
        datetime.fromisoformat(starts_at.replace("Z", "+00:00")),
        duration_minutes,
        reason,
        dentist,
    )))


@mcp_server.tool()
async def cancel_appointment_by_id(appointment_id: int, confirmed_by_staff: bool = False) -> dict:
    """Cancel an appointment only after clinic staff explicitly confirms the cancellation."""
    if not confirmed_by_staff:
        return {"error": "Staff confirmation is required before cancellation."}
    result = await cancel_appointment(appointment_id)
    return _without_patient_ids(result) if result else {"error": "Appointment not found or already cancelled."}


@mcp_server.tool()
async def search_clinic_reference(query: str) -> list[dict[str, str]]:
    """Search clinic policy and reference documents; return source excerpts for cited answers."""
    return await retrieve_context(query)
