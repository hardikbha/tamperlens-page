(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- data (from the paper) ---------------- */
  var MAIN = {
    ostf: [
      ['TruFor-high', 0.74, 0.56, 0.65, 0.297, 0.28],
      ['SIDA', 0.70, 0.24, 0.47, 0.252, 0.22],
      ['DTD', 0.65, 0.53, 0.59, 0.147, 0.16],
      ['Llama-3.2-11B', 0.61, 0.40, 0.51, 0.001, 0.00],
      ['TamperLens (Ours)', 0.92, 0.90, 0.91, 0.760, 0.72, true]
    ],
    fid: [
      ['TruFor-high', 0.70, 0.72, 0.71, 0.348, 0.34],
      ['SIDA', 0.67, 0.01, 0.34, 0.210, 0.20],
      ['DTD', 0.45, 0.26, 0.35, 0.140, 0.12],
      ['Llama-3.2-11B', 0.62, 0.47, 0.54, 0.020, 0.02],
      ['TamperLens (Ours)', 0.88, 0.87, 0.87, 0.584, 0.55, true]
    ]
  };
  var GEN = [
    ['anytext', 233, 0.9099, 0.9418, 0.8000, 0.8709, 0.512, 0.49],
    ['derend', 233, 0.9657, 0.9512, 0.9735, 0.9624, 0.732, 0.69],
    ['diffste', 233, 0.8970, 0.9290, 0.8125, 0.8707, 0.660, 0.63],
    ['mostel', 233, 0.9399, 0.9576, 0.8971, 0.9273, 0.534, 0.51],
    ['srnet', 233, 0.9270, 0.8571, 0.9510, 0.9041, 0.493, 0.47],
    ['stefann', 233, 0.9142, 0.9415, 0.8387, 0.8901, 0.752, 0.71],
    ['textdiff', 163, 0.8528, 0.7500, 0.8957, 0.8228, 0.560, 0.53],
    ['textocr', 444, 0.8829, 0.8802, 0.8855, 0.8828, 0.359, 0.34],
    ['udifftext', 233, 0.9313, 0.9375, 0.9238, 0.9307, 0.565, 0.54]
  ];
  var ABL = [
    ['TamperLens (full)', ['0.92', '0.90', '0.9117', '0.7600', '0.72', '0.88', '0.87', '0.8742', '0.5840', '0.55'], true],
    ['− Proposer', ['0.83', '0.77', '0.8010', '0.1700', '0.16', '0.78', '0.72', '0.7500', '0.0600', '0.06']],
    ['− Novel tools', ['0.88', '0.84', '0.8600', '0.7200', '0.68', '0.87', '0.83', '0.8500', '0.5500', '0.52']],
    ['− Cue bundle', ['0.85', '0.81', '0.8300', '0.6100', '0.58', '0.84', '0.81', '0.8230', '0.5100', '0.48']],
    ['− Tool agent loop', ['0.67', '0.60', '0.6350', '0.3040', '0.29', '0.47', '0.40', '0.4350', '0.3010', '0.28']],
    ['LoRA-only', ['0.85', '0.79', '0.8190', '0.6820', '0.65', '0.62', '0.55', '0.5840', '0.5060', '0.48']]
  ];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fmt(v, d) { return typeof v === 'number' ? v.toFixed(d) : v; }

  /* ---------------- main results ---------------- */
  function renderBars(target, rows, idx, dec) {
    target.innerHTML = '';
    rows.forEach(function (r) {
      var row = el('div', 'bar-row' + (r[6] ? ' ours' : ''));
      row.appendChild(el('span', 'bar-name', r[0]));
      var track = el('div', 'bar-track');
      var fill = el('div', 'bar-fill');
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el('span', 'bar-val', fmt(r[idx], dec)));
      target.appendChild(row);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { fill.style.width = (r[idx] * 100) + '%'; });
      });
    });
  }
  function renderMainTable(rows) {
    var tb = document.querySelector('#main-table tbody');
    tb.innerHTML = '';
    rows.forEach(function (r) {
      var tr = el('tr', r[6] ? 'ours' : '');
      tr.appendChild(el('td', '', r[0]));
      [1, 2, 3].forEach(function (i) { tr.appendChild(el('td', '', fmt(r[i], 2))); });
      tr.appendChild(el('td', '', fmt(r[4], 3)));
      tr.appendChild(el('td', '', fmt(r[5], 2)));
      tb.appendChild(tr);
    });
  }
  function showBench(key) {
    var rows = MAIN[key];
    renderBars(document.getElementById('bars-f1'), rows, 3, 2);
    renderBars(document.getElementById('bars-miou'), rows, 4, 3);
    renderMainTable(rows);
    document.querySelectorAll('.seg-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.bench === key));
    });
  }
  document.querySelectorAll('.seg-btn').forEach(function (b) {
    b.addEventListener('click', function () { showBench(b.dataset.bench); });
  });

  /* ---------------- per-generator ---------------- */
  var genChart = document.getElementById('gen-chart');
  var genBars = [];
  GEN.forEach(function (g) {
    var col = el('div', 'gen-col');
    var bars = el('div', 'gen-bars');
    var a = el('div', 'gen-bar a'); a.appendChild(el('span', '', g[5].toFixed(2)));
    var b = el('div', 'gen-bar b'); b.appendChild(el('span', '', g[6].toFixed(2)));
    bars.appendChild(a); bars.appendChild(b);
    col.appendChild(bars);
    col.appendChild(el('span', 'gen-label', g[0]));
    genChart.appendChild(col);
    genBars.push([a, g[5]], [b, g[6]]);
  });
  function growGen() { genBars.forEach(function (p) { p[0].style.height = 'calc(' + (p[1] * 100) + '% - 22px)'; }); }

  var gtb = document.querySelector('#gen-table tbody');
  GEN.concat([['Overall', '2,238', 0.9124, 0.9197, 0.9037, 0.9117, 0.760, 0.72, true]]).forEach(function (g) {
    var tr = el('tr', g[8] ? 'overall' : '');
    tr.appendChild(el('td', '', g[0]));
    tr.appendChild(el('td', '', String(g[1])));
    for (var i = 2; i <= 5; i++) tr.appendChild(el('td', '', g[i].toFixed(4)));
    tr.appendChild(el('td', '', g[6].toFixed(3)));
    tr.appendChild(el('td', '', g[7].toFixed(2)));
    gtb.appendChild(tr);
  });

  /* ---------------- ablation ---------------- */
  var atb = document.querySelector('#abl-table tbody');
  var full = ABL[0][1].map(parseFloat);
  ABL.forEach(function (r) {
    var tr = el('tr', r[2] ? 'ours' : '');
    tr.appendChild(el('td', '', r[0]));
    r[1].forEach(function (v, i) {
      var td = el('td', '', v);
      if (!r[2] && full[i] - parseFloat(v) >= 0.2) td.className = 'drop';
      tr.appendChild(td);
    });
    atb.appendChild(tr);
  });

  /* ---------------- tabs ---------------- */
  document.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------------- lightbox ---------------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lastTrigger = null;
  document.querySelectorAll('.zoomable').forEach(function (z) {
    z.addEventListener('click', function () {
      var img = z.querySelector('img');
      lastTrigger = z;
      lbImg.src = z.dataset.full;
      lbImg.alt = img ? img.alt : '';
      lbCap.textContent = z.dataset.caption || '';
      if (lb.showModal) lb.showModal(); else window.open(z.dataset.full, '_blank');
    });
  });
  lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('close', function () { if (lastTrigger) lastTrigger.focus(); });

  /* ---------------- mobile nav ---------------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  toggle.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
  });

  /* ---------------- copy bibtex ---------------- */
  var copyBtn = document.getElementById('copy-bib');
  copyBtn.addEventListener('click', function () {
    var text = document.getElementById('bibtex').textContent;
    var done = function () { copyBtn.textContent = 'Copied'; setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
  });

  /* ---------------- count-up ---------------- */
  function countUp(node) {
    var target = parseFloat(node.dataset.count), dec = parseInt(node.dataset.dec, 10), suf = node.dataset.suffix || '';
    if (reduce) { node.textContent = target.toFixed(dec) + suf; return; }
    var t0 = null, dur = 1200;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node.textContent = (target * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- reveal on scroll ---------------- */
  var started = { results: false, gen: false };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        t.classList.add('in');
        var num = t.querySelector && t.querySelector('.stat-num');
        if (num) countUp(num);
        if (t.id === 'gen-chart') growGen();
        if (t.classList.contains('chart-card') && !started.results) { started.results = true; showBench('ostf'); }
        io.unobserve(t);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (n) { io.observe(n); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('in'); });
    showBench('ostf'); growGen();
  }
  // make sure the table is never empty
  renderMainTable(MAIN.ostf);

  /* ---------------- active nav link ---------------- */
  if ('IntersectionObserver' in window) {
    var navMap = {};
    links.querySelectorAll('a').forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && navMap[en.target.id]) {
          Object.keys(navMap).forEach(function (k) { navMap[k].classList.remove('active'); });
          navMap[en.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(navMap).forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  }
})();
