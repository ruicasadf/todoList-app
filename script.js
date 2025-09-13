document.addEventListener('DOMContentLoaded', () => {
    // Элементы DOM
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // Состояние приложения
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    
    // Инициализация приложения
    function init() {
        renderTasks();
        setupEventListeners();
    }
    
    // Настройка обработчиков событий
    function setupEventListeners() {
        addTaskBtn.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTask();
        });
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });
    }
    
    // Добавление новой задачи
    function addTask() {
        const text = taskInput.value.trim();
        if (text === '') return;
        
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        
        taskInput.value = '';
        taskInput.focus();
    }
    
    // Переключение статуса выполнения задачи
    function toggleTaskCompletion(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        
        saveTasks();
        renderTasks();
    }
    
    // Удаление задачи
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
    
    // Начало редактирования задачи
    function startEditTask(id) {
        const taskItem = document.getElementById(`task-${id}`);
        const taskText = taskItem.querySelector('.task-text');
        const task = tasks.find(t => t.id === id);
        
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'edit-input';
        editInput.value = task.text;
        
        const saveBtn = document.createElement('button');
        saveBtn.className = 'save-btn';
        saveBtn.textContent = 'Сохранить';
        
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'cancel-btn';
        cancelBtn.textContent = 'Отмена';
        
        const editActions = document.createElement('div');
        editActions.appendChild(saveBtn);
        editActions.appendChild(cancelBtn);
        
        // Заменяем текст полем ввода и кнопками
        taskText.replaceWith(editInput);
        taskItem.querySelector('.task-actions').replaceWith(editActions);
        
        // Фокусируемся на поле ввода
        editInput.focus();
        
        // Сохранение изменений
        saveBtn.addEventListener('click', () => {
            saveTaskEdit(id, editInput.value.trim());
        });
        
        // Отмена редактирования
        cancelBtn.addEventListener('click', () => {
            renderTasks();
        });
        
        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveTaskEdit(id, editInput.value.trim());
            }
        });
    }
    
    // Сохранение отредактированной задачи
    function saveTaskEdit(id, newText) {
        if (newText === '') {
            deleteTask(id);
            return;
        }
        
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, text: newText };
            }
            return task;
        });
        
        saveTasks();
        renderTasks();
    }
    
    // Сохранение задач в localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    // Отображение задач с учетом фильтра
    function renderTasks() {
        // Фильтрация задач
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }
        
        // Очистка списка
        taskList.innerHTML = '';
        
        // Отображение отфильтрованных задач
        if (filteredTasks.length === 0) {
            const emptyState = document.createElement('li');
            emptyState.className = 'empty-state';
            
            if (currentFilter === 'all') {
                emptyState.textContent = 'У вас пока нет задач. Добавьте первую задачу!';
            } else if (currentFilter === 'active') {
                emptyState.textContent = 'Нет активных задач. Отличная работа!';
            } else if (currentFilter === 'completed') {
                emptyState.textContent = 'Нет выполненных задач. Выполните несколько задач!';
            }
            
            taskList.appendChild(emptyState);
            return;
        }
        
        filteredTasks.forEach(task => {
            const taskItem = document.createElement('li');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskItem.id = `task-${task.id}`;
            
            taskItem.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${escapeHtml(task.text)}</span>
                </div>
                <div class="task-actions">
                    <button class="edit-btn">✏️</button>
                    <button class="delete-btn">🗑️</button>
                </div>
            `;
            
            // Обработчики событий для элементов задачи
            const checkbox = taskItem.querySelector('.task-checkbox');
            checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));
            
            const editBtn = taskItem.querySelector('.edit-btn');
            editBtn.addEventListener('click', () => startEditTask(task.id));
            
            const deleteBtn = taskItem.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            
            taskList.appendChild(taskItem);
        });
    }
    
    // Экранирование HTML для безопасности
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Запуск приложения
    init();
});