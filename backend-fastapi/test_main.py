from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_crud():
    r = client.post("/api/tasks", json={"title": "  write tests "})
    assert r.status_code == 201
    task = r.json()
    assert task["title"] == "write tests" and task["done"] is False
    assert len(client.get("/api/tasks").json()) == 1
    r = client.patch(f"/api/tasks/{task['id']}", json={"done": True})
    assert r.json()["done"] is True
    assert client.delete(f"/api/tasks/{task['id']}").status_code == 204
    assert client.delete(f"/api/tasks/{task['id']}").status_code == 404


def test_rejects_empty_title():
    assert client.post("/api/tasks", json={"title": "   "}).status_code == 400


def test_reports_backend_name():
    r = client.get("/api/info")
    assert r.status_code == 200 and r.json()["backend"] == "FastAPI"
