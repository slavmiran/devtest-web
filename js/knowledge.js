/* Knowledge hub: boot Play Market guide, locale, TOC active state. */
(function () {
  'use strict';

  function maybeInit() {
    var hash = String(location.hash || '').replace(/^#/, '');
    if (hash === 'knowledge/play-market' || hash.indexOf('knowledge/play-market/') === 0) {
      if (typeof window.__initPlayMarketGuide === 'function') {
        window.__initPlayMarketGuide();
      }
      if (window.PlayMarketI18n && typeof PlayMarketI18n.apply === 'function') {
        PlayMarketI18n.apply();
      }
      updateToc();
    }
  }

  function updateToc() {
    var hash = String(location.hash || '');
    var links = document.querySelectorAll('.kb-toc-link');
    if (!links.length) return;
    var activeId = '';
    if (hash.indexOf('/section-') !== -1) {
      activeId = hash.split('/').pop();
    }
    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      var id = href.split('/').pop();
      var on = activeId && id === activeId;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function spySections() {
    var chapter = document.getElementById('knowledge/play-market');
    if (!chapter || !chapter.hasAttribute('data-current')) return;
    var ids = ['section-ml', 'section-formula', 'section-vitals', 'section-aso', 'section-economy', 'section-framework'];
    var current = ids[0];
    var offset = 160;
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (!el) continue;
      var top = el.getBoundingClientRect().top;
      if (top - offset <= 0) current = ids[i];
    }
    var links = document.querySelectorAll('.kb-toc-link');
    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      var on = href.endsWith('/' + current) || href.endsWith('#' + current);
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('hashchange', maybeInit);
  window.addEventListener('scroll', function () {
    window.requestAnimationFrame(spySections);
  }, { passive: true });
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(maybeInit, 50);
    setTimeout(maybeInit, 300);
  });
})();
