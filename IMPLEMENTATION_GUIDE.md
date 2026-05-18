# Todo Application - Implementation Guide

## Quick Start Reference

This guide provides code snippets and implementation details for building the todo application.

---

## 1. Backend Implementation Details

### app.py Structure
```python
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///todos.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
CORS(app)

db = SQLAlchemy(app)

# Model definition
class Todo(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    completed = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'completed': self.completed,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

# Routes
@app.route('/api/todos', methods=['GET'])
def get_todos():
    todos = Todo.query.all()
    return jsonify([todo.to_dict() for todo in todos])

@app.route('/api/todos/<int:id>', methods=['GET'])
def get_todo(id):
    todo = Todo.query.get_or_404(id)
    return jsonify(todo.to_dict())

@app.route('/api/todos', methods=['POST'])
def create_todo():
    data = request.get_json()
    if not data or 'title' not in data:
        return jsonify({'error': 'Title is required'}), 400
    
    todo = Todo(title=data['title'])
    db.session.add(todo)
    db.session.commit()
    return jsonify(todo.to_dict()), 201

@app.route('/api/todos/<int:id>', methods=['PUT'])
def update_todo(id):
    todo = Todo.query.get_or_404(id)
    data = request.get_json()
    
    if 'title' in data:
        todo.title = data['title']
    if 'completed' in data:
        todo.completed = data['completed']
    
    todo.updated_at = datetime.utcnow()
    db.session.commit()
    return jsonify(todo.to_dict())

@app.route('/api/todos/<int:id>', methods=['DELETE'])
def delete_todo(id):
    todo = Todo.query.get_or_404(id)
    db.session.delete(todo)
    db.session.commit()
    return jsonify({'message': 'Todo deleted'}), 200

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)
```

### requirements.txt
```
Flask==3.0.0
Flask-SQLAlchemy==3.1.1
Flask-CORS==4.0.0
```

---

## 2. Frontend Implementation Details

### index.html Structure
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Todo App</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <div class="container">
        <h1>My Todo List</h1>
        
        <!-- Add Todo Form -->
        <form id="todo-form">
            <input 
                type="text" 
                id="todo-input" 
                placeholder="Add a new todo..." 
                required
                maxlength="200"
            >
            <button type="submit">Add</button>
        </form>
        
        <!-- Todo List -->
        <ul id="todo-list"></ul>
        
        <!-- Empty State -->
        <div id="empty-state" class="empty-state">
            <p>No todos yet. Add one above!</p>
        </div>
    </div>
    
    <script src="js/app.js"></script>
</body>
</html>
```

### app.js Structure
```javascript
const API_URL = 'http://localhost:5000/api/todos';

// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    todoForm.addEventListener('submit', handleAddTodo);
});

// Fetch and display todos
async function loadTodos() {
    try {
        const response = await fetch(API_URL);
        const todos = await response.json();
        
        if (todos.length === 0) {
            showEmptyState();
        } else {
            hideEmptyState();
            renderTodos(todos);
        }
    } catch (error) {
        console.error('Error loading todos:', error);
        alert('Failed to load todos');
    }
}

// Render todos to DOM
function renderTodos(todos) {
    todoList.innerHTML = '';
    todos.forEach(todo => {
        const li = createTodoElement(todo);
        todoList.appendChild(li);
    });
}

// Create todo element
function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;
    
    li.innerHTML = `
        <input 
            type="checkbox" 
            ${todo.completed ? 'checked' : ''}
            onchange="handleToggleTodo(${todo.id}, ${!todo.completed})"
        >
        <span class="todo-title">${escapeHtml(todo.title)}</span>
        <button class="delete-btn" onclick="handleDeleteTodo(${todo.id})">Delete</button>
    `;
    
    return li;
}

// Add new todo
async function handleAddTodo(e) {
    e.preventDefault();
    
    const title = todoInput.value.trim();
    if (!title) return;
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title })
        });
        
        if (response.ok) {
            todoInput.value = '';
            loadTodos();
        } else {
            alert('Failed to add todo');
        }
    } catch (error) {
        console.error('Error adding todo:', error);
        alert('Failed to add todo');
    }
}

// Toggle todo completion
async function handleToggleTodo(id, completed) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ completed })
        });
        
        if (response.ok) {
            loadTodos();
        } else {
            alert('Failed to update todo');
        }
    } catch (error) {
        console.error('Error updating todo:', error);
        alert('Failed to update todo');
    }
}

// Delete todo
async function handleDeleteTodo(id) {
    if (!confirm('Are you sure you want to delete this todo?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadTodos();
        } else {
            alert('Failed to delete todo');
        }
    } catch (error) {
        console.error('Error deleting todo:', error);
        alert('Failed to delete todo');
    }
}

