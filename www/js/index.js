(function() {
    const STORAGE_KEY = 'todoapp_tasks';
    let tasks = [];

    function loadTasks() {
        try {
            tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        } catch (error) {
            tasks = [];
        }
    }

    function saveTasks() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    function createTaskItem(task) {
        return $('<li>')
            .attr('data-id', task.id)
            .toggleClass('task-done', task.completed)
            .append($('<a href="#">').text(task.text));
    }

    function renderLists() {
        const $pendingList = $('#pendingList').empty();
        const $completedList = $('#completedList').empty();

        const pendingTasks = tasks.filter(task => !task.completed);
        const completedTasks = tasks.filter(task => task.completed);

        if ((pendingTasks.length || completedTasks.length) && !$('#head-pending').length) {
            $('#group-pending').prepend('<h3 id="head-pending">⏳ En cours</h3>');
        }
        if ((pendingTasks.length || completedTasks.length) && !$('#head-completed').length) {
            $('#group-completed').prepend('<h3 id="head-completed">✅ Terminées</h3>');
        }

        if (pendingTasks.length || completedTasks.length) {
            $('#head-pending, #head-completed').show();
        } else {
            $('#head-pending, #head-completed').hide();
        }

        pendingTasks.forEach(task => $pendingList.append(createTaskItem(task)));
        completedTasks.forEach(task => $completedList.append(createTaskItem(task)));

        $pendingList.listview('refresh');
        $completedList.listview('refresh');
    }

    function addTask() {
        const $taskInput = $('#taskInput');
        const taskText = $taskInput.val().trim();

        if (!taskText) {
            return;
        }

        tasks.unshift({
            id: Date.now().toString(),
            text: taskText,
            completed: false
        });

        saveTasks();
        renderLists();
        $taskInput.val('').focus();
    }

    function resetTasks() {
        tasks = [];
        saveTasks();
        $('#pendingList, #completedList').empty().listview('refresh');
        $('#head-pending, #head-completed').remove();
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderLists();
    }

    function toggleTaskCompletion(id) {
        const task = tasks.find(task => task.id === id);
        if (!task) return;
        task.completed = !task.completed;
        saveTasks();
        renderLists();
    }

    $(document).on('pagecreate', '#main-page', function() {
        loadTasks();
        renderLists();

        $('#addBtn').on('click', function(event) {
            event.preventDefault();
            addTask();
        });

        $('#taskInput').on('keypress', function(event) {
            if (event.which === 13) {
                event.preventDefault();
                addTask();
            }
        });

        $('#resetBtn').on('click', resetTasks);

        $(document).on('swipeleft', '#pendingList li, #completedList li', function() {
            const id = $(this).attr('data-id');
            deleteTask(id);
        });

        $(document).on('swiperight', '#pendingList li, #completedList li', function() {
            const id = $(this).attr('data-id');
            toggleTaskCompletion(id);
        });
    });
})();
