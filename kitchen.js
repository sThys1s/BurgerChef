// --- БУРГЕРЫ ---
function addLayer(key) {
    Store.game.currentBurger.push(key);
    const div = document.createElement('div');
    div.className = 'burger-layer';
    div.innerText = INGREDIENTS_DATA[key].emoji;
    document.getElementById('current-burger').appendChild(div);
}

function clearBurger() {
    Store.game.currentBurger = [];
    document.getElementById('current-burger').innerHTML = '';
    Store.game.drinkLevel = 0; 
    Store.game.drinkQuality = 0; 
    Store.game.activeDrink = null;
    document.getElementById('drink-liquid').style.height = '0%';
}

function clearBurgerLayers() {
    Store.game.currentBurger = [];
    document.getElementById('current-burger').innerHTML = '';
}

// --- МУСОР ---
function handleTrashClick() {
    if (Store.game.trashLevel > 0) {
        Store.game.trashLevel--;
        updateTrashUI();
        if (Store.game.trashLevel === 0) createFeedback("\u{2728} Чисто!", true);
    }
}

function updateTrashUI() {
    const icon = document.getElementById('trash-icon');
    const count = document.getElementById('trash-count');
    if (Store.game.trashLevel > 0) {
        icon.classList.add('trash-full');
        count.style.display = 'block';
        count.innerText = Store.game.trashLevel;
    } else {
        icon.classList.remove('trash-full');
        count.style.display = 'none';
    }
}

// --- НАПИТКИ ---
function clearDrinkStation() {
    Store.game.drinkLevel = 0; 
    Store.game.drinkQuality = 0; 
    Store.game.activeDrink = null;
    document.getElementById('drink-liquid').style.height = '0%';
}

function evaluateDrink() {
    if (Store.game.drinkLevel >= 88 && Store.game.drinkLevel <= 100) {
        Store.game.drinkQuality = 2;
        createFeedback("\u{2728} Напиток готов!", true);
    } else {
        Store.game.drinkQuality = 1;
        createFeedback("\u{1F943} Брак!", false);
    }
}

// --- ФРИТЮР ---
function handleFriesInteraction(serveFriesCallback) {
    if (Store.game.friesStatus === 'idle') {
        Store.game.friesStatus = 'cooking';
        Store.game.friesTimer = 0;
        document.getElementById('fries-visual').style.transform = 'translateY(10px)';
    } else if (Store.game.friesStatus === 'ready') {
        const served = serveFriesCallback(); // Callback to customer logic
        if (served) {
            Store.game.friesStatus = 'idle';
            Store.game.friesTimer = 0;
            document.getElementById('fries-visual').style.transform = 'translateY(50px)';
        } else {
            createFeedback("Никто не заказывал!", false);
            Store.game.friesStatus = 'idle';
            Store.game.friesTimer = 0;
            document.getElementById('fries-visual').style.transform = 'translateY(50px)';
        }
    } else if (Store.game.friesStatus === 'burnt') {
        createFeedback("Сгорело! Очистка...", false);
        Store.game.friesStatus = 'idle';
        Store.game.friesTimer = 0;
        document.getElementById('fries-visual').style.transform = 'translateY(50px)';
    }
    updateFryerUI();
}

function updateFryerUI() {
    const barFill = document.getElementById('fry-bar-fill');
    const visual = document.getElementById('fries-visual');
    barFill.className = 'fry-bar-fill'; 
    if (Store.game.friesStatus === 'idle') {
        barFill.style.width = '0%'; visual.innerText = '🍟';
    } else if (Store.game.friesStatus === 'cooking') {
        const pct = Math.min(100, (Store.game.friesTimer / 3000) * 100);
        barFill.style.width = pct + '%'; visual.innerText = '🥔';
    } else if (Store.game.friesStatus === 'ready') {
        barFill.style.width = '100%'; barFill.classList.add('fry-ready'); visual.innerText = '🍟';
        visual.style.transform = 'translateY(-10px)';
    } else if (Store.game.friesStatus === 'burnt') {
        barFill.style.width = '100%'; barFill.classList.add('fry-burnt'); visual.innerText = '⚫';
    }
}