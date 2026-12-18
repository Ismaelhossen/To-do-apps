// ============================================================
// কনফিগারেশন
// ============================================================
const STORAGE_KEY = 'ismailTodoTasks_v3';

// ===== ডোম এলিমেন্ট =====
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const filterBtns = document.querySelectorAll('.filter-btn');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const badgeAll = document.getElementById('badgeAll');
const badgeActive = document.getElementById('badgeActive');
const badgeCompleted = document.getElementById('badgeCompleted');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// ===== ডাটা =====
let tasks = [];
let currentFilter = 'all';
let editingId = null;

// ============================================================
// বাংলা সংখ্যা
// ============================================================
function toBn(num) {
    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    return String(num).replace(/\d/g, d => bnDigits[d]);
}

// ============================================================
// লোকাল স্টোরেজ
// ============================================================
function loadTasks() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try { tasks = JSON.parse(stored); } catch { tasks = []; }
    } else {
        tasks = [
            { id: Date.now() + 1, text: 'IsMail-এর প্রথম টাস্ক ✨', completed: false },
            { id: Date.now() + 2, text: 'জিমে যাও', completed: true },
            { id: Date.now() + 3, text: 'প্রজেক্ট জমা দাও', completed: false }
        ];
    }
    renderTasks();
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================================
// টোস্ট
// ============================================================
let toastTimeout;
function showToast(message, type = 'success') {
    clearTimeout(toastTimeout);
    const icon = toast.querySelector('i');
    if (type === 'delete') { icon.className = 'fas fa-trash'; icon.style.color = '#fc5c7d'; }
    else if (type === 'edit') { icon.className = 'fas fa-pen'; icon.style.color = '#f0c27f'; }
    else { icon.className = 'fas fa-check-circle'; icon.style.color = '#4ade80'; }
    toastMessage.textContent = message;
    toast.classList.add('show');
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 2200);
}

// ============================================================
// কনফেটি
// ============================================================
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');
let confettiParticles = [];
let confettiActive = false;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function launchConfetti() {
    const colors = ['#f0c27f', '#fc5c7d', '#6a82fb', '#4ade80', '#fbbf24', '#f472b6'];
    for (let i = 0; i < 80; i++) {
        confettiParticles.push({
            x: window.innerWidth / 2 + (Math.random() - 0.5) * 200,
            y: window.innerHeight / 2,
            vx: (Math.random() - 0.5) * 12,
            vy: Math.random() * -12 - 4,
            size: Math.random() * 7 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            rotation: Math.random() * 360,
            rotSpeed: (Math.random() - 0.5) * 12,
            gravity: 0.25,
            life: 1
        });
    }
    if (!confettiActive) {
        confettiActive = true;
        animateConfetti();
    }
}

