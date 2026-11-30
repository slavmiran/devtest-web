/* One public snapshot drives both the gateway and the community chapter. */
(function () {
    'use strict';

    const metrics = [
        ['feedback_total', 'statsFeedback', 'statsRibbonFeedback'],
        ['production_releases', 'statsCycles', 'statsRibbonCycles'],
        ['media_reports_count', 'statsMedia', 'statsRibbonMedia'],
        ['device_configurations_count', 'statsDevices', 'statsRibbonDevices'],
        ['checkins_30d', 'statsCheckins', 'statsRibbonCheckins']
    ];
    const optionalCounts = ['media_reports_count', 'device_configurations_count', 'play_reviews', 'report_comments', 'feedback_total', 'screenshots_count', 'screenshot_reports'];
    const requiredCounts = ['production_releases', 'checkins_30d', 'bug_reports', 'ideas',
        'countries', 'active_testers', 'total_testers'];
    const maxAge = 10 * 60 * 1000;
    const staleLimit = 24 * 60 * 60 * 1000;
    const cacheKey = 'dth.trust.v1.' + (window.SiteConfig?.ENV || 'prod');
    const isCount = value => Number.isSafeInteger(value) && value >= 0;

    function isCountryRow(row) {
        return row && /^[A-Z]{2}$/.test(row.code) &&
            isCount(row.total) && isCount(row.active) && row.active <= row.total &&
            Number.isFinite(row.share_pct) && row.share_pct >= 0 && row.share_pct <= 100;
    }

    function isSprint(sprint) {
        if (sprint === null) return true;
        if (!sprint || typeof sprint !== 'object') return false;
        if (!isCount(sprint.prize_pool_bust) || !isCount(sprint.participants_count)) return false;
        if (typeof sprint.started_at !== 'string' || typeof sprint.ended_at !== 'string') return false;
        if (!Number.isFinite(Date.parse(sprint.started_at)) || !Number.isFinite(Date.parse(sprint.ended_at))) return false;
        if (sprint.winners !== undefined && (!Array.isArray(sprint.winners) ||
            !sprint.winners.every(w => w && isCount(w.rank) && isCount(w.points) && isCount(w.prize_bust) &&
                typeof w.display_name === 'string' && w.display_name.trim()))) return false;
        return true;
    }

    function isSnapshot(payload) {
        const m = payload?.metrics;
        if (payload?.status !== 'success' || typeof payload.updated_at !== 'string'
            || !Number.isFinite(Date.parse(payload.updated_at)) || !m
            || !requiredCounts.every(field => isCount(m[field]))) return false;
        if (!(isCount(m.media_reports_count) || isCount(m.screenshots_count) || isCount(m.screenshot_reports))) return false;
        if (!optionalCounts.every(field => m[field] === undefined || m[field] === null || isCount(m[field]))) return false;
        if (m.active_testers > m.total_testers) return false;
        if (m.top_countries !== undefined && !(Array.isArray(m.top_countries) && m.top_countries.every(isCountryRow))) return false;
        if (m.all_countries !== undefined && !(Array.isArray(m.all_countries) && m.all_countries.every(isCountryRow))) return false;
        if (payload.last_completed_sprint !== undefined && !isSprint(payload.last_completed_sprint)) return false;
        return true;
    }

    function shotCount(m) {
        return isCount(m.screenshots_count) ? m.screenshots_count : m.screenshot_reports;
    }

    const chapter = document.getElementById('trust');
    if (!chapter) return;
    const find = selector => document.querySelector(selector);
    const t = key => SiteI18n.t(key);
    const strip = find('[data-stats-strip]');
    const scale = find('[data-community-scale]');
    const table = chapter.querySelector('.stats-countries');
    const retry = chapter.querySelector('[data-stats-retry]');
    const geoToggle = chapter.querySelector('[data-stats-geo-toggle]');
    const sprintBlock = document.getElementById('stats-sprint');
    let snapshot = null;
    let lastAttempt = 0;
    let loading = false;
    let failed = false;
    let timer;
    let phaseTimer;
    let phaseIndex = 0;
    let geoExpanded = false;

    function readCache() {
        try {
            const raw = localStorage.getItem(cacheKey);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !Number.isFinite(parsed.savedAt) || Date.now() - parsed.savedAt > staleLimit) return null;
            if (!isSnapshot(parsed.payload)) return null;
            return parsed;
        } catch (_) {
            return null;
        }
    }

    function writeCache(payload) {
        try {
            localStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), payload }));
        } catch (_) {}
    }

    const cached = readCache();
    if (cached) {
        snapshot = cached.payload;
        lastAttempt = cached.savedAt;
    }

    function node(tag, value, className) {
        const el = document.createElement(tag);
        if (value !== undefined) el.textContent = value;
        if (className) el.className = className;
        return el;
    }

    function localizedScale(m, number) {
        if (SiteI18n.language === 'ru') {
            const plural = new Intl.PluralRules('ru');
            const noun = (n, one, few, many) => ({one, few, many}[plural.select(n)] || many);
            return number.format(m.countries) + ' ' + noun(m.countries, 'страна', 'страны', 'стран') + ' · ' +
                number.format(m.total_testers) + ' ' + noun(m.total_testers, 'участник', 'участника', 'участников');
        }
        const en = new Intl.PluralRules('en');
        return number.format(m.countries) + (en.select(m.countries) === 'one' ? ' country' : ' countries') + ' · ' +
            number.format(m.total_testers) + (en.select(m.total_testers) === 'one' ? ' participant' : ' participants');
    }

    function metricValue(m, field) {
        if (field === 'feedback_total') {
            if (isCount(m.feedback_total)) return m.feedback_total;
            if (isCount(m.bug_reports) && isCount(m.ideas)) return m.bug_reports + m.ideas;
            return null;
        }
        if (field === 'media_reports_count') {
            if (isCount(m.media_reports_count)) return m.media_reports_count;
            return shotCount(m);
        }
        if (field === 'screenshots_count' || field === 'screenshot_reports') return shotCount(m);
        if (field === 'device_configurations_count' || field === 'play_reviews' || field === 'report_comments') {
            return isCount(m[field]) ? m[field] : null;
        }
        return m[field];
    }

    function formatCount(number, value) {
        return isCount(value) ? number.format(value) : '—';
    }

    function fillStrip(m, number) {
        if (!strip) return;
        const items = metrics.map(([field, , ribbon]) => {
            const item = node('span', undefined, 'stats-mini');
            const value = node('strong', formatCount(number, metricValue(m, field)));
            value.translate = false;
            item.append(value, node('span', t(ribbon)));
            return item;
        });
        strip.replaceChildren(...items);
    }

    function fillFeedbackSplit(m, number) {
        chapter.querySelectorAll('[data-split]').forEach(el => {
            const field = el.dataset.split;
            const optional = field === 'play_reviews' || field === 'report_comments';
            if (optional && !isCount(m[field])) {
                el.hidden = true;
                return;
            }
            el.hidden = false;
            const value = el.querySelector('dd');
            if (value) value.textContent = formatCount(number, metricValue(m, field));
        });
    }

    function countrySource(m) {
        if (Array.isArray(m.all_countries) && m.all_countries.length) return m.all_countries;
        return m.top_countries || [];
    }

    function fillCountries(m, number, locale) {
        const all = countrySource(m);
        const visible = geoExpanded ? all : all.slice(0, 5);
        const names = typeof Intl.DisplayNames === 'function' ?
            new Intl.DisplayNames([locale], {type:'region'}) : null;
        const pct = new Intl.NumberFormat(locale, {style:'percent', maximumFractionDigits:1});
        const maxTotal = Math.max(1, ...visible.map(row => row.total));
        const rows = visible.map(row => {
            const tr = node('tr');
            const country = node('th', names?.of(row.code) || row.code);
            country.scope = 'row';
            const counts = node('td', undefined, 'stats-breakdown');
            const graph = node('span', undefined, 'stats-track');
            graph.setAttribute('aria-hidden', 'true');
            const population = node('span', undefined, 'stats-bar');
            const active = node('span');
            population.style.width = 100 * row.total / maxTotal + '%';
            active.style.width = (row.total ? 100 * row.active / row.total : 0) + '%';
            population.append(active);
            graph.append(population);
            const value = node('span', number.format(row.active) + ' / ' + number.format(row.total));
            value.translate = false;
            const group = node('span', undefined, 'stats-breakdown-inner');
            group.append(graph, value);
            counts.append(group);
            const share = node('td', pct.format(row.share_pct / 100));
            share.translate = false;
            tr.append(country, counts, share);
            return tr;
        });
        table.tBodies[0].replaceChildren(...rows);
        table.hidden = !rows.length;
        find('[data-stats-no-countries]').hidden = Boolean(rows.length);
        if (geoToggle) {
            const showToggle = all.length > 5;
            geoToggle.hidden = !showToggle;
            geoToggle.setAttribute('aria-expanded', geoExpanded ? 'true' : 'false');
            if (showToggle) {
                geoToggle.textContent = geoExpanded
                    ? t('statsGeoCollapse')
                    : t('statsGeoExpand').replace('{N}', String(all.length));
            }
        }
    }

    function fillSprint(sprint, number, locale) {
        if (!sprintBlock) return;
        if (!sprint) {
            sprintBlock.hidden = true;
            return;
        }
        const date = new Intl.DateTimeFormat(locale, {dateStyle:'medium', timeZone:'UTC'});
        const start = date.format(Date.parse(sprint.started_at));
        const end = date.format(Date.parse(sprint.ended_at));
        const season = sprint.season_number != null ? String(sprint.season_number) : '';
        const name = season
            ? t('statsSprintName').replace('{n}', season) + ' · ' + start + ' – ' + end
            : start + ' – ' + end;
        find('[data-sprint-name]').textContent = name;
        find('[data-sprint-pool]').textContent = t('statsSprintPool').replace('{amount}', number.format(sprint.prize_pool_bust));
        const winners = Array.isArray(sprint.winners) ? sprint.winners : [];
        const tableEl = sprintBlock.querySelector('table');
        const emptyNote = sprintBlock.querySelector('[data-sprint-empty]');
        if (tableEl) tableEl.hidden = !winners.length;
        if (emptyNote) emptyNote.hidden = winners.length > 0;
        const body = sprintBlock.querySelector('[data-sprint-winners]');
        body.replaceChildren(...winners.map(w => {
            const tr = node('tr');
            const rank = node('td', String(w.rank));
            rank.translate = false;
            const who = node('td', w.display_name);
            who.translate = false;
            const pts = node('td', number.format(w.points));
            pts.translate = false;
            const prize = node('td', number.format(w.prize_bust));
            prize.translate = false;
            tr.append(rank, who, pts, prize);
            return tr;
        }));
        sprintBlock.hidden = false;
    }

    function syncTelemetryStage() {
        const phaseEl = chapter.querySelector('[data-telemetry-phase]');
        const countEl = chapter.querySelector('[data-telemetry-step]');
        const stepNodes = chapter.querySelectorAll('[data-telemetry-node]');
        const current = (phaseIndex % 4) + 1;
        if (phaseEl) phaseEl.textContent = t('statsPhase' + current);
        if (countEl) countEl.textContent = '0' + current + ' / 04';
        stepNodes.forEach((el, idx) => {
            el.classList.toggle('is-active', idx === (current - 1));
            el.classList.toggle('is-done', idx < (current - 1));
        });
    }

    function updateTelemetryTicker(pulling) {
        if (pulling) {
            syncTelemetryStage();
            if (!phaseTimer) {
                phaseTimer = setInterval(() => {
                    phaseIndex = (phaseIndex + 1) % 4;
                    syncTelemetryStage();
                }, 1450);
            }
        } else if (phaseTimer) {
            clearInterval(phaseTimer);
            phaseTimer = null;
            phaseIndex = 0;
        }
    }

    function render() {
        const visible = Boolean(snapshot);
        const pulling = loading && !visible;
        document.querySelectorAll('[data-stats-pull]').forEach(el => { el.hidden = !pulling; });
        updateTelemetryTicker(pulling);
        const ribbon = find('[data-stats-ribbon]');
        if (ribbon) {
            ribbon.classList.toggle('is-pulling', pulling);
            ribbon.setAttribute('aria-busy', pulling ? 'true' : 'false');
        }
        chapter.setAttribute('aria-busy', pulling ? 'true' : 'false');
        find('#stats-overview').hidden = !visible;
        find('#stats-geo').hidden = !visible;
        find('#stats-status').hidden = visible;
        find('[data-stats-status-text]').textContent = t(failed ? 'statsUnavailable' : 'statsLoading');
        retry.hidden = !failed;
        retry.disabled = loading;
        if (strip) {
            strip.hidden = !visible;
            find('[data-stats-link]').hidden = visible;
        }
        if (!visible) {
            if (scale) {
                scale.hidden = true;
                scale.textContent = '';
            }
            if (sprintBlock) sprintBlock.hidden = true;
            if (geoToggle) geoToggle.hidden = true;
            chapter.querySelectorAll('[data-split]').forEach(el => { el.hidden = false; });
            return;
        }
        const m = snapshot.metrics;
        const locale = document.documentElement.lang || 'en';
        const number = new Intl.NumberFormat(locale);
        chapter.querySelectorAll('[data-count]').forEach(el => {
            el.textContent = formatCount(number, metricValue(m, el.dataset.count));
        });
        fillFeedbackSplit(m, number);
        if (scale) {
            scale.hidden = false;
            scale.textContent = localizedScale(m, number);
        }
        const stamp = find('[data-stats-time]');
        stamp.dateTime = snapshot.updated_at;
        stamp.textContent = new Intl.DateTimeFormat(locale, {
            dateStyle:'medium', timeStyle:'short', timeZone:'UTC'
        }).format(Date.parse(snapshot.updated_at)) + ' UTC';
        fillStrip(m, number);
        fillCountries(m, number, locale);
        fillSprint(snapshot.last_completed_sprint ?? null, number, locale);
    }

    function relevant() {
        return !document.hidden && ['', '#top', '#trust'].includes(location.hash);
    }
    async function refresh(force = false) {
        if (loading || (!force && Date.now() - lastAttempt < (failed ? 5000 : maxAge))) return;
        loading = true;
        if (force) failed = false;
        lastAttempt = Date.now();
        retry.disabled = true;
        clearTimeout(timer);
        render();
        try {
            const payload = await SiteAPI.call('/web/trust-stats', {
                auth: false,
                cache: force ? 'no-store' : 'default',
                timeoutMs: 25000
            });
            if (!isSnapshot(payload)) throw new Error('invalid_trust_snapshot');
            snapshot = payload;
            failed = false;
            writeCache(payload);
        } catch (_) {
            if (!snapshot || force) {
                snapshot = null;
                failed = true;
            }
        } finally {
            loading = false;
            render();
            timer = setTimeout(() => { if (relevant()) refresh(); }, maxAge);
        }
    }
    retry.addEventListener('click', () => refresh(true));
    if (geoToggle) {
        geoToggle.addEventListener('click', () => {
            geoExpanded = !geoExpanded;
            if (snapshot) {
                const locale = document.documentElement.lang || 'en';
                fillCountries(snapshot.metrics, new Intl.NumberFormat(locale), locale);
            }
        });
    }
    function onReturn() { if (relevant()) refresh(); }
    window.addEventListener('hashchange', onReturn);
    document.addEventListener('visibilitychange', onReturn);
    window.addEventListener('language-changed', render);
    if (snapshot) render();
    refresh();
})();
