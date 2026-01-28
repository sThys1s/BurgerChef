// --- ИНИЦИАЛИЗАЦИЯ И LOGIN ---

function handleLogin() {
    const name = document.getElementById('username-input').value.trim();
    if (!name) return;

    // --- ADMIN LOGIC START ---
    if (name === 'admin') {
        Store.player = {
            name: 'admin',
            money: 100000,
            level: 100,
            rating: 100,
            // Открываем вообще всё
            unlocked: Object.keys(INGREDIENTS_DATA),
            enabledIngredients: Object.keys(INGREDIENTS_DATA),
            leases: {},
            activeEquipment: [], 
            hasRepair: true,
            difficulty: Store.ui.currentDifficulty,
            hotkeys: { 'trash': 'd', 'serve': 'enter', 'reset': 'backspace', 'fries': 'f' },
            loanActive: false,
            loanShiftsLeft: 0,
            baseRent: 500,
            relevance: {},
            superhit: null
        };
        
        // Вечная аренда для всего
        Object.keys(INGREDIENTS_DATA).forEach(k => {
            Store.player.leases[k] = Infinity;
            Store.player.relevance[k] = 100;
            if (INGREDIENTS_DATA[k].key) {
                Store.player.hotkeys[k] = INGREDIENTS_DATA[k].key;
            }
        });
        
        // Добавляем лучшее оборудование
        Store.player.activeEquipment.push({ id: 'dispenser', lease: 999 });
        Store.player.activeEquipment.push({ id: 'internet', lease: 999 });

        selectDifficulty(Store.player.difficulty);
        document.getElementById('display-name').innerText = "ADMIN MODE";
        updateDifficultyHeader();
        showShop();
        return;
    }
    // --- ADMIN LOGIC END ---

    const saved = JSON.parse(localStorage.getItem('burger_players') || '{}');
    if (saved[name]) {
        Store.player = saved[name];
        // Миграции
        if (Store.player.baseRent === undefined) Store.player.baseRent = 150;
        if (Store.player.loanActive === undefined) Store.player.loanActive = false;
        if (Store.player.loanShiftsLeft === undefined) Store.player.loanShiftsLeft = 0;
        if (!Store.player.activeEquipment) Store.player.activeEquipment = [];
        if (!Store.player.enabledIngredients) Store.player.enabledIngredients = [...Store.player.unlocked];
        if (Store.player.hasRepair === undefined) Store.player.hasRepair = false;
        if (!Store.player.relevance) Store.player.relevance = {}; 
        if (Store.player.superhit === undefined) Store.player.superhit = null;

        if (!Store.player.leases) {
            Store.player.leases = {};
            Store.player.unlocked.forEach(key => {
                const def = INGREDIENTS_DATA[key] ? INGREDIENTS_DATA[key].leaseDefault : Infinity;
                Store.player.leases[key] = def;
            });
        }

        Object.keys(Store.player.leases).forEach(k => {
           if (Store.player.leases[k] === null || Store.player.leases[k] === 'Infinity') {
               Store.player.leases[k] = Infinity;
           }
        });

        if (!Store.player.difficulty) Store.player.difficulty = Store.ui.currentDifficulty;
        else Store.ui.currentDifficulty = Store.player.difficulty;

        if (!Store.player.hotkeys) Store.player.hotkeys = {};
        if (!Store.player.hotkeys['trash']) Store.player.hotkeys['trash'] = 'd';
        if (!Store.player.hotkeys['serve']) Store.player.hotkeys['serve'] = 'enter';
        if (!Store.player.hotkeys['reset']) Store.player.hotkeys['reset'] = 'backspace';
        if (!Store.player.hotkeys['fries']) Store.player.hotkeys['fries'] = 'f';

        Object.keys(INGREDIENTS_DATA).forEach(k => {
            if (!Store.player.hotkeys[k] && INGREDIENTS_DATA[k].key) {
                Store.player.hotkeys[k] = INGREDIENTS_DATA[k].key;
            }
        });

    } else {
        Store.player.name = name;
        Store.player.difficulty = Store.ui.currentDifficulty;
        Store.player.leases = { 'bun_bottom': Infinity, 'meat': Infinity, 'bun_top': Infinity, 'water': Infinity };
        Store.player.enabledIngredients = ['bun_bottom', 'meat', 'bun_top', 'water'];
        Store.player.activeEquipment = [];
        Store.player.hasRepair = false;
        Store.player.relevance = {};
        Store.player.superhit = null;
        Store.player.hotkeys = { 'trash': 'd', 'serve': 'enter', 'reset': 'backspace', 'fries': 'f' };
        Object.keys(INGREDIENTS_DATA).forEach(k => {
            if (INGREDIENTS_DATA[k].key) Store.player.hotkeys[k] = INGREDIENTS_DATA[k].key;
        });
    }
    
    Object.keys(INGREDIENTS_DATA).forEach(k => {
        if (!Store.player.relevance[k]) Store.player.relevance[k] = 100;
    });

    saveProfile();
    selectDifficulty(Store.player.difficulty);
    document.getElementById('display-name').innerText = Store.player.name;
    updateDifficultyHeader();
    showShop();
}

