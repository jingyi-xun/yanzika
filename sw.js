// jy-build v33.7.0a
// #545（换版后首访「加载不全」）：缓存账本一律**不带版号**。
//   旧代三个名字是 ordinal-v<ver>-static∶-data，每次 bump 就是两个新账本，activate 再把旧的两本全删掉
//   ＝**每换一次版本，缓存里那 3MB 代码件必然清零**；而入口引的两件又是内容寻址的新名字（也必然 miss）。
//   两者叠起来＝「一更新就必定全量重下」，重下那一趟只要网络打个嗝，屏上就是残缺的（报障那一屏）。
//   现在分三本，各自按自己的寿命管：
//   · ordinal-static：根十件（manifest∶icon∶入口那几张图）——几乎不变，有的就不重下。
//   · ordinal-code：外置代码件（dist/app.<ver>.css∶js）。文件名自带版号＝**内容寻址**：这一件一旦落盘就
//     永不变化，所以命中即返回、绝不后台重下（旧 SWR 那一发 cache:'reload' 每次打开都把 2MB 又下一遍）。
//     清理不按代做，按 URL 做（见 sweepCode），留最近两代。
//   · ordinal-nav：导航页 index.html。它是「每次都要最新的那一页」，但必须与 ordinal-code 成套才给
//     （见 navWithBundle）——不成套时宁可给缓存里那一份**完整能用**的旧页。
const STATIC_CACHE = 'ordinal-static';
const CODE_CACHE = 'ordinal-code';
const NAV_CACHE = 'ordinal-nav';

// ===== BUGS #3072 备份落盘通道：把文件放进这本账，用一条普通 http 地址交出去 =====
// 旧路只有一条 blob: ＋ <a download>：Chromium 系正常；但 Via 这类直接骑在系统 WebView 上的壳，
// 下载 blob 要先把字节经 JavaBridge（@JavascriptInterface 那条线程）抱回 Java 侧——文件一大
//（整包备份动辄几十上百 MB）那一趟直接把壳崩掉：屏上 toast「Exception Happended
// Thread[JavaBridge,5,main]」→ 应用闪退（vivo X300 · Via 实测；Via 仓库 #1087「无法保存 blob:
// 大型文件」同族）。这条路把字节写进 Cache API（磁盘账本，不过桥），下载走一条带
// Content-Disposition: attachment 的普通地址＝壳的自带下载器最熟的那条路。
const SAVE_CACHE = 'ordinal-save';
const SAVE_MARK = '/__save/';
const SAVE_TTL = 30 * 60 * 1000;   // 没被取走的暂存按这一限清（正常在下载那一下当场取走即删）

