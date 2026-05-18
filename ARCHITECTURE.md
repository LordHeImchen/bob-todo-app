# Todo Application - Architecture Overview

## System Architecture

```mermaid
graph TB
    subgraph Frontend["Frontend (Browser)"]
        HTML[index.html<br/>UI Structure]
        CSS[style.css<br/>Styling]
        JS[app.js<br/>Logic & API Calls]
    end
    
    subgraph Backend["Backend (Flask Server)"]
        API[Flask API<br/>Port 5000]
        Models[SQLAlchemy Models<br/>Todo Model]
        DB[(SQLite Database<br/>todos.db)]
    end
    
    HTML --> CSS
    HTML --> JS
    JS -->|HTTP Requests<br/>Fetch API| API
    API -->|CRUD Operations| Models
    Models -->|ORM| DB
    API -->|JSON Response| JS
    
    style Frontend fill:#e1f5ff
    style Backend fill:#fff4e1
    style DB fill:#f0f0f0
```

## Data Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant Flask
    participant Database
    
    User->>Browser: Open Application
    Browser->>Flask: GET /api/todos
    Flask->>Database: Query all todos
    Database-->>Flask: Return todo records
    Flask-->>Browser: JSON response
    Browser-->>User: Display todos
    
    User->>Browser: Add new todo
    Browser->>Flask: POST /api/todos {title}
    Flask->>Database: INSERT new record
    Database-->>Flask: Return new todo
    Flask-->>Browser: JSON response
    Browser-->>User: Update UI
    
    User->>Browser: Toggle complete
    Browser->>Flask: PUT /api/todos/:id {completed}
    Flask->>Database: UPDATE record
    Database-->>Flask: Return updated todo
    Flask-->>Browser: JSON response
    Browser-->>User: Update UI
    
    User->>Browser: Delete todo
    Browser->>Flask: DELETE /api/todos/:id
    Flask->>Database: DELETE record
    Database-->>Flask: Confirm deletion
    Flask-->>Browser: Success message
    Browser-->>User: Update UI
```

## Component Breakdown

### Frontend Components

```mermaid
graph LR
    A[User Interface] --> B[Todo List]
    A --> C[Add Todo Form]
    A --> D[Todo Item]
    
    B --> D
    D --> E[Checkbox]
    D --> F[Title Text]
    D --> G[Delete Button]
    
    C --> H[Input Field]
    C --> I[Submit Button]
    
    style A fill:#4CAF50
    style B fill:#2196F3
    style C fill:#2196F3
    style D fill:#FF9800
```

### Backend API Structure

```mermaid
graph TD
    A[Flask Application] --> B[Routes/Endpoints]
    A --> C[Database Models]
    A --> D[Configuration]
    
    B --> E[GET /api/todos]
    B --> F[POST /api/todos]
    B --> G[PUT /api/todos/:id]
    B --> H[DELETE /api/todos/:id]
    
    C --> I[Todo Model]
    I --> J[id: Integer]
    I --> K[title: String]
    I --> L[completed: Boolean]
    I --> M[created_at: DateTime]
    I --> N[updated_at: DateTime]
    
    style A fill:#FF6B6B
    style B fill:#4ECDC4
    style C fill:#95E1D3
```

## Request/Response Flow

### Create Todo Flow

```mermaid
flowchart TD
    A[User enters todo title] --> B{Title valid?}
    B -->|No| C[Show error message]
    B -->|Yes| D[Send POST request]
    D --> E[Flask receives request]
    E --> F{Validate data}
    F -->|Invalid| G[Return 400 error]
    F -->|Valid| H[Create Todo object]
    H --> I[Save to database]
    I --> J{Save successful?}
    J -->|No| K[Return 500 error]
    J -->|Yes| L[Return 201 + todo data]
    L --> M[Update UI with new todo]
    M --> N[Clear input field]
    
    style A fill:#e3f2fd
    style D fill:#fff3e0
    style E fill:#f3e5f5
    style I fill:#e8f5e9
    style M fill:#e3f2fd
