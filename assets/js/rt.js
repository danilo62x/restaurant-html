/* ===== Restaurant store — cart + menu/orders, localStorage-backed =====
   Mirrors React useCartStore (key "rt-cart") and useRestaurantStore (key "rt-data").
   Exposes global RT. */
(function (global) {
  const CART_KEY = 'rt-cart';
  const DATA_KEY = 'rt-data';

  const COUPONS = {
    RESTA10: { code: 'RESTA10', percent: 0.1 },
    DELIVERY20: { code: 'DELIVERY20', percent: 0.2 },
  };
  const DELIVERY_FEE = 9.9;

  const listeners = new Set();
  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }
  function emit() {
    listeners.forEach((cb) => cb());
  }

  // ---- Unit price + line key (ports cart.ts) ----------------------------
  function computeUnitPrice(item, options, addOns) {
    let price = item.price;
    for (const group of item.options) {
      const chosen = options[group.id];
      const choice = group.choices.find((c) => c.id === chosen);
      if (choice) price += choice.priceDelta;
    }
    for (const id of addOns) {
      const add = item.addOns.find((a) => a.id === id);
      if (add) price += add.price;
    }
    return price;
  }

  function lineKey(itemId, options, addOns, note) {
    const opt = Object.entries(options).sort().map(([k, v]) => `${k}:${v}`).join(',');
    const add = [...addOns].sort().join(',');
    return [itemId, opt, add, (note || '').trim().toLowerCase()].join('|');
  }

  // ---- Cart state -------------------------------------------------------
  let cart = { items: [], orderType: 'delivery', coupon: null };
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      cart = { items: p.items || [], orderType: p.orderType || 'delivery', coupon: p.coupon || null };
    }
  } catch (_) {}

  function persistCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify({ items: cart.items, orderType: cart.orderType, coupon: cart.coupon }));
    } catch (_) {}
  }

  function getCart() {
    return cart;
  }

  function addConfigured(input) {
    const { item, options, addOns, note, qty } = input;
    const unitPrice = computeUnitPrice(item, options, addOns);
    const id = lineKey(item.id, options, addOns, note || '');
    const existing = cart.items.find((i) => i.id === id);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.items.push({
        id,
        itemId: item.id,
        slug: item.slug,
        nameKey: item.slug,
        image: item.image,
        basePrice: item.price,
        options,
        addOns,
        note: note || '',
        qty,
        unitPrice,
      });
    }
    persistCart();
    emit();
  }
  function removeCartItem(id) {
    cart.items = cart.items.filter((i) => i.id !== id);
    persistCart();
    emit();
  }
  function setQty(id, qty) {
    const i = cart.items.find((x) => x.id === id);
    if (i) i.qty = Math.max(1, qty);
    persistCart();
    emit();
  }
  function increment(id) {
    const i = cart.items.find((x) => x.id === id);
    if (i) setQty(id, i.qty + 1);
  }
  function decrement(id) {
    const i = cart.items.find((x) => x.id === id);
    if (i) setQty(id, i.qty - 1);
  }
  function clearCart() {
    cart.items = [];
    cart.coupon = null;
    persistCart();
    emit();
  }
  function setOrderType(type) {
    cart.orderType = type;
    persistCart();
    emit();
  }
  function applyCoupon(code) {
    const found = COUPONS[(code || '').trim().toUpperCase()];
    if (!found) return false;
    cart.coupon = found;
    persistCart();
    emit();
    return true;
  }
  function removeCoupon() {
    cart.coupon = null;
    persistCart();
    emit();
  }

  function cartCount() {
    return cart.items.reduce((s, i) => s + i.qty, 0);
  }
  function cartSubtotal() {
    return cart.items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  }
  function cartDiscount() {
    return cart.coupon ? cartSubtotal() * cart.coupon.percent : 0;
  }
  function cartDeliveryFee() {
    if (cart.orderType === 'pickup') return 0;
    return cart.items.length ? DELIVERY_FEE : 0;
  }
  function cartTotal() {
    return Math.max(0, cartSubtotal() - cartDiscount() + cartDeliveryFee());
  }

  // ---- Restaurant data (items + orders) ---------------------------------
  let data = { items: null, orders: null };
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p.items)) data.items = p.items;
      if (Array.isArray(p.orders)) data.orders = p.orders;
    }
  } catch (_) {}
  if (!data.items) data.items = Data.MENU_ITEMS.map((i) => ({ ...i }));
  if (!data.orders) data.orders = Data.ORDERS.map((o) => ({ ...o }));

  let itemSeq = 1000;
  let orderSeq = 4826;
  // bump orderSeq past any persisted codes
  data.orders.forEach((o) => {
    const n = parseInt(String(o.code).replace('RT-', ''), 10);
    if (!isNaN(n) && n > orderSeq) orderSeq = n;
  });

  function persistData() {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify({ items: data.items, orders: data.orders }));
    } catch (_) {}
  }

  function getData() {
    return data;
  }
  function getItems() {
    return data.items;
  }
  function getOrders() {
    return data.orders;
  }

  const img = (seed) => Data.photoUrl(seed, 0, 640, 480);

  function addItem(d) {
    const id = ++itemSeq;
    const item = {
      ...d,
      id,
      image: img(d.slug || `item${id}`),
      rating: 4.5,
      prepMinutes: 20,
      options: [],
      addOns: [],
      related: [],
    };
    data.items = [item, ...data.items];
    persistData();
    emit();
    return item;
  }
  function updateItem(id, patch) {
    data.items = data.items.map((i) => (i.id === id ? { ...i, ...patch } : i));
    persistData();
    emit();
  }
  function toggleAvailable(id) {
    data.items = data.items.map((i) => (i.id === id ? { ...i, available: !i.available } : i));
    persistData();
    emit();
  }
  function removeItem(id) {
    data.items = data.items.filter((i) => i.id !== id);
    persistData();
    emit();
  }

  function advanceOrderStatus(code) {
    data.orders = data.orders.map((o) => {
      if (o.code !== code) return o;
      const next = Data.nextStatus(o.status, o.type);
      return next ? { ...o, status: next } : o;
    });
    persistData();
    emit();
  }
  function placeOrder(input) {
    const code = `RT-${++orderSeq}`;
    const order = {
      code,
      type: input.type,
      status: 'received',
      customer: input.customer,
      phone: input.phone,
      address: input.address,
      lines: input.lines.map((l) => ({
        itemId: l.itemId,
        nameKey: l.nameKey,
        qty: l.qty,
        unitPrice: l.unitPrice,
        options: l.options,
        addOns: l.addOns,
        note: l.note,
      })),
      subtotal: input.subtotal,
      deliveryFee: input.deliveryFee,
      discount: input.discount,
      total: input.total,
      createdAt: new Date().toISOString(),
      etaMinutes: input.type === 'delivery' ? 45 : 25,
      paymentMethod: input.paymentMethod,
    };
    data.orders = [order, ...data.orders];
    persistData();
    emit();
    return order;
  }
  function getOrder(code) {
    return data.orders.find((o) => o.code === code);
  }
  function reset() {
    data.items = Data.MENU_ITEMS.map((i) => ({ ...i }));
    data.orders = Data.ORDERS.map((o) => ({ ...o }));
    persistData();
    emit();
  }

  global.RT = {
    COUPONS,
    DELIVERY_FEE,
    computeUnitPrice,
    subscribe,
    // cart
    getCart,
    addConfigured,
    removeCartItem,
    setQty,
    increment,
    decrement,
    clearCart,
    setOrderType,
    applyCoupon,
    removeCoupon,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartDeliveryFee,
    cartTotal,
    // data
    getData,
    getItems,
    getOrders,
    getOrder,
    addItem,
    updateItem,
    toggleAvailable,
    removeItem,
    advanceOrderStatus,
    placeOrder,
    reset,
  };
})(window);
