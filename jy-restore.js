/* 言情字卡 · 切回来别跳主页（jy-restore.js）
   背景：手机浏览器/系统在后台会把页面回收，切回前台＝重新加载一次，站内没记住上次在哪个会话，
   于是落回主页，得再点一次联系人。
   做法：离开时把「当前会话」记进 sessionStorage；重新起来后自动接回那个聊天页。 */
(function () {
  if (window.__jyRestore) return;
  window.__jyRestore = 1;

  var KEY = 'jy-restore';
  var TTL = 20 * 60 * 1000; // 20 分钟内重开才自动接回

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

  function restore() {
    var raw = '';
    try { raw = sessionStorage.getItem(KEY) || ''; } catch (e) { return; }
    if (!raw) return;
    var o = null;
    try { o = JSON.parse(raw); } catch (e) { return; }
    if (!o || !o.cid) return;
    if (Date.now() - (o.t || 0) > TTL) { try { sessionStorage.removeItem(KEY); } catch (e) {} return; }

    var tries = 0;
    var tick = setInterval(function () {
      tries++;
      var d = dataOf();
      var ready = d && d.chats && d.chats[o.cid] &&
        typeof window.switchChat === 'function' && typeof window.showView === 'function';
      if (!ready) {
        if (tries > 80) clearInterval(tick); // 最多等 16 秒
        return;
      }
      if (chatOpen()) { clearInterval(tick); return; }
      clearInterval(tick);
      setTimeout(function () {
        try {
          if (chatOpen()) return;
          window.switchChat(o.cid);
          window.showView('chat');
          try { sessionStorage.removeItem(KEY); } catch (e) {}
        } catch (e) {}
      }, 500);
    }, 200);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') remember();
  });
  window.addEventListener('pagehide', remember);
  window.addEventListener('beforeunload', remember);

  /* 顺带把「后台保活」强制打开：静音保活声不停，系统更难把这一页冻住 */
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

  if (document.readyState === 'complete') { forceKeep(); restore(); }
  else window.addEventListener('load', function () { setTimeout(forceKeep, 200); setTimeout(restore, 300); });
})();