function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiParticles = confettiParticles.filter(p => p.life > 0);
    confettiParticles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += p.gravity;
        p.vx *= 0.99; p.rotation += p.rotSpeed; p.life -= 0.012;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
    });
    if (confettiParticles.length > 0) {
        requestAnimationFrame(animateConfetti);
    } else {
        confettiActive = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

// ============================================================
// রেন্ডার
// ============================================================
function renderTasks() {
    let filtered = tasks;
    if (currentFilter === 'active') filtered = tasks.filter(t => !t.completed);
    else if (currentFilter === 'completed') filtered = tasks.filter(t => t.completed);

    const sorted = [...filtered].reverse();

    if (sorted.length === 0) {
        taskList.innerHTML = `
            <div class="empty-message">
                <span class="empty-icon"><i class="fas fa-clipboard-list"></i></span>
                <p>${tasks.length === 0 
                    ? 'কোনো টাস্ক নেই। উপরে লিখে যোগ করুন!' 
                    : 'এই ক্যাটাগরিতে কোনো টাস্ক নেই।'}</p>
            </div>
        `;
    } else {
        taskList.innerHTML = sorted.map((task, index) => `
            <div class="task-item ${task.completed ? 'completed' : ''}" 
                 data-id="${task.id}"
                 style="animation-delay: ${index * 0.04}s">
                <div class="checkbox" onclick="toggleTask(${task.id})">
                    <i class="fas fa-check"></i>
                </div>
                <span class="task-text" onclick="toggleTask(${task.id})">${escapeHtml(task.text)}</span>
                <input type="text" class="edit-input" value="${escapeHtml(task.text)}" maxlength="100" />
                <div class="task-actions">
                    <button class="edit-btn" onclick="startEdit(${task.id})" title="এডিট">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})" title="ডিলিট">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="edit-actions">
                    <button class="save-edit" onclick="saveEdit(${task.id})" title="সেভ">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="cancel-edit" onclick="cancelEdit(${task.id})" title="বাতিল">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    updateCount();
    updateProgress();
    updateBadges();
}

// ============================================================
// আপডেট
// ============================================================
function updateCount() {
    const total = tasks.length;
    const active = tasks.filter(t => !t.completed).length;
    taskCount.textContent = `${toBn(total)}টি টাস্ক (${toBn(active)} বাকি)`;
}

function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressFill.style.width = percent + '%';
    progressPercent.textContent = toBn(percent) + '%';
}

function updateBadges() {
    badgeAll.textContent = toBn(tasks.length);
    badgeActive.textContent = toBn(tasks.filter(t => !t.completed).length);
    badgeCompleted.textContent = toBn(tasks.filter(t => t.completed).length);
}

// ============================================================
// টাস্ক অপারেশন
// ============================================================
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        if (task.completed) {
            const completedCount = tasks.filter(t => t.completed).length;
            const totalCount = tasks.length;
            if (completedCount === totalCount && totalCount > 0) {
                launchConfetti();
                showToast('🎉 সব টাস্ক সম্পন্ন, Ismail! দুর্দান্ত!');
            }
        }
    }
}

function deleteTask(id) {
    const taskItem = document.querySelector(`.task-item[data-id="${id}"]`);
    if (taskItem) {
        taskItem.classList.add('removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
            showToast('টাস্ক ডিলিট করা হয়েছে', 'delete');
        }, 280);
    }
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
        taskInput.focus();
        taskInput.style.borderColor = '#fc5c7d';
        setTimeout(() => taskInput.style.borderColor = '', 1000);
        showToast('কিছু লিখুন!', 'delete');
        return;
    }
    tasks.push({ id: Date.now(), text: text, completed: false });
    taskInput.value = '';
    saveTasks();
    if (currentFilter === 'completed') {
        currentFilter = 'all';
        filterBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === 'all'));
    }
    renderTasks();
    taskInput.focus();
    showToast('নতুন টাস্ক যোগ হয়েছে');
}

// ============================================================
// এডিট
// ============================================================
function startEdit(id) {
    if (editingId) cancelEdit(editingId);
    editingId = id;
    const taskItem = document.querySelector(`.task-item[data-id="${id}"]`);
    if (!taskItem) return;
    taskItem.classList.add('editing');
    const input = taskItem.querySelector('.edit-input');
    input.focus();
    input.select();
}

function saveEdit(id) {
    const taskItem = document.querySelector(`.task-item[data-id="${id}"]`);
    if (!taskItem) return;
    const input = taskItem.querySelector('.edit-input');
    const newText = input.value.trim();
    if (!newText) {
        input.focus();
        input.style.borderColor = '#fc5c7d';
        setTimeout(() => input.style.borderColor = '', 800);
        return;
    }
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.text = newText;
        saveTasks();
        renderTasks();
        showToast('টাস্ক আপডেট হয়েছে', 'edit');
    }
    editingId = null;
}

function cancelEdit(id) {
    const taskItem = document.querySelector(`.task-item[data-id="${id}"]`);
    if (!taskItem) return;
    taskItem.classList.remove('editing');
    editingId = null;
}

// ============================================================
// ফিল্টার
// ============================================================
function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === filter));
    renderTasks();
}

// ============================================================
// ইভেন্ট
// ============================================================
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && editingId !== null) {
        const activeEdit = document.querySelector('.task-item.editing');
        if (activeEdit) saveEdit(parseInt(activeEdit.dataset.id));
    }
    if (e.key === 'Escape' && editingId !== null) {
        const activeEdit = document.querySelector('.task-item.editing');
        if (activeEdit) cancelEdit(parseInt(activeEdit.dataset.id));
    }
});

// ============================================================
// শুরু
// ============================================================
loadTasks();
setTimeout(() => taskInput.focus(), 400);
