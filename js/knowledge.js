/* Knowledge hub interactions: evidence filter + lightweight calculators. */
(function () {
    'use strict';

    function root() { return document.getElementById('knowledge/play-market'); }

    function applyFilter(level) {
        var guide = root();
        if (!guide) return;
        guide.querySelectorAll('.kb-filter').forEach(function (btn) {
            btn.setAttribute('aria-pressed', btn.dataset.level === level ? 'true' : 'false');
        });
        guide.querySelectorAll('[data-evidence]').forEach(function (block) {
            var levels = String(block.getAttribute('data-evidence') || '');
            var show = level === 'all' || levels.indexOf(level) !== -1;
            block.classList.toggle('kb-hidden', !show);
        });
    }

    function bindFilters() {
        var guide = root();
        if (!guide || guide.dataset.filtersBound) return;
        guide.dataset.filtersBound = '1';
        guide.addEventListener('click', function (event) {
            var btn = event.target.closest('.kb-filter');
            if (!btn || !guide.contains(btn)) return;
            applyFilter(btn.dataset.level || 'all');
        });
        applyFilter('all');
    }

    function scoreVisibility() {
        var form = document.getElementById('kb-sim-form');
        var out = document.getElementById('kb-sim-out');
        if (!form || !out) return;
        function paint() {
            var mode = form.mode.value;
            var weights = mode === 'narrow'
                ? { r: 0.45, v: 0.2, e: 0.15, f: 0.12, m: 0.08 }
                : mode === 'explore'
                    ? { r: 0.12, v: 0.18, e: 0.4, f: 0.18, m: 0.12 }
                    : { r: 0.28, v: 0.22, e: 0.25, f: 0.15, m: 0.1 };
            var r = Number(form.rel.value) / 100;
            var v = Number(form.vel.value) / 100;
            var e = Number(form.eng.value) / 100;
            var f = Math.min(1, Math.max(0, (Number(form.rating.value) - 3.2) / 1.6));
            var m = Number(form.fresh.value) / 100;
            var vitals = form.vitals.checked ? 1 : 0.15;
            var trust = form.trust.checked ? 1 : 0.2;
            var base = weights.r * r + weights.v * v + weights.e * e + weights.f * f + weights.m * m;
            var score = Math.round(base * vitals * trust * 1000) / 10;
            var tone = score >= 70 ? 'ok' : score >= 45 ? 'warn' : 'bad';
            out.className = 'kb-result ' + tone;
            out.textContent = 'S(a,q,u) ≈ ' + score + ' / 100 (±12%). ' +
                (score >= 70
                    ? 'Strong profile for search and Explore.'
                    : score >= 45
                        ? 'Mixed profile: improve retention/Vitals before buying traffic.'
                        : 'Weak profile: fix Trust/Vitals and relevance first.');
        }
        form.addEventListener('input', paint);
        paint();
    }

    function vitalsAudit() {
        var form = document.getElementById('kb-vitals-form');
        var out = document.getElementById('kb-vitals-out');
        if (!form || !out) return;
        function line(label, value, hard, soft) {
            var status = value <= soft ? 'OK' : value <= hard ? 'Yellow' : 'Fail';
            return label + ': ' + value + '% / hard ' + hard + '% → ' + status;
        }
        function paint() {
            var crash = Number(form.crash.value);
            var anr = Number(form.anr.value);
            var wake = Number(form.wake.value);
            var ram = Number(form.ram.value);
            var dex = Number(form.dex.value);
            var kind = form.kind.value;
            var ramHard = kind === 'game' ? 2.75 : 1.25;
            var fail = crash > 1.09 || anr > 0.47 || wake > 5 || ram > ramHard || dex < 25;
            var warn = crash > 0.7 || anr > 0.3 || wake > 3 || ram > ramHard * 0.85 || dex < 28;
            out.className = 'kb-result ' + (fail ? 'bad' : warn ? 'warn' : 'ok');
            out.innerHTML = [
                line('Crash', crash, 1.09, 0.7),
                line('ANR', anr, 0.47, 0.3),
                line('Wake locks', wake, 5, 3),
                'RAM @6GB: ' + ram + ' GB / hard ' + ramHard + ' GB',
                'DEX shrink: ' + dex + '% / min 25%'
            ].join('<br>');
        }
        form.addEventListener('input', paint);
        paint();
    }

    function asoLint() {
        var form = document.getElementById('kb-aso-form');
        var out = document.getElementById('kb-aso-out');
        if (!form || !out) return;
        var banned = /#1|best|лучш|бесплатн|free\b|скидк|discount|top\s*app/i;
        function paint() {
            var title = form.title.value || '';
            var short = form.short.value || '';
            var full = form.full.value || '';
            var issues = [];
            if (title.length > 30) issues.push('Title exceeds 30 characters (' + title.length + ').');
            if (short.length > 80) issues.push('Short description exceeds 80 characters (' + short.length + ').');
            if (full.length > 4000) issues.push('Full description exceeds 4000 characters (' + full.length + ').');
            if (banned.test([title, short, full].join(' '))) issues.push('Possible Metadata Policy stop-words detected.');
            if (/[A-ZА-Я]{6,}/.test(title) && !/AI|API|GPS|VPN|OCR/.test(title)) issues.push('Title looks like ALL CAPS.');
            form.querySelector('[data-count="title"]').textContent = title.length + ' / 30';
            form.querySelector('[data-count="short"]').textContent = short.length + ' / 80';
            form.querySelector('[data-count="full"]').textContent = full.length + ' / 4000';
            out.className = 'kb-result ' + (issues.length ? 'warn' : 'ok');
            out.textContent = issues.length ? issues.join(' ') : 'Metadata looks within basic Play limits.';
        }
        form.addEventListener('input', paint);
        paint();
    }

    function feesCalc() {
        var form = document.getElementById('kb-fees-form');
        var out = document.getElementById('kb-fees-out');
        if (!form || !out) return;
        function paint() {
            var gross = Math.max(0, Number(form.gross.value) || 0);
            var model = form.model.value;
            var drop = Math.max(0, Number(form.drop.value) || 0) / 100;
            var service = model === 'iap_high' ? 0.2 : 0.1;
            var googleNet = gross * (1 - service - 0.05);
            var externalGross = gross * (1 - drop);
            var externalNet = externalGross * (1 - service - 0.032);
            var delta = Math.round(googleNet - externalNet);
            out.className = 'kb-result ' + (delta >= 0 ? 'ok' : 'warn');
            out.textContent = 'Google Billing net ≈ $' + Math.round(googleNet).toLocaleString() +
                ' · External checkout net ≈ $' + Math.round(externalNet).toLocaleString() +
                ' · Difference ≈ $' + Math.abs(delta).toLocaleString() + '/mo ' +
                (delta >= 0 ? '(Google Billing wins at this conversion drop).' : '(External wins if conversion holds).');
        }
        form.addEventListener('input', paint);
        paint();
    }

    function checklist() {
        var list = document.getElementById('kb-checklist');
        var progress = document.getElementById('kb-checklist-progress');
        if (!list || !progress) return;
        var key = 'dth.knowledge.play.checklist.v1';
        var boxes = [...list.querySelectorAll('input[type="checkbox"]')];
        function load() {
            try {
                var saved = JSON.parse(localStorage.getItem(key) || '[]');
                boxes.forEach(function (box, i) { box.checked = !!saved[i]; });
            } catch (_) {}
        }
        function save() {
            try { localStorage.setItem(key, JSON.stringify(boxes.map(function (b) { return b.checked; }))); }
            catch (_) {}
        }
        function paint() {
            var done = boxes.filter(function (b) { return b.checked; }).length;
            progress.textContent = done + ' / ' + boxes.length;
            save();
        }
        load();
        list.addEventListener('change', paint);
        paint();
    }

    function boot() {
        bindFilters();
        scoreVisibility();
        vitalsAudit();
        asoLint();
        feesCalc();
        checklist();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
    window.addEventListener('hashchange', bindFilters);
})();
