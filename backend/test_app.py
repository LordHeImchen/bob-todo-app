import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(__file__))

from app import create_app
from database import db
from models import Todo


@pytest.fixture
def client():
    app = create_app()
    app.config["TESTING"] = True
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"

    with app.app_context():
        db.session.remove()
        db.drop_all()
        db.create_all()

    with app.test_client() as client:
        yield client

    with app.app_context():
        db.session.remove()
        db.drop_all()


def create_sample_todo(title="Test Todo", description="Test Description", completed=False):
    todo = Todo(title=title, description=description, completed=completed)
    db.session.add(todo)
    db.session.commit()
    return todo.id


def test_get_todos_empty(client):
    response = client.get("/api/todos")

    assert response.status_code == 200
    assert response.get_json() == {"todos": []}


def test_create_todo_success(client):
    response = client.post(
        "/api/todos",
        json={"title": "New Todo", "description": "Details", "completed": False},
    )

    data = response.get_json()
    assert response.status_code == 201
    assert data["message"] == "Todo created successfully"
    assert data["todo"]["title"] == "New Todo"
    assert data["todo"]["description"] == "Details"
    assert data["todo"]["completed"] is False
    assert "created_at" in data["todo"]


def test_create_todo_invalid_json(client):
    response = client.post("/api/todos", data="not-json", content_type="application/json")

    assert response.status_code == 400
    assert response.get_json() == {"error": "Request body must be valid JSON"}


def test_create_todo_missing_title(client):
    response = client.post("/api/todos", json={"description": "Missing title"})

    assert response.status_code == 400
    assert response.get_json() == {"error": "Title is required"}


def test_get_todos_returns_created_todo(client):
    client.post(
        "/api/todos",
        json={"title": "Existing Todo", "description": "Stored item", "completed": True},
    )

    response = client.get("/api/todos")

    data = response.get_json()
    assert response.status_code == 200
    assert len(data["todos"]) == 1
    assert data["todos"][0]["title"] == "Existing Todo"
    assert data["todos"][0]["description"] == "Stored item"
    assert data["todos"][0]["completed"] is True


def test_update_todo_success(client):
    with client.application.app_context():
        todo_id = create_sample_todo()

    response = client.put(
        f"/api/todos/{todo_id}",
        json={"title": "Updated Todo", "description": "Updated", "completed": True},
    )

    data = response.get_json()
    assert response.status_code == 200
    assert data["message"] == "Todo updated successfully"
    assert data["todo"]["title"] == "Updated Todo"
    assert data["todo"]["description"] == "Updated"
    assert data["todo"]["completed"] is True


def test_update_todo_not_found(client):
    response = client.put("/api/todos/999", json={"title": "Updated Todo"})

    assert response.status_code == 404
    assert response.get_json() == {"error": "Todo not found"}


def test_update_todo_invalid_json(client):
    with client.application.app_context():
        todo_id = create_sample_todo()

    response = client.put(
        f"/api/todos/{todo_id}",
        data="not-json",
        content_type="application/json",
    )

    assert response.status_code == 400
    assert response.get_json() == {"error": "Request body must be valid JSON"}


def test_update_todo_empty_title(client):
    with client.application.app_context():
        todo_id = create_sample_todo()

    response = client.put(f"/api/todos/{todo_id}", json={"title": "   "})

    assert response.status_code == 400
    assert response.get_json() == {"error": "Title cannot be empty"}


def test_update_todo_partial_success(client):
    with client.application.app_context():
        todo_id = create_sample_todo(description="Original", completed=False)

    response = client.put(f"/api/todos/{todo_id}", json={"completed": True})

    data = response.get_json()
    assert response.status_code == 200
    assert data["todo"]["title"] == "Test Todo"
    assert data["todo"]["description"] == "Original"
    assert data["todo"]["completed"] is True


def test_delete_todo_success(client):
    with client.application.app_context():
        todo_id = create_sample_todo()

    response = client.delete(f"/api/todos/{todo_id}")

    assert response.status_code == 200
    assert response.get_json() == {"message": "Todo deleted successfully"}

    verify_response = client.get("/api/todos")
    verify_data = verify_response.get_json()
    assert verify_response.status_code == 200
    assert verify_data["todos"] == []


def test_delete_todo_not_found(client):
    response = client.delete("/api/todos/999")

    assert response.status_code == 404
    assert response.get_json() == {"error": "Todo not found"}

# Made with Bob