// Helper functions
function showEmptyState() {
    emptyState.style.display = 'block';
    todoList.style.display = 'none';
}

function hideEmptyState() {
    emptyState.style.display = 'none';
    todoList.style.display = 'block';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
```

### style.css Structure
```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
}

.container {
    background: white;
    border-radius: 10px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    padding: 30px;
    width: 100%;
    max-width: 600px;
}

h1 {
    color: #333;
    margin-bottom: 30px;
    text-align: center;
}

#todo-form {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
}

#todo-input {
    flex: 1;
    padding: 12px 15px;
    border: 2px solid #e0e0e0;
    border-radius: 5px;
    font-size: 16px;
    transition: border-color 0.3s;
}

#todo-input:focus {
    outline: none;
    border-color: #667eea;
}

button {
    padding: 12px 24px;
    background: #667eea;
    color: white;
    border: none;
    border-radius: 5px;
    font-size: 16px;
    cursor: pointer;
    transition: background 0.3s;
}

button:hover {
    background: #5568d3;
}

#todo-list {
    list-style: none;
}

.todo-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 15px;
    background: #f8f9fa;
    border-radius: 5px;
    margin-bottom: 10px;
    transition: all 0.3s;
}

.todo-item:hover {
    background: #e9ecef;
}

.todo-item.completed .todo-title {
    text-decoration: line-through;
    color: #999;
}

.todo-item input[type="checkbox"] {
    width: 20px;
    height: 20px;
    cursor: pointer;
}

.todo-title {
    flex: 1;
    font-size: 16px;
    color: #333;
}

.delete-btn {
    padding: 8px 16px;
    background: #dc3545;
    font-size: 14px;
}

.delete-btn:hover {
    background: #c82333;
}

.empty-state {
    text-align: center;
    padding: 40px;
    color: #999;
    display: none;
}

@media (max-width: 600px) {
    .container {
        padding: 20px;
    }
    
    #todo-form {
        flex-direction: column;
    }
    
    button {
        width: 100%;
    }
}
```

---

## 3. Setup Commands

### Backend Setup
```bash
# Navigate to project directory
cd todo-app

# Create backend directory
mkdir -p backend/instance

# Create virtual environment
cd backend
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install Flask==3.0.0 Flask-SQLAlchemy==3.1.1 Flask-CORS==4.0.0

# Create requirements.txt
pip freeze > requirements.txt

# Run the application
python app.py
```

### Frontend Setup
```bash
# Navigate to project directory
cd todo-app

# Create frontend directory structure
mkdir -p frontend/css frontend/js

# No installation needed for frontend
# Simply open index.html in browser or use a local server:
cd frontend
python3 -m http.server 8000
```

---

## 4. Testing Checklist

### Backend API Testing
```bash
# Test GET all todos
curl http://localhost:5000/api/todos

# Test POST create todo
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Test todo"}'

# Test GET single todo
curl http://localhost:5000/api/todos/1

# Test PUT update todo
curl -X PUT http://localhost:5000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Test DELETE todo
curl -X DELETE http://localhost:5000/api/todos/1
```

### Frontend Testing
- [ ] Open application in browser
- [ ] Add a new todo
- [ ] Mark todo as complete
- [ ] Mark todo as incomplete
- [ ] Delete a todo
- [ ] Verify empty state shows when no todos
- [ ] Test with multiple todos
- [ ] Verify data persists after page refresh
- [ ] Test responsive design on mobile

---

## 5. Common Issues and Solutions

### Issue: CORS Error
**Solution**: Ensure Flask-CORS is installed and configured:
```python
from flask_cors import CORS
CORS(app)
```

### Issue: Database not created
**Solution**: Ensure database initialization in app.py:
```python
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)
```

### Issue: Frontend can't connect to backend
**Solution**: 
1. Verify Flask is running on port 5000
2. Check API_URL in app.js matches Flask server
3. Ensure CORS is enabled

### Issue: Todos not persisting
**Solution**: Check that todos.db file is created in backend/instance/ directory

---

## 6. Enhancement Ideas

### Easy Enhancements
- Add filter buttons (All/Active/Completed)
- Add todo counter
- Add "Clear completed" button
- Add edit functionality
- Add keyboard shortcuts

### Medium Enhancements
- Add categories/tags
- Add due dates
- Add priority levels
- Add search functionality
- Add dark mode

### Advanced Enhancements
- Add user authentication
- Add real-time updates with WebSockets
- Add drag-and-drop reordering
- Add todo sharing
- Add notifications

---

## Summary

This implementation guide provides all the code snippets and commands needed to build the todo application. Follow the setup commands, implement the code as shown, and use the testing checklist to verify everything works correctly.