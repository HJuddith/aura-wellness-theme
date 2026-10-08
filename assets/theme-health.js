/* Aura Wellness — widget "Santé du thème" (éditeur de thème uniquement).
 * ESTIMATION côté navigateur sur la page affichée dans l'aperçu : ce n'est PAS un audit Lighthouse. */
(function () {
  var el = document.getElementById('aura-health'); if (!el) return;
  function run() {
    var d = el.dataset, host = location.hostname, third = [], theme = 0, jsKb = 0;
    Array.prototype.forEach.call(document.scripts, function (s) {
      if (!s.src) return;
      try { var u = new URL(s.src); if (u.hostname !== host && !/cdn\.shopify\.com|shopifycloud\.com|shopify\.com/.test(u.hostname)) third.push(u.hostname); } catch (e) {}
    });
    (performance.getEntriesByType('resource') || []).forEach(function (r) { if (r.initiatorType === 'script' && /theme(-health)?\.js/.test(r.name)) jsKb += (r.encodedBodySize || 0) / 1024; });
    var imgs = Array.prototype.slice.call(document.images), noLazy = imgs.filter(function (i, n) { return n > 2 && i.getAttribute('loading') !== 'lazy' && !i.closest('.banner'); }).length,
        noAlt = imgs.filter(function (i) { return !i.hasAttribute('alt'); }).length,
        used = new Set(Array.prototype.map.call(document.querySelectorAll('.shopify-section'), function (n) { return n.id.replace(/^shopify-section-(template--\d+__)?/, ''); })).size,
        budget = parseInt(d.jsBudget, 10) || 50, over = jsKb > budget;
    var score = Math.max(0, 100 - third.length * 7 - noLazy * 2 - noAlt - (over ? 15 : 0)), msgs = [];
    if (third.length) msgs.push(d.tScripts.replace('__N__', third.length));
    if (noLazy) msgs.push(d.tImages.replace('__N__', noLazy));
    if (noAlt) msgs.push(d.tAlt.replace('__N__', noAlt));
    el.innerHTML = '<h4>' + d.tTitle + '</h4><div class="score">' + score + '/100</div><div>' + d.tScore + '</div><div>' + d.tSections + ' ' + used + ' / ' + d.sectionsAvailable + '</div>' +
      '<div>JS thème : ' + jsKb.toFixed(1) + ' KB / ' + budget + ' KB</div>' +
      (msgs.length ? '<ul><li>' + msgs.join('</li><li>') + '</li></ul><div>' + d.tTips + '</div>' : '<div>' + d.tOk + '</div>');
  }
  if (document.readyState === 'complete') run(); else addEventListener('load', function () { setTimeout(run, 500); });
  document.addEventListener('shopify:section:load', function () { setTimeout(run, 300); });
})();
