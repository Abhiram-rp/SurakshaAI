# Suraksha AI

FastAPI AI services for Suraksha Dental. The service connects to the existing Spring Boot API for patient and visit records; uses LangGraph and MCP for operational agents; stores clinic reference material and appointments in PostgreSQL with pgvector; and uses Redis for LangGraph conversation checkpoints.

## Features

- **Clinic assistant:** LangGraph supervisor routes requests to patient, appointment, clinic knowledge, or general clinic agents.
- **Patient retrieval:** reads a small patient summary and recent visit details from Spring Boot (`/api/patients` and `/api/records-of-visit/patient/{id}`). The service does not query MongoDB directly.
- **Appointment management:** create, list, and cancel appointments in PostgreSQL after validating the patient against Spring Boot. Appointment bookings check dentist schedule overlaps; AI tools require clear staff intent, and MCP writes require `confirmed_by_staff=true`.
- **Clinic RAG:** source-tagged text is split into overlapping chunks, embedded, and stored with LangChain PGVector. Answers can return source citations.
- **LLM evaluation:** `/api/evaluate` scores groundedness and expected-fact coverage using a structured LLM judge.
- **LLM fallback:** Gemini remains the primary chat/evaluation provider; requests fall back to Groq when Gemini calls fail. Tool calls and structured outputs are sent through the same fallback path. Groq is not an embedding provider here, so Gemini (or the selected embeddings provider) must still be available for RAG ingestion and search.
- **MCP:** streamable HTTP tools are served at `/mcp` for patient lookup, appointment management, and source search.
- **Safeguards:** input length checks and common prompt-injection phrase rejection, untrusted-data system prompts, constrained tools, and a clinical safety notice. These are defense-in-depth measures, not a guarantee against all prompt injection.

## Local setup

Requirements: Python 3.12+, Docker with Compose, the existing Spring Boot app and MongoDB, and provider API keys. Gemini is selected as the chat and embeddings provider by the supplied `.env.example`, with Groq configured as chat/evaluation fallback.

1. Copy `.env.example` to `.env`. Set `GEMINI_API_KEY`, `GROQ_API_KEY`, and a unique `AI_INGEST_API_KEY`. Gemini handles embeddings; Groq is tried for chat and evaluation if Gemini fails. You can disable fallback with `FALLBACK_LLM_PROVIDER=`.
2. Start PostgreSQL/pgvector, Redis, and the API:

   ```powershell
   docker compose up --build
   ```

3. Run the existing backend separately from `Suraksha-backend/SurakshaDental` and make sure it is reachable at `http://localhost:8080` from the host. The compose container reaches it through `host.docker.internal`.
4. Open `http://localhost:8001/docs`; health is available at `http://localhost:8001/health` and MCP at `http://localhost:8001/mcp`.
5. Run the Angular app from `Suraksha-frontend/angularapp` with `npm start`; use the **AI clinic assistant** quick action on the dashboard.

For a local Python process instead of the AI API container, install `requirements.txt` in a virtual environment, start only the `postgres` and `redis` Compose services, set `DATABASE_URL` to port `5433` and `REDIS_URL` to port `6380`, then run `uvicorn app.main:app --reload --port 8001` from this directory. Set `SPRING_API_URL=http://localhost:8080/api`.

## API outline

- `POST /api/chat` — `{ "message": "...", "thread_id": "optional stable conversation ID" }`
- `POST /api/knowledge/documents` — source and document text; requires `X-Ingest-Key` matching `AI_INGEST_API_KEY`.
- `POST /api/evaluate` — question, answer, expected facts, and source excerpts.
- `GET /api/appointments?from_date=YYYY-MM-DD&patient_id=...`
- `POST /api/appointments` — patient ID, ISO `starts_at` including timezone, duration, reason, dentist.
- `DELETE /api/appointments/{id}` — soft-cancel an appointment.

## Deployment

`Dockerfile` and `docker-compose.yml` provide the local container setup. Kubernetes templates are in `k8s/`. Before applying them, copy `k8s/secret.example.yaml` to a private deployment-managed Secret, replace every placeholder, set the deployed Spring service URL, MCP host allowlist, and real browser origin in the ConfigMap, build/publish the image, and set its image in `stack.yaml`. The sample PostgreSQL credentials are development-only.

## Privacy and production requirements

The current Suraksha application has no authentication/authorization layer. Do not expose this service or its MCP endpoint publicly until requests are protected by the clinic's authenticated gateway and patient-level authorization. Patient summaries sent to the configured LLM provider leave the clinic's own infrastructure; confirm the provider, retention settings, and applicable clinic requirements before using real patient data. Restrict access to `/api/evaluate` and `/api/knowledge/documents`, use TLS, rotate secrets, and back up PostgreSQL and Redis appropriately. The current `AI_INGEST_API_KEY` protects ingestion only; it is not general API authentication.

## Current boundaries

- Appointment data is stored in this AI service's PostgreSQL database, separate from the existing patient/visit MongoDB collections.
- Clinic knowledge is empty until staff load approved clinic documents through the protected ingestion endpoint.
- Appointment times must include a timezone offset. The clinic timezone defaults to `Asia/Kolkata` and can be changed with `CLINIC_TIMEZONE`. No calendar-provider sync, dentist leave schedule, or chair/resource allocation exists yet.
- Appointments refer to MongoDB patient IDs but live in PostgreSQL, so deleting a patient in the existing Spring service does not currently cascade to appointment rows.
- The service reports health and whether the LLM key is configured; the API remains available for health/MCP when the key is absent, while chat, RAG, and evaluation need it.