function saveDisposition(name) {
  const n = String(name || 'download');
  const ascii = n.replace(/[^\x20-\x7e]+/g, '_').replace(/["\\]/g, '_') || 'download';
  return 'attachment; filename="' + ascii + '"; filename*=UTF-8\'\'' + encodeURIComponent(n);
}

async function saveSweep(keepUrl) {
  try {
    const cache = await caches.open(SAVE_CACHE);
    const reqs = await cache.keys();
    const now = Date.now();
    for (const rq of reqs) {
      if (rq.url.indexOf(SAVE_MARK) < 0) continue;
      if (keepUrl && rq.url.split('?')[0] === keepUrl) continue;
      let old = 0;
      try { old = Number(new URL(rq.url).searchParams.get('t')) || 0; } catch (e) {}
      if (!keepUrl && now - old < SAVE_TTL) continue;
      try { await cache.delete(rq); } catch (e) {}
    }
  } catch (e) {}
}

// ===== 把暂存的那一份交给下载器（2026-11-14 备份批重写）=====
// 旧写法「取走即删」——本意是别让暂存涨盘，代价是**一次都重试不得**：壳的下载器常常先探一下
// （HEAD，或者一条带 Range 的头一遍），第二条拿到的就是 404，屏上写「下载失败」。iQOO 13 · Via
// 那一报（「点备份会显示错误，然后应用会闪退」）里，「显示错误」这一半正落在这里。现在：
//   ① 命中就**返回但不删**，暂存交给 SAVE_TTL 那把扫帚（30 分钟）与下一次新搬时的 saveSweep 清；
//   ② HEAD 只回头（有的下载器拿它探大小与文件名）；
//   ③ 带 Range 的按 Request 切一段回 206（单段；越界回 416），并照旧带上 Content-Disposition
//      ＝文件名不会因为走了 Range 就变成 token；
//   ④ 回一句 SAVE_FETCHED 给页面：页面据此知道「这台壳的下载器真把地址取走了」，反过来就知道
//      「它没取」——那件事不再靠猜机型。
function saveFetchedNote(event, token) {
  const msg = { type: 'SAVE_FETCHED', token: token };
  // 只走 matchAll：#4664 之前在 clientId 那一路也发一遍＝同一条消息发两次（页面那边只是多一次无害回调，
  // 但排障时读数会翻倍）。includeUncontrolled 已经包含发请求的那一页（页面刚 reload 过也收得到）。
  try {
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(cs => { (cs || []).forEach(c => { try { c.postMessage(msg); } catch (e) {} }); })
      .catch(() => {});
  } catch (e) {}
}
async function saveServe(event) {
  const url = new URL(event.request.url);
  const key = url.origin + url.pathname;   // 去查询串（页在地址上带了 ?t= 时间戳与文件名）
  let res = null;
  try {
    const cache = await caches.open(SAVE_CACHE);
    res = await cache.match(key);
  } catch (e) { res = null; }
  if (!res) return new Response('gone', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const token = url.pathname.split(SAVE_MARK).pop() || '';
  saveFetchedNote(event, token);
  const head = new Headers(res.headers);
  const total = Number(head.get('Content-Length') || 0);
  head.set('Accept-Ranges', 'bytes');
  head.set('Cache-Control', 'no-store');
  if (event.request.method === 'HEAD') {
    return new Response(null, { status: 200, headers: head });
  }
  const range = event.request.headers.get('Range') || '';
  const m = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (m && (m[1] || m[2])) {
    let blob = null;
    try { blob = await res.blob(); } catch (e) { blob = null; }
    const size = blob ? blob.size : total;
    let start = m[1] ? parseInt(m[1], 10) : 0;
    let end = m[2] ? parseInt(m[2], 10) : size - 1;
    if (!m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }   // bytes=-N＝最后 N 字节
    if (!isFinite(start) || !isFinite(end) || start < 0 || start >= size || end < start) {
      return new Response('range', { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    }
    if (end > size - 1) end = size - 1;
    const part = blob ? blob.slice(start, end + 1) : null;
    head.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
    head.set('Content-Length', String(end - start + 1));
    return new Response(part, { status: 206, headers: head });
  }
  return new Response(res.body, { status: 200, headers: head });
}

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-maskable.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
];

// 站点＝「一份薄入口 ＋ 两件合并件（dist/app.<ver>.css∶js）＋ 素材」：页面运行期不再请求任何
//   css/∶js/ 小文件（#474 二批把 84 发收成 2 发），所以这里也不按清单去预缓存上百件。
//   （2026-10-11 那次改成「薄入口＋运行时按 assemble.json 注片段」时这里跟着读清单；那套在双击
//    file:// 下整站起不来，10-12 收回，见 tools/_probe_file_url.js。）
//   assemble.json 仍是**源码**的唯一顺序表，由 tools/assemble.py 消费，不再进缓存。
// #431（薄入口化）：交付件清单由组装器写成 asset-manifest.json（{ver,files}），UPD_PREFETCH 预取落盘
// 按它念。
// ⚠ #474：安装期**不再预拉 asset-manifest 点名的代码件**。旧写法在 install 里把那一坨全走一遍
//   `cache:'reload'`＝与页面自己那些请求抢同一条弱网带宽（而且 reload 绕浏览器 HTTP 缓存＝同一件拉两遍），
//   正是「首访最难的时候最难」的形状。现在代码件由页面自己那一趟顺手入账（见 codeCacheFirst）：
//   页面要哪件、拉到了就存哪件，一次也不多发。根文件那十件仍旧预缓存（它们小∶且离线首屏靠它们），
//   #545 起再加一条「已经在的不再重下」。
async function precacheAll() {
  const cache = await caches.open(STATIC_CACHE);
  // 入口那两键（'./' 与 './index.html'）是**导航页**，必须每次装 SW 都重下（＝总留着最新那一页）；
  // 其余八件（manifest∶icon）内容几乎不变，有的就不重下。
  // 反过来做＝缓存里那份 index.html 停在装它的那一天，导航兜底拿它出来＝拿出一页早已过期的旧入口。
  const put = async (u, force) => {
    const abs = new URL(u, self.registration.scope).href;
    if (!force) { try { if (await cache.match(abs)) return; } catch (e) {} }
    try { await cache.add(new Request(abs, { cache: 'reload' })); } catch (e) {}
  };
  await Promise.all(STATIC_ASSETS.map((u) => put(u, /(^\.\/$|index\.html$)/.test(u))));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheAll());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await migrateIntoNewBooks();
    // jy: 新版 activate 时清空导航账本，避免旧 index 一直被送回
    try {
      const nav = await caches.open(NAV_CACHE);
      const nks = await nav.keys();
      await Promise.all(nks.map((k) => nav.delete(k)));
    } catch (e) {}
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => /^ordinal-v\d+-/.test(k)).map((k) => caches.delete(k)));
    await sweepCode();
    await saveSweep();   // BUGS #3072：上次会话没被取走的备份暂存清掉
  })());
  self.clients.claim();
});

// #545：换账本那一瞬间把旧本里的外置代码件与导航页搬过来，别让这次升级自己变成一次「缓存清零＝全量重下」。
// 只搬 dist/app.<ver>.css∶js 那一形状与导航页，旧本里别的杂件一律不搬（它们是上一代的账）。
// 键统一取「去查询串」的规范键＝与新账本的读写口径一致，否则搬过去也命中不了。
async function migrateIntoNewBooks() {
  let olds = [];
  try { olds = (await caches.keys()).filter((k) => /^ordinal-v\d+-/.test(k)); } catch (e) { return; }
  if (!olds.length) return;
  const code = await caches.open(CODE_CACHE);
  const nav = await caches.open(NAV_CACHE);
  for (const k of olds) {
    let c = null, reqs = [];
    try { c = await caches.open(k); reqs = await c.keys(); } catch (e) { continue; }
    for (const rq of reqs) {
      let p = '';
      try { p = new URL(rq.url).pathname; } catch (e) { continue; }
      const isCode = /\/(?:app|lazy)\.v[^/]+\.(css|js)$/.test(p);
      const isNav = /(^\/index\.html$|^\/$)/.test(p);
      if (!isCode && !isNav) continue;
      const key = rq.url.split('?')[0];
      try {
        const res = await c.match(rq);
        if (!res) continue;
        if (isCode) await code.put(key, res);
        else await nav.put(key, res);
      } catch (e) {}
    }
  }
}

