/* 言情字卡 · 切回来别跳主页 + 强制后台保活 + 没回完提示（jy-restore.js v3）
   1) 离开时记下「当前会话」；重新起来后自动接回那个聊天页（20 分钟内）。
   2) 强制打开站内「后台保活」，让系统更难把页面冻住/回收。
   3) 若离开超过 25 秒才回来（TA 很可能回了一半），顶部给一条提示，点一下回到 TA。 */
(function () {
  if (window.__jyRestore) return;
  window.__jyRestore = 1;

  var KEY = 'jy-restore';
  var TTL = 20 * 60 * 1000;

  function dataOf() {
    try { return (typeof data !== 'undefined' && data) ? data : window.data; } catch (e) { return null; }
  }
  function vis(el) {
    if (!el) return false;
    try {
      var cs = getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && el.offsetParent !== null;
    } catch (e) { return false; }
  }
  function chatOpen() { return vis(document.getElementById('chatView')); }

  function remember() {
    var d = dataOf();
    if (!d || !d.activeChat || !chatOpen()) {
      try { sessionStorage.removeItem(KEY); } catch (e) {}
      return;
    }
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ cid: d.activeChat, t: Date.now() }));
    } catch (e) {}
  }

  /* ---------- 顶部提示条 ---------- */
  var BAR = 'jyRestoreBar';
  function bar(text, onBack) {
    try {
      if (document.getElementById(BAR)) return;
      var css = document.createElement('style');
      css.textContent = '#' + BAR + '{position:fixed;left:0;right:0;top:0;z-index:2147483002;display:flex;gap:8px;' +
        'align-items:center;padding:9px 12px;background:rgba(28,28,30,.93);color:#fff;font-size:12.5px;line-height:1.45;' +
        'box-shadow:0 3px 12px rgba(0,0,0,.25);animation:jyBarIn .18s ease-out}' +
        '@keyframes jyBarIn{from{transform:translateY(-100%);opacity:0}to{transform:none;opacity:1}}' +
        '#' + BAR + ' b{font-weight:600}' +
        '#' + BAR + ' .jybBtn{padding:6px 11px;border:0;border-radius:8px;background:#fff;color:#222;font-size:12px;flex:none}' +
        '#' + BAR + ' .jybX{padding:6px 9px;border:0;border-radius:8px;background:rgba(255,255,255,.16);color:#fff;font-size:12px;flex:none}';
      (document.head || document.documentElement).appendChild(css);
      var d = document.createElement('div');
      d.id = BAR;
      d.innerHTML = '<span style="flex:1">' + text + '</span>' +
        '<button class="jybBtn">回到 TA</button><button class="jybX">×</button>';
      document.body.appendChild(d);
      d.querySelector('.jybBtn').onclick = function () {
        try { onBack && onBack(); } catch (e) {}
        d.parentNode && d.parentNode.removeChild(d);
      };
      d.querySelector('.jybX').onclick = function () { d.parentNode && d.parentNode.removeChild(d); };
      setTimeout(function () { try { d.parentNode && d.parentNode.removeChild(d); } catch (e) {} }, 25000);
    } catch (e) {}
  }

  function backTo(cid) {
    try {
      if (typeof window.switchChat === 'function') window.switchChat(cid);
      if (typeof window.showView === 'function') window.showView('chat');
    } catch (e) {}
  }

  function restore() {
    var raw = '';
    try { raw = sessionStorage.getItem(KEY) || ''; } catch (e) { return; }
    if (!raw) return;
    var o = null;
    try { o = JSON.parse(raw); } catch (e) { return; }
    if (!o || !o.cid) return;
    var away = Date.now() - (o.t || 0);
    if (away > TTL) { try { sessionStorage.removeItem(KEY); } catch (e) {} return; }

    var tries = 0;
    var tick = setInterval(function () {
      tries++;
      var d = dataOf();
      var ready = d && d.chats && d.chats[o.cid] &&
        typeof window.switchChat === 'function' && typeof window.showView === 'function';
      if (!ready) {
        if (tries > 80) clearInterval(tick);
        return;
      }
      if (chatOpen()) { clearInterval(tick); return; }
      clearInterval(tick);
      setTimeout(function () {
        try {
          if (!chatOpen()) backTo(o.cid);
          try { sessionStorage.removeItem(KEY); } catch (e) {}
        } catch (e) {}
      }, 500);

      /* 离开太久（>25 秒）才回来：TA 可能回了一半，给提示 */
      if (away > 25000) {
        var mins = Math.round(away / 60000);
        var txt = mins >= 1
          ? '你离开了约 <b>' + mins + ' 分钟</b>，TA 那条可能没回完。'
          : '你刚离开了 <b>' + Math.round(away / 1000) + ' 秒</b>，TA 那条可能没回完。';
        bar(txt, function () { backTo(o.cid); });
      }
    }, 200);
  }

  /* 强制后台保活：静音保活声不停，系统更难把这一页冻住 */
  function forceKeep() {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      var d = dataOf();
      try { if (d && d.appearance) d.appearance.bgKeepAlive = true; } catch (e) {}
      var done = false;
      try {
        if (typeof window.__bgSetKeep === 'function') { window.__bgSetKeep(true); done = true; }
      } catch (e) {}
      if (done || tries > 30) clearInterval(t);
    }, 500);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') remember();
  });
  window.addEventListener('pagehide', remember);
  window.addEventListener('beforeunload', remember);

  if (document.readyState === 'complete') { forceKeep(); restore(); }
  else window.addEventListener('load', function () { setTimeout(forceKeep, 200); setTimeout(restore, 300); });
})();
