/* Play Market guide interactions — from NotebookLM/Gemini template, deferred init. */
(function () {
  'use strict';
  var started = false;
  function ready() {
    return document.getElementById('surfaceWeightsChart')
      && typeof window.Chart === 'function'
      && document.getElementById('knowledge/play-market');
  }
  function resizeCharts() {
    try {
      var ids = ['surfaceWeightsChart', 'simulatorBreakdownChart', 'vitalsMemoryChart', 'feeComparisonChart'];
      for (var i = 0; i < ids.length; i++) {
        var el = document.getElementById(ids[i]);
        if (!el || typeof Chart.getChart !== 'function') continue;
        var c = Chart.getChart(el);
        if (c && typeof c.resize === 'function') c.resize();
      }
    } catch (e) {}
  }
  function boot() {
    if (started || !ready()) return false;
    var chapter = document.getElementById('knowledge/play-market');
    if (!chapter || !chapter.hasAttribute('data-current')) return false;
    try {
function wrapLabel(label, maxChars) {
            if (!maxChars) maxChars = 16;
            if (label.length <= maxChars) return label;
            var words = label.split(' ');
            var lines = [];
            var current = '';
            for (var i = 0; i < words.length; i++) {
                var word = words[i];
                if ((current + ' ' + word).trim().length <= maxChars) {
                    current = (current + ' ' + word).trim();
                } else {
                    if (current) lines.push(current);
                    current = word;
                }
            }
            if (current) lines.push(current);
            return lines;
        }

        var surfaceData = {
            search: {
                title: '1. Search (Поиск Google Play)',
                badge: 'Explicit Intent • Уровень A/B',
                desc: 'Обрабатывает явный запрос пользователя. Система четко разделяет узкие брендовые запросы (точное имя приложения) и широкие категориальные/функциональные запросы («редактор фото», «AI-ассистент»).',
                bullets: [
                    'При узком запросе 55–70% веса занимает точное совпадение метаданных (Title, Package Name, Developer Name).',
                    'При широком запросе подключается полный стек сигналов: CVR по запросу (25–30%), удержание D7/D30 (20–25%), рейтинг и свежесть отзывов (15–20%).',
                    'Реиндексация Short Description занимает 24–48 часов, но полная стабилизация позиций после смены семантики занимает 2–3 недели.'
                ]
            },
            explore: {
                title: '2. Explore / Browse (Исследование и рекомендации)',
                badge: 'Implicit Intent • Главный драйвер масштаба',
                desc: 'Персональные кластеры «Для вас» (For You), карусели «Похожие приложения» на карточках конкурентов, тематические подборки, вкладки категорий, Editors Choice и раздел Kids / Teacher Approved.',
                bullets: [
                    'Обеспечивает взрывной органический рост без прямого поискового спроса, если продукт превосходит peer-group по удержанию.',
                    'До 30–40% веса занимают поведенческие метрики вовлеченности (Ret D1/D7/D30, частота сессий, низкий 7-дневный Uninstall Rate).',
                    'Принадлежность к кластеру похожих приложений определяется выбранными Google Play Tags (до 5 тегов) и векторным эмбеддингом Two-Tower.'
                ]
            },
            charts: {
                title: '3. Top Charts (Алгоритмические чарты)',
                badge: 'Install & Revenue Velocity • Уровень A/B',
                desc: 'Публичные списки «Топ бесплатных» (Top Free), «Топ платных» (Top Paid) и «Бестселлеры» (Top Grossing) в разрезе стран и категорий.',
                bullets: [
                    'Формируются преимущественно на базе краткосрочной скорости установок (Install Velocity) или скорости генерации валовой выручки.',
                    'Современные чарты фильтруют «пустые» всплески: без удержания и запусков работает Velocity Decay Penalty с откатом за 5–10 дней.',
                    'Попадание в топ чартов создает мощный вторичный эффект перекрестного усиления (Cross-Surface Amplification) для поиска.'
                ]
            },
            promo: {
                title: '4. Promotional Content и системные витрины (Collections)',
                badge: 'LiveOps & Re-engagement • Уровень A',
                desc: 'Карточки событий (до 30 дней), крупных обновлений (до 28 дней) и акций (скидки/бонусы от 10%), а также системные коллекции, возвращающие неактивных пользователей.',
                bullets: [
                    'Доступны всем играм; для неигровых приложений — по критериям Premium Growth Tools (≥1.6M MAU в среднем за 3 мес. или ≥$40K/мес IAP).',
                    'Play Console автоматически рассчитывает Featuring Uplift методом контролируемого A/B-эксперимента с уровнем доверия 95% (p ≤ 0.05).',
                    'Строгие требования к графике: 1920×1080 и 1080×1080 без текста, логотипов и кнопок с соблюдением безопасных зон.'
                ]
            }
        };

        var mlStagesData = [
            '<strong>Этап 1 — Retrieval (Отбор кандидатов) [Google Research, Mixed Negative Sampling, 2020]:</strong> Из каталога более 2 млн приложений за считанные миллисекунды отбираются ~500 кандидатов. В поиске сочетаются лексический индекс и семантический поиск; в Explore работают двухбашенные нейросети (Two-Tower Neural Networks), обученные с использованием смеси случайных и популярных негативных примеров (MNS) для устранения смещения в сторону супер-хитов.',
            '<strong>Этап 2 — Scoring / Ranking [Cheng et al., Wide & Deep Learning, arXiv:1606.07792]:</strong> В продакшене Google Play модель оценивает более 10 млн приложений в секунду со средней задержкой ~14 мс. Линейный Wide-компонент запоминает точные кросс-признаки (Memorization), а глубокая нейросеть Deep обобщает разреженные признаки через эмбеддинги (Generalization). В 2022–2026 гг. архитектура эволюционировала в Multi-Task Learning, оптимизируя одновременно установку, удержание и удовлетворенность.',
            '<strong>Этап 3 — Re-ranking и бизнес-правила [Play Console Help]:</strong> Финальный слой применяет нелинейные штрафы за пересечение порогов Android Vitals (Crash ≥1.09%, ANR ≥0.47%, Wake Locks ≥5%), исключает приложения с нарушениями политик, диверсифицирует выдачу (чтобы один издатель или жанр не заняли весь экран) и интегрирует рекламные слоты Google Ads.'
        ];

        function renderSurfaceDetail(key) {
            var d = surfaceData[key];
            var panel = document.getElementById('surfaceDetailPanel');
            var listHtml = '';
            for (var i = 0; i < d.bullets.length; i++) {
                listHtml += '<li class="flex items-start gap-2"><span class="text-navy font-bold mt-0.5">•</span><span>' + d.bullets[i] + '</span></li>';
            }
            panel.innerHTML =
                '<div>' +
                    '<div class="flex flex-wrap items-center justify-between gap-2 mb-2">' +
                        '<h4 class="text-base font-bold text-ink">' + d.title + '</h4>' +
                        '<span class="text-xs font-semibold px-2.5 py-0.5 rounded bg-white text-navy border border-stone-300">' + d.badge + '</span>' +
                    '</div>' +
                    '<p class="text-xs sm:text-sm text-slatewarm leading-relaxed mb-4">' + d.desc + '</p>' +
                    '<ul class="space-y-2 text-xs sm:text-sm text-ink leading-relaxed">' + listHtml + '</ul>' +
                '</div>' +
                '<div class="mt-4 pt-3 border-t border-stone-200 text-[11px] text-slatewarm">' +
                    'Источник: Официальная справка Google Play Console (App Discovery and Ranking) и бенчмарки AppTweak / Vmobify (2026).' +
                '</div>';
        }

        var surfaceTabs = document.querySelectorAll('.surface-tab');
        for (var i = 0; i < surfaceTabs.length; i++) {
            surfaceTabs[i].addEventListener('click', function() {
                for (var j = 0; j < surfaceTabs.length; j++) {
                    surfaceTabs[j].classList.remove('border-2', 'border-navy', 'bg-sand/60');
                    surfaceTabs[j].classList.add('border', 'border-stone-200', 'bg-white');
                }
                this.classList.remove('border', 'border-stone-200', 'bg-white');
                this.classList.add('border-2', 'border-navy', 'bg-sand/60');
                renderSurfaceDetail(this.getAttribute('data-surface'));
            });
        }
        renderSurfaceDetail('search');

        var mlStages = document.querySelectorAll('.ml-stage');
        var mlStageDetail = document.getElementById('mlStageDetail');
        function renderMlStage(idx) {
            mlStageDetail.innerHTML = mlStagesData[idx];
        }
        for (var i = 0; i < mlStages.length; i++) {
            mlStages[i].addEventListener('click', function() {
                for (var j = 0; j < mlStages.length; j++) {
                    mlStages[j].classList.remove('border-2', 'border-navy', 'shadow-sm');
                    mlStages[j].classList.add('border', 'border-stone-200');
                }
                this.classList.remove('border', 'border-stone-200');
                this.classList.add('border-2', 'border-navy', 'shadow-sm');
                renderMlStage(parseInt(this.getAttribute('data-stage'), 10));
            });
        }
        renderMlStage(0);

        var weightsCtx = document.getElementById('surfaceWeightsChart').getContext('2d');
        var weightLabelsRaw = [
            'Релевантность и метаданные (R_rel)',
            'Скорость установок и CVR (V_vel)',
            'Retention и низкие удаления (E_eng)',
            'Рейтинг и свежесть отзывов (F_feed)',
            'Регулярность релизов и LiveOps (M_fresh)'
        ];
        var weightLabelsWrapped = weightLabelsRaw.map(function(l) { return wrapLabel(l, 20); });

        new Chart(weightsCtx, {
            type: 'bar',
            data: {
                labels: weightLabelsWrapped,
                datasets: [
                    {
                        label: 'Поиск: узкий (брендовый)',
                        data: [62.5, 12.5, 7.5, 12.5, 5.0],
                        backgroundColor: '#1E3A5F',
                        borderRadius: 4
                    },
                    {
                        label: 'Поиск: широкий (категория)',
                        data: [30.0, 27.5, 22.5, 17.5, 7.5],
                        backgroundColor: '#B45309',
                        borderRadius: 4
                    },
                    {
                        label: 'Explore / Рекомендации',
                        data: [20.0, 22.5, 35.0, 17.5, 7.5],
                        backgroundColor: '#2A6F68',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 75,
                        title: { display: true, text: 'Ориентировочный вес фактора (%)', font: { size: 11 } },
                        grid: { color: '#E7E5E4' }
                    },
                    y: {
                        grid: { display: false },
                        ticks: { font: { size: 11 } }
                    }
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { boxWidth: 12, font: { size: 11 } }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(ctx) {
                                return ctx.dataset.label + ': ~' + ctx.parsed.x + '% (погрешность ±10–15%)';
                            }
                        }
                    }
                }
            }
        });

        var simSurfacePresets = {
            narrow: [0.625, 0.125, 0.075, 0.125, 0.05],
            broad: [0.285, 0.26, 0.215, 0.165, 0.075],
            explore: [0.195, 0.22, 0.34, 0.17, 0.075]
        };
        var freshLabels = ['Раз в год', 'Раз в 6 мес.', 'Раз в 3 мес.', 'Раз в 6 нед.', 'Раз в 4 нед.'];
        var freshScores = [20, 40, 65, 88, 100];

        var simCtx = document.getElementById('simulatorBreakdownChart').getContext('2d');
        var simChart = new Chart(simCtx, {
            type: 'bar',
            data: {
                labels: ['R_rel', 'V_vel', 'E_eng', 'F_feed', 'M_fresh'],
                datasets: [{
                    label: 'Вклад в итоговый балл (пункты)',
                    data: [22.8, 16.9, 15.1, 13.5, 7.5],
                    backgroundColor: ['#1E3A5F', '#2B547E', '#2A6F68', '#B45309', '#6D6875'],
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 45,
                        title: { display: true, text: 'Баллы вклада', font: { size: 10 } },
                        grid: { color: '#E7E5E4' }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(ctx) {
                                return 'Вклад компонента: ' + ctx.parsed.y.toFixed(1) + ' балла';
                            }
                        }
                    }
                }
            }
        });

        function updateRankingSimulator() {
            var mode = document.getElementById('simSurfaceSelect').value;
            var w = simSurfacePresets[mode];

            var rel = parseFloat(document.getElementById('sliderRel').value);
            var vel = parseFloat(document.getElementById('sliderVel').value);
            var eng = parseFloat(document.getElementById('sliderEng').value);
            var ratingRaw = parseFloat(document.getElementById('sliderFeed').value) / 10.0;
            var freshIdx = parseInt(document.getElementById('sliderFresh').value, 10) - 1;

            document.getElementById('valRel').textContent = rel + '%';
            document.getElementById('valVel').textContent = vel + '%';
            document.getElementById('valEng').textContent = eng + '%';
            document.getElementById('valFeed').textContent = ratingRaw.toFixed(1) + ' ★';
            document.getElementById('valFresh').textContent = freshLabels[freshIdx];

            var feedNorm = ((ratingRaw - 2.5) / 2.5) * 100;
            if (ratingRaw < 4.0) {
                feedNorm = feedNorm * 0.65;
            }
            var freshNorm = freshScores[freshIdx];

            var vitalsOk = document.getElementById('checkVitals').checked;
            var trustOk = document.getElementById('checkTrust').checked;
            var phiVitals = vitalsOk ? 1.0 : 0.35;
            var psiTrust = trustOk ? 1.0 : 0.25;
            var mult = phiVitals * psiTrust;

            var cRel = rel * w[0] * mult;
            var cVel = vel * w[1] * mult;
            var cEng = eng * w[2] * mult;
            var cFeed = feedNorm * w[3] * mult;
            var cFresh = freshNorm * w[4] * mult;

            var total = cRel + cVel + cEng + cFeed + cFresh;
            document.getElementById('simTotalScore').textContent = total.toFixed(1);

            var badge = document.getElementById('simDiagnosticBadge');
            if (!trustOk) {
                badge.className = 'text-xs font-medium px-3 py-2 rounded-lg bg-red-50 text-red-800 border border-red-200 max-w-xs';
                badge.textContent = 'Критично (Ψ_trust = 0.25): подозрение на манипуляции/накрутку обрушивает видимость глобально.';
            } else if (!vitalsOk) {
                badge.className = 'text-xs font-medium px-3 py-2 rounded-lg bg-amber-50 text-copper border border-amber-200 max-w-xs';
                badge.textContent = 'Штраф Vitals (Φ_vitals = 0.35): превышены пороги сбоев/ANR/Wake Locks — Explore заблокирован.';
            } else if (ratingRaw < 4.0) {
                badge.className = 'text-xs font-medium px-3 py-2 rounded-lg bg-amber-50 text-copper border border-amber-200 max-w-xs';
                badge.textContent = 'Потолок рейтинга (<4.0 ★): фичеринг и масштабный органический рост ограничены.';
            } else if (total >= 70) {
                badge.className = 'text-xs font-medium px-3 py-2 rounded-lg bg-emerald-50 text-sage border border-emerald-200 max-w-xs';
                badge.textContent = 'Сильный профиль: высокий потенциал роста в поиске и рекомендациях Explore.';
            } else {
                badge.className = 'text-xs font-medium px-3 py-2 rounded-lg bg-sand text-ink border border-stone-300 max-w-xs';
                badge.textContent = 'Умеренный профиль: усильте удержание D7 и конверсию карточки (CRO).';
            }

            simChart.data.datasets[0].data = [cRel, cVel, cEng, cFeed, cFresh];
            simChart.update();
        }

        ['simSurfaceSelect', 'sliderRel', 'sliderVel', 'sliderEng', 'sliderFeed', 'sliderFresh', 'checkVitals', 'checkTrust'].forEach(function(id) {
            document.getElementById(id).addEventListener('input', updateRankingSimulator);
            document.getElementById(id).addEventListener('change', updateRankingSimulator);
        });
        updateRankingSimulator();

        var memCtx = document.getElementById('vitalsMemoryChart').getContext('2d');
        var vitalsMemChart = new Chart(memCtx, {
            type: 'bar',
            data: {
                labels: ['Устройства 4 GB RAM', 'Устройства 6 GB RAM', 'Устройства 8 GB RAM'],
                datasets: [
                    {
                        label: 'Порог: Приложения (GB)',
                        data: [1.00, 1.25, 1.50],
                        backgroundColor: '#1E3A5F',
                        borderRadius: 4
                    },
                    {
                        label: 'Порог: Игры (GB)',
                        data: [2.25, 2.75, 3.50],
                        backgroundColor: '#2A6F68',
                        borderRadius: 4
                    },
                    {
                        label: 'Ваш пик RAM на 6 GB (GB)',
                        data: [null, 1.05, null],
                        backgroundColor: '#B45309',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 4.0,
                        title: { display: true, text: 'Anon RSS + Swap (GB)', font: { size: 11 } },
                        grid: { color: '#E7E5E4' }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { boxWidth: 12, font: { size: 11 } }
                    }
                }
            }
        });

        function updateVitalsAudit() {
            var crash = parseFloat(document.getElementById('vitCrash').value) || 0;
            var anr = parseFloat(document.getElementById('vitAnr').value) || 0;
            var wake = parseFloat(document.getElementById('vitWake').value) || 0;
            var dex = parseFloat(document.getElementById('vitDex').value) || 0;
            var type = document.getElementById('vitType').value;
            var ram6 = parseFloat(document.getElementById('vitRam').value) || 0;

            var ramLimit = type === 'app' ? 1.25 : 2.75;

            function statusBadge(val, yellowLimit, redLimit, inverse) {
                if (!inverse) {
                    if (val >= redLimit) return '<span class="font-bold text-red-700">❌ Превышен порог (≥' + redLimit + ')</span>';
                    if (val >= yellowLimit) return '<span class="font-bold text-copper">⚠️ Желтая зона (≥' + yellowLimit + ')</span>';
                    return '<span class="font-bold text-sage">✅ Норма</span>';
                } else {
                    if (val < redLimit) return '<span class="font-bold text-red-700">❌ Ниже минимума (&lt;' + redLimit + '%)</span>';
                    return '<span class="font-bold text-sage">✅ Норма (≥' + redLimit + '%)</span>';
                }
            }

            var html =
                '<div class="flex justify-between items-center py-1 border-b border-stone-100">' +
                    '<span>Crash rate (' + crash.toFixed(2) + '% / порог 1.09%):</span>' +
                    statusBadge(crash, 0.70, 1.09, false) +
                '</div>' +
                '<div class="flex justify-between items-center py-1 border-b border-stone-100">' +
                    '<span>ANR rate (' + anr.toFixed(2) + '% / порог 0.47%):</span>' +
                    statusBadge(anr, 0.30, 0.47, false) +
                '</div>' +
                '<div class="flex justify-between items-center py-1 border-b border-stone-100">' +
                    '<span>Wake Locks (' + wake.toFixed(1) + '% / порог 5.0%):</span>' +
                    statusBadge(wake, 3.0, 5.0, false) +
                '</div>' +
                '<div class="flex justify-between items-center py-1 border-b border-stone-100">' +
                    '<span>Память 6 GB RAM (' + ram6.toFixed(2) + ' GB / порог ' + ramLimit + ' GB):</span>' +
                    statusBadge(ram6, +(ramLimit * 0.85).toFixed(2), ramLimit, false) +
                '</div>' +
                '<div class="flex justify-between items-center pt-1">' +
                    '<span>Сжатие DEX R8 (' + dex + '% / мин. 25%):</span>' +
                    statusBadge(dex, 25, 25, true) +
                '</div>';

            document.getElementById('vitalsAuditResult').innerHTML = html;
            vitalsMemChart.data.datasets[2].data = [null, ram6, null];
            vitalsMemChart.update();
        }

        ['vitCrash', 'vitAnr', 'vitWake', 'vitDex', 'vitType', 'vitRam'].forEach(function(id) {
            document.getElementById(id).addEventListener('input', updateVitalsAudit);
            document.getElementById(id).addEventListener('change', updateVitalsAudit);
        });
        updateVitalsAudit();

        function updateAsoLinter() {
            var title = document.getElementById('asoTitleInput').value;
            var shortDesc = document.getElementById('asoShortInput').value;
            var fullDesc = document.getElementById('asoFullInput').value;

            var tCount = document.getElementById('asoTitleCount');
            var sCount = document.getElementById('asoShortCount');
            var fCount = document.getElementById('asoFullCount');

            tCount.textContent = title.length + ' / 30';
            tCount.className = title.length > 30 ? 'font-mono font-bold text-red-700' : 'font-mono text-sage';

            sCount.textContent = shortDesc.length + ' / 80';
            sCount.className = shortDesc.length > 80 ? 'font-mono font-bold text-red-700' : 'font-mono text-sage';

            fCount.textContent = fullDesc.length + ' / 4000';
            fCount.className = fullDesc.length > 4000 ? 'font-mono font-bold text-red-700' : 'font-mono text-sage';

            var issues = [];
            if (title.length > 30) issues.push('❌ Превышен жесткий лимит App Title (30 символов).');
            if (shortDesc.length > 80) issues.push('❌ Превышен жесткий лимит Short Description (80 символов).');
            if (fullDesc.length > 4000) issues.push('❌ Превышен жесткий лимит Full Description (4 000 символов).');

            var forbiddenRegex = /(#1|№1|лучш|бесплатн|free|best|top\s*1|скидк|discount|sale)/i;
            if (forbiddenRegex.test(title) || forbiddenRegex.test(shortDesc)) {
                issues.push('⚠️ Обнаружены запрещенные стоп-слова («#1», «лучшее», «бесплатно», «скидка») — нарушение Metadata Policy.');
            }
            if (/[!]{2,}/.test(title + shortDesc + fullDesc)) {
                issues.push('⚠️ Избыточная пунктуация (несколько восклицательных знаков подряд) запрещена правилами Google Play.');
            }
            if (title.length >= 6 && title === title.toUpperCase()) {
                issues.push('⚠️ Весь заголовок набран ЗАГЛАВНЫМИ буквами — допустимо только для зарегистрированного бренда.');
            }

            var out = document.getElementById('asoLintOutput');
            if (issues.length === 0) {
                out.innerHTML =
                    '<div class="font-bold text-sage">✅ Нарушений Metadata Policy не обнаружено</div>' +
                    '<p class="text-slatewarm">Длина полей в пределах лимитов 30 / 80 / 4000. Напоминание: переиндексация Short Description занимает 24–48 часов, стабилизация позиций — 2–3 недели.</p>';
            } else {
                var items = '';
                for (var i = 0; i < issues.length; i++) {
                    items += '<div class="text-red-800">' + issues[i] + '</div>';
                }
                out.innerHTML = '<div class="font-bold text-red-800 mb-1">Требуется корректировка метаданных:</div>' + items;
            }
        }

        ['asoTitleInput', 'asoShortInput', 'asoFullInput'].forEach(function(id) {
            document.getElementById(id).addEventListener('input', updateAsoLinter);
        });
        updateAsoLinter();

        var croPanelsData = {
            experiments:
                '<h4 class="font-bold text-ink mb-2">🧪 Store Listing Experiments (Бесплатные A/B-тесты в Play Console) [Уровень A]</h4>' +
                '<p class="text-slatewarm mb-2">Позволяют тестировать иконку, скриншоты, feature graphic, видео, короткое и полное описания на реальном трафике стора.</p>' +
                '<ul class="space-y-1.5 text-xs">' +
                    '<li><strong>Лимит параллельности:</strong> 1 дефолтный графический эксперимент ИЛИ до 5 локализованных экспериментов одновременно.</li>' +
                    '<li><strong>Сроки:</strong> минимальный рекомендуемый срок — <strong>7 дней</strong> (учет будней и выходных); жесткий лимит автоостановки — <strong>6 месяцев</strong>.</li>' +
                    '<li><strong>Метрики цели:</strong> уникальные клики на установку, на открытие или на предрегистрацию при заданном доверительном интервале и MDE.</li>' +
                '</ul>',
            csl:
                '<h4 class="font-bold text-ink mb-2">🎯 Custom Store Listings (До 50 кастомных страниц) [Уровень A]</h4>' +
                '<p class="text-slatewarm mb-2">Позволяют адаптировать визуалы, тексты и глубокие ссылки под конкретную аудиторию без изменения основной страницы.</p>' +
                '<ul class="space-y-1.5 text-xs">' +
                    '<li><strong>Лимит:</strong> до <strong>50 кастомных страниц</strong> на одно приложение.</li>' +
                    '<li><strong>Таргетинг:</strong> по странам, по уникальным URL-параметрам (для рекламных кампаний и инфлюенсеров), по статусу установки (возврат неактивных пользователей) или по поисковым запросам Google Ads.</li>' +
                    '<li><strong>Эффект:</strong> рост релевантности первого экрана (CVR) напрямую снижает CPI в платных кампаниях и усиливает ранжирующий сигнал V_vel.</li>' +
                '</ul>',
            liveops:
                '<h4 class="font-bold text-ink mb-2">📣 Promotional Content (ранее LiveOps) и Featuring Uplift [Уровень A]</h4>' +
                '<p class="text-slatewarm mb-2">Инструмент продвижения событий, обновлений и спецпредложений на главной витрине, в поиске и в карточке приложения.</p>' +
                '<ul class="space-y-1.5 text-xs">' +
                    '<li><strong>Доступность:</strong> все игры без ограничений; неигровые приложения — по критериям <em>Premium Growth Tools</em> (≥1.6M MAU и активных установок в среднем за 3 мес. ИЛИ ≥2.0M за последний мес. ИЛИ ≥$40 000/мес IAP за 3 мес.).</li>' +
                    '<li><strong>Форматы:</strong> Time-limited events (до 30 дней), Major updates (до 28 дней; предрегистрация до 7 дней), Offers (реальная выгода ≥10% без лимита «первым 100»).</li>' +
                    '<li><strong>Графика и аналитика:</strong> 1920×1080 и 1080×1080 без текста/логотипов (безопасные зоны: 15% верх, 20% низ, 10% бока). Замер <strong>Featuring Uplift</strong> при доверии 95% (p ≤ 0.05).</li>' +
                '</ul>',
            indie:
                '<h4 class="font-bold text-ink mb-2">🌟 Редакционный фичеринг для инди-команд и AI-стартапов [Уровень A/B]</h4>' +
                '<p class="text-slatewarm mb-2">Даже без порогов Premium Growth Tools небольшие команды могут попасть в тематические подборки Google Play.</p>' +
                '<ul class="space-y-1.5 text-xs">' +
                    '<li><strong>Каналы подачи:</strong> форма номинации новинок (&lt;4 мес., рейтинг 3.0+ приложения / 3.8+ игры), <em>Indie Games Corner</em> (команды до 15 чел., рейтинг 3.8+) и <em>Apps Innovation Corner</em>.</li>' +
                    '<li><strong>Реальный бенчмарк (AppTweak):</strong> <strong>96%</strong> всех фичеренных приложений имеют рейтинг <strong>4.0 и выше</strong> (пик распределения — 4.2–4.6 ★).</li>' +
                    '<li><strong>Чек-лист редакции:</strong> соответствие Material Design, адаптация под планшеты/складные экраны, отсутствие сбоев в Vitals и полная локализация.</li>' +
                '</ul>'
        };

        var croBtns = document.querySelectorAll('.cro-btn');
        var croPanel = document.getElementById('croPanel');
        function renderCroPanel(key) {
            croPanel.innerHTML = croPanelsData[key];
        }
        for (var i = 0; i < croBtns.length; i++) {
            croBtns[i].addEventListener('click', function() {
                for (var j = 0; j < croBtns.length; j++) {
                    croBtns[j].classList.remove('bg-navy', 'text-white');
                    croBtns[j].classList.add('bg-sand', 'text-ink');
                }
                this.classList.remove('bg-sand', 'text-ink');
                this.classList.add('bg-navy', 'text-white');
                renderCroPanel(this.getAttribute('data-cro'));
            });
        }
        renderCroPanel('experiments');

        var feeCtx = document.getElementById('feeComparisonChart').getContext('2d');
        var feeChart = new Chart(feeCtx, {
            type: 'bar',
            data: {
                labels: [
                    wrapLabel('Google Play Billing (1-клик)', 16),
                    wrapLabel('Собственный биллинг в приложении', 16),
                    wrapLabel('Внешняя веб-ссылка (Web-to-App)', 16)
                ],
                datasets: [
                    {
                        label: 'Чистая выручка разработчика ($)',
                        data: [21250, 19964, 19964],
                        backgroundColor: '#2A6F68',
                        borderRadius: 4
                    },
                    {
                        label: 'Комиссия Google Service Fee ($)',
                        data: [2500, 2300, 2300],
                        backgroundColor: '#1E3A5F',
                        borderRadius: 4
                    },
                    {
                        label: 'Billing / Эквайринг ($)',
                        data: [1250, 736, 736],
                        backgroundColor: '#B45309',
                        borderRadius: 4
                    },
                    {
                        label: 'Потери из-за падения CVR ($)',
                        data: [0, 2000, 2000],
                        backgroundColor: '#D6D3D1',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { stacked: true, grid: { display: false } },
                    y: {
                        stacked: true,
                        beginAtZero: true,
                        title: { display: true, text: 'Распределение выручки ($ USD)', font: { size: 11 } },
                        grid: { color: '#E7E5E4' }
                    }
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { boxWidth: 11, font: { size: 10 } }
                    }
                }
            }
        });

        function updateFeeCalculator() {
            var gross = parseFloat(document.getElementById('feeGrossInput').value) || 0;
            var type = document.getElementById('feeProductType').value;
            var convDrop = parseFloat(document.getElementById('feeConvDrop').value) || 0;
            document.getElementById('feeConvDropVal').textContent = '-' + convDrop + '%';

            var serviceRate = (type === 'iap_large') ? 0.20 : 0.10;
            var gpBillingRate = 0.05;
            var extAcquiringRate = 0.032;

            var gpServiceFee = gross * serviceRate;
            var gpBillingFee = gross * gpBillingRate;
            var gpNet = gross - gpServiceFee - gpBillingFee;

            var retainedRatio = Math.max(0, 1 - convDrop / 100);
            var extGross = gross * retainedRatio;
            var lostFromCvr = gross - extGross;
            var extServiceFee = extGross * serviceRate;
            var extAcqFee = extGross * extAcquiringRate;
            var extNet = extGross - extServiceFee - extAcqFee;

            feeChart.data.datasets[0].data = [Math.round(gpNet), Math.round(extNet), Math.round(extNet)];
            feeChart.data.datasets[1].data = [Math.round(gpServiceFee), Math.round(extServiceFee), Math.round(extServiceFee)];
            feeChart.data.datasets[2].data = [Math.round(gpBillingFee), Math.round(extAcqFee), Math.round(extAcqFee)];
            feeChart.data.datasets[3].data = [0, Math.round(lostFromCvr), Math.round(lostFromCvr)];
            feeChart.update();

            var diff = gpNet - extNet;
            var verdict = document.getElementById('feeVerdictBox');
            if (diff > 0) {
                verdict.innerHTML =
                    '<div class="font-bold text-sage mb-1">Выгоднее Google Play Billing (+$' + Math.round(diff).toLocaleString('ru-RU') + '/мес)</div>' +
                    '<p class="text-slatewarm">При падении конверсии на ' + convDrop + '% экономия ~1.8% на эквайринге не перекрывает потерю покупателей вне 1-клик оплаты. Оптимально оставить Google Play Billing.</p>';
            } else {
                verdict.innerHTML =
                    '<div class="font-bold text-navy mb-1">Выгоднее внешний биллинг / Web (+$' + Math.round(Math.abs(diff)).toLocaleString('ru-RU') + '/мес)</div>' +
                    '<p class="text-slatewarm">Если ваша аудитория (например, B2B или Pro-пользователи AI) теряет менее ~2% на внешнем чекауте, собственный биллинг или веб-воронка увеличивают чистую маржу.</p>';
            }
        }

        ['feeGrossInput', 'feeProductType', 'feeConvDrop'].forEach(function(id) {
            document.getElementById(id).addEventListener('input', updateFeeCalculator);
            document.getElementById(id).addEventListener('change', updateFeeCalculator);
        });
        updateFeeCalculator();

        var growthChks = document.querySelectorAll('.growth-chk');
        function updateChecklistProgress() {
            var checked = 0;
            for (var i = 0; i < growthChks.length; i++) {
                if (growthChks[i].checked) checked++;
            }
            document.getElementById('checklistProgress').textContent = checked + ' / ' + growthChks.length;
        }
        for (var i = 0; i < growthChks.length; i++) {
            growthChks[i].addEventListener('change', updateChecklistProgress);
        }

        var bibliographyItems = [
            { cat: 'docs', level: 'A', title: 'App Discovery and Ranking — Play Console Help', desc: 'Официальные принципы релевантности, намерений, качества и персонализации выдачи.', url: 'https://support.google.com/googleplay/android-developer/answer/9958766?hl=en' },
            { cat: 'docs', level: 'A', title: 'Android Vitals — Android Developers', desc: 'Спецификация Core Vitals и порогов плохого поведения (Crash, ANR, Wake Locks, Memory, DEX).', url: 'https://developer.android.com/google/play/vitals' },
            { cat: 'docs', level: 'A', title: 'Monitor your app technical quality with Android vitals', desc: 'Методика расчета DAU, 28-дневного окна, Emerging Issues и Low Memory Kills.', url: 'https://support.google.com/googleplay/android-developer/answer/9844486?hl=en' },
            { cat: 'docs', level: 'A', title: 'Raising the bar on battery performance (Nov 2025)', desc: 'Введение порога excessive partial wake locks (>2 ч / 5% сессий) с 1 марта 2026 года.', url: 'https://android-developers.googleblog.com/2025/11/raising-bar-on-battery-performance.html' },
            { cat: 'docs', level: 'A', title: 'Best practices for your store listing — Play Console Help', desc: 'Официальные лимиты метаданных (30 / 80 / 4 000 знаков) и правила Metadata Policy.', url: 'https://support.google.com/googleplay/android-developer/answer/13393723?hl=en' },
            { cat: 'docs', level: 'A', title: 'Run A/B tests on your store listing — Play Console Help', desc: 'Правила Store Listing Experiments и автоостановки экспериментов через 6 месяцев.', url: 'https://support.google.com/googleplay/android-developer/answer/12053285?hl=en' },
            { cat: 'docs', level: 'A', title: 'Evaluate your promotional content performance', desc: 'Методика расчета Featuring Uplift при 95% доверительном интервале.', url: 'https://support.google.com/googleplay/android-developer/answer/12932124?hl=en' },
            { cat: 'docs', level: 'A', title: 'App testing requirements for new personal accounts', desc: 'Официальное правило 12 тестировщиков / 14 непрерывных дней для личных аккаунтов.', url: 'https://support.google.com/googleplay/android-developer/answer/14151465?hl=en' },
            { cat: 'docs', level: 'A', title: 'Protect your growth with the Play Integrity API (Nov 2025)', desc: 'Аппаратная защита, deviceRecall и встроенные диалоги восстановления.', url: 'https://developer.android.com/blog/posts/stronger-threat-detection-simpler-integration-protect-your-growth-with-the-play-integrity-api' },
            { cat: 'research', level: 'A', title: 'Cheng H.-T. et al. — Wide & Deep Learning (arXiv:1606.07792)', desc: 'Продакшен-архитектура рекомендаций Google Play (>10M оценок/сек за ~14 мс).', url: 'https://arxiv.org/abs/1606.07792' },
            { cat: 'research', level: 'A', title: 'Yang J. et al. — Mixed Negative Sampling (Google Research)', desc: 'Обучение двухбашенных нейросетей (Two-Tower) на этапе Retrieval в Google Play.', url: 'https://research.google/pubs/mixed-negative-sampling-for-learning-two-tower-neural-networks-in-recommendations/' },
            { cat: 'legal', level: 'A', title: 'US Court of Appeals 9th Circuit — Epic Games v. Google (2025)', desc: 'Постановление апелляционного суда, подтверждающее предписание об открытии экосистемы.', url: 'https://cdn.ca9.uscourts.gov/datastore/opinions/2025/07/31/24-6256.pdf' },
            { cat: 'legal', level: 'A', title: 'Epic Games v. Google & Samsung — Project Banyan Disclosure', desc: 'Раскрытие деталей Project Banyan и соглашений о разделе выручки (RSA) с OEM.', url: 'https://assets.bwbx.io/documents/users/iqjWHBFdfxIU/rxMyYVb99IDE/v0' },
            { cat: 'industry', level: 'B', title: 'AppTweak — Top Google Play Ranking Factors & ASO Report', desc: 'Бенчмарки фичеринга (96% приложений ≥4.0 ★, пик 4.2–4.6 ★) и факторов ранжирования.', url: 'https://www.apptweak.com/en/aso-blog/google-play-ranking-factors' },
            { cat: 'industry', level: 'B', title: 'Vmobify (May 2026) — Google Play Algorithm 2026', desc: 'Полевые тесты Velocity Decay Penalty, Uninstall Rate, частоты обновлений и In-App Review.', url: 'https://vmobify.com/blog/google-play-algorithm-2026' },
            { cat: 'industry', level: 'B', title: 'ASOMobile (2026) — Google Play Promotional Content', desc: 'Критерии Premium Growth Tools, правила акций (≥10%) и безопасные зоны графики.', url: 'https://asomobile.net/en/blog/google-play-promotional-content-2026/' },
            { cat: 'industry', level: 'B', title: 'BlueThrone (2026) — Google Play New Fees (2026)', desc: 'Финансовый разбор реформы комиссий (10% service + 5% billing) от 30 июня 2026 года.', url: 'https://bluethrone.io/blog/google-play-fees-2026' },
            { cat: 'industry', level: 'B', title: 'MobileAction (Dec 2025) — Store Listing Experiments', desc: 'Методология проведения A/B-тестов графики и описаний в Google Play.', url: 'https://www.mobileaction.co/blog/google-play-store-listing-experiments/' },
            { cat: 'industry', level: 'B', title: 'SplitMetrics — ASO on App Store and Google Play', desc: 'Сравнение лага индексации (2–3 недели) и NLP-подхода к полному описанию.', url: 'https://splitmetrics.com/blog/how-to-run-app-store-optimization-on-the-app-store-and-google-play-main-differences-and-tips/' },
            { cat: 'industry', level: 'B', title: 'AppInstitute (Dec 2026) — Closed Testing: 12 Testers / 14 Days', desc: 'Детальный разбор правил и сроков проверки закрытого тестирования.', url: 'https://appinstitute.com/google-play-closed-testing-12-testers/' }
        ];

        function renderBibliography() {
            var query = document.getElementById('bibSearchInput').value.toLowerCase().trim();
            var cat = document.getElementById('bibCategoryFilter').value;
            var container = document.getElementById('bibliographyList');
            var html = '';

            for (var i = 0; i < bibliographyItems.length; i++) {
                var item = bibliographyItems[i];
                if (cat !== 'all' && item.cat !== cat) continue;
                if (query && item.title.toLowerCase().indexOf(query) === -1 && item.desc.toLowerCase().indexOf(query) === -1) continue;

                var badgeCls = item.level === 'A'
                    ? 'bg-emerald-50 text-sage border-emerald-200'
                    : 'bg-sand text-navy border-stone-300';

                html +=
                    '<div class="p-3.5 rounded-xl bg-alabaster border border-stone-200 flex flex-col justify-between gap-2">' +
                        '<div>' +
                            '<div class="flex items-start justify-between gap-2 mb-1">' +
                                '<span class="font-bold text-ink">' + (i + 1) + '. ' + item.title + '</span>' +
                                '<span class="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded border ' + badgeCls + '">Ур. ' + item.level + '</span>' +
                            '</div>' +
                            '<p class="text-slatewarm leading-relaxed">' + item.desc + '</p>' +
                        '</div>' +
                        '<a href="' + item.url + '" target="_blank" rel="noopener noreferrer" class="text-navy font-semibold hover:underline break-all">' +
                            'Открыть источник ↗' +
                        '</a>' +
                    '</div>';
            }

            if (!html) {
                html = '<div class="col-span-2 p-4 text-center text-slatewarm bg-alabaster rounded-xl border border-stone-200">По вашему запросу источники не найдены.</div>';
            }
            container.innerHTML = html;
        }

        document.getElementById('bibSearchInput').addEventListener('input', renderBibliography);
        document.getElementById('bibCategoryFilter').addEventListener('change', renderBibliography);
        renderBibliography();

        var evBtns = document.querySelectorAll('.ev-btn');
        var evCards = document.querySelectorAll('.ev-card');
        for (var i = 0; i < evBtns.length; i++) {
            evBtns[i].addEventListener('click', function() {
                var selected = this.getAttribute('data-level');
                for (var j = 0; j < evBtns.length; j++) {
                    evBtns[j].classList.remove('bg-navy', 'text-white');
                    evBtns[j].classList.add('bg-white', 'text-ink', 'border', 'border-stone-300');
                }
                this.classList.remove('bg-white', 'text-ink', 'border', 'border-stone-300');
                this.classList.add('bg-navy', 'text-white');

                for (var k = 0; k < evCards.length; k++) {
                    var cardLevel = evCards[k].getAttribute('data-ev');
                    if (selected === 'all' || cardLevel === selected) {
                        evCards[k].classList.remove('opacity-35');
                        if (selected !== 'all') {
                            evCards[k].classList.add('ring-2', 'ring-navy');
                        } else {
                            evCards[k].classList.remove('ring-2', 'ring-navy');
                        }
                    } else {
                        evCards[k].classList.add('opacity-35');
                        evCards[k].classList.remove('ring-2', 'ring-navy');
                    }
                }
            });
        }

      started = true;
      requestAnimationFrame(function () {
        resizeCharts();
        setTimeout(resizeCharts, 80);
        setTimeout(resizeCharts, 300);
      });
      return true;
    } catch (err) {
      console.error('Play Market guide init failed', err);
      started = false;
      return false;
    }
  }
  function tryBoot() {
    boot();
  }
  window.addEventListener('hashchange', function () {
    if (String(location.hash || '').indexOf('knowledge/play-market') !== -1) {
      setTimeout(function () { boot(); resizeCharts(); }, 30);
    }
  });
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(tryBoot, 0);
    setTimeout(tryBoot, 120);
    setTimeout(tryBoot, 500);
  });
  window.__initPlayMarketGuide = function () {
    setTimeout(function () { boot(); resizeCharts(); }, 20);
  };
})();
