function generateRecipe() {
    // Берем включенные ингредиенты типа 'burgers', исключая булки
    const availableMids = Store.player.enabledIngredients.filter(k => {
        const item = INGREDIENTS_DATA[k];
        return item && item.cat === 'burgers' && k !== 'bun_bottom' && k !== 'bun_top';
    });
    
    if (availableMids.length === 0) availableMids.push('meat');

    const len = 1 + Math.floor(Math.random() * Math.min(Store.player.level, 5));
    const r = ['bun_bottom'];

    // Взвешенный рандом на основе Relevance
    for (let i = 0; i < len; i++) {
        let totalWeight = 0;
        availableMids.forEach(mid => {
            const rel = Store.player.relevance[mid] || 100;
            totalWeight += rel;
        });

        let randomVal = Math.random() * totalWeight;
        let selectedMid = availableMids[0];
        
        for (const mid of availableMids) {
            const rel = Store.player.relevance[mid] || 100;
            if (randomVal < rel) {
                selectedMid = mid;
                break;
            }
            randomVal -= rel;
        }
        r.push(selectedMid);
    }
    r.push('bun_top');
    return r;
}

function spawnCustomer() {
    const id = Math.random().toString(36).substr(2, 5);
    const availableDrinks = Store.player.enabledIngredients.filter(id => INGREDIENTS_DATA[id].cat === 'drinks');
    const availableSides = Store.player.enabledIngredients.filter(id => INGREDIENTS_DATA[id].cat === 'side_dishes');

    const recipe = generateRecipe();
    let drinkType = null;
    let sideType = null;
    
    const roll = Math.random();
    if (roll > 0.4) {
        if (Math.random() > 0.5 && availableDrinks.length > 0) {
            drinkType = availableDrinks[Math.floor(Math.random() * availableDrinks.length)];
        } else if (availableSides.length > 0) {
            sideType = availableSides[Math.floor(Math.random() * availableSides.length)];
        }
    }
    
    const customer = { 
        id, emoji: CUSTOMERS_EMOJI[Math.floor(Math.random() * CUSTOMERS_EMOJI.length)], 
        recipe, drinkType, sideType,
        patience: 100, burgerServed: false, drinkServed: drinkType ? false : true, sideServed: sideType ? false : true
    };
    Store.game.customers.push(customer);
    
    const div = document.createElement('div');
    div.className = 'customer';
    div.id = `customer-${id}`;
    const burgerIcons = recipe.map(k => {
        const isSuper = (k === Store.player.superhit);
        return `<div style="${isSuper ? 'filter: drop-shadow(0 0 5px orange);' : ''}">${INGREDIENTS_DATA[k].emoji}</div>`;
    }).join('');
    
    let extraOrderHTML = '';
    if (drinkType) {
        const isSuper = (drinkType === Store.player.superhit);
        extraOrderHTML = `<div class="drink-order" id="drink-order-${id}" style="${isSuper ? 'border: 2px solid orange;' : ''}">${INGREDIENTS_DATA[drinkType].emoji}</div>`;
    }
    if (sideType) {
        const isSuper = (sideType === Store.player.superhit);
        extraOrderHTML = `<div class="side-order" id="side-order-${id}" style="${isSuper ? 'border: 2px solid orange;' : ''}">${INGREDIENTS_DATA[sideType].emoji}</div>`;
    }

    div.innerHTML = `
        <div class="patience-bar"><div id="patience-fill-${id}" class="patience-fill"></div></div>
        <div style="font-size:2rem">${customer.emoji}</div>
        <div class="order-container">
            <div class="order-cloud" id="burger-order-${id}">${burgerIcons}</div>
            ${extraOrderHTML}
        </div>
    `;
    document.getElementById('customers-zone').appendChild(div);
}

