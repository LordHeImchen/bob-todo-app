/*
 * ============================================================================
 * TODO APP - FRONTEND JAVASCRIPT
 * ============================================================================
 * 
 * This file contains all the JavaScript code for our Todo application.
 * It handles communication with the backend API, manages the application state,
 * and updates the user interface based on user interactions.
 * 
 * Key Concepts Covered:
 * - Async/Await for handling asynchronous operations
 * - Fetch API for making HTTP requests
 * - DOM manipulation for updating the UI
 * - Error handling with try-catch blocks
 * - Event listeners for user interactions
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

/**
 * API_BASE_URL: The base URL for our backend API
 * 
 * This is where our Flask backend server is running. All API requests will
 * be made to endpoints under this URL (e.g., /todos, /todos/1, etc.)
 * 
 * Note: We use 127.0.0.1 instead of 'localhost' because some browsers treat
 * them differently for CORS (Cross-Origin Resource Sharing) purposes.
 */
const API_BASE_URL = 'http://127.0.0.1:5000/api';

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

/**
 * Application State Variables
 * 
 * These variables store the current state of our application:
 * - todos: An array that holds all todo items fetched from the backend
 * - currentFilter: Tracks which filter is active ('all', 'active', or 'completed')
 * 
 * By keeping state in variables, we can easily update the UI when data changes
 * without having to re-fetch everything from the server.
 */
let todos = [];
let currentFilter = 'all';

// ============================================================================
// DOM ELEMENT REFERENCES
// ============================================================================

/**
 * DOM Element References
 * 
 * We store references to frequently-used HTML elements in variables.
 * This is more efficient than calling document.getElementById() every time
 * we need to access an element.
 * 
 * Benefits:
 * - Faster performance (we only query the DOM once per element)
 * - Cleaner code (shorter variable names)
 * - Easier to maintain (if an ID changes, we only update it in one place)
 */
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const loadingSpinner = document.getElementById('loadingSpinner');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalCount = document.getElementById('totalCount');
const activeCount = document.getElementById('activeCount');
const completedCount = document.getElementById('completedCount');

// ============================================================================
// APPLICATION INITIALIZATION
// ============================================================================

/**
 * Initialize the Application
 * 
 * The DOMContentLoaded event fires when the HTML document has been completely
 * loaded and parsed, without waiting for stylesheets, images, etc.
 * 
 * This is the perfect time to:
 * 1. Load initial data from the backend
 * 2. Set up event listeners for user interactions
 * 
 * Why use DOMContentLoaded?
 * - Ensures all HTML elements exist before we try to access them
 * - Prevents errors from trying to manipulate elements that don't exist yet
 */
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();           // Fetch todos from the backend
    setupEventListeners(); // Set up click handlers, keyboard shortcuts, etc.
});

// ============================================================================
// EVENT LISTENERS SETUP
// ============================================================================

/**
 * Setup Event Listeners
 * 
 * Event listeners allow us to respond to user interactions like clicks,
 * key presses, etc. This function sets up all the event listeners our
 * application needs.
 * 
 * Event Listener Pattern:
 * element.addEventListener('eventType', callbackFunction)
 * 
 * When the event occurs, the callback function is executed.
 */
function setupEventListeners() {
    // -------------------------------------------------------------------------
    // Add Todo Button Click Handler
    // -------------------------------------------------------------------------
    // When the user clicks the "Add Todo" button, call the addTodo function
    addBtn.addEventListener('click', addTodo);
    
    // -------------------------------------------------------------------------
    // Enter Key Handler for Input Field
    // -------------------------------------------------------------------------
    // Allow users to add a todo by pressing Enter (better UX)
    // The 'e' parameter is the event object containing information about the key press
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
    
    // -------------------------------------------------------------------------
    // Filter Button Handlers
    // -------------------------------------------------------------------------
    // Set up click handlers for all filter buttons (All, Active, Completed)
    // forEach iterates over each button in the filterBtns collection
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update the current filter based on the button's data-filter attribute
            currentFilter = btn.dataset.filter;
            
            // Remove 'active' class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            
            // Add 'active' class to the clicked button
            btn.classList.add('active');
            
            // Re-render the todo list with the new filter applied
            renderTodos();
        });
    });
}

// ============================================================================
// API FUNCTIONS
// ============================================================================
// These functions handle communication with the backend server using the
// Fetch API. They demonstrate async/await patterns and error handling.

