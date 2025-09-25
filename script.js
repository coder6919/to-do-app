// --- 1. SELECTING DOM ELEMENTS ---
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskDueDate = document.getElementById('task-due-date'); // New
const taskList = document.getElementById('task-list');
const currentDateEl = document.getElementById('current-date'); // New

// --- 2. INITIALIZING TASKS & SETTING DATE ---
// Display current date
const today = new Date();
currentDateEl.textContent = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

// Set min date for due date input to today
taskDueDate.min = today.toISOString().split('T')[0];

// Get tasks from localStorage or initialize an empty array
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// --- 3. UTILITY FUNCTIONS ---
// Function to format the due date for display
const formatDueDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString + 'T00:00:00'); // Avoid timezone issues
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// --- 4. RENDERING TASKS (HEAVILY UPGRADED) ---
const renderTasks = () => {
    taskList.innerHTML = '';

    // Show empty state message if no tasks
    if (tasks.length === 0) {
        taskList.innerHTML = `<p class="text-slate-500 text-center">No tasks yet. Add one above! ✨</p>`;
        return;
    }

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.classList.add('task-item');
        if (task.completed) {
            li.classList.add('completed');
        }

        const formattedDate = formatDueDate(task.dueDate);
        const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date(today.toISOString().split('T')[0]);

        li.innerHTML = `
            <div class="flex items-center justify-between p-4 bg-slate-700 rounded-lg shadow">
                <div class="flex items-center gap-4">
                    <input type="checkbox" 
                           class="complete-checkbox h-5 w-5 bg-slate-800 border-slate-600 text-teal-500 focus:ring-teal-500 shrink-0" 
                           ${task.completed ? 'checked' : ''}
                    >
                    <div class="flex flex-col">
                        <span class="task-text font-semibold">${task.text}</span>
                        ${formattedDate ? `<span class="text-sm ${isOverdue ? 'text-red-400 font-bold' : 'text-slate-400'}">${formattedDate}</span>` : ''}
                    </div>
                </div>
                <button class="delete-btn text-slate-500 hover:text-red-500 transition shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            </div>
        `;

        taskList.appendChild(li);

        const checkbox = li.querySelector('.complete-checkbox');
        checkbox.addEventListener('change', () => toggleCompleted(task.id));

        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation(); 
            deleteTask(task.id);
        });
    });
};

// --- 5. SAVING AND MANAGING TASKS (LOGIC IS THE SAME, BUT HANDLES MORE DATA) ---
const saveTasks = () => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
};

const addTask = (text, dueDate) => {
    if (text.trim() === '') return;

    const newTask = {
        id: Date.now(),
        text: text,
        dueDate: dueDate, // New property
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
};

const toggleCompleted = (id) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
};

const deleteTask = (id) => {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
};

// --- 6. EVENT LISTENERS ---
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask(taskInput.value, taskDueDate.value);
    taskInput.value = '';
    taskDueDate.value = '';
});

// --- 7. INITIAL RENDER ---
renderTasks();