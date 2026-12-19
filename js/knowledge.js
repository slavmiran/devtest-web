/* Knowledge hub: boot Play Market guide when chapter is shown. */
(function () {
  'use strict';

  function maybeInit() {
    var hash = String(location.hash || '').replace(/^#/, '');
    if (hash === 'knowledge/play-market' || hash.indexOf('knowledge/play-market/') === 0) {
      if (typeof window.__initPlayMarketGuide === 'function') {
        window.__initPlayMarketGuide();
      }
    }
  }

  window.addEventListener('hashchange', maybeInit);
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(maybeInit, 50);
    setTimeout(maybeInit, 300);
  });
})();