function selectDifficulty(key) {
    Store.ui.currentDifficulty = key;
    const buttons = document.querySelectorAll('.difficulty-btn');
    buttons.forEach(btn => {
        const btnKey = btn.getAttribute('data-difficulty');
        btn.classList.remove('active');
        if (btnKey === key) btn.classList.add('active');
    });
    if (Store.player && Store.player.name) {
        Store.player.difficulty = Store.ui.currentDifficulty;
        saveProfile();
        updateDifficultyHeader();
    }
}

// --- ИГРОВОЙ ЦИКЛ ---

function startNewShift() {
    const lostItems = [];
    Store.player.unlocked = Store.player.unlocked.filter(key => {
        if (Store.player.leases[key] === Infinity) return true;
        
        Store.player.leases[key]--;
        if (Store.player.leases[key] <= 0) {
            lostItems.push(INGREDIENTS_DATA[key].name);
            delete Store.player.leases[key];
            Store.player.enabledIngredients = Store.player.enabledIngredients.filter(k => k !== key);
            return false;
        }
        return true;
    });
    const brokenEquip = [];
    Store.player.activeEquipment = Store.player.activeEquipment.filter(e => {
        e.lease--;
        if (e.lease <= 0) {
            brokenEquip.push(EQUIPMENT_DATA[e.id].name);
            return false;
        }
        return true;
    });
    if (lostItems.length > 0) alert(`Срок аренды истек: ${lostItems.join(', ')}`);
    if (brokenEquip.length > 0) alert(`Оборудование сломалось: ${brokenEquip.join(', ')}`);
    if (Store.player.loanActive) Store.player.loanShiftsLeft--;

    const allKeys = Object.keys(INGREDIENTS_DATA);
    Store.player.superhit = allKeys[Math.floor(Math.random() * allKeys.length)];
    
    if (!Store.player.relevance) Store.player.relevance = {};
    allKeys.forEach(k => { if (!Store.player.relevance[k]) Store.player.relevance[k] = 100; });

    saveProfile();
    resetGameState();

    document.getElementById('shop-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'flex';
    document.getElementById('game-money').innerText = Math.floor(Store.player.money);
    document.getElementById('drink-liquid').style.height = '0%';
    
    // --- ADMIN UI INJECTION START ---
    const existingAdminControls = document.getElementById('admin-speed-controls');
    if (existingAdminControls) existingAdminControls.remove();

    if (Store.player.name === 'admin') {
        const adminDiv = document.createElement('div');
        adminDiv.id = 'admin-speed-controls';
        adminDiv.style.position = 'absolute';
        adminDiv.style.top = '10px';
        adminDiv.style.right = '10px';
        adminDiv.style.zIndex = '1000';
        adminDiv.style.background = 'rgba(0,0,0,0.7)';
        adminDiv.style.padding = '5px';
        adminDiv.style.borderRadius = '5px';
        adminDiv.style.display = 'flex';
        adminDiv.style.gap = '5px';
        
        [1, 2, 4, 10].forEach(speed => {
            const btn = document.createElement('button');
            btn.innerText = `x${speed}`;
            btn.style.cursor = 'pointer';
            btn.style.fontWeight = 'bold';
            btn.style.padding = '5px 10px';
            btn.onclick = () => {
                Store.game.gameSpeed = speed;
                // Визуальное обновление активной кнопки
                Array.from(adminDiv.children).forEach(b => b.style.background = '#fff');
                btn.style.background = '#00ff00';
                createFeedback(`Скорость x${speed}`, true);
            };
            if (speed === 1) btn.style.background = '#00ff00';
            else btn.style.background = '#fff';
            adminDiv.appendChild(btn);
        });
        
        document.getElementById('game-screen').appendChild(adminDiv);
    }
    // --- ADMIN UI INJECTION END ---

    const hasDrinks = Store.player.unlocked.some(id => INGREDIENTS_DATA[id].cat === 'drinks');
    document.getElementById('drink-ui').style.visibility = hasDrinks ? 'visible' : 'hidden';

    const hasFries = Store.player.unlocked.includes('fries');
    document.getElementById('fryer-ui').style.visibility = hasFries ? 'visible' : 'hidden';
    updateFryerUI();

    if (Store.player.hotkeys) {
        const trashKey = (Store.player.hotkeys['trash'] || 'D').toUpperCase();
        document.getElementById('trash-label').innerText = `[${trashKey}] Мусор`;
        
        const unlockedDrinkKeys = Object.keys(INGREDIENTS_DATA)
            .filter(k => INGREDIENTS_DATA[k].cat === 'drinks' && Store.player.unlocked.includes(k) && Store.player.enabledIngredients.includes(k))
            .map(k => (Store.player.hotkeys[k] || '').toUpperCase())
            .join(', ');
        document.getElementById('drink-hint').innerText = unlockedDrinkKeys ? `[${unlockedDrinkKeys}]` : '';

        if (hasFries) {
            const fryKey = (Store.player.hotkeys['fries'] || 'F').toUpperCase();
            document.getElementById('fry-hint').innerText = `[${fryKey}] Фри`;
        }

        const resetKeyVal = Store.player.hotkeys['reset'] || 'backspace';
        const resetKey = resetKeyVal === 'backspace' ? 'Backspace' : resetKeyVal.toUpperCase();
        
        const serveKeyVal = Store.player.hotkeys['serve'] || 'enter';
        const serveKey = serveKeyVal === 'enter' ? 'Enter' : serveKeyVal.toUpperCase();
        
        document.getElementById('btn-reset').innerText = `[${resetKey}] Сброс`;
        document.getElementById('btn-serve').innerText = `[${serveKey}] Подать!`;
    }
    createFeedback(`🔥 Суперхит: ${INGREDIENTS_DATA[Store.player.superhit].name}!`, true);
    updateDifficultyHeader();
    updateTrashUI();
    updateRatingStars();
    renderIngredientButtons();
    updateClockUI();
    requestAnimationFrame(gameLoop);
}

function gameLoop(timestamp) {
    if (!Store.game.gameActive) return;
    
    // Расчет дельты времени с учетом скорости
    const rawDt = timestamp - (Store.game.lastTime || timestamp);
    Store.game.lastTime = timestamp;
    
    // Умножаем на gameSpeed для ускорения всех процессов
    const dt = rawDt * (Store.game.gameSpeed || 1);

    Store.game.timeAccumulator += dt;
    if (Store.game.timeAccumulator >= 800) {
        Store.game.timeAccumulator = 0;
        Store.game.currentMinutes += 5;
        if (Store.game.currentMinutes >= 60) { Store.game.currentMinutes = 0; Store.game.currentHour++; }
        updateClockUI();
    }

    Store.game.customerSpawnAccumulator += dt;
    const ratingFactor = 1.5 - (Store.player.rating / 100); 
    const diff = getCurrentDifficulty();
    let spawnDelay = Math.max(1500, (7000 - (Store.player.level * 400)) * ratingFactor * 0.75);
    spawnDelay *= diff.spawnMult;
    
    if (Store.game.currentHour >= 13 && Store.game.currentHour <= 15) spawnDelay /= 2.5;

    if (Store.game.customerSpawnAccumulator >= spawnDelay && Store.game.customers.length < diff.maxCustomers && Store.game.currentHour < 22) {
        Store.game.customerSpawnAccumulator = 0;
        spawnCustomer();
    }

    Store.game.trashSpawnAccumulator += dt;
    let trashDelay = 20000;
    if (Store.player.activeEquipment.some(e => e.id === 'trash_chute')) trashDelay *= 2.0; 
    
    if (Store.game.trashSpawnAccumulator >= trashDelay && Store.game.trashLevel === 0) {
        if (Math.random() > 0.6) {
            Store.game.trashLevel = 5;
            updateTrashUI();
            createFeedback("\u{1F922} Грязно!", false);
        }
        Store.game.trashSpawnAccumulator = 0;
    }

    if (Store.game.isFillingDrink) {
        let fillSpeed = 0.045;
        if (Store.player.activeEquipment.some(e => e.id === 'dispenser')) fillSpeed *= 1.5;
        Store.game.drinkLevel = Math.min(110, Store.game.drinkLevel + dt * fillSpeed);
        document.getElementById('drink-liquid').style.height = Store.game.drinkLevel + '%';
    }

    // Логика Фритюра
    if (Store.game.friesStatus === 'cooking') {
        Store.game.friesTimer += dt;
        updateFryerUI();
        if (Store.game.friesTimer >= 3000) {
            Store.game.friesStatus = 'ready';
            Store.game.friesTimer = 0;
            updateFryerUI();
        }
    } else if (Store.game.friesStatus === 'ready') {
        Store.game.friesTimer += dt;
        updateFryerUI();
        if (Store.game.friesTimer >= 1000) {
            Store.game.friesStatus = 'burnt';
            updateFryerUI();
        }
    }

    const diffPatience = getCurrentDifficulty();
    Store.game.customers.forEach(c => {
        let patienceDecay = 0.0075 * dt * diffPatience.patienceMult;
        if (Store.player.activeEquipment.some(e => e.id === 'fragrance')) patienceDecay *= 0.9;
        if (Store.player.activeEquipment.some(e => e.id === 'internet')) patienceDecay *= 0.8;

        c.patience -= patienceDecay;
        const fill = document.getElementById(`patience-fill-${c.id}`);
        if (fill) {
            fill.style.width = c.patience + '%';
            if (c.patience < 30) fill.style.background = '#e74c3c';
        }
        if (c.patience <= 0) {
            removeCustomer(c.id);
            Store.game.badReviews++;
            createFeedback("\u{1F621} Ушел в гневе!", false);
        }
    });

    if (Store.game.currentHour >= 22 && Store.game.customers.length === 0) {
        endShift();
    } else {
        requestAnimationFrame(gameLoop);
    }
}

function endShift() {
    Store.game.gameActive = false;
    
    // Удаляем админские кнопки в конце смены, чтобы не висели в магазине
    const adminControls = document.getElementById('admin-speed-controls');
    if (adminControls) adminControls.remove();

    Store.player.unlocked.forEach(key => {
        if (Store.player.enabledIngredients.includes(key)) {
            Store.player.relevance[key] = Math.max(50, (Store.player.relevance[key] || 100) - 5);
        } else {
            Store.player.relevance[key] = Math.min(150, (Store.player.relevance[key] || 100) + 10);
        }
    });

    const total = Store.game.happyCustomers + Store.game.badReviews;
    const shiftSatisfaction = total > 0 ? (Store.game.happyCustomers / total) * 100 : 50;
    Store.player.rating = Math.round((Store.player.rating * 0.6) + (shiftSatisfaction * 0.4));
    let finalEarnings = Store.game.shiftMoney;
    const badRatio = total > 0 ? Store.game.badReviews / total : 0;
    let penalty = 0;
    if (badRatio > 0.3) { finalEarnings = 0; penalty = Store.game.shiftMoney; }
    else if (Store.game.badReviews > 0) {
        penalty = Math.floor((Store.game.shiftMoney / (Store.game.happyCustomers || 1)) * Store.game.badReviews * 0.7);
        finalEarnings = Math.max(0, Store.game.shiftMoney - penalty);
    }
    Store.player.money += finalEarnings;
    const rentCost = Store.player.baseRent;
    Store.player.money -= rentCost;
    let bankMessage = '';
    if (Store.player.money < 0) {
        if (!Store.player.loanActive) {
            Store.player.loanActive = true; Store.player.loanShiftsLeft = 5; Store.player.money += 5000;
            bankMessage = `<div class="loan-text">ВНИМАНИЕ: Кредит $5000 выдан!</div>`;
        } else {
            if (Store.player.money < -5000 || Store.player.loanShiftsLeft <= 0) { gameOver("Банкротство!"); return; }
        }
    } else if (Store.player.loanActive && Store.player.money >= 0 && Store.player.loanShiftsLeft <= 0) {
        Store.player.loanActive = false; bankMessage = `<div class="success-text">Кредит погашен!</div>`;
    }
    if (Store.game.happyCustomers >= Store.player.level * 6) Store.player.level++;
    saveProfile();
    const resultsContainer = document.getElementById('shift-results');
    if (resultsContainer) {
        let resultHTML = '<table class="shift-stats-table">';
        resultHTML += `<tr><td>Довольные</td><td><b>${Store.game.happyCustomers}</b></td></tr>`;
        resultHTML += `<tr><td>Недовольные</td><td><b>${Store.game.badReviews}</b></td></tr>`;
        resultHTML += `<tr><td>Выручка</td><td><b>$${Math.floor(Store.game.shiftMoney)}</b></td></tr>`;
        if (penalty > 0) resultHTML += `<tr><td>Штрафы</td><td><span class="penalty-text"><b>-$${Math.floor(penalty)}</b></span></td></tr>`;
        resultHTML += `<tr><td>Аренда</td><td><span class="penalty-text"><b>-$${rentCost}</b></span></td></tr>`;
        const profit = finalEarnings - rentCost - penalty;
        resultHTML += `<tr class="shift-total-row"><td>Итого</td><td><span class="${profit>=0?'success-text':'penalty-text'}">$${Math.floor(profit)}</span></td></tr>`;
        if (bankMessage) resultHTML += `<tr><td colspan="2">${bankMessage}</td></tr>`;
        resultHTML += '</table>';
        resultsContainer.innerHTML = resultHTML;
    }
    document.getElementById('shop-title').innerText = "Результаты смены";
    setTimeout(() => { showShop(); switchShopTab('summary'); }, 500);
}

// --- УПРАВЛЕНИЕ И UI HELPERS ---

function updateRatingStars() {
    const stars = Math.round(Store.player.rating / 20);
    let starText = '';
    for(let i=1; i<=5; i++) starText += (i <= stars) ? '\u{2605}' : '\u{2606}';
    document.getElementById('rating-display').innerText = starText;
}

function renderIngredientButtons() {
    const container = document.getElementById('controls');
    container.innerHTML = '';
    Store.player.unlocked.forEach(key => {
        if (!Store.player.enabledIngredients.includes(key)) return;
        const item = INGREDIENTS_DATA[key];
        if (item.cat !== 'burgers') return;
        const assignedKey = Store.player.hotkeys && Store.player.hotkeys[key] ? Store.player.hotkeys[key].toUpperCase() : '';
        const leaseLeft = Store.player.leases[key];
        const leaseText = leaseLeft === Infinity ? '∞' : `${leaseLeft}дн.`;
        const isSuper = (key === Store.player.superhit);

        const btn = document.createElement('button');
        btn.className = 'ingredient-btn';
        if (isSuper) btn.style.border = '2px solid orange';
        
        btn.onclick = () => addLayer(key);
        btn.innerHTML = `<div class="key-hint">${assignedKey}</div><span style="font-size:1.8rem">${item.emoji}</span><span>${item.name}${isSuper ? ' 🔥' : ''}</span><div class="lease-tag">${leaseText}</div>`;
        container.appendChild(btn);
    });
}

function showRecords() {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('records-screen').style.display = 'flex';
    const saved = JSON.parse(localStorage.getItem('burger_players') || '{}');
    const sorted = Object.values(saved).sort((a, b) => b.level - a.level).slice(0, 5);
    const table = document.getElementById('records-table-body');
    table.innerHTML = `<tr><th>Повар</th><th>Уровень</th><th>Баланс</th></tr>`;
    if (sorted.length === 0) table.innerHTML += `<tr><td colspan="3">Список пуст</td></tr>`;
    else sorted.forEach(p => table.innerHTML += `<tr><td>${p.name}</td><td>${p.level}</td><td>$${Math.floor(p.money)}</td></tr>`);
}

function closeRecords() {
    document.getElementById('records-screen').style.display = 'none';
    document.getElementById('auth-screen').style.display = 'flex';
}

function startRebind(actionId) {
    Store.ui.isRebinding = true; 
    Store.ui.rebindActionId = actionId; 
    renderSettings();
}

// --- INPUT LISTENERS ---

window.addEventListener('keydown', (e) => {
    if (Store.ui.isRebinding) {
        e.preventDefault(); 
        const newKey = e.key.toLowerCase();
        if (Store.player.hotkeys && Store.ui.rebindActionId) {
            Store.player.hotkeys[Store.ui.rebindActionId] = newKey;
            saveProfile();
            renderSettings();
        }
        Store.ui.isRebinding = false;
        Store.ui.rebindActionId = null;
        return;
    }

    if (!Store.game.gameActive || !Store.player.hotkeys) return;
    const pressedKey = e.key.toLowerCase();
    const action = Object.keys(Store.player.hotkeys).find(key => Store.player.hotkeys[key] === pressedKey);
    
    if (!action) return;

    if (INGREDIENTS_DATA[action]) {
        const item = INGREDIENTS_DATA[action];
        if (Store.player.unlocked.includes(action) && Store.player.enabledIngredients.includes(action)) {
            if (item.cat === 'burgers') {
                addLayer(action);
            } else if (item.cat === 'drinks' && !Store.game.isFillingDrink) {
                Store.game.isFillingDrink = true;
                Store.game.activeDrink = action;
                Store.game.drinkQuality = 0;
                document.getElementById('drink-liquid').style.background = item.color;
            } else if (item.cat === 'side_dishes') {
                handleFriesInteraction(serveFriesToCustomer);
            }
        }
    } 
    else if (action === 'trash') handleTrashClick();
    else if (action === 'serve') serveCurrent();
    else if (action === 'reset') clearBurger();
});

window.addEventListener('keyup', (e) => {
    if (Store.ui.isRebinding) return;
    if (!Store.game.isFillingDrink || !Store.game.activeDrink || !Store.player.hotkeys) return;
    
    const key = e.key.toLowerCase();
    const expectedKey = Store.player.hotkeys[Store.game.activeDrink];

    if (key === expectedKey) {
        Store.game.isFillingDrink = false;
        evaluateDrink();
    }
});