# Little List: DevOps demo

A small task-tracking app with a FastAPI API, PostgreSQL persistence, and a React frontend. The API supports create, list, read, update, and delete operations for tasks.

## Run locally

Requirements: Docker and Docker Compose.

```sh
cp .env.example .env   # optional for reference; Compose has local DB defaults
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). The API is available at `/api/tasks`; health endpoints are `/health` and `/health/ready`. Compose creates a local Postgres database and a named volume for its data. To reset local data, run `docker compose down -v`.

## Connect Amazon RDS PostgreSQL later

The application already reads `DATABASE_URL`; no application code change is needed when you have the RDS connection details. Set it as a backend environment variable, for example (URL-encode special characters in the password):

```text
postgresql+psycopg://USERNAME:PASSWORD@RDS-ENDPOINT:5432/DATABASE?sslmode=require
```

Store the real URL in your deployment secret manager (for example, AWS Secrets Manager and an ECS task-definition secret), not in this repository or a committed `.env` file. Ensure the RDS security group allows inbound PostgreSQL traffic from the ECS task security group. Local Compose intentionally uses its own Postgres service.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/tasks` | List tasks |
| `POST` | `/api/tasks` | Create `{ "title": "...", "description": "..." }` |
| `GET` | `/api/tasks/{id}` | Read one task |
| `PUT` | `/api/tasks/{id}` | Replace task title, description, and completed state |
| `DELETE` | `/api/tasks/{id}` | Delete a task |
| `GET` | `/health` | Liveness check |
| `GET` | `/health/ready` | Database readiness check |

FastAPI's interactive API docs are at `/docs` when running the backend directly.

## Run tests locally

Start the Compose database, then in another shell:

```sh
python -m venv .venv && source .venv/bin/activate
pip install -r backend/requirements.txt
DATABASE_URL=postgresql+psycopg://demo:demo@localhost:5432/taskdb PYTHONPATH=backend pytest tests/unit tests/integration
```

The integration tests use and clear the configured database. Use a disposable database for tests. Acceptance checks and k6 scripts target a deployed staging service.

## GitHub Actions / AWS setup

CI runs unit and Postgres integration tests, builds the frontend, runs Bandit SAST, and on `main` can push backend/frontend images to ECR and redeploy ECS staging services. CD runs staging acceptance, OWASP ZAP baseline DAST, and k6 load/stress checks. A manually dispatched CD workflow can promote a SHA-tagged pair of images to the `prod` tag and redeploy production ECS services after those checks pass. Protect the GitHub `production` environment with required reviewers to gate the release.

Configure these GitHub repository variables to enable deployments:

- `AWS_ROLE_TO_ASSUME`, `AWS_REGION`
- `BACKEND_ECR_REPOSITORY`, `FRONTEND_ECR_REPOSITORY`
- `ECS_CLUSTER`, `STAGING_BACKEND_SERVICE`, `STAGING_FRONTEND_SERVICE`
- `STAGING_URL` (public staging frontend/API origin)
- `PROD_BACKEND_SERVICE`, `PROD_FRONTEND_SERVICE`

The AWS role needs GitHub OIDC trust and permission to push/pull the two ECR repositories and update the named ECS services. Configure each ECS task definition to use its environment's image tags (`staging` or `prod`), and inject `DATABASE_URL` from AWS Secrets Manager. Both services should use the same public ALB hostname for the frontend and API routes. `workflow_dispatch` accepts the immutable commit SHA tag to promote.

## Project layout

```text
.github/workflows/   CI and CD pipelines
backend/app/         FastAPI routes, config, database, task validation
frontend/src/        React task list UI
tests/               Unit, Postgres integration, staging acceptance, k6
docker-compose.yml   Local frontend, API, and Postgres
```
