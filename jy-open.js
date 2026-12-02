/* v2 · 从花园跳回主站：打开指定会话；若花园留了「递花」便条，自动把花递到聊天里并让他回一句 */
(function () {
  'use strict';
  var OPEN = 'jy-open-chat', NOTE = 'jy-flower-note';
  var want = { id: '', name: '' }, note = null;

  try {
    var raw = localStorage.getItem(OPEN) || '';
    if (raw) {
      try {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') { want.id = String(o.id || ''); want.name = String(o.name || ''); }
        else { want.name = String(raw); }
      } catch (e2) { want.name = String(raw); }
    }
  } catch (e) {}

  try {
    var n = JSON.parse(localStorage.getItem(NOTE) || 'null');
    if (n && n.id && n.at && (Date.now() - Number(n.at) < 6 * 3600 * 1000)) note = n;
  } catch (e3) {}
  if (note) {
    note.id = String(note.id);
    if (!want.id || want.id === note.id) { want.id = note.id; if (!want.name) want.name = String(note.name || ''); }
    else note = null;
  }
  if (!want.id && !want.name) return;

  function dropOpen() { try { localStorage.removeItem(OPEN); } catch (e) {} }
  function dropNote() { try { localStorage.removeItem(NOTE); } catch (e) {} }

  function findRow() {
    var rows = document.querySelectorAll('#chatsList .chat-row');
    var i, r;
    if (want.id) {
      for (i = 0; i < rows.length; i++) {
        if (rows[i].getAttribute('data-chat') === want.id) return rows[i];
      }
    }
    if (want.name) {
      for (i = 0; i < rows.length; i++) {
        r = rows[i].querySelector('b');
        if (r && r.textContent.replace(/\s+/g, '').indexOf(want.name) === 0) return rows[i];
      }
    }
    return null;
  }

  function headName() {
    var el = document.getElementById('chatHeadNameText');
    return el ? String(el.textContent || '').trim() : '';
  }

  /* 便条送达：确认已经进到对的会话，再把话打进输入框按下发送 */
  function deliver(tries) {
    if (!note) return;
    tries = tries || 0;
    if (tries > 40) { dropNote(); return; }
    var input = document.getElementById('messageInput');
    var btn = document.querySelector('#composer .send-btn');
    var nm = headName();
    var okName = !want.name || nm.indexOf(String(want.name).slice(0, 2)) === 0;
    if (document.body.dataset.view !== 'chat' || !input || !btn || !okName) {
      setTimeout(function () { deliver(tries + 1); }, 350);
      return;
    }
    dropNote();
    input.value = String(note.text || '');
    try { input.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    setTimeout(function () { try { btn.click(); } catch (e) {} }, 120);
  }

  var tries = 0, done = false;
  function tick() {
    tries++;
    var row = findRow();
    if (row && !done) {
      done = true;
      dropOpen();
      clearInterval(timer);
      try { row.click(); } catch (e) {}
      if (note) setTimeout(function () { deliver(0); }, 600);
      return;
    }
    if (tries > 60) {
      clearInterval(timer);
      dropOpen();
      dropNote();
    }
  }

  var timer = setInterval(tick, 400);
  setTimeout(tick, 60);
})();