// 代码件按 URL 清理而不是按代：只留最近两代的合并件（一代＝一对 css∶js），更早的删掉。
// 内容寻址的文件永不变，留着只为「上一代那一页还能成套」——超过两代的那一页早被新页替掉了。
async function sweepCode() {
  try {
    const code = await caches.open(CODE_CACHE);
    const reqs = await code.keys();
    const gens = {};
    for (const rq of reqs) {
      const m = /(?:app|lazy)\.(v[0-9.]+)\.(?:[a-z0-9-]+\.)?(css|js)$/.exec(rq.url);
      if (!m) continue;
      (gens[m[1]] = gens[m[1]] || []).push(rq);
    }
    const names = Object.keys(gens).sort(verDesc);
    for (const n of names.slice(2)) for (const rq of gens[n]) { try { await code.delete(rq); } catch (e) {} }
  } catch (e) {}
}
function verDesc(a, b) { return verNum(b) - verNum(a); }
function verNum(v) { const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(v || '')); return m ? (+m[1]) * 10000 + (+m[2]) * 100 + (+m[3]) : 0; }

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  // 非 GET 一律放行（2026-10-27 BUGS #2126）：下面「页面导航」那条判据里有一句 url.pathname.endsWith('/')，
  // 它**不分方法**——一条发往 "/" 的 POST 会被当成导航、回一份缓存的 index.html，屏上还是 200，
  // 服务器一个字也没收到＝「假成功」（比报错更难查）。这条不是某一功能专属：缓存里没有写请求，
  // 换新无从谈起，SW 本来就不该碰 POST/PUT/DELETE。
  // ⚠ 当年是反馈表那条 POST 把它逼出来的（FEATURES #2127）；2026-10-27 反馈改成纯说明页、站内不再
  //   发任何请求，这一行**照旧留着**——它守的是「SW 不吞写请求」这件事本身，不是那张表。
  // 2026-11-14（BUGS #4664）：唯一的例外是 **HEAD 打到备份暂存那条地址**——下载器常用它先探大小与
  // 文件名，而它落在这一句之前就被放走了＝第二条（真正的 GET）才可能命中，探针那一条永远 404。
  // 只放这一条窄路（同一 origin ＋ SAVE_MARK），其余方法照旧一个不放。
  if (event.request.method !== 'GET') {
    if (event.request.method === 'HEAD' && url.pathname.indexOf(SAVE_MARK) >= 0) event.respondWith(saveServe(event));
    return;
  }

  // BUGS #3072 备份落盘通道：先于「页面导航」那条判据——<a download> 那一发请求的 mode 就是
  // 'navigate'，落进 navWithBundle 会被当成导航页、整条通道作废。只认自己名下的地址，其余照旧。
  if (url.pathname.indexOf(SAVE_MARK) >= 0) {
    event.respondWith(saveServe(event));
    return;
  }

  // 页面导航：#545 起走「成套判定」——拿到最新那一页还不够，还得它引的那两件也在缓存里才肯交给屏上。
  // 单独把新页放出去＝把「有顶栏没内容」的空壳送上门（那一屏的来由见 html/head.html 里 #545 那段）。
  if (event.request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/')) {
    event.respondWith(navWithBundle(event));
    return;
  }

  // BUGS #415：version.json 完全放行、不拦截不缓存（mochi #157 同族移植）——
  // SW 对它的「网络优先」在弱网超时会回退缓存里的旧 version.json ⇒ 页面读到旧值以为已是
  // 最新＝「有新版却永远不提示、一直停在旧版」。放行后页面 fetch(cache:'reload') 直接走
  // 浏览器原生网络：要么真线上值、要么真失败，绝不拿旧缓存冒充。
  if (url.pathname.endsWith('/version.json')) return;

  // API / data requests: network-first
  if (url.pathname.endsWith('.json') || url.pathname.includes('/api/')) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  // #545：代码件（入口引的两件合并件∶开发版逐件引的 css∶js）**cache-first 且不后台重下**。
  // 这一族是内容寻址的（文件名带版号＝内容一变 URL 就变），落盘的那一件逐字不会变，所以：
  //   ① 命中就返回，绝不为了「确认它没变」再去网络上下一遍（旧 SWR 那一发 cache:'reload' ＝每次打开
  //      都把那 2MB 真下一遍，是「每次打开都慢」与「换版后首访必卡」共同的放大器）；
  //   ② 拿不到就是真没有，如实给 503——页面那一屏按它显示「载入没完成」并给出重载入口，
  //      而不是拿个空壳糊过去。
  if (/\.(css|js|html)$/.test(url.pathname)) {
    event.respondWith(codeCacheFirst(event.request));
    return;
  }

  // Static assets: cache-first
  event.respondWith(cacheFirst(event.request));
});

const NAV_TIMEOUT = 4500;    // 导航网络那一发的硬超时：github.io 挂起时是白屏到天亮，等 4.5 秒没到就走缓存
const SYNC_MIN = 50000;      // 代码件完整性下限：入口 249KB∶css 636KB∶js 2.2MB，低于 50KB 必是截断或错误页

// 规范键（去查询串）：导航∶代码件∶UPD_PREFETCH 三处读写同一本账，必须同一键才能互相命中
function canon(u) { const x = new URL(u); x.search = ''; return x.href; }
function navSibling(key) { return key.endsWith('/index.html') ? key.replace(/index\.html$/, '') : key + 'index.html'; }

