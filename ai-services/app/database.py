from contextlib import asynccontextmanager
from datetime import date, datetime, time, timezone
from typing import Any
from zoneinfo import ZoneInfo

from psycopg.rows import dict_row
from psycopg_pool import AsyncConnectionPool

from app.config import settings


def _postgres_dsn() -> str:
    return settings.database_url.replace("postgresql+psycopg://", "postgresql://", 1)


pool = AsyncConnectionPool(_postgres_dsn(), open=False, kwargs={"row_factory": dict_row})


@asynccontextmanager
async def database_lifespan():
    await pool.open()
    await pool.wait()
    async with pool.connection() as connection:
        await connection.execute(
            """
            CREATE TABLE IF NOT EXISTS appointments (
                id BIGSERIAL PRIMARY KEY,
                patient_id TEXT NOT NULL,
                patient_name TEXT NOT NULL,
                starts_at TIMESTAMPTZ NOT NULL,
                duration_minutes INTEGER NOT NULL CHECK (duration_minutes BETWEEN 10 AND 240),
                reason TEXT NOT NULL,
                dentist TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'cancelled')),
                created_at TIMESTAMPTZ NOT NULL DEFAULT now()
            )
            """
        )
        await connection.execute(
            "CREATE INDEX IF NOT EXISTS appointments_starts_at_idx ON appointments (starts_at) WHERE status = 'scheduled'"
        )
        await connection.commit()
    try:
        yield
    finally:
        await pool.close()


async def create_appointment(
    patient_id: str,
    patient_name: str,
    starts_at: datetime,
    duration_minutes: int,
    reason: str,
    dentist: str,
) -> dict[str, Any]:
    if starts_at.tzinfo is None:
        raise ValueError("Appointment time must include a timezone.")
    if starts_at <= datetime.now(timezone.utc):
        raise ValueError("Appointment time must be in the future.")
    async with pool.connection() as connection:
        async with connection.transaction():
            # Serialize schedule writes so the overlap check remains safe under concurrent requests.
            await connection.execute("SELECT pg_advisory_xact_lock(772001)")
            rows = await connection.execute(
                """SELECT starts_at, duration_minutes FROM appointments
                   WHERE status = 'scheduled' AND (dentist = %s OR patient_id = %s)
                     AND starts_at < %s + (%s * interval '1 minute')
                     AND starts_at + (duration_minutes * interval '1 minute') > %s""",
                (dentist, patient_id, starts_at, duration_minutes, starts_at),
            )
            if await rows.fetchone():
                raise ValueError("The patient or dentist already has an appointment during this time.")
            result = await connection.execute(
                """INSERT INTO appointments
                   (patient_id, patient_name, starts_at, duration_minutes, reason, dentist)
                   VALUES (%s, %s, %s, %s, %s, %s) RETURNING *""",
                (patient_id, patient_name, starts_at, duration_minutes, reason, dentist),
            )
            return await result.fetchone()


async def list_appointments(from_date: date | None = None, patient_id: str | None = None) -> list[dict[str, Any]]:
    clinic_tz = ZoneInfo(settings.clinic_timezone)
    start = datetime.combine(from_date or datetime.now(clinic_tz).date(), time.min, tzinfo=clinic_tz)
    async with pool.connection() as connection:
        result = await connection.execute(
            """SELECT id, patient_id, patient_name, starts_at, duration_minutes, reason, dentist, status
               FROM appointments
               WHERE status = 'scheduled' AND starts_at >= %s
                 AND (%s::text IS NULL OR patient_id = %s)
               ORDER BY starts_at LIMIT 200""",
            (start, patient_id, patient_id),
        )
        return await result.fetchall()


async def cancel_appointment(appointment_id: int) -> dict[str, Any] | None:
    async with pool.connection() as connection:
        result = await connection.execute(
            """UPDATE appointments SET status = 'cancelled'
               WHERE id = %s AND status = 'scheduled' RETURNING id, patient_id, starts_at, status""",
            (appointment_id,),
        )
        await connection.commit()
        return await result.fetchone()
