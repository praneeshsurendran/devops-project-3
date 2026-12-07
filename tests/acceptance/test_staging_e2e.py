"""Live staging smoke checks. Set STAGING_URL to the deployed frontend/API host."""

import os

import httpx


def test_staging_health_and_task_crud():
    base_url = os.environ["STAGING_URL"].rstrip("/")
    with httpx.Client(base_url=base_url, timeout=15) as client:
        assert client.get("/health").status_code == 200
        created = client.post("/api/tasks", json={"title": "staging smoke check"})
        assert created.status_code == 201
        task_id = created.json()["id"]
        assert client.get(f"/api/tasks/{task_id}").status_code == 200
        assert client.delete(f"/api/tasks/{task_id}").status_code == 204
