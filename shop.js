function showShop() {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'none';
    document.getElementById('records-screen').style.display = 'none';
    document.getElementById('shop-screen').style.display = 'flex';
    document.getElementById('shop-money').innerText = Math.floor(Store.player.money);
    Store.ui.isRebinding = false; 
    Store.ui.rebindActionId = null;
    switchShopTab('store');
}

function switchShopTab(tabKey) {
    const tabs = document.querySelectorAll('.shop-tab');
    const contents = document.querySelectorAll('.shop-tab-content');
    tabs.forEach(tab => {
        const key = tab.getAttribute('data-tab');
        if (key === tabKey) tab.classList.add('shop-tab-active');
        else tab.classList.remove('shop-tab-active');
    });
    contents.forEach(block => {
        if (block.id === `tab-${tabKey}`) block.classList.add('shop-tab-content-active');
        else block.classList.remove('shop-tab-content-active');
    });
    if (tabKey === 'reputation') updateReputationTab();
    else if (tabKey === 'settings') renderSettings();
    else if (tabKey === 'restaurant') renderRestaurant();
    else if (tabKey === 'store') renderShop();
}

function switchShopSubTab(subKey) {
    Store.ui.currentShopSubTab = subKey;
    const buttons = document.querySelectorAll('.shop-sub-tab');
    buttons.forEach(btn => {
        if (btn.getAttribute('data-sub') === subKey) btn.classList.add('active');
        else btn.classList.remove('active');
    });
    const sidebar = document.getElementById('shop-sidebar-container');
    if (subKey === 'menu') {
        sidebar.style.display = 'block';
        Store.ui.currentShopCategory = 'burgers'; 
    } else {
        sidebar.style.display = 'none';
    }
    renderShopGrid();
}

function renderShop() {
    if (Store.ui.currentShopSubTab === 'menu') {
        const sidebar = document.getElementById('shop-category-list');
        sidebar.innerHTML = '';
        Object.keys(CATEGORIES).forEach(catId => {
            const catDiv = document.createElement('div');
            catDiv.className = 'shop-category-item' + (catId === Store.ui.currentShopCategory ? ' shop-category-item-active' : '');
            catDiv.setAttribute('data-cat', catId);
            catDiv.onclick = () => {
                Store.ui.currentShopCategory = catId;
                renderShop();
            };
            catDiv.innerText = CATEGORIES[catId];
            sidebar.appendChild(catDiv);
        });
    }
    renderShopGrid();
}

function renderShopGrid() {
    const grid = document.getElementById('shop-items-grid');
    grid.innerHTML = '';
    if (Store.ui.currentShopSubTab === 'menu') {
        Object.keys(INGREDIENTS_DATA).forEach(key => {
            const item = INGREDIENTS_DATA[key];
            if (item.cat !== Store.ui.currentShopCategory || item.price === 0) return;
            const isBought = Store.player.unlocked.includes(key);
            const isLevelLocked = Store.player.level < item.minLevel;
            let btnText = '$' + item.price;
            let btnDisabled = false;
            let leaseInfo = '';
            if (isBought) {
                btnText = 'Продлить $' + item.price;
                leaseInfo = `Аренда: ${Store.player.leases[key]} смен`;
            }
            if (isLevelLocked) {
                btnDisabled = true;
                btnText = `Ур. ${item.minLevel}`;
            }
            
            let nameDisplay = item.name;
            if (key === Store.player.superhit) nameDisplay += " 🔥";
            
            const card = createShopCard(item.emoji, nameDisplay, item.profit, leaseInfo, isLevelLocked, false, btnText, btnDisabled, () => buyItem(key, 'ingredient'));
            grid.appendChild(card);
        });
    } else if (Store.ui.currentShopSubTab === 'equipment') {
        Object.keys(EQUIPMENT_DATA).forEach(key => {
            const item = EQUIPMENT_DATA[key];
            const activeItem = Store.player.activeEquipment.find(e => e.id === key);
            const isBought = !!activeItem;
            let btnText = '$' + item.price;
            let btnDisabled = false;
            let leaseInfo = item.desc;
            const maxSlots = Store.player.hasRepair ? 2 : 1;
            const usedSlots = Store.player.activeEquipment.length;
            if (isBought) {
                btnText = 'Продлить';
                leaseInfo = `Активно: ${activeItem.lease} смен`;
            } else if (usedSlots >= maxSlots) {
                btnDisabled = true;
                btnText = 'Нет слотов';
            }
            const card = createShopCard(item.emoji, item.name, null, leaseInfo, false, false, btnText, btnDisabled, () => buyItem(key, 'equipment'));
            grid.appendChild(card);
        });
    } else if (Store.ui.currentShopSubTab === 'services') {
        Object.keys(SERVICES_DATA).forEach(key => {
            const item = SERVICES_DATA[key];
            let btnText = '$' + item.price;
            let btnDisabled = false;
            let info = item.desc;
            if (key === 'repair' && Store.player.hasRepair) {
                btnText = 'Куплено';
                btnDisabled = true;
            }
            const card = createShopCard(item.emoji, item.name, null, info, false, true, btnText, btnDisabled, () => buyItem(key, 'service'));
            grid.appendChild(card);
        });
    }
}