// 这一页引了哪几件外置代码件（薄入口＝那两件 dist/app.<ver>.css∶js）
function distRefs(html) {
  const out = [];
  const re = /["']([^"']*app\.v[0-9.]+\.(?:css|js))["']/g;
  let m;
  while ((m = re.exec(html))) { if (out.indexOf(m[1]) < 0) out.push(m[1]); }
  return out;
}
async function codeHas(refs) {
  if (!refs.length) return false;
  const code = await caches.open(CODE_CACHE);
  for (const r of refs) {
    try { if (!(await code.match(new URL(r, self.registration.scope).href))) return false; } catch (e) { return false; }
  }
  return true;
}
async function fetchTimeout(request, ms) {
  const ac = (typeof AbortController === 'function') ? new AbortController() : null;
  let t = 0;
  if (ac) t = setTimeout(() => { try { ac.abort(); } catch (e) {} }, ms);
  // 2026-10-28 流量账：这一发正是「每次打开都重下整页入口」，压缩后 85KB×每一次导航。
  //   Netlify 上入口是 public,max-age=0,must-revalidate＝no-cache 仍是每次都问服务器，没变就回 304
  //   （0 字节），变了照旧拿新页，比 reload 省掉整页。github.io 上边缘缓存约 10 分钟，304 可能把
  //   上一版原样吐回来（#614 那一坑），所以那一族仍旧 reload、不碰。
  const mode = /\.github\.io$/i.test(location.hostname) ? 'reload' : 'no-cache';
  try {
    const r = await fetch(request, ac ? { cache: mode, signal: ac.signal } : { cache: mode });
    if (t) clearTimeout(t);
    return r;
  } catch (e) {
    if (t) clearTimeout(t);
    throw e;
  }
}

// ===== #545 导航：页面与它引的代码件必须**成套**才交给屏上 =====
// 三选一，按这个顺序：
//   ① 新页引的两件都在缓存里 ⇒ 上新页（最新的一页，且立刻能用）。
//   ② 新页的件还没落盘，而缓存里有一份**件齐全**的旧页 ⇒ 上旧页（用户看到的永远是一个能用的一页），
//      新页与它引的两件交给后台慢慢补齐；下次打开自然是新版的完整页。
//   ③ 缓存里连成套的旧页都没有（＝真·首访）⇒ 只能上新页：那一趟等网络的时间由开屏那根进度条扛着
//      （html/head.html 的 #545 那一屏），不再是「一句动静都没有的空白」。
// 网络那一发超时＝直接落到 ②／③；网络失败也是。旧写法 network-first 是「无限等网络、失败才回退」，
// 而挂起的连接永远等不到「失败」＝用户报的「每次都要刷新好几次」有一半是这一发造成的。
async function navWithBundle(event) {
  const request = event.request;
  const key = canon(request.url);
  const nav = await caches.open(NAV_CACHE);
  let fresh = null, text = '';
  try {
    fresh = await fetchTimeout(request, NAV_TIMEOUT);
    if (fresh && fresh.ok) text = await fresh.clone().text();
  } catch (e) { fresh = null; }
  const cached = (await nav.match(key)) || (await nav.match(navSibling(key))) || (await caches.match(key));
  const ctext = cached ? await cached.clone().text() : '';

  // #614 版本守卫：github.io 的边缘缓存（约 10 分钟）可能把**上一版**的 index.html 原样吐回来。
  // 它引的旧 dist 件正好还在代码账本里（sweepCode 留两代）⇒ 下面的 codeHas 会判成「成套」，
  // 旧页于是被当成最新落账、连后台补下载都不触发＝升级过的机器原地退回旧版。
  // 判据只认 refs 里的版号：取到的那一页比账本里那一页**更旧**就不认它，直接给账本里那一份。
  const fv = htmlVer(text), cv = htmlVer(ctext);
  if (cached && fv && cv && fv < cv && (await codeHas(distRefs(ctext)))) return cached;

  if (fresh && fresh.ok && text) {
    const refs = distRefs(text);
    if (refs.length) {
      if (await codeHas(refs)) {
        await navVerSave(nav, key, fresh.clone(), text);
        return fresh;
      }
      if (cached) {
        const crefs = distRefs(ctext);
        if (crefs.length && (await codeHas(crefs))) {
          // 旧页成套 ⇒ 给旧页；新页那一套交给后台补（补齐了才会真正落进导航账本，见 syncNew）
          event.waitUntil(syncNew(key, fresh.clone(), refs, text));
          return cached;
        }
      }
      await navVerSave(nav, key, fresh.clone(), text);
      event.waitUntil(syncNew(key, fresh.clone(), refs, text));
      return fresh;
    }
    await navVerSave(nav, key, fresh.clone(), text);
    return fresh;
  }
  if (cached) return cached;
  return new Response('Offline', { status: 503 });
}

// #4818 四批：落账**等它真写完**。旧写法 nav.put(...) 发出去就不管（同步 return）——
// UPD_PREFETCH 随后就回 DONE、页面立刻 reload，导航那一发可能跑在 put 前面读到旧页。
// 返回 Promise 由 navVerSave await；其它调用方都经 navVerSave，不受影响。
function saveNav(nav, key, res) {
  try {
    return Promise.all([nav.put(key, res.clone()), nav.put(navSibling(key), res.clone())]).catch(() => {});
  } catch (e) { return Promise.resolve(); }
}

