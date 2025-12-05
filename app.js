const dateDisplay = document.getElementById('dateDisplay');
const form = document.getElementById('form');
const taskInput = document.getElementById('taskInput');
const info = document.getElementById('info');
const all = document.getElementById('all');
const active = document.getElementById('active');
const completed = document.getElementById('completed');

let tasks = load();

document.addEventListener('DOMContentLoaded', () => {
    renderFilteredTask();
    displayInfo();
    updateTime();
    setInterval(updateTime, 1000);

    form.addEventListener('submit', addTask);

    document.getElementById('dialog').addEventListener('click', function (e) {
        if (e.target === this) closeDialog();
    });
});

function closeDialog() {
    document.getElementById('dialog').close();
}

function openDialog(id) {
    const dialog = document.getElementById('dialog');
    const editForm = document.getElementById('editForm');
    const editInput = document.getElementById('editedTask');
    const task = tasks.find(t => t.id === id);

    editInput.value = task.task;
    editInput.focus();
    dialog.showModal();

    editForm.onsubmit = (e) => {
        e.preventDefault();
        task.task = editInput.value.trim();
        save();
        renderFilteredTask();
        closeDialog();
    };
}

function addTask(e) {
    e.preventDefault();
    const taskValue = taskInput.value.trim()
    const task = {
        task: taskValue,
        id: Date.now().toString(),
        dateAdded: new Date().toDateString(),
        timeAdded: new Date().toLocaleTimeString(),
        completed: false
    }
    tasks.unshift(task)
    updateList()
    save()
    taskInput.value = ''
}

function updateList() {
    taskContainer.innerHTML = ""
    tasks.forEach((task, index) => {
        taskItem = createTask(task, index)
        taskContainer.append(taskItem)
    })
}

function createTask(task, taskIndex) {
    const taskLI = document.createElement('div')
    taskLI.className = 'task'
    taskLI.innerHTML = `
        <input type="checkbox" class="checkBoxInput" id="${task.id}">
        <label class="custom-checkbox" for="${task.id}">
            <svg fill="transparent" xmlns="http://www.w3.org/2000/svg" height="16" viewBox="0 -960 960 960" width="16"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>
        </label>
        <label for="${task.id}" class="task-text">${task.task}</label>
        <div class="buttons">
            <button onclick="openDialog('${task.id}')">
                <svg class="edit-btn" xmlns="http://www.w3.org/2000/svg" fill="var(--brand-color)" height="15px" viewBox="0 -960 960 960" width="15px"><path d="M216-216h51l375-375-51-51-375 375v51Zm-72 72v-153l498-498q11-11 23.84-16 12.83-5 27-5 14.16 0 27.16 5t24 16l51 51q11 11 16 24t5 26.54q0 14.45-5.02 27.54T795-642L297-144H144Zm600-549-51-51 51 51Zm-127.95 76.95L591-642l51 51-25.95-25.05Z"/></svg>
            </button>
            <button onclick="deleteTask('${task.id}')">
                <svg class="delete-btn" fill="var(--brand-color)" xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 -960 960 960" width="15px"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"/></svg>
            </button>
        </div>
    `
    const checkbox = taskLI.querySelector('input')
    checkbox.addEventListener('change', () => {
        tasks[taskIndex].completed = checkbox.checked
        save()
    })
    checkbox.checked = task.completed
    return taskLI
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    save();
    renderFilteredTask();
    displayInfo();
}

function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    save();
    renderFilteredTask();
}

function displayInfo() {
    const totalCompleted = tasks.filter(t => t.completed).length;
    info.textContent = tasks.length === 0
        ? 'No Tasks added yet'
        : `${totalCompleted} tasks completed out of ${tasks.length}`;
}

function render(tasksToRender) {
    const taskContainer = document.getElementById('taskContainer');
    taskContainer.innerHTML = ''; // clear existing tasks

    if (!tasksToRender || tasksToRender.length === 0) {
        const p = document.createElement('p');
        p.textContent = 'No Tasks added yet';
        taskContainer.appendChild(p);
        displayInfo();
        return;
    }

    tasksToRender.forEach(task => {
        const taskLabel = document.createElement('label');
        taskLabel.className = 'task';
        taskLabel.setAttribute('for', task.id);

        // Checkbox input
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'checkBoxInput';
        checkbox.id = task.id;
        checkbox.checked = task.completed;

        // Custom checkbox
        const customCheckbox = document.createElement('label');
        customCheckbox.className = 'custom-checkbox';
        customCheckbox.setAttribute('for', task.id);
        customCheckbox.innerHTML = `<svg fill="transparent" xmlns="http://www.w3.org/2000/svg" height="16" viewBox="0 -960 960 960" width="16"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>`;

        // Task text
        const taskText = document.createElement('label');
        taskText.className = 'task-text';
        taskText.setAttribute('for', task.id);
        taskText.textContent = task.task;

        // Buttons container
        const buttonsDiv = document.createElement('div');
        buttonsDiv.className = 'buttons';

        // Edit button
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.onclick = () => openDialog(task.id);
        editBtn.innerHTML = `<svg class="edit-btn" xmlns="http://www.w3.org/2000/svg" fill="var(--brand-color)" height="15px" viewBox="0 -960 960 960" width="15px"><path d="M216-216h51l375-375-51-51-375 375v51Zm-72 72v-153l498-498q11-11 23.84-16 12.83-5 27-5 14.16 0 27.16 5t24 16l51 51q11 11 16 24t5 26.54q0 14.45-5.02 27.54T795-642L297-144H144Zm600-549-51-51 51 51Zm-127.95 76.95L591-642l51 51-25.95-25.05Z"/></svg>`;

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.onclick = () => deleteTask(task.id);
        deleteBtn.innerHTML = `<svg class="delete-btn" fill="var(--brand-color)" xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 -960 960 960" width="15px"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"/></svg>`;

        buttonsDiv.appendChild(editBtn);
        buttonsDiv.appendChild(deleteBtn);

        // Append all to task label
        taskLabel.appendChild(checkbox);
        taskLabel.appendChild(customCheckbox);
        taskLabel.appendChild(taskText);
        taskLabel.appendChild(buttonsDiv);

        taskContainer.appendChild(taskLabel);

        // Add checkbox listener
        checkbox.addEventListener('change', () => {
            task.completed = checkbox.checked;
            save();
            renderFilteredTask();
            displayInfo();
        });
    });

    displayInfo();
}

function renderFilteredTask() {
    if (all.checked) render(tasks);
    else if (active.checked) render(tasks.filter(task => !task.completed));
    else if (completed.checked) render(tasks.filter(task => task.completed));
}

function updateTime() {
    const now = new Date();
    dateDisplay.textContent = `${now.toDateString()} ${now.toLocaleTimeString()}`;
}

// Utils
function save() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function load() {
    const saved = localStorage.getItem('tasks');
    return saved ? JSON.parse(saved) : [];
}

// Radio buttons navigation
document.querySelectorAll('.navigation').forEach(nav => {
    nav.addEventListener('change', () => {
        all.style.textDecoration = 'none';
        active.style.textDecoration = 'none';
        completed.style.textDecoration = 'none';

        if (nav.checked) {
            nav.style.textDecoration = 'underline';
            renderFilteredTask();
        }
    });
});
