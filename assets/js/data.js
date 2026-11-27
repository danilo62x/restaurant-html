/* ===== Domain data + format helpers — ports React src/data/* and src/lib/format =====
   Categories, menu items (options/add-ons), orders, dashboard series, order flow,
   currency/time formatting. Exposed as global Data. */
(function (global) {
  // Curated Unsplash set — food/restaurant (IDs verificados). Determinístico por seed.
  const IMG = {
    food: ['1414235077428-338989a2e8c0', '1559339352-11d035aa65de', '1567620905732-2d1ec7ab7445', '1482049016688-2d3e1b311543', '1484980972926-edee96e0960d', '1546069901-ba9599a7e63c', '1473093226795-af9932fe5856', '1504754524776-8f4f37790ca0', '1513104890138-7c749659a591', '1529193591184-b1d58069ecdd', '1519984388953-d2406bc725e1', '1494390248081-4e521a5940db'],
    people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
  };
  function imgHash(s) { s = String(s); var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function imgCategory(seed) {
    var s = String(seed).toLowerCase();
    if (/agent|client|user|person|team|member|author|testi|review|avatar|profile|staff/.test(s)) return 'people';
    return 'food';
  }
  function unsplash(id, w, h) {
    return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
  }
  function photoUrl(slug, i, w, h) {
    w = w || 640; h = h || 480;
    var ids = IMG[imgCategory(slug)] || IMG.food;
    return unsplash(ids[imgHash(slug + '-' + (i || 0)) % ids.length], w, h);
  }
  const img = (seed) => photoUrl(seed, 0);

  // ---- Categories -------------------------------------------------------
  const CATEGORIES = [
    { id: 'entradas', slug: 'entradas', icon: 'utensils', order: 1 },
    { id: 'principais', slug: 'principais', icon: 'beef', order: 2 },
    { id: 'massas', slug: 'massas', icon: 'wheat', order: 3 },
    { id: 'pizzas', slug: 'pizzas', icon: 'pizza', order: 4 },
    { id: 'bebidas', slug: 'bebidas', icon: 'cup', order: 5 },
    { id: 'sobremesas', slug: 'sobremesas', icon: 'cake', order: 6 },
  ];
  function getCategory(id) {
    return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
  }

  // ---- Option / add-on presets -----------------------------------------
  const SIZE_3 = { id: 'size', required: true, choices: [{ id: 'p', priceDelta: 0 }, { id: 'm', priceDelta: 6 }, { id: 'g', priceDelta: 12 }] };
  const PIZZA_SIZE = { id: 'pizzaSize', required: true, choices: [{ id: 'broto', priceDelta: 0 }, { id: 'media', priceDelta: 10 }, { id: 'grande', priceDelta: 20 }] };
  const PASTA_POINT = { id: 'point', required: false, choices: [{ id: 'normal', priceDelta: 0 }, { id: 'aldente', priceDelta: 0 }] };
  const MEAT_POINT = { id: 'meatPoint', required: true, choices: [{ id: 'malpassado', priceDelta: 0 }, { id: 'aoponto', priceDelta: 0 }, { id: 'bempassado', priceDelta: 0 }] };
  const ICE = { id: 'ice', required: false, choices: [{ id: 'comgelo', priceDelta: 0 }, { id: 'semgelo', priceDelta: 0 }] };

  const ADD_BACON = { id: 'bacon', price: 6 };
  const ADD_CHEESE = { id: 'cheese', price: 5 };
  const ADD_EGG = { id: 'egg', price: 4 };
  const ADD_CATUPIRY = { id: 'catupiry', price: 7 };
  const ADD_BORDA = { id: 'borda', price: 9 };
  const ADD_FAROFA = { id: 'farofa', price: 4 };
  const ADD_SCOOP = { id: 'scoop', price: 6 };
  const ADD_CALDA = { id: 'calda', price: 3 };

  // ---- Menu items -------------------------------------------------------
  const MENU_ITEMS = [
    // Entradas
    { id: 1, slug: 'bruschetta-tomate', category: 'entradas', price: 28.9, image: img('bruschetta'), tags: ['veg'], available: true, rating: 4.7, prepMinutes: 12, options: [], addOns: [ADD_CHEESE], related: [3, 5] },
    { id: 2, slug: 'bolinho-bacalhau', category: 'entradas', price: 36.5, image: img('bacalhau'), tags: [], available: true, rating: 4.8, prepMinutes: 15, options: [], addOns: [], related: [4, 1] },
    { id: 3, slug: 'carpaccio-carne', category: 'entradas', price: 42.0, image: img('carpaccio'), tags: [], available: true, rating: 4.6, prepMinutes: 10, options: [], addOns: [ADD_CHEESE], related: [1, 2] },
    { id: 4, slug: 'tabua-frios', category: 'entradas', price: 58.0, image: img('frios'), tags: [], available: true, rating: 4.9, prepMinutes: 8, options: [], addOns: [], related: [3, 5] },
    { id: 5, slug: 'dadinho-tapioca', category: 'entradas', price: 32.0, image: img('tapioca'), tags: ['veg', 'novo'], available: true, rating: 4.5, prepMinutes: 14, options: [], addOns: [ADD_CATUPIRY], related: [1, 2] },
    // Principais
    { id: 6, slug: 'file-mignon-grelhado', category: 'principais', price: 78.9, image: img('mignon'), tags: [], available: true, rating: 4.9, prepMinutes: 28, options: [MEAT_POINT], addOns: [ADD_BACON, ADD_FAROFA], related: [7, 8] },
    { id: 7, slug: 'salmao-grelhado', category: 'principais', price: 72.0, image: img('salmao'), tags: [], available: true, rating: 4.8, prepMinutes: 24, options: [], addOns: [], related: [6, 8] },
    { id: 8, slug: 'frango-parmegiana', category: 'principais', price: 56.5, image: img('parmegiana'), tags: [], available: true, rating: 4.7, prepMinutes: 26, options: [], addOns: [ADD_CHEESE, ADD_EGG], related: [6, 9] },
    { id: 9, slug: 'picanha-fatiada', category: 'principais', price: 89.0, image: img('picanha'), tags: ['picante'], available: true, rating: 5.0, prepMinutes: 30, options: [MEAT_POINT], addOns: [ADD_BACON, ADD_FAROFA], related: [6, 7] },
    { id: 10, slug: 'risoto-cogumelos', category: 'principais', price: 54.0, image: img('risoto'), tags: ['veg'], available: false, rating: 4.6, prepMinutes: 22, options: [], addOns: [ADD_CHEESE], related: [11, 12] },
    // Massas
    { id: 11, slug: 'spaghetti-carbonara', category: 'massas', price: 48.0, image: img('carbonara'), tags: [], available: true, rating: 4.8, prepMinutes: 18, options: [PASTA_POINT], addOns: [ADD_BACON, ADD_CHEESE], related: [12, 13] },
    { id: 12, slug: 'lasanha-bolonhesa', category: 'massas', price: 52.0, image: img('lasanha'), tags: [], available: true, rating: 4.7, prepMinutes: 20, options: [], addOns: [ADD_CHEESE], related: [11, 14] },
    { id: 13, slug: 'fettuccine-alfredo', category: 'massas', price: 46.0, image: img('alfredo'), tags: ['veg'], available: true, rating: 4.5, prepMinutes: 17, options: [PASTA_POINT], addOns: [ADD_CHEESE], related: [11, 12] },
    { id: 14, slug: 'nhoque-quatro-queijos', category: 'massas', price: 50.0, image: img('nhoque'), tags: ['veg', 'novo'], available: true, rating: 4.6, prepMinutes: 19, options: [], addOns: [ADD_CATUPIRY], related: [12, 13] },
    // Pizzas
    { id: 15, slug: 'pizza-margherita', category: 'pizzas', price: 49.0, image: img('margherita'), tags: ['veg'], available: true, rating: 4.8, prepMinutes: 25, options: [PIZZA_SIZE], addOns: [ADD_CATUPIRY, ADD_BORDA], related: [16, 17] },
    { id: 16, slug: 'pizza-calabresa', category: 'pizzas', price: 52.0, image: img('calabresa'), tags: ['picante'], available: true, rating: 4.7, prepMinutes: 25, options: [PIZZA_SIZE], addOns: [ADD_CATUPIRY, ADD_BORDA], related: [15, 18] },
    { id: 17, slug: 'pizza-quatro-queijos', category: 'pizzas', price: 56.0, image: img('quatroqueijos'), tags: ['veg'], available: true, rating: 4.9, prepMinutes: 26, options: [PIZZA_SIZE], addOns: [ADD_BORDA], related: [15, 16] },
    { id: 18, slug: 'pizza-portuguesa', category: 'pizzas', price: 54.0, image: img('portuguesa'), tags: [], available: true, rating: 4.6, prepMinutes: 26, options: [PIZZA_SIZE], addOns: [ADD_CATUPIRY, ADD_BORDA], related: [16, 17] },
    // Bebidas
    { id: 19, slug: 'suco-laranja', category: 'bebidas', price: 14.0, image: img('suco'), tags: ['veg'], available: true, rating: 4.7, prepMinutes: 5, options: [SIZE_3, ICE], addOns: [], related: [20, 21] },
    { id: 20, slug: 'refrigerante-lata', category: 'bebidas', price: 8.0, image: img('refri'), tags: [], available: true, rating: 4.4, prepMinutes: 2, options: [], addOns: [], related: [19, 22] },
    { id: 21, slug: 'agua-mineral', category: 'bebidas', price: 6.0, image: img('agua'), tags: [], available: true, rating: 4.5, prepMinutes: 1, options: [ICE], addOns: [], related: [19, 20] },
    { id: 22, slug: 'caipirinha', category: 'bebidas', price: 24.0, image: img('caipirinha'), tags: ['novo'], available: true, rating: 4.9, prepMinutes: 6, options: [ICE], addOns: [], related: [19, 20] },
    // Sobremesas
    { id: 23, slug: 'petit-gateau', category: 'sobremesas', price: 32.0, image: img('gateau'), tags: ['veg'], available: true, rating: 5.0, prepMinutes: 14, options: [], addOns: [ADD_SCOOP, ADD_CALDA], related: [24, 5] },
    { id: 24, slug: 'cheesecake-frutas', category: 'sobremesas', price: 28.0, image: img('cheesecake'), tags: ['veg'], available: true, rating: 4.8, prepMinutes: 8, options: [], addOns: [ADD_CALDA], related: [23, 5] },
  ];

  function getItem(slug) {
    return MENU_ITEMS.find((i) => i.slug === slug);
  }
  function getItemById(id) {
    return MENU_ITEMS.find((i) => i.id === id);
  }

  // ---- Orders -----------------------------------------------------------
  const ORDER_FLOW = ['received', 'preparing', 'ready', 'on_the_way', 'delivered'];

  const STATUS_META = {
    received: { icon: 'inbox', color: '#0ba5ec' },
    preparing: { icon: 'flame', color: '#f79009' },
    ready: { icon: 'check-circle', color: '#12b76a' },
    on_the_way: { icon: 'bike', color: '#465fff' },
    delivered: { icon: 'check', color: '#475467' },
  };

  // Next status in the flow, or null if delivered. Pickup skips on_the_way.
  function nextStatus(status, type) {
    const flow = type === 'pickup' ? ORDER_FLOW.filter((s) => s !== 'on_the_way') : ORDER_FLOW;
    const i = flow.indexOf(status);
    if (i < 0 || i >= flow.length - 1) return null;
    return flow[i + 1];
  }

  const minsAgo = (m) => new Date(Date.now() - m * 60000).toISOString();

  const ORDERS = [
    {
      code: 'RT-4821', type: 'delivery', status: 'preparing', customer: 'Marina Souza', phone: '(11) 98888-1010',
      address: 'Rua das Acácias, 245 — Pinheiros, SP',
      lines: [
        { itemId: 15, nameKey: 'pizza-margherita', qty: 1, unitPrice: 59, options: { pizzaSize: 'media' }, addOns: ['borda'], note: '' },
        { itemId: 19, nameKey: 'suco-laranja', qty: 2, unitPrice: 14, options: { size: 'p' }, addOns: [], note: 'sem açúcar' },
      ],
      subtotal: 87, deliveryFee: 9.9, discount: 0, total: 96.9, createdAt: minsAgo(8), etaMinutes: 35, paymentMethod: 'pix',
    },
    {
      code: 'RT-4822', type: 'pickup', status: 'received', customer: 'Carlos Lima', phone: '(11) 97777-2020',
      lines: [
        { itemId: 6, nameKey: 'file-mignon-grelhado', qty: 1, unitPrice: 84.9, options: { meatPoint: 'aoponto' }, addOns: ['bacon'], note: '' },
        { itemId: 22, nameKey: 'caipirinha', qty: 1, unitPrice: 24, options: { ice: 'comgelo' }, addOns: [], note: '' },
      ],
      subtotal: 108.9, deliveryFee: 0, discount: 0, total: 108.9, createdAt: minsAgo(3), etaMinutes: 30, paymentMethod: 'card',
    },
    {
      code: 'RT-4823', type: 'delivery', status: 'ready', customer: 'Ana Pereira', phone: '(11) 96666-3030',
      address: 'Av. Brasil, 1200 — Jardins, SP',
      lines: [
        { itemId: 11, nameKey: 'spaghetti-carbonara', qty: 2, unitPrice: 48, options: { point: 'aldente' }, addOns: ['cheese'], note: '' },
      ],
      subtotal: 106, deliveryFee: 9.9, discount: 10.6, total: 105.3, createdAt: minsAgo(18), etaMinutes: 40, paymentMethod: 'pix',
    },
    {
      code: 'RT-4824', type: 'delivery', status: 'on_the_way', customer: 'Roberto Dias', phone: '(11) 95555-4040',
      address: 'Rua Augusta, 980 — Consolação, SP',
      lines: [
        { itemId: 16, nameKey: 'pizza-calabresa', qty: 1, unitPrice: 62, options: { pizzaSize: 'media' }, addOns: ['catupiry'], note: 'bem assada' },
        { itemId: 20, nameKey: 'refrigerante-lata', qty: 2, unitPrice: 8, options: {}, addOns: [], note: '' },
      ],
      subtotal: 78, deliveryFee: 9.9, discount: 0, total: 87.9, createdAt: minsAgo(26), etaMinutes: 45, paymentMethod: 'cash',
    },
    {
      code: 'RT-4825', type: 'pickup', status: 'delivered', customer: 'Juliana Castro', phone: '(11) 94444-5050',
      lines: [
        { itemId: 23, nameKey: 'petit-gateau', qty: 2, unitPrice: 38, options: {}, addOns: ['scoop'], note: '' },
      ],
      subtotal: 76, deliveryFee: 0, discount: 0, total: 76, createdAt: minsAgo(55), etaMinutes: 20, paymentMethod: 'pix',
    },
    {
      code: 'RT-4826', type: 'delivery', status: 'received', customer: 'Felipe Nunes', phone: '(11) 93333-6060',
      address: 'Rua Cardeal, 77 — Vila Mariana, SP',
      lines: [
        { itemId: 9, nameKey: 'picanha-fatiada', qty: 1, unitPrice: 89, options: { meatPoint: 'malpassado' }, addOns: ['farofa'], note: '' },
        { itemId: 17, nameKey: 'pizza-quatro-queijos', qty: 1, unitPrice: 76, options: { pizzaSize: 'grande' }, addOns: [], note: '' },
      ],
      subtotal: 165, deliveryFee: 9.9, discount: 0, total: 174.9, createdAt: minsAgo(1), etaMinutes: 50, paymentMethod: 'card',
    },
  ];

  // ---- Dashboard series -------------------------------------------------
  const SALES_SERIES = {
    categories: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
    revenue: [2840, 3120, 2980, 3450, 5210, 6890, 5640],
    orders: [42, 48, 45, 53, 78, 102, 88],
  };

  const TOP_ITEMS = [
    { itemId: 15, nameKey: 'pizza-margherita', sold: 186, revenue: 10974 },
    { itemId: 9, nameKey: 'picanha-fatiada', sold: 142, revenue: 12638 },
    { itemId: 11, nameKey: 'spaghetti-carbonara', sold: 128, revenue: 6144 },
    { itemId: 6, nameKey: 'file-mignon-grelhado', sold: 119, revenue: 9389 },
    { itemId: 16, nameKey: 'pizza-calabresa', sold: 104, revenue: 5408 },
  ];

  // ---- Format helpers (port of src/lib/format) --------------------------
  const LOCALE_MAP = {
    'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
    en: { locale: 'en-US', currency: 'USD' },
    es: { locale: 'es-ES', currency: 'EUR' },
  };

  function formatPrice(value, lang) {
    const cfg = LOCALE_MAP[lang] || LOCALE_MAP['pt-BR'];
    return new Intl.NumberFormat(cfg.locale, { style: 'currency', currency: cfg.currency }).format(value || 0);
  }
  function formatPriceShort(value, lang) {
    const cfg = LOCALE_MAP[lang] || LOCALE_MAP['pt-BR'];
    return new Intl.NumberFormat(cfg.locale, { style: 'currency', currency: cfg.currency, maximumFractionDigits: 0 }).format(value || 0);
  }
  function formatCompact(value, lang) {
    const cfg = LOCALE_MAP[lang] || LOCALE_MAP['pt-BR'];
    return new Intl.NumberFormat(cfg.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value || 0);
  }
  function formatTime(iso, lang) {
    const cfg = LOCALE_MAP[lang] || LOCALE_MAP['pt-BR'];
    return new Intl.DateTimeFormat(cfg.locale, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  }
  function fromNow(iso, lang) {
    const cfg = LOCALE_MAP[lang] || LOCALE_MAP['pt-BR'];
    const rtf = new Intl.RelativeTimeFormat(cfg.locale, { numeric: 'auto' });
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.round(diff / 60000);
    if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute');
    const hours = Math.round(mins / 60);
    if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
    return rtf.format(-Math.round(hours / 24), 'day');
  }

  global.Data = {
    CATEGORIES,
    getCategory,
    MENU_ITEMS,
    getItem,
    getItemById,
    ORDER_FLOW,
    STATUS_META,
    nextStatus,
    ORDERS,
    SALES_SERIES,
    TOP_ITEMS,
    formatPrice,
    formatPriceShort,
    formatCompact,
    formatTime,
    fromNow,
    photoUrl,
  };
})(window);
