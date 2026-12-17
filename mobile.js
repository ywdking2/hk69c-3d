/* 手机版专用（2026-12-17，用户「注意手机端和 pc 端是不同的界面」）。
 * 手机上 3D 占上半屏，文字区只剩约 290 px 高，侧栏却有 3000 多 px，所以加了三样东西，电脑上都不显示（CSS 里 .m-only 在宽屏隐藏）：
 *  1. 顶部吸住的跳转条：重点 / 视角 / 要点 / 改动 / 效果图 / 立面 / 预算 / 净距，点了文字区滚到那一块，滚动时高亮当前块；
 *  2. 标题右边的「展开文字 / 展开 3D」：文字区在半屏和七成屏之间切换，3D 画布跟着重算尺寸；
 *  3. 视角、房间两排按钮在手机上是横向滑动条，3D 换视角时把当前按钮滑到看得见的地方；
 *  4. 效果图大图的说明默认收成三行（不然图被挤到只剩半屏），点说明展开。
 */
(function () {
  'use strict';
  var doc = window.document;
  var app = doc.getElementById('app');
  var scroller = doc.querySelector('#panel .scroll');
  var jump = doc.getElementById('jump');
  var sizeBtn = doc.getElementById('mSize');
  if (!app || !scroller || !jump || typeof jump.addEventListener !== 'function' || !jump.querySelectorAll) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mobile() { return !window.matchMedia || window.matchMedia('(max-width:720px)').matches; }

  /* ---- 1. 跳转条 ---- */
  var items = Array.prototype.map.call(jump.querySelectorAll('button[data-to]'), function (b) {
    var el = doc.querySelector(b.getAttribute('data-to'));
    while (el && !(el.classList && el.classList.contains('lbl'))) el = el.previousElementSibling;   // 滚到这一块的小标题
    return { btn: b, lbl: el };
  }).filter(function (x) { return x.lbl; });

  function topOf(el) { return el.getBoundingClientRect().top - scroller.getBoundingClientRect().top; }

  jump.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button[data-to]') : null;
    var it = items.filter(function (x) { return x.btn === b; })[0];
    if (!it) return;
    var y = scroller.scrollTop + topOf(it.lbl) - jump.offsetHeight - 6;   // 跳转条吸在顶边（top:-10px 抵掉容器上内边距）
    scroller.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
  });

  var spyQueued = false;
  function spy() {
    spyQueued = false;
    var line = jump.offsetHeight + 12, cur = items[0];
    items.forEach(function (x) { if (topOf(x.lbl) <= line) cur = x; });
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) cur = items[items.length - 1];   // 滚到底：最后一块
    items.forEach(function (x) {
      var on = x === cur;
      x.btn.classList.toggle('on', on);
      if (on) x.btn.setAttribute('aria-current', 'true'); else x.btn.removeAttribute('aria-current');
    });
    if (cur && mobile()) reveal(jump, cur.btn);
  }
  scroller.addEventListener('scroll', function () {
    if (!spyQueued) { spyQueued = true; window.requestAnimationFrame(spy); }
  }, { passive: true });

  /* ---- 3. 横向滑动条：把当前按钮滑进视野 ---- */
  function reveal(strip, btn) {
    if (!strip || !btn || strip.scrollWidth <= strip.clientWidth) return;
    var s = strip.getBoundingClientRect(), b = btn.getBoundingClientRect(), pad = 24;
    if (b.left < s.left + pad) strip.scrollLeft -= s.left + pad - b.left;
    else if (b.right > s.right - pad) strip.scrollLeft += b.right - (s.right - pad);
  }
  ['views', 'planTabs'].forEach(function (id) {
    var strip = doc.getElementById(id);
    if (!strip || typeof window.MutationObserver !== 'function') return;
    new window.MutationObserver(function () {
      if (mobile()) reveal(strip, strip.querySelector('button.on'));
    }).observe(strip, { subtree: true, attributes: true, attributeFilter: ['class'] });
  });

  /* ---- 4. 效果图大图：手机上说明只露一行技术参数 + 两行「看什么」，点说明看全文 ---- */
  var cap = doc.getElementById('lbCap');
  if (cap && typeof cap.addEventListener === 'function') {
    cap.addEventListener('click', function () { cap.classList.toggle('full'); });
  }

  /* ---- 2. 文字区 / 3D 谁大 ---- */
  if (sizeBtn) {
    sizeBtn.addEventListener('click', function () {
      var read = !app.classList.contains('read');
      app.classList.toggle('read', read);
      sizeBtn.setAttribute('aria-pressed', read ? 'true' : 'false');
      sizeBtn.textContent = read ? '展开 3D' : '展开文字';
      window.dispatchEvent(new window.Event('resize'));   // app.js 在 resize 里重算画布
      spy();
    });
  }

  spy();
})();
