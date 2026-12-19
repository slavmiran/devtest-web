/* Only the active chapter participates in layout. Drawers keep the underlying chapter. */
(function () {
    'use strict';
    const main = document.getElementById('main');
    const pages = new Map([...main.querySelectorAll(':scope > [data-view]')].map(el => [el.id, el]));
    const aliases = new Map([['private', 'services'], ['community/published', 'community/growth']]);
    const homeTitle = document.title;
    let current;
    function title() {
        document.title = current.id === 'top' ? homeTitle : current.querySelector('h1').textContent + ' · DevTestHub';
    }
    function resolveHash(raw) {
        let hash = raw;
        let anchor = null;
        if (aliases.has(hash)) hash = aliases.get(hash);
        if (!pages.has(hash) && hash.includes('/')) {
            const parts = hash.split('/');
            while (parts.length > 1 && !pages.has(parts.join('/'))) {
                anchor = parts.pop();
            }
            if (pages.has(parts.join('/'))) hash = parts.join('/');
            else anchor = null;
        }
        if (!pages.has(hash)) {
            const el = document.getElementById(hash);
            const chapter = el && el.closest('#main > [data-view]');
            if (chapter && pages.has(chapter.id)) {
                anchor = hash;
                hash = chapter.id;
            }
        }
        return { hash, anchor };
    }
    function navigate() {
        const resolved = resolveHash(location.hash.slice(1));
        let hash = resolved.hash;
        const anchor = resolved.anchor;
        if (aliases.has(location.hash.slice(1))) {
            history.replaceState(null, '', location.pathname + location.search + '#' + hash);
        }
        if (current && ['account', 'order', 'language', 'guide', 'main'].includes(hash)) return;
        const next = pages.get(hash) || pages.get('top');
        const same = current === next;
        if (!same) {
            const wasOpen = Boolean(current);
            current?.removeAttribute('data-current');
            next.setAttribute('data-current', '');
            main.setAttribute('data-ready', '');
            current = next;
            document.querySelectorAll('.desktop-nav a').forEach(link => {
                const parent = current.id === 'build' ? 'community' : current.id.split('/')[0];
                if (link.hash === '#' + parent || (parent === 'knowledge' && link.hash === '#knowledge')) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
            title();
            if (wasOpen && !anchor) {
                const heading = next.querySelector('h1');
                heading.tabIndex = -1;
                heading.focus({preventScroll: true});
            }
            if (!anchor) window.scrollTo({top: 0, behavior: 'instant'});
            if (next.id === 'knowledge/play-market' && typeof window.__initPlayMarketGuide === 'function') {
                window.__initPlayMarketGuide();
            }
        }
        if (anchor) {
            const target = document.getElementById(anchor);
            if (target) {
                requestAnimationFrame(() => {
                    target.scrollIntoView({ behavior: same ? 'smooth' : 'instant', block: 'start' });
                });
            }
        }
    }
    function openFaqItem(id) {
        const item = document.querySelector('#faq [data-faq-id="' + id + '"]');
        if (!item) return;
        if (location.hash !== '#faq') location.hash = '#faq';
        else navigate();
        item.open = true;
        item.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
    document.addEventListener('click', event => {
        const trigger = event.target.closest('[data-faq-target]');
        if (!trigger) return;
        event.preventDefault();
        openFaqItem(trigger.dataset.faqTarget);
    });
    navigate();
    window.addEventListener('hashchange', navigate);
    window.addEventListener('language-changed', title);
})();

(function () {
    'use strict';
    var box = document.getElementById('community-ack');
    var actions = document.getElementById('community-actions');
    var wait = document.getElementById('community-wait');
    if (!box || !actions || !wait) return;
    var key = 'dth.community.ack.v5';
    function stored() {
        try { return localStorage.getItem(key) === '1'; }
        catch (_) { return false; }
    }
    function paint(open) {
        box.checked = open;
        wait.hidden = open;
        actions.querySelectorAll('a').forEach(function (link) {
            link.classList.toggle('is-locked', !open);
            link.setAttribute('aria-disabled', open ? 'false' : 'true');
            if (open) link.removeAttribute('tabindex');
            else link.tabIndex = -1;
        });
    }
    paint(stored());
    actions.addEventListener('click', function (event) {
        var link = event.target.closest('a');
        if (link && link.classList.contains('is-locked')) event.preventDefault();
    });
    box.addEventListener('change', function () {
        var open = box.checked;
        try {
            if (open) localStorage.setItem(key, '1');
            else localStorage.removeItem(key);
        } catch (_) {}
        paint(open);
        if (open) {
            var first = actions.querySelector('a');
            if (first) first.focus();
        }
    });
})();
