function getCurrentDifficultyKey() {
    return (Store.player && Store.player.difficulty) ? Store.player.difficulty : (Store.ui.currentDifficulty || 'light');
}

function getCurrentDifficulty() {
    const key = getCurrentDifficultyKey();
    return DIFFICULTY_SETTINGS[key] || DIFFICULTY_SETTINGS.light;
}

function updateDifficultyHeader() {
    const diff = getCurrentDifficulty();
    const el = document.getElementById('difficulty-display');
    if (!el) return;
    el.textContent = diff.name;

    if (diff === DIFFICULTY_SETTINGS.pro) {
        el.style.background = 'var(--primary-color)';
        el.style.color = '#fff';
    } else if (diff === DIFFICULTY_SETTINGS.hell) {
        el.style.background = 'var(--secondary-color)';
        el.style.color = '#fff';
    } else {
        el.style.background = '#dfe6e9';
        el.style.color = '#2d3436';
    }
}

function saveProfile() {
    // ADMIN CHECK: Не сохраняем прогресс админа
    if (Store.player.name === 'admin') return;

    const saved = JSON.parse(localStorage.getItem('burger_players') || '{}');
    saved[Store.player.name] = Store.player;
    localStorage.setItem('burger_players', JSON.stringify(saved));
}

function createFeedback(text, isPositive) {
    const fb = document.createElement('div');
    fb.className = 'feedback';
    fb.innerText = text;
    fb.style.color = isPositive ? '#2ecc71' : '#e74c3c';
    fb.style.left = (window.innerWidth / 2 - 80) + 'px';
    fb.style.top = '45%';
    document.body.appendChild(fb);
    setTimeout(() => fb.remove(), 1000);
}

function updateClockUI() {
    const h = Store.game.currentHour.toString().padStart(2, '0');
    const m = Store.game.currentMinutes.toString().padStart(2, '0');
    document.getElementById('game-clock').innerText = `${h}:${m}`;
    const progress = (Store.game.currentHour - 8) / (22 - 8) * 100;
    document.getElementById('sun').style.left = progress + '%';
    document.getElementById('rush-badge').style.display = (Store.game.currentHour >= 13 && Store.game.currentHour <= 15) ? 'inline' : 'none';
}

function gameOver(reason) {
    alert("ИГРА ОКОНЧЕНА!\n" + reason + "\nВаше сохранение будет удалено.");
    const saved = JSON.parse(localStorage.getItem('burger_players') || '{}');
    if (Store.player.name !== 'admin') {
        delete saved[Store.player.name];
        localStorage.setItem('burger_players', JSON.stringify(saved));
    }
    location.reload();
}