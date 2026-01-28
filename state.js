// Хранилище состояния. Доступно везде как глобальная переменная Store.
const Store = {
    player: { 
        name: '', 
        money: 0, 
        level: 1, 
        rating: 60,
        unlocked: ['bun_bottom', 'meat', 'bun_top', 'water'],
        enabledIngredients: ['bun_bottom', 'meat', 'bun_top', 'water'],
        leases: { 'bun_bottom': Infinity, 'meat': Infinity, 'bun_top': Infinity, 'water': Infinity },
        activeEquipment: [], 
        hasRepair: false, 
        difficulty: 'light',
        hotkeys: null,
        loanActive: false,
        loanShiftsLeft: 0,
        baseRent: 500,
        relevance: {}, 
        superhit: null 
    },
    
    // Текущее состояние игровой сессии
    game: {
        gameActive: false,
        lastTime: 0,
        gameSpeed: 1, // Множитель скорости игры
        currentHour: 8,
        currentMinutes: 0,
        timeAccumulator: 0,
        customerSpawnAccumulator: 0,
        trashSpawnAccumulator: 0,
        shiftMoney: 0,
        happyCustomers: 0,
        badReviews: 0,
        customers: [],
        currentBurger: [],
        drinkLevel: 0,
        activeDrink: null,
        isFillingDrink: false,
        drinkQuality: 0,
        trashLevel: 0,
        friesStatus: 'idle', // idle, cooking, ready, burnt
        friesTimer: 0
    },

    // Настройки интерфейса
    ui: {
        currentShopCategory: 'burgers',
        currentShopSubTab: 'menu',
        currentDifficulty: 'light',
        isRebinding: false,
        rebindActionId: null
    }
};

function resetGameState() {
    Store.game.gameActive = true;
    Store.game.gameSpeed = 1; // Сброс скорости при начале новой игры
    Store.game.currentHour = 8;
    Store.game.currentMinutes = 0;
    Store.game.timeAccumulator = 0;
    Store.game.lastTime = 0;
    Store.game.shiftMoney = 0;
    Store.game.happyCustomers = 0;
    Store.game.badReviews = 0;
    Store.game.customers = [];
    Store.game.currentBurger = [];
    Store.game.drinkLevel = 0;
    Store.game.drinkQuality = 0;
    Store.game.activeDrink = null;
    Store.game.trashLevel = 0;
    Store.game.trashSpawnAccumulator = 0;
    Store.game.friesStatus = 'idle';
    Store.game.friesTimer = 0;
}