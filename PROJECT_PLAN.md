# Todo Application - Project Plan

## Overview
A basic CRUD todo application with Flask backend and vanilla JavaScript frontend, using SQLite database for data persistence.

---

## 1. Project Directory Structure

```
todo-app/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── models.py              # Database models
│   ├── config.py              # Configuration settings
│   ├── requirements.txt       # Python dependencies
│   └── instance/
│       └── todos.db          # SQLite database (auto-generated)
├── frontend/
│   ├── index.html            # Main HTML page
│   ├── css/
│   │   └── style.css         # Styling
│   └── js/
│       └── app.js            # JavaScript logic
└── README.md                 # Project documentation
```

---

## 2. Technology Stack

### Backend
- **Framework**: Flask 3.0+
- **Database**: SQLite 3
- **ORM**: Flask-SQLAlchemy
- **CORS**: Flask-CORS (for frontend-backend communication)
- **Python Version**: 3.8+

### Frontend
- **HTML5**: Structure
- **CSS3**: Styling (vanilla CSS, no frameworks)
- **JavaScript**: ES6+ (vanilla JS, no frameworks)
- **Fetch API**: For HTTP requests

### Development Tools
- **Virtual Environment**: venv
- **Package Manager**: pip

---

## 3. Database Schema

### Todo Table

| Column      | Type         | Constraints                    | Description                |
|-------------|--------------|--------------------------------|----------------------------|
| id          | INTEGER      | PRIMARY KEY, AUTOINCREMENT     | Unique identifier          |
| title       | VARCHAR(200) | NOT NULL                       | Todo title/description     |
| completed   | BOOLEAN      | DEFAULT FALSE                  | Completion status          |
| created_at  | DATETIME     | DEFAULT CURRENT_TIMESTAMP      | Creation timestamp         |
| updated_at  | DATETIME     | DEFAULT CURRENT_TIMESTAMP      | Last update timestamp      |

### SQLAlchemy Model Structure
```python
class Todo(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    completed = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
```

---

## 4. API Endpoints

### Base URL: `http://localhost:5000/api`

| Method | Endpoint        | Description              | Request Body                    | Response                          |
|--------|-----------------|--------------------------|----------------------------------|-----------------------------------|
| GET    | `/todos`        | Get all todos            | None                            | `[{id, title, completed, ...}]`   |
| GET    | `/todos/<id>`   | Get single todo          | None                            | `{id, title, completed, ...}`     |
| POST   | `/todos`        | Create new todo          | `{title: string}`               | `{id, title, completed, ...}`     |
| PUT    | `/todos/<id>`   | Update todo              | `{title?, completed?}`          | `{id, title, completed, ...}`     |
| DELETE | `/todos/<id>`   | Delete todo              | None                            | `{message: "Todo deleted"}`       |

### Response Format
All responses will be in JSON format with appropriate HTTP status codes:
- `200 OK`: Successful GET, PUT
- `201 Created`: Successful POST
- `204 No Content`: Successful DELETE
- `400 Bad Request`: Invalid input
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

### Example API Responses

**GET /api/todos**
```json
[
  {
    "id": 1,
    "title": "Buy groceries",
    "completed": false,
    "created_at": "2026-05-18T13:00:00Z",
    "updated_at": "2026-05-18T13:00:00Z"
  },
  {
    "id": 2,
    "title": "Finish project",
    "completed": true,
    "created_at": "2026-05-18T12:00:00Z",
    "updated_at": "2026-05-18T13:30:00Z"
  }
]
```

**POST /api/todos**
Request:
```json
{
  "title": "Learn Flask"
}
```
Response:
```json
{
  "id": 3,
  "title": "Learn Flask",
  "completed": false,
  "created_at": "2026-05-18T14:00:00Z",
  "updated_at": "2026-05-18T14:00:00Z"
}
```

---

## 5. Frontend Architecture

### Component Structure

```
Frontend Flow:
┌─────────────────┐
│   index.html    │
│  (Structure)    │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼──────┐
│ CSS   │ │   JS    │
│ Style │ │  Logic  │
└───────┘ └────┬────┘
               │
          ┌────▼────┐
          │ Fetch   │
          │   API   │
          └────┬────┘
               │
          ┌────▼────┐
          │ Flask   │
          │ Backend │
          └─────────┘
```

### Key Frontend Features
1. **Todo List Display**: Show all todos with completion status
2. **Add Todo Form**: Input field and submit button
3. **Toggle Complete**: Checkbox to mark todos as complete/incomplete
4. **Delete Todo**: Button to remove todos
5. **Edit Todo**: Inline editing capability (optional enhancement)
6. **Filter View**: Show all/active/completed todos (optional enhancement)

---

## 6. Implementation Steps

### Phase 1: Backend Setup
1. Create project directory structure
2. Set up Python virtual environment
3. Install Flask, Flask-SQLAlchemy, Flask-CORS
4. Create database models
5. Implement API endpoints
6. Test API with curl or Postman

### Phase 2: Frontend Development
1. Create HTML structure
2. Add CSS styling
3. Implement JavaScript for:
   - Fetching todos
   - Adding new todos
   - Toggling completion status
   - Deleting todos
4. Connect frontend to backend API

### Phase 3: Testing & Documentation
1. Test all CRUD operations
2. Handle error cases
3. Write README with setup instructions
4. Add comments to code

---

## 7. Dependencies

### Backend (requirements.txt)
```
Flask==3.0.0
Flask-SQLAlchemy==3.1.1
Flask-CORS==4.0.0
```

### Frontend
No external dependencies - using vanilla JavaScript

---

## 8. Configuration

### Flask Configuration
- **Debug Mode**: Enabled for development
- **Database URI**: `sqlite:///instance/todos.db`
- **CORS**: Allow all origins for development
- **Port**: 5000 (default Flask port)

### Environment Variables (Optional)
```
FLASK_APP=app.py
FLASK_ENV=development
DATABASE_URL=sqlite:///instance/todos.db
```

---

## 9. Security Considerations

For this basic application:
- Input validation on title field (max 200 characters)
- SQL injection protection (handled by SQLAlchemy)
- CORS configured for development (restrict in production)

**Note**: Authentication and authorization are not included in this basic version but can be added later.

---

## 10. Future Enhancements

Potential features to add:
- User authentication and authorization
- Todo categories/tags
- Due dates and reminders
- Priority levels
- Search and filter functionality
- Drag-and-drop reordering
- Dark mode toggle
- Export/import todos
- Multiple lists/projects

---

## 11. Running the Application

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Frontend
Simply open `frontend/index.html` in a web browser, or use a local server:
```bash
cd frontend
python -m http.server 8000
# Visit http://localhost:8000
```

---

## 12. Testing Strategy

### Manual Testing Checklist
- [ ] Create a new todo
- [ ] View all todos
- [ ] Mark todo as complete
- [ ] Mark todo as incomplete
- [ ] Delete a todo
- [ ] Verify data persists after server restart
- [ ] Test error handling (empty title, invalid ID)

### API Testing with curl
```bash
# Get all todos
curl http://localhost:5000/api/todos

# Create todo
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Test todo"}'

# Update todo
curl -X PUT http://localhost:5000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Delete todo
curl -X DELETE http://localhost:5000/api/todos/1
```

---

## Summary

This plan provides a complete blueprint for building a basic todo application with:
- Clean separation between frontend and backend
- RESTful API design
- Simple but effective database schema
- Modern JavaScript practices
- Easy to understand and extend

The application follows best practices while keeping complexity minimal, making it perfect for learning or as a foundation for more advanced features.