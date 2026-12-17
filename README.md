# One App, Three Backends

One React front end, three interchangeable backends (Express, FastAPI, Spring Boot) that implement the same REST contract defined in `openapi.yaml`.

Requirements: Node.js 24 or newer, Python 3.12, Java 17, Maven, and Docker Compose.

```mermaid
flowchart LR
  UI[React + Vite UI] -->|REST /api/tasks| N[Express :8001]
  UI --> F[FastAPI :8002]
  UI --> S[Spring Boot :8003]
  C[(openapi.yaml)] -.contract.- N
  C -.contract.- F
  C -.contract.- S
```

## Run
```bash
# pick any or all
cd backend-node && npm ci && npm start               # :8001
cd backend-fastapi && pip install -r requirements.txt && uvicorn main:app --port 8002
cd backend-spring && mvn spring-boot:run             # :8003
# front end (switch backends from the dropdown)
cd frontend && npm ci && npm run dev
# or build all three backend images
docker compose up --build
```

## Test
`npm test` (Node), `pytest` (FastAPI), `mvn test` (Spring Boot). CI runs all of them plus the front-end build and the Docker builds (`.github/workflows/ci.yml`).

## API
`GET /api/info` returns `{backend, language}`; the UI shows it as a badge so every recording makes clear which backend is active.
`GET /api/tasks` · `POST /api/tasks {title}` · `PATCH /api/tasks/{id} {title?, done?}` · `DELETE /api/tasks/{id}`. A title is 1 to 120 characters; invalid input returns 400 and an unknown id returns 404 on all three backends. Storage is in memory.

## What I learned comparing the stacks
Implementing the same task API in Express, FastAPI, and Spring Boot highlighted different patterns: compact route handlers in Express, typed request validation in FastAPI, and controller/model separation in Spring Boot. For this small in-memory API, each implements the contract well; the best fit depends on team experience and project needs.

See `DEMO.md` for how to record one demo video per backend.
