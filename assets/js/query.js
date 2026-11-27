/* ===== Query helpers — table search/sort/paginate + menu filters & order metrics =====
   Ports React src/data/query.ts. Backs DataTable and dashboard/KDS metrics. */
(function (global) {
  // ---- Generic table helpers (search / sort / paginate) ----
  function getValue(row, key) {
    return key.split('.').reduce((o, k) => (o == null ? o : o[k]), row);
  }
  function searchRows(list, query, keys) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter((row) =>
      keys.some((k) => {
        const v = getValue(row, k);
        return v != null && String(v).toLowerCase().includes(q);
      })
    );
  }
  function sortRows(list, key, dir) {
    if (!key) return list;
    const out = [...list];
    out.sort((a, b) => {
      const av = getValue(a, key);
      const bv = getValue(b, key);
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return dir === 'desc' ? bv - av : av - bv;
      const cmp = String(av).localeCompare(String(bv));
      return dir === 'desc' ? -cmp : cmp;
    });
    return out;
  }
  function paginate(list, page, perPage) {
    const start = (page - 1) * perPage;
    return list.slice(start, start + perPage);
  }
  function pageCount(total, perPage) {
    return Math.max(1, Math.ceil(total / perPage));
  }

  // ---- Menu filters -----------------------------------------------------
  const TAGS = ['veg', 'picante', 'novo'];

  function filterMenu(items, f, names) {
    f = f || {};
    names = names || {};
    let out = items;
    if (f.category && f.category !== 'all') out = out.filter((i) => i.category === f.category);
    if (f.veg) out = out.filter((i) => i.tags.includes('veg'));
    if (f.maxPrice != null) out = out.filter((i) => i.price <= f.maxPrice);
    if (f.query) {
      const q = f.query.trim().toLowerCase();
      out = out.filter((i) => i.slug.toLowerCase().includes(q) || (names[i.slug] || '').toLowerCase().includes(q));
    }
    return out;
  }

  function relatedItems(item, all, limit) {
    limit = limit || 3;
    const byId = item.related.map((id) => all.find((i) => i.id === id) || Data.getItemById(id)).filter(Boolean);
    if (byId.length >= limit) return byId.slice(0, limit);
    const sameCat = all.filter((i) => i.category === item.category && i.id !== item.id && !item.related.includes(i.id));
    return [...byId, ...sameCat].slice(0, limit);
  }

  function popularItems(items, limit) {
    limit = limit || 6;
    return [...items].filter((i) => i.available).sort((a, b) => b.rating - a.rating).slice(0, limit);
  }

  // ---- Order metrics ----------------------------------------------------
  function computeMetrics(orders) {
    const today = new Date().toDateString();
    const todayOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
    const revenueToday = todayOrders.reduce((s, o) => s + o.total, 0);
    const itemsSold = todayOrders.reduce((s, o) => s + o.lines.reduce((n, l) => n + l.qty, 0), 0);
    const active = orders.filter((o) => o.status !== 'delivered').length;
    return {
      revenueToday,
      ordersToday: todayOrders.length,
      avgTicket: todayOrders.length ? revenueToday / todayOrders.length : 0,
      itemsSold,
      activeOrders: active,
    };
  }

  function ordersByStatus(orders) {
    return {
      received: orders.filter((o) => o.status === 'received'),
      preparing: orders.filter((o) => o.status === 'preparing'),
      ready: orders.filter((o) => o.status === 'ready'),
      on_the_way: orders.filter((o) => o.status === 'on_the_way'),
      delivered: orders.filter((o) => o.status === 'delivered'),
    };
  }

  global.Query = {
    searchRows,
    sortRows,
    paginate,
    pageCount,
    TAGS,
    filterMenu,
    relatedItems,
    popularItems,
    computeMetrics,
    ordersByStatus,
  };
})(window);
