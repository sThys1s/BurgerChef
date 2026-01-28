const INGREDIENTS_DATA = {
    // БУРГЕРЫ
    'bun_bottom': { emoji: '\u{1F35E}', name: 'Булка', price: 0, minLevel: 1, key: 'b', cat: 'burgers', leaseDefault: Infinity, relevance: 100, profit: 5 },
    'meat':       { emoji: '\u{1F969}', name: 'Мясо', price: 0, minLevel: 1, key: 'm', cat: 'burgers', leaseDefault: Infinity, relevance: 100, profit: 10 },
    'onion':      { emoji: '\u{1F9C5}', name: 'Лук', price: 150, minLevel: 2, key: 'n', cat: 'burgers', leaseDefault: 3, relevance: 100, profit: 8 },
    'pickle':     { emoji: '\u{1F952}', name: 'Огурец', price: 300, minLevel: 4, key: 'p', cat: 'burgers', leaseDefault: 3, relevance: 100, profit: 12 },
    'cheese':     { emoji: '\u{1F9C0}', name: 'Сыр', price: 400, minLevel: 5, key: 's', cat: 'burgers', leaseDefault: 3, relevance: 100, profit: 15 },
    'lettuce':    { emoji: '\u{1F96C}', name: 'Салат', price: 450, minLevel: 5, key: 'l', cat: 'burgers', leaseDefault: 3, relevance: 100, profit: 17 },
    'tomato':     { emoji: '\u{1F345}', name: 'Томат', price: 500, minLevel: 8, key: 't', cat: 'burgers', leaseDefault: 3, relevance: 100, profit: 22 },
    'bacon':      { emoji: '\u{1F953}', name: 'Бекон', price: 800, minLevel: 9, key: 'a', cat: 'burgers', leaseDefault: 3, relevance: 100, profit: 30 },
    'bun_top':    { emoji: '\u{1F96F}', name: 'Крышка', price: 0, minLevel: 1, key: 'k', cat: 'burgers', leaseDefault: Infinity, relevance: 100, profit: 5 },
    
    // НАПИТКИ
    'water':      { emoji: '\u{1F4A7}', name: 'Вода', price: 200, minLevel: 1, key: 'w', cat: 'drinks', color: 'var(--color-water)', leaseDefault: Infinity, relevance: 100, profit: 10 },
    'coffee':     { emoji: '\u{2615}', name: 'Кофе', price: 600, minLevel: 3, key: 'c', cat: 'drinks', color: '#6F4E37', leaseDefault: 3, relevance: 100, profit: 25 },
    'kvas':       { emoji: '\u{1F37A}', name: 'Квас', price: 800, minLevel: 5, key: 'v', cat: 'drinks', color: 'var(--color-kvas)', leaseDefault: 3, relevance: 100, profit: 40 },
    'soda':       { emoji: '\u{1F964}', name: 'Содовая', price: 1200, minLevel: 8, key: 'o', cat: 'drinks', color: 'var(--color-soda)', leaseDefault: 3, relevance: 100, profit: 60 },

    // ГАРНИРЫ
    'fries':      { emoji: '\u{1F35F}', name: 'Картофель фри', price: 500, minLevel: 4, key: 'f', cat: 'side_dishes', leaseDefault: 3, relevance: 100, profit: 30 },
    'rings':      { emoji: '\u{1F9C5}', name: 'Луковые кольца', price: 700, minLevel: 6, key: 'r', cat: 'side_dishes', leaseDefault: 3, relevance: 100, profit: 40 },
    'nuggets':    { emoji: '\u{1F357}', name: 'Наггетсы', price: 1000, minLevel: 10, key: 'u', cat: 'side_dishes', leaseDefault: 3, relevance: 100, profit: 50 }
};

const EQUIPMENT_DATA = {
    'fragrance': { emoji: '\u{1F338}', name: 'Ароматизатор', price: 800, desc: 'Клиенты добрее и иногда оставляют чаевые', leaseDefault: 3 },
    'internet':  { emoji: '\u{1F4E1}', name: 'Интернет', price: 1500, desc: 'Клиенты теряют терпение медленнее', leaseDefault: 3 },
    'trash_chute': { emoji: '\u{1F5D1}', name: 'Мусоропровод', price: 1000, desc: 'Замедляет появление мусора в 2 раза', leaseDefault: 3 },
    'thermal':   { emoji: '\u{1F321}', name: 'Термокамера', price: 1200, desc: 'Бургеры не остывают (фикция)', leaseDefault: 3 },
    'dispenser': { emoji: '\u{1F95B}', name: 'Дозатор', price: 2000, desc: 'Напитки наливаются на 50% быстрее', leaseDefault: 3 }
};

const SERVICES_DATA = {
    'repair': { emoji: '\u{1F6E0}', name: 'Ремонт помещения', price: 10000, desc: 'Открывает слот оборудования (аренда +$500/смена)', type: 'upgrade' },
    'ad':     { emoji: '\u{1F4E3}', name: 'Реклама', price: 1500, desc: '+15% к рейтингу мгновенно', type: 'consumable' }
};

const CATEGORIES = {
    'burgers': 'Бургеры',
    'drinks': 'Напитки',
    'side_dishes': 'Гарниры'
};

const DIFFICULTY_SETTINGS = {
    light:  { name: 'Лайт',          patienceMult: 0.7, spawnMult: 1.3, maxCustomers: 3, moneyMult: 1.0 },
    pro:    { name: 'Профи',        patienceMult: 1.0, spawnMult: 1.0, maxCustomers: 4, moneyMult: 1.25 },
    hell:   { name: 'Адская кухня', patienceMult: 1.3, spawnMult: 0.7, maxCustomers: 5, moneyMult: 1.5 }
};

const CUSTOMERS_EMOJI = ['\u{1F468}\u{200D}\u{1F4BC}', '\u{1F469}\u{200D}\u{1F3A8}', '\u{1F468}\u{200D}\u{1F680}', '\u{1F467}', '\u{1F475}', '\u{1F471}\u{200D}\u{2642}\u{FE0F}', '\u{1F935}', '\u{1F477}'];