// 一页引的 dist 合并件版号（#614）：0＝这一页不是薄入口（没有可比的版号，比不了就一律放行）
function htmlVer(html) {
  const refs = distRefs(html || '');
  let best = 0;
  for (let i = 0; i < refs.length; i++) {
    const m = /app\.(v[0-9.]+)\.(?:css|js)/.exec(refs[i]);
    if (m) best = Math.max(best, verNum(m[1]));
  }
  return best;
}

// 导航账本的唯一写手（#614）：只许「同版或更新」的那一页落账，旧页盖新页一律拒。
// 三处写手（navWithBundle ∶ syncNew ∶ UPD_PREFETCH）必须同一把尺——否则守护住门口、后门照进。
async function navVerSave(nav, key, res, text) {
  try {
    const old = (await nav.match(key)) || (await nav.match(navSibling(key)));
    if (old) {
      const ov = htmlVer(await old.clone().text());
      const nv = htmlVer(text);
      if (nv && ov && nv < ov) return false;
    }
  } catch (e) {}
  await saveNav(nav, key, res);
  return true;
}

// 后台把新页引的那两件拉下来落进代码账本；**两件都齐了**才把新页本身写进导航账本。
// 只齐一半就写新页＝下次导航又变成「新页＋缺件」，用户又得再等一趟；不齐则导航账本里仍是旧页，
// 下次打开还是那一份完整能用的，直到哪一趟补满为止（补满即换，不需要用户再做任何事）。
// #614：同一套 refs 只准有一发在飞（旧写法每次导航都新起一发，弱网上两三个 3MB 抢同一条带宽＝谁也补不齐，
// iOS 冻一次 SW 就永远回到起点）；两件并发下，串行那一版把补包时间翻了一倍。
let _syncSig = '', _syncJob = null;
async function syncNew(key, freshRes, refs, text) {
  const sig = refs.join('|');
  if (_syncJob && _syncSig === sig) { try { await _syncJob; } catch (e) {} return; }
  _syncSig = sig;
  _syncJob = (async () => {
    const code = await caches.open(CODE_CACHE);
    const got = await Promise.all(refs.map((r) => {
      const abs = new URL(r, self.registration.scope).href;
      return fetch(abs).then((res) => {
        if (!res || !res.ok) return false;
        return res.clone().text().then((t) => {
          if (t.length < SYNC_MIN) return false;   // 截断的不许落盘（mochi #134 同族）
          if (!coreJsComplete(abs, t)) return false;   // #4806：核心主件没跑到底＝没下全，别落盘、也别当「成套」
          try { code.put(canon(abs), res); } catch (e) {}
          return true;
        });
      }).catch(() => false);
    }));
    if (got.length && got.every(Boolean)) {
      const nav = await caches.open(NAV_CACHE);
      await navVerSave(nav, key, freshRes, text || '');
    }
  })();
  try { await _syncJob; } catch (e) {}
  _syncJob = null;
}

// BUGS #4806：核心合并件（dist/app.v<ver>.js）的完整性只认组装器追加在全文末尾的 __BOOT_OK__。
// 这一族是**首屏的命根子**：截断／中途抛错的主件照样 responseEnd、照样过 50KB 那条长度闸，
// 一旦被 codeCacheFirst／syncNew／UPD_PREFETCH 任何一处落进缓存，用户从此「每次打开都卡在开屏」，
// 换 WiFi／流量／梯子都不会好（缓存里的那一份永远是残缺的）。三处落盘前都要过这一问。
// ⚠ 版本门槛：标记是 v33.5.3 起才有的。这台设备的 SW 换成新版时，导航账本里完全可能还躺着一份
//   能用的旧版入口（它引的 app.v33.4.x.js 合法但不带标记）——不设门槛会把合法旧件判成残缺、
//   连旧版那一页一起打死。所以只问「版本 ≥ 首版带标记的那一版」的核心件。
var BOOT_OK_FROM = [33, 5, 3];
function needsBootMark(u) {
  try {
    var m = /\/dist\/app\.v(\d+)\.(\d+)\.(\d+)\.js$/.exec(new URL(u, self.registration.scope).pathname);
    if (!m) return false;
    var v = [+m[1], +m[2], +m[3]];
    for (var i = 0; i < 3; i++) {
      if (v[i] > BOOT_OK_FROM[i]) return true;
      if (v[i] < BOOT_OK_FROM[i]) return false;
    }
    return true;
  } catch (e) { return false; }
}
function coreJsComplete(u, text) {
  return !needsBootMark(u) || String(text || '').indexOf('__BOOT_OK__') >= 0;
}

async function codeCacheFirst(request) {
  const key = canon(request.url);
  const code = await caches.open(CODE_CACHE);
  try {
    const cached = await code.match(key);
    if (cached) {
      // #4806 读侧自愈：旧 SW 可能已经把一份残缺主件落了盘。这一份命中就删掉、改走网络，
      // 否则它会被原样喂给页面——用户那一屏连「载入没完成」都等不到。
      // 只查带标记的那一版起（needsBootMark）：迁移窗口里合法的旧版主件照常放行。
      if (needsBootMark(key)) {
        const ct = await cached.clone().text();
        if (!coreJsComplete(key, ct)) { try { await code.delete(key); } catch (e) {} }
        else return cached;
      } else return cached;
    }
  } catch (e) {}
  try {
    const res = await fetch(request);
    if (res && res.ok) {
      const t = await res.clone().text();
      const minLen = /\/lazy\.v[^/]+\./.test(key) ? 8000 : SYNC_MIN;   // 分片本来就小：50KB 那条下限会把它们全判成截断
      const complete = t.length >= minLen && coreJsComplete(key, t);
      if (complete) { try { code.put(key, res.clone()); } catch (e) {} }
      else if (!coreJsComplete(key, t)) return new Response('Incomplete', { status: 503 });   // #4806：残缺主件如实报失败，不喂给页面
      return res;
    }
  } catch (e) {}
  return new Response('Offline', { status: 503 });
}

