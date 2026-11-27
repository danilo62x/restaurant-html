/* ===== Restaurant layout (three shells) + shared component library =====
   Renders a PUBLIC shell (navbar + footer + cart drawer), an APP shell
   (sidebar + topbar) for app-*.html, or a BLANK shell (auth / 404). Chooses by
   <body data-shell>. Exposes UI.* render helpers (menuItemCard, itemModal,
   cartDrawer, categoryTabs, orderCard, orderStatusTimeline, statusPill, kpiCard,
   dataTable, quantityStepper, tabs, modal, badge, pagination, emptyState, toast,
   breadcrumb, pageHeader, switchToggle) and wires theme/lang/menu/cart handlers.
   Mirrors the React layouts. */
(function (global) {
  const SHELL = (document.body.getAttribute('data-shell') || 'public').toLowerCase();

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  function fmt(v) {
    return Data.formatPrice(v, lang());
  }
  function fmtCompact(v) {
    return Data.formatCompact(v, lang());
  }
  function fmtTime(v) {
    return Data.formatTime(v, lang());
  }
  function fromNow(v) {
    return Data.fromNow(v, lang());
  }
  const itemName = (slug) => t('menu.items.' + slug + '.name');

  const LANGS = global.I18n ? global.I18n.LANGUAGES : [{ code: 'pt-BR', flag: '🇧🇷', label: 'Português' }];

  // Load shared scripts once (pwa).
  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Shared render helpers
  // ============================================================
  function langMenu() {
    return LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${
          l.code === lang() ? 'font-medium text-brand-600' : 'text-body'
        }" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${
          l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''
        }</button>`
    ).join('');
  }
  function langDropdown(id) {
    return (
      `<div class="relative" id="${id}"><button type="button" data-action="toggle-lang" data-menu="#${id}-menu" aria-label="${t(
        'common.language'
      )}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${
        LANGS.find((l) => l.code === lang()).flag
      }</button><div id="${id}-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden z-50">${langMenu()}</div></div>`
    );
  }

  const AVATAR_SIZE = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-14 w-14 text-base',
    xl: 'h-16 w-16 text-lg',
  };
  function initials(name) {
    if (!name) return '?';
    return name.trim().split(/\s+/).slice(0, 2).map((p) => (p[0] || '').toUpperCase()).join('');
  }
  function avatar(a, size) {
    let src, name;
    if (a && typeof a === 'object') {
      src = a.src;
      name = a.name;
      size = a.size || size;
    } else {
      name = a;
    }
    const dims = AVATAR_SIZE[size] || AVATAR_SIZE.md;
    if (src) return `<img src="${src}" alt="${name || ''}" class="shrink-0 rounded-full object-cover ${dims}"/>`;
    return `<span class="flex shrink-0 items-center justify-center rounded-full bg-brand-500 font-bold text-white ${dims}">${initials(name)}</span>`;
  }

  const BADGE_COLORS = {
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };
  function badge(label, color, dot) {
    color = color || 'gray';
    const dotEl = dot ? `<span class="h-1.5 w-1.5 rounded-full bg-current opacity-70"></span>` : '';
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
      BADGE_COLORS[color] || BADGE_COLORS.gray
    }">${dotEl}${label}</span>`;
  }

  // statusPill(status, size) — colored order-status pill.
  function statusPill(status, size) {
    const meta = Data.STATUS_META[status];
    const pad = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm';
    return (
      `<span class="inline-flex items-center gap-1.5 rounded-full font-medium ${pad}" style="background-color:${meta.color}1a;color:${meta.color}">` +
      `${icon(meta.icon, { size: size === 'sm' ? 12 : 14, strokeWidth: 2.2 })}${t('orderStatus.' + status)}</span>`
    );
  }

  const STATS_ACCENT = {
    brand: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/15',
    warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    info: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15',
  };
  function kpiCard(o) {
    const trendUp = o.trend === 'up';
    const trendColor = trendUp ? 'text-success-600' : 'text-error-600';
    const trendIcon = trendUp ? 'trending-up' : 'trending-down';
    return (
      `<div class="surface-card rounded-2xl border p-5">` +
      `<div class="flex items-start justify-between">` +
      `<span class="flex h-11 w-11 items-center justify-center rounded-xl ${STATS_ACCENT[o.accent] || STATS_ACCENT.brand}">${icon(o.icon, { size: 22 })}</span>` +
      (o.trendValue
        ? `<span class="inline-flex items-center gap-1 text-xs font-medium ${trendColor}">${icon(trendIcon, { size: 14 })}${o.trendValue}</span>`
        : '') +
      `</div>` +
      `<p class="mt-4 text-sm text-muted">${o.title}</p>` +
      `<p class="mt-1 text-2xl font-bold text-heading">${o.value}</p>` +
      `</div>`
    );
  }

  function emptyState(o) {
    o = o || {};
    return (
      `<div class="surface-card flex flex-col items-center justify-center rounded-2xl border py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(o.icon || 'folder', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${o.title || ''}</h3>` +
      (o.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${o.description}</p>` : '') +
      (o.action ? `<div class="mt-6">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const content =
          item.href && !last
            ? `<a href="${item.href}" class="text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="${last ? 'font-medium text-heading' : 'text-muted'}">${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'text-gray-400' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pageHeader(o) {
    return (
      `<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">` +
      `<div>` +
      (o.crumbs && o.crumbs.length ? `<div class="mb-2">${breadcrumb(o.crumbs)}</div>` : '') +
      `<h1 class="text-2xl font-bold text-heading">${o.title}</h1>` +
      (o.subtitle ? `<p class="mt-1 text-sm text-muted">${o.subtitle}</p>` : '') +
      `</div>` +
      (o.action ? `<div class="shrink-0">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function switchToggle(checked, attrs) {
    return (
      `<button type="button" role="switch" aria-checked="${!!checked}" ${attrs || ''} class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
      }"><span class="inline-block h-4 w-4 transform rounded-full bg-white shadow-theme-xs transition ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }"></span></button>`
    );
  }

  // quantityStepper(value, attrs, size) — +/- stepper. Buttons carry data-qty-dec/inc.
  function quantityStepper(value, attrs, size) {
    const h = size === 'sm' ? 'h-8' : 'h-10';
    const w = size === 'sm' ? 'w-8' : 'w-10';
    return (
      `<div class="inline-flex items-center rounded-lg border border-themed ${attrs || ''}">` +
      `<button type="button" data-qty-dec class="flex ${h} ${w} items-center justify-center text-muted hover:text-heading disabled:opacity-40" ${value <= 1 ? 'disabled' : ''}>${icon('minus', { size: 16 })}</button>` +
      `<span data-qty-value class="min-w-7 text-center text-sm font-medium text-heading">${value}</span>` +
      `<button type="button" data-qty-inc class="flex ${h} ${w} items-center justify-center text-muted hover:text-heading">${icon('plus', { size: 16 })}</button>` +
      `</div>`
    );
  }

  // tabs(items, active) — items: [{ label, icon, content }]. Self-contained switcher.
  function tabs(items, active) {
    active = active || 0;
    const heads = items
      .map(
        (it, i) =>
          `<button type="button" data-tab="${i}" class="-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            i === active ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700'
          }">${it.icon ? icon(it.icon, { size: 16 }) : ''}${it.label}</button>`
      )
      .join('');
    return (
      `<div data-tabs><div class="flex gap-1 overflow-x-auto border-b border-themed no-scrollbar" role="tablist">${heads}</div>` +
      `<div data-tab-panel class="pt-5 text-sm text-body" role="tabpanel">${items[active] ? items[active].content : ''}</div></div>`
    );
  }

  const MODAL_SIZE = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-5xl' };
  function modal(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-modal>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-modal-close></div>` +
      `<div class="relative flex min-h-full items-center justify-center p-4"><div class="surface-card w-full ${
        MODAL_SIZE[opts.size] || MODAL_SIZE.md
      } rounded-2xl border shadow-theme-xl">` +
      `<div class="flex items-center justify-between border-b border-themed px-6 py-4"><h2 class="text-lg font-semibold text-heading" data-modal-title>${
        opts.title || ''
      }</h2><button type="button" data-modal-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t(
        'common.close'
      )}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="px-6 py-5" data-modal-body>${opts.body || ''}</div>` +
      (opts.footer ? `<div class="flex justify-end gap-3 border-t border-themed px-6 py-4" data-modal-footer>${opts.footer}</div>` : '') +
      `</div></div></div>`
    );
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // ---- DataTable --------------------------------------------------------
  const TABLES = {};
  function dataTable(opts) {
    const id = opts.id;
    TABLES[id] = { ...opts, page: 1, sortKey: null, sortDir: 'asc', search: '' };
    return `<div id="${id}" data-table></div>`;
  }
  function pagination(page, pages) {
    if (pages <= 1) return '';
    return (
      `<div class="flex items-center justify-between border-t border-themed px-5 py-3"><span class="text-xs text-muted">${page} / ${pages}</span><div class="flex gap-2"><button type="button" data-table-prev ${
        page <= 1 ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${icon('chevron-right', {
        size: 14,
        className: 'rotate-180',
      })}${t('common.previous')}</button><button type="button" data-table-next ${
        page >= pages ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${t('common.next')}${icon('chevron-right', {
        size: 14,
      })}</button></div></div>`
    );
  }
  function renderTable(id) {
    const cfg = TABLES[id];
    const wrap = document.getElementById(id);
    if (!cfg || !wrap) return;
    const pageSize = cfg.pageSize || 10;
    const searchable = cfg.searchable !== false;
    const searchKeys = cfg.searchKeys || cfg.columns.filter((c) => c.key).map((c) => c.key);

    let rows = cfg.rows;
    if (searchable) rows = Query.searchRows(rows, cfg.search, searchKeys);
    rows = Query.sortRows(rows, cfg.sortKey, cfg.sortDir);
    const total = rows.length;
    const pages = Query.pageCount(total, pageSize);
    if (cfg.page > pages) cfg.page = pages;
    const view = Query.paginate(rows, cfg.page, pageSize);

    const head = cfg.columns
      .map((c) => {
        const sortable = c.sortable !== false && c.key;
        const arrow = sortable && cfg.sortKey === c.key ? icon(cfg.sortDir === 'asc' ? 'arrow-up' : 'arrow-down', { size: 12 }) : '';
        return `<th class="px-5 py-3.5 text-left font-medium text-muted ${sortable ? 'cursor-pointer select-none' : ''}" ${
          sortable ? `data-sort="${c.key}"` : ''
        }><span class="inline-flex items-center gap-1.5">${c.header}${arrow}</span></th>`;
      })
      .join('');

    const body = view.length
      ? view
          .map(
            (row, i) =>
              `<tr class="border-b border-themed last:border-0">` +
              cfg.columns.map((c) => `<td class="px-5 py-3.5 text-sm text-body">${c.render ? c.render(row, i) : row[c.key]}</td>`).join('') +
              `</tr>`
          )
          .join('')
      : `<tr><td colspan="${cfg.columns.length}" class="px-5 py-12 text-center text-sm text-muted">${t('common.noResults')}</td></tr>`;

    wrap.innerHTML =
      (searchable
        ? `<div class="mb-4"><div class="relative max-w-xs"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon(
            'search',
            { size: 16 }
          )}</span><input type="search" data-table-search value="${cfg.search}" placeholder="${t(
            'common.search'
          )}" class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"/></div></div>`
        : '') +
      `<div class="surface-card overflow-hidden rounded-2xl border"><div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="border-b border-themed bg-gray-50/50 dark:bg-gray-900/30">${head}</tr></thead><tbody>${body}</tbody></table></div>${pagination(
        cfg.page,
        pages
      )}</div>`;
  }

  // ============================================================
  // Restaurant components
  // ============================================================
  const TAG_STYLE = {
    veg: { icon: 'leaf', cls: 'bg-success-500' },
    picante: { icon: 'flame', cls: 'bg-error-500' },
    novo: { icon: 'sparkles', cls: 'bg-brand-500' },
  };

  // menuItemCard(item) — needsConfig opens the item modal, else adds directly.
  function menuItemCard(item) {
    const needsConfig = item.options.length > 0 || item.addOns.length > 0;
    const unavailable = !item.available;
    const tags = item.tags
      .map((tag) => {
        const s = TAG_STYLE[tag];
        return `<span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white ${s.cls}">${icon(s.icon, {
          size: 11,
          strokeWidth: 2.4,
        })}${t('tags.' + tag)}</span>`;
      })
      .join('');
    return (
      `<div class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">` +
      `<a href="item.html?slug=${item.slug}" class="relative block aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">` +
      `<img src="${item.image}" alt="${itemName(item.slug)}" loading="lazy" class="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>` +
      `<div class="absolute left-3 top-3 flex flex-col gap-1.5">${tags}</div>` +
      (unavailable
        ? `<div class="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60"><span class="rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">${t('menu.unavailable')}</span></div>`
        : '') +
      `</a>` +
      `<div class="flex flex-1 flex-col p-4">` +
      `<div class="flex items-start justify-between gap-2">` +
      `<a href="item.html?slug=${item.slug}" class="text-sm font-semibold text-heading hover:text-brand-600">${itemName(item.slug)}</a>` +
      `<span class="flex items-center gap-1 text-xs font-medium text-warning-500">${icon('star', { size: 13, className: 'fill-current' })}${item.rating.toFixed(1)}</span>` +
      `</div>` +
      `<p class="mt-1 line-clamp-2 text-xs text-muted">${t('menu.items.' + item.slug + '.desc')}</p>` +
      `<div class="mt-auto flex items-center justify-between pt-4"><div>` +
      (needsConfig ? `<span class="block text-[11px] text-muted">${t('menu.from')}</span>` : '') +
      `<span class="text-base font-bold text-heading">${fmt(item.price)}</span></div>` +
      `<button type="button" data-add-item="${item.slug}" ${unavailable ? 'disabled' : ''} class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50">${icon(
        needsConfig ? 'plus' : 'cart',
        { size: 16 }
      )}${needsConfig ? t('menu.choose') : t('menu.add')}</button>` +
      `</div></div></div>`
    );
  }

  // categoryTabs(value, showAll) — pill tabs; buttons carry data-category.
  function categoryTabs(value, showAll) {
    showAll = showAll !== false;
    const all = showAll ? [{ id: 'all', icon: 'list', label: t('menu.allCategories') }] : [];
    const tabsArr = all.concat(Data.CATEGORIES.map((c) => ({ id: c.id, icon: c.icon, label: t('categories.' + c.id) })));
    const btns = tabsArr
      .map((tab) => {
        const active = value === tab.id;
        return `<button type="button" role="tab" aria-selected="${active}" data-category="${tab.id}" class="flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
          active ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300 hover:text-brand-600'
        }">${icon(tab.icon, { size: 16 })}${tab.label}</button>`;
      })
      .join('');
    return `<div class="flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist">${btns}</div>`;
  }

  // orderStatusTimeline(status, type)
  function orderStatusTimeline(status, type) {
    const flow = type === 'pickup' ? Data.ORDER_FLOW.filter((s) => s !== 'on_the_way') : Data.ORDER_FLOW;
    const currentIdx = flow.indexOf(status);
    const lis = flow
      .map((s, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        const reached = done || active;
        const isLast = i === flow.length - 1;
        const meta = Data.STATUS_META[s];
        return (
          `<li class="relative flex gap-4">` +
          (!isLast ? `<span class="absolute left-[19px] top-10 h-[calc(100%-8px)] w-0.5 ${done ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'}"></span>` : '') +
          `<span class="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition ${
            reached ? 'border-brand-500 bg-brand-500 text-white' : 'border-gray-300 bg-card-bg text-gray-400 dark:border-gray-700'
          } ${active ? 'ring-4 ring-brand-500/20' : ''}">${icon(done ? 'check' : meta.icon, { size: 18, strokeWidth: 2.2 })}</span>` +
          `<div class="pt-1.5"><p class="text-sm font-semibold ${reached ? 'text-heading' : 'text-muted'}">${t('orderStatus.' + s)}</p>` +
          `<p class="text-xs text-muted">${t('orderStatusDesc.' + s)}</p></div></li>`
        );
      })
      .join('');
    return `<ol class="relative space-y-6">${lis}</ol>`;
  }

  // orderCard(order) — KDS card with advance button (data-advance-order).
  function orderCard(order) {
    const next = Data.nextStatus(order.status, order.type);
    const lines = order.lines
      .map((line) => {
        const config = CartLabels.describeLine(line);
        return (
          `<li class="text-sm text-body"><span class="font-medium text-heading">${line.qty}×</span> ${itemName(line.nameKey)}` +
          (config ? `<span class="block pl-5 text-xs text-muted">${config}</span>` : '') +
          (line.note ? `<span class="block pl-5 text-xs italic text-muted">“${line.note}”</span>` : '') +
          `</li>`
        );
      })
      .join('');
    return (
      `<div class="surface-card rounded-xl border p-4 shadow-theme-xs">` +
      `<div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="text-sm font-bold text-heading">${order.code}</span>` +
      `<span class="flex items-center gap-1 text-xs text-muted">${icon(order.type === 'delivery' ? 'bike' : 'shopping-bag', { size: 13 })}${t('orderType.' + order.type)}</span></div>` +
      `<span class="text-xs text-muted">${fmtTime(order.createdAt)}</span></div>` +
      `<p class="mt-1 text-xs text-muted">${order.customer}</p>` +
      `<ul class="mt-3 space-y-1.5">${lines}</ul>` +
      `<div class="mt-3 flex items-center justify-between border-t border-themed pt-3">${statusPill(order.status, 'sm')}<span class="text-sm font-bold text-heading">${fmt(order.total)}</span></div>` +
      (next
        ? `<button type="button" data-advance-order="${order.code}" class="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">${t(
            'kds.advanceTo',
            { status: t('orderStatus.' + next) }
          )}${icon('arrow-right', { size: 15 })}</button>`
        : '') +
      `</div>`
    );
  }

  // ============================================================
  // Item configuration modal (options / add-ons / qty / note)
  // ============================================================
  let modalItem = null;
  let modalState = { options: {}, addOns: [], note: '', qty: 1 };

  function defaultOptions(item) {
    const out = {};
    for (const g of item.options) if (g.required && g.choices[0]) out[g.id] = g.choices[0].id;
    return out;
  }
  function modalUnitPrice() {
    return modalItem ? RT.computeUnitPrice(modalItem, modalState.options, modalState.addOns) : 0;
  }

  function renderItemModalBody() {
    const item = modalItem;
    if (!item) return '';
    const optionsHtml = item.options
      .map((group) => {
        const choices = group.choices
          .map((c) => {
            const checked = modalState.options[group.id] === c.id;
            return (
              `<label class="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
                checked ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'
              }"><span class="flex items-center gap-2 text-body"><input type="radio" name="opt-${group.id}" ${checked ? 'checked' : ''} data-opt-group="${group.id}" data-opt-choice="${c.id}" class="h-4 w-4 accent-brand-500"/>${t(
                'menu.choices.' + c.id
              )}</span>${c.priceDelta > 0 ? `<span class="text-xs font-medium text-muted">+ ${fmt(c.priceDelta)}</span>` : ''}</label>`
            );
          })
          .join('');
        return (
          `<div class="mt-4"><div class="mb-2 flex items-center justify-between"><p class="text-sm font-semibold text-heading">${t('menu.options.' + group.id)}</p>` +
          (group.required ? `<span class="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">${t('menu.required')}</span>` : '') +
          `</div><div class="space-y-2">${choices}</div></div>`
        );
      })
      .join('');

    const addOnsHtml = item.addOns.length
      ? `<div class="mt-4"><p class="mb-2 text-sm font-semibold text-heading">${t('menu.addOnsTitle')}</p><div class="space-y-2">${item.addOns
          .map((a) => {
            const checked = modalState.addOns.includes(a.id);
            return `<label class="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
              checked ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'
            }"><span class="flex items-center gap-2 text-body"><input type="checkbox" ${checked ? 'checked' : ''} data-addon="${a.id}" class="h-4 w-4 rounded accent-brand-500"/>${t(
              'menu.addons.' + a.id
            )}</span><span class="text-xs font-medium text-muted">+ ${fmt(a.price)}</span></label>`;
          })
          .join('')}</div></div>`
      : '';

    return (
      `<div class="grid gap-5 sm:grid-cols-[180px_1fr]">` +
      `<img src="${item.image}" alt="${itemName(item.slug)}" class="h-40 w-full rounded-xl border border-themed object-cover sm:h-44"/>` +
      `<div><p class="text-sm text-muted">${t('menu.items.' + item.slug + '.desc')}</p>${optionsHtml}${addOnsHtml}` +
      `<div class="mt-4"><label class="mb-1.5 block text-sm font-semibold text-heading" for="item-note">${t('menu.note')}</label>` +
      `<textarea id="item-note" data-modal-note rows="2" placeholder="${t('menu.notePlaceholder')}" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted">${modalState.note}</textarea></div>` +
      `</div></div>` +
      `<div class="mt-5 flex items-center justify-between gap-3 border-t border-themed pt-4">${quantityStepper(modalState.qty, 'data-modal-qty')}` +
      `<button type="button" data-modal-add class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex-none">${icon('cart', { size: 16 })}${t(
        'menu.addForPrice',
        { price: fmt(modalUnitPrice() * modalState.qty) }
      )}</button></div>`
    );
  }

  function ensureItemModal() {
    let root = document.getElementById('tx-modal-root');
    if (!root) return;
    if (!document.getElementById('tx-item-modal')) {
      root.insertAdjacentHTML('beforeend', modal('tx-item-modal', { size: 'lg' }));
    }
  }
  function refreshItemModal() {
    const m = document.getElementById('tx-item-modal');
    if (!m || !modalItem) return;
    m.querySelector('[data-modal-title]').textContent = itemName(modalItem.slug);
    m.querySelector('[data-modal-body]').innerHTML = renderItemModalBody();
  }
  function openItemModal(item) {
    ensureItemModal();
    modalItem = item;
    modalState = { options: defaultOptions(item), addOns: [], note: '', qty: 1 };
    refreshItemModal();
    openModal('tx-item-modal');
  }
  global.openItemModal = openItemModal;

  // Item-modal-specific change/click handling.
  function handleModalChange(e) {
    if (!modalItem) return;
    const opt = e.target.closest('[data-opt-choice]');
    if (opt) {
      modalState.options[opt.getAttribute('data-opt-group')] = opt.getAttribute('data-opt-choice');
      refreshItemModal();
      return;
    }
    const addon = e.target.closest('[data-addon]');
    if (addon) {
      const id = addon.getAttribute('data-addon');
      if (modalState.addOns.includes(id)) modalState.addOns = modalState.addOns.filter((x) => x !== id);
      else modalState.addOns.push(id);
      refreshItemModal();
    }
  }

  // ============================================================
  // Public navbar / footer / cart drawer
  // ============================================================
  function renderPublicNavbar() {
    const dark = UIState.get().darkMode;
    const count = RT.cartCount();
    const here = window.location.pathname.split('/').pop() || 'index.html';
    const LINKS = [
      { href: 'cardapio.html', key: 'nav.menu' },
      { href: 'sobre.html', key: 'nav.about' },
      { href: 'contato.html', key: 'nav.contact' },
    ];
    const isActive = (href) => here === href;
    const links = LINKS.map(
      (l) => `<a href="${l.href}" class="rounded-lg px-3 py-2 text-sm font-medium transition ${isActive(l.href) ? 'text-brand-600 dark:text-brand-400' : 'text-body hover:text-heading'}">${t(l.key)}</a>`
    ).join('');
    const mobileLinks = LINKS.map(
      (l) => `<a href="${l.href}" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t(l.key)}</a>`
    ).join('');
    const cartBadge = count > 0 ? `<span class="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-error-500 px-1 text-[10px] font-bold text-white">${count}</span>` : '';

    return (
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">` +
      `<a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">${icon(
        'utensils',
        { size: 18 }
      )}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<nav class="ml-6 hidden items-center gap-1 lg:flex">${links}</nav>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2">` +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(
        dark ? 'sun' : 'moon',
        { size: 18 }
      )}</button>` +
      langDropdown('tx-lang') +
      `<button type="button" data-action="open-cart" aria-label="${t('common.cart')}" class="relative flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600">${icon('cart', { size: 18 })}${cartBadge}</button>` +
      `<a href="login.html" class="hidden h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">${t('nav.login')}</a>` +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `</div></div>` +
      `<div id="tx-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">${mobileLinks}<a href="login.html" class="mt-2 flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.login')}</a></nav></div>`
    );
  }

  function renderPublicFooter() {
    const year = new Date().getFullYear();
    const cols = [
      { title: 'footer.menu', links: [['categories.entradas', 'cardapio.html?cat=entradas'], ['categories.principais', 'cardapio.html?cat=principais'], ['categories.pizzas', 'cardapio.html?cat=pizzas'], ['categories.sobremesas', 'cardapio.html?cat=sobremesas']] },
      { title: 'nav.about', links: [['nav.about', 'sobre.html'], ['nav.contact', 'contato.html'], ['nav.login', 'login.html']] },
    ];
    const colHtml = cols
      .map(
        (c) =>
          `<div><h3 class="text-sm font-semibold text-heading">${t(c.title)}</h3><ul class="mt-3 space-y-2 text-sm">${c.links
            .map((l) => `<li><a href="${l[1]}" class="text-muted transition hover:text-brand-600">${t(l[0])}</a></li>`)
            .join('')}</ul></div>`
      )
      .join('');
    const social = ['instagram', 'facebook', 'globe']
      .map(
        (ic) =>
          `<a href="#" aria-label="${ic}" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">${icon(ic, { size: 16 })}</a>`
      )
      .join('');
    return (
      `<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">` +
      `<div class="grid gap-8 lg:grid-cols-4">` +
      `<div class="lg:col-span-2 max-w-sm"><a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">${icon(
        'utensils',
        { size: 18 }
      )}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a><p class="mt-4 text-sm text-muted">${t('footer.tagline')}</p>` +
      `<p class="mt-4 flex items-center gap-2 text-sm text-muted">${icon('map-pin', { size: 15 })}${t('footer.address')}</p>` +
      `<p class="mt-1 flex items-center gap-2 text-sm text-success-600">${icon('clock', { size: 15 })}${t('footer.openNow')}</p></div>` +
      colHtml +
      `</div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('footer.rights')}</p><div class="flex items-center gap-3">${social}</div></div>` +
      `</div>`
    );
  }

  function renderCartDrawer() {
    const ui = UIState.get();
    const open = ui.cartDrawerOpen;
    const items = RT.getCart().items;
    const subtotal = RT.cartSubtotal();

    let body;
    if (items.length === 0) {
      body = `<div class="flex flex-1 items-center justify-center">${emptyState({
        icon: 'cart',
        title: t('cart.empty'),
        description: t('cart.emptyDesc'),
        action: `<a href="cardapio.html" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">${t('cart.browseMenu')}</a>`,
      })}</div>`;
    } else {
      const lines = items
        .map((item) => {
          const config = CartLabels.describeConfig(item.options, item.addOns);
          return (
            `<div class="flex gap-3" data-cart-line="${item.id}">` +
            `<a href="item.html?slug=${item.slug}" class="shrink-0"><img src="${item.image}" alt="${itemName(item.nameKey)}" class="h-20 w-20 rounded-xl border border-themed object-cover"/></a>` +
            `<div class="flex flex-1 flex-col"><div class="flex justify-between gap-2">` +
            `<a href="item.html?slug=${item.slug}" class="line-clamp-1 text-sm font-medium text-heading hover:text-brand-600">${itemName(item.nameKey)}</a>` +
            `<button type="button" data-cart-remove="${item.id}" class="text-gray-400 hover:text-error-500" aria-label="${t('common.delete')}">${icon('trash', { size: 16 })}</button></div>` +
            (config ? `<p class="mt-0.5 line-clamp-1 text-xs text-muted">${config}</p>` : '') +
            (item.note ? `<p class="text-xs italic text-muted">“${item.note}”</p>` : '') +
            `<div class="mt-auto flex items-center justify-between pt-2">${quantityStepper(item.qty, `data-cart-qty="${item.id}"`, 'sm')}` +
            `<span class="text-sm font-semibold text-heading">${fmt(item.unitPrice * item.qty)}</span></div></div></div>`
          );
        })
        .join('');
      body =
        `<div class="flex-1 space-y-4 overflow-y-auto px-5 py-4">${lines}</div>` +
        `<div class="border-t border-themed px-5 py-4"><div class="mb-4 flex items-center justify-between"><span class="text-sm text-muted">${t('cart.subtotal')}</span><span class="text-lg font-bold text-heading">${fmt(subtotal)}</span></div>` +
        `<div class="flex flex-col gap-2"><a href="carrinho.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">${t('cart.viewCart')}</a>` +
        `<a href="checkout.html" class="flex h-11 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${t('cart.checkout')}</a></div></div>`;
    }

    return (
      `<div class="fixed inset-0 z-[60] ${open ? '' : 'pointer-events-none'}" aria-hidden="${!open}">` +
      `<div class="absolute inset-0 bg-gray-900/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}" data-action="close-cart"></div>` +
      `<aside class="surface-card absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l shadow-theme-xl transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}" role="dialog" aria-label="${t('cart.drawerTitle')}">` +
      `<div class="flex items-center justify-between border-b border-themed px-5 py-4"><h2 class="flex items-center gap-2 text-lg font-semibold text-heading">${icon('cart', { size: 20 })}${t('cart.drawerTitle')}</h2>` +
      `<button type="button" data-action="close-cart" class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t('common.close')}">${icon('x', { size: 20 })}</button></div>` +
      body +
      `</aside></div>`
    );
  }

  // ============================================================
  // App sidebar / topbar / footer
  // ============================================================
  const APP_SECTIONS = [
    {
      titleKey: 'appNav.main',
      items: [
        { href: 'app.html', labelKey: 'appNav.dashboard', icon: 'dashboard' },
        { href: 'app-pedidos.html', labelKey: 'appNav.orders', icon: 'inbox' },
      ],
    },
    {
      titleKey: 'appNav.manage',
      items: [
        { href: 'app-cardapio.html', labelKey: 'appNav.menu', icon: 'utensils' },
        { href: 'app-configuracoes.html', labelKey: 'appNav.settings', icon: 'settings' },
      ],
    },
  ];

  function renderSidebar() {
    const collapsed = UIState.get().sidebarCollapsed;
    const here = window.location.pathname.split('/').pop() || 'app.html';
    const navCls = (active) =>
      `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${
        active ? 'is-sidebar-active' : 'is-sidebar-inactive'
      }`;
    const sections = APP_SECTIONS.map(
      (section) =>
        `<nav>${
          collapsed ? '' : `<h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">${t(section.titleKey)}</h3>`
        }<ul class="flex flex-col gap-1">${section.items
          .map((item) => {
            const active = item.href === here;
            return `<li><a href="${item.href}" class="${navCls(active)}" ${collapsed ? `title="${t(item.labelKey)}"` : ''}>${icon(item.icon, {
              size: 20,
            })}${collapsed ? '' : `<span class="flex-1">${t(item.labelKey)}</span>`}</a></li>`;
          })
          .join('')}</ul></nav>`
    ).join('');

    return (
      `<div class="flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}">` +
      `<a href="app.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">${icon(
        'utensils',
        { size: 18 }
      )}</span>${collapsed ? '' : `<span data-brand-text class="text-lg font-semibold">${t('brand')}</span>`}</a>` +
      (collapsed
        ? ''
        : `<button type="button" data-action="toggle-sidebar" class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex" title="${t('appNav.collapse')}">${icon('chevron-right', { size: 14, className: 'rotate-180' })}</button>`) +
      `</div>` +
      `<div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">${sections}</div>` +
      `<div class="mt-auto space-y-3 border-t border-themed py-4">` +
      (collapsed
        ? ''
        : `<a href="index.html" class="flex items-center justify-center gap-2 rounded-xl bg-brand-50 p-3 text-sm font-medium text-brand-600 transition hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-400">${icon('globe', { size: 16 })} ${t('appNav.viewSite')}</a>`) +
      `<button type="button" data-action="logout" class="${navCls(false)} w-full" ${collapsed ? `title="${t('appNav.logout')}"` : ''}>${icon('logout', {
        size: 20,
      })}${collapsed ? '' : `<span>${t('appNav.logout')}</span>`}</button>` +
      `</div>`
    );
  }

  const NOTIFICATIONS = [
    { id: 1, key: 'newOrder', name: 'RT-4826', time: 'Há 1 min', read: false },
    { id: 2, key: 'orderReady', name: 'RT-4823', time: 'Há 6 min', read: false },
    { id: 3, key: 'lowStock', name: 'Risoto de cogumelos', time: 'Há 22 min', read: false },
  ];

  function renderTopbar() {
    const dark = UIState.get().darkMode;
    const user = Auth.getUser();
    const notifs = NOTIFICATIONS.map(
      (n) =>
        `<li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"><span class="mt-1 flex h-2 w-2 shrink-0 rounded-full ${
          n.read ? 'bg-gray-300' : 'bg-brand-500'
        }"></span><div class="flex-1"><p class="text-sm font-medium text-heading">${t('notifications.' + n.key, { name: n.name })}</p><p class="text-xs text-muted">${n.time}</p></div></li>`
    ).join('');

    return (
      `<div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">` +
      `<div class="flex items-center gap-3">` +
      `<button type="button" data-action="toggle-sidebar-responsive" class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="Toggle sidebar">${icon('menu', { size: 20 })}</button>` +
      `<div class="hidden md:block"><div class="relative"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="text" placeholder="${t('appNav.searchPlaceholder')}" class="h-10 w-[260px] rounded-lg border border-themed bg-gray-50 pl-10 pr-4 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900 xl:w-[360px]"/></div></div>` +
      `</div>` +
      `<div class="flex items-center gap-2">` +
      langDropdown('tx-app-lang') +
      `<button type="button" data-action="toggle-dark" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('common.theme')}">${icon(
        dark ? 'sun' : 'moon',
        { size: 18 }
      )}</button>` +
      `<div class="relative" id="tx-notif"><button type="button" data-action="toggle-menu" data-menu="#tx-notif-menu" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('appNav.notifications')}">${icon('bell', { size: 18 })}<span class="absolute top-1.5 right-1.5 flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span></span></button><div id="tx-notif-menu" class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg hidden z-50"><div class="flex items-center justify-between border-b border-themed px-4 py-3"><p class="text-sm font-semibold text-heading">${t('appNav.notifications')}</p></div><ul class="max-h-72 overflow-y-auto">${notifs}</ul></div></div>` +
      `<div class="relative" id="tx-profile"><button type="button" data-action="toggle-menu" data-menu="#tx-profile-menu" class="ml-1 flex items-center gap-3"><span class="hidden text-right lg:block"><span class="block text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</span><span class="block text-xs text-muted">${(user && user.role) || '—'}</span></span>${avatar((user && user.name) || '?', 'md')}${icon(
        'chevron-down',
        { size: 16, className: 'text-muted' }
      )}</button><div id="tx-profile-menu" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg hidden z-50"><div class="border-b border-themed px-4 py-3"><p class="text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</p><p class="text-xs text-muted">${(user && user.email) || ''}</p></div><ul class="py-1"><li><a href="app-configuracoes.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('settings', { size: 16 })} ${t('appNav.settings')}</a></li></ul><div class="border-t border-themed py-1"><button type="button" data-action="logout" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">${icon('logout', { size: 16 })} ${t('appNav.logout')}</button></div></div></div>` +
      `</div></div>`
    );
  }

  function renderAppFooter() {
    const year = new Date().getFullYear();
    return `<div class="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('footer.rights')}</p><div class="flex items-center gap-4 text-xs text-muted"><a href="sobre.html" class="hover:text-brand-500">${t('nav.about')}</a><a href="contato.html" class="hover:text-brand-500">${t('nav.contact')}</a></div></div>`;
  }

  // ============================================================
  // Cookie banner + toasts
  // ============================================================
  function renderCookieBanner() {
    const ui = UIState.get();
    if (ui.cookiesAccepted && !ui.showCookieBanner) return '';
    if (!ui.showCookieBanner && ui.cookiesAccepted) return '';
    return (
      `<div class="surface-card fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border p-5 shadow-theme-xl">` +
      `<div class="flex gap-3"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('cookie', { size: 20 })}</span>` +
      `<div class="flex-1"><p class="text-sm font-semibold text-heading">${t('cookie.title')}</p><p class="mt-1 text-xs text-muted">${t('cookie.desc')} <a href="#" class="text-brand-500 hover:underline">${t('cookie.policy')}</a></p>` +
      `<div class="mt-3 flex gap-2"><button type="button" data-action="accept-cookies" class="h-9 rounded-lg bg-brand-500 px-4 text-xs font-medium text-white hover:bg-brand-600">${t('cookie.accept')}</button><button type="button" data-action="decline-cookies" class="h-9 rounded-lg border border-themed px-4 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('cookie.decline')}</button></div></div></div></div>`
    );
  }
  function updateCookieBanner() {
    const el = document.getElementById('tx-cookie');
    if (el) el.innerHTML = renderCookieBanner();
  }

  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check-circle', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'bell', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 4000;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('tx-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + message + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('tx-navbar');
    if (el) el.innerHTML = renderPublicNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('tx-footer');
    if (el) el.innerHTML = renderPublicFooter();
  }
  function updateCartDrawer() {
    const el = document.getElementById('tx-cart-drawer');
    if (el) el.innerHTML = renderCartDrawer();
  }
  function updateSidebar() {
    const el = document.getElementById('tx-sidebar');
    if (!el) return;
    el.style.width = UIState.get().sidebarCollapsed ? '90px' : '280px';
    el.innerHTML = renderSidebar();
  }
  function updateTopbar() {
    const el = document.getElementById('tx-topbar');
    if (el) el.innerHTML = renderTopbar();
  }
  function updateAppFooter() {
    const el = document.getElementById('tx-app-footer');
    if (el) el.innerHTML = renderAppFooter();
  }
  function updateSidebarMobile() {
    const el = document.getElementById('tx-sidebar');
    const overlay = document.getElementById('tx-sidebar-overlay');
    if (!el) return;
    const open = UIState.get().sidebarMobileOpen;
    el.classList.toggle('translate-x-0', open);
    el.classList.toggle('-translate-x-full', !open);
    if (overlay) overlay.classList.toggle('hidden', !open);
  }

  // ============================================================
  // Add-to-cart helper (shared by cards). Opens modal if config needed.
  // ============================================================
  function addItemBySlug(slug) {
    const item = RT.getItems().find((i) => i.slug === slug);
    if (!item || !item.available) return;
    const needsConfig = item.options.length > 0 || item.addOns.length > 0;
    if (needsConfig) {
      if (typeof global.openItemModal === 'function') global.openItemModal(item);
      return;
    }
    RT.addConfigured({ item, options: {}, addOns: [], note: '', qty: 1 });
    notify(t('menu.added', { name: itemName(item.slug) }), 'success');
    UIState.openCartDrawer();
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function closeAllMenus(except) {
    document.querySelectorAll('[id$="-menu"]').forEach((m) => {
      if (m !== except) m.classList.add('hidden');
    });
  }

  function handleClick(e) {
    const trigger = e.target.closest(
      '[data-action], [data-sort], [data-table-prev], [data-table-next], [data-tab], [data-modal-close], [data-add-item], [data-advance-order], [data-cart-remove], [data-category]'
    );

    if (!trigger || ((trigger.getAttribute('data-action') || '').indexOf('toggle-menu') === -1 && trigger.getAttribute('data-action') !== 'toggle-lang')) {
      closeAllMenus();
    }
    if (!trigger) return;

    if (trigger.hasAttribute('data-add-item')) {
      addItemBySlug(trigger.getAttribute('data-add-item'));
      return;
    }
    if (trigger.hasAttribute('data-advance-order')) {
      const code = trigger.getAttribute('data-advance-order');
      RT.advanceOrderStatus(code);
      notify(t('kds.advanced', { code }), 'success');
      if (typeof global.renderPage === 'function') global.renderPage();
      return;
    }
    if (trigger.hasAttribute('data-cart-remove')) {
      RT.removeCartItem(trigger.getAttribute('data-cart-remove'));
      return;
    }
    if (trigger.hasAttribute('data-category')) {
      if (typeof global.onCategoryChange === 'function') global.onCategoryChange(trigger.getAttribute('data-category'));
      return;
    }

    if (trigger.hasAttribute('data-tab')) {
      const wrap = trigger.closest('[data-tabs]');
      if (wrap && typeof global.onTabChange === 'function') global.onTabChange(Number(trigger.getAttribute('data-tab')), wrap);
      return;
    }

    if (trigger.hasAttribute('data-sort')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      const key = trigger.getAttribute('data-sort');
      if (cfg.sortKey === key) cfg.sortDir = cfg.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        cfg.sortKey = key;
        cfg.sortDir = 'asc';
      }
      renderTable(wrap.id);
      return;
    }
    if (trigger.hasAttribute('data-table-prev') || trigger.hasAttribute('data-table-next')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.page += trigger.hasAttribute('data-table-next') ? 1 : -1;
      renderTable(wrap.id);
      return;
    }

    if (trigger.hasAttribute('data-modal-close')) {
      closeModal(trigger.closest('[data-modal]'));
      return;
    }

    const action = trigger.getAttribute('data-action');
    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        if (SHELL === 'public') updateNavbar();
        else if (SHELL === 'app') updateTopbar();
        if (typeof global.onThemeChange === 'function') setTimeout(global.onThemeChange, 50);
        break;
      case 'toggle-lang':
      case 'toggle-menu': {
        e.stopPropagation();
        const sel = trigger.getAttribute('data-menu');
        const menu = sel && document.querySelector(sel);
        closeAllMenus(menu);
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'set-lang':
        e.stopPropagation();
        closeAllMenus();
        if (global.I18n) global.I18n.setLang(trigger.getAttribute('data-lang'));
        break;
      case 'toggle-mobile-menu':
        document.getElementById('tx-mobile-menu') && document.getElementById('tx-mobile-menu').classList.toggle('hidden');
        break;
      case 'open-cart':
        UIState.openCartDrawer();
        break;
      case 'close-cart':
        UIState.closeCartDrawer();
        break;
      case 'toggle-sidebar':
        UIState.toggleSidebar();
        updateSidebar();
        break;
      case 'toggle-sidebar-responsive':
        if (window.innerWidth < 1024) UIState.toggleSidebarMobile();
        else {
          UIState.toggleSidebar();
          updateSidebar();
        }
        break;
      case 'close-sidebar-mobile':
        UIState.toggleSidebarMobile(false);
        break;
      case 'logout':
        Auth.logout();
        window.location.href = 'login.html';
        break;
      case 'accept-cookies':
        UIState.acceptCookies();
        updateCookieBanner();
        break;
      case 'decline-cookies':
        UIState.declineCookies();
        updateCookieBanner();
        break;
      case 'open-cookie-banner':
        UIState.openCookieBanner();
        updateCookieBanner();
        break;
    }

    // Cart drawer qty steppers
    const cartQtyBtn = e.target.closest('[data-cart-qty] [data-qty-inc], [data-cart-qty] [data-qty-dec]');
    if (cartQtyBtn) {
      const wrap = cartQtyBtn.closest('[data-cart-qty]');
      const id = wrap.getAttribute('data-cart-qty');
      if (cartQtyBtn.hasAttribute('data-qty-inc')) RT.increment(id);
      else RT.decrement(id);
      return;
    }

    // Item modal qty steppers
    const modalQtyBtn = e.target.closest('[data-modal-qty] [data-qty-inc], [data-modal-qty] [data-qty-dec]');
    if (modalQtyBtn && modalItem) {
      if (modalQtyBtn.hasAttribute('data-qty-inc')) modalState.qty += 1;
      else modalState.qty = Math.max(1, modalState.qty - 1);
      refreshItemModal();
      return;
    }

    // Item modal add-to-cart
    if (e.target.closest('[data-modal-add]') && modalItem) {
      const noteEl = document.querySelector('#tx-item-modal [data-modal-note]');
      const note = noteEl ? noteEl.value.trim() : '';
      RT.addConfigured({ item: modalItem, options: modalState.options, addOns: modalState.addOns, note, qty: modalState.qty });
      notify(t('menu.added', { name: itemName(modalItem.slug) }), 'success');
      closeModal('tx-item-modal');
      UIState.openCartDrawer();
      return;
    }

    // Page-supplied click hook (e.g. item detail page add-to-cart)
    if (typeof global.onPageClick === 'function') global.onPageClick(e);
  }

  function handleInput(e) {
    const search = e.target.closest('[data-table-search]');
    if (search) {
      const wrap = search.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.search = search.value;
      cfg.page = 1;
      renderTable(wrap.id);
      const input = document.querySelector(`#${wrap.id} [data-table-search]`);
      if (input) {
        input.focus();
        const v = input.value;
        input.setSelectionRange(v.length, v.length);
      }
    }
  }

  // ============================================================
  // Shells
  // ============================================================
  function buildPublicShell(inner) {
    return (
      `<div class="flex min-h-screen flex-col" style="background-color:var(--tx-body-bg)">` +
      `<header id="tx-navbar" class="surface-header sticky top-0 z-40 border-b border-themed backdrop-blur"></header>` +
      `<main id="tx-main" class="flex-1">${inner}</main>` +
      `<footer id="tx-footer" class="border-t border-themed surface-card"></footer>` +
      `<div id="tx-cart-drawer"></div>` +
      `<div id="tx-modal-root"></div>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildAppShell(inner) {
    return (
      `<div class="flex h-screen overflow-hidden" style="background-color:var(--tx-body-bg)">` +
      `<aside id="tx-sidebar" class="surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-transform duration-300 -translate-x-full lg:static lg:translate-x-0" style="width:280px"></aside>` +
      `<div id="tx-sidebar-overlay" class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden hidden" data-action="close-sidebar-mobile"></div>` +
      `<div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">` +
      `<header id="tx-topbar" class="surface-header sticky top-0 z-30 flex w-full border-b"></header>` +
      `<main class="flex-1"><div class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">${inner}</div></main>` +
      `<footer id="tx-app-footer" class="surface-header border-t px-4 py-4 md:px-6 2xl:px-10"></footer>` +
      `</div>` +
      `<div id="tx-modal-root"></div>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildBlankShell(inner) {
    return inner + `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>`;
  }

  function init() {
    const app = document.getElementById('app');
    if (!app) return;

    if (SHELL === 'app' || document.body.getAttribute('data-guard') === 'true') {
      if (!Auth.requireAuth()) return;
    }

    const inner = app.innerHTML;
    if (SHELL === 'app') app.outerHTML = buildAppShell(inner);
    else if (SHELL === 'blank') app.outerHTML = buildBlankShell(inner);
    else app.outerHTML = buildPublicShell(inner);

    global.UIToast = notify;
    global.notify = notify;

    const renderChrome = () => {
      if (SHELL === 'public') {
        updateNavbar();
        updateFooter();
        updateCartDrawer();
        updateCookieBanner();
      } else if (SHELL === 'app') {
        updateSidebar();
        updateTopbar();
        updateAppFooter();
        updateSidebarMobile();
        updateCookieBanner();
      }
    };
    renderChrome();

    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    UIState.subscribe(() => {
      if (SHELL === 'app') updateSidebarMobile();
      if (SHELL === 'public') {
        updateNavbar();
        updateCartDrawer();
      }
    });

    // Re-render cart drawer + navbar badge when cart changes.
    RT.subscribe(() => {
      if (SHELL === 'public') {
        updateNavbar();
        updateCartDrawer();
      }
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', (e) => {
      handleModalChange(e);
      if (typeof global.onPageChange === 'function') global.onPageChange(e);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        document.querySelectorAll('[data-modal]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        if (UIState.get().sidebarMobileOpen) UIState.toggleSidebarMobile(false);
        if (UIState.get().cartDrawerOpen) UIState.closeCartDrawer();
      }
    });

    if (global.I18n) global.I18n.whenReady(() => typeof global.renderPage === 'function' && global.renderPage());
    else if (typeof global.renderPage === 'function') global.renderPage();
  }

  global.UI = {
    t,
    lang,
    fmt,
    fmtCompact,
    fmtTime,
    fromNow,
    itemName,
    icon,
    notify,
    avatar,
    badge,
    statusPill,
    kpiCard,
    emptyState,
    breadcrumb,
    pageHeader,
    switchToggle,
    quantityStepper,
    menuItemCard,
    categoryTabs,
    orderCard,
    orderStatusTimeline,
    tabs,
    modal,
    openModal,
    closeModal,
    dataTable,
    renderTable,
    pagination,
    describeConfig: (o, a) => CartLabels.describeConfig(o, a),
  };
  global.Layout = { init, updateSidebar, updateTopbar, updateNavbar, updateFooter, updateCartDrawer };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
