/* Aura Wellness — theme.js
 * JavaScript vanilla, aucune dépendance. Budget : < 50 KB (non minifié < 25 KB en pratique).
 * Modules : menu mobile + mega menu, recherche prédictive (+historique),
 * panier (AJAX + drawer), page produit (variantes, sticky ATC), filtres collection, avis, recommandations.
 */
(function () {
  'use strict';
  var C = window.auraConfig || { routes: {}, strings: {} };
  var S = C.strings || {};
  var root = (window.Shopify && Shopify.routes && Shopify.routes.root) || '/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function live(m) { var l = $('#aura-live'); if (l) { l.textContent = ''; setTimeout(function () { l.textContent = m; }, 50); } }
  function debounce(fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); }; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function lockScroll(on) { document.body.style.overflow = on ? 'hidden' : ''; }
  function parse(htmlStr) { return new DOMParser().parseFromString(htmlStr, 'text/html'); }

  /* ---------- Menu mobile ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toggle-menu]');
    if (t) { if (!menuIsOpen()) openMenu(t); else closeMenu(); return; }
    if (e.target.closest('[data-close-menu]')) { closeMenu(); return; }
    /* Mega menu : bouton chevron (clavier / tactile) */
    var tg = e.target.closest('.nav__toggle');
    $$('.nav__item.is-open').forEach(function (li) { if (!tg || li !== tg.parentNode) { li.classList.remove('is-open'); var b = $('.nav__toggle', li); if (b) b.setAttribute('aria-expanded', 'false'); } });
    if (tg) { var li = tg.parentNode, o = li.classList.toggle('is-open'); tg.setAttribute('aria-expanded', o); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') { trapTab(e); return; }
    if (e.key !== 'Escape') return;
    /* Échap : ferme le menu ouvert et rend le focus à son bouton déclencheur */
    $$('.nav__item.is-open').forEach(function (li) { li.classList.remove('is-open'); var b = $('.nav__toggle', li); if (b) { b.setAttribute('aria-expanded', 'false'); if (li.contains(document.activeElement)) b.focus(); } });
    closeMenu(); closeSearch(); closeCart(); closeFilters();
  });
  /* ---------- Focus : premier élément à l'ouverture, piège (Tab), retour au déclencheur ---------- */
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
  function focusables(c) { return $$(FOCUSABLE, c).filter(function (el) { return el.offsetWidth || el.offsetHeight || el.getClientRects().length; }); }
  function focusFirst(c) { var f = focusables(c); if (f[0]) f[0].focus(); }
  /* Tiroir droit : hidden retiré → reflow → classe (transition 300ms) ; à la fermeture, hidden remis après la transition */
  var menuOpener = null, menuTimer;
  function menuIsOpen() { return document.body.classList.contains('menu-open'); }
  function openMenu(btn) { var m = $('#mobile-menu'); if (!m) return; clearTimeout(menuTimer); menuOpener = btn; m.hidden = false; void m.offsetWidth; document.body.classList.add('menu-open'); lockScroll(true); btn.setAttribute('aria-expanded', 'true'); focusFirst(m); }
  function closeMenu() {
    var m = $('#mobile-menu'); if (!m || !menuIsOpen()) return;
    document.body.classList.remove('menu-open'); lockScroll(false);
    menuTimer = setTimeout(function () { m.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300);
    if (menuOpener) { menuOpener.setAttribute('aria-expanded', 'false'); menuOpener.focus(); menuOpener = null; }
  }
  /* Passage en desktop (menu horizontal) : on referme le tiroir pour libérer le scroll */
  var mqDesk = matchMedia('(min-width: 990px)'); if (mqDesk.addEventListener) mqDesk.addEventListener('change', function (q) { if (q.matches) closeMenu(); });
  /* Zone piégée = panneau ouvert (tiroir menu, overlay recherche ou tiroir filtres) */
  function trapTab(e) {
    var f = null, m = $('#mobile-menu'), so = $('#search-overlay');
    if (m && menuIsOpen()) f = focusables(m);
    else if (so && !so.hidden) f = focusables(so);
    else if (pgDrawer()) f = focusables(pgDrawer());
    if (!f || !f.length) return;
    var a = f[0], z = f[f.length - 1], cur = document.activeElement;
    if (f.indexOf(cur) === -1) { e.preventDefault(); a.focus(); }
    else if (e.shiftKey && cur === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && cur === z) { e.preventDefault(); a.focus(); }
  }
  /* Sélecteurs langue / pays : soumission automatique */
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el.matches || !el.matches('[data-autosubmit]')) return;
    document.documentElement.classList.add('is-navigating');
    if (el.closest('.localization-form')) { el.form.submit(); return; }
    var f = document.getElementById(el.getAttribute('form')); if (f) { submitPg(f); return; }
    /* Tri sans filtres (pas de formulaire) : navigation directe */
    var u = new URL(location.href); u.searchParams.set(el.name, el.value); u.searchParams.delete('page'); location.href = u;
  });

  /* ---------- Recherche prédictive ---------- */
  var overlay = $('#search-overlay'), sInput = overlay && $('[data-search-input]', overlay), sOut = overlay && $('[data-search-results]', overlay),
      sHist = overlay && $('[data-search-history]', overlay), sFilt = overlay && $('[data-search-filters]', overlay), sCtl, sOpener;
  function history() { return store('aura-search-history') || []; }
  function renderHistory() {
    if (!sHist) return; var h = history(); sHist.innerHTML = '';
    if (!h.length || (sInput && sInput.value)) return;
    var l = document.createElement('span'); l.textContent = S.recent; sHist.appendChild(l);
    h.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = function () { sInput.value = q; runSearch(); }; sHist.appendChild(b); });
    var c = document.createElement('button'); c.type = 'button'; c.textContent = S.clear; c.onclick = function () { store('aura-search-history', []); renderHistory(); }; sHist.appendChild(c);
  }
  function openSearch(btn) { if (!overlay) return; sOpener = btn; overlay.hidden = false; btn.setAttribute('aria-expanded', 'true'); lockScroll(true); renderHistory(); setTimeout(function () { sInput.focus(); }, 30); }
  function closeSearch() { if (!overlay || overlay.hidden) return; overlay.hidden = true; lockScroll(false); if (sOpener) { sOpener.setAttribute('aria-expanded', 'false'); sOpener.focus(); } }
  function applySearchFilters() {
    if (!sOut) return;
    var type = $('[data-sf=type]', sFilt).value, price = parseInt($('[data-sf=price]', sFilt).value || 0, 10), avail = $('[data-sf=available]', sFilt).checked;
    $$('.predictive__item', sOut).forEach(function (li) {
      var ok = (!type || li.dataset.type === type) && (!price || parseInt(li.dataset.price, 10) <= price) && (!avail || li.dataset.available === 'true');
      li.hidden = !ok;
    });
  }
  function runSearch() {
    var q = sInput.value.trim(); renderHistory();
    if (q.length < 2) { sOut.innerHTML = ''; sFilt.hidden = true; return; }
    if (sCtl) sCtl.abort(); sCtl = window.AbortController ? new AbortController() : null;
    var url = C.routes.predictive + '?q=' + encodeURIComponent(q) + '&section_id=predictive-search&resources[type]=product,collection,query&resources[limit]=8&resources[options][unavailable_products]=last';
    sOut.setAttribute('aria-busy', 'true');
    fetch(url, sCtl ? { signal: sCtl.signal } : {}).then(function (r) { return r.text(); }).then(function (t) {
      var n = parse(t).getElementById('predictive-search-results'); sOut.innerHTML = n ? n.outerHTML : '';
      var types = {}; $$('.predictive__item', sOut).forEach(function (li) { if (li.dataset.type) types[li.dataset.type] = 1; });
      var sel = $('[data-sf=type]', sFilt), cur = sel.value; sel.length = 1;
      Object.keys(types).forEach(function (k) { var o = new Option(k, k); sel.add(o); }); sel.value = types[cur] ? cur : '';
      sFilt.hidden = !$$('.predictive__item', sOut).length; applySearchFilters(); sOut.removeAttribute('aria-busy');
    }).catch(function () {});
  }
  if (overlay) {
    sInput.addEventListener('input', debounce(runSearch, 250));
    sFilt.addEventListener('change', applySearchFilters);
    $('form', overlay).addEventListener('submit', function () { var q = sInput.value.trim(); if (q) { var h = history().filter(function (x) { return x !== q; }); h.unshift(q); store('aura-search-history', h.slice(0, 5)); } });
    document.addEventListener('click', function (e) {
      var o = e.target.closest('[data-search-open]'); if (o) openSearch(o);
      if (e.target.closest('[data-search-close]')) closeSearch();
      if (e.target === overlay) closeSearch();
    });
  }

  /* ---------- Panier ---------- */
  var drawer = $('#cart-drawer'), cartOpener;
  function fetchJSON(u, o) { return fetch(u, o).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); }); }
  function refreshCart() {
    return Promise.all([fetchJSON(C.routes.cartJson), fetch(root + '?sections=cart-drawer').then(function (r) { return r.json(); })]).then(function (res) {
      $$('[data-cart-count]').forEach(function (n) { n.textContent = res[0].item_count; n.classList.toggle('is-empty', !res[0].item_count); });
      var d = parse(res[1]['cart-drawer'] || ''), inner = d.getElementById('cart-drawer-inner');
      if (inner && drawer) $('#cart-drawer-inner').innerHTML = inner.innerHTML;
      live((S.count || '').replace('__N__', res[0].item_count)); return res[0];
    });
  }
  function openCart(btn) { if (!drawer) return; cartOpener = btn; drawer.hidden = false; if (btn) btn.setAttribute('aria-expanded', 'true'); lockScroll(true); var f = $('button,a,input', $('#cart-drawer-inner')); if (f) f.focus(); }
  function closeCart() { if (!drawer || drawer.hidden) return; drawer.hidden = true; lockScroll(false); if (cartOpener) { cartOpener.setAttribute('aria-expanded', 'false'); cartOpener.focus(); } }
  function lineQty(key) { return $$('.qty').filter(function (g) { var i = g.querySelector('.qty__input'); return i && i.dataset.key === key; }); }
  function changeLine(key, qty) {
    var groups = lineQty(key), finished = false;
    var done = function () { if (finished) return; finished = true; groups.forEach(function (g) { g.removeAttribute('aria-busy'); }); };
    groups.forEach(function (g) { g.setAttribute('aria-busy', 'true'); });
    setTimeout(done, 15000); /* filet de sécurité : l'indicateur ne reste jamais bloqué */
    return fetchJSON(C.routes.cartChange, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: key, quantity: qty }) })
      .then(function () { if ($('[data-cart-page]')) { location.reload(); return; } return refreshCart(); }).catch(function (e) { live((e && e.description) || S.error); }).then(done, done);
  }
  document.addEventListener('click', function (e) {
    var l = e.target.closest('[data-cart-link]');
    if (l && C.cartType === 'drawer' && drawer && !$('[data-cart-page]')) { e.preventDefault(); openCart(l); return; }
    if (e.target.closest('[data-close-cart]')) { closeCart(); return; }
    var q = e.target.closest('[data-qty]');
    if (q) { if (q.closest('.qty[aria-busy="true"]')) return; var inp = $('.qty__input', q.parentNode), n = Math.max(0, (parseInt(inp.value, 10) || 0) + parseInt(q.dataset.qty, 10)); changeLine(q.dataset.key, n); return; }
    var r = e.target.closest('[data-remove]'); if (r) changeLine(r.dataset.remove, 0);
  });
  document.addEventListener('change', function (e) { var i = e.target; if (i.matches && i.matches('.qty__input[data-key]') && !i.closest('.qty[aria-busy="true"]')) changeLine(i.dataset.key, Math.max(0, parseInt(i.value, 10) || 0)); });
  /* Note de commande du tiroir : enregistrée dans le panier à la saisie */
  var noteT;
  document.addEventListener('input', function (e) {
    if (!e.target.matches || !e.target.matches('[data-cart-note]')) return;
    var v = e.target.value; clearTimeout(noteT);
    noteT = setTimeout(function () { fetchJSON((C.routes.cart || '/cart') + '/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ note: v }) }).catch(function () { /* la note sera quand même envoyée avec le formulaire */ }); }, 500);
  });
  /* Piège de focus dans le drawer */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !drawer || drawer.hidden) return;
    var f = $$('a[href],button:not([disabled]),input', $('#cart-drawer-inner')); if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* ---------- Page produit ---------- */
  $$('[data-product-section]').forEach(function (sec) {
    var form = $('[data-product-form]', sec), data = $('[data-variants]', sec), btn = $('[data-add-to-cart]', sec), sticky = $('[data-sticky-atc]', sec), err = $('[data-product-error]', sec);
    var variants = data ? JSON.parse(data.textContent) : [];
    function setBtn(v) {
      var label = v && v.available ? S.addToCart : S.soldOut;
      [btn, $('[data-sticky-btn]', sec)].forEach(function (b) { if (b) { b.disabled = !(v && v.available); b.textContent = label; } });
    }
    /* Abonnements : radio -> input caché selling_plan, prix du plan selon la variante */
    function syncPlan(v) {
      var h = $('[data-selling-plan]', sec); if (!h) return;
      v = v || variants.filter(function (x) { return String(x.id) === $('[data-variant-id]', sec).value; })[0]; if (!v) return;
      $$('[data-plan-label]', sec).forEach(function (l) { var id = l.dataset.planLabel, pr = v.plans && v.plans[id]; l.hidden = !pr; if (pr) $('[data-plan-price]', l).textContent = pr; });
      var c = $('[data-plan-option]:checked', sec); if (c && c.closest('[hidden]')) { c.checked = false; c = null; }
      h.value = c ? c.value : ''; h.disabled = !h.value;
      var one = $('[data-plan-option][value=""]', sec); if (one) $('.selling-plans__price', one.parentNode).textContent = v.price;
      var cur = $('[data-price] .price__current', sec); if (cur) cur.textContent = h.value ? v.plans[h.value] : v.price;
    }
    function selected() { return $$('[data-option-index]', sec).map(function (fs) { var c = $('input:checked', fs); return c ? c.value : null; }); }
    function onVariant() {
      var sel = selected(), v = variants.filter(function (x) { return x.options.every(function (o, i) { return o === sel[i]; }); })[0];
      setBtn(v); if (!v) return;
      var vid = $('[data-variant-id]', sec); vid.value = v.id; vid.dispatchEvent(new Event('change', { bubbles: true })); // Shop Pay Installments suit l'input id
      var p = $('[data-price]', sec); if (p) p.innerHTML = '<div class="price' + (v.compare ? ' price--sale' : '') + '">' + (v.compare ? '<s class="price__compare">' + v.compare + '</s>' : '') + '<span class="price__current">' + v.price + '</span>' + (v.unit || '') + '</div>';
      var sp = $('[data-sticky-price]', sec); if (sp) sp.textContent = v.price;
      var pk = $('[data-pickup]', sec); if (pk) fetch(root + 'variants/' + v.id + '/?section_id=pickup-availability').then(function (r) { return r.text(); }).then(function (t) { var n = new DOMParser().parseFromString(t, 'text/html').querySelector('.pickup'); pk.innerHTML = n ? n.outerHTML : ''; }).catch(function () { pk.innerHTML = ''; });
      syncPlan(v);
      if (history.replaceState) history.replaceState(null, '', '?variant=' + v.id);
      if (v.media) { var s = $('[data-media-id="' + v.media + '"]', sec); if (s && s.parentNode.scrollTo) s.parentNode.scrollTo({ left: s.offsetLeft - s.parentNode.offsetLeft, behavior: 'smooth' }); }
      live(v.price);
    }
    sec.addEventListener('change', function (e) { if (e.target.closest('[data-option-index]')) onVariant(); else if (e.target.matches('[data-plan-option]')) syncPlan();
      else if (e.target.matches('[data-recipient-toggle]')) { var rf = $('[data-recipient-fields]', sec), off = $('[data-recipient-offset]', sec); rf.hidden = rf.disabled = !e.target.checked; if (off) off.value = new Date().getTimezoneOffset(); }
    });
    sec.addEventListener('click', function (e) {
      var b = e.target.closest('[data-qty-product]'); if (!b) return;
      var i = $('[data-qty-input]', sec); i.value = Math.max(1, (parseInt(i.value, 10) || 1) + parseInt(b.dataset.qtyProduct, 10));
    });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); err.hidden = true; var all = [btn, $('[data-sticky-btn]', sec)];
      var bad = $$('[data-recipient-fields]:not([disabled]) input, [data-recipient-fields]:not([disabled]) textarea', sec).filter(function (f) { return !f.checkValidity(); })[0];
      if (bad) { bad.reportValidity(); bad.focus(); return; }
      all.forEach(function (b) { if (b) { b.disabled = true; b.setAttribute('aria-busy', 'true'); } });
      var item = { id: parseInt($('[data-variant-id]', sec).value, 10), quantity: parseInt($('[data-qty-input]', sec).value, 10) || 1 }, plan = $('[data-selling-plan]', sec);
      if (plan && !plan.disabled && plan.value) item.selling_plan = parseInt(plan.value, 10);
      new FormData(form).forEach(function (val, k) { var m = k.match(/^properties\[(.+)\]$/); if (m && val !== '') (item.properties = item.properties || {})[m[1]] = val; }); // carte cadeau : destinataire
      fetchJSON(C.routes.cartAdd, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [item] }) })
        .then(function () { return refreshCart(); })
        .then(function () { live(S.added); if (C.cartType === 'drawer' && drawer) openCart(btn); else location.href = C.routes.cart; })
        .catch(function (x) { err.textContent = (x && (x.description || x.message)) || S.error; err.hidden = false; })
        .then(function () { all.forEach(function (b) { if (b) b.removeAttribute('aria-busy'); }); onVariant(); });
    });
    /* Sticky add-to-cart : visible quand le bouton principal a quitté l'écran (mobile) */
    if (sticky && btn && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { var x = en[0]; sticky.hidden = !(x.boundingClientRect.top < 0 && !x.isIntersecting); }).observe(btn);
    }
  });

  /* Exécute une tâche non urgente quand le navigateur est disponible (évite de bloquer le premier affichage) */
  var idle = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 2500 }); } : function (f) { setTimeout(f, 300); };
  /* Défilement automatique lent d'une liste en carrousel : la boucle ne tourne que lorsque la liste est visible ;
     aucune lecture de mise en page par image (largeur mesurée au redimensionnement) ; pause au survol / focus / toucher ; désactivé si mouvement réduit */
  function autoScroll(list) {
    if (!list || list._auto || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    list._auto = true;
    var SPEED = 22, PAUSE_END = 1800, pos = list.scrollLeft, max = 0, last = 0, wait = 0, paused = false, visible = false, running = false, resumeT;
    var measure = function () { max = list.scrollWidth - list.clientWidth; };
    var holdSnap = function (on) { list.style.scrollSnapType = on ? 'none' : ''; list.style.scrollBehavior = on ? 'auto' : ''; };
    var step = function (t) {
      if (paused || !visible || max <= 2) { running = false; last = 0; return; }
      requestAnimationFrame(step);
      var dt = last ? Math.min(t - last, 64) : 0; last = t;
      if (wait > 0) { wait -= dt; if (wait <= 0) { pos = 0; list.scrollLeft = 0; } return; }
      pos += SPEED * dt / 1000;
      if (pos >= max) { pos = max; list.scrollLeft = max; wait = PAUSE_END; return; }
      list.scrollLeft = pos;
    };
    var kick = function () { if (running || paused || !visible || max <= 2) return; running = true; last = 0; holdSnap(true); requestAnimationFrame(step); };
    var pause = function () { paused = true; clearTimeout(resumeT); holdSnap(false); };
    var resume = function (delay) { clearTimeout(resumeT); resumeT = setTimeout(function () { pos = list.scrollLeft; measure(); paused = false; kick(); }, delay); };
    list.addEventListener('mouseenter', pause); list.addEventListener('mouseleave', function () { resume(400); });
    list.addEventListener('focusin', pause); list.addEventListener('focusout', function () { resume(800); });
    list.addEventListener('touchstart', pause, { passive: true }); list.addEventListener('touchend', function () { resume(3500); }, { passive: true });
    list.addEventListener('wheel', function () { pause(); resume(3500); }, { passive: true });
    list._autoHold = function (ms) { pause(); resume(ms); };
    if (window.ResizeObserver) new ResizeObserver(function () { measure(); kick(); }).observe(list); else window.addEventListener('resize', measure);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) { measure(); kick(); } }).observe(list);
  }
  /* Recommandations produits (chargées à l'approche de l'écran) */
  $$('[data-recs]').forEach(function (el) {
    var go = function () {
      fetch(el.dataset.url).then(function (r) { return r.text(); }).then(function (t) { var n = parse(t).querySelector('[data-recs]'); if (n && n.innerHTML.trim()) { el.innerHTML = n.innerHTML; idle(function () { autoScroll(el.querySelector('.product-list--carousel')); }); } });
    };
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '300px' }); io.observe(el); } else go();
  });

  /* ---------- Filtres collection ---------- */
  var pgOpener = null;
  /* Panneau filtres ouvert en tiroir (position fixe) : piège du focus + verrouillage du scroll */
  function pgDrawer() { var p = $('.pg__filters.is-open .pg__filters-panel'); return p && getComputedStyle(p).position === 'fixed' ? p : null; }
  function closeFilters() {
    var open = $('.pg__filters.is-open'); if (!open) return;
    open.classList.remove('is-open'); lockScroll(false);
    $$('[data-open-filters]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (pgOpener) { pgOpener.focus(); pgOpener = null; }
  }
  function submitPg(f) { $$('input', f).forEach(function (i) { if ((i.type === 'number' || i.type === 'text') && !i.value) i.disabled = true; }); f.submit(); }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open-filters]');
    if (o) {
      var f = $('[data-pg-form]');
      if (f.classList.contains('is-open')) { closeFilters(); return; }
      f.classList.add('is-open'); o.setAttribute('aria-expanded', 'true');
      var d = pgDrawer();
      if (d) { pgOpener = o; lockScroll(true); setTimeout(function () { focusFirst(d); }, 50); }
      else { var first = $('summary', f); if (first) first.focus(); }
    }
    if (e.target.closest('[data-close-filters]') && !e.target.closest('button[type=submit]')) closeFilters();
  });
  $$('[data-pg-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); submitPg(f); });
    var auto = debounce(function () { submitPg(f); }, 500);
    f.addEventListener('change', function (e) { if (e.target.type === 'range') return; if (innerWidth >= 990 && !f.closest('.pg--drawer')) auto(); });
    /* Curseur de prix double, synchronisé avec les champs (seuls les champs sont envoyés) */
    $$('[data-price-range]', f).forEach(function (w) {
      var box = $('[data-range]', w), lo = $('[data-range-lo]', w), hi = $('[data-range-hi]', w), nLo = $('[data-price-lo]', w), nHi = $('[data-price-hi]', w), max = +lo.max || 1;
      function paint() { box.style.setProperty('--lo', (lo.value / max * 100) + '%'); box.style.setProperty('--hi', (hi.value / max * 100) + '%'); }
      function fromRange(e) {
        if (+lo.value > +hi.value) { if (e.target === lo) lo.value = hi.value; else hi.value = lo.value; }
        nLo.value = +lo.value > 0 ? lo.value : ''; nHi.value = +hi.value < max ? hi.value : ''; paint();
      }
      function fromFields() { lo.value = nLo.value || 0; hi.value = nHi.value || max; paint(); }
      lo.addEventListener('input', fromRange); hi.addEventListener('input', fromRange);
      lo.addEventListener('change', function () { nLo.dispatchEvent(new Event('change', { bubbles: true })); });
      hi.addEventListener('change', function () { nHi.dispatchEvent(new Event('change', { bubbles: true })); });
      nLo.addEventListener('input', fromFields); nHi.addEventListener('input', fromFields);
      box.hidden = false; paint();
    });
  });

  /* ---------- Page avis : filtres + "Voir plus" / pagination classique ---------- */
  $$('[data-reviews]').forEach(function (sec) {
    var items = $$('.review', sec), per = parseInt(sec.dataset.perPage, 10) || 8, mode = sec.dataset.mode, page = 1,
        pager = $('[data-rv-pager]', sec), status = $('[data-rv-status]', sec), empty = $('[data-rv-empty]', sec),
        f = { rating: 0, type: '', date: 0 };
    function matches() {
      var now = Date.now() / 1000;
      return items.filter(function (li) {
        return (!f.rating || +li.dataset.rating >= f.rating) && (!f.type || li.dataset.type === f.type) && (!f.date || (+li.dataset.ts && now - +li.dataset.ts <= f.date * 86400));
      });
    }
    function render() {
      var m = matches(), total = m.length, pages = Math.ceil(total / per) || 1; page = Math.min(page, pages);
      var from = mode === 'classic' ? (page - 1) * per : 0, to = mode === 'classic' ? page * per : page * per;
      items.forEach(function (li) { li.hidden = true; });
      m.slice(from, to).forEach(function (li) { li.hidden = false; });
      if (empty) empty.hidden = total > 0;
      /* Statut : « Showing 9–16 of 30 » en mode classique, « Showing 16 of 30 » en Load more */
      var shown = Math.min(to, total); if (mode === 'classic' && total) shown = (from + 1) + '–' + shown;
      if (status) status.textContent = (sec.dataset.tShowing || '').replace('__S__', shown).replace('__T__', total);
      pager.innerHTML = '';
      /* Mêmes pilules que snippets/pagination.liquid ; le focus suit la navigation (page courante, ou 1er avis chargé) */
      var ul = document.createElement('ul'); ul.className = 'pagination__list'; ul.setAttribute('role', 'list');
      var pill = function (label, fn, cls) { var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = 'pagination__item' + (cls || ''); b.textContent = label; b.onclick = fn; li.appendChild(b); ul.appendChild(li); return b; };
      if (mode === 'classic' && pages > 1) {
        for (var i = 1; i <= pages; i++) { (function (n) { var b = pill(n, function () { page = n; render(); var c = $('[aria-current]', pager); if (c) c.focus(); }); b.setAttribute('aria-label', (pager.dataset.tPage || '').replace('__N__', n)); if (n === page) b.setAttribute('aria-current', 'page'); })(i); }
        pager.appendChild(ul);
      } else if (mode !== 'classic' && to < total) {
        pill(sec.dataset.tMore, function () { var first = page * per; page++; render(); var n = matches()[first]; if (n) { n.tabIndex = -1; n.focus(); } }, ' pagination__more');
        pager.appendChild(ul);
      }
    }
    sec.addEventListener('change', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-rf'); if (!k) return;
      f[k] = (k === 'type') ? e.target.value : parseInt(e.target.value, 10) || 0; page = 1; render();
    });
    render();
  });
  /* ---------- Avis : "Lire la suite" (texte coupé à 4 lignes) + lightbox <dialog> ---------- */
  function clampCheck(root) {
    var todo = [];
    $$('[data-rv-body]', root).forEach(function (b) {
      var btn = b.nextElementSibling; if (!btn || !btn.hasAttribute('data-rv-more') || b.classList.contains('is-expanded')) return;
      todo.push([btn, !!(b.offsetParent && b.scrollHeight > b.clientHeight + 1)]);
    });
    todo.forEach(function (t) { t[0].hidden = !t[1]; }); // écritures après toutes les lectures : pas de mise en page forcée en boucle
  }
  idle(function () { clampCheck(document); });
  document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('[data-reviews]')) clampCheck(document); });
  document.addEventListener('click', function (e) {
    var more = e.target.closest && e.target.closest('[data-rv-more]');
    if (more) {
      var body = more.previousElementSibling, open = body.classList.toggle('is-expanded');
      more.setAttribute('aria-expanded', open); more.textContent = open ? (more.dataset.less || more.textContent) : (more.dataset.more || more.textContent);
      return;
    }
    if (e.target.closest && e.target.closest('[data-reviews] [data-rv-pager]')) { setTimeout(function () { clampCheck(document); }); return; }
    var opener = e.target.closest && e.target.closest('[data-lightbox]');
    if (opener) {
      var dlg = $('[data-lightbox-dialog]', opener.closest('section') || document); if (!dlg || !dlg.showModal) return;
      var img = $('img', dlg); img.src = opener.dataset.lightbox; img.alt = opener.dataset.lightboxAlt || '';
      dlg._opener = opener; dlg.showModal(); $('[data-lightbox-close]', dlg).focus();
      return;
    }
    var d = e.target.closest && e.target.closest('[data-lightbox-dialog]');
    if (d && (e.target === d || e.target.closest('[data-lightbox-close]'))) d.close();
  });
  $$('[data-lightbox-dialog]').forEach(function (d) {
    d.addEventListener('close', function () { if (d._opener) d._opener.focus(); });
  });
  var rvResize; window.addEventListener('resize', function () { clearTimeout(rvResize); rvResize = setTimeout(function () { clampCheck(document); }, 200); });
  /* ---------- Carte interactive (chargée seulement au clic) ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-map-load]'); if (!a) return;
    e.preventDefault();
    var box = a.closest('[data-map]'), f = document.createElement('iframe');
    f.src = a.getAttribute('data-map-load'); f.title = a.getAttribute('data-map-title') || '';
    f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.setAttribute('allowfullscreen', '');
    box.innerHTML = ''; box.appendChild(f); f.focus();
  });

  /* ---------- Reveal au scroll (data-reveal → .is-revealed) ---------- */
  function revealAll(root) { $$('[data-reveal]', root).forEach(function (el) { el.classList.add('is-revealed'); }); }
  if (!('IntersectionObserver' in window) || document.documentElement.classList.contains('reduce-motion') || (window.Shopify && Shopify.designMode)) revealAll(document);
  else {
    var ro = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-revealed'); ro.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(function (el) { ro.observe(el); });
  }
  document.addEventListener('shopify:section:load', function (e) { revealAll(e.target); });

  /* ---------- En-tête transparent : solide dès que le hero passe sous l'en-tête ---------- */
  var th = document.querySelector('.site-header--transparent');
  var hero = document.querySelector('#MainContent > .shopify-section:first-child .banner');
  if (th && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { th.classList.toggle('is-solid', !en[0].isIntersecting); }, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
  }
  /* ---------- Menu : le lien actif suit la section visible (accueil) ---------- */
  (function () {
    if (!('IntersectionObserver' in window)) return;
    var links = [].slice.call(document.querySelectorAll('.site-header .nav__link, .mobile-menu a'));
    var path = function (a) { return a.pathname.replace(/^\/[a-z]{2}(-[a-z]{2})?(?=\/|$)/i, '').replace(/\/$/, '') || '/'; };
    var KEY = { '/': 'home', '/collections/all': 'treatments', '/collections': 'rituals' };
    var SEL = { home: '.banner', treatments: '.treatments', rituals: '.ritual', stories: '.guest-stories', location: '.location' };
    var keyOf = function (a) {
      if (a.hash && document.querySelector(a.hash)) return a.hash;
      var p = path(a);
      if (/\/pages\/reviews/.test(p)) return 'stories';
      if (/\/pages\/contact/.test(p)) return 'location';
      return KEY[p];
    };
    var map = links.map(function (a) { return { a: a, k: keyOf(a) }; }).filter(function (m) { return m.k; });
    var home = map.filter(function (m) { return m.k === 'home' && path(m.a) === path(location) && !m.a.hash; })[0];
    if (!home || path(location) !== '/') return;
    var set = function (k) {
      map.forEach(function (m) { if (m.k === k) m.a.setAttribute('aria-current', 'page'); else m.a.removeAttribute('aria-current'); });
    };
    var cur = 'home', io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting && x.target._spy !== cur) { var k = x.target._spy; if (map.some(function (m) { return m.k === k; })) { cur = k; set(k); } } });
    }, { rootMargin: '-35% 0px -60% 0px' });
    var seen = false;
    Object.keys(SEL).forEach(function (k) { var el = document.querySelector('#MainContent ' + SEL[k]); if (el) { el._spy = k; io.observe(el); seen = true; } });
    map.forEach(function (m) { if (m.k.charAt(0) === '#') { var el = document.querySelector(m.k); if (el) { el._spy = m.k; io.observe(el); } } });
    if (seen) set('home');
  })();

  /* ---------- Fiche produit : fenêtre de détails (<dialog>) ---------- */
  document.addEventListener('click', function (e) {
    var o = e.target.closest && e.target.closest('[data-open-dialog]');
    if (o) { var d = document.getElementById(o.getAttribute('data-open-dialog')); if (d && d.showModal) d.showModal(); return; }
    var x = e.target.closest && e.target.closest('[data-close-dialog]');
    if (x) { var p = x.closest('dialog'); if (p) p.close(); return; }
    if (e.target.matches && e.target.matches('dialog.product__dialog')) e.target.close();
  });

  /* ---------- Carrousel de produits : flèches + glisser à la souris ---------- */
  [].forEach.call(document.querySelectorAll('[data-carousel]'), function (list) {
    var head = list.parentNode.querySelector('[data-carousel-nav]');
    var prev = head && head.querySelector('[data-carousel-prev]'), next = head && head.querySelector('[data-carousel-next]');
    var step = function () { return Math.max(list.clientWidth * 0.8, 160); };
    var update = function () {
      var max = list.scrollWidth - list.clientWidth - 2;
      if (head) head.hidden = max <= 0;
      if (prev) prev.disabled = list.scrollLeft <= 2;
      if (next) next.disabled = list.scrollLeft >= max;
    };
    if (prev) prev.addEventListener('click', function () { if (list._autoHold) list._autoHold(4000); list.scrollBy({ left: -step() }); });
    if (next) next.addEventListener('click', function () { if (list._autoHold) list._autoHold(4000); list.scrollBy({ left: step() }); });
    list.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    list.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { list.scrollBy({ left: step() }); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { list.scrollBy({ left: -step() }); e.preventDefault(); }
    });
    var down = false, moved = false, x0 = 0, s0 = 0;
    list.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = list.scrollLeft; });
    window.addEventListener('pointermove', function (e) {
      if (!down) return; var dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; list.classList.add('is-dragging'); }
      if (moved) list.scrollLeft = s0 - dx;
    });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; if (moved) { list.classList.remove('is-dragging'); } });
    update();
    idle(function () { autoScroll(list); });
  });

  /* ---------- Fiche produit : "Retour" revient à la page précédente si elle vient de la boutique ---------- */
  var backLink = document.querySelector('[data-back-link]');
  if (backLink) backLink.addEventListener('click', function (e) {
    try { if (history.length > 1 && document.referrer && new URL(document.referrer).origin === location.origin) { e.preventDefault(); history.back(); } } catch (err) { /* lien de repli */ }
  });

  /* ---------- Bande de réassurance sous le hero : défile en continu (mobile, ou ordinateur si plusieurs lignes) ---------- */
  [].forEach.call(document.querySelectorAll('.trust .trust-badges'), function (ul) {
    var wrap = ul.parentNode, clones = [], t;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function clear() { clones.forEach(function (c) { c.remove(); }); clones = []; wrap.classList.remove('is-marquee'); }
    function evaluate() {
      clear();
      var items = [].slice.call(ul.children);
      if (items.length < 2) return;
      var mobile = matchMedia('(max-width: 749px)').matches;
      var wrapped = items.some(function (li) { return li.offsetTop !== items[0].offsetTop; });
      if (!mobile && !wrapped) return;
      items.forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', ''); ul.appendChild(c); clones.push(c); });
      ul.style.setProperty('--marquee-s', Math.max(items.length * 8, 28) + 's');
      wrap.classList.add('is-marquee');
    }
    evaluate();
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(evaluate, 200); });
    var pt; ul.addEventListener('touchstart', function () { wrap.classList.add('is-paused'); clearTimeout(pt); }, { passive: true });
    ul.addEventListener('touchend', function () { clearTimeout(pt); pt = setTimeout(function () { wrap.classList.remove('is-paused'); }, 2500); }, { passive: true });
  });

  /* ---------- Sélecteurs en pilule : un clic sur la flèche ou les marges ouvre la liste ---------- */
  var pickWasOpen = false;
  document.addEventListener('pointerdown', function (e) {
    var pill = e.target.closest && e.target.closest('.select-premium');
    var sel = pill && pill.querySelector('select');
    try { pickWasOpen = !!(sel && sel.matches(':open')); } catch (err) { pickWasOpen = false; }
  }, true);
  document.addEventListener('click', function (e) {
    var pill = e.target.closest && e.target.closest('.select-premium');
    if (!pill || e.target.closest('select, option')) return;
    var sel = pill.querySelector('select'); if (!sel || sel.disabled) return;
    sel.focus();
    if (pickWasOpen) return; /* la liste était ouverte : ce clic la ferme */
    try { if (sel.showPicker) sel.showPicker(); } catch (err) { /* non pris en charge */ }
  });

  /* ---------- Sélecteurs en pilule : marque les libellés trop longs (fondu avant la flèche) ---------- */
  function markClipped() {
    // Lectures groupées avant toute écriture : une seule mise en page forcée au lieu d'une par liste
    var list = $$('.select-premium select');
    var clipped = list.map(function (s) { return s.scrollWidth > s.clientWidth + 1; });
    list.forEach(function (s, i) { if (clipped[i]) s.setAttribute('data-clipped', ''); else s.removeAttribute('data-clipped'); });
  }
  idle(markClipped);
  window.addEventListener('resize', markClipped);
  document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('.select-premium')) markClipped(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(markClipped);
})();
