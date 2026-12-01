/* 言情字卡 · QQ音乐收藏插件（jy-qq.js）
   用法：粘贴 QQ音乐 分享链接 / 歌名 → 抓取歌名·歌手·封面 → 存进本机列表
   播放：点一下跳 QQ音乐 App（会员曲在 App 里放），本站不取音频、不涉版权。
   数据存在 localStorage 的 jy-qq-fav，不进站内备份。 */
(function () {
  if (window.__jyqqLoad) return;
  window.__jyqqLoad = 1;

  var KEY = 'jy-qq-fav';
  var list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { list = []; }
  if (!Array.isArray(list)) list = [];
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }

  var seq = 0;
  function jsonp(url, cb) {
    var name = 'jyqqCb' + (++seq);
    var s = document.createElement('script');
    var done = false;
    var t = setTimeout(function () { fin(null); }, 12000);
    function fin(d) {
      if (done) return; done = true;
      clearTimeout(t);
      try { delete window[name]; } catch (e) { window[name] = undefined; }
      try { s.parentNode && s.parentNode.removeChild(s); } catch (e) {}
      cb(d);
    }
    window[name] = function (d) { fin(d); };
    s.onerror = function () { fin(null); };
    s.src = url + (url.indexOf('?') < 0 ? '?' : '&') + 'callback=' + name;
    (document.head || document.documentElement).appendChild(s);
  }

  function detailByMid(mid, cb) {
    var u = 'https://c.y.qq.com/v8/fcg-bin/fcg_play_single_song.fcg?songmid=' + encodeURIComponent(mid) +
      '&format=jsonp&platform=yqq&needNewCode=0';
    jsonp(u, function (d) {
      try {
        var s = d && d.data && d.data[0];
        if (!s) return cb(null);
        cb(norm({
          mid: s.mid || mid,
          name: s.name || s.title,
          singer: (s.singer || []).map(function (x) { return x.name; }).join(' / '),
          album: s.album && s.album.name,
          albummid: s.album && s.album.mid
        }));
      } catch (e) { cb(null); }
    });
  }

  function searchByWord(w, cb) {
    var u = 'https://c.y.qq.com/soso/fcgi-bin/client_search_cp?w=' + encodeURIComponent(w) + '&format=jsonp&n=5';
    jsonp(u, function (d) {
      try {
        var arr = d && d.data && d.data.song && d.data.song.list;
        if (!arr || !arr.length) return cb(null, []);
        var outs = arr.map(function (s) {
          return norm({
            mid: s.songmid,
            name: s.songname,
            singer: (s.singer || []).map(function (x) { return x.name; }).join(' / '),
            album: s.albumname,
            albummid: s.albummid
          });
        });
        cb(outs[0], outs);
      } catch (e) { cb(null, []); }
    });
  }

  function norm(o) {
    o.cover = o.albummid ? ('https://y.qq.com/music/photo_new/T002R300x300M000' + o.albummid + '.jpg') : '';
    o.jump = 'https://i.y.qq.com/n2/m/share/details/song.html?songmid=' + o.mid;
    o.at = Date.now();
    return o;
  }

  function parseMid(text) {
    var m = text.match(/songDetail\/([0-9A-Za-z]{5,})/);
    if (m) return m[1];
    m = text.match(/songmid[=%3D]*([0-9A-Za-z]{5,})/i);
    if (m) return m[1];
    m = text.match(/songMid[=%3D]*([0-9A-Za-z]{5,})/);
    if (m) return m[1];
    return '';
  }

  function keywordOf(text) {
    var t = String(text || '').replace(/https?:\/\/\S+/g, ' ').replace(/[\r\n]+/g, ' ');
    t = t.replace(/分享|QQ音乐|来自于|复制链接|打开|单曲|歌曲|:\/\/|\u3000/g, ' ');
    t = t.replace(/\s+/g, ' ').trim();
    return t.slice(0, 60);
  }

  /* ---------- UI ---------- */
  var style = document.createElement('style');
  style.textContent = [
    '#jyqqFab{position:fixed;right:10px;top:52%;z-index:9990;display:flex;align-items:center;gap:4px;',
    'padding:8px 9px;border-radius:20px;background:rgba(30,30,32,.82);color:#fff;font-size:12px;',
    'line-height:1;box-shadow:0 4px 14px rgba(0,0,0,.22);user-select:none;cursor:pointer;',
    'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}',
    '#jyqqFab:active{transform:scale(.96)}',
    '#jyqqFab b{font-size:14px;font-weight:600}',
    '#jyqqWrap{position:fixed;inset:0;z-index:9995;display:none;background:rgba(0,0,0,.42)}',
    '#jyqqWrap.on{display:flex;align-items:flex-end;justify-content:center}',
    '#jyqqCard{width:100%;max-width:520px;max-height:88vh;overflow:auto;background:#fff;border-radius:16px 16px 0 0;',
    'padding:14px 14px 22px;box-shadow:0 -6px 24px rgba(0,0,0,.18);font-size:14px;color:#222}',
    '#jyqqCard h3{margin:0 0 2px;font-size:15px;font-weight:600}',
    '#jyqqCard .jyq-sub{color:#8a8a8a;font-size:12px;margin:0 0 10px;line-height:1.5}',
    '#jyqqInput{width:100%;min-height:56px;box-sizing:border-box;border:1px solid #e2e1de;border-radius:10px;',
    'padding:9px;font-size:13px;line-height:1.5;resize:vertical;font-family:inherit;background:#fbfbfa}',
    '.jyq-row{display:flex;gap:8px;margin-top:9px}',
    '.jyq-btn{flex:1;padding:9px 0;border:0;border-radius:10px;font-size:13px;background:#efeeeb;color:#333;font-family:inherit}',
    '.jyq-btn.pri{background:#333;color:#fff}',
    '.jyq-btn:active{opacity:.82}',
    '#jyqqHit{margin-top:10px;display:none;gap:10px;align-items:center;padding:9px;border:1px solid #eeece8;border-radius:12px}',
    '#jyqqHit.on{display:flex}',
    '#jyqqHit img{width:52px;height:52px;border-radius:8px;object-fit:cover;background:#f2f1ee}',
    '#jyqqHit .jyq-meta{flex:1;min-width:0}',
    '#jyqqHit .jyq-n{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#jyqqHit .jyq-a{color:#8a8a8a;font-size:12px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#jyqqHit .jyq-save{padding:7px 11px;border:0;border-radius:9px;background:#333;color:#fff;font-size:12px;font-family:inherit}',
    '#jyqqList{margin-top:14px}',
    '.jyq-item{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid #f2f1ee}',
    '.jyq-item img{width:44px;height:44px;border-radius:7px;object-fit:cover;background:#f2f1ee;flex:none}',
    '.jyq-item .jyq-meta{flex:1;min-width:0}',
    '.jyq-item .jyq-n{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}',
    '.jyq-item .jyq-a{color:#8a8a8a;font-size:11px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.jyq-mini{padding:6px 10px;border:0;border-radius:8px;background:#efeeeb;font-size:12px;font-family:inherit;color:#333;flex:none}',
    '.jyq-mini.gray{color:#999}',
    '#jyqqMsg{margin-top:8px;font-size:12px;color:#c0392b;min-height:16px}'
  ].join('');
  (document.head || document.documentElement).appendChild(style);

  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }

  var fab = el('<div id="jyqqFab" title="QQ音乐收藏"><b>♪</b><span>QQ</span></div>');
  var wrap = el(
    '<div id="jyqqWrap">' +
      '<div id="jyqqCard">' +
        '<h3>QQ音乐收藏</h3>' +
        '<p class="jyq-sub">粘贴 QQ音乐 分享链接（含 songmid 那种），或直接打歌名。存下来点一下跳 QQ音乐 App 听。</p>' +
        '<textarea id="jyqqInput" placeholder="例：https://y.qq.com/n/ryqq/songDetail/0039MnYb0qxYhV&#10;或：晴天 周杰伦"></textarea>' +
        '<div class="jyq-row">' +
          '<button class="jyq-btn" id="jyqqClose">关闭</button>' +
          '<button class="jyq-btn pri" id="jyqqGo">解析</button>' +
        '</div>' +
        '<div id="jyqqMsg"></div>' +
        '<div id="jyqqHit">' +
          '<img id="jyqqCover" alt="">' +
          '<div class="jyq-meta"><div class="jyq-n" id="jyqqName"></div><div class="jyq-a" id="jyqqSinger"></div></div>' +
          '<button class="jyq-save" id="jyqqSave">存下</button>' +
        '</div>' +
        '<div id="jyqqList"></div>' +
      '</div>' +
    '</div>'
  );

  function boot() {
    if (!document.body) return setTimeout(boot, 200);
    document.body.appendChild(fab);
    document.body.appendChild(wrap);

    var inp = wrap.querySelector('#jyqqInput');
    var msg = wrap.querySelector('#jyqqMsg');
    var hit = wrap.querySelector('#jyqqHit');
    var pending = null;

    fab.addEventListener('click', function () {
      wrap.classList.add('on');
      renderList();
    });
    wrap.querySelector('#jyqqClose').addEventListener('click', function () {
      wrap.classList.remove('on');
    });
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) wrap.classList.remove('on');
    });

    wrap.querySelector('#jyqqGo').addEventListener('click', function () {
      var raw = inp.value.trim();
      msg.textContent = '';
      if (!raw) { msg.textContent = '先把链接或歌名粘进来'; return; }
      msg.textContent = '正在取…';
      var mid = parseMid(raw);
      function useFallback() {
        var kw = keywordOf(raw);
        if (!kw) { msg.textContent = '这条链接认不出歌，回 QQ音乐 里点「分享 → 复制链接」再粘一次'; return; }
        searchByWord(kw, function (first, all) {
          if (!first) { msg.textContent = '没搜到，换个写法试试（歌名 + 歌手）'; return; }
          msg.textContent = all.length > 1 ? '取到第一首，不合适就改搜词' : '';
          showHit(first);
        });
      }
      if (mid) {
        detailByMid(mid, function (s) {
          if (s) { msg.textContent = ''; showHit(s); } else { useFallback(); }
        });
      } else { useFallback(); }
    });

    function showHit(s) {
      pending = s;
      hit.classList.add('on');
      wrap.querySelector('#jyqqCover').src = s.cover || '';
      wrap.querySelector('#jyqqName').textContent = s.name || '';
      wrap.querySelector('#jyqqSinger').textContent = [s.singer, s.album].filter(Boolean).join(' · ');
    }

    wrap.querySelector('#jyqqSave').addEventListener('click', function () {
      if (!pending) return;
      var i = list.findIndex(function (x) { return x.mid === pending.mid; });
      if (i >= 0) list.splice(i, 1);
      pending.at = Date.now();
      list.unshift(pending);
      if (list.length > 300) list.length = 300;
      persist();
      renderList();
      hit.classList.remove('on');
      inp.value = '';
      msg.textContent = '存好了';
      setTimeout(function () { msg.textContent = ''; }, 1600);
    });

    function renderList() {
      var box = wrap.querySelector('#jyqqList');
      if (!list.length) { box.innerHTML = '<div class="jyq-sub" style="margin-top:14px">还没有存过歌。</div>'; return; }
      box.innerHTML = '';
      list.forEach(function (s, idx) {
        var row = el(
          '<div class="jyq-item">' +
            '<img src="' + (s.cover || '') + '" alt="">' +
            '<div class="jyq-meta"><div class="jyq-n"></div><div class="jyq-a"></div></div>' +
            '<button class="jyq-mini">去听</button>' +
            '<button class="jyq-mini gray">删</button>' +
          '</div>'
        );
        row.querySelector('.jyq-n').textContent = s.name || '';
        row.querySelector('.jyq-a').textContent = [s.singer, s.album].filter(Boolean).join(' · ');
        row.querySelectorAll('button')[0].addEventListener('click', function () {
          window.open(s.jump, '_blank');
        });
        row.querySelectorAll('button')[1].addEventListener('click', function () {
          list.splice(idx, 1);
          persist();
          renderList();
        });
        box.appendChild(row);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
