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

CI runs unit and Postgres integration tests, builds and scans both container images, runs Bandit and SonarQube checks, then pushes images to ECR and redeploys the ECS staging service on `main`. CD runs staging acceptance, OWASP ZAP baseline DAST, and k6 load/stress checks after a successful CI run. A manual CD dispatch runs the checks and can redeploy production. Protect the GitHub `production` environment with required reviewers to gate the release.

Configure these GitHub Actions secrets:

- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` for ECR/ECS deployment permissions
- `SONAR_TOKEN`, `SONAR_HOST_URL` for SonarQube scan and quality-gate steps

Configure this repository variable if you have a public ALB URL (otherwise CD resolves the running staging task's public IP):

- `STAGING_URL` (public ALB origin, such as `https://staging.example.com`); optional when the staging task has a public IP

`PROD_URL` is optional and only controls the URL printed after a production deploy.

The current workflows use region `ap-southeast-2`, ECR repositories `devops-project-backend` and `devops-project-frontend`, ECS cluster `devops-project-cluster`, and services `staging-service` and `prod-service`. Create those resources before enabling the pipeline. Configure each task definition to use the matching ECR `:latest` images and inject `DATABASE_URL` from AWS Secrets Manager. Run both containers in each Fargate task. For production, set the backend `PORT=8000`, frontend `FRONTEND_PORT=3000`, and frontend `BACKEND_UPSTREAM=http://127.0.0.1:8000`; map the container ports to 8000 and 3000. For staging, set them to `PORT=8001`, `FRONTEND_PORT=3001`, and `BACKEND_UPSTREAM=http://127.0.0.1:8001`; map the container ports to 8001 and 3001. The Docker Compose defaults are backend port 8000 and frontend port 3000, with the frontend published locally at `http://localhost:8080`. Fargate containers in one task share a network namespace, so Nginx can proxy API requests to the backend over localhost. CD resolves the staging task's public IP, so staging tasks need a public IP and inbound security-group access on ports 8001 and 3001 from the GitHub runner. A public ALB is more stable for ongoing use. The production deploy job only runs on manual `workflow_dispatch`; protect the GitHub `production` environment with required reviewers for an additional approval gate.

## Project layout

```text
.github/workflows/   CI and CD pipelines
backend/app/         FastAPI routes, config, database, task validation
frontend/src/        React task list UI
tests/               Unit, Postgres integration, staging acceptance, k6
docker-compose.yml   Local frontend, API, and Postgres
```
