// Set current date with enhanced formatting
document.addEventListener('DOMContentLoaded', () => {
    const currentDateEl = document.getElementById('currentDate');
    if (currentDateEl) {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric'
        };
        const formattedDate = now.toLocaleDateString('en-US', options);
        const time = now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit'
        });
        currentDateEl.innerHTML = `${formattedDate} • ${time}`;
    }
});

class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.render();
        this.setMinDate();
        this.startClockUpdate();
    }

    startClockUpdate() {
        setInterval(() => {
            const currentDateEl = document.getElementById('currentDate');
            if (currentDateEl) {
                const now = new Date();
                const options = { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric'
                };
                const formattedDate = now.toLocaleDateString('en-US', options);
                const time = now.toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit'
                });
                currentDateEl.innerHTML = `${formattedDate} • ${time}`;
            }
        }, 60000); // Update every minute
    }

    bindEvents() {
        const todoForm = document.getElementById('todoForm');
        const todoInput = document.getElementById('todoInput');
        const dateInput = document.getElementById('dateInput');
        const filterButtons = document.querySelectorAll('.filter-btn');

        if (todoForm) {
            todoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addTodo();
            });
        }

        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setActiveFilter(btn);
                this.currentFilter = btn.dataset.filter;
                this.render();
            });
        });

        // Clear validation errors on input
        if (todoInput) {
            todoInput.addEventListener('input', () => {
                this.clearError('todoError');
            });
        }

        if (dateInput) {
            dateInput.addEventListener('change', () => {
                this.clearError('dateError');
            });
        }

        // Add keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    handleKeyboardShortcuts(e) {
        // Quick add task with Ctrl/Cmd + Enter
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            const todoInput = document.getElementById('todoInput');
            if (todoInput && document.activeElement === todoInput) {
                e.preventDefault();
                this.addTodo();
            }
        }

        // Focus on input with Ctrl/Cmd + /
        if ((e.ctrlKey || e.metaKey) && e.key === '/') {
            e.preventDefault();
            const todoInput = document.getElementById('todoInput');
            if (todoInput) {
                todoInput.focus();
                todoInput.select();
            }
        }

        // Filter shortcuts
        if (e.altKey) {
            const shortcuts = {
                '1': 'all',
                '2': 'pending',
                '3': 'completed',
                '4': 'today',
                '5': 'overdue'
            };

            if (shortcuts[e.key]) {
                e.preventDefault();
                this.currentFilter = shortcuts[e.key];
                this.setActiveFilterByValue(shortcuts[e.key]);
                this.render();
            }
        }
    }

    setActiveFilterByValue(filterValue) {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filterValue) {
                btn.classList.add('active');
            }
        });
    }

    setMinDate() {
        const today = new Date().toISOString().split('T')[0];
        const dateInput = document.getElementById('dateInput');
        if (dateInput) {
            dateInput.setAttribute('min', today);
        }
    }

    addTodo() {
        console.log('addTodo called');
        
        const todoInput = document.getElementById('todoInput');
        const dateInput = document.getElementById('dateInput');
        
        if (!todoInput || !dateInput) {
            console.error('Form elements not found');
            return;
        }
        
        const todoText = todoInput.value.trim();
        const dueDate = dateInput.value;

        console.log('Input values:', { todoText, dueDate });

        // Enhanced validation
        let hasError = false;

        if (!todoText) {
            this.showError('todoError', 'Task description is required');
            hasError = true;
        } else if (todoText.length < 3) {
            this.showError('todoError', 'Task description must be at least 3 characters');
            hasError = true;
        } else if (todoText.length > 200) {
            this.showError('todoError', 'Task description must be less than 200 characters');
            hasError = true;
        }

        if (!dueDate) {
            this.showError('dateError', 'Due date is required');
            hasError = true;
        } else {
            const selectedDate = new Date(dueDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate < today) {
                this.showError('dateError', 'Due date cannot be in the past');
                hasError = true;
            }
            
            // Check if date is too far in the future (optional constraint)
            const maxDate = new Date();
            maxDate.setFullYear(maxDate.getFullYear() + 1);
            if (selectedDate > maxDate) {
                this.showError('dateError', 'Due date cannot be more than 1 year in the future');
                hasError = true;
            }
        }

        if (hasError) return;

        // Create new todo with enhanced properties
        const newTodo = {
            id: Date.now(),
            text: todoText,
            dueDate: dueDate,
            completed: false,
            createdAt: new Date().toISOString(),
            priority: this.calculatePriority(dueDate),
            category: this.suggestCategory(todoText)
        };

        console.log('Adding new todo:', newTodo);

        this.todos.unshift(newTodo);
        this.saveTodos();
        this.render();

        // Reset form with animation
        todoInput.value = '';
        dateInput.value = '';
        todoInput.focus();

        // Enhanced success feedback
        this.showSuccessMessage('🎉 Task added successfully!', 'Your new task has been added to your list.');
    }

    calculatePriority(dueDate) {
        const today = new Date();
        const due = new Date(dueDate);
        const diffTime = due - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 1) return 'high';
        if (diffDays <= 3) return 'medium';
        return 'low';
    }

    suggestCategory(text) {
        const keywords = {
            work: ['meeting', 'project', 'deadline', 'presentation', 'report', 'office', 'boss', 'client'],
            personal: ['doctor', 'gym', 'workout', 'family', 'friends', 'birthday', 'health'],
            shopping: ['buy', 'purchase', 'store', 'groceries', 'mall', 'market'],
            learning: ['study', 'learn', 'course', 'read', 'book', 'exam', 'homework']
        };

        const lowercaseText = text.toLowerCase();
        for (const [category, words] of Object.entries(keywords)) {
            if (words.some(word => lowercaseText.includes(word))) {
                return category;
            }
        }
        return 'general';
    }

    deleteTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;

        const confirmMessage = `Are you sure you want to delete "${todo.text.substring(0, 50)}${todo.text.length > 50 ? '...' : ''}"?`;
        
        if (confirm(confirmMessage)) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.render();
            this.showSuccessMessage('🗑️ Task deleted', 'The task has been removed from your list.');
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            todo.completedAt = todo.completed ? new Date().toISOString() : null;
            
            // Move completed tasks to end of list for better organization
            if (todo.completed) {
                this.todos = this.todos.filter(t => t.id !== id);
                this.todos.push(todo);
            }
            
            this.saveTodos();
            this.render();
            
            const message = todo.completed ? 
                '✅ Task completed!' : 
                '↻ Task marked as pending';
            const subMessage = todo.completed ? 
                'Great job on completing this task!' : 
                'Task moved back to pending list.';
                
            this.showSuccessMessage(message, subMessage);
        }
    }

    getFilteredTodos() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let filtered = [];

        switch (this.currentFilter) {
            case 'completed':
                filtered = this.todos.filter(todo => todo.completed);
                break;
            case 'pending':
                filtered = this.todos.filter(todo => !todo.completed);
                break;
            case 'today':
                filtered = this.todos.filter(todo => {
                    const dueDate = new Date(todo.dueDate);
                    dueDate.setHours(0, 0, 0, 0);
                    return dueDate.getTime() === today.getTime();
                });
                break;
            case 'overdue':
                filtered = this.todos.filter(todo => {
                    const dueDate = new Date(todo.dueDate);
                    dueDate.setHours(0, 0, 0, 0);
                    return !todo.completed && dueDate < today;
                });
                break;
            default:
                filtered = this.todos;
        }

        return this.sortTodos(filtered);
    }

    sortTodos(todos) {
        return todos.sort((a, b) => {
            // Completed tasks go to the bottom
            if (a.completed && !b.completed) return 1;
            if (!a.completed && b.completed) return -1;
            
            // Among uncompleted tasks, sort by priority and due date
            if (!a.completed && !b.completed) {
                const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
                
                // First sort by overdue status
                const aOverdue = this.isOverdue(a.dueDate);
                const bOverdue = this.isOverdue(b.dueDate);
                
                if (aOverdue && !bOverdue) return -1;
                if (!aOverdue && bOverdue) return 1;
                
                // Then by priority
                const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
                if (priorityDiff !== 0) return priorityDiff;
                
                // Finally by due date
                return new Date(a.dueDate) - new Date(b.dueDate);
            }
            
            // For completed tasks, sort by completion date (most recent first)
            if (a.completed && b.completed) {
                return new Date(b.completedAt || b.createdAt) - new Date(a.completedAt || a.createdAt);
            }
            
            return 0;
        });
    }

    isOverdue(dueDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        due.setHours(0, 0, 0, 0);
        return due < today;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        today.setHours(0, 0, 0, 0);
        tomorrow.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);

        if (date.getTime() === today.getTime()) {
            return 'Today';
        } else if (date.getTime() === tomorrow.getTime()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { 
                weekday: 'short',
                month: 'short', 
                day: 'numeric',
                year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
            });
        }
    }

    getDaysFromToday(dateString) {
        const today = new Date();
        const date = new Date(dateString);
        today.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);
        
        const diffTime = date - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return diffDays;
    }

    render() {
        this.updateStats();
        this.renderTodos();
        this.updateProgress();
    }

    updateStats() {
        const totalTasks = this.todos.length;
        const pendingTasks = this.todos.filter(todo => !todo.completed).length;
        const completedTasks = this.todos.filter(todo => todo.completed).length;
        const overdueTasks = this.todos.filter(todo => 
            !todo.completed && this.isOverdue(todo.dueDate)
        ).length;

        // Update DOM elements with animation
        this.animateCounterUpdate('totalTasks', totalTasks);
        this.animateCounterUpdate('pendingTasks', pendingTasks);
        this.animateCounterUpdate('completedTasks', completedTasks);
        this.animateCounterUpdate('overdueTasks', overdueTasks);
    }

    animateCounterUpdate(elementId, newValue) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const currentValue = parseInt(element.textContent) || 0;
        if (currentValue === newValue) return;

        const duration = 500;
        const steps = 20;
        const stepValue = (newValue - currentValue) / steps;
        let currentStep = 0;

        const timer = setInterval(() => {
            currentStep++;
            const value = Math.round(currentValue + (stepValue * currentStep));
            element.textContent = value;

            if (currentStep >= steps) {
                element.textContent = newValue;
                clearInterval(timer);
            }
        }, duration / steps);
    }

    renderTodos() {
        const todoList = document.getElementById('todoList');
        const emptyState = document.getElementById('emptyState');
        const filteredCount = document.getElementById('filteredCount');

        if (!todoList) return;

        const filteredTodos = this.getFilteredTodos();

        // Update filtered count
        if (filteredCount) {
            filteredCount.textContent = filteredTodos.length;
        }

        // Show/hide empty state with animation
        if (emptyState) {
            if (filteredTodos.length === 0) {
                emptyState.style.display = 'block';
                emptyState.style.opacity = '0';
                setTimeout(() => {
                    emptyState.style.transition = 'opacity 0.5s ease';
                    emptyState.style.opacity = '1';
                }, 100);
            } else {
                emptyState.style.transition = 'opacity 0.3s ease';
                emptyState.style.opacity = '0';
                setTimeout(() => {
                    emptyState.style.display = 'none';
                }, 300);
            }
        }

        // Clear and populate todo list with staggered animation
        todoList.innerHTML = '';

        filteredTodos.forEach((todo, index) => {
            const todoItem = this.createTodoElement(todo);
            todoItem.style.animationDelay = `${index * 0.05}s`;
            todoList.appendChild(todoItem);
        });
    }

    createTodoElement(todo) {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        if (!todo.completed && this.isOverdue(todo.dueDate)) {
            todoItem.classList.add('overdue');
        }

        const daysFromToday = this.getDaysFromToday(todo.dueDate);
        let dateIcon = '📅';
        let urgencyClass = '';
        
        if (daysFromToday === 0) {
            dateIcon = '⏰';
            urgencyClass = 'today';
        } else if (daysFromToday < 0) {
            dateIcon = '🚨';
            urgencyClass = 'overdue';
        } else if (daysFromToday === 1) {
            dateIcon = '📍';
            urgencyClass = 'tomorrow';
        } else if (daysFromToday <= 3) {
            dateIcon = '⚡';
            urgencyClass = 'urgent';
        }

        // Priority indicator
        const priorityEmoji = {
            high: '🔥',
            medium: '⚡',
            low: '📌'
        };

        // Category emoji
        const categoryEmoji = {
            work: '💼',
            personal: '👤',
            shopping: '🛒',
            learning: '📚',
            general: '📝'
        };

        todoItem.innerHTML = `
            <input 
                type="checkbox" 
                class="checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="app.toggleTodo(${todo.id})"
            >
            <div class="todo-content">
                <div class="todo-text">
                    ${priorityEmoji[todo.priority] || '📌'} 
                    ${categoryEmoji[todo.category] || '📝'} 
                    ${this.escapeHtml(todo.text)}
                </div>
                <div class="todo-date ${urgencyClass}">
                    <span>${dateIcon}</span>
                    <span>${this.formatDate(todo.dueDate)}</span>
                    ${daysFromToday < 0 ? 
                        `<span style="color: #ef4444; font-weight: 700; text-shadow: 0 0 10px rgba(239, 68, 68, 0.5);">(${Math.abs(daysFromToday)} days overdue)</span>` : 
                        daysFromToday > 0 && daysFromToday <= 7 ? 
                        `<span style="color: #f59e0b; font-weight: 600;">(in ${daysFromToday} ${daysFromToday === 1 ? 'day' : 'days'})</span>` : ''
                    }
                </div>
                <div class="todo-actions">
                    <button 
                        class="btn-danger" 
                        onclick="app.deleteTodo(${todo.id})"
                        title="Delete task"
                    >
                        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;

        return todoItem;
    }

    updateProgress() {
        const totalTasks = this.todos.length;
        const completedTasks = this.todos.filter(todo => todo.completed).length;
        const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

        const progressPercentEl = document.getElementById('progressPercent');
        const progressBar = document.getElementById('progressBar');
        const completedCount = document.getElementById('completedCount');
        const remainingCount = document.getElementById('remainingCount');

        if (progressPercentEl) {
            progressPercentEl.textContent = `${progressPercent}%`;
        }

        if (progressBar) {
            progressBar.style.width = `${progressPercent}%`;
        }

        if (completedCount) {
            completedCount.textContent = completedTasks;
        }

        if (remainingCount) {
            remainingCount.textContent = totalTasks - completedTasks;
        }
    }

    setActiveFilter(activeBtn) {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }

    showError(errorId, message) {
        const errorEl = document.getElementById(errorId);
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
            errorEl.style.opacity = '0';
            errorEl.style.transform = 'translateY(-10px)';
            
            setTimeout(() => {
                errorEl.style.transition = 'all 0.3s cubic-bezier(0.23, 1, 0.320, 1)';
                errorEl.style.opacity = '1';
                errorEl.style.transform = 'translateY(0)';
            }, 50);
        }
    }

    clearError(errorId) {
        const errorEl = document.getElementById(errorId);
        if (errorEl && errorEl.style.display !== 'none') {
            errorEl.style.transition = 'all 0.3s ease';
            errorEl.style.opacity = '0';
            errorEl.style.transform = 'translateY(-10px)';
            
            setTimeout(() => {
                errorEl.style.display = 'none';
            }, 300);
        }
    }

    showSuccessMessage(title, subtitle = '') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => {
            notification.remove();
        });

        const notification = document.createElement('div');
        notification.className = 'notification success';
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 15px;">
                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 40px; height: 40px; background: rgba(255,255,255,0.2); border-radius: 50%; flex-shrink: 0;">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                    </svg>
                </div>
                <div>
                    <div style="font-size: 1.1rem; font-weight: 800; margin-bottom: 4px;">${title}</div>
                    ${subtitle ? `<div style="font-size: 0.9rem; opacity: 0.9; font-weight: 500;">${subtitle}</div>` : ''}
                </div>
            </div>
        `;

        document.body.appendChild(notification);
        
        // Trigger animation
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });
        
        // Auto remove notification
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 400);
        }, 3500);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTodos() {
        try {
            const data = {
                todos: this.todos,
                lastUpdated: new Date().toISOString(),
                version: '2.0'
            };
            
            localStorage.setItem('unity-todos-v2', JSON.stringify(data));
            console.log('Todos saved successfully');
        } catch (error) {
            console.warn('Could not save to localStorage:', error);
            this.showSuccessMessage('⚠️ Save Warning', 'Unable to save data. Changes may be lost.');
        }
    }

    loadTodos() {
        try {
            // Try loading new version first
            let stored = localStorage.getItem('unity-todos-v2');
            if (stored) {
                const data = JSON.parse(stored);
                return data.todos || [];
            }
            
            // Fallback to old version
            stored = localStorage.getItem('unity-todos');
            if (stored) {
                const data = JSON.parse(stored);
                // Migrate old format to new format
                const todos = Array.isArray(data) ? data : (data.todos || []);
                
                // Add missing properties for old todos
                return todos.map(todo => ({
                    ...todo,
                    priority: todo.priority || this.calculatePriority(todo.dueDate),
                    category: todo.category || this.suggestCategory(todo.text)
                }));
            }
            
            return [];
        } catch (error) {
            console.warn('Could not load from localStorage:', error);
            return [];
        }
    }

    // Enhanced utility methods
    clearCompleted() {
        const completedTasks = this.todos.filter(todo => todo.completed);
        if (completedTasks.length === 0) {
            this.showSuccessMessage('ℹ️ No completed tasks', 'There are no completed tasks to clear.');
            return;
        }

        if (confirm(`Are you sure you want to delete ${completedTasks.length} completed task${completedTasks.length === 1 ? '' : 's'}?`)) {
            this.todos = this.todos.filter(todo => !todo.completed);
            this.saveTodos();
            this.render();
            this.showSuccessMessage('🧹 Tasks cleared', `${completedTasks.length} completed task${completedTasks.length === 1 ? '' : 's'} removed.`);
        }
    }

    completeAll() {
        const pendingTasks = this.todos.filter(todo => !todo.completed);
        if (pendingTasks.length === 0) {
            this.showSuccessMessage('🎉 All done!', 'All tasks are already completed!');
            return;
        }

        if (confirm(`Mark ${pendingTasks.length} pending task${pendingTasks.length === 1 ? '' : 's'} as completed?`)) {
            this.todos.forEach(todo => {
                if (!todo.completed) {
                    todo.completed = true;
                    todo.completedAt = new Date().toISOString();
                }
            });
            this.saveTodos();
            this.render();
            this.showSuccessMessage('🎯 All tasks completed!', 'Congratulations on finishing everything!');
        }
    }

    exportTodos() {
        try {
            const data = {
                todos: this.todos,
                exportedAt: new Date().toISOString(),
                totalTasks: this.todos.length,
                completedTasks: this.todos.filter(t => t.completed).length,
                appVersion: '2.0'
            };

            const dataStr = JSON.stringify(data, null, 2);
            const dataBlob = new Blob([dataStr], {type: 'application/json'});

            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = `unity-tasks-export-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            this.showSuccessMessage('📤 Export successful', 'Your tasks have been exported to a JSON file.');
        } catch (error) {
            console.error('Export failed:', error);
            this.showSuccessMessage('❌ Export failed', 'Unable to export tasks. Please try again.');
        }
    }

    // Search functionality
    searchTodos(query) {
        if (!query.trim()) {
            this.currentFilter = 'all';
            this.setActiveFilterByValue('all');
            this.render();
            return;
        }

        const searchQuery = query.toLowerCase();
        const searchResults = this.todos.filter(todo =>
            todo.text.toLowerCase().includes(searchQuery) ||
            (todo.category && todo.category.toLowerCase().includes(searchQuery))
        );

        this.renderFilteredTodos(searchResults);
        
        // Update filter count
        const filteredCount = document.getElementById('filteredCount');
        if (filteredCount) {
            filteredCount.textContent = searchResults.length;
        }
    }

    renderFilteredTodos(todos) {
        const todoList = document.getElementById('todoList');
        const emptyState = document.getElementById('emptyState');

        if (!todoList) return;

        // Show/hide empty state
        if (emptyState) {
            emptyState.style.display = todos.length === 0 ? 'block' : 'none';
        }

        // Clear and populate todo list
        todoList.innerHTML = '';

        todos.forEach((todo, index) => {
            const todoItem = this.createTodoElement(todo);
            todoItem.style.animationDelay = `${index * 0.05}s`;
            todoList.appendChild(todoItem);
        });
    }

    // Statistics and analytics
    getTaskStatistics() {
        const stats = {
            total: this.todos.length,
            completed: this.todos.filter(t => t.completed).length,
            pending: this.todos.filter(t => !t.completed).length,
            overdue: this.todos.filter(t => !t.completed && this.isOverdue(t.dueDate)).length,
            dueToday: this.todos.filter(t => {
                const today = new Date();
                const dueDate = new Date(t.dueDate);
                today.setHours(0, 0, 0, 0);
                dueDate.setHours(0, 0, 0, 0);
                return dueDate.getTime() === today.getTime();
            }).length,
            categories: {},
            priorities: { high: 0, medium: 0, low: 0 }
        };

        // Count by category
        this.todos.forEach(todo => {
            stats.categories[todo.category] = (stats.categories[todo.category] || 0) + 1;
            stats.priorities[todo.priority] = (stats.priorities[todo.priority] || 0) + 1;
        });

        return stats;
    }

    // Productivity insights
    getProductivityInsights() {
        const insights = [];
        const stats = this.getTaskStatistics();

        if (stats.overdue > 0) {
            insights.push({
                type: 'warning',
                message: `You have ${stats.overdue} overdue task${stats.overdue === 1 ? '' : 's'}. Consider prioritizing them.`,
                icon: '⚠️'
            });
        }

        if (stats.dueToday > 0) {
            insights.push({
                type: 'info',
                message: `${stats.dueToday} task${stats.dueToday === 1 ? ' is' : 's are'} due today. Stay focused!`,
                icon: '📅'
            });
        }

        if (stats.completed > 0 && stats.total > 0) {
            const completionRate = Math.round((stats.completed / stats.total) * 100);
            if (completionRate >= 80) {
                insights.push({
                    type: 'success',
                    message: `Great job! You've completed ${completionRate}% of your tasks.`,
                    icon: '🎉'
                });
            }
        }

        return insights;
    }

    // Theme management
    setTheme(themeName) {
        document.body.className = `theme-${themeName} text-white`;
        localStorage.setItem('unity-theme', themeName);
        this.showSuccessMessage('🎨 Theme updated', `Switched to ${themeName} theme.`);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('unity-theme') || 'default';
        this.setTheme(savedTheme);
    }

    // Backup and sync functionality
    createBackup() {
        const backup = {
            todos: this.todos,
            timestamp: new Date().toISOString(),
            version: '2.0',
            stats: this.getTaskStatistics()
        };

        localStorage.setItem('unity-backup', JSON.stringify(backup));
        this.showSuccessMessage('💾 Backup created', 'Your data has been backed up locally.');
    }

    restoreFromBackup() {
        try {
            const backup = localStorage.getItem('unity-backup');
            if (!backup) {
                this.showSuccessMessage('ℹ️ No backup found', 'No backup data available to restore.');
                return;
            }

            const data = JSON.parse(backup);
            if (confirm(`Restore backup from ${new Date(data.timestamp).toLocaleString()}? This will replace your current data.`)) {
                this.todos = data.todos;
                this.saveTodos();
                this.render();
                this.showSuccessMessage('🔄 Backup restored', 'Your data has been restored successfully.');
            }
        } catch (error) {
            console.error('Restore failed:', error);
            this.showSuccessMessage('❌ Restore failed', 'Unable to restore backup data.');
        }
    }

    // Performance optimization
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Initialize auto-save
    setupAutoSave() {
        const autoSave = this.debounce(() => {
            this.saveTodos();
            this.createBackup();
        }, 30000); // Auto-save every 30 seconds

        // Save on visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.saveTodos();
            }
        });

        // Save before page unload
        window.addEventListener('beforeunload', () => {
            this.saveTodos();
        });

        // Start auto-save interval
        setInterval(autoSave, 300000); // Every 5 minutes
    }

    // Voice commands (experimental)
    initializeVoiceCommands() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';

            this.recognition.onresult = (event) => {
                const command = event.results[0][0].transcript.toLowerCase();
                this.processVoiceCommand(command);
            };

            this.recognition.onerror = (event) => {
                console.warn('Speech recognition error:', event.error);
            };
        }
    }

    processVoiceCommand(command) {
        if (command.includes('add task') || command.includes('new task')) {
            const taskText = command.replace(/add task|new task/, '').trim();
            if (taskText) {
                const todoInput = document.getElementById('todoInput');
                if (todoInput) {
                    todoInput.value = taskText;
                    todoInput.focus();
                }
            }
        } else if (command.includes('show completed')) {
            this.currentFilter = 'completed';
            this.setActiveFilterByValue('completed');
            this.render();
        } else if (command.includes('show pending')) {
            this.currentFilter = 'pending';
            this.setActiveFilterByValue('pending');
            this.render();
        }
    }

    startVoiceCommand() {
        if (this.recognition) {
            this.recognition.start();
            this.showSuccessMessage('🎤 Listening', 'Speak your command now...');
        }
    }

    // Advanced features initialization
    initializeAdvancedFeatures() {
        this.setupAutoSave();
        this.initializeVoiceCommands();
        this.loadTheme();
        
        // Add keyboard shortcuts info
        this.addKeyboardShortcutsHelp();
        
        // Initialize notification system
        this.requestNotificationPermission();
        
        // Set up task reminders
        this.setupTaskReminders();
    }

    addKeyboardShortcutsHelp() {
        const shortcuts = [
            { key: 'Ctrl/Cmd + Enter', action: 'Add new task' },
            { key: 'Ctrl/Cmd + /', action: 'Focus on input field' },
            { key: 'Alt + 1-5', action: 'Filter tasks (All, Pending, Completed, Today, Overdue)' },
            { key: 'Escape', action: 'Clear focus' }
        ];

        // Store shortcuts for potential help modal
        this.keyboardShortcuts = shortcuts;
    }

    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    this.showSuccessMessage('🔔 Notifications enabled', 'You\'ll receive task reminders.');
                }
            });
        }
    }

    setupTaskReminders() {
        // Check for due tasks every hour
        setInterval(() => {
            this.checkDueTasks();
        }, 3600000); // 1 hour in milliseconds

        // Initial check
        setTimeout(() => this.checkDueTasks(), 5000); // Check after 5 seconds
    }

    checkDueTasks() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dueTasks = this.todos.filter(todo => {
            if (todo.completed) return false;
            
            const dueDate = new Date(todo.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            
            return dueDate.getTime() === today.getTime();
        });

        const overdueTasks = this.todos.filter(todo => {
            if (todo.completed) return false;
            
            const dueDate = new Date(todo.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            
            return dueDate < today;
        });

        if (dueTasks.length > 0) {
            this.sendNotification(
                'Tasks Due Today', 
                `You have ${dueTasks.length} task${dueTasks.length === 1 ? '' : 's'} due today.`
            );
        }

        if (overdueTasks.length > 0) {
            this.sendNotification(
                'Overdue Tasks', 
                `You have ${overdueTasks.length} overdue task${overdueTasks.length === 1 ? '' : 's'}.`
            );
        }
    }

    sendNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification(title, {
                body: body,
                icon: '/favicon.ico', // Add your icon path
                badge: '/badge-icon.png', // Add your badge icon path
                tag: 'unity-tasks',
                requireInteraction: false
            });

            notification.onclick = () => {
                window.focus();
                notification.close();
            };

            // Auto-close notification after 5 seconds
            setTimeout(() => notification.close(), 5000);
        }
    }

    // Data validation and cleanup
    validateAndCleanData() {
        const cleanTodos = [];
        
        this.todos.forEach(todo => {
            // Validate required fields
            if (!todo.id || !todo.text || !todo.dueDate) {
                console.warn('Invalid todo item:', todo);
                return;
            }

            // Clean and validate todo item
            const cleanTodo = {
                id: parseInt(todo.id),
                text: String(todo.text).trim(),
                dueDate: todo.dueDate,
                completed: Boolean(todo.completed),
                createdAt: todo.createdAt || new Date().toISOString(),
                priority: ['high', 'medium', 'low'].includes(todo.priority) ? todo.priority : 'medium',
                category: todo.category || 'general',
                completedAt: todo.completedAt || null
            };

            cleanTodos.push(cleanTodo);
        });

        this.todos = cleanTodos;
        this.saveTodos();
        
        console.log(`Data cleaned: ${cleanTodos.length} valid todos retained`);
    }
}

// Initialize the app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
    
    // Initialize advanced features
    app.initializeAdvancedFeatures();
    
    // Validate and clean data on startup
    app.validateAndCleanData();
    
    // Add global error handling
    window.addEventListener('error', (event) => {
        console.error('Global error:', event.error);
        if (app) {
            app.showSuccessMessage('⚠️ Error occurred', 'An unexpected error occurred. Data has been saved.');
        }
    });
    
    // Add unhandled promise rejection handling
    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled promise rejection:', event.reason);
        event.preventDefault();
    });
    
    console.log('Unity Todo App initialized successfully');
});

// Global keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Global shortcuts that work regardless of focus
    if (e.altKey && e.key === 'h') {
        e.preventDefault();
        if (app) {
            app.showKeyboardShortcuts();
        }
    }
    
    if (e.altKey && e.key === 'v') {
        e.preventDefault();
        if (app) {
            app.startVoiceCommand();
        }
    }
});

// Service Worker registration for offline support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Export app instance for debugging
window.todoApp = app;