function serveCurrent() {
    if (Store.game.trashLevel > 0) {
        createFeedback("\u{1F92E} ГРЯЗНО! ПЛОХОЙ ОТЗЫВ!", false);
        Store.game.badReviews++;
        clearBurger();
        return;
    }
    let servedSomething = false;
    
    if (Store.game.currentBurger.length > 0) {
        const burgerCustomer = Store.game.customers.find(c => 
            !c.burgerServed && JSON.stringify(c.recipe) === JSON.stringify(Store.game.currentBurger)
        );
        if (burgerCustomer) {
            burgerCustomer.burgerServed = true;
            servedSomething = true;
            const burgerCloud = document.getElementById(`burger-order-${burgerCustomer.id}`);
            if (burgerCloud) {
                burgerCloud.classList.add('order-done');
                burgerCloud.innerHTML += '<div class="check-mark">\u{2713}</div>';
            }
            clearBurgerLayers();
            checkCompletedCustomers(burgerCustomer.id);
        }
    }

    if (Store.game.drinkQuality === 2 && Store.game.activeDrink) {
        const drinkCustomer = Store.game.customers.find(c => 
            !c.drinkServed && c.drinkType === Store.game.activeDrink
        );
        if (drinkCustomer) {
            drinkCustomer.drinkServed = true;
            servedSomething = true;
            const drinkIcon = document.getElementById(`drink-order-${drinkCustomer.id}`);
            if (drinkIcon) {
                drinkIcon.classList.add('order-done');
                drinkIcon.innerHTML += '<div class="check-mark">\u{2713}</div>';
            }
            clearDrinkStation();
            checkCompletedCustomers(drinkCustomer.id);
        }
    }

    if (!servedSomething && (Store.game.currentBurger.length > 0 || Store.game.drinkQuality > 0)) {
        createFeedback("\u{274C} Не тот заказ!", false);
    }
}

function serveFriesToCustomer() {
    const customer = Store.game.customers.find(c => c.sideType === 'fries' && !c.sideServed);
    if (customer) {
        customer.sideServed = true;
        const icon = document.getElementById(`side-order-${customer.id}`);
        if (icon) {
            icon.classList.add('order-done');
            icon.innerHTML += '<div class="check-mark">\u{2713}</div>';
        }
        checkCompletedCustomers(customer.id);
        return true;
    }
    return false;
}

function removeCustomer(id) {
    Store.game.customers = Store.game.customers.filter(c => c.id !== id);
    const el = document.getElementById(`customer-${id}`);
    if (el) el.remove();
}

function checkCompletedCustomers(customerId) {
    const c = Store.game.customers.find(cust => cust.id === customerId);
    if (!c) return;

    if (c.burgerServed && c.drinkServed && c.sideServed) {
        const diffMoney = getCurrentDifficulty();
        let totalProfit = 0;
        let itemsCount = 1;

        c.recipe.forEach(key => {
            let p = INGREDIENTS_DATA[key].profit;
            if (key === Store.player.superhit) p *= 1.2; 
            totalProfit += p;
        });
        
        if (c.drinkType) {
            let p = INGREDIENTS_DATA[c.drinkType].profit;
            if (c.drinkType === Store.player.superhit) p *= 1.2;
            totalProfit += p;
            itemsCount++;
        }
        if (c.sideType) {
            let p = INGREDIENTS_DATA[c.sideType].profit;
            if (c.sideType === Store.player.superhit) p *= 1.2;
            totalProfit += p;
            itemsCount++;
        }

        const tipSpeed = Math.floor(c.patience / 5);
        let reward = (totalProfit + tipSpeed) * diffMoney.moneyMult;
        
        // Оборудование: Ароматизатор (Чаевые)
        if (Store.player.activeEquipment.some(e => e.id === 'fragrance')) {
            if (Math.random() < 0.15) {
                const extraTip = Math.floor(10 + Math.random() * 20);
                reward += extraTip;
                createFeedback(`\u{1F338} Чаевые +$${extraTip}!`, true);
            }
        }

        if (itemsCount >= 2) {
            reward *= 1.5;
            createFeedback("🔥 COMBO! +50%", true);
        } else {
            createFeedback(`+$${Math.floor(reward)}`, true);
        }

        Store.game.shiftMoney += reward;
        Store.game.happyCustomers++;
        
        removeCustomer(c.id);
    }
}