```

### Toggle Complete Flow

```mermaid
flowchart TD
    A[User clicks checkbox] --> B[Get todo ID]
    B --> C[Toggle completed state]
    C --> D[Send PUT request]
    D --> E[Flask receives request]
    E --> F{Todo exists?}
    F -->|No| G[Return 404 error]
    F -->|Yes| H[Update todo in database]
    H --> I{Update successful?}
    I -->|No| J[Return 500 error]
    I -->|Yes| K[Return 200 + updated todo]
    K --> L[Update UI checkbox state]
    L --> M[Apply visual styling]
    
    style A fill:#e3f2fd
    style D fill:#fff3e0
    style E fill:#f3e5f5
    style H fill:#e8f5e9
    style L fill:#e3f2fd
```

## Technology Stack Layers

```mermaid
graph TB
    subgraph Presentation["Presentation Layer"]
        HTML5[HTML5]
        CSS3[CSS3]
        JS[JavaScript ES6+]
    end
    
    subgraph Application["Application Layer"]
        Flask[Flask 3.0]
        CORS[Flask-CORS]
    end
    
    subgraph Data["Data Layer"]
        ORM[SQLAlchemy ORM]
        SQLite[SQLite Database]
    end
    
    Presentation -->|HTTP/JSON| Application
    Application -->|ORM Queries| Data
    
    style Presentation fill:#bbdefb
    style Application fill:#c8e6c9
    style Data fill:#fff9c4
```

## File Organization

```mermaid
graph TD
    Root[todo-app/] --> Backend[backend/]
    Root --> Frontend[frontend/]
    Root --> Docs[Documentation]
    
    Backend --> App[app.py]
    Backend --> Models[models.py]
    Backend --> Config[config.py]
    Backend --> Req[requirements.txt]
    Backend --> Instance[instance/]
    Instance --> DB[todos.db]
    
    Frontend --> HTML[index.html]
    Frontend --> CSS_Dir[css/]
    Frontend --> JS_Dir[js/]
    CSS_Dir --> Style[style.css]
    JS_Dir --> AppJS[app.js]
    
    Docs --> Plan[PROJECT_PLAN.md]
    Docs --> Arch[ARCHITECTURE.md]
    Docs --> README[README.md]
    
    style Root fill:#ffeb3b
    style Backend fill:#ff9800
    style Frontend fill:#2196f3
    style Docs fill:#4caf50
```

## Error Handling Strategy

```mermaid
flowchart TD
    A[API Request] --> B{Request Valid?}
    B -->|No| C[400 Bad Request]
    B -->|Yes| D{Resource Exists?}
    D -->|No| E[404 Not Found]
    D -->|Yes| F{Operation Successful?}
    F -->|No| G[500 Server Error]
    F -->|Yes| H[200/201 Success]
    
    C --> I[Return error JSON]
    E --> I
    G --> I
    H --> J[Return data JSON]
    
    I --> K[Frontend displays error]
    J --> L[Frontend updates UI]
    
    style C fill:#ffcdd2
    style E fill:#ffcdd2
    style G fill:#ffcdd2
    style H fill:#c8e6c9
```

## Development Workflow

```mermaid
flowchart LR
    A[Setup Environment] --> B[Backend Development]
    B --> C[Database Setup]
    C --> D[API Implementation]
    D --> E[API Testing]
    E --> F[Frontend Development]
    F --> G[Integration]
    G --> H[Testing]
    H --> I[Documentation]
    
    style A fill:#e1bee7
    style B fill:#f8bbd0
    style C fill:#ffccbc
    style D fill:#fff9c4
    style E fill:#dcedc8
    style F fill:#b2dfdb
    style G fill:#b3e5fc
    style H fill:#c5cae9
    style I fill:#d1c4e9
```

## Summary

This architecture provides:
- Clear separation of concerns between frontend and backend
- RESTful API design principles
- Simple but scalable database structure
- Straightforward error handling
- Easy to understand data flow
- Foundation for future enhancements

The modular design allows each component to be developed, tested, and maintained independently while working together seamlessly.