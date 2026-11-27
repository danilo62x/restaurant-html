/* ===== Cart line labels — ports React src/lib/cartLabels =====
   Builds a short localized "Médio · borda · bacon" description for a cart/order line.
   Option choices -> menu.choices.<choiceId>, add-ons -> menu.addons.<id>. */
(function (global) {
  function describeConfig(options, addOns) {
    const t = global.I18n ? global.I18n.t : (k) => k;
    const parts = [];
    for (const choiceId of Object.values(options || {})) {
      parts.push(t('menu.choices.' + choiceId, choiceId));
    }
    for (const id of addOns || []) {
      parts.push(t('menu.addons.' + id, id));
    }
    return parts.join(' · ');
  }

  function describeLine(line) {
    return describeConfig(line.options, line.addOns);
  }

  global.CartLabels = { describeConfig, describeLine };
})(window);
