/* Aura Wellness — theme.js
 * JavaScript vanilla, aucune dépendance. Budget : < 50 KB (non minifié < 25 KB en pratique).
 * Modules : menu mobile + mega menu, palette visiteur, recherche prédictive (+historique),
 * panier (AJAX + drawer), page produit (variantes, sticky ATC), filtres collection, avis, recommandations.
 */
(function () {
  'use strict';
  var C = window.auraConfig || { routes: {}, strings: {} };
  var S = C.strings || {};
  var root = (window.Shopify && Shopify.routes && Shopify.routes.root) || '/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var html = document.documentElement;
  function live(m) { var l = $('#aura-live'); if (l) { l.textContent = ''; setTimeout(function () { l.textContent = m; }, 50); } }
  function debounce(fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); }; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function lockScroll(on) { document.body.style.overflow = on ? 'hidden' : ''; }
  function parse(htmlStr) { return new DOMParser().parseFromString(htmlStr, 'text/html'); }

  /* ---------- Menu mobile ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toggle-menu]');
    if (t) {
      var m = $('#mobile-menu'), open = m.hidden;
      m.hidden = !open; t.setAttribute('aria-expanded', open);
      return;
    }
    /* Mega menu : bouton chevron (clavier / tactile) */
    var tg = e.target.closest('.nav__toggle');
    $$('.nav__item.is-open').forEach(function (li) { if (!tg || li !== tg.parentNode) { li.classList.remove('is-open'); var b = $('.nav__toggle', li); if (b) b.setAttribute('aria-expanded', 'false'); } });
    if (tg) { var li = tg.parentNode, o = li.classList.toggle('is-open'); tg.setAttribute('aria-expanded', o); }
    /* Palette visiteur */
    var st = e.target.closest('[data-scheme-toggle]'), menu = $('#scheme-menu');
    if (st && menu) { menu.hidden = !menu.hidden; st.setAttribute('aria-expanded', !menu.hidden); }
    else if (menu && !e.target.closest('#scheme-menu')) { menu.hidden = true; }
    var sc = e.target.closest('[data-scheme-choice]');
    if (sc) { var id = sc.getAttribute('data-scheme-choice'); html.setAttribute('data-vs', id); store('aura-scheme', id); menu.hidden = true; live(sc.textContent.trim()); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    $$('.nav__item.is-open').forEach(function (li) { li.classList.remove('is-open'); });
    var sm = $('#scheme-menu'); if (sm) sm.hidden = true;
    closeSearch(); closeCart(); closeFilters();
  });
  /* Sélecteurs langue / pays : soumission automatique */
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el.matches || !el.matches('[data-autosubmit]')) return;
    if (el.closest('.localization-form')) { el.form.submit(); return; }
    var f = document.getElementById(el.getAttribute('form')); if (f) submitPg(f);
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
  function openCart(btn) { if (!drawer) return; cartOpener = btn; drawer.hidden = false; lockScroll(true); var f = $('button,a,input', $('#cart-drawer-inner')); if (f) f.focus(); }
  function closeCart() { if (!drawer || drawer.hidden) return; drawer.hidden = true; lockScroll(false); if (cartOpener) cartOpener.focus(); }
  function changeLine(key, qty) {
    return fetchJSON(C.routes.cartChange, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: key, quantity: qty }) })
      .then(function () { if ($('[data-cart-page]')) { location.reload(); return; } return refreshCart(); }).catch(function (e) { live(e.description || S.error); });
  }
  document.addEventListener('click', function (e) {
    var l = e.target.closest('[data-cart-link]');
    if (l && C.cartType === 'drawer' && drawer && !$('[data-cart-page]')) { e.preventDefault(); openCart(l); return; }
    if (e.target.closest('[data-close-cart]')) { closeCart(); return; }
    var q = e.target.closest('[data-qty]');
    if (q) { var inp = $('.qty__input', q.parentNode), n = Math.max(0, (parseInt(inp.value, 10) || 0) + parseInt(q.dataset.qty, 10)); changeLine(q.dataset.key, n); return; }
    var r = e.target.closest('[data-remove]'); if (r) changeLine(r.dataset.remove, 0);
  });
  document.addEventListener('change', function (e) { var i = e.target; if (i.matches && i.matches('.qty__input[data-key]')) changeLine(i.dataset.key, Math.max(0, parseInt(i.value, 10) || 0)); });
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
    function selected() { return $$('[data-option-index]', sec).map(function (fs) { var c = $('input:checked', fs); return c ? c.value : null; }); }
    function onVariant() {
      var sel = selected(), v = variants.filter(function (x) { return x.options.every(function (o, i) { return o === sel[i]; }); })[0];
      setBtn(v); if (!v) return;
      $('[data-variant-id]', sec).value = v.id;
      var p = $('[data-price]', sec); if (p) p.innerHTML = '<div class="price' + (v.compare ? ' price--sale' : '') + '">' + (v.compare ? '<s class="price__compare">' + v.compare + '</s>' : '') + '<span class="price__current">' + v.price + '</span></div>';
      var sp = $('[data-sticky-price]', sec); if (sp) sp.textContent = v.price;
      if (history.replaceState) history.replaceState(null, '', '?variant=' + v.id);
      if (v.media) { var s = $('[data-media-id="' + v.media + '"]', sec); if (s && s.parentNode.scrollTo) s.parentNode.scrollTo({ left: s.offsetLeft - s.parentNode.offsetLeft, behavior: 'smooth' }); }
      live(v.price);
    }
    sec.addEventListener('change', function (e) { if (e.target.closest('[data-option-index]')) onVariant(); });
    sec.addEventListener('click', function (e) {
      var b = e.target.closest('[data-qty-product]'); if (!b) return;
      var i = $('[data-qty-input]', sec); i.value = Math.max(1, (parseInt(i.value, 10) || 1) + parseInt(b.dataset.qtyProduct, 10));
    });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); err.hidden = true; var all = [btn, $('[data-sticky-btn]', sec)];
      all.forEach(function (b) { if (b) { b.disabled = true; b.setAttribute('aria-busy', 'true'); } });
      var item = { id: parseInt($('[data-variant-id]', sec).value, 10), quantity: parseInt($('[data-qty-input]', sec).value, 10) || 1 };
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

  /* Recommandations produits (chargées à l'approche de l'écran) */
  $$('[data-recs]').forEach(function (el) {
    var go = function () {
      fetch(el.dataset.url).then(function (r) { return r.text(); }).then(function (t) { var n = parse(t).querySelector('[data-recs]'); if (n && n.innerHTML.trim()) el.innerHTML = n.innerHTML; });
    };
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '300px' }); io.observe(el); } else go();
  });

  /* ---------- Filtres collection ---------- */
  function closeFilters() { $$('.pg__filters.is-open').forEach(function (f) { f.classList.remove('is-open'); lockScroll(false); }); $$('[data-open-filters]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }
  function submitPg(f) { $$('input', f).forEach(function (i) { if ((i.type === 'number' || i.type === 'text') && !i.value) i.disabled = true; }); f.submit(); }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open-filters]');
    if (o) { var f = $('[data-pg-form]'); f.classList.add('is-open'); o.setAttribute('aria-expanded', 'true'); if (!f.closest('[data-mobile-filters=accordion]') || innerWidth > 989) lockScroll(true); var first = $('summary', f); if (first && innerWidth < 990) first.focus(); }
    if (e.target.closest('[data-close-filters]') && !e.target.closest('button[type=submit]')) closeFilters();
  });
  $$('[data-pg-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); submitPg(f); });
    var auto = debounce(function () { submitPg(f); }, 500);
    f.addEventListener('change', function () { if (innerWidth >= 990 && !f.closest('.pg--drawer')) auto(); });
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
      if (status) status.textContent = (sec.dataset.tShowing || '').replace('__S__', Math.min(to, total)).replace('__T__', total);
      pager.innerHTML = '';
      if (mode === 'classic' && pages > 1) {
        for (var i = 1; i <= pages; i++) { (function (n) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn--outline btn--small'; b.textContent = n; if (n === page) b.setAttribute('aria-current', 'true'); b.onclick = function () { page = n; render(); }; pager.appendChild(b); })(i); }
      } else if (mode !== 'classic' && to < total) {
        var l = document.createElement('button'); l.type = 'button'; l.className = 'btn btn--outline'; l.textContent = sec.dataset.tMore; l.onclick = function () { page++; render(); }; pager.appendChild(l);
      }
    }
    sec.addEventListener('change', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-rf'); if (!k) return;
      f[k] = (k === 'type') ? e.target.value : parseInt(e.target.value, 10) || 0; page = 1; render();
    });
    render();
  });
})();
