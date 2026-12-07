from typing import Any

import httpx

from app.config import settings


async def search_patients(query: str) -> list[dict[str, Any]]:
    async with httpx.AsyncClient(base_url=settings.spring_api_url, timeout=10) as client:
        response = await client.get("patients/search", params={"q": query})
        response.raise_for_status()
    # Keep database identifiers and sensitive details inside the service boundary.
    return [
        {
            "name": patient.get("name"),
            "age": patient.get("age"),
            "gender": patient.get("gender"),
        }
        for patient in response.json()[:5]
    ]


async def get_patient_summary(patient_id: str) -> dict[str, Any]:
    async with httpx.AsyncClient(base_url=settings.spring_api_url, timeout=10) as client:
        response = await client.get(f"patients/{patient_id}")
        response.raise_for_status()
        patient = response.json()
        visits = await client.get(f"records-of-visit/patient/{patient_id}")
        visits.raise_for_status()
    return {
        "name": patient.get("name"),
        "age": patient.get("age"),
        "allergies": patient.get("allergies", [])[:20],
        "medical_history_notes": str(patient.get("medicalHistoryNotes", ""))[:2000],
        "recent_visits": [
            {
                "created_date": visit.get("createdDate"),
                "diagnosis": visit.get("diagnosis"),
                "treatment_type": visit.get("treatmentType"),
                "follow_up_date": visit.get("followUpDate"),
            }
            for visit in visits.json()[:5]
        ],
    }


async def get_patient_summary_by_name(name: str) -> dict[str, Any]:
    """Resolve an exact patient name internally, then return an ID-free summary."""
    # Resolve directly inside the service; never pass the backend ID to the model.
    async with httpx.AsyncClient(base_url=settings.spring_api_url, timeout=10) as client:
        response = await client.get("patients/search", params={"q": name})
        response.raise_for_status()
        patients = response.json()
    exact_records = [patient for patient in patients if str(patient.get("name", "")).casefold() == name.strip().casefold()]
    if len(exact_records) != 1 or not exact_records[0].get("id"):
        return {"error": "No unique exact name match was found. Ask staff to use the patient list to resolve the record."}
    return await get_patient_summary(str(exact_records[0]["id"]))
