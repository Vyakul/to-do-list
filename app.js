/**
 * Simple To-Do List App - Core JavaScript Logic
 * Styled as a clean, highly reliable beginner-developer script.
 */

// --- Variables ---
let tasks = [];
let activeFilter = 'all'; // 'all', 'pending', 'completed'
let activeSort = 'none';  // 'none', 'dueDate', 'priority'

// --- DOM Selectors ---
const todoForm = document.getElementById("todoForm");
const taskText = document.getElementById("taskText");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
const taskList = document.getElementById("taskList");

const filterAll = document.getElementById("filterAll");
const filterPending = document.getElementById("filterPending");
const filterCompleted = document.getElementById("filterCompleted");
const sortTasks = document.getElementById("sortTasks");

const taskCount = document.getElementById("taskCount");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  setupEventListeners();
  renderTasks();
});

// --- Setup Event Listeners ---
function setupEventListeners() {
  // Add Task
  todoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    addTask();
  });

  // Filters
  filterAll.addEventListener("click", () => changeFilter("all"));
  filterPending.addEventListener("click", () => changeFilter("pending"));
  filterCompleted.addEventListener("click", () => changeFilter("completed"));

  // Sorting
  sortTasks.addEventListener("change", (e) => {
    activeSort = e.target.value;
    renderTasks();
  });

  // Clear Completed
  clearCompletedBtn.addEventListener("click", clearCompletedTasks);
}

// --- Local Storage Operations ---
function loadTasks() {
  const storedTasks = localStorage.getItem("my_todo_tasks");
  if (storedTasks) {
    try {
      tasks = JSON.parse(storedTasks);
    } catch (e) {
      tasks = [];
    }
  } else {
    // Default initial tasks for demo purposes
    tasks = [
      {
        id: 1,
        text: "Buy groceries for the week",
        priority: "medium",
        dueDate: getFutureDate(1), // Tomorrow
        completed: false,
        isEditing: false
      },
      {
        id: 2,
        text: "Practice JavaScript functions",
        priority: "high",
        dueDate: getFutureDate(0), // Today
        completed: true,
        isEditing: false
      },
      {
        id: 3,
        text: "Clean up my study desk",
        priority: "low",
        dueDate: "",
        completed: false,
        isEditing: false
      }
    ];
    saveTasks();
  }
}

function saveTasks() {
  localStorage.setItem("my_todo_tasks", JSON.stringify(tasks));
}

// --- Date Helper ---
function getFutureDate(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split("T")[0]; // YYYY-MM-DD
}

function isDateOverdue(dueDateString) {
  if (!dueDateString) return false;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0); // clear times for date comparison
  
  const dueDate = new Date(dueDateString);
  dueDate.setHours(0, 0, 0, 0);
  
  return dueDate < today;
}

function formatDateDisplay(dateString) {
  if (!dateString) return "";
  
  const dateObj = new Date(dateString);
  // Returns readable format: e.g. "May 23, 2026"
  return dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// --- CRUD Functions ---
function addTask() {
  const text = taskText.value.trim();
  const priority = taskPriority.value;
  const dueDate = taskDueDate.value;

  if (!text) return;

  const newTask = {
    id: Date.now(),
    text: text,
    priority: priority,
    dueDate: dueDate,
    completed: false,
    isEditing: false
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  // Reset Input Fields
  taskText.value = "";
  taskPriority.value = "medium";
  taskDueDate.value = "";
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function toggleComplete(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });
  saveTasks();
  renderTasks();
}

function startEditTask(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      return { ...task, isEditing: true };
    }
    return { ...task, isEditing: false }; // close editing on any other tasks
  });
  renderTasks();
}

