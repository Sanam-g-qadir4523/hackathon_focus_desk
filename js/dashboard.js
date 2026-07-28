let tasks = Storage.get('tasks');
let assignments = Storage.get('assignments');
let notes = Storage.get('notes');
let habits = Storage.get('habits');
let timerInterval = null;
let timerRunning = false;
let timerTime = 25 * 60;
let timerMode = 'focus';
let sessionCount = parseInt(localStorage.getItem('sessionCount')) || 0;

function showPage(page, link) {
    document.querySelectorAll('.page-section').forEach(el => el.classList.remove('active'));
    document.getElementById(`page-${page}`).classList.add('active');
    document.querySelectorAll('.sidebar-link').forEach(el => el.classList.remove('active'));
    if (link) link.classList.add('active');
    const titles = { overview: 'Overview', planner: 'Study Planner', assignments: 'Assignments', notes: 'Notes', pomodoro: 'Pomodoro', habits: 'Habits', settings: 'Settings' };
    document.getElementById('pageTitle').textContent = titles[page] || page;
    if (window.innerWidth <= 768) closeSidebar();
    if (page === 'overview') updateOverview();
}

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); document.getElementById('sidebarOverlay').classList.toggle('open'); }
function closeSidebar() { document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebarOverlay').classList.remove('open'); }

function toggleDarkMode() {
    const html = document.getElementById('html');
    html.classList.toggle('dark');
    const icon = document.querySelector('.theme-icon');
    if (html.classList.contains('dark')) {
        icon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>`;
        localStorage.setItem('theme', 'dark');
    } else {
        icon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>`;
        localStorage.setItem('theme', 'light');
    }
}

if (localStorage.getItem('theme') === 'dark') {
    document.getElementById('html').classList.add('dark');
    const icon = document.querySelector('.theme-icon');
    if (icon) icon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>`;
}

function updateOverview() {
    const allTasks = Storage.get('tasks');
    const completed = allTasks.filter(t => t.completed).length;
    const allAssignments = Storage.get('assignments');
    const allHabits = Storage.get('habits');
    const allNotes = Storage.get('notes');
    document.getElementById('totalTasks').textContent = allTasks.length;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('totalAssignments').textContent = allAssignments.length;
    let maxStreak = 0;
    allHabits.forEach(h => { if (h.streak > maxStreak) maxStreak = h.streak; });
    document.getElementById('totalStreak').textContent = `🔥 ${maxStreak}`;
    const recent = allTasks.slice(-3).reverse();
    const recentContainer = document.getElementById('recentTasks');
    if (recent.length) {
        recentContainer.innerHTML = recent.map(t => `<div class="task-row"><span>${t.text}</span><span style="font-size:0.75rem;color:var(--text-secondary)">${t.completed ? '✅ Done' : '⏳ Pending'}</span></div>`).join('');
    } else {
        recentContainer.innerHTML = '<p class="empty-state">No tasks yet</p>';
    }
    document.getElementById('statDone').textContent = completed;
    document.getElementById('statHabits').textContent = allHabits.length;
    document.getElementById('statNotes').textContent = allNotes.length;
}

function renderTasks() {
    const container = document.getElementById('taskList');
    tasks = Storage.get('tasks');
    if (!tasks.length) { container.innerHTML = '<p class="empty-state">No tasks yet. Add one above!</p>'; return; }
    container.innerHTML = tasks.map((t, i) => `
        <div class="task-item ${t.completed ? 'completed' : ''}">
            <div class="task-check ${t.completed ? 'checked' : ''}" onclick="toggleTask(${i})"></div>
            <span class="task-title">${t.text}</span>
            <span class="task-meta">${t.date || ''}</span>
            <button class="task-delete" onclick="deleteTask(${i})">✕</button>
        </div>
    `).join('');
    updateOverview();
}

function addTask() {
    const input = document.getElementById('taskInput');
    const date = document.getElementById('taskDate');
    if (!input.value.trim()) { alert('Please enter a task!'); return; }
    tasks = Storage.get('tasks');
    tasks.push({ text: input.value.trim(), date: date.value || '', completed: false });
    Storage.set('tasks', tasks);
    input.value = ''; date.value = '';
    renderTasks();
}

function toggleTask(index) { tasks = Storage.get('tasks'); tasks[index].completed = !tasks[index].completed; Storage.set('tasks', tasks); renderTasks(); }
function deleteTask(index) { tasks = Storage.get('tasks'); tasks.splice(index, 1); Storage.set('tasks', tasks); renderTasks(); }

document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('taskInput');
    if (taskInput) taskInput.addEventListener('keypress', function(e) { if (e.key === 'Enter') addTask(); });
});

function renderAssignments() {
    const container = document.getElementById('assignmentList');
    assignments = Storage.get('assignments');
    if (!assignments.length) { container.innerHTML = '<p class="empty-state">No assignments yet</p>'; return; }
    container.innerHTML = assignments.map((a, i) => `
        <div class="task-item">
            <span class="task-title" style="font-weight:600;">${a.title}</span>
            <span class="task-meta">${a.subject || 'No subject'}</span>
            <span class="task-meta">${a.date || ''}</span>
            <button class="task-delete" onclick="deleteAssignment(${i})">✕</button>
        </div>
    `).join('');
    updateOverview();
}

function addAssignment() {
    const title = document.getElementById('assignmentInput');
    const subject = document.getElementById('assignmentSubject');
    const date = document.getElementById('assignmentDate');
    if (!title.value.trim()) { alert('Please enter assignment name!'); return; }
    assignments = Storage.get('assignments');
    assignments.push({ title: title.value.trim(), subject: subject.value.trim() || 'General', date: date.value || '' });
    Storage.set('assignments', assignments);
    title.value = ''; subject.value = ''; date.value = '';
    renderAssignments();
}

function deleteAssignment(index) { assignments = Storage.get('assignments'); assignments.splice(index, 1); Storage.set('assignments', assignments); renderAssignments(); }

document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('assignmentInput');
    if (input) input.addEventListener('keypress', function(e) { if (e.key === 'Enter') addAssignment(); });
});

function renderNotes() {
    const container = document.getElementById('noteList');
    notes = Storage.get('notes');
    if (!notes.length) { container.innerHTML = '<p class="empty-state" style="grid-column:1/-1;">No notes yet. Create your first note!</p>'; return; }
    container.innerHTML = notes.map((n, i) => `
        <div class="note-card">
            <div class="note-header"><span class="note-title">${n.title}</span><button class="task-delete" onclick="deleteNote(${i})">✕</button></div>
            <p class="note-content">${n.content || 'No content'}</p>
            <p class="note-date">📅 ${n.date || ''}</p>
        </div>
    `).join('');
    updateOverview();
}

function addNote() {
    const title = document.getElementById('noteTitle');
    if (!title.value.trim()) { alert('Please enter note title!'); return; }
    const content = prompt('📝 Enter note content:');
    if (content === null) return;
    notes = Storage.get('notes');
    notes.push({ title: title.value.trim(), content: content || '', date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) });
    Storage.set('notes', notes);
    title.value = '';
    renderNotes();
}

function deleteNote(index) { notes = Storage.get('notes'); notes.splice(index, 1); Storage.set('notes', notes); renderNotes(); }

document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('noteTitle');
    if (input) input.addEventListener('keypress', function(e) { if (e.key === 'Enter') addNote(); });
});

function renderHabits() {
    const container = document.getElementById('habitList');
    habits = Storage.get('habits');
    const today = new Date().toISOString().split('T')[0];
    if (!habits.length) { container.innerHTML = '<p class="empty-state">No habits yet. Start building one!</p>'; return; }
    container.innerHTML = habits.map((h, i) => {
        const done = h.dates && h.dates.includes(today);
        return `<div class="task-item"><div class="habit-check ${done ? 'done' : ''}" onclick="toggleHabit(${i})"></div><span class="task-title">${h.name}</span><span class="habit-streak"><span class="streak-fire">🔥</span> ${h.streak || 0} day streak</span><button class="task-delete" onclick="deleteHabit(${i})">✕</button></div>`;
    }).join('');
    updateOverview();
}

function addHabit() {
    const input = document.getElementById('habitInput');
    if (!input.value.trim()) { alert('Please enter a habit!'); return; }
    habits = Storage.get('habits');
    habits.push({ name: input.value.trim(), dates: [], streak: 0 });
    Storage.set('habits', habits);
    input.value = '';
    renderHabits();
}

function toggleHabit(index) {
    habits = Storage.get('habits');
    const today = new Date().toISOString().split('T')[0];
    const habit = habits[index];
    const idx = habit.dates.indexOf(today);
    if (idx === -1) {
        habit.dates.push(today);
        const sorted = [...habit.dates].sort();
        let streak = 1;
        for (let j = sorted.length - 1; j > 0; j--) {
            const diff = (new Date(sorted[j]) - new Date(sorted[j-1])) / (1000*60*60*24);
            if (diff === 1) streak++;
            else if (diff > 1) break;
        }
        habit.streak = streak;
    } else {
        habit.dates.splice(idx, 1);
        if (habit.dates.length === 0) { habit.streak = 0; }
        else {
            const sorted = [...habit.dates].sort();
            let streak = 1;
            for (let j = sorted.length - 1; j > 0; j--) {
                const diff = (new Date(sorted[j]) - new Date(sorted[j-1])) / (1000*60*60*24);
                if (diff === 1) streak++;
                else if (diff > 1) break;
            }
            habit.streak = streak;
        }
    }
    Storage.set('habits', habits);
    renderHabits();
}

function deleteHabit(index) { habits = Storage.get('habits'); habits.splice(index, 1); Storage.set('habits', habits); renderHabits(); }

document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('habitInput');
    if (input) input.addEventListener('keypress', function(e) { if (e.key === 'Enter') addHabit(); });
});

function updateTimerDisplay() {
    const mins = Math.floor(timerTime / 60);
    const secs = timerTime % 60;
    document.getElementById('timerDisplay').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    document.getElementById('timerMode').textContent = timerMode === 'focus' ? '🎯 Focus' : '☕ Break';
    document.getElementById('sessionCount').textContent = sessionCount;
}

function startTimer() {
    if (timerRunning) return;
    if (timerTime === 0) { timerTime = 25 * 60; timerMode = 'focus'; }
    timerRunning = true;
    document.getElementById('timerCircle').classList.add('running');
    timerInterval = setInterval(() => {
        timerTime--;
        updateTimerDisplay();
        if (timerTime === 0) {
            clearInterval(timerInterval);
            timerRunning = false;
            document.getElementById('timerCircle').classList.remove('running');
            if (timerMode === 'focus') {
                sessionCount++;
                localStorage.setItem('sessionCount', sessionCount);
                timerMode = 'break';
                timerTime = 5 * 60;
                alert('🎉 Focus session complete! Take a 5-minute break!');
            } else {
                timerMode = 'focus';
                timerTime = 25 * 60;
                alert('☕ Break over! Time to focus!');
            }
            updateTimerDisplay();
        }
    }, 1000);
}

function pauseTimer() { clearInterval(timerInterval); timerRunning = false; document.getElementById('timerCircle').classList.remove('running'); }
function resetTimer() { clearInterval(timerInterval); timerRunning = false; document.getElementById('timerCircle').classList.remove('running'); timerTime = 25 * 60; timerMode = 'focus'; updateTimerDisplay(); }

function resetAllData() {
    if (confirm('⚠️ Delete ALL data? This cannot be undone!')) {
        Storage.clear();
        tasks = []; assignments = []; notes = []; habits = [];
        sessionCount = 0;
        localStorage.setItem('sessionCount', '0');
        resetTimer();
        renderTasks(); renderAssignments(); renderNotes(); renderHabits(); updateOverview();
        alert('✅ All data reset successfully!');
    }
}

function exportData() {
    const data = { exportedAt: new Date().toISOString(), version: '1.0', tasks: Storage.get('tasks'), assignments: Storage.get('assignments'), notes: Storage.get('notes'), habits: Storage.get('habits'), sessionCount: parseInt(localStorage.getItem('sessionCount')) || 0 };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focusdesk-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
}

document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 'd') { e.preventDefault(); toggleDarkMode(); }
    if (e.key === 'Escape') { closeSidebar(); }
});

document.addEventListener('DOMContentLoaded', function() {
    renderTasks(); renderAssignments(); renderNotes(); renderHabits(); updateTimerDisplay(); updateOverview();
    window.addEventListener('resize', function() { if (window.innerWidth > 768) closeSidebar(); });
    console.log('🚀 FocusDesk Dashboard loaded!');
    console.log('💾 Data stored in LocalStorage');
    console.log('⌨️ Shortcuts: Ctrl+D = Dark Mode, ESC = Close Sidebar');
});