// 2026-10-28 流量账：后台那一发从 cache:'reload' 改成 cache:'no-cache' ＋ 一小时节流。
//   reload 是**无条件**重下：每一张牌面（32～47KB）每打开一次就整张再下一次，命中缓存也照走；
//   实测线上 402MB/小时里绝大部分是这一发（254 张牌面 × 每次打开）。no-cache 仍然强制向服务器
//   确认一次（内容真变了照样拿到新版，不会把旧图写回，FIX #038 的初衷不变），但内容没变时服务器
//   回 304、0 字节；一小时内重复命中连这一发也不发。SW 实例被回收后 _revAt 归零＝下次重新确认一次，
//   无害（正是想要的：实例活着就别重复问）。
const REV_TTL = 60 * 60 * 1000;
// 图片按**天**复检（BUGS #3098 二批）：牌面图预热进缓存之后，图鉴一开就是 158 张 cache-first 命中，
// 每张命中都触发一发 revLater＝每小时 158 发条件请求，弱网下纯白付往返（图这一族内容极少变，一天确认一次足够）。
const REV_TTL_IMG = 24 * 60 * 60 * 1000;
const _revAt = new Map();

function revLater(request) {
  const k = request.url;
  let img = false;
  try { img = /\.(webp|png|jpe?g|gif|svg)$/i.test(new URL(k).pathname); } catch (e) {}
  if (Date.now() - (_revAt.get(k) || 0) < (img ? REV_TTL_IMG : REV_TTL)) return;
  _revAt.set(k, Date.now());
  fetch(request, { cache: 'no-cache' }).then((response) => {
    if (response.ok) {
      caches.open(STATIC_CACHE).then((cache) => cache.put(request, response));
    }
  }).catch(() => {});
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) {
    revLater(request);
    return cached;
  }
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response('Offline', { status: 503 });
  }
}

async function networkFirst(request) {
  try {
    const response = await fetch(request, { cache: 'reload' });
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response('Offline', { status: 503 });
  }
}

