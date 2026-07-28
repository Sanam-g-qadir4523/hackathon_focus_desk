const Storage = {
    get(key, defaultValue = []) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch { return defaultValue; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); }
        catch { console.error('Storage error'); }
    },
    remove(key) {
        try { localStorage.removeItem(key); }
        catch { console.error('Storage error'); }
    },
    clear() {
        try { localStorage.clear(); }
        catch { console.error('Storage error'); }
    },
    has(key) { return localStorage.getItem(key) !== null; }
};

(function initStorage() {
    if (!Storage.has('tasks') && !Storage.has('habits')) {
        console.log('📦 Loading dummy data...');
        Storage.set('tasks', [
            { text: 'Complete Math Assignment', date: '2026-07-29', completed: false },
            { text: 'Review Physics Chapter 5', date: '2026-07-30', completed: false },
            { text: 'Practice JavaScript Arrays', date: '2026-07-28', completed: true },
            { text: 'Write Essay Draft', date: '2026-07-31', completed: false }
        ]);
        Storage.set('assignments', [
            { title: 'Calculus Homework', subject: 'Math', date: '2026-07-29' },
            { title: 'Physics Lab Report', subject: 'Physics', date: '2026-08-01' },
            { title: 'Programming Project', subject: 'CS', date: '2026-08-05' }
        ]);
        Storage.set('notes', [
            { title: 'Study Tips', content: 'Use Pomodoro technique - 25 min focus, 5 min break', date: '2026-07-27' },
            { title: 'Exam Schedule', content: 'Midterms: Aug 10-15. Finals: Dec 5-10', date: '2026-07-26' }
        ]);
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        const twoDaysAgo = new Date(Date.now() - 172800000).toISOString().split('T')[0];
        Storage.set('habits', [
            { name: 'Read 30 minutes', dates: [today, yesterday, twoDaysAgo], streak: 3 },
            { name: 'Exercise', dates: [today, yesterday], streak: 2 },
            { name: 'Drink 8 glasses water', dates: [today], streak: 1 }
        ]);
        localStorage.setItem('sessionCount', '0');
        console.log('✅ Dummy data loaded successfully!');
    }
})();

console.log('💾 Storage Manager ready!');