/**
 * Load Todos from Backend
 * 
 * This function fetches all todos from the backend API and updates the UI.
 * 
 * ASYNC/AWAIT EXPLANATION:
 * - 'async' keyword: Marks this function as asynchronous, meaning it can
 *   perform operations that take time (like network requests) without
 *   blocking the rest of the code.
 * 
 * - 'await' keyword: Pauses execution of the async function until the
 *   Promise resolves (the network request completes). This makes async
 *   code look and behave more like synchronous code, which is easier to read.
 * 
 * WHY USE ASYNC/AWAIT?
 * - Makes asynchronous code easier to read and understand
 * - Avoids "callback hell" (deeply nested callbacks)
 * - Allows us to use try-catch for error handling
 * 
 * TRY-CATCH-FINALLY EXPLANATION:
 * - try: Code that might throw an error
 * - catch: Code that runs if an error occurs
 * - finally: Code that always runs, regardless of success or failure
 */
async function loadTodos() {
    try {
        // Show loading spinner while fetching data
        showLoading(true);
        
        // -----------------------------------------------------------------------
        // FETCH API CALL
        // -----------------------------------------------------------------------
        // fetch() returns a Promise that resolves to a Response object
        // await pauses execution until the Promise resolves
        const response = await fetch(`${API_BASE_URL}/todos`);
        
        // -----------------------------------------------------------------------
        // ERROR CHECKING
        // -----------------------------------------------------------------------
        // response.ok is true if status code is 200-299
        // If the request failed (404, 500, etc.), throw an error
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // -----------------------------------------------------------------------
        // PARSE JSON RESPONSE
        // -----------------------------------------------------------------------
        // response.json() also returns a Promise, so we await it
        // This converts the JSON string from the server into a JavaScript object
        const data = await response.json();
        
        // -----------------------------------------------------------------------
        // UPDATE APPLICATION STATE
        // -----------------------------------------------------------------------
        // The backend returns {todos: [...]} but we want just the array
        // The || operator provides a fallback if data.todos is undefined
        todos = data.todos || data;
        
        // Update the UI with the new data
        renderTodos();
        updateStats();
        
    } catch (error) {
        // -----------------------------------------------------------------------
        // ERROR HANDLING
        // -----------------------------------------------------------------------
        // If anything goes wrong in the try block, this code runs
        // Log the error for debugging
        console.error('Error loading todos:', error);
        
        // Show a user-friendly error message
        showError('Failed to load todos. Please check if the backend server is running.');
        
    } finally {
        // -----------------------------------------------------------------------
        // CLEANUP
        // -----------------------------------------------------------------------
        // This code runs whether the try block succeeded or failed
        // Hide the loading spinner
        showLoading(false);
    }
}

/**
 * Add a New Todo
 * 
 * This function creates a new todo by sending a POST request to the backend.
 * 
 * HTTP METHODS:
 * - GET: Retrieve data (read)
 * - POST: Create new data (create)
 * - PUT: Update existing data (update)
 * - DELETE: Remove data (delete)
 * 
 * These are the four main HTTP methods used in RESTful APIs.
 */
async function addTodo() {
    // -------------------------------------------------------------------------
    // INPUT VALIDATION
    // -------------------------------------------------------------------------
    // Get the input value and remove whitespace from both ends
    const title = todoInput.value.trim();
    
    // If the input is empty, focus it and return early (don't make API call)
    if (!title) {
        todoInput.focus();
        return;
    }
    
    try {
        // ---------------------------------------------------------------------
        // UI FEEDBACK
        // ---------------------------------------------------------------------
        // Disable the button to prevent duplicate submissions
        addBtn.disabled = true;
        // Change button text to show something is happening
        addBtn.textContent = 'Adding...';
        
        // ---------------------------------------------------------------------
        // POST REQUEST
        // ---------------------------------------------------------------------
        // The second parameter to fetch() is an options object
        const response = await fetch(`${API_BASE_URL}/todos`, {
            method: 'POST',              // HTTP method
            headers: {
                // Tell the server we're sending JSON data
                'Content-Type': 'application/json',
            },
            // Convert JavaScript object to JSON string
            body: JSON.stringify({ title }),
        });
        
        // Check if the request was successful
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Parse the response (contains the newly created todo)
        const data = await response.json();
        const newTodo = data.todo || data;
        
        // ---------------------------------------------------------------------
        // UPDATE LOCAL STATE
        // ---------------------------------------------------------------------
        // Add the new todo to the beginning of the array
        // unshift() adds to the start, push() would add to the end
        todos.unshift(newTodo);
        
        // Clear the input field
        todoInput.value = '';
        
        // Update the UI
        renderTodos();
        updateStats();
        
        // Focus the input for easy addition of another todo
        todoInput.focus();
        
    } catch (error) {
        // Log and display error
        console.error('Error adding todo:', error);
        showError('Failed to add todo. Please try again.');
        
    } finally {
        // ---------------------------------------------------------------------
        // RESTORE UI STATE
        // ---------------------------------------------------------------------
        // Re-enable the button
        addBtn.disabled = false;
        // Restore original button content (with icon)
        addBtn.innerHTML = '<span class="btn-icon">+</span>Add Todo';
    }
}

