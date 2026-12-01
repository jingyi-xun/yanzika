/* 言情字卡 · QQ音乐收藏插件 v3（jy-qq.js）
   三种输入：① 单曲分享链接 ② 歌单/收藏歌单链接（一次导入整张） ③ 歌名
   数据存 localStorage 的 jy-qq-fav，不进站内备份。
   v3：新增「粘歌单链接 → 一键导入整张歌单（全部歌曲+封面）」，去重合并，上限 1000 首。 */

(function () {
  if (window.__jyqqLoad) return;
  window.__jyqqLoad = 1;

  var KEY = 'jy-qq-fav';
  var MAX = 1000;
  var list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { list = []; }
  if (!Array.isArray(list)) list = [];
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }

  var seq = 0;
  function jsonp(url, cb) {
    var name = 'jyqqCb' + (++seq);
    var s = document.createElement('script');
    var done = false;
    var t = setTimeout(function () { fin(null); }, 15000);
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

  function norm(o) {
    o.cover = o.albummid ? ('https://y.qq.com/music/photo_new/T002R300x300M000' + o.albummid + '.jpg') : '';
    o.jump = 'https://i.y.qq.com/n2/m/share/details/song.html?songmid=' + o.mid;
    o.at = Date.now();
    return o;
  }

  function detailByMid(mid, cb) {
    jsonp('https://c.y.qq.com/v8/fcg-bin/fcg_play_single_song.fcg?songmid=' + encodeURIComponent(mid) +
      '&format=jsonp&platform=yqq&needNewCode=0', function (d) {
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
    jsonp('https://c.y.qq.com/soso/fcgi-bin/client_search_cp?w=' + encodeURIComponent(w) + '&format=jsonp&n=5',
      function (d) {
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

  /* 整张歌单：公开歌单接口，一次返回全部歌曲 */
  function playlistById(id, cb) {
    jsonp('https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg?type=1&json=1&utf8=1&onlysong=0' +
      '&disstid=' + encodeURIComponent(id) + '&format=jsonp&g_tk=5381&loginUin=0&hostUin=0' +
      '&inCharset=utf8&outCharset=utf-8&notice=0&platform=yqq.json&needNewCode=0', function (d) {
      try {
        var cd = d && d.cdlist && d.cdlist[0];
        if (!cd) return cb(null, null, []);
        var songs = (cd.songlist || []).map(function (s) {
          return norm({
            mid: s.songmid,
            name: s.songname || s.name,
            singer: (s.singer || []).map(function (x) { return x.name; }).join(' / '),
            album: s.albumname || (s.album && s.album.name),
            albummid: s.albummid || (s.album && s.album.mid)
          });
        }).filter(function (x) { return x.mid && x.name; });
        cb(cd.dissname || '歌单', cd.songnum || songs.length, songs);
      } catch (e) { cb(null, null, []); }
    });
  }

  function parseMid(text) {
    var m = text.match(/songDetail\/([0-9A-Za-z]{5,})/);
    if (m) return m[1];
    m = text.match(/songmid[=%3D]*([0-9A-Za-z]{5,})/i);
    if (m) return m[1];
    return '';
  }

  /* 歌单 id：playlist/<数字>、taoge.html?id=<数字>、disstid=<数字> */
  function parsePlaylistId(text) {
    var m = text.match(/playlist\/{1,2}(\d{5,})/);
    if (m) return m[1];
    m = text.match(/taoge\.html[^\s]*?[?&]id=(\d{5,})/);
    if (m) return m[1];
    m = text.match(/disstid=(\d{5,})/);
    if (m) return m[1];
    return '';
  }

  function keywordOf(text) {
    var t = String(text || '').replace(/https?:\/\/\S+/g, ' ').replace(/[\r\n]+/g, ' ');
    t = t.replace(/分享|QQ音乐|来自于|复制链接|打开|单曲|歌曲|:\/\/|\u3000/g, ' ');
    return t.replace(/\s+/g, ' ').trim().slice(0, 60);
  }

  var style = document.createElement('style');
  style.textContent = [
    '#jyqqFab{position:fixed;right:12px;top:50%;z-index:2147483000;display:flex;align-items:center;gap:4px;',
    'padding:8px 10px;border-radius:20px;background:rgba(28,28,30,.86);color:#fff;font-size:12px;line-height:1;',
    'box-shadow:0 4px 14px rgba(0,0,0,.25);user-select:none;cursor:pointer;pointer-events:auto;',
    'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}',
    '#jyqqFab b{font-size:14px;font-weight:600}',
    '#jyqqWrap{position:fixed;inset:0;z-index:2147483001;display:none;background:rgba(0,0,0,.45);pointer-events:auto}',
    '#jyqqWrap.on{display:flex;align-items:flex-end;justify-content:center}',
    '#jyqqCard{width:100%;max-width:540px;max-height:86vh;overflow:auto;background:#fff;border-radius:16px 16px 0 0;',
    'padding:14px 14px 24px;box-shadow:0 -6px 24px rgba(0,0,0,.2);font-size:14px;color:#222;pointer-events:auto;',
    'box-sizing:border-box}',
    '#jyqqCard h3{margin:0 0 2px;font-size:15px;font-weight:600}',
    '#jyqqCard .jyq-sub{color:#8a8a8a;font-size:12px;margin:0 0 10px;line-height:1.55}',
    '#jyqqInput{width:100%;min-height:54px;box-sizing:border-box;border:1px solid #e2e1de;border-radius:10px;',
    'padding:9px;font-size:13px;line-height:1.5;resize:vertical;font-family:inherit;background:#fbfbfa}',
    '.jyq-row{display:flex;gap:8px;margin-top:9px}',
    '.jyq-btn{flex:1;padding:10px 0;border:0;border-radius:10px;font-size:13px;background:#efeeeb;color:#333;font-family:inherit}',
    '.jyq-btn.pri{background:#333;color:#fff}',
    '#jyqqHit{margin-top:10px;display:none;gap:10px;align-items:center;padding:9px;border:1px solid #eeece8;border-radius:12px}',
    '#jyqqHit.on{display:flex}',
    '#jyqqHit img{width:52px;height:52px;border-radius:8px;object-fit:cover;background:#f2f1ee;flex:none}',
    '.jyq-meta{flex:1;min-width:0}',
    '.jyq-n{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.jyq-a{color:#8a8a8a;font-size:12px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.jyq-save{padding:9px 14px;border:0;border-radius:9px;background:#333;color:#fff;font-size:12px;font-family:inherit;flex:none}',
    '#jyqqList{margin-top:14px}',
    '.jyq-item{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid #f2f1ee}',
    '.jyq-item img{width:44px;height:44px;border-radius:7px;object-fit:cover;background:#f2f1ee;flex:none}',
    '.jyq-item .jyq-n{font-size:13px}',
    '.jyq-item .jyq-a{font-size:11px;margin-top:2px}',
    '.jyq-mini{padding:8px 12px;border:0;border-radius:8px;background:#efeeeb;font-size:12px;font-family:inherit;color:#333;flex:none}',
    '.jyq-mini.gray{color:#999}',
    '#jyqqMsg{margin-top:8px;font-size:12px;color:#8a8a8a;min-height:16px;line-height:1.5}',
    '.jyq-head{display:flex;justify-content:space-between;align-items:baseline}',
    '.jyq-cnt{font-size:11px;color:#a8a8a8}'
  ].join('');
  (document.head || document.documentElement).appendChild(style);

  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }

  var fab = el('<div id="jyqqFab"><b>♪</b><span>QQ</span></div>');
  var wrap = el(
    '<div id="jyqqWrap">' +
      '<div id="jyqqCard">' +
        '<div class="jyq-head"><h3>QQ音乐收藏</h3><span class="jyq-cnt" id="jyqqCnt"></span></div>' +
        '<p class="jyq-sub">粘 <b>歌单链接</b> 可一次导入整张歌单（歌名·歌手·封面自动带进来）；也可以粘单曲链接或直接打歌名。点「去听」跳 QQ音乐 App。</p>' +
        '<textarea id="jyqqInput" placeholder="例：https://y.qq.com/n/ryqq/playlist/7517848628（整张歌单）&#10;或：https://y.qq.com/n/ryqq/songDetail/0039MnYb0qxYhV（单曲）&#10;或：晴天 周杰伦"></textarea>' +
        '<div class="jyq-row"><button class="jyq-btn" id="jyqqClose">关闭</button><button class="jyq-btn pri" id="jyqqGo">解析 / 导入</button></div>' +
        '<div id="jyqqMsg"></div>' +
        '<div id="jyqqHit"><img id="jyqqCover" alt=""><div class="jyq-meta"><div class="jyq-n" id="jyqqName"></div><div class="jyq-a" id="jyqqSinger"></div></div><button class="jyq-save" id="jyqqSave">存下</button></div>' +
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
    var cnt = wrap.querySelector('#jyqqCnt');
    var pending = null;

    function openPanel() { wrap.classList.add('on'); renderList(); }
    function closePanel() { wrap.classList.remove('on'); }

    function showHit(s) {
      pending = s;
      hit.classList.add('on');
      var c = wrap.querySelector('#jyqqCover');
      c.src = s.cover || '';
      wrap.querySelector('#jyqqName').textContent = s.name || '';
      wrap.querySelector('#jyqqSinger').textContent = [s.singer, s.album].filter(Boolean).join(' · ');
    }

    /* 合并进列表：已有的歌不重复，新歌排前面，最多 MAX 首 */
    function mergeIn(songs) {
      var have = {};
      for (var i = 0; i < list.length; i++) have[list[i].mid] = 1;
      var fresh = [];
      for (var j = 0; j < songs.length; j++) {
        if (!have[songs[j].mid]) { have[songs[j].mid] = 1; fresh.push(songs[j]); }
      }
      if (!fresh.length) return 0;
      list = fresh.concat(list);
      if (list.length > MAX) list.length = MAX;
      persist();
      return fresh.length;
    }

    function doPlaylist(id) {
      msg.textContent = '正在拉整张歌单…（歌多的话要等十几秒）';
      playlistById(id, function (name, total, songs) {
        if (!songs || !songs.length) {
          msg.textContent = '这张歌单取不到。可能是「私密歌单/我喜欢」——请把歌整理成一个普通歌单再分享，或直接粘单曲链接。';
          return;
        }
        var n = mergeIn(songs);
        renderList();
        msg.textContent = '《' + (name || '歌单') + '》拿到 ' + songs.length + ' 首（共 ' + (total || songs.length) +
          ' 首），新存 ' + n + ' 首' + (n < songs.length ? '，其余之前已经存过' : '') + '。';
      });
    }

    function doParse() {
      var raw = inp.value.trim();
      msg.textContent = '';
      hit.classList.remove('on');
      pending = null;
      if (!raw) { msg.textContent = '先把链接或歌名粘进来'; return; }
      var pid = parsePlaylistId(raw);
      if (pid) { doPlaylist(pid); return; }

      msg.textContent = '正在取…';
      var mid = parseMid(raw);
      function fallback() {
        var kw = keywordOf(raw);
        if (!kw) { msg.textContent = '这条链接里没有歌名信息，请在 QQ音乐 里用「分享 → 复制链接」再粘一次'; return; }
        searchByWord(kw, function (first, all) {
          if (!first) { msg.textContent = '没搜到，换个写法（歌名 + 歌手）试试'; return; }
          msg.textContent = all.length > 1 ? '先取第一首，不对就改搜词' : '';
          showHit(first);
        });
      }
      if (mid) {
        detailByMid(mid, function (s) {
          if (s) { msg.textContent = ''; showHit(s); } else { fallback(); }
        });
      } else { fallback(); }
    }

    function doSave() {
      if (!pending) { msg.textContent = '先解析出一首再存'; return; }
      var i = -1;
      for (var k = 0; k < list.length; k++) { if (list[k].mid === pending.mid) { i = k; break; } }
      if (i >= 0) list.splice(i, 1);
      pending.at = Date.now();
      list.unshift(pending);
      if (list.length > MAX) list.length = MAX;
      persist();
      hit.classList.remove('on');
      pending = null;
      inp.value = '';
      renderList();
      msg.textContent = '存好了';
      setTimeout(function () { if (msg.textContent === '存好了') msg.textContent = ''; }, 1600);
    }

    function renderList() {
      cnt.textContent = list.length ? ('已存 ' + list.length + ' 首') : '';
      var box = wrap.querySelector('#jyqqList');
      if (!list.length) { box.innerHTML = '<div class="jyq-sub" style="margin-top:12px">还没有存过歌。</div>'; return; }
      var html = '';
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        html += '<div class="jyq-item"><img src="' + (s.cover || '') + '" alt="" loading="lazy">' +
          '<div class="jyq-meta"><div class="jyq-n">' + esc(s.name) + '</div><div class="jyq-a">' +
          esc([s.singer, s.album].filter(Boolean).join(' · ')) + '</div></div>' +
          '<button class="jyq-mini" data-act="go" data-i="' + i + '">去听</button>' +
          '<button class="jyq-mini gray" data-act="del" data-i="' + i + '">删</button></div>';
      }
      box.innerHTML = html;
    }

    function esc(v) {
      return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    /* 捕获阶段委托：站点若有全屏遮罩吞点击，这里仍能先拿到事件 */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var fabEl = t.closest('#jyqqFab');
      if (fabEl) { e.preventDefault(); e.stopPropagation(); openPanel(); return; }
      if (!t.closest('#jyqqWrap')) return;
      if (t.closest('#jyqqClose')) { e.preventDefault(); e.stopPropagation(); closePanel(); return; }
      if (t.closest('#jyqqGo')) { e.preventDefault(); e.stopPropagation(); doParse(); return; }
      if (t.closest('#jyqqSave')) { e.preventDefault(); e.stopPropagation(); doSave(); return; }
      var mini = t.closest('.jyq-mini');
      if (mini) {
        e.preventDefault(); e.stopPropagation();
        var idx = Number(mini.getAttribute('data-i'));
        var ac = mini.getAttribute('data-act');
        if (ac === 'del') { list.splice(idx, 1); persist(); renderList(); }
        else if (ac === 'go' && list[idx]) { window.open(list[idx].jump, '_blank'); }
        return;
      }
      if (t === wrap) { e.preventDefault(); closePanel(); }
    }, true);

    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doParse(); }
    });

    renderList();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
