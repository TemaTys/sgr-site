(function () {
  'use strict';

  var mount = document.querySelector('[data-sgr2-table]');
  if (!mount) return;

  var lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
  var dataUrl = mount.getAttribute('data-src');

  // Sixteen states of the SGR cycle: twelve windows and four gaps
  var STATES = [
    { code: 'W1', group: 'new', ru: 'Волна перед Новолунием', en: 'Wave before New Moon', chipRu: 'W1 · перед', chipEn: 'W1 · before' },
    { code: 'W2', group: 'new', ru: 'День Новолуния', en: 'Day of New Moon', chipRu: 'W2 · день', chipEn: 'W2 · day' },
    { code: 'W3', group: 'new', ru: 'Волна после Новолуния', en: 'Wave after New Moon', chipRu: 'W3 · после', chipEn: 'W3 · after' },
    { code: 'A', group: 'new', ru: 'Промежуток A', en: 'Gap A', chipRu: 'A · промежуток', chipEn: 'A · gap' },
    { code: 'W4', group: 'first', ru: 'Волна перед Первой четвертью', en: 'Wave before First Quarter', chipRu: 'W4 · перед', chipEn: 'W4 · before' },
    { code: 'W5', group: 'first', ru: 'День Первой четверти', en: 'Day of First Quarter', chipRu: 'W5 · день', chipEn: 'W5 · day' },
    { code: 'W6', group: 'first', ru: 'Волна после Первой четверти', en: 'Wave after First Quarter', chipRu: 'W6 · после', chipEn: 'W6 · after' },
    { code: 'B', group: 'first', ru: 'Промежуток B', en: 'Gap B', chipRu: 'B · промежуток', chipEn: 'B · gap' },
    { code: 'W7', group: 'full', ru: 'Волна перед Полнолунием', en: 'Wave before Full Moon', chipRu: 'W7 · перед', chipEn: 'W7 · before' },
    { code: 'W8', group: 'full', ru: 'День Полнолуния', en: 'Day of Full Moon', chipRu: 'W8 · день', chipEn: 'W8 · day' },
    { code: 'W9', group: 'full', ru: 'Волна после Полнолуния', en: 'Wave after Full Moon', chipRu: 'W9 · после', chipEn: 'W9 · after' },
    { code: 'C', group: 'full', ru: 'Промежуток C', en: 'Gap C', chipRu: 'C · промежуток', chipEn: 'C · gap' },
    { code: 'W10', group: 'last', ru: 'Волна перед Последней четвертью', en: 'Wave before Last Quarter', chipRu: 'W10 · перед', chipEn: 'W10 · before' },
    { code: 'W11', group: 'last', ru: 'День Последней четверти', en: 'Day of Last Quarter', chipRu: 'W11 · день', chipEn: 'W11 · day' },
    { code: 'W12', group: 'last', ru: 'Волна после Последней четверти', en: 'Wave after Last Quarter', chipRu: 'W12 · после', chipEn: 'W12 · after' },
    { code: 'D', group: 'last', ru: 'Промежуток D', en: 'Gap D', chipRu: 'D · промежуток', chipEn: 'D · gap' }
  ];
  var STATE_MAP = {};
  STATES.forEach(function (s) { STATE_MAP[s.code] = s; });

  var GROUPS = [
    { code: 'new', ru: 'Новолуние', en: 'New Moon' },
    { code: 'first', ru: 'Первая четверть', en: 'First Quarter' },
    { code: 'full', ru: 'Полнолуние', en: 'Full Moon' },
    { code: 'last', ru: 'Последняя четверть', en: 'Last Quarter' }
  ];

  var SOURCES = [
    { code: 'cities', ru: 'Города', en: 'Cities' },
    { code: 'nyc911', ru: 'Служба 911', en: '911' },
    { code: 'nycems', ru: 'Скорая помощь', en: 'EMS' },
    { code: 'search', ru: 'Поисковые запросы', en: 'Search queries' },
    { code: 'sleep', ru: 'Сон', en: 'Sleep' }
  ];

  var STR = {
    ru: {
      allStates: 'Все состояния',
      allSources: 'Все источники',
      sourceLabel: 'Источник',
      empty: 'Нет строк по выбранному фильтру.',
      error: 'Не удалось загрузить таблицу данных.',
      ci: '95 % ДИ',
      series: function (k, same) { return k + ' ' + plural(k, 'ряд', 'ряда', 'рядов') + ' · тот же знак в ' + same; },
      sleep: function (people, nights) { return people + ' участник · ' + group(nights) + ' ночей'; },
      summary: function (shown, total) { return 'Показано ' + shown + ' из ' + total + ' сигналов · порядок по состояниям цикла'; }
    },
    en: {
      allStates: 'All states',
      allSources: 'All sources',
      sourceLabel: 'Source',
      empty: 'No rows match this filter.',
      error: 'Could not load the data table.',
      ci: '95% CI',
      series: function (k, same) { return k + ' series · same sign in ' + same; },
      sleep: function (people, nights) { return people + ' participants · ' + group(nights) + ' nights'; },
      summary: function (shown, total) { return 'Showing ' + shown + ' of ' + total + ' signals · ordered by state of the cycle'; }
    }
  }[lang];

  var activeState = 'all';
  var activeSource = 'all';
  var ALL_ROWS = [];

  fetch(dataUrl)
    .then(function (res) { return res.json(); })
    .then(function (rows) {
      ALL_ROWS = rows;
      renderFilters();
      renderTable();
    })
    .catch(function () {
      var tbody = document.querySelector('[data-sgr2-tbody]');
      if (tbody) tbody.innerHTML = '<tr><td colspan="6" class="data-table__empty">' + escapeHtml(STR.error) + '</td></tr>';
    });

  function matches(r, state, source) {
    return (state === 'all' || r.state === state) && (source === 'all' || r.src === source);
  }

  function count(state, source) {
    return ALL_ROWS.filter(function (r) { return matches(r, state, source); }).length;
  }

  function renderFilters() {
    var bar = document.querySelector('[data-sgr2-filters]');
    if (!bar) return;
    bar.innerHTML = '';

    var allGroup = document.createElement('div');
    allGroup.className = 'filter-group';
    allGroup.appendChild(chip('state', 'all', STR.allStates, count('all', activeSource)));
    bar.appendChild(allGroup);

    GROUPS.forEach(function (g) {
      var el = document.createElement('div');
      el.className = 'filter-group';
      var label = document.createElement('span');
      label.className = 'filter-group__label';
      label.textContent = g[lang];
      el.appendChild(label);
      STATES.filter(function (s) { return s.group === g.code; }).forEach(function (s) {
        el.appendChild(chip('state', s.code, lang === 'en' ? s.chipEn : s.chipRu, count(s.code, activeSource), s[lang]));
      });
      bar.appendChild(el);
    });

    var src = document.createElement('div');
    src.className = 'filter-group filter-group--sources';
    var srcLabel = document.createElement('span');
    srcLabel.className = 'filter-group__label';
    srcLabel.textContent = STR.sourceLabel;
    src.appendChild(srcLabel);
    src.appendChild(chip('source', 'all', STR.allSources, count(activeState, 'all')));
    SOURCES.forEach(function (s) {
      src.appendChild(chip('source', s.code, s[lang], count(activeState, s.code)));
    });
    bar.appendChild(src);
  }

  function chip(kind, code, label, n, title) {
    var active = (kind === 'state' ? activeState : activeSource) === code;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-chip' + (active ? ' is-active' : '');
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.setAttribute('data-kind', kind);
    btn.setAttribute('data-code', code);
    if (title) btn.title = title;
    btn.innerHTML = '<span>' + escapeHtml(label) + '</span><span class="filter-chip__count">' + n + '</span>';
    btn.addEventListener('click', function () {
      if (kind === 'state') activeState = code; else activeSource = code;
      renderFilters();
      renderTable();
    });
    return btn;
  }

  function renderTable() {
    var filtered = ALL_ROWS.filter(function (r) { return matches(r, activeState, activeSource); });

    var summary = document.querySelector('[data-sgr2-summary]');
    if (summary) summary.textContent = STR.summary(filtered.length, ALL_ROWS.length);

    var tbody = document.querySelector('[data-sgr2-tbody]');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="data-table__empty">' + escapeHtml(STR.empty) + '</td></tr>';
      return;
    }

    var frag = document.createDocumentFragment();
    filtered.forEach(function (r) { frag.appendChild(buildRow(r)); });
    tbody.appendChild(frag);
    var box = mount.closest('.table-scroll');
    if (box) box.scrollTop = 0;
  }

  function buildRow(r) {
    var tr = document.createElement('tr');
    var st = STATE_MAP[r.state];

    tr.appendChild(cell('<span class="state-badge state-badge--' + (st ? st.group : 'new') + '">' + escapeHtml(r.state) + '</span><span class="row-sub">' + escapeHtml(st ? st[lang] : r.state) + '</span>'));

    var label = r[lang === 'en' ? 'label_en' : 'label_ru'] || r.code;
    tr.appendChild(cell('<span class="row-label">' + escapeHtml(label) + '</span><span class="row-sub">' + escapeHtml(r.code) + '</span>'));

    tr.appendChild(cell(escapeHtml(r[lang === 'en' ? 'family_en' : 'family_ru'] || '')));

    tr.appendChild(cell(effectHtml(r)));

    tr.appendChild(cell(detailHtml(r)));

    tr.appendChild(cell('<span class="source-badge source-badge--' + escapeHtml(r.src) + '">' + escapeHtml(r[lang === 'en' ? 'source_en' : 'source_ru']) + '</span>'));

    return tr;
  }

  function effectHtml(r) {
    var cls = r.value < 0 ? 'effect-neg' : 'effect-pos';
    var arrow = r.value < 0 ? '↓' : '↑';
    var main = arrow + ' ' + fmt(r.value, r.unit, true) + unitText(r.unit);
    var ci = STR.ci + ' [' + fmt(r.low, r.unit, false) + '; ' + fmt(r.high, r.unit, false) + ']';
    return '<span class="' + cls + '">' + escapeHtml(main) + '</span><span class="row-sub">' + escapeHtml(ci) + ' · p = ' + escapeHtml(fmtP(r.p)) + '</span>';
  }

  function detailHtml(r) {
    if (typeof r.early === 'number' && typeof r.late === 'number') {
      var a = r[lang === 'en' ? 'early_en' : 'early_ru'] + ': ' + fmt(r.early, r.unit, true) + unitText(r.unit);
      var b = r[lang === 'en' ? 'late_en' : 'late_ru'] + ': ' + fmt(r.late, r.unit, true) + unitText(r.unit);
      return '<span class="period-line">' + escapeHtml(a) + '</span><span class="period-line">' + escapeHtml(b) + '</span>';
    }
    if (r.k) {
      return '<span class="period-line">' + escapeHtml(STR.series(r.k, r.value < 0 ? r.neg : r.pos)) + '</span>';
    }
    if (r.people) {
      return '<span class="period-line">' + escapeHtml(STR.sleep(r.people, r.nights)) + '</span>';
    }
    return '';
  }

  function unitText(unit) {
    if (unit === 'pct') return lang === 'en' ? '%' : '\u00a0%';
    return '\u00a0' + unitLabel(unit);
  }

  function unitLabel(unit) {
    if (unit === 'pct') return '%';
    if (unit === 'sd') return 'SD';
    return lang === 'en' ? 'min' : 'мин';
  }

  function fmt(v, unit, signed) {
    if (typeof v !== 'number') return '—';
    var digits = unit === 'sd' ? 2 : (Math.abs(v) < 1 && unit === 'pct' ? 2 : 1);
    var s = Math.abs(v).toFixed(digits);
    if (lang === 'ru') s = s.replace('.', ',');
    var sign = v < 0 ? '−' : (signed ? '+' : '');
    return sign + s;
  }

  function fmtP(p) {
    if (typeof p !== 'number') return '—';
    var s = p < 0.001 ? p.toFixed(4) : p.toFixed(3);
    return lang === 'ru' ? s.replace('.', ',') : s;
  }

  function group(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'ru' ? '\u00a0' : ',');
  }

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }

  function cell(html) {
    var td = document.createElement('td');
    td.innerHTML = html;
    return td;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
})();
