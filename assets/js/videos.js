/* ==========================================================================
   Continuity Learning — Watch & Learn Video Engine
   Principles:
     - Single source of truth: window.CL_VIDEOS (data/videos.js)
     - Data-light mobile first: <video> only mounts on user tap (zero autoplay)
     - Khan Academy + MS Learn flow: Video -> Key Rule -> Worksheet -> Next Lesson
     - Progressive enhancement: quiet localStorage "Watched ✓" (no login/tracking)
     - Date-gated seasonal clips & contextual intro reels
   ========================================================================== */
(function () {
  'use strict';

  var ALL_VIDEOS = (window.CL_VIDEOS || []).slice();
  var CFG = window.CL_VIDEOS_CONFIG || { mediaBaseUrl: 'assets/videos/', posterBaseUrl: 'assets/posters/' };
  if (!ALL_VIDEOS.length) return;

  var CAT_PALETTE = {
    'Maths & Sciences': ['#0A1C36', '#1E4A80', 'tag-navy'],
    'English & Writing': ['#102A45', '#1F6E58', 'tag-green'],
    'Python, Excel & AI': ['#1A1B4B', '#4C2E85', 'tag-violet'],
    'Study Skills & Mindset': ['#2C1E08', '#7C5310', 'tag-amber'],
    'How We Help': ['#0F2A4D', '#1E5B45', 'tag-green']
  };

  /* ---------- Quiet localStorage watched state (no accounts, POPIA-clean) ---------- */
  var WATCHED_KEY = 'cl_watched_videos_v1';
  function getWatchedMap() {
    try {
      var raw = localStorage.getItem(WATCHED_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      var map = {};
      if (Array.isArray(arr)) arr.forEach(function (id) { map[id] = true; });
      return map;
    } catch (e) {
      return {};
    }
  }
  var watchedMap = getWatchedMap();

  function markWatched(id) {
    if (!id || watchedMap[id]) return;
    watchedMap[id] = true;
    try {
      localStorage.setItem(WATCHED_KEY, JSON.stringify(Object.keys(watchedMap)));
    } catch (e) {}
    document.querySelectorAll('.vid-card[data-watch="' + id.replace(/"/g, '') + '"]').forEach(function (card) {
      card.classList.add('is-watched');
      var foot = card.querySelector('.vid-foot-status');
      if (foot) foot.textContent = 'Watched ✓';
    });
    updateWatchedStat();
  }

  /* ---------- Helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function isWithinWindow(v) {
    if (v.listed === false) return false;
    var now = todayISO();
    if (v.publishFrom && now < v.publishFrom) return false;
    if (v.publishUntil && now > v.publishUntil) return false;
    return true;
  }

  /* Lessons visible in main academic catalogue (plus active seasonal clips) */
  var LESSONS = ALL_VIDEOS.filter(function (v) {
    if (v.role === 'seasonal') return isWithinWindow(v);
    return (v.role || 'lesson') === 'lesson' && isWithinWindow(v);
  });

  /* All browsable clips when filtering by "How We Help" or searching */
  var BROWSABLE = ALL_VIDEOS.filter(function (v) {
    if (v.role === 'seasonal') return isWithinWindow(v);
    return isWithinWindow(v);
  });

  function videoSrc(v) {
    if (v.url) return v.url;
    if (v.file) return (CFG.mediaBaseUrl || 'assets/videos/') + v.file;
    return '';
  }

  function posterSrc(v) {
    if (v.posterUrl) return v.posterUrl;
    if (v.poster) return (CFG.posterBaseUrl || 'assets/posters/') + v.poster;
    return '';
  }

  function byId(id) {
    for (var i = 0; i < ALL_VIDEOS.length; i++) if (ALL_VIDEOS[i].id === id) return ALL_VIDEOS[i];
    return null;
  }

  function fmtSizeMB(mb) {
    if (!mb) return '';
    return (mb >= 10 ? mb.toFixed(0) : mb.toFixed(1)) + ' MB';
  }

  function matchesGradeFilter(v, filterVal) {
    if (!filterVal || filterVal === 'All') return true;
    var gb = (v.gradeBand || '').toLowerCase();
    if (gb === 'all levels') return true;
    if (filterVal === 'primary-senior') {
      return /grades?\s*[1478]/.test(gb) || gb.indexOf('1–12') !== -1;
    }
    if (filterVal === 'high-school') {
      return /10|11|12/.test(gb);
    }
    if (filterVal === 'university-tech') {
      return gb.indexOf('university') !== -1 || gb.indexOf('tech') !== -1;
    }
    return gb.indexOf(filterVal.toLowerCase()) !== -1;
  }

  function renderVideoCard(v) {
    var pal = CAT_PALETTE[v.category] || ['#0A1C36', '#1E4A80', 'tag-navy'];
    var pSrc = posterSrc(v);
    var posterImg = pSrc ? '<img src="' + esc(pSrc) + '" alt="" loading="lazy" onerror="this.remove()">' : '';
    var isFull = v.format === 'Full Lesson';
    var isWatched = !!watchedMap[v.id];
    var sizeTxt = fmtSizeMB(v.sizeMB);
    var durLabel = (isFull ? 'Full · ' : '') + v.duration;

    return '' +
      '<button type="button" class="vid-card' + (isWatched ? ' is-watched' : '') + (isFull ? ' is-full-lesson' : '') + '" data-watch="' + esc(v.id) + '" aria-label="Watch ' + esc(v.title) + ' (' + esc(v.duration) + (sizeTxt ? ', ' + esc(sizeTxt) : '') + ')">' +
        '<div class="vid-thumb" style="--vc-1:' + pal[0] + ';--vc-2:' + pal[1] + '">' +
          posterImg +
          '<div class="vid-thumb-top">' +
            '<span class="vid-cat">' + esc(v.category) + '</span>' +
            '<span class="vid-dur">' + esc(durLabel) + '</span>' +
          '</div>' +
          '<span class="vid-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5z"/></svg></span>' +
          (v.formula ? '<span class="vid-formula">' + esc(v.formula) + '</span>' : '<span></span>') +
        '</div>' +
        '<div class="vid-body">' +
          '<div class="vid-meta">' +
            '<span class="tag ' + pal[2] + '">' + esc(v.gradeBand) + '</span>' +
            '<span class="tag tag-navy">' + esc(v.subject) + '</span>' +
            (isFull ? '<span class="tag tag-amber">Guided Lesson</span>' : '') +
          '</div>' +
          '<h3>' + esc(v.title) + '</h3>' +
          '<p>' + esc(v.summary) + '</p>' +
          '<div class="vid-foot">' +
            '<span class="vid-foot-play"><svg class="i" style="width:16px;height:16px" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z"/></svg> <em class="vid-foot-status">' + (isWatched ? 'Watched ✓' : (isFull ? 'Watch full lesson' : 'Watch lesson')) + '</em></span>' +
            '<small class="muted">' + esc([v.duration, sizeTxt].filter(Boolean).join(' · ')) + '</small>' +
          '</div>' +
        '</div>' +
      '</button>';
  }

  /* ---------- Embed strips on Home & Programmes ---------- */
  document.querySelectorAll('[data-featured-videos]').forEach(function (el) {
    var limit = parseInt(el.getAttribute('data-featured-videos'), 10) || 4;
    var picks = LESSONS.filter(function (v) { return v.featured; }).concat(LESSONS.filter(function (v) { return !v.featured; })).slice(0, limit);
    el.innerHTML = picks.map(renderVideoCard).join('');
  });

  document.querySelectorAll('[data-track-videos]').forEach(function (el) {
    var tracks = (el.getAttribute('data-track-videos') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var limit = parseInt(el.getAttribute('data-limit'), 10) || 3;
    var picks = LESSONS.filter(function (v) { return !tracks.length || tracks.indexOf(v.track) !== -1; }).slice(0, limit);
    el.innerHTML = picks.map(renderVideoCard).join('');
  });

  /* ---------- Modal Player (Video -> Rule -> Practice Worksheet -> Next Lesson) ---------- */
  var modalEl = null, activeList = LESSONS.slice(), currentIndex = 0, lastFocus = null, currentVideoObj = null;

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.className = 'modal';
    modalEl.id = 'video-modal';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.setAttribute('aria-labelledby', 'vm-title');
    modalEl.setAttribute('aria-hidden', 'true');
    modalEl.innerHTML = '' +
      '<div class="modal-backdrop" data-vclose></div>' +
      '<div class="vid-modal-panel">' +
        '<div class="vid-card-head">' +
          '<div>' +
            '<h2 class="vid-lesson-title" id="vm-title"></h2>' +
            '<div class="vid-lesson-sub"><span class="vid-dot" aria-hidden="true"></span><span id="vm-sub"></span></div>' +
          '</div>' +
          '<button type="button" class="vid-close-btn" data-vclose aria-label="Close video"><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>' +
        '</div>' +
        '<div class="vid-stage" id="vm-stage"></div>' +
        '<div class="vid-note" id="vm-note" hidden></div>' +
        '<div class="vid-bottom-bar">' +
          '<div class="vid-bottom-nav">' +
            '<button type="button" class="btn btn-outline btn-sm" id="vm-prev">← Previous</button>' +
            '<button type="button" class="btn btn-green btn-sm" id="vm-next">Next lesson →</button>' +
          '</div>' +
          '<div class="vid-bottom-links" id="vm-actions"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modalEl);

    modalEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-vclose]')) closeVideo();
      if (e.target.closest('#vm-share')) {
        var v = currentVideoObj;
        if (!v) return;
        var base = location.href.split('?')[0].replace(/[^/]*$/, 'videos.html');
        var shareUrl = base + '?watch=' + encodeURIComponent(v.id);
        if (navigator.clipboard) {
          navigator.clipboard.writeText(shareUrl).then(function () {
            if (window.CL_toast) window.CL_toast('Video link copied to clipboard');
          });
        }
      }
    });
    modalEl.querySelector('#vm-prev').addEventListener('click', function () {
      if (!activeList.length) return;
      currentIndex = (currentIndex - 1 + activeList.length) % activeList.length;
      loadIntoModal(activeList[currentIndex]);
    });
    modalEl.querySelector('#vm-next').addEventListener('click', function () {
      if (currentVideoObj && currentVideoObj.nextVideo) {
        var nxt = byId(currentVideoObj.nextVideo);
        if (nxt) {
          var nIdx = activeList.indexOf(nxt);
          if (nIdx !== -1) currentIndex = nIdx;
          loadIntoModal(nxt);
          return;
        }
      }
      if (!activeList.length) return;
      currentIndex = (currentIndex + 1) % activeList.length;
      loadIntoModal(activeList[currentIndex]);
    });
    document.addEventListener('keydown', function (e) {
      if (!modalEl || !modalEl.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeVideo();
      if (e.key === 'ArrowRight') modalEl.querySelector('#vm-next').click();
      if (e.key === 'ArrowLeft') modalEl.querySelector('#vm-prev').click();
    });
    return modalEl;
  }

  function renderFallbackStage(v) {
    return '' +
      '<div class="vid-stage-fallback">' +
        '<span class="vid-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5z"/></svg></span>' +
        '<span class="tag tag-green" style="margin-bottom:10px">' + esc(v.duration) + ' Lesson</span>' +
        '<h4>' + esc(v.formula || v.title) + '</h4>' +
        '<p>Check the written key takeaway below or open the paired practice worksheet.</p>' +
      '</div>';
  }

  function loadIntoModal(v) {
    currentVideoObj = v;
    var m = ensureModal();
    var sizeTxt = fmtSizeMB(v.sizeMB);
    m.querySelector('#vm-title').textContent = v.title;
    m.querySelector('#vm-sub').textContent = [v.category, v.gradeBand, v.duration, sizeTxt].filter(Boolean).join(' · ');

    var nextBtn = m.querySelector('#vm-next');
    var nextTarget = v.nextVideo ? byId(v.nextVideo) : null;
    if (nextBtn) {
      nextBtn.title = nextTarget ? ('Up next: ' + nextTarget.title) : 'Next lesson';
      nextBtn.textContent = v.role === 'intro' ? 'Next clip →' : 'Next lesson →';
    }

    var noteEl = m.querySelector('#vm-note');
    var noteHtml = v.takeaway || (v.summary ? esc(v.summary) : '');
    if (noteHtml) {
      noteEl.hidden = false;
      noteEl.innerHTML = '<span class="vid-note-label">Key Takeaway</span> ' + noteHtml;
    } else {
      noteEl.hidden = true;
    }

    var acts = [];
    if (v.relatedResource) {
      acts.push('<a class="btn btn-navy btn-sm" href="resources.html?id=' + encodeURIComponent(v.relatedResource) + '">Worksheet</a>');
    } else if (v.role === 'intro') {
      acts.push('<a class="btn btn-navy btn-sm" href="enrol.html">Book tutor</a>');
    }
    var waText = 'Hi Continuity Learning, I watched "' + v.title + '" and would like help with ' + (v.subject || 'tutoring') + '.';
    acts.push('<a class="btn btn-outline btn-sm" href="https://wa.me/27614150961?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener">Ask tutor</a>');
    acts.push('<button type="button" class="btn btn-outline btn-sm" id="vm-share">Copy link</button>');
    m.querySelector('#vm-actions').innerHTML = acts.join('');

    var stage = m.querySelector('#vm-stage');
    var src = videoSrc(v);
    if (!src) {
      stage.innerHTML = renderFallbackStage(v);
    } else {
      var vid = document.createElement('video');
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      var pSrc = posterSrc(v);
      if (pSrc) vid.poster = pSrc;
      vid.src = src;
      vid.addEventListener('ended', function () { markWatched(v.id); });
      vid.addEventListener('timeupdate', function () {
        if (vid.duration && vid.currentTime / vid.duration >= 0.6) markWatched(v.id);
      });
      vid.onerror = function () {
        stage.innerHTML = renderFallbackStage(v);
      };
      stage.innerHTML = '';
      stage.appendChild(vid);
      var p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    }

    if (document.getElementById('video-hub')) {
      var qs = new URLSearchParams(location.search);
      qs.set('watch', v.id);
      history.replaceState(null, '', location.pathname + '?' + qs.toString());
    }
  }

  /* Sync modal bounds to Android Chrome / iOS dynamic visualViewport when bars slide in/out */
  function syncVisualViewport() {
    if (!modalEl || !modalEl.classList.contains('is-open') || !window.visualViewport) return;
    var vv = window.visualViewport;
    modalEl.style.height = vv.height + 'px';
    modalEl.style.top = vv.offsetTop + 'px';
    var panel = modalEl.querySelector('.vid-modal-panel');
    if (panel) panel.style.maxHeight = Math.max(260, vv.height - 20) + 'px';
  }
  function clearVisualViewport() {
    if (!modalEl) return;
    modalEl.style.height = '';
    modalEl.style.top = '';
    var panel = modalEl.querySelector('.vid-modal-panel');
    if (panel) panel.style.maxHeight = '';
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncVisualViewport);
    window.visualViewport.addEventListener('scroll', syncVisualViewport);
  }

  function openVideo(id, trigger) {
    var v = byId(id);
    if (!v) return;
    lastFocus = trigger || document.activeElement;
    var idx = activeList.indexOf(v);
    if (idx === -1) {
      activeList = (v.role === 'intro' ? BROWSABLE : LESSONS).slice();
      idx = activeList.indexOf(v);
    }
    currentIndex = Math.max(0, idx);
    var m = ensureModal();
    loadIntoModal(v);
    m.classList.add('is-open');
    m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    syncVisualViewport();
    var panel = m.querySelector('.vid-modal-panel');
    if (panel) panel.scrollTop = 0;
    setTimeout(function () { m.querySelector('[data-vclose]').focus({ preventScroll: true }); }, 50);
  }

  function closeVideo() {
    if (!modalEl || !modalEl.classList.contains('is-open')) return;
    var vid = modalEl.querySelector('video');
    if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); }
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    clearVisualViewport();
    if (document.getElementById('video-hub')) {
      var qs = new URLSearchParams(location.search);
      qs.delete('watch');
      var str = qs.toString();
      history.replaceState(null, '', location.pathname + (str ? '?' + str : ''));
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-watch]');
    if (!btn) return;
    e.preventDefault();
    openVideo(btn.getAttribute('data-watch'), btn);
  });

  function updateWatchedStat() {
    var el = document.querySelector('[data-vstat="watched"]');
    if (!el) return;
    var count = LESSONS.filter(function (v) { return !!watchedMap[v.id]; }).length;
    el.textContent = count + ' / ' + LESSONS.length;
  }

  /* ---------- Full Video Hub Page (videos.html) ---------- */
  var hub = document.getElementById('video-hub');
  if (!hub) return;

  var searchInput = document.getElementById('vid-search');
  var searchForm = document.getElementById('vid-search-form');
  var catWrap = document.getElementById('vid-cats');
  var gradeSelect = document.getElementById('vid-grade');
  var gridEl = document.getElementById('vid-grid');
  var emptyEl = document.getElementById('vid-empty');
  var countEl = document.getElementById('vid-count');
  var resetBtn = document.getElementById('vid-reset');

  var state = { q: '', cat: 'All', grade: 'All' };

  var cats = ['All'];
  LESSONS.forEach(function (v) { if (cats.indexOf(v.category) === -1) cats.push(v.category); });
  if (BROWSABLE.some(function (v) { return v.category === 'How We Help'; }) && cats.indexOf('How We Help') === -1) {
    cats.push('How We Help');
  }

  if (catWrap) {
    catWrap.innerHTML = cats.map(function (c) {
      return '<button type="button" data-vcat="' + esc(c) + '"' + (c === 'All' ? ' class="is-on"' : '') + '>' + esc(c) + '</button>';
    }).join('');
    catWrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-vcat]');
      if (!b) return;
      state.cat = b.getAttribute('data-vcat');
      renderHub();
    });
  }

  function renderHub() {
    var q = state.q.toLowerCase();
    /* Default "All" shows learning lessons; searching or picking "How We Help" searches everything active */
    var pool = (state.cat === 'How We Help' || q) ? BROWSABLE : LESSONS;
    var filtered = pool.filter(function (v) {
      if (state.cat !== 'All' && v.category !== state.cat) return false;
      if (!matchesGradeFilter(v, state.grade)) return false;
      if (q) {
        var hay = (v.title + ' ' + v.category + ' ' + v.subject + ' ' + v.gradeBand + ' ' + (v.summary || '') + ' ' + (v.formula || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    activeList = filtered.length ? filtered : LESSONS.slice();
    gridEl.innerHTML = filtered.map(renderVideoCard).join('');
    gridEl.hidden = filtered.length === 0;
    emptyEl.hidden = filtered.length > 0;
    if (countEl) countEl.innerHTML = filtered.length + ' <span>' + (filtered.length === 1 ? 'video lesson' : 'video lessons') + ' ready to stream on tap</span>';
    if (catWrap) {
      catWrap.querySelectorAll('[data-vcat]').forEach(function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-vcat') === state.cat);
      });
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.q = searchInput.value.trim();
      renderHub();
    });
  }
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      state.q = searchInput.value.trim();
      renderHub();
    });
  }
  if (gradeSelect) {
    gradeSelect.addEventListener('change', function () {
      state.grade = gradeSelect.value;
      renderHub();
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      state.q = ''; state.cat = 'All'; state.grade = 'All';
      if (searchInput) searchInput.value = '';
      if (gradeSelect) gradeSelect.value = 'All';
      renderHub();
    });
  }

  var statTotal = document.querySelector('[data-vstat="total"]');
  if (statTotal) statTotal.textContent = LESSONS.length;
  var statCats = document.querySelector('[data-vstat="cats"]');
  if (statCats) statCats.textContent = LESSONS.reduce(function (acc, v) { if (acc.indexOf(v.category) === -1) acc.push(v.category); return acc; }, []).length;
  updateWatchedStat();

  var initParams = new URLSearchParams(location.search);
  var reqCat = initParams.get('cat');
  if (reqCat) {
    /* Backwards-compatible aliases from older links */
    var catAliases = {
      'Mental Maths & Tricks': 'Maths & Sciences',
      'Maths & Science Concepts': 'Maths & Sciences',
      'Career Spotlights': 'Python, Excel & AI',
      'Exam & Study Tips': 'Study Skills & Mindset'
    };
    state.cat = catAliases[reqCat] || reqCat;
  }
  if (initParams.get('q')) { state.q = initParams.get('q'); if (searchInput) searchInput.value = state.q; }
  renderHub();
  if (initParams.get('watch')) {
    setTimeout(function () { openVideo(initParams.get('watch')); }, 160);
  }
})();
