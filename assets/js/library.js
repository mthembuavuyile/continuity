/* ==========================================================================
   Continuity Learning — Resource Library engine
   Search · faceted filters · sort · URL sharing · PDF preview · downloads
   Data comes from data/resources.js (window.CL_RESOURCES)
   ========================================================================== */
(function () {
  'use strict';

  var DATA = (window.CL_RESOURCES || []).slice();

  /* ---------- Config ---------- */
  var GRADE_ORDER = ['12', '11', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'University'];
  var TYPE_ORDER = ['Textbook', 'Study Guide', 'Worksheet', 'Memorandum', 'Question Paper', 'Study Notes'];
  var TYPE_PLURAL = { 'Textbook': 'textbooks', 'Study Guide': 'study guides', 'Question Paper': 'past question papers', 'Memorandum': 'memorandums', 'Worksheet': 'worksheets', 'Study Notes': 'study notes' };
  /* Filters always offer the full planned catalogue. Options with no files yet
     show a "Soon" badge and a friendly coming-soon panel instead of results. */
  var PLANNED = {
    grade: ['12', '11', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'University'],
    type: ['Textbook', 'Worksheet', 'Memorandum', 'Question Paper', 'Study Notes'],
    subject: ['Mathematics', 'Physical Sciences', 'Life Sciences', 'Mathematical Literacy', 'Natural Sciences', 'English', 'Python & Data Science']
  };
  var TYPE_TAG = { 'Textbook': 'tag-green', 'Study Guide': 'tag-green', 'Question Paper': 'tag-navy', 'Memorandum': 'tag-green', 'Worksheet': 'tag-amber', 'Study Notes': 'tag-violet' };
  var LARGE_FILE_BYTES = 5 * 1024 * 1024;
  var SUBJECT_COLOR = {
    'Mathematics': ['#163A65', '#E8EEF7'],
    'Mathematical Literacy': ['#8A5B00', '#FDF3DD'],
    'Physical Sciences': ['#2B7A46', '#ECF8F0'],
    'Life Sciences': ['#0F766E', '#E0F5F2'],
    'Natural Sciences': ['#2B7A46', '#ECF8F0'],
    'English': ['#1E4A80', '#E8EEF7'],
    'Calculus': ['#5B3FA8', '#EFEAFB'],
    'Linear Algebra': ['#5B3FA8', '#EFEAFB'],
    'Statistics': ['#5B3FA8', '#EFEAFB'],
    'Python & Data Science': ['#B4380F', '#FDECE4'],
    'SQL': ['#B4380F', '#FDECE4']
  };
  var PAGE_SIZE = 24;

  var I = {
    doc: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6M7 3h7l5 5v11a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"/></svg>',
    check: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>',
    eye: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    download: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14"/></svg>',
    pages: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V5a2 2 0 012-2h7l3 3v11a2 2 0 01-2 2h-2M6 7h7l3 3v9a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2z"/></svg>',
    cal: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path stroke-linecap="round" d="M3 10h18M8 3v4m8-4v4"/></svg>',
    size: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 0v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7"/></svg>',
    link: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5-5 5M6 12h12"/></svg>',
    x: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>'
  };

  /* ---------- Helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function gradeLabel(g) { return g === 'University' ? 'University' : 'Grade ' + g; }
  function fmtSize(b) { if (!b) return ''; if (b < 1024 * 1024) return Math.max(1, Math.round(b / 1024)) + ' KB'; return (b / 1048576).toFixed(1).replace(/\.0$/, '') + ' MB'; }
  function filePath(r) { if (r.url) return r.url; if (r.file) return 'files/' + r.file; return ''; }
  function previewPath(r) { if (r.previewUrl) return r.previewUrl; if (r.previewFile) return 'files/' + r.previewFile; return filePath(r); }
  function isLarge(r) { return (r.size && r.size >= LARGE_FILE_BYTES) || r.type === 'Textbook' || r.type === 'Study Guide'; }
  function hwUrl(r) {
    var txt = 'Hi Continuity Learning, I need homework/study help with ' + gradeLabel(r.grade) + ' ' + r.subject + ' (' + r.title + ').';
    return 'https://wa.me/27614150961?text=' + encodeURIComponent(txt);
  }
  function orderBookUrl(r) {
    var txt = 'Hi Continuity Learning, please let me know how to get a copy of "' + r.title + '" (' + gradeLabel(r.grade) + ').';
    return 'https://wa.me/27614150961?text=' + encodeURIComponent(txt);
  }
  function byId(id) { for (var i = 0; i < DATA.length; i++) if (DATA[i].id === id) return DATA[i]; return null; }
  function fileName(r) { return 'Continuity-Learning_' + r.title.replace(/[—–]/g, '-').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.pdf'; }

  function highlight(text, tokens) {
    var safe = esc(text);
    if (!tokens || !tokens.length) return safe;
    tokens.forEach(function (t) {
      if (t.length < 2) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      safe = safe.replace(re, '<mark>$1</mark>');
    });
    return safe;
  }

  /* ---------- Card renderer (shared with home page) ---------- */
  function renderCard(r, opts) {
    opts = opts || {};
    var col = SUBJECT_COLOR[r.subject] || ['#163A65', '#E8EEF7'];
    var sub = [r.subject];
    if (r.session) sub.push(r.session + ' ' + (r.year || ''));
    else if (r.year) sub.push(r.year + ' edition');
    var meta = [];
    if (r.pages) meta.push('<span>' + I.pages + r.pages + (r.pages === 1 ? ' page' : ' pages') + '</span>');
    if (r.size) meta.push('<span>' + I.size + fmtSize(r.size) + '</span>');
    if (opts.compact && r.year) meta.push('<span>' + I.cal + r.year + '</span>');

    var related = '';
    var relId = r.memo || r.paperOf;
    var rel = relId && byId(relId);
    if (rel) {
      var lbl = r.memo ? 'Matching memorandum' : (rel.type === 'Question Paper' ? 'Matching question paper' : 'Matching worksheets');
      related = opts.compact
        ? '<a class="res-link" href="resources.html?id=' + encodeURIComponent(relId) + '">' + lbl + I.link + '</a>'
        : '<button type="button" class="res-link" data-action="jump" data-id="' + esc(relId) + '">' + lbl + I.link + '</button>';
    }

    var previewLbl = (isLarge(r) && (r.previewFile || r.previewUrl)) ? 'Sample' : 'Preview';
    var preview = opts.compact
      ? '<a class="btn btn-outline" href="resources.html?preview=' + encodeURIComponent(r.id) + '">' + I.eye + previewLbl + '</a>'
      : '<button type="button" class="btn btn-outline" data-action="preview" data-id="' + esc(r.id) + '" aria-label="Preview ' + esc(r.title) + '">' + I.eye + previewLbl + '</button>';

    var dlHref = filePath(r);
    var dlBtn = (r.pendingUpload || r.access === 'order' || !dlHref)
      ? '<a class="btn btn-navy" href="' + esc(orderBookUrl(r)) + '" target="_blank" rel="noopener">Request PDF (' + esc(fmtSize(r.size) || 'Full') + ')</a>'
      : '<a class="btn btn-navy" href="' + esc(dlHref) + '" download="' + esc(fileName(r)) + '" data-action="download" data-id="' + esc(r.id) + '">' + I.download + (isLarge(r) && r.size ? 'Full (' + esc(fmtSize(r.size)) + ')' : 'Download') + '</a>';

    var hwRow = opts.compact ? '' : '<div class="res-hw"><span>Stuck on this topic?</span><a href="' + esc(hwUrl(r)) + '" target="_blank" rel="noopener">Get homework help →</a></div>';

    return '' +
      '<article class="res-card" id="r-' + esc(r.id) + '" data-id="' + esc(r.id) + '">' +
        '<div class="res-top">' +
          '<div class="res-icon" style="--rc:' + col[0] + ';--rc-bg:' + col[1] + '" aria-hidden="true">' + I.doc + (r.type === 'Textbook' ? 'BOOK' : 'PDF') + '</div>' +
          '<div class="res-tags"><span class="tag tag-navy">' + esc(gradeLabel(r.grade)) + '</span><span class="tag ' + (TYPE_TAG[r.type] || 'tag-navy') + '">' + esc(r.type) + '</span></div>' +
        '</div>' +
        '<div class="res-body">' +
          '<h3>' + highlight(r.title, opts.tokens) + '</h3>' +
          '<p class="res-sub">' + esc(sub.join(' · ')) + '</p>' +
          (meta.length ? '<div class="res-meta">' + meta.join('') + (isLarge(r) ? '<span class="data-warn">Large file</span>' : '') + '</div>' : '') +
          related +
          hwRow +
        '</div>' +
        '<div class="res-actions">' + preview + dlBtn +
        '</div>' +
      '</article>';
  }
  window.CL_renderCard = renderCard;

  /* ==========================================================================
     Library page
     ========================================================================== */
  var root = document.getElementById('library');
  if (!root) return;

  var els = {
    search: document.getElementById('lib-search'),
    searchForm: document.getElementById('lib-search-form'),
    grid: document.getElementById('res-grid'),
    empty: document.getElementById('lib-empty'),
    count: document.getElementById('lib-count'),
    chips: document.getElementById('lib-chips'),
    sort: document.getElementById('lib-sort'),
    more: document.getElementById('lib-more'),
    moreBtn: document.getElementById('lib-more-btn'),
    moreInfo: document.getElementById('lib-more-info'),
    filters: document.getElementById('lib-filters'),
    reset: document.getElementById('lib-reset'),
    filterBtn: document.getElementById('lib-filter-btn'),
    filterCount: document.getElementById('lib-filter-count'),
    drawerApply: document.getElementById('lib-drawer-apply'),
    drawerReset: document.getElementById('lib-drawer-reset'),
    backdrop: document.getElementById('lib-backdrop'),
    viewBtns: document.querySelectorAll('[data-view]'),
    quick: document.querySelectorAll('[data-quick]'),
    modal: document.getElementById('preview-modal')
  };

  function withPlanned(key) {
    var list = (PLANNED[key] || []).slice();
    uniq(key).map(String).forEach(function (v) { if (list.indexOf(v) === -1) list.push(v); });
    return list;
  }
  var GROUPS = [
    { key: 'grade', title: 'Grade', values: function () { return withPlanned('grade').sort(function (a, b) { return GRADE_ORDER.indexOf(a) - GRADE_ORDER.indexOf(b); }); }, label: gradeLabel, cols: 2 },
    { key: 'type', title: 'Resource type', values: function () { return withPlanned('type').sort(function (a, b) { return TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b); }); } },
    { key: 'subject', title: 'Subject', values: function () {
      var planned = PLANNED.subject;
      return withPlanned('subject').sort(function (a, b) {
        return (countOf('subject', b) > 0) - (countOf('subject', a) > 0) || countOf('subject', b) - countOf('subject', a) ||
          (planned.indexOf(a) + 1 || 99) - (planned.indexOf(b) + 1 || 99) || a.localeCompare(b);
      });
    } },
    /* Year & paper only appear once there is something to choose between */
    { key: 'year', title: 'Year', values: function () { var y = uniq('year'); return y.length > 1 ? y.sort(function (a, b) { return b - a; }).map(String) : []; }, cols: 2 },
    { key: 'paper', title: 'Paper', values: function () { return uniq('paper').sort(); }, cols: 2 }
  ];
  function uniq(k) { var s = {}; DATA.forEach(function (r) { if (r[k] != null && r[k] !== '') s[r[k]] = 1; }); return Object.keys(s).map(function (v) { return k === 'year' ? Number(v) : v; }); }
  function countOf(k, v) { return DATA.filter(function (r) { return String(r[k]) === String(v); }).length; }

  var state = { q: '', grade: [], type: [], subject: [], year: [], paper: [], sort: 'newest', view: 'grid', limit: PAGE_SIZE };

  /* ---------- Search index ---------- */
  var SYN = [
    [/\bmaths?\b/g, 'mathematics'], [/\bmath lit(eracy)?\b/g, 'mathematical literacy'], [/\bphysics\b|\bphysical science\b|\bphysci\b/g, 'physical sciences'],
    [/\bchemistry\b/g, 'physical sciences'], [/\blife science\b|\bbiology\b/g, 'life sciences'], [/\bmemos?\b|\bmemorandums?\b|\banswers?\b/g, 'memorandum'],
    [/\bpapers?\b(?!\s*\d)/g, 'paper'], [/\bpaper\s*([12])\b/g, 'p$1'], [/\bgr(ade)?\s*(\d{1,2})\b/g, 'g$2'], [/\bmatric\b/g, 'g12'],
    [/\bworksheets?\b|\bexercises?\b|\bpractice\b/g, 'worksheet'], [/\bnotes?\b|\bsummary\b|\bsummaries\b/g, 'notes'], [/\btextbooks?\b|\bbooks?\b|\bguides?\b/g, 'textbook guide'],
    [/\buni(versity)?\b|\bvarsity\b/g, 'university'], [/\bnov(ember)?\b/g, 'november'], [/\bjun(e)?\b/g, 'june']
  ];
  function norm(s) {
    s = ' ' + String(s).toLowerCase().replace(/[—–\-_/]+/g, ' ').replace(/[^\w&+ ]+/g, ' ') + ' ';
    SYN.forEach(function (p) { s = s.replace(p[0], p[1]); });
    return s.replace(/\s+/g, ' ').trim();
  }
  DATA.forEach(function (r) {
    var extra = [r.grade === 'University' ? 'university tertiary' : 'g' + r.grade + ' grade ' + r.grade, r.grade === '12' ? 'matric nsc' : '', r.type, r.type === 'Question Paper' ? 'paper exam question' : '', r.paper || '', r.session || '', r.year || '', r.topic || ''];
    r._hay = norm([r.title, r.subject].concat(extra).join(' '));
    r._title = norm(r.title + ' ' + r.subject);
  });
  function tokensOf(q) { return norm(q).split(' ').filter(Boolean); }
  function rawTokens(q) { return String(q).trim().split(/\s+/).filter(function (t) { return t.length > 1; }); }

  /* ---------- Filtering ---------- */
  function matches(r, skipKey, tokens) {
    for (var g = 0; g < GROUPS.length; g++) {
      var k = GROUPS[g].key;
      if (k === skipKey) continue;
      var sel = state[k];
      if (sel.length && sel.indexOf(String(r[k])) === -1) return false;
    }
    if (tokens && tokens.length) {
      for (var t = 0; t < tokens.length; t++) if (r._hay.indexOf(tokens[t]) === -1) return false;
    }
    return true;
  }
  function score(r, tokens) {
    var s = 0;
    tokens.forEach(function (t) { if (r._title.indexOf(t) !== -1) s += 3; if (r._hay.indexOf(' ' + t) !== -1) s += 1; });
    return s;
  }
  var SORTS = {
    relevance: null,
    newest: function (a, b) { return (b.year - a.year) || (GRADE_ORDER.indexOf(a.grade) - GRADE_ORDER.indexOf(b.grade)) || a.subject.localeCompare(b.subject) || TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) || a.title.localeCompare(b.title); },
    oldest: function (a, b) { return (a.year - b.year) || a.title.localeCompare(b.title); },
    az: function (a, b) { return a.title.localeCompare(b.title); },
    grade: function (a, b) { return (GRADE_ORDER.indexOf(a.grade) - GRADE_ORDER.indexOf(b.grade)) || a.subject.localeCompare(b.subject) || (b.year - a.year) || a.title.localeCompare(b.title); }
  };

  function results() {
    var tokens = tokensOf(state.q);
    var list = DATA.filter(function (r) { return matches(r, null, tokens); });
    var sortKey = state.sort;
    if (sortKey === 'relevance' && !tokens.length) sortKey = 'newest';
    if (sortKey === 'relevance') {
      list.forEach(function (r) { r._score = score(r, tokens); });
      list.sort(function (a, b) { return (b._score - a._score) || SORTS.newest(a, b); });
    } else {
      list.sort(SORTS[sortKey]);
    }
    return list;
  }

  /* ---------- Build sidebar ---------- */
  function buildFilters() {
    els.filters.innerHTML = GROUPS.map(function (g) {
      var vals = g.values();
      if (!vals.length) return '';
      return '<fieldset class="f-group" data-group="' + g.key + '" style="border:0;margin:0;min-width:0">' +
        '<legend class="sr-only">' + esc(g.title) + '</legend><h3 aria-hidden="true">' + esc(g.title) + '</h3>' +
        '<div class="f-opts' + (g.cols === 2 ? ' f-grid-2' : '') + '">' +
        vals.map(function (v) {
          var label = g.label ? g.label(v) : v;
          return '<label class="f-opt"><input type="checkbox" name="' + g.key + '" value="' + esc(v) + '"><span class="box">' + I.check + '</span><span class="f-label">' + esc(label) + '</span><span class="count" data-count></span></label>';
        }).join('') +
        '</div></fieldset>';
    }).join('');
  }

  function updateCounts() {
    var tokens = tokensOf(state.q);
    GROUPS.forEach(function (g) {
      var base = DATA.filter(function (r) { return matches(r, g.key, tokens); });
      els.filters.querySelectorAll('input[name="' + g.key + '"]').forEach(function (inp) {
        var n = base.filter(function (r) { return String(r[g.key]) === inp.value; }).length;
        var soon = countOf(g.key, inp.value) === 0;
        inp.checked = state[g.key].indexOf(inp.value) !== -1;
        var opt = inp.closest('.f-opt');
        opt.querySelector('[data-count]').textContent = soon ? 'Soon' : n;
        opt.classList.toggle('is-soon', soon);
        opt.classList.toggle('is-zero', !soon && n === 0 && !inp.checked);
      });
    });
  }

  function activeCount() { return GROUPS.reduce(function (n, g) { return n + state[g.key].length; }, 0); }

  function renderChips() {
    var html = [];
    if (state.q) html.push('<button type="button" class="chip" data-chip="q"><small>Search:</small> “' + esc(state.q) + '”' + I.x + '</button>');
    GROUPS.forEach(function (g) {
      state[g.key].forEach(function (v) {
        html.push('<button type="button" class="chip" data-chip="' + g.key + '" data-value="' + esc(v) + '" aria-label="Remove filter ' + esc(g.label ? g.label(v) : v) + '">' + esc(g.label ? g.label(v) : v) + I.x + '</button>');
      });
    });
    if (html.length > 1) html.push('<button type="button" class="chip clear" data-chip="all">Clear all</button>');
    els.chips.innerHTML = html.join('');
  }

  /* ---------- Render ---------- */
  var lastList = [];
  var bookShelfEl = document.getElementById('book-shelf');
  function isShelfBook(r) { return r.featuredBook || r.type === 'Textbook' || r.type === 'Study Guide'; }
  var SHELF_BOOKS = DATA.filter(isShelfBook);

  function render(opts) {
    opts = opts || {};
    var all = results();
    /* With no search/filters the textbook shelf is shown above, so the grid lists the rest */
    var showShelf = !activeCount() && !state.q && SHELF_BOOKS.length > 0;
    if (bookShelfEl) bookShelfEl.hidden = !showShelf;
    var list = showShelf ? all.filter(function (r) { return !isShelfBook(r); }) : all;
    lastList = list;
    var shown = list.slice(0, state.limit);
    var tokens = rawTokens(state.q);
    els.grid.innerHTML = shown.map(function (r) { return renderCard(r, { tokens: tokens }); }).join('');
    els.grid.classList.toggle('is-list', state.view === 'list');
    els.empty.hidden = all.length > 0;
    els.grid.hidden = list.length === 0;
    if (!all.length) renderEmpty();
    if (showShelf) {
      els.count.innerHTML = list.length + ' <span>worksheets, memos &amp; notes · plus ' + SHELF_BOOKS.length + ' textbooks above</span>';
    } else {
      els.count.innerHTML = list.length + ' <span>' + (list.length === 1 ? 'resource' : 'resources') + (activeCount() || state.q ? ' found' : ' available') + '</span>';
    }
    els.more.hidden = list.length <= state.limit;
    if (els.moreInfo) els.moreInfo.textContent = 'Showing ' + shown.length + ' of ' + list.length;
    var n = activeCount();
    els.reset.disabled = !n && !state.q;
    if (els.filterCount) { els.filterCount.textContent = n; els.filterCount.hidden = !n; }
    if (els.drawerApply) els.drawerApply.textContent = all.length ? 'Show ' + all.length + ' result' + (all.length === 1 ? '' : 's') : 'Show coming soon';
    els.viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === state.view)); });
    els.quick.forEach(function (b) { b.classList.toggle('is-on', quickMatches(JSON.parse(b.getAttribute('data-quick')))); });
    if (els.sort.value !== state.sort) els.sort.value = state.sort;
    updateCounts();
    renderChips();
    if (!opts.noUrl) syncUrl();
  }

  /* ---------- Empty / coming-soon panel ---------- */
  function joinAnd(arr) { return arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' & ' + arr[arr.length - 1]; }
  function selectionPhrase() {
    var parts = [];
    if (state.grade.length) parts.push(joinAnd(state.grade.slice().sort(function (a, b) { return GRADE_ORDER.indexOf(b) - GRADE_ORDER.indexOf(a); }).map(gradeLabel)));
    if (state.subject.length) parts.push(joinAnd(state.subject));
    if (state.year.length) parts.push(joinAnd(state.year));
    if (state.paper.length) parts.push(joinAnd(state.paper));
    parts.push(state.type.length ? joinAnd(state.type.map(function (t) { return TYPE_PLURAL[t] || t; })) : 'resources');
    return parts.join(' ');
  }
  function suggestions(max) {
    var tokens = tokensOf(state.q);
    var selGrades = state.grade.map(function (g) { return g === 'University' ? 13 : Number(g); });
    return DATA.map(function (r) {
      var s = 0;
      if (state.subject.indexOf(r.subject) !== -1) s += 4;
      if (state.type.indexOf(r.type) !== -1) s += 3;
      if (selGrades.length) {
        var g = r.grade === 'University' ? 13 : Number(r.grade);
        var d = Math.min.apply(null, selGrades.map(function (x) { return Math.abs(x - g); }));
        s += 3 / (1 + d);
      }
      tokens.forEach(function (t) { if (r._hay.indexOf(t) !== -1) s += 1; });
      if (isShelfBook(r)) s += 0.5;
      return { r: r, s: s };
    }).sort(function (a, b) { return b.s - a.s || SORTS.grade(a.r, b.r); }).slice(0, max).map(function (x) { return x.r; });
  }
  function renderEmpty() {
    var hasFilters = activeCount() > 0;
    var phrase = selectionPhrase();
    var eyebrow, title, text, waText;
    if (hasFilters) {
      eyebrow = 'Coming soon';
      title = 'We\u2019re still uploading ' + phrase;
      text = 'Our tutors are preparing these files now. They\u2019ll appear right here as soon as they\u2019re ready \u2014 free, no account needed. Want a heads-up? Message us and we\u2019ll let you know the moment they\u2019re live.';
      waText = 'Hi Continuity Learning, please let me know when ' + phrase + ' are added to the resource library.';
    } else {
      eyebrow = 'No match yet';
      title = 'Nothing matches \u201c' + state.q + '\u201d yet';
      text = 'The library currently has ' + DATA.length + ' files: complete textbooks, worksheet packs and memos for ' + coverageText() + '. More grades and subjects are on the way \u2014 tell us what you need and we\u2019ll prioritise it.';
      waText = 'Hi Continuity Learning, please could you add this to the resource library: ' + state.q;
    }
    var picks = suggestions(3);
    var col;
    els.empty.innerHTML = '' +
      '<span class="icon-box soon-icon" aria-hidden="true"><svg class="i" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 16V8m0 0l-3.5 3.5M12 8l3.5 3.5M7 20h10a4 4 0 004-4V8a4 4 0 00-4-4H7a4 4 0 00-4 4v8a4 4 0 004 4z"/></svg></span>' +
      '<span class="soon-eyebrow">' + esc(eyebrow) + '</span>' +
      '<h3 class="h-3">' + esc(title) + '</h3>' +
      '<p>' + esc(text) + '</p>' +
      '<div class="btn-row">' +
        '<a class="btn btn-green" href="https://wa.me/27614150961?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener">' + (hasFilters ? 'Notify me on WhatsApp' : 'Request it on WhatsApp') + '</a>' +
        '<button type="button" class="btn btn-outline" data-lib-reset>' + (hasFilters ? 'See what\u2019s available' : 'Clear search') + '</button>' +
      '</div>' +
      (picks.length ? '<div class="soon-suggest"><h4>Available now</h4><div class="soon-list">' + picks.map(function (r) {
        col = SUBJECT_COLOR[r.subject] || ['#163A65', '#E8EEF7'];
        return '<button type="button" class="soon-item" data-action="jump" data-id="' + esc(r.id) + '">' +
          '<span class="res-icon" style="--rc:' + col[0] + ';--rc-bg:' + col[1] + '" aria-hidden="true">' + I.doc + (r.type === 'Textbook' ? 'BOOK' : 'PDF') + '</span>' +
          '<span class="si-text"><strong>' + esc(r.title) + '</strong><small>' + esc([gradeLabel(r.grade), r.type, fmtSize(r.size)].filter(Boolean).join(' \u00b7 ')) + '</small></span>' +
          '<span class="si-go" aria-hidden="true">' + I.link + '</span>' +
        '</button>';
      }).join('') + '</div></div>' : '');
  }
  function coverageText() {
    var bySub = {};
    DATA.forEach(function (r) { (bySub[r.subject] = bySub[r.subject] || {})[r.grade] = 1; });
    return joinAnd(Object.keys(bySub).sort(function (a, b) { return Object.keys(bySub[b]).length - Object.keys(bySub[a]).length; }).map(function (s) {
      var gs = Object.keys(bySub[s]).filter(function (g) { return g !== 'University'; }).map(Number).sort(function (a, b) { return a - b; });
      if (!gs.length) return s;
      var range = gs.length > 1 && gs[gs.length - 1] - gs[0] === gs.length - 1 ? 'Grades ' + gs[0] + '\u2013' + gs[gs.length - 1] : (gs.length > 1 ? 'Grades ' : 'Grade ') + gs.join(', ');
      return range + ' ' + s;
    }));
  }

  /* ---------- URL state ---------- */
  function syncUrl() {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    GROUPS.forEach(function (g) { if (state[g.key].length) p.set(g.key, state[g.key].join(',')); });
    if (state.sort !== 'newest' && !(state.sort === 'relevance' && state.q)) p.set('sort', state.sort);
    if (state.view !== 'grid') p.set('view', state.view);
    var qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  }
  function readUrl() {
    var p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    GROUPS.forEach(function (g) {
      var v = p.get(g.key);
      state[g.key] = v ? v.split(',').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) {
        if (g.key === 'grade' && /^uni/i.test(x)) return 'University';
        if (g.key === 'type') { var m = TYPE_ORDER.filter(function (t) { return t.toLowerCase().indexOf(x.toLowerCase()) === 0; })[0]; return m || x; }
        if (g.key === 'subject') { var s = GROUPS[2].values().filter(function (t) { return t.toLowerCase() === x.toLowerCase() || norm(t) === norm(x); })[0]; return s || x; }
        if (g.key === 'paper') return x.toUpperCase();
        return x;
      }) : [];
    });
    state.sort = p.get('sort') || (state.q ? 'relevance' : 'newest');
    state.view = p.get('view') === 'list' ? 'list' : 'grid';
    if (els.search) els.search.value = state.q;
    return { preview: p.get('preview'), id: p.get('id') };
  }

  /* ---------- Quick filters ---------- */
  function quickMatches(qf) {
    var keys = GROUPS.map(function (g) { return g.key; });
    for (var i = 0; i < keys.length; i++) {
      var want = (qf[keys[i]] || []).slice().sort().join('|');
      var have = state[keys[i]].slice().sort().join('|');
      if (want !== have) return false;
    }
    return !state.q;
  }

  /* ---------- Events ---------- */
  var debounce;
  if (els.search) {
    els.search.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () {
        var had = !!state.q;
        state.q = els.search.value.trim();
        if (state.q && !had && state.sort === 'newest') state.sort = 'relevance';
        if (!state.q && state.sort === 'relevance') state.sort = 'newest';
        state.limit = PAGE_SIZE;
        render();
      }, 140);
    });
  }
  if (els.searchForm) els.searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    clearTimeout(debounce);
    state.q = els.search.value.trim();
    if (state.q && state.sort === 'newest') state.sort = 'relevance';
    render();
    els.search.blur();
    document.getElementById('lib-results-top').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  els.filters.addEventListener('change', function (e) {
    var inp = e.target;
    if (!inp.name || !state[inp.name]) return;
    var arr = state[inp.name];
    var i = arr.indexOf(inp.value);
    if (inp.checked && i === -1) arr.push(inp.value);
    if (!inp.checked && i !== -1) arr.splice(i, 1);
    state.limit = PAGE_SIZE;
    render();
  });

  function resetAll(keepQ) {
    GROUPS.forEach(function (g) { state[g.key] = []; });
    if (!keepQ) { state.q = ''; if (els.search) els.search.value = ''; if (state.sort === 'relevance') state.sort = 'newest'; }
    state.limit = PAGE_SIZE;
    render();
  }
  els.reset.addEventListener('click', function () { resetAll(); });
  if (els.drawerReset) els.drawerReset.addEventListener('click', function () { resetAll(); });

  els.chips.addEventListener('click', function (e) {
    var c = e.target.closest('[data-chip]');
    if (!c) return;
    var k = c.getAttribute('data-chip');
    if (k === 'all') return resetAll();
    if (k === 'q') { state.q = ''; els.search.value = ''; if (state.sort === 'relevance') state.sort = 'newest'; }
    else { var arr = state[k]; var i = arr.indexOf(c.getAttribute('data-value')); if (i !== -1) arr.splice(i, 1); }
    state.limit = PAGE_SIZE;
    render();
  });

  els.sort.addEventListener('change', function () { state.sort = els.sort.value; render(); });
  els.viewBtns.forEach(function (b) { b.addEventListener('click', function () { state.view = b.getAttribute('data-view'); render(); }); });
  els.moreBtn.addEventListener('click', function () {
    var before = state.limit;
    state.limit += PAGE_SIZE;
    render();
    var next = els.grid.children[before];
    if (next) { var btn = next.querySelector('button, a'); if (btn) btn.focus({ preventScroll: true }); }
  });

  els.quick.forEach(function (b) {
    b.addEventListener('click', function () {
      var qf = JSON.parse(b.getAttribute('data-quick'));
      if (quickMatches(qf)) { resetAll(); return; }
      GROUPS.forEach(function (g) { state[g.key] = (qf[g.key] || []).slice(); });
      state.q = ''; els.search.value = ''; if (state.sort === 'relevance') state.sort = 'newest';
      state.limit = PAGE_SIZE;
      render();
    });
  });

  /* delegated: the coming-soon panel is re-rendered, so bind on document */
  document.addEventListener('click', function (e) { if (e.target.closest('[data-lib-reset]')) resetAll(); });

  /* Mark quick filters that have no files yet */
  els.quick.forEach(function (b) {
    var qf = JSON.parse(b.getAttribute('data-quick'));
    var n = DATA.filter(function (r) { return Object.keys(qf).every(function (k) { return qf[k].indexOf(String(r[k])) !== -1; }); }).length;
    if (!n) { b.classList.add('is-soon'); b.insertAdjacentHTML('beforeend', '<b>Soon</b>'); }
  });

  /* "/" focuses search */
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && !els.modal.classList.contains('is-open')) {
      e.preventDefault(); els.search.focus(); els.search.select();
    }
  });

  /* ---------- Mobile filter drawer ---------- */
  function setDrawer(open) {
    document.body.classList.toggle('filters-open', open);
    if (els.filterBtn) els.filterBtn.setAttribute('aria-expanded', String(open));
    if (open) { var f = els.filters.querySelector('input'); if (f) setTimeout(function () { f.focus(); }, 300); }
    else if (els.filterBtn && window.innerWidth <= 960) els.filterBtn.focus();
  }
  if (els.filterBtn) els.filterBtn.addEventListener('click', function () { setDrawer(true); });
  if (els.drawerApply) els.drawerApply.addEventListener('click', function () {
    setDrawer(false);
    document.getElementById('lib-results-top').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  if (els.backdrop) els.backdrop.addEventListener('click', function () { setDrawer(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 960 && document.body.classList.contains('filters-open')) setDrawer(false); });

  /* ---------- Card actions ---------- */
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-action]');
    if (!a) return;
    var r = byId(a.getAttribute('data-id'));
    if (!r) return;
    var act = a.getAttribute('data-action');
    if (act === 'preview') { e.preventDefault(); openPreview(r, a); }
    if (act === 'download') { window.CL_toast && window.CL_toast('Downloading “' + r.title + '”'); }
    if (act === 'jump') { e.preventDefault(); jumpTo(r.id); }
  });

  function jumpTo(id) {
    var r = byId(id);
    if (!r) return;
    var idx = lastList.indexOf(r);
    if (idx === -1) {
      GROUPS.forEach(function (g) { state[g.key] = []; });
      state.grade = [r.grade]; state.subject = [r.subject];
      if (r.year && GROUPS[3].values().length) state.year = [String(r.year)];
      state.q = ''; els.search.value = ''; if (state.sort === 'relevance') state.sort = 'newest';
      render();
      idx = lastList.indexOf(r);
    }
    if (idx >= state.limit) { state.limit = Math.ceil((idx + 1) / PAGE_SIZE) * PAGE_SIZE; render(); }
    var card = document.getElementById('r-' + id);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.remove('is-flash'); void card.offsetWidth; card.classList.add('is-flash');
      var btn = card.querySelector('[data-action="preview"]'); if (btn) btn.focus({ preventScroll: true });
    }
  }

  /* ---------- Preview modal ---------- */
  var modal = els.modal, lastFocus = null;
  var mTitle = document.getElementById('pm-title'), mMeta = document.getElementById('pm-meta'), mFrame = document.getElementById('pm-frame'),
      mDl = document.getElementById('pm-download'), mNew = document.getElementById('pm-newtab'), mLoading = document.getElementById('pm-loading');

  function canInlinePdf() {
    if (typeof navigator.pdfViewerEnabled === 'boolean') return navigator.pdfViewerEnabled && window.innerWidth > 680;
    return window.innerWidth > 680 && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  function openPreview(r, trigger) {
    var src = previewPath(r);
    if (!src) return;
    if (!canInlinePdf()) { window.open(src, '_blank', 'noopener'); return; }
    lastFocus = trigger || document.activeElement;
    var isSample = isLarge(r) && (r.previewFile || r.previewUrl);
    mTitle.textContent = r.title + (isSample ? ' (Sample Preview)' : '');
    mMeta.textContent = [gradeLabel(r.grade), r.subject, r.type, r.pages ? r.pages + ' pages' : '', fmtSize(r.size)].filter(Boolean).join(' · ');
    var fullSrc = filePath(r);
    if (r.pendingUpload || r.access === 'order' || !fullSrc) {
      mDl.href = orderBookUrl(r);
      mDl.removeAttribute('download');
      mDl.target = '_blank';
      mDl.rel = 'noopener';
      var dlTxt = mDl.querySelector('.btn-txt'); if (dlTxt) dlTxt.textContent = 'Request Full PDF (' + (fmtSize(r.size) || 'Full') + ')';
    } else {
      mDl.href = fullSrc;
      mDl.setAttribute('download', fileName(r));
      mDl.removeAttribute('target');
      var dlTxt2 = mDl.querySelector('.btn-txt'); if (dlTxt2) dlTxt2.textContent = isLarge(r) && r.size ? 'Download (' + fmtSize(r.size) + ')' : 'Download';
    }
    mNew.href = src;
    mLoading.hidden = false;
    mFrame.onload = function () { mLoading.hidden = true; };
    mFrame.src = src + '#view=FitH&toolbar=1';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { modal.querySelector('[data-close]').focus(); }, 50);
  }
  function closePreview() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(function () { mFrame.src = 'about:blank'; }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  modal.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closePreview(); });
  mDl.addEventListener('click', function () { window.CL_toast && window.CL_toast('Download started'); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closePreview(); setDrawer(false); }
    if (e.key === 'Tab' && modal.classList.contains('is-open')) {
      var f = modal.querySelectorAll('a[href], button:not([disabled]), iframe');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Featured Textbooks Shelf ---------- */
  var bookGrid = document.getElementById('book-grid');
  var bookShelf = bookShelfEl;
  if (bookGrid && bookShelf) {
    var books = SHELF_BOOKS.slice().sort(SORTS.grade);
    if (!books.length) {
      bookShelf.hidden = true;
    } else {
      bookGrid.innerHTML = books.map(function (b) {
        var c1 = (b.colors && b.colors[0]) || '#163A65', c2 = (b.colors && b.colors[1]) || '#0A1C36';
        var coverImg = b.cover ? '<img src="' + esc(b.cover) + '" alt="" loading="lazy">' : '';
        var fullHref = filePath(b);
        var fullBtn = (b.pendingUpload || b.access === 'order' || !fullHref)
          ? '<a class="btn btn-navy" href="' + esc(orderBookUrl(b)) + '" target="_blank" rel="noopener">Request Full Book (' + esc(fmtSize(b.size)) + ')</a>'
          : '<a class="btn btn-navy" href="' + esc(fullHref) + '" download="' + esc(fileName(b)) + '" data-action="download" data-id="' + esc(b.id) + '">' + I.download + 'Full Book (' + esc(fmtSize(b.size)) + ')</a>';
        return '' +
          '<article class="book-card">' +
            '<div class="book-cover" style="--bc-1:' + esc(c1) + ';--bc-2:' + esc(c2) + '" aria-hidden="true">' +
              coverImg +
              '<span class="bc-brand">Continuity</span>' +
              '<strong class="bc-title">' + esc(b.subject) + '</strong>' +
              '<span class="bc-grade">' + esc(gradeLabel(b.grade)) + '</span>' +
            '</div>' +
            '<div class="book-info">' +
              '<div class="book-badges">' +
                '<span class="tag tag-green">' + esc(b.type) + '</span>' +
                '<span class="tag tag-navy">' + esc(gradeLabel(b.grade)) + ' · CAPS</span>' +
                (b.pages ? '<span class="data-warn">' + b.pages + ' pages · ' + esc(fmtSize(b.size)) + '</span>' : '') +
              '</div>' +
              '<h3>' + esc(b.title) + '</h3>' +
              (b.description ? '<p>' + esc(b.description) + '</p>' : '') +
              '<div class="book-actions">' +
                '<button type="button" class="btn btn-outline" data-action="preview" data-id="' + esc(b.id) + '">' + I.eye + ((b.previewFile || b.previewUrl) ? 'Sample preview' : 'Preview') + '</button>' +
                fullBtn +
              '</div>' +
            '</div>' +
          '</article>';
      }).join('');
    }
  }

  /* ---------- Hero stats ---------- */
  function setStat(k, v) { var el = document.querySelector('[data-stat="' + k + '"]'); if (el) el.textContent = v; }
  setStat('total', DATA.length);
  setStat('books', SHELF_BOOKS.length);
  setStat('worksheets', DATA.filter(function (r) { return r.type === 'Worksheet'; }).length);
  setStat('memos', DATA.filter(function (r) { return r.type === 'Memorandum'; }).length);
  setStat('papers', DATA.filter(function (r) { return r.type === 'Question Paper'; }).length);
  setStat('pages', DATA.reduce(function (n, r) { return n + (r.pages || 0); }, 0).toLocaleString('en-ZA'));
  setStat('subjects', uniq('subject').length);

  /* ---------- Init ---------- */
  buildFilters();
  var deep = readUrl();
  render({ noUrl: true });
  if (deep.preview) {
    var pr = byId(deep.preview);
    if (pr) { jumpTo(pr.id); setTimeout(function () { openPreview(pr, document.querySelector('#r-' + pr.id + ' [data-action="preview"]')); }, 400); }
    syncUrl();
  } else if (deep.id) {
    setTimeout(function () { jumpTo(deep.id); syncUrl(); }, 200);
  }
})();