/**
 * Toggle Todo Completion Status
 * 
 * This function marks a todo as complete or incomplete by sending a PUT
 * request to update the todo on the backend.
 * 
 * @param {number} id - The ID of the todo to toggle
 * 
 * WHY PASS ID AS PARAMETER?
 * - This function is called from inline HTML (onclick attribute)
 * - The ID tells us which specific todo to update
 */
async function toggleTodo(id) {
    // -------------------------------------------------------------------------
    // FIND THE TODO IN LOCAL STATE
    // -------------------------------------------------------------------------
    // find() returns the first element that matches the condition
    // Arrow function: (t) => t.id === id
    // Reads as: "find todo where todo.id equals the id parameter"
    const todo = todos.find(t => t.id === id);
    
    // If todo not found, exit early
    if (!todo) return;
    
    try {
        // ---------------------------------------------------------------------
        // PUT REQUEST TO UPDATE TODO
        // ---------------------------------------------------------------------
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            // Toggle the completed status: if true, make false; if false, make true
            body: JSON.stringify({ completed: !todo.completed }),
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Get the updated todo from the response
        const data = await response.json();
        const updatedTodo = data.todo || data;
        
        // ---------------------------------------------------------------------
        // UPDATE LOCAL STATE
        // ---------------------------------------------------------------------
        // Find the index of the todo in our array
        const index = todos.findIndex(t => t.id === id);
        // Replace the old todo with the updated one
        todos[index] = updatedTodo;
        
        // Update the UI
        renderTodos();
        updateStats();
        
    } catch (error) {
        console.error('Error toggling todo:', error);
        showError('Failed to update todo. Please try again.');
    }
}

/**
 * Delete a Todo
 * 
 * This function removes a todo by sending a DELETE request to the backend.
 * 
 * @param {number} id - The ID of the todo to delete
 * 
 * USER CONFIRMATION:
 * - We use confirm() to ask the user before deleting
 * - This prevents accidental deletions
 * - confirm() returns true if user clicks OK, false if they click Cancel
 */
async function deleteTodo(id) {
    // Ask for confirmation before deleting
    if (!confirm('Are you sure you want to delete this todo?')) {
        return; // User clicked Cancel, so exit without deleting
    }
    
    try {
        // ---------------------------------------------------------------------
        // DELETE REQUEST
        // ---------------------------------------------------------------------
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'DELETE',
            // No body needed for DELETE requests
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // ---------------------------------------------------------------------
        // UPDATE LOCAL STATE
        // ---------------------------------------------------------------------
        // filter() creates a new array with all elements that pass the test
        // We keep all todos EXCEPT the one with the matching id
        todos = todos.filter(t => t.id !== id);
        
        // Update the UI
        renderTodos();
        updateStats();
        
    } catch (error) {
        console.error('Error deleting todo:', error);
        showError('Failed to delete todo. Please try again.');
    }
}

// ============================================================================
// RENDER FUNCTIONS
// ============================================================================
// These functions update the user interface based on the current state

/**
 * Render Todos to the DOM
 * 
 * This function generates HTML for all todos and inserts it into the page.
 * 
 * DOM MANIPULATION:
 * - We update innerHTML to change what's displayed on the page
 * - This is called "rendering" - converting data into visual elements
 * 
 * TEMPLATE LITERALS:
 * - Backticks (`) allow us to create multi-line strings
 * - ${expression} inserts JavaScript values into the string
 */