function createShopCard(emoji, name, profit, infoText, isLocked, isService, btnText, btnDisabled, onClick) {
    const card = document.createElement('div');
    card.className = 'shop-item-card' + (isLocked ? ' shop-item-card-locked' : '');
    let priceDisplay = '';
    if (!isService && !isLocked && profit) priceDisplay = 'Прибыль: $' + profit;
    card.innerHTML = `<div><div class="shop-item-emoji">${emoji}</div><div class="shop-item-name">${name}</div><div class="shop-item-desc">${infoText}</div>${priceDisplay ? `<div class="shop-item-price">${priceDisplay}</div>` : ''}</div><button class="btn-main ${btnDisabled ? 'btn-locked' : ''}" style="margin-top:auto;" ${btnDisabled ? 'disabled' : ''}>${btnText}</button>`;
    card.querySelector('button').onclick = onClick;
    return card;
}

function buyItem(key, type) {
    let item;
    if (type === 'ingredient') item = INGREDIENTS_DATA[key];
    if (type === 'equipment') item = EQUIPMENT_DATA[key];
    if (type === 'service') item = SERVICES_DATA[key];
    if (Store.player.money >= item.price) {
        Store.player.money -= item.price;
        if (type === 'ingredient') {
            if (!Store.player.unlocked.includes(key)) {
                Store.player.unlocked.push(key);
                Store.player.enabledIngredients.push(key);
                Store.player.relevance[key] = 100;
            }
            const currentLease = Store.player.leases[key] || 0;
            if (item.leaseDefault !== Infinity) {
                Store.player.leases[key] = (currentLease === Infinity) ? Infinity : (currentLease > 0 ? currentLease + item.leaseDefault : item.leaseDefault);
            } else {
                Store.player.leases[key] = Infinity;
            }
        } else if (type === 'equipment') {
            const existing = Store.player.activeEquipment.find(e => e.id === key);
            if (existing) {
                existing.lease += item.leaseDefault;
            } else {
                Store.player.activeEquipment.push({ id: key, lease: item.leaseDefault });
            }
        } else if (type === 'service') {
            if (key === 'repair') {
                Store.player.hasRepair = true;
                Store.player.baseRent += 500;
                createFeedback("Слот открыт!", true);
            } else if (key === 'ad') {
                Store.player.rating = Math.min(100, Store.player.rating + 15);
                createFeedback("Рейтинг +15%", true);
            }
        }
        saveProfile();
        renderShop();
        document.getElementById('shop-money').innerText = Math.floor(Store.player.money);
    } else {
        createFeedback("Не хватает денег!", false);
    }
}

function renderRestaurant() {
    const slotsContainer = document.getElementById('active-equip-slots');
    slotsContainer.innerHTML = '';
    const maxSlots = Store.player.hasRepair ? 2 : 1;
    for (let i = 0; i < maxSlots; i++) {
        const equip = Store.player.activeEquipment[i];
        const div = document.createElement('div');
        if (equip) {
            const data = EQUIPMENT_DATA[equip.id];
            div.className = 'equip-slot active';
            div.innerHTML = `<div class="equip-slot-emoji">${data.emoji}</div><div class="equip-slot-info"><span>${data.name}</span><div class="equip-lease-badge">${equip.lease} смен</div></div>`;
        } else {
            div.className = 'equip-slot';
            div.innerHTML = 'СВОБОДНО';
        }
        slotsContainer.appendChild(div);
    }
    if (!Store.player.hasRepair) {
        const lockedDiv = document.createElement('div');
        lockedDiv.className = 'equip-slot locked';
        lockedDiv.innerHTML = '&#x1F512; Нужен ремонт';
        slotsContainer.appendChild(lockedDiv);
    }
    const menuContainer = document.getElementById('menu-toggles-list');
    menuContainer.innerHTML = '';
    Object.keys(INGREDIENTS_DATA).forEach(key => {
        const item = INGREDIENTS_DATA[key];
        if (!Store.player.unlocked.includes(key)) return;
        const isEssential = (key === 'bun_bottom' || key === 'bun_top' || key === 'meat' || key === 'water');
        
        // Визуализация трендов
        let trendIcon = '';
        const rel = Store.player.relevance[key] || 100;
        if (key === Store.player.superhit) trendIcon = ' 🔥';
        else if (rel > 110) trendIcon = ' ✨';
        else if (rel < 90) trendIcon = ' 📉';

        const div = document.createElement('div');
        div.className = 'menu-toggle-item' + (isEssential ? ' disabled' : '');
        const isChecked = Store.player.enabledIngredients.includes(key);
        // onclick напрямую вызывает toggleIngredient который мы экспортим в window в main.js
        div.innerHTML = `<div class="toggle-label"><span style="font-size:1.5rem">${item.emoji}</span><span>${item.name}${trendIcon}</span></div>${isEssential ? '<span style="font-size:0.8rem; color:#999">База</span>' : `<label class="switch"><input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleIngredient('${key}')"><span class="slider"></span></label>`}`;
        menuContainer.appendChild(div);
    });
}

