const API_URL = 'http://localhost:8080/api/tasks';

// DOM Elements
const taskForm = document.getElementById('taskForm');
const editForm = document.getElementById('editForm');
const tasksList = document.getElementById('tasksList');
const taskCount = document.getElementById('taskCount');
const editModal = document.getElementById('editModal');
const closeModal = document.querySelector('.close');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    taskForm.addEventListener('submit', handleAddTask);
    editForm.addEventListener('submit', handleUpdateTask);
    closeModal.addEventListener('click', () => editModal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === editModal) {
            editModal.style.display = 'none';
        }
    });
}

// Load all tasks
async function loadTasks() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        
        const tasks = await response.json();
        displayTasks(tasks);
        updateTaskCount(tasks.length);
    } catch (error) {
        console.error('Error loading tasks:', error);
        showError('Failed to load tasks. Make sure the backend is running.');
    }
}

// Display tasks
function displayTasks(tasks) {
    if (tasks.length === 0) {
        tasksList.innerHTML = '<p class="no-tasks">No tasks yet. Add your first task above!</p>';
        return;
    }

    tasksList.innerHTML = tasks.map(task => createTaskCard(task)).join('');
}

// Create task card HTML
function createTaskCard(task) {
    const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date();
    const cardClass = task.completed ? 'completed' : (isOverdue ? 'overdue' : '');
    const statusClass = task.completed ? 'completed' : (isOverdue ? 'overdue' : 'pending');
    const statusText = task.completed ? 'Completed' : (isOverdue ? 'Overdue' : 'Pending');

    return `
        <div class="task-card ${cardClass}">
            <div class="task-header">
                <div>
                    <h3 class="task-title">${escapeHtml(task.title)}</h3>
                    <span class="task-status ${statusClass}">${statusText}</span>
                </div>
            </div>
            ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
            <div class="task-meta">
                ${task.dueDate ? `<span>📅 Due: ${formatDate(task.dueDate)}</span>` : ''}
                ${task.createdAt ? `<span>🕒 Created: ${formatDateTime(task.createdAt)}</span>` : ''}
            </div>
            <div class="task-actions">
                <button class="btn btn-secondary" onclick="toggleComplete(${task.id}, ${task.completed})">
                    ${task.completed ? '↩️ Mark Incomplete' : '✓ Mark Complete'}
                </button>
                <button class="btn btn-secondary" onclick="openEditModal(${task.id})">✏️ Edit</button>
                <button class="btn btn-danger" onclick="deleteTask(${task.id})">🗑️ Delete</button>
            </div>
        </div>
    `;
}

// Handle add task
async function handleAddTask(e) {
    e.preventDefault();

    const task = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        dueDate: document.getElementById('dueDate').value || null,
        completed: false
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        });

        if (!response.ok) throw new Error('Failed to create task');

        taskForm.reset();
        loadTasks();
        showSuccess('Task added successfully!');
    } catch (error) {
        console.error('Error adding task:', error);
        showError('Failed to add task. Please try again.');
    }
}

// Toggle task completion
async function toggleComplete(id, currentStatus) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Failed to fetch task');
        
        const task = await response.json();
        task.completed = !currentStatus;

        const updateResponse = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        });

        if (!updateResponse.ok) throw new Error('Failed to update task');

        loadTasks();
        showSuccess('Task updated successfully!');
    } catch (error) {
        console.error('Error toggling task:', error);
        showError('Failed to update task. Please try again.');
    }
}

// Open edit modal
async function openEditModal(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Failed to fetch task');
        
        const task = await response.json();

        document.getElementById('editId').value = task.id;
        document.getElementById('editTitle').value = task.title;
        document.getElementById('editDescription').value = task.description || '';
        document.getElementById('editDueDate').value = task.dueDate || '';
        document.getElementById('editCompleted').checked = task.completed;

        editModal.style.display = 'block';
    } catch (error) {
        console.error('Error loading task:', error);
        showError('Failed to load task details.');
    }
}

// Handle update task
async function handleUpdateTask(e) {
    e.preventDefault();

    const id = document.getElementById('editId').value;
    const task = {
        title: document.getElementById('editTitle').value,
        description: document.getElementById('editDescription').value,
        dueDate: document.getElementById('editDueDate').value || null,
        completed: document.getElementById('editCompleted').checked
    };

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        });

        if (!response.ok) throw new Error('Failed to update task');

        editModal.style.display = 'none';
        loadTasks();
        showSuccess('Task updated successfully!');
    } catch (error) {
        console.error('Error updating task:', error);
        showError('Failed to update task. Please try again.');
    }
}

// Delete task
async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete task');

        loadTasks();
        showSuccess('Task deleted successfully!');
    } catch (error) {
        console.error('Error deleting task:', error);
        showError('Failed to delete task. Please try again.');
    }
}

// Update task count
function updateTaskCount(count) {
    taskCount.textContent = `${count} task${count !== 1 ? 's' : ''}`;
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showSuccess(message) {
    alert(message);
}

function showError(message) {
    alert('Error: ' + message);
}