function renderTodos() {
    // Get the filtered list of todos based on current filter
    const filteredTodos = getFilteredTodos();
    
    // -------------------------------------------------------------------------
    // EMPTY STATE
    // -------------------------------------------------------------------------
    // If there are no todos to display, show the empty state message
    if (filteredTodos.length === 0) {
        todoList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    // Hide empty state if we have todos
    emptyState.style.display = 'none';
    
    // -------------------------------------------------------------------------
    // GENERATE HTML FOR TODOS
    // -------------------------------------------------------------------------
    // map() transforms each todo into an HTML string
    // join('') combines all strings into one
    todoList.innerHTML = filteredTodos.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="toggleTodo(${todo.id})"
            >
            <span class="todo-text">${escapeHtml(todo.title)}</span>
            <div class="todo-actions">
                <button 
                    class="btn btn-small btn-danger" 
                    onclick="deleteTodo(${todo.id})"
                    aria-label="Delete todo"
                >
                    🗑️
                </button>
            </div>
        </li>
    `).join('');
    
    // EXPLANATION OF TEMPLATE LITERAL FEATURES:
    // - ${todo.completed ? 'completed' : ''}: Ternary operator
    //   If todo.completed is true, add 'completed' class, otherwise add nothing
    // - ${escapeHtml(todo.title)}: Prevent XSS attacks by escaping HTML
    // - onchange="toggleTodo(${todo.id})": Inline event handler
}

/**
 * Get Filtered Todos
 * 
 * This function returns a subset of todos based on the current filter.
 * 
 * ARRAY FILTER METHOD:
 * - filter() creates a new array with elements that pass a test
 * - The test is defined by a function that returns true or false
 * - Original array is not modified
 * 
 * @returns {Array} Filtered array of todos
 */
function getFilteredTodos() {
    // Switch statement checks the value of currentFilter
    switch (currentFilter) {
        case 'active':
            // Return only incomplete todos
            // !t.completed means "not completed"
            return todos.filter(t => !t.completed);
            
        case 'completed':
            // Return only completed todos
            return todos.filter(t => t.completed);
            
        default:
            // Return all todos (no filtering)
            return todos;
    }
}

/**
 * Update Statistics Display
 * 
 * This function calculates and displays todo statistics (total, active, completed).
 * 
 * ARRAY METHODS:
 * - length: Returns the number of elements in an array
 * - filter(): Creates a new array with elements that pass a test
 * 
 * We use filter() to count specific types of todos.
 */
function updateStats() {
    // Calculate statistics
    const total = todos.length;
    const active = todos.filter(t => !t.completed).length;
    const completed = todos.filter(t => t.completed).length;
    
    // Update the DOM with new values
    // textContent is safer than innerHTML for plain text
    totalCount.textContent = total;
    activeCount.textContent = active;
    completedCount.textContent = completed;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================
// Helper functions used throughout the application

/**
 * Show or Hide Loading Spinner
 * 
 * This function toggles the visibility of the loading spinner.
 * 
 * @param {boolean} show - True to show spinner, false to hide it
 * 
 * TERNARY OPERATOR:
 * condition ? valueIfTrue : valueIfFalse
 * 
 * This is a shorthand for if-else statements.
 */
function showLoading(show) {
    // If show is true, display: flex; otherwise, display: none
    loadingSpinner.style.display = show ? 'flex' : 'none';
    todoList.style.display = show ? 'none' : 'block';
}

/**
 * Show Error Notification
 * 
 * This function creates and displays a temporary error message.
 * 
 * @param {string} message - The error message to display
 * 
 * DYNAMIC ELEMENT CREATION:
 * - createElement(): Creates a new HTML element
 * - appendChild(): Adds the element to the page
 * - remove(): Removes the element from the page
 * 
 * SETTIMEOUT:
 * - Executes code after a delay (in milliseconds)
 * - Used here to auto-dismiss the error after 3 seconds
 */
function showError(message) {
    // Create a new div element for the error notification
    const errorDiv = document.createElement('div');
    
    // Set inline styles using cssText
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    // Set the error message text
    errorDiv.textContent = message;
    
    // Add the error div to the page
    document.body.appendChild(errorDiv);
    
    // After 3 seconds (3000 milliseconds)...
    setTimeout(() => {
        // Start the slide-out animation
        errorDiv.style.animation = 'slideOut 0.3s ease';
        
        // After the animation completes (300ms), remove the element
        setTimeout(() => errorDiv.remove(), 300);
    }, 3000);
}

/**
 * Escape HTML to Prevent XSS Attacks
 * 
 * This function converts special HTML characters to their safe equivalents.
 * 
 * @param {string} text - The text to escape
 * @returns {string} HTML-safe text
 * 
 * XSS (Cross-Site Scripting) PREVENTION:
 * - If a user enters "<script>alert('hack')</script>" as a todo title,
 *   we don't want it to execute as JavaScript
 * - By setting textContent (not innerHTML), the browser automatically
 *   converts < to < and > to >
 * - Then we read innerHTML to get the escaped version
 * 
 * This is a clever trick that uses the browser's built-in escaping!
 */
function escapeHtml(text) {
    // Create a temporary div element
    const div = document.createElement('div');
    
    // Set the text content (browser automatically escapes it)
    div.textContent = text;
    
    // Return the escaped HTML
    return div.innerHTML;
}

// ============================================================================
// DYNAMIC STYLES
// ============================================================================
// Add CSS animations for error notifications

/**
 * Add Animation Styles
 * 
 * This code dynamically adds CSS to the page for our error notification animations.
 * 
 * WHY ADD CSS WITH JAVASCRIPT?
 * - Keeps all error notification code in one place
 * - The animations are only used by JavaScript-created elements
 * - Makes the component more self-contained and reusable
 */
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ============================================================================
// END OF FILE
// ============================================================================
// Made with Bob