function saveEditTask(id) {
  const editTitleInput = document.getElementById(`editTitle-${id}`);
  const editPrioritySelect = document.getElementById(`editPriority-${id}`);
  const editDateInput = document.getElementById(`editDate-${id}`);

  if (!editTitleInput || !editTitleInput.value.trim()) {
    alert("Task title cannot be empty!");
    return;
  }

  tasks = tasks.map(task => {
    if (task.id === id) {
      return {
        ...task,
        text: editTitleInput.value.trim(),
        priority: editPrioritySelect.value,
        dueDate: editDateInput.value,
        isEditing: false
      };
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

function cancelEditTask(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      return { ...task, isEditing: false };
    }
    return task;
  });
  renderTasks();
}

function clearCompletedTasks() {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
}

// --- Filters & Sorting Handling ---
function changeFilter(newFilter) {
  activeFilter = newFilter;
  
  // Update UI tabs styling
  filterAll.classList.remove("active");
  filterPending.classList.remove("active");
  filterCompleted.classList.remove("active");

  if (newFilter === 'all') filterAll.classList.add("active");
  if (newFilter === 'pending') filterPending.classList.add("active");
  if (newFilter === 'completed') filterCompleted.classList.add("active");

  renderTasks();
}

// --- Render View Engine ---
function renderTasks() {
  // 1. Filter Tasks
  let filtered = tasks.filter(task => {
    if (activeFilter === 'pending') return !task.completed;
    if (activeFilter === 'completed') return task.completed;
    return true; // 'all'
  });

  // 2. Sort Tasks
  filtered.sort((a, b) => {
    if (activeSort === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (activeSort === 'priority') {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    }
    // 'none' - Sort by creation ID
    return a.id - b.id;
  });

  // 3. Clear List Container
  taskList.innerHTML = "";

  if (filtered.length === 0) {
    taskList.innerHTML = `<li class="empty-list-msg">No tasks found.</li>`;
  } else {
    filtered.forEach(task => {
      const li = document.createElement("li");
      li.className = `task-item ${task.completed ? 'completed' : ''}`;

      if (task.isEditing) {
        // --- Inline Edit Mode Markup ---
        li.innerHTML = `
          <div class="task-content" style="gap: 8px;">
            <input type="text" id="editTitle-${task.id}" class="edit-input" value="${task.text}">
            <div class="edit-row">
              <select id="editPriority-${task.id}">
                <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Low</option>
                <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Medium</option>
                <option value="high" ${task.priority === 'high' ? 'selected' : ''}>High</option>
              </select>
              <input type="date" id="editDate-${task.id}" value="${task.dueDate}">
            </div>
          </div>
          <div class="task-actions">
            <button class="save-btn" onclick="saveEditTask(${task.id})">Save</button>
            <button class="secondary-btn" style="padding: 4px 8px; font-size: 12px;" onclick="cancelEditTask(${task.id})">Cancel</button>
          </div>
        `;
      } else {
        // --- Standard View Mode Markup ---
        const isOverdue = !task.completed && isDateOverdue(task.dueDate);
        const formattedDate = formatDateDisplay(task.dueDate);
        
        li.innerHTML = `
          <div class="task-left">
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete(${task.id})">
            <div class="task-content">
              <span class="task-title">${task.text}</span>
              <div class="task-details">
                <span class="priority-badge ${task.priority}">${task.priority} Priority</span>
                ${task.dueDate ? `<span class="due-date ${isOverdue ? 'overdue' : ''}">Due: ${formattedDate} ${isOverdue ? '(Overdue)' : ''}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="task-actions">
            <button class="edit-btn" onclick="startEditTask(${task.id})">Edit</button>
            <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
          </div>
        `;
      }

      taskList.appendChild(li);
    });
  }

  // 4. Update Statistics Header
  const pendingCount = tasks.filter(t => !t.completed).length;
  taskCount.textContent = `Pending Tasks: ${pendingCount}`;

  // 5. Toggle Show/Hide Clear Completed Button
  const hasCompleted = tasks.some(t => t.completed);
  if (hasCompleted) {
    clearCompletedBtn.classList.remove("hidden");
  } else {
    clearCompletedBtn.classList.add("hidden");
  }
}
