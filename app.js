(function () {
  'use strict';
  var DATA = null;
  var selected = new Set();
  var GROUP_LABELS = {
    general: 'أعراض عامة',
    resp: 'الجهاز التنفسي',
    digest: 'الهضم والفم',
    limb: 'الأرجل والحركة',
    udder: 'الضرع واللبن',
    neuro: 'الأعصاب',
    repro: 'التناسل',
    skin: 'الجلد والعين'
  };

  function el(id) { return document.getElementById(id); }

  function load() {
    return fetch('data/data/triage.json').then(function (r) { return r.json(); });
  }

  function renderSymptoms() {
    var wrap = el('symptom-list');
    wrap.innerHTML = '';
    var groups = {};
    DATA.symptoms.forEach(function (s) { (groups[s.group] = groups[s.group] || []).push(s); });
    Object.keys(GROUP_LABELS).forEach(function (g) {
      if (!groups[g]) return;
      var h = document.createElement('div');
      h.className = 'group-title';
      h.textContent = GROUP_LABELS[g];
      wrap.appendChild(h);
      var grid = document.createElement('div');
      grid.className = 'grid';
      groups[g].forEach(function (s) {
        var lab = document.createElement('label');
        lab.className = 'chip';
        lab.setAttribute('data-id', s.id);
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.addEventListener('change', function () {
          if (cb.checked) { selected.add(s.id); lab.classList.add('on'); }
          else { selected.delete(s.id); lab.classList.remove('on'); }
        });
        var span = document.createElement('span');
        span.textContent = s.ar;
        lab.appendChild(cb); lab.appendChild(span);
        grid.appendChild(lab);
      });
      wrap.appendChild(grid);
    });
  }

  function triage() {
    var picked = DATA.symptoms.filter(function (s) { return selected.has(s.id); });
    if (!picked.length) {
      el('triage-result').innerHTML = '<div class="result">اختار عرض واحد على الأقل.</div>';
      return null;
    }
    var hasCrit = picked.some(function (s) { return s.crit; });
    var score = picked.reduce(function (a, s) { return a + s.sev; }, 0);
    var level = hasCrit || score >= 7 ? 'red' : (score >= 3 ? 'amber' : 'green');
    var ids = picked.map(function (s) { return s.id; });
    var matches = DATA.conditions.map(function (c) {
      var hit = c.match.filter(function (m) { return ids.indexOf(m) !== -1; }).length;
      return { c: c, hit: hit, ok: hit >= c.min };
    }).filter(function (m) { return m.ok; })
      .sort(function (a, b) { return b.hit - a.hit; })
      .slice(0, 3);

    var labels = { red: 'أحمر — اتصل بالطبيب البيطري الآن', amber: 'أصفر — اعرضه خلال 24–48 ساعة', green: 'أخضر — راقب' };
    var html = '<div class="result"><span class="badge ' + level + '">' + labels[level] + '</span>';
    html += '<ul>' + DATA.firstaid[level].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
    if (matches.length) {
      html += '<div style="margin-top:10px;color:var(--muted);font-size:.85rem">احتمالات للاسترشاد فقط (مش تشخيص):</div>';
      html += matches.map(function (m) {
        return '<div class="cond">' + m.c.ar + ' <span style="color:var(--muted)">— ' + m.c.en + '</span></div>';
      }).join('');
    }
    html += '</div>';
    el('triage-result').innerHTML = html;
    return { level: level, score: score, ids: ids, conditions: matches.map(function (m) { return m.c.id; }) };
  }

  function saveCase(rec) {
    var key = 'herdcheck.cases';
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { arr = []; }
    arr.unshift(rec);
    localStorage.setItem(key, JSON.stringify(arr.slice(0, 200)));
    renderLog();
  }

  function renderLog() {
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem('herdcheck.cases') || '[]'); } catch (e) { arr = []; }
    if (!arr.length) { el('log-list').innerHTML = '<p class="warn">مفيش حالات مسجلة.</p>'; return; }
    el('log-list').innerHTML = arr.map(function (r) {
      return '<div class="cond">' + new Date(r.ts).toLocaleString('ar-EG') + ' — <b>' + r.level + '</b> (' + r.count + ' عرض)</div>';
    }).join('');
  }

  function days(n) { return n * 86400000; }

  function withdraw() {
    var end = el('w-end').value;
    if (!end) { el('withdraw-out').hidden = true; return; }
    var milk = parseInt(el('w-milk').value || '0', 10);
    var meat = parseInt(el('w-meat').value || '0', 10);
    var endD = new Date(end + 'T00:00:00');
    var milkD = new Date(endD.getTime() + days(milk));
    var meatD = new Date(endD.getTime() + days(meat));
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var okMilk = today >= milkD, okMeat = today >= meatD;
    var fmt = function (d) { return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); };
    el('withdraw-out').hidden = false;
    el('withdraw-out').innerHTML =
      '<div><b>اللبن:</b> آمن من ' + fmt(milkD) + ' — ' + (okMilk ? '✅ النهاردة بعد الميعاد' : '⛔ لسه بدري، متتحلبش للبيع') + '</div>' +
      '<div style="margin-top:6px"><b>اللحوم:</b> آمن من ' + fmt(meatD) + ' — ' + (okMeat ? '✅ النهاردة بعد الميعاد' : '⛔ لسه بدري، متتباعش للذبح') + '</div>' +
      '<div class="warn">الحساب من الأرقام اللي كتبتها من النشرة. راجعها مع الطبيب لو مش متأكد.</div>';
  }

  function switchTab(name) {
    ['triage', 'withdraw', 'log'].forEach(function (t) {
      el('view-' + t).hidden = t !== name;
      el('tab-' + t).classList.toggle('active', t === name);
    });
    if (name === 'log') renderLog();
  }

  function init() {
    load().then(function (d) {
      DATA = d;
      el('disclaimer').textContent = d.meta.disclaimer_ar;
      renderSymptoms();
      el('btn-run').addEventListener('click', function () {
        var r = triage();
        if (r) saveCase({ ts: Date.now(), level: r.level, count: r.ids.length, ids: r.ids, conditions: r.conditions });
      });
      el('btn-reset').addEventListener('click', function () {
        selected.clear();
        document.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); var i = c.querySelector('input'); if (i) i.checked = false; });
        el('triage-result').innerHTML = '';
      });
      el('tab-triage').addEventListener('click', function () { switchTab('triage'); });
      el('tab-withdraw').addEventListener('click', function () { switchTab('withdraw'); });
      el('tab-log').addEventListener('click', function () { switchTab('log'); });
      ['w-end', 'w-milk', 'w-meat'].forEach(function (id) { el(id).addEventListener('input', withdraw); });
      if (location.hash === '#demo') {
        ['s11', 's10', 's1', 's12'].forEach(function (id) {
          var lab = document.querySelector('.chip[data-id="' + id + '"]');
          if (lab) { var i = lab.querySelector('input'); i.checked = true; i.dispatchEvent(new Event('change')); }
        });
        triage();
      }
      if (location.hash === '#withdraw') {
        switchTab('withdraw');
        el('w-end').value = '2027-01-01';
        el('w-milk').value = '7';
        el('w-meat').value = '28';
        withdraw();
      }
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
    }).catch(function (e) {
      el('symptom-list').innerHTML = '<p class="warn">تعذر تحميل بيانات الفرز.</p>';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
