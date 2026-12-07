def test_task_crud_round_trip(client):
    created = client.post("/api/tasks", json={"title": "Ship the demo", "description": "Wire up Postgres"})
    assert created.status_code == 201
    task = created.json()
    assert task["title"] == "Ship the demo"
    assert task["completed"] is False

    updated = client.put(f"/api/tasks/{task['id']}", json={"title": "Ship the demo", "description": "Done", "completed": True})
    assert updated.status_code == 200
    assert updated.json()["completed"] is True

    assert client.get(f"/api/tasks/{task['id']}").status_code == 200
    assert client.delete(f"/api/tasks/{task['id']}").status_code == 204
    assert client.get(f"/api/tasks/{task['id']}").status_code == 404


def test_create_rejects_blank_title(client):
    response = client.post("/api/tasks", json={"title": "  "})
    assert response.status_code == 422


def test_health_endpoints(client):
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/health/ready").json() == {"status": "ready"}