// ===== BUGS #415：点「刷新进入新版」的预取落盘通道（mochi PRECACHE_NOW #157/#273/#629/#1047 同族移植）=====
// 弱网下裸 reload 的导航请求会超时回退旧缓存 index.html＝「刷了还在旧版」。页面点刷新先发
// UPD_PREFETCH，这里长超时把新版整包拉下来、校验完整后写进当前账本，回执 UPD_PREFETCH_DONE，
// 页面收到再 reload——导航即使超时，navWithBundle 的缓存兜底命中的就是刚落盘的新页。
// #431 起整包＝薄入口 index ＋ asset-manifest.json 清单里的全部外置件（css/js），波次推进。
// #545：落到**与导航同一本账**（ordinal-nav∶ordinal-code），否则页面自己那一趟（html/head.html
// 的 _bfRefetch）落的和导航读的不是同一本，预取了也命中不了。
// 幂等：页面 12s 重发唤醒被 iOS 冻结的 SW 实例（#1047），重复收到只是重复回执，无害。
self.addEventListener('message', (e) => {
  const data = e.data || {};
  if (data.type !== 'UPD_PREFETCH') return;
  const base = new URL('./', self.registration.scope).href;
  // #4818（2026-12-06，用户「有的人虽然开屏是新版本，但是里面使用还没更新完整，使用还是旧版本」）：
  // 旧写法无论成没成，拉完一律回一句不带内容的 UPD_PREFETCH_DONE——页面收到就重开。
  // 弱网下只要有一件没落地，navWithBundle 的成套判定会兜回**旧页**＝屏上就是「刚说更新好了，进去还是旧的」。
  // 现在回执带上真账：PROG＝{done,total,okN,failed,bytes,totalBytes}（逐件、150ms 合并），
  // DONE＝{ok,okN,done,total,failed,bytes,totalBytes,failedNames}；ok:false 表示**核心件没齐**，
  // 页面据此不重开、如实说「没下完」并把卡住的件名留给诊断。四批另加：字节进度 + 已入账的件不再重下。
  const post = (msg) => { try { if (e.source && e.source.postMessage) e.source.postMessage(msg); } catch (x) {} };
  (async () => {
    const nav = await caches.open(NAV_CACHE);
    const code = await caches.open(CODE_CACHE);
    const navTargets = [base + '?ts=' + Date.now(), base + 'index.html?ts=' + Date.now()];
    // #614：导航那两发带查询串＝绕开 github.io 那 10 分钟边缘缓存（canon 去查询串，账本键不变），
    // 否则「预取到的仍是边缘吐回来的上一版」会把这一条救命的通道也一起废掉。
    let man = null;
    try {
      man = await fetch('./asset-manifest.json', { cache: 'reload' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    } catch (x) { man = null; }
    const coreList = (man && Array.isArray(man.files)) ? man.files.slice() : [];
    const lazyList = (man && Array.isArray(man.lazy)) ? man.lazy.slice() : [];
    const coreTargets = coreList.map((f) => base + f);
    const lazyTargets = lazyList.map((f) => base + f);
    const targets = navTargets.concat(coreTargets, lazyTargets);
    // #4818 四批：真字节账。sizes 由组装器写进 asset-manifest.json（相对路径 → 字节数）；
    // 老清单没有这张表＝totalBytes 0，页面退回「N/M 件」的老说法，不装懂。
    const sizes = (man && man.sizes && typeof man.sizes === 'object') ? man.sizes : {};
    const relOf = (u) => {
      try {
        const p = new URL(u, self.registration.scope).pathname.replace(/^\/+/, '');
        return p || 'index.html';
      } catch (x) { return ''; }
    };
    const sizeOf = (u) => { const n = Number(sizes[relOf(u)]); return isFinite(n) && n > 0 ? n : 0; };
    const totalBytes = targets.reduce((a, u) => a + sizeOf(u), 0);
    let done = 0, okN = 0, failN = 0, bytes = 0, lastPost = 0;
    const okMap = {};
    const failNames = [];
    // 每件完成都回一次会打满桥（大件并发到齐时一秒几十条），150ms 合并一档；最后一发强制。
    const tick = (force) => {
      const now = Date.now();
      if (!force && now - lastPost < 150) return;
      lastPost = now;
      post({ type: 'UPD_PREFETCH_PROG', done, total: targets.length, okN, failed: failN, bytes, totalBytes });
    };
    const isNavUrl = (u) => /\.html(\?|$)/.test(u) || /\/$/.test(new URL(u, self.registration.scope).pathname);
    const grab = (u, isNav) => fetch(u, { cache: 'reload' }).then((res) => {
      if (!res || !res.ok) return { ok: false, len: 0 };
      // 真字节：优先读 Content-Length（部署侧都给），没有才退回文本长度（JS 字符串对中文是码元数，会略少）。
      let _cl = 0;
      try { _cl = Number(res.headers.get('Content-Length')) || 0; } catch (x) { _cl = 0; }
      // 完整性校验（mochi #134 同理）：把截断的新版固化进缓存＝用户永远卡残缺版。
      // #431 体积闸从 500KB 降到 50KB：入口从 2.7MB 单文件瘦成 ~0.25MB，旧阈值会把合法新入口误判成截断。
      return res.clone().text().then(async (t) => {
        // #4818 三批：分片本来就小（最小的 lstats 只有 ~10KB）——50KB 那条闸会把六七片合法分片
        // 全判成截断＝每次更新都报 failed、那几页永远不预取。与 codeCacheFirst 同一把尺：分片 8KB 起算。
        const minLen = /\/lazy\.v[^/]+\./.test(new URL(u, self.registration.scope).pathname) ? 8000 : SYNC_MIN;
        if (t.length < minLen) return { ok: false, len: 0 };
        if (!coreJsComplete(u, t)) return { ok: false, len: 0 };   // #4806：核心主件没收尾＝残缺，不许落盘（三处同一把尺）
        if (isNav && !/<\/html>\s*$/i.test(t.trim())) return { ok: false, len: 0 };
        if (isNav) { await navVerSave(nav, canon(u), res, t); return { ok: true, len: _cl || t.length }; }   // #614 与导航同一写手
        try { code.put(canon(u), res); } catch (x) {}
        return { ok: true, len: _cl || t.length };
      });
    }).catch(() => ({ ok: false, len: 0 }));
    // #4818 四批：**已经在账本里的件不再重下**（文件名带版号＝内容寻址，同一 URL 的内容永不变化）。
    // 弱网下点「再试一次」从「整包 5MB 重来」变成「只补缺的那几件」；正常更新也省掉重复件。
    // 导航那两发仍强制走网络（要看线上最新那一页）；核心合并件跳过前先验长度/收尾标记，防旧 SW 留下的残件。
    const runOne = async (u) => {
      const isNav = isNavUrl(u);
      if (!isNav) {
        try {
          const hit = await code.match(canon(u));
          if (hit) {
            const isCore = /\/dist\/app\.v[^/]+\.(?:css|js)$/.test(new URL(u, self.registration.scope).pathname);
            let good = true;
            if (isCore) {
              const ct = await hit.clone().text();
              good = ct.length >= SYNC_MIN && coreJsComplete(u, ct);
            }
            if (good) { done++; okN++; okMap[u] = true; bytes += sizeOf(u); tick(); return true; }
          }
        } catch (x) {}
      }
      const r = await grab(u, isNav);
      done++;
      if (r.ok) { okN++; okMap[u] = true; bytes += (r.len || sizeOf(u)); }
      else { failN++; if (failNames.length < 5) failNames.push(relOf(u) || u); }
      tick();
      return r.ok;
    };
    for (let i = 0; i < targets.length; i += 12) {
      await Promise.allSettled(targets.slice(i, i + 12).map(runOne));
    }
    tick(true);
    // 能不能重开只看核心那一套：入口（可任意一发）＋ 清单里的合并 css/js 全部真落地。
    const navOk = navTargets.some((u) => okMap[u]);
    const coreOk = coreTargets.length ? coreTargets.every((u) => okMap[u]) : true;
    return { ok: navOk && coreOk, okN, done, total: targets.length, failed: failN, bytes, totalBytes, failedNames: failNames };
  })().then((r) => post({ type: 'UPD_PREFETCH_DONE', ok: !!r.ok, okN: r.okN, done: r.done, total: r.total, failed: r.failed, bytes: r.bytes, totalBytes: r.totalBytes, failedNames: r.failedNames || [] }))
    .catch(() => post({ type: 'UPD_PREFETCH_DONE', ok: false, okN: 0, done: 0, total: 0, failed: 0, bytes: 0, totalBytes: 0, failedNames: [] }));
});

// 首屏 JS 分片（dist/lazy.v<ver>.<组>.js）：页面 load 之后才由 js/sw-register.js 发一发 LAZY_PREFETCH，
// 把这一版那几片补进代码账本——离线第一次进那些页也打得开。刻意不放进 install：安装期正是首屏最难的时候，
// 那时去拉分片就是与入口自己抢同一条弱网带宽（#474 二批那条铁律同一课）。
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type !== 'LAZY_PREFETCH') return;
  const base = new URL('./', self.registration.scope).href;
  const run = async () => {
    let am = null;
    try { am = await fetch('./asset-manifest.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)); } catch (x) { return; }
    const list = (am && Array.isArray(am.lazy)) ? am.lazy : [];
    if (!list.length) return;
    const code = await caches.open(CODE_CACHE);
    for (const f of list) {
      if (!/\.js$/.test(f)) continue;
      let key = '';
      try { key = canon(base + f); } catch (x) { continue; }
      try { if (await code.match(key)) continue; } catch (x) {}
      try { await code.add(new Request(key, { cache: 'reload' })); } catch (x) {}
    }
  };
  try { e.waitUntil(run()); } catch (x) { run(); }
});

// ===== BUGS #3072：页面把一份文件交进来，放进 SAVE_CACHE 那本账，回执里给一条可点击的普通地址 =====
// 字节住 Cache API（磁盘），不复制、不转 base64、不过 JavaBridge；地址只活一次——下载那一下取走即删。
// 页面侧的取数口在 js/utils.js 的 _swSaveStage（offerSaveBlob 弹卡那一刻就先搬，用户按键时多半已备好）。
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type !== 'SAVE_BLOB' || !d.blob || !d.token) return;
  const base = new URL('./', self.registration.scope).href;
  const url = base.replace(/\/$/, '') + SAVE_MARK.slice(0, -1) + '/' + d.token + '?t=' + Date.now();
  // 2026-11-14（BUGS #4664）：回执必须走**页面递进来的那只 MessagePort**（`e.ports[0]`）。
  // 旧写法只走 `e.source.postMessage`——实测在 Chromium 里这条路回不到页面那只端口上：
  // 页面等 15 秒拿不到地址 → 判「搬不上」→ 落回 blob: → Via 那一抱把壳崩掉（用户那句「点备份就闪退」）。
  // 于是这条通道从 #3072 落地起就没真正通过一次（当年标着「真机:待验证」）。
  // 现在先走 ports[0]，没有端口才退回 source（两路都留着＝老浏览器与将来的调用形状都不落空）。
  const reply = (ok) => {
    const msg = { type: 'SAVE_READY', token: d.token, url: ok ? url : '' };
    let sent = false;
    try { const p = e.ports && e.ports[0]; if (p) { p.postMessage(msg); sent = true; } } catch (x) {}
    if (!sent) { try { if (e.source && e.source.postMessage) e.source.postMessage(msg); } catch (x) {} }
  };
  e.waitUntil((async () => {
    const cache = await caches.open(SAVE_CACHE);
    await cache.put(url.split('?')[0], new Response(d.blob, {
      headers: {
        'Content-Type': d.mime || 'application/octet-stream',
        'Content-Disposition': saveDisposition(d.name),
        'Cache-Control': 'no-store',
        // 2026-11-14：下载器要拿这两个头才肯老实写盘（探大小 ∶ 要不要分段）。缺了 Content-Length
        // 时安卓那几家下载器会先把整份拉进内存再问「存哪儿」＝大文件又回到崩的那条老路。
        'Content-Length': String((d.blob && d.blob.size) || 0),
        'Accept-Ranges': 'bytes'
      }
    }));
    saveSweep(url.split('?')[0]);   // 顺手清掉别人家没取走的（不 await，别拖慢回执）
    reply(true);
  })().catch(() => reply(false)));
});

