/* 海瑅灣 · 效果图浏览（16 个机位；12-14 晚删了 D5 Lite，现在只有 V-Ray 一套，切换按钮只在有两套以上时显示）
 * 清单在 renders.js（window.HK69C_RENDERS）。本文件只管面板里的缩略图和大图，不碰 3D 场景。
 * 大图里：← → 换图，E 换引擎（对比同一机位），数字键跳机位（1–9 直接跳；10 以上 1 秒内连按两位，如 1 再 2 是 12 号），Esc 关闭；手机上左右滑动换图。
 * 网址带 #render=08（多套时再加 &engine=vray）可直接打开某一张。
 */
(function () {
  'use strict';

  var R = window.HK69C_RENDERS;
  var listEl = document.getElementById('shots');
  var engEl = document.getElementById('renderEngines');
  var metaEl = document.getElementById('renderMeta');
  var box = document.getElementById('lightbox');
  var imgEl = document.getElementById('lbImg');
  var capEl = document.getElementById('lbCap');
  var lbEngEl = document.getElementById('lbEngines');
  var countEl = document.getElementById('lbCount');
  var prevEl = document.getElementById('lbPrev');
  var nextEl = document.getElementById('lbNext');
  var closeEl = document.getElementById('lbClose');
  var stageEl = document.getElementById('lbStage');

  if (!R || !R.shots || !R.engines || !R.engines.length || !listEl || !box || !imgEl) return;

  var shots = R.shots;
  var engines = R.engines;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function engineInfo(key) {
    for (var i = 0; i < engines.length; i++) if (engines[i].key === key) return engines[i];
    return null;
  }
  function shotOf(i, key) {
    var s = shots[i];
    return s && s[key] && s[key].file ? s[key] : null;
  }
  function countOf(key) {
    var n = 0;
    for (var i = 0; i < shots.length; i++) if (shotOf(i, key)) n++;
    return n;
  }
  function available() {
    var list = [];
    for (var i = 0; i < shots.length; i++) if (shotOf(i, engine)) list.push(i);
    return list;
  }

  var engine = engines[0].key;
  for (var e = 0; e < engines.length; e++) {
    if (countOf(engines[e].key)) { engine = engines[e].key; break; }
  }
  var index = -1;          // 大图正在看的机位；-1 表示没打开
  var opener = null;       // 关大图后把焦点还给它

  function engineButton(en, pressed, disabled, label, onclick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = label;
    b.setAttribute('aria-pressed', String(pressed));
    if (pressed) b.classList.add('on');
    if (disabled) b.disabled = true;
    b.onclick = onclick;
    return b;
  }

  function renderPanel() {
    if (engEl) {
      engEl.innerHTML = '';
      engEl.hidden = engines.length < 2;
      if (engines.length > 1) engines.forEach(function (en) {
        var n = countOf(en.key);
        engEl.appendChild(engineButton(en, en.key === engine, false,
          esc(en.name) + ' <span class="n">' + n + '/' + shots.length + '</span>',
          function () { setEngine(en.key); }));
      });
    }
    listEl.innerHTML = '';
    shots.forEach(function (shot, i) {
      var r = shotOf(i, engine);
      var b = document.createElement('button');
      b.type = 'button';
      b.title = shot.id + ' ' + shot.name;
      var only = !r && shot.only && shot.only.indexOf(engine) < 0;   // 这张按设计只出某几套（如 16 号衣柜全开只出傍晚）
      b.setAttribute('aria-label', shot.id + ' ' + shot.name + (r ? '' : only ? '（' + shot.onlyLabel + '）' : '（待出）'));
      if (r) {
        b.innerHTML = '<img src="' + esc(r.thumb || r.file) + '" alt="" loading="lazy" decoding="async"><b>' + esc(shot.id) + '</b>';
        b.onclick = function () { opener = b; open(i); };
      } else {
        b.disabled = true;
        b.innerHTML = '<b>' + esc(shot.id) + '</b><span class="todo">' + (only ? esc(shot.onlyLabel) : '待出') + '</span>';
      }
      listEl.appendChild(b);
    });
    if (metaEl) metaEl.textContent = countOf(engine) + ' / ' + shots.length;
  }

  function renderBox() {
    if (index < 0) return;
    var shot = shots[index];
    var r = shotOf(index, engine);
    var en = engineInfo(engine) || { name: engine };
    if (r) {
      imgEl.src = r.file;
      imgEl.alt = shot.id + ' ' + shot.name + ' · ' + en.name;
    }
    if (capEl) {
      capEl.innerHTML = '<b>' + esc(shot.id) + '</b>' + esc(shot.name) +
        '<span class="meta">' + esc([en.note || en.name, r && r.size, r && r.time].filter(Boolean).join(' · ')) + '</span>' +
        (shot.note ? '<span class="desc">' + esc(shot.note) + '</span>' : '');
    }
    if (lbEngEl) {
      lbEngEl.innerHTML = '';
      lbEngEl.hidden = engines.length < 2;
      if (engines.length > 1) engines.forEach(function (x) {
        var ok = !!shotOf(index, x.key);
        lbEngEl.appendChild(engineButton(x, x.key === engine, !ok,
          esc(x.name) + (ok ? '' : ' · ' + (shot.only && shot.only.indexOf(x.key) < 0 ? esc(shot.onlyLabel) : '待出')),
          function () { setEngine(x.key); }));
      });
    }
    var have = available();
    if (countEl) countEl.textContent = (have.indexOf(index) + 1) + ' / ' + have.length;
  }

  function open(i, key) {
    if (key && engineInfo(key) && shotOf(i, key)) engine = key;
    if (!shotOf(i, engine)) {
      for (var k = 0; k < engines.length; k++) {
        if (shotOf(i, engines[k].key)) { engine = engines[k].key; break; }
      }
    }
    if (!shotOf(i, engine)) return false;
    index = i;
    box.hidden = false;
    renderPanel();
    renderBox();
    if (closeEl && closeEl.focus) closeEl.focus();
    return true;
  }

  function close() {
    if (index < 0) return;
    index = -1;
    box.hidden = true;
    if (opener && opener.focus) opener.focus();
    opener = null;
  }

  function step(delta) {
    var have = available();
    if (index < 0 || !have.length) return;
    var pos = have.indexOf(index);
    if (pos < 0) pos = 0;
    index = have[(pos + delta + have.length) % have.length];
    renderBox();
  }

  function setEngine(key) {
    if (!engineInfo(key)) return;
    if (index >= 0 && !shotOf(index, key)) return;   // 大图里只在这张两边都有时才换
    engine = key;
    renderPanel();
    renderBox();
  }

  function nextEngine() {
    if (index < 0) return;
    var at = 0;
    for (var i = 0; i < engines.length; i++) if (engines[i].key === engine) at = i;
    for (var d = 1; d < engines.length; d++) {
      var key = engines[(at + d) % engines.length].key;
      if (shotOf(index, key)) { setEngine(key); return; }
    }
  }

  if (prevEl) prevEl.onclick = function () { step(-1); };
  if (nextEl) nextEl.onclick = function () { step(1); };
  if (closeEl) closeEl.onclick = close;
  if (stageEl) {
    stageEl.onclick = function (event) { if (event && event.target === stageEl) close(); };
    var touchX = null;
    stageEl.addEventListener('touchstart', function (event) {
      touchX = event.touches && event.touches[0] ? event.touches[0].clientX : null;
    }, { passive: true });
    stageEl.addEventListener('touchend', function (event) {
      var t = event.changedTouches && event.changedTouches[0];
      if (touchX != null && t && Math.abs(t.clientX - touchX) > 40) step(t.clientX < touchX ? 1 : -1);
      touchX = null;
    });
  }

  // 数字键跳机位：按 1 先跳 01，1 秒内再按 2 就跳到 12（两位机位 10–16）；0 只当十位
  var tens = '', tensAt = 0;
  function digit(key) {
    var now = Date.now(), i;
    if (tens && now - tensAt < 1000) { i = Number(tens + key) - 1; tens = ''; }
    else {
      i = Number(key) - 1;
      tens = (key === '0' || Number(key) * 10 <= shots.length) ? key : '';
      tensAt = now;
    }
    if (i >= 0 && i < shots.length && shotOf(i, engine)) { index = i; renderBox(); }
  }

  window.addEventListener('keydown', function (event) {
    if (index < 0) return;
    var key = event.key;
    if (key === 'Escape') close();
    else if (key === 'ArrowRight') step(1);
    else if (key === 'ArrowLeft') step(-1);
    else if (key === 'e' || key === 'E') nextEngine();
    else if (/^[0-9]$/.test(key)) digit(key);
    else return;
    if (event.preventDefault) event.preventDefault();
  });

  renderPanel();

  try {
    var params = {};
    var hash = (typeof location !== 'undefined' && location.hash ? location.hash.slice(1) : '');
    hash.split('&').forEach(function (kv) {
      var pair = kv.split('=');
      if (pair[0]) params[pair[0]] = decodeURIComponent(pair[1] || '');
    });
    if (params.render) {
      for (var s = 0; s < shots.length; s++) {
        if (shots[s].id === params.render) { open(s, params.engine); break; }
      }
    }
  } catch (err) { /* 忽略坏的网址参数 */ }

  window.HK69C_GALLERY = {
    shots: shots,
    engines: engines,
    open: open,
    close: close,
    step: step,
    setEngine: setEngine,
    nextEngine: nextEngine,
    get isOpen() { return index >= 0; },
    get index() { return index; },
    get engine() { return engine; }
  };
})();
