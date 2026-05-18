from flask import Flask, jsonify, request
from flask_cors import CORS

from database import db, init_db
from models import Todo


def create_app():
    app = Flask(__name__)
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todos.db"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    CORS(app)
    init_db(app)

    @app.errorhandler(404)
    def handle_not_found(_error):
        return jsonify({"error": "Resource not found"}), 404

    @app.errorhandler(400)
    def handle_bad_request(_error):
        return jsonify({"error": "Bad request"}), 400

    @app.errorhandler(500)
    def handle_server_error(_error):
        db.session.rollback()
        return jsonify({"error": "Internal server error"}), 500

    @app.route("/api/todos", methods=["GET"])
    def get_todos():
        try:
            todos = Todo.query.order_by(Todo.created_at.desc()).all()
            return jsonify({"todos": [todo.to_dict() for todo in todos]}), 200
        except Exception:
            db.session.rollback()
            return jsonify({"error": "Failed to fetch todos"}), 500

    @app.route("/api/todos", methods=["POST"])
    def create_todo():
        try:
            data = request.get_json(silent=True)

            if not data:
                return jsonify({"error": "Request body must be valid JSON"}), 400

            title = str(data.get("title", "")).strip()
            if not title:
                return jsonify({"error": "Title is required"}), 400

            todo = Todo(
                title=title,
                description=str(data.get("description", "")).strip(),
                completed=bool(data.get("completed", False)),
            )
            db.session.add(todo)
            db.session.commit()
            return jsonify({"message": "Todo created successfully", "todo": todo.to_dict()}), 201
        except Exception:
            db.session.rollback()
            return jsonify({"error": "Failed to create todo"}), 500

    @app.route("/api/todos/<int:todo_id>", methods=["PUT"])
    def update_todo(todo_id):
        try:
            todo = Todo.query.get(todo_id)
            if todo is None:
                return jsonify({"error": "Todo not found"}), 404

            data = request.get_json(silent=True)
            if not data:
                return jsonify({"error": "Request body must be valid JSON"}), 400

            if "title" in data:
                title = str(data.get("title", "")).strip()
                if not title:
                    return jsonify({"error": "Title cannot be empty"}), 400
                todo.title = title

            if "description" in data:
                todo.description = str(data.get("description", "")).strip()

            if "completed" in data:
                todo.completed = bool(data.get("completed"))

            db.session.commit()
            return jsonify({"message": "Todo updated successfully", "todo": todo.to_dict()}), 200
        except Exception:
            db.session.rollback()
            return jsonify({"error": "Failed to update todo"}), 500

    @app.route("/api/todos/<int:todo_id>", methods=["DELETE"])
    def delete_todo(todo_id):
        try:
            todo = Todo.query.get(todo_id)
            if todo is None:
                return jsonify({"error": "Todo not found"}), 404

            db.session.delete(todo)
            db.session.commit()
            return jsonify({"message": "Todo deleted successfully"}), 200
        except Exception:
            db.session.rollback()
            return jsonify({"error": "Failed to delete todo"}), 500

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True)

# Made with Bob