function toggleIngredient(key) {
    if (Store.player.enabledIngredients.includes(key)) {
        Store.player.enabledIngredients = Store.player.enabledIngredients.filter(k => k !== key);
    } else {
        Store.player.enabledIngredients.push(key);
    }
    saveProfile();
}

function updateReputationTab() {
    const repContainer = document.getElementById('reputation-content');
    if (!repContainer) return;
    const stars = Math.round(Store.player.rating / 20);
    let starText = ''; for(let i=1; i<=5; i++) starText += (i <= stars) ? '\u{2605}' : '\u{2606}';
    const customersNeeded = Store.player.level * 6;
    const currentHappyCustomers = Store.game.happyCustomers || 0;
    const progressToNextLevel = Math.min(100, (currentHappyCustomers / customersNeeded) * 100);
    let html = `<div class="reputation-stars-large">${starText}</div>`;
    html += `<div class="reputation-progress-section"><div class="reputation-progress-label"><span>Репутация</span><span>${Store.player.rating}%</span></div><div class="reputation-progress-bar"><div class="reputation-progress-fill" style="width: ${Store.player.rating}%">${Store.player.rating}%</div></div></div>`;
    html += `<div class="level-section"><div class="level-current">Уровень ${Store.player.level}</div><div class="reputation-progress-label"><span>Прогресс</span><span>${currentHappyCustomers} / ${customersNeeded}</span></div><div class="reputation-progress-bar"><div class="reputation-progress-fill" style="width: ${progressToNextLevel}%">${Math.round(progressToNextLevel)}%</div></div></div>`;
    repContainer.innerHTML = html;
}

function renderSettings() {
    const container = document.getElementById('settings-list');
    if (!container) return;
    container.innerHTML = '';
    const commands = [ { id: 'serve', name: 'Подать заказ', emoji: '✅' }, { id: 'reset', name: 'Сброс сборки', emoji: '🔙' }, { id: 'trash', name: 'Выбросить мусор', emoji: '🗑️' }, { id: 'fries', name: 'Фритюр', emoji: '🍟' } ];
    commands.forEach(cmd => createSettingRow(container, cmd.id, cmd.name, cmd.emoji));
    Object.keys(INGREDIENTS_DATA).forEach(key => {
        const item = INGREDIENTS_DATA[key];
        if (key !== 'ad') createSettingRow(container, key, item.name, item.emoji);
    });
}

function createSettingRow(container, id, name, emoji) {
    const row = document.createElement('div');
    row.className = 'settings-row';
    let currentKeyDisplay = '???';
    if (Store.player.hotkeys && Store.player.hotkeys[id]) {
        currentKeyDisplay = Store.player.hotkeys[id].toUpperCase();
        if (currentKeyDisplay === ' ') currentKeyDisplay = 'SPACE';
    }
    const isActive = (Store.ui.isRebinding && Store.ui.rebindActionId === id);
    if (isActive) currentKeyDisplay = '...';
    // onclick напрямую вызывает startRebind который мы экспортим в window в main.js
    row.innerHTML = `<div class="settings-label"><span style="font-size:1.5rem;">${emoji}</span><span>${name}</span></div><button class="key-bind-btn ${isActive ? 'key-bind-active' : ''}" onclick="startRebind('${id}')">${currentKeyDisplay}</button>`;
    container.appendChild(row);
}