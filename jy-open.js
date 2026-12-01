/* 从花园跳回主站，自动打开指定联系人 */
(function () {
  'use strict';
  var KEY = 'jy-open-chat';
  var raw = '';
  try { raw = localStorage.getItem(KEY) || ''; } catch (e) {}
  if (!raw) return;

  var want = { id: '', name: '' };
  try {
    var o = JSON.parse(raw);
    if (o && typeof o === 'object') { want.id = String(o.id || ''); want.name = String(o.name || ''); }
  } catch (e) { want.name = raw; }

  var tries = 0;
  function findRow() {
    var rows = document.querySelectorAll('#chatsList .chat-row');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (want.id && r.getAttribute('data-chat') === want.id) return r;
    }
    for (var j = 0; j < rows.length; j++) {
      var r2 = rows[j];
      var b = r2.querySelector('b');
      if (want.name && b && b.textContent.replace(/\s+/g, '').indexOf(want.name) === 0) return r2;
    }
    return null;
  }

  function tick() {
    tries++;
    var row = findRow();
    if (row) {
      try { localStorage.removeItem(KEY); } catch (e) {}
      clearInterval(timer);
      try { row.click(); } catch (e) {}
      return;
    }
    if (tries > 60) {
      clearInterval(timer);
      try { localStorage.removeItem(KEY); } catch (e) {}
    }
  }

  var timer = setInterval(tick, 400);
  setTimeout(tick, 60);
})();