// 后台弹窗点击（mochi 移植）：聚焦已有窗口 / 开新窗口，并 postMessage 通知页面端跳转。
// 页面可能已被系统回收（postMessage 落空），点击侧同时把 tag 写进 IDB，页面开机后自取一次（只认 3 分钟内的）。
function bgIdbSet(key, val) {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open('ordinal-keep-db', 1);
      req.onupgradeneeded = () => { try { req.result.createObjectStore('files'); } catch (e) {} };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction('files', 'readwrite').objectStore('files').put(val, key);
          tx.onsuccess = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (e) { resolve(false); }
      };
      req.onerror = () => resolve(false);
    } catch (e) { resolve(false); }
  });
}

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const tag = (e.notification && e.notification.tag) || '';
  e.waitUntil((async () => {
    if (tag) { try { await bgIdbSet('__notify-click', JSON.stringify({ tag: tag, ts: Date.now() })); } catch (x0) {} }
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cs && cs.length) {
      const c = cs[0];
      try { await c.focus(); } catch (x) {}
      try { c.postMessage({ type: 'MOCHI_NOTIFY_CLICK', tag: tag }); } catch (x) {}
      return;
    }
    try {
      const w = await self.clients.openWindow('./');
      if (w && w.postMessage) {
        for (let i = 0; i < 3; i++) {
          await new Promise((r) => setTimeout(r, 800));
          try { w.postMessage({ type: 'MOCHI_NOTIFY_CLICK', tag: tag }); } catch (x) { break; }
        }
      }
    } catch (x) {}
  })());
});
