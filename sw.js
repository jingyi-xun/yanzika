// jy-build v35.3.0b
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
// 代码件的「已验完整」小标记（2026-12-15，开屏卡死·主屏幕 PWA）：只存一枚 tiny '1'，键＝canon(代码件 URL)；
// 命中缓存时只认这枚标记（不读 2.5MB 正文去查收尾标记＝不把整份文件拉进 SW 内存）。
const CODE_META = 'ordinal-code-meta';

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
  const scope = self.registration.scope;
  // 2026-12-17（BUGS #4917）：旧写法两次无条件 cache.add(index)（`./` 与 `./index.html` 同一页拉两遍）
  // 且 fetch 无超时——换版时新 SW 的 install 会被慢网拖住、迟迟不 activate，旧 SW 继续接 UPD_PREFETCH 走
  // 29 件旧流程。现在同一发取回后写两键；每发 15s 上限（连读 body 一起算），失败保留旧缓存/交给导航。
  const navUrl = new URL('./index.html', scope).href;
  const navKeys = [new URL('./', scope).href, navUrl];
  const putNav = (async () => {
    // #4979 续：镜像先取入口（用线上 version.json 现算目标版号，校验镜像入口引的合并件版号 ≥ 它，
    // 镜像落后就不收）；镜像没用上才走原站 15s。旧写法换版时新 SW 被慢 github.io 拖满 15 秒才
    // activate，那段时间更新消息还归没有镜像的旧 SW 接＝用户一点照样超时。
    let f = null;
    const mu = updMirrorUrl(navUrl, false);
    if (mu) {
      try {
        const mf = await fetchBufSafe(mu, 12000);
        if (mf && mf.buf && mf.buf.byteLength > 0) {
          let text = '';
          try { text = new TextDecoder('utf-8').decode(mf.buf); } catch (e) { text = ''; }
          let want = 0;
          try {
            const vf = await fetchBufSafe('./version.json', 8000);
            if (vf && vf.buf) {
              const vj = JSON.parse(new TextDecoder('utf-8').decode(vf.buf));
              want = verNum(vj && vj.ver);
            }
          } catch (e) { want = 0; }
          const hv = htmlVer(text);
          if (text && text.length > 20000 && /<\/html>\s*$/i.test(text.trim()) && (!want || (hv && hv >= want))) f = mf;
        }
      } catch (e) {}
    }
    if (!f) f = await fetchBufSafe(navUrl, 15000);
    if (!f) return;
    try {
      const r0 = new Response(f.buf, { status: 200, headers: _navHeaders(f.res) });
      await Promise.all(navKeys.map((u) => cache.put(u, r0.clone())));
    } catch (e) {}
  })();
  const rest = STATIC_ASSETS.filter((u) => u !== './' && u !== './index.html');
  const putRest = Promise.all(rest.map(async (u) => {
    const abs = new URL(u, scope).href;
    try { if (await cache.match(abs)) return; } catch (e) {}
    let f = null;
    const mu = updMirrorUrl(abs, false);
    if (mu) {
      try { const mf = await fetchBufSafe(mu, 10000); if (mf && mf.buf && mf.buf.byteLength > 0) f = mf; } catch (e) {}
    }
    if (!f) f = await fetchBufSafe(abs, 15000);
    if (!f) return;
    try { await cache.put(abs, new Response(f.buf, { status: 200, headers: _typedHeaders(f.res, abs) })); } catch (e) {}
  }));
  await Promise.all([putNav, putRest]);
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
    for (const n of names.slice(2)) for (const rq of gens[n]) { try { await code.delete(rq); } catch (e) {} try { await codeMetaDel(rq.url); } catch (e) {} }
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
    event.respondWith(codeCacheFirst(event.request, event));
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
// 2026-12-17：弱网首开/重开的两刀——
//   ① 无成套缓存时旧写法只等 NAV_TIMEOUT(4.5s) 就 aborted → 回 503 Offline（GitHub Pages 慢时首访
//      直接进不去）；现在无缓存等 NAV_FIRST_TIMEOUT 才收手，有缓存时先给网络 NAV_GRACE(800ms)，
//      超了当场把成套旧页交屏、新页网络那一发继续后台跑（不再让每次打开都白等 4.5s 再退回缓存）。
//   ② 旧「每次打开都回源」仍然保留：守 #614 边缘缓存吐旧页那条；只是慢网时它不再挡着屏。
const NAV_FIRST_TIMEOUT = 60000;
const NAV_GRACE = 800;

function _fetchMode() {
  return /\.github\.io$/i.test(location.hostname) ? 'reload' : 'no-cache';
}
// 2026-12-17：超时要把**读 body 也算上**（旧写法 fetchTimeout 拿到响应头就清表，body 卡住＝挂死）。
function fetchNavSafe(request, ms) {
  return new Promise(function (resolve) {
    let fin = false, ac = null;
    try { if (typeof AbortController === 'function') ac = new AbortController(); } catch (e) {}
    const done = function (v) { if (fin) return; fin = true; clearTimeout(tm); resolve(v); };
    const tm = setTimeout(function () { try { if (ac) ac.abort(); } catch (e) {} done(null); }, ms);
    const opts = ac ? { cache: _fetchMode(), signal: ac.signal } : { cache: _fetchMode() };
    fetch(request, opts).then(function (r) {
      if (!r || !r.ok) { done(null); return null; }
      return r.clone().text().then(function (text) { done({ res: r, text: text }); }, function () { done(null); });
    }).catch(function () { done(null); });
  });
}

function fetchBufSafe(url, ms) {
  return new Promise(function (resolve) {
    let fin = false, ac = null;
    try { if (typeof AbortController === 'function') ac = new AbortController(); } catch (e) {}
    const done = function (v) { if (fin) return; fin = true; clearTimeout(tm); resolve(v); };
    const tm = setTimeout(function () { try { if (ac) ac.abort(); } catch (e) {} done(null); }, ms);
    const opts = ac ? { cache: _fetchMode(), signal: ac.signal } : { cache: _fetchMode() };
    fetch(url, opts).then(function (r) {
      if (!r || !r.ok) { done(null); return null; }
      return r.arrayBuffer().then(function (buf) { done({ buf: buf, res: r }); }, function () { done(null); });
    }).catch(function () { done(null); });
  });
}

async function navWithBundle(event) {
  const request = event.request;
  const key = canon(request.url);
  const nav = await caches.open(NAV_CACHE);
  let cached = (await nav.match(key)) || (await nav.match(navSibling(key))) || (await caches.match(key));
  const ctext = cached ? await cached.clone().text() : '';
  // 2026-12-24 BUGS #4965：旧 SW（或 handleFresh 旧写法）写进账本的导航页可能是「已解压正文＋
  // Content-Encoding:gzip／压缩后 Content-Length」那枚假头响应（与 #4903/#4915 代码件同族）。
  // Chromium 宽容，老 WebKit/Safari 会当截断件打不开＝白屏；读侧就地重新拼成干净响应并回写，
  // 离线也能自愈。静态素材的 cache-first 读侧同样净化（见 cacheFirst／networkFirst）。
  if (cached && (_codeHeadersDirty(cached) || _navTypeDirty(cached)) && ctext) {
    try {
      const cleanCached = new Response(ctext, { status: 200, statusText: 'OK', headers: _navHeaders(cached) });
      await navVerSave(nav, key, cleanCached, ctext);
      cached = cleanCached;
    } catch (e) {}
  }
  let cachedOk = false;
  if (cached) {
    const crefs = distRefs(ctext);
    if (crefs.length && (await codeHas(crefs))) cachedOk = true;
    else if (!crefs.length) cachedOk = true;
  }

  // 处理一份已经读完正文的线上页：版本守卫 → 成套判定 →（可选的）后台补件。
  // late＝这一发是过了 NAV_GRACE 才回来的后台结果：只补「件已在账本」的导航账本，
  // 缺件时不另起 syncNew（更新走 update-check 的 UPD_PREFETCH，避免同一秒两条 3MB 抢带宽）。
  const handleFresh = async (f, late) => {
    if (!f || !f.res || !f.text) return cached || null;
    const fresh = f.res, text = f.text;
    // #614 版本守卫：github.io 的边缘缓存（约 10 分钟）可能把**上一版**的 index.html 原样吐回来。
    // 它引的旧 dist 件正好还在代码账本里（sweepCode 留两代）⇒ 下面的 codeHas 会判成「成套」，
    // 旧页于是被当成最新落账、连后台补下载都不触发＝升级过的机器原地退回旧版。
    // 判据只认 refs 里的版号：取到的那一页比账本里那一页**更旧**就不认它，直接给账本里那一份。
    const fv = htmlVer(text), cv = htmlVer(ctext);
    if (cached && fv && cv && fv < cv && (await codeHas(distRefs(ctext)))) return cached;
    const refs = distRefs(text);
    if (refs.length) {
      if (await codeHas(refs)) {
        await navVerSave(nav, key, fresh.clone(), text);
        return fresh;
      }
      if (cached && cachedOk) {
        // 旧页成套 ⇒ 给旧页；新页那一套交给后台补（补齐了才会真正落进导航账本，见 syncNew）
        if (!late) event.waitUntil(syncNew(key, fresh.clone(), refs, text));
        return cached;
      }
      await navVerSave(nav, key, fresh.clone(), text);
      // 2026-12-15：这里原先是 `event.waitUntil(syncNew(key, fresh.clone(), refs, text))`——页面自己马上
      // 就要用 codeCacheFirst 拉同一对 CSS∶JS（2.5MB），后台再起 syncNew 又拉一遍＝同一秒里两条 2.5MB 并发，
      // iOS 主屏幕 PWA 的 SW 内存/带宽直接被挤爆。现在 page 自己那两发会把 ordinal-code 补满（带 meta 标记），
      // 下一次导航 codeHas 就成套；syncNew 只在「回旧页、页面不会请求新件」那一条分支里才跑。
      return fresh;
    }
    await navVerSave(nav, key, fresh.clone(), text);
    return fresh;
  };

  if (cachedOk) {
    // 有完整成套缓存：网络最多等 NAV_GRACE；快网仍按原 network-first 走（#614 守卫一丝不动）。
    const freshP = fetchNavSafe(request, NAV_FIRST_TIMEOUT);
    let timer = 0;
    const timed = new Promise((resolve) => { timer = setTimeout(() => resolve(null), NAV_GRACE); });
    const f = await Promise.race([freshP, timed]);
    clearTimeout(timer);
    if (f) {
      const r = await handleFresh(f, false);
      return r || cached;
    }
    // 超时：先给成套旧页，新页那一发继续跑；回来若成套已齐就把导航账本换上。
    event.waitUntil(freshP.then((f2) => (f2 ? handleFresh(f2, true) : null)).catch(() => {}));
    return cached;
  }

  // 无成套缓存（真首访／缓存残缺）：2026-12-24 BUGS #4961——旧写法 `fetchNavSafe` 把**整页 HTML 正文
  // 缓冲完**才回给页面（up to 60 秒），页面在这段时间里一个字都拿不到＝纯白屏；弱网 github.io 上
  // 132KB gzip 的入口要几十秒~几分钟，Edge/主屏 PWA 正因此被锁成「页面全白」，而没 SW 的浏览器
  // （如夸克首访）能边收边解析、先把内联开屏公告画出来。现在无成套缓存时直接走网络流：浏览器
  // 边收 HTML 边渲染，首字节到就能看见公告页与进度兜底；克隆一份正文后台读完，按干净头写进导航账本
  // （#545 的成套判定仍由「下一次导航」的 cachedOk 分支负责，这里不拦屏）。
  const freshP = fetch(request, { cache: _fetchMode() }).catch(() => null);
  if (cached) {
    // 手上有一份不成套的旧页：网络响应头最多等 NAV_GRACE，超时就先给旧页，新页后台读完落账。
    let timer = 0;
    const timed = new Promise((resolve) => { timer = setTimeout(() => resolve(null), NAV_GRACE); });
    const res0 = await Promise.race([freshP, timed]);
    clearTimeout(timer);
    if (!res0) {
      event.waitUntil(freshP.then((r2) => {
        if (r2 && r2.ok) return saveNavStream(nav, key, r2, r2);
      }).catch(() => {}));
      return cached;
    }
    if (res0.ok) return streamNavFresh(res0, nav, key, event);
    return cached;
  }
  const res = await freshP;
  if (res && res.ok) return streamNavFresh(res, nav, key, event);
  return new Response('Offline', { status: 503 });
}

// 把网络那一发原样（流式）交给页面，同时克隆一份正文后台落导航账本（不改响应头＝浏览器自己解 gzip）。
// 落账时用 _cleanCodeHeaders 剥掉 Content-Encoding/Length（缓存里存的是解码后的文本，留着假头会重演
// #4915 那枚毒响应）；navVerSave 的版本守卫仍在＝更旧的一页不会盖掉账本里更新的那页。
function streamNavFresh(res, nav, key, event) {
  let copy = null;
  try { copy = res.clone(); } catch (e) { copy = null; }
  if (copy) {
    try { event.waitUntil(saveNavStream(nav, key, copy, res)); } catch (e) {}
  }
  return res;
}
async function saveNavStream(nav, key, copy, orig) {
  try {
    const text = await copy.text();
    if (!text || !distRefs(text).length) return;
    const clean = new Response(text, {
      status: 200, statusText: 'OK', headers: _cleanCodeHeaders(orig || copy)
    });
    await navVerSave(nav, key, clean, text);
  } catch (e) {}
}

// 2026-12-24 BUGS #4965：所有经 SW 落缓存/回页面的响应统一剥掉 Content-Encoding／Content-Length／
// Transfer-Encoding（body 已是解码后的原文）。旧写法把 fetch 原始响应直接 clone 进 cache 或回给页面，
// 留下假头＝老 WebKit 当截断件（#4903/#4915 同族，只是这次落在导航页与静态缓存上）。响应头本来就干净的
// 走原对象（零额外开销）；只有脏头才重建，不缓冲正文。
function _swCleanResp(res) {
  try {
    if (!res || !res.headers || !_codeHeadersDirty(res)) return res;
    return new Response(res.body, {
      status: res.status || 200, statusText: res.statusText || '', headers: _cleanCodeHeaders(res)
    });
  } catch (e) { return res; }
}
// #4818 四批：落账**等它真写完**。旧写法 nav.put(...) 发出去就不管（同步 return）——
// UPD_PREFETCH 随后就回 DONE、页面立刻 reload，导航那一发可能跑在 put 前面读到旧页。
// 返回 Promise 由 navVerSave await；其它调用方都经 navVerSave，不受影响。
function saveNav(nav, key, res) {
  try {
    // 先 clone 再取 body：saveNav 不能把调用方手里那份响应的正文流锁死（navWithBundle 自愈后还要把
    // 同一枚 cleanCached 交给页面）。
    const src = (res && typeof res.clone === 'function') ? res.clone() : res;
    const out = new Response(src.body, {
      status: (res && res.status) || 200,
      statusText: (res && res.statusText) || '',
      headers: _navHeaders(res)
    });
    return Promise.all([nav.put(key, out.clone()), nav.put(navSibling(key), out.clone())]).catch(() => {});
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
    const got = await Promise.all(refs.map(async (r) => {
      const abs = new URL(r, self.registration.scope).href;
      const tryOne = async (u) => {
        try {
          const res = await fetch(u);
          if (!res || !res.ok) return false;
          // 2026-12-15：流式校验＋落盘（不再整份 res.clone().text() 转成 2.5MB 字符串压在 SW 堆上）
          return await streamValidatePut(code, canon(abs), res, SYNC_MIN);
        } catch (e) { return false; }
      };
      const mu = updMirrorUrl(abs, true);
      if (mu && await tryOne(mu)) return true;
      return await tryOne(abs);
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
// 只保留最后 cap 字节（流式校验用）：内存恒 ≤1KB，不把整份 2.5MB 转成字符串
function _tailKeep(prev, chunk, cap) {
  const keep = Math.min(cap, prev.byteLength + chunk.byteLength);
  const out = new Uint8Array(keep);
  const fromChunk = Math.min(chunk.byteLength, keep);
  out.set(chunk.subarray(chunk.byteLength - fromChunk), keep - fromChunk);
  const fromPrev = keep - fromChunk;
  if (fromPrev > 0) out.set(prev.subarray(prev.byteLength - fromPrev), 0);
  return out;
}
async function codeMetaHas(key) {
  try { const m = await caches.open(CODE_META); return !!(await m.match(key)); } catch (e) { return false; }
}
async function codeMetaPut(key) {
  try { const m = await caches.open(CODE_META); await m.put(key, new Response('1')); } catch (e) {}
}
async function codeMetaDel(key) {
  try { const m = await caches.open(CODE_META); await m.delete(key); } catch (e) {}
}
// 2026-12-16：改成「整份读进 ArrayBuffer → 验 → 另建干净响应」，不再用自建 ReadableStream 透传／clone tee／
// 原样回响应头。病根（iPhone 15 · iOS 27.2.1，Safari/Chrome/Edge/夸克四个浏览器同报）：页面那一发拿到的是
// `new Response(stream,{headers:res.headers})`——原头里的 Content-Encoding:gzip / Content-Length(压缩后字节数)
// 与已解码的流对不上，旧 WebKit 宽容吞下、iOS 27.2.1 的 WebKit 把它当截断件甚至让 <script> 永远 pending；
// 缓存里躺的也是同一枚假头响应，于是每次重开都卡在开屏/白屏（换网无用）。校验不过＝不落盘、直接回 503，
// 让 head.html 的 _bfFail 把「载入没完成」说清楚（与 #4806 同一把尺）。
function _cleanCodeHeaders(res) {
  var h = new Headers();
  try { if (res && res.headers) res.headers.forEach(function (v, k) { h.set(k, v); }); } catch (e) {}
  ['content-encoding', 'content-length', 'transfer-encoding'].forEach(function (k) { try { h.delete(k); } catch (e) {} });
  return h;
}
// 2026-12-27（用户「更新之后有人开屏莫名其妙变成纯代码了」）：jsDelivr 镜像对 .html 回的是
// Content-Type: text/plain; charset=utf-8 ＋ X-Content-Type-Options: nosniff（raw.githubusercontent 同族）——
// 原样落进导航账本后，SW 拿它回导航请求时浏览器把整页当纯文本渲染＝开屏满屏源码。凡落账/回屏的
// 导航页一律改回 text/html 并摘掉 nosniff/attachment；其余静态件按扩展名校正。读侧发现账本里
// 躺着错类型的旧页也当场重拼回写（老设备自愈，不用用户清缓存）。
function _typedHeaders(res, url) {
  var h = _cleanCodeHeaders(res);
  try {
    var p = '';
    try { p = decodeURIComponent(new URL(url, self.registration.scope).pathname).toLowerCase(); } catch (e) {}
    var ct = '';
    if (/\.html?$/.test(p) || /\/$/.test(p)) ct = 'text/html; charset=utf-8';
    else if (/\.css$/.test(p)) ct = 'text/css; charset=utf-8';
    else if (/\.m?js$/.test(p)) ct = 'application/javascript; charset=utf-8';
    else if (/\.json$/.test(p)) ct = 'application/json; charset=utf-8';
    else if (/\.svg$/.test(p)) ct = 'image/svg+xml';
    else if (/\.png$/.test(p)) ct = 'image/png';
    else if (/\.webp$/.test(p)) ct = 'image/webp';
    else if (/\.gif$/.test(p)) ct = 'image/gif';
    else if (/\.jpe?g$/.test(p)) ct = 'image/jpeg';
    if (ct) h.set('content-type', ct);
    if (ct === 'text/html; charset=utf-8') {
      h.delete('x-content-type-options');
      h.delete('content-disposition');
    }
  } catch (e) {}
  return h;
}
function _navHeaders(res) {
  var h = _cleanCodeHeaders(res);
  try {
    h.set('content-type', 'text/html; charset=utf-8');
    h.delete('x-content-type-options');
    h.delete('content-disposition');
  } catch (e) {}
  return h;
}
function _navTypeDirty(res) {
  try {
    if (!res || !res.headers) return true;
    var ct = String(res.headers.get('content-type') || '').toLowerCase();
    return ct.indexOf('text/html') !== 0;
  } catch (e) { return true; }
}
function _bufHasBootMark(buf) {
  if (!buf || typeof buf.byteLength !== 'number') return false;
  var u8 = (buf instanceof Uint8Array) ? buf : new Uint8Array(buf);
  var mark = '__BOOT_OK__';
  var from = Math.max(0, u8.length - 1024);
  outer:
  for (var i = from; i <= u8.length - mark.length; i++) {
    for (var j = 0; j < mark.length; j++) { if (u8[i + j] !== mark.charCodeAt(j)) continue outer; }
    return true;
  }
  return false;
}
function _completeCodeBuf(key, buf, minLen) {
  if (!buf || buf.byteLength < minLen) return false;
  return !needsBootMark(key) || _bufHasBootMark(buf);
}
function _codeResponseFromBuf(buf, res, url) {
  return new Response(buf, {
    status: (res && res.status) || 200,
    statusText: (res && res.statusText) || '',
    headers: url ? _typedHeaders(res, url) : _cleanCodeHeaders(res)
  });
}
// 2026-12-16 二批：旧 SW（#4884 流式透传那一代）写进 ordinal-code 的缓存响应，头里还留着
// Content-Encoding:gzip／Content-Length（压缩后字节数），body 却已是解码后的原文——新 SW 只改
// 「新写入」的响应头、命中缓存时原样 return 的话，那枚毒缓存会被永远端上屏，iOS 27 主屏 PWA
// 每次都卡开屏/白屏（换网、重装、换新 sw.js 都救不回来）。读侧同样净化：见脏头就从缓存体
// 自己重拼一份干净响应并回写（离线也能自愈）；体不完整才删格改走网络。
function _codeHeadersDirty(res) {
  try {
    if (!res || !res.headers) return false;
    return res.headers.has('content-encoding') || res.headers.has('content-length') || res.headers.has('transfer-encoding');
  } catch (e) { return false; }
}
async function codeSanitizeCached(code, key, cached, minLen) {
  var buf = null;
  try { buf = await cached.arrayBuffer(); } catch (e) { buf = null; }
  if (buf && _completeCodeBuf(key, buf, minLen)) {
    try {
      await code.put(key, _codeResponseFromBuf(buf, cached, key));
      await codeMetaPut(key);
      return _codeResponseFromBuf(buf, cached, key);
    } catch (e) {}
  }
  try { await code.delete(key); } catch (e) {}
  try { await codeMetaDel(key); } catch (e) {}
  return null;
}
// 落盘前校验（第 1 处：codeCacheFirst 预读后调这里；另两处＝syncNew／UPD_PREFETCH）：
// 只读这一件的字节，长度 ≥ minLen 且核心件尾部带 __BOOT_OK__ 才写缓存＋meta；不完整删格并回 false。
function streamValidatePut(code, key, res, minLen) {
  var onProgress = arguments[4];
  return Promise.resolve().then(function () {
    if (!res || !res.ok || typeof res.arrayBuffer !== 'function') return false;
    var readBuf;
    if (typeof onProgress === 'function' && res.body && typeof res.body.getReader === 'function') {
      // 2026-12-17：UPD_PREFETCH 的逐块字节进度（解码后的真实字节＝清单 sizes 同一把尺）；
      // 只读不 clone，内存与 arrayBuffer 同量级（读完拼成一份 Uint8Array）。
      readBuf = (function () {
        var reader = res.body.getReader(), chunks = [], total = 0;
        var loop = function () {
          return reader.read().then(function (st) {
            if (st.done) {
              var out = new Uint8Array(total), off = 0;
              for (var i = 0; i < chunks.length; i++) { out.set(chunks[i], off); off += chunks[i].byteLength; }
              chunks.length = 0;
              return out.buffer;
            }
            if (st.value && st.value.byteLength) {
              chunks.push(st.value);
              total += st.value.byteLength;
              try { onProgress(total); } catch (e) {}
            }
            return loop();
          });
        };
        return loop();
      })();
    } else {
      readBuf = res.arrayBuffer();
    }
    return readBuf.then(function (buf) {
      if (!_completeCodeBuf(key, buf, minLen)) {
        return Promise.resolve(code.delete(key)).catch(function () {}).then(function () {
          return Promise.resolve(codeMetaDel(key)).catch(function () {}).then(function () { return false; });
        });
      }
      return code.put(key, _codeResponseFromBuf(buf, res, key)).then(function () {
        return codeMetaPut(key).then(function () { return true; });
      });
    });
  }).catch(function () {
    return Promise.resolve(code.delete(key)).catch(function () {}).then(function () {
      return Promise.resolve(codeMetaDel(key)).catch(function () {}).then(function () { return false; });
    });
  });
}

// 页面那一侧：codeCacheFirst 已经把整份读完并验过（_completeCodeBuf），这里只把那份干净的缓冲响应交出去
// ——不再包一层可读流。保留函数名与调用行（FIX-REGRESSION #4806/#4884 的锚点）。
function pageGuardResponse(res, key, minLen) {
  return res;
}

async function codeCacheFirst(request, event) {
  const key = canon(request.url);
  const minLen = /\/lazy\.v[^/]+\./.test(key) ? 8000 : SYNC_MIN;   // 分片本来就小：50KB 那条下限会把它们全判成截断
  const code = await caches.open(CODE_CACHE);
  try {
    let cached = await code.match(key);
    if (cached && _codeHeadersDirty(cached)) cached = await codeSanitizeCached(code, key, cached, minLen);
    if (cached) {
      // #4806 读侧自愈（2026-12-15 改）：核心件只认落盘成功时写的小标记（不读 2.5MB 正文）；
      // 没有标记＝旧 SW 留下的（可能残缺）缓存，删掉改走网络重下，绝不把残件喂给页面。
      if (!needsBootMark(key) || (await codeMetaHas(key))) return cached;
      try { await code.delete(key); } catch (e) {}
      await codeMetaDel(key);
    }
  } catch (e) {}
  try {
    // 原版 github.io 站点的合并/分片件（内容寻址）先走 jsDelivr 镜像，失败再回源（#4979）。
    let res0 = null;
    const mu = updMirrorUrl(key, true);
    if (mu) {
      try {
        const rm = await fetch(mu);
        if (rm && rm.ok) {
          const mb = await rm.arrayBuffer().catch(function () { return null; });
          if (mb && _completeCodeBuf(key, mb, minLen)) {
            const carrierM = { ok: true, status: rm.status, statusText: rm.statusText, headers: rm.headers,
              arrayBuffer: function () { return Promise.resolve(mb); } };
            const jobM = streamValidatePut(code, key, carrierM, minLen);
            if (event && typeof event.waitUntil === 'function') { try { event.waitUntil(jobM); } catch (e) {} }
            return pageGuardResponse(_codeResponseFromBuf(mb, rm, key), key, minLen);
          }
        }
      } catch (e) {}
    }
    res0 = await fetch(request);
    if (res0 && res0.ok) {
      let buf = null;
      try { buf = await res0.arrayBuffer(); } catch (e) { buf = null; }
      if (buf && _completeCodeBuf(key, buf, minLen)) {
        // 缓存那一发用「已经读好的 buf」当载体（不再二次读网络）；页面那一发拿另一份新 Response。
        // 两份响应头都去掉 Content-Encoding/Content-Length：body 已是解码后的原文，留着原头＝假话。
        const carrier = { ok: true, status: res0.status, statusText: res0.statusText, headers: res0.headers,
          arrayBuffer: function () { return Promise.resolve(buf); } };
        const job = streamValidatePut(code, key, carrier, minLen);
        if (event && typeof event.waitUntil === 'function') { try { event.waitUntil(job); } catch (e) {} }
        const res = _codeResponseFromBuf(buf, res0, key);
        return pageGuardResponse(res, key, minLen);
      }
      try { await code.delete(key); } catch (e) {}
      await codeMetaDel(key);
      return new Response('Offline', { status: 503 });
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
  const mu = updMirrorUrl(k, 'img');
  fetch(mu || request, { cache: 'no-cache' }).then((response) => {
    if (response.ok) {
      const out = new Response(response.body, {
        status: response.status || 200, statusText: response.statusText || '',
        headers: _typedHeaders(response, request.url)
      });
      caches.open(STATIC_CACHE).then((cache) => cache.put(request, out));
    }
  }).catch(() => {});
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) {
    const out = _swCleanResp(cached);
    if (out !== cached) {
      try { const cache = await caches.open(STATIC_CACHE); cache.put(request, out.clone()); } catch (e) {}
    }
    revLater(request);
    return out;
  }
  try {
    // #4979 续：牌面/场景等 img 素材同族慢源——镜像先取，失败回源（缓存键仍是同源原地址）。
    let response = null;
    const mu = updMirrorUrl(request.url, 'img');
    if (mu) {
      try { const rm = await fetch(mu, { cache: 'no-cache' }); if (rm && rm.ok) response = rm; } catch (e) {}
    }
    if (!response) response = await fetch(request, { cache: 'no-cache' });
    if (response.ok) {
      const out = new Response(response.body, {
        status: response.status || 200, statusText: response.statusText || '',
        headers: _typedHeaders(response, request.url)
      });
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, out.clone());
      return out;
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
      const out = _swCleanResp(response);
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, out.clone());
      return out;
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) {
      const out = _swCleanResp(cached);
      if (out !== cached) {
        try { const cache = await caches.open(STATIC_CACHE); cache.put(request, out.clone()); } catch (e) {}
      }
      return out;
    }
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
// 2026-12-17（用户「更新拉条很难更新、有的还回退」）：
//   ① 单飞：页面每 12s 重发 UPD_PREFETCH 只为唤醒被 iOS 冻住的 SW；旧写法每收一条都**另起一跑**，
//      各自从 0 报进度 → 页面进度条回退、同一份几 MB 重复拉几遍把带宽抢死。现在在途只跑一跑，
//      后来的消息只挂上来源并补发当前 PROG，结束时同一份 DONE 发给所有来源。
//   ② 更新只拉「打开新版必须的那三件」（入口 index.html 一次 + dist 里核心 css/js）：
//      旧写法把 25 枚懒分片也算进 UPD_PREFETCH 的 29 件里，重开前要等整包全下来；分片照旧
//      由页面 load 后 15s 的 LAZY_PREFETCH 慢慢补，不挡更新。导航两发合并成一发（saveNav 同时写
//      / 与 /index.html 两键）。
//   ③ 真字节进度：核心件走流式 reader，边下边把解码后的字节报给页面（与清单 sizes 同一把尺），
//      不再等整件下完才跳一格；单件 90 秒硬超时，卡死的一件会如实报失败而不是拖到 150 秒。
// 2026-12-26（用户「更新拉条总是没有反应，没有进度，也没有下载，没有更新」）：GitHub Pages 国内被限到
// 0.6~3KB/s（#4961 实测同刻 jsDelivr 138KB/s），一次更新要拉入口＋合并 css/js 共 1MB 上下（gzip）＝
// 旧路单件 90s 必超时、每点一次又从头再来＝**永远走不完**，进度条自然一直停在 0%。
// 修＝原版站点（yanxu233.github.io/jinzhierchuanyanzika/）的更新预取与代码件改走 jsDelivr 同仓库镜像
// （@main，路径与线上逐字一致）；分叉站／Netlify／本地照旧直连。镜像也要过原有全套校验（入口版号≥目标、
// 核心件 __BOOT_OK__），不过就回源再试一次——镜像还没索引到新版时不拿假包，只是退回原路。
const UPD_MIRROR_BASE = (function () {
  try {
    if (location.hostname.toLowerCase() !== 'yanxu233.github.io') return '';
    if (location.pathname.indexOf('/jinzhierchuanyanzika/') !== 0) return '';
    return 'https://cdn.jsdelivr.net/gh/yanxu233/jinzhierchuanyanzika@main/';
  } catch (e) { return ''; }
})();
function updMirrorUrl(u, kind) {
  if (!UPD_MIRROR_BASE) return '';
  try {
    const x = new URL(u, self.registration.scope);
    if (x.origin !== location.origin) return '';
    const base = new URL('./', self.registration.scope);
    if (x.pathname.indexOf(base.pathname) !== 0) return '';
    let rel = x.pathname.slice(base.pathname.length);
    if (!rel) rel = 'index.html';
    if (kind === 'img' && !/^img\//.test(rel)) return '';
    if (kind === true && !/^dist\/(?:app|lazy)\.v[0-9.]+(?:\.[a-z0-9-]+)?\.(?:css|js)$/.test(rel)) return '';
    return UPD_MIRROR_BASE + rel;
  } catch (e) { return ''; }
}

let _updFlight = null;
const UPD_FETCH_MS = 90000;
const UPD_MIRROR_MS = 60000;

function _updAddSource(run, src) {
  if (!src) return false;
  let id = '';
  try { id = String(src.id || ''); } catch (x) {}
  if (id) {
    for (let i = 0; i < run.sources.length; i++) {
      try { if (String(run.sources[i].id || '') === id) return false; } catch (x) {}
    }
    run.sources.push(src);
    return true;
  }
  if (run.sources.indexOf(src) >= 0) return false;
  run.sources.push(src);
  return true;
}

self.addEventListener('message', (e) => {
  const data = e.data || {};
  if (data.type !== 'UPD_PREFETCH') return;
  const src = e.source || null;
  if (_updFlight) {
    // 在途：同一跑的结果会发给所有挂上来的来源；新来的先补一条当前进度（不回 0）。
    if (src) {
      _updAddSource(_updFlight, src);
      if (_updFlight.prog) {
        const snap = { type: 'UPD_PREFETCH_PROG' };
        for (const k in _updFlight.prog) snap[k] = _updFlight.prog[k];
        try { if (src.postMessage) src.postMessage(snap); } catch (x) {}
      }
    }
    return;
  }
  // 2026-12-19：force＝更新公告页「强制拉取」——跳过「账本里已有就不重下」那道捷径，
  // 导航与核心代码件一律带 cache:'reload' 从线上重拉（弱网/页面看着像旧的最后手段）。
  const run = { sources: [], prog: null, force: !!data.force, want: String(data.want || '') };
  _updAddSource(run, src);
  _updFlight = run;
  const base = new URL('./', self.registration.scope).href;
  // #4818（2026-12-06，用户「有的人虽然开屏是新版本，但是里面使用还没更新完整，使用还是旧版本」）：
  // 旧写法无论成没成，拉完一律回一句不带内容的 UPD_PREFETCH_DONE——页面收到就重开。
  // 弱网下只要有一件没落地，navWithBundle 的成套判定会兜回**旧页**＝屏上就是「刚说更新好了，进去还是旧的」。
  // 现在回执带上真账：PROG＝{done,total,okN,failed,bytes,totalBytes}（逐件、150ms 合并），
  // DONE＝{ok,okN,done,total,failed,bytes,totalBytes,failedNames}；ok:false 表示**核心件没齐**，
  // 页面据此不重开、如实说「没下完」并把卡住的件名留给诊断。四批另加：字节进度 + 已入账的件不再重下。
  const post = (msg) => {
    try {
      (run.sources || []).forEach(function (c) {
        try { if (c && c.postMessage) c.postMessage(msg); } catch (x) {}
      });
    } catch (x) {}
  };
  const finish = (async () => {
    const nav = await caches.open(NAV_CACHE);
    const code = await caches.open(CODE_CACHE);
    const navTargets = [base + '?ts=' + Date.now()];
    // #614：导航那一发带查询串＝绕开 github.io 那 10 分钟边缘缓存（canon 去查询串，账本键不变），
    // 否则「预取到的仍是边缘吐回来的上一版」会把这一条救命的通道也一起废掉。
    // saveNav 同时写 / 与 /index.html 两键，所以不用再拉第二遍。
    let man = null;
    let wantRaw = run.want || '';
    let wantFromPage = verNum(run.want);
    // 旧页面不带 want：先问线上 version.json（20 字节·最便宜的一发）补出目标版号——
    // 这样清单与入口都能走镜像，不必再等原站那份 asset-manifest（#4980 续）。
    if (!wantFromPage) {
      try {
        const vf = await fetchBufSafe('./version.json', 8000);
        if (vf && vf.buf) {
          const vj = JSON.parse(new TextDecoder('utf-8').decode(vf.buf));
          if (vj && verNum(vj.ver)) { wantRaw = String(vj.ver); wantFromPage = verNum(vj.ver); }
        }
      } catch (x) {}
    }
    // 清单：目标版号已知（新版页面会带 want，旧页面从 version.json 补）时可先问镜像（快）；镜像分支缓存落后于目标版＝不认它、回源。
    const parseMan = async (buf) => {
      try { const m = await new Response(buf).json(); return (m && Array.isArray(m.files)) ? m : null; } catch (x) { return null; }
    };
    if (wantFromPage) {
      const mu = updMirrorUrl('./asset-manifest.json', false);
      if (mu) {
        try {
          const mf = await fetchBufSafe(mu, 12000);
          if (mf && mf.buf) {
            const mm = await parseMan(mf.buf);
            if (mm && verNum(mm.ver) >= wantFromPage) man = mm;
          }
        } catch (x) {}
      }
    }
    if (!man) {
      try {
        const mf = await fetchBufSafe('./asset-manifest.json', 15000);
        if (mf && mf.buf) man = await parseMan(mf.buf);
      } catch (x) { man = null; }
    }
    let coreList = (man && Array.isArray(man.files)) ? man.files.slice() : [];
    // 清单两路都拿不到而目标版号已知：按站点固定形制补核心两件（app.<ver>.css／js），别让更新变成「只换了入口页」。
    if (!coreList.length && /^v?\d+\.\d+\.\d+$/.test(wantRaw)) {
      const wv = wantRaw.charAt(0) === 'v' ? wantRaw : ('v' + wantRaw);
      coreList = ['dist/app.' + wv + '.css', 'dist/app.' + wv + '.js'];
    }
    const coreTargets = coreList.map((f) => base + f);
    // 只更新核心三件（入口＋合并 css/js）；懒分片交给 LAZY_PREFETCH，不挡重开。
    const targets = navTargets.concat(coreTargets);
    // 入口页版号守卫的目标：页面报的线上版号优先，没报（旧页面）才退回清单自己的版号。
    const navWant = wantFromPage || verNum(man && man.ver) || 0;
    // #4818 四批：真字节账。sizes 由组装器写进 asset-manifest.json（相对路径 → 字节数）；
    // 老清单没有这张表＝totalBytes 0，页面退回「N/M 件」的老说法，不装懂。
    const sizes = (man && man.sizes && typeof man.sizes === 'object') ? man.sizes : {};
    const relOf = (u) => {
      try {
        // 站点跑在子路径下（如 github.io/jinzhierchuanyanzika/）时，URL 的 pathname 带着
        // scope 前缀；清单 sizes 的键是「相对 scope」的（dist/…·index.html），旧写法只剥前导斜杠
        // 会把键拼成「jinzhierchuanyanzika/dist/…」→ 整张 sizes 永远查不到＝字节进度恒 0。
        const x = new URL(u, self.registration.scope);
        const b = new URL('./', self.registration.scope);
        let p = x.pathname;
        if (p.indexOf(b.pathname) === 0) p = p.slice(b.pathname.length);
        p = p.replace(/^\/+/, '');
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
      run.prog = { done, total: targets.length, okN, failed: failN, bytes, totalBytes };
      post({ type: 'UPD_PREFETCH_PROG', done, total: targets.length, okN, failed: failN, bytes, totalBytes });
    };
    // 先回一条 0/total：清单里已有总字节，页面立刻从「已等 N 秒」切到真进度（哪怕第一块还没到）。
    tick(true);
    const isNavUrl = (u) => /\.html(\?|$)/.test(u) || /\/$/.test(new URL(u, self.registration.scope).pathname);
    const grabOne = (url, u, isNav, ms, isMirror) => new Promise(function (resolve) {
      let fin = false, ac = null, seen = 0, tm = 0;
      const finish = (v) => { if (fin) return; fin = true; clearTimeout(tm); resolve(v); };
      try { if (typeof AbortController === 'function') ac = new AbortController(); } catch (x) {}
      tm = setTimeout(function () {
        try { if (ac) ac.abort(); } catch (x) {}
        finish({ ok: false, len: 0, seen: seen });
      }, ms);
      const opts = ac ? { cache: 'reload', signal: ac.signal } : { cache: 'reload' };
      fetch(url, opts).then(function (res) {
        if (!res || !res.ok) { finish({ ok: false, len: 0, seen: 0 }); return null; }
        // 真字节：优先读 Content-Length（部署侧都给），没有才退回清单 sizes／文本长度。
        let _cl = 0;
        try { _cl = Number(res.headers.get('Content-Length')) || 0; } catch (x) { _cl = 0; }
        // 2026-12-15：代码件不再整份 clone().text()（2.5MB 字符串压 SW 堆，iOS 主屏幕会撑死 SW）；
        // 流式校验＋写盘只留尾部 1KB 判 __BOOT_OK__，写完写 meta 标记。导航 HTML 仍按文本判 </html>。
        // #4818 三批：分片本来就小，8KB 起算（与 codeCacheFirst 同一把尺）。
        if (!isNav) {
          const minLen = /\/lazy\.v[^/]+\./.test(new URL(u, self.registration.scope).pathname) ? 8000 : SYNC_MIN;
          const report = (n) => {
            if (!(n > seen)) return;
            bytes += n - seen;
            seen = n;
            tick();
          };
          return streamValidatePut(code, canon(u), res, minLen, report).then(function (ok) {
            if (ok) {
              const exp = sizeOf(u) || seen || _cl;
              if (exp > seen) { bytes += exp - seen; seen = exp; tick(); }
              finish({ ok: true, len: exp, seen: seen });
            } else {
              finish({ ok: false, len: 0, seen: seen });
            }
          });
        }
        // 完整性校验（mochi #134 同理）：把截断的新版固化进缓存＝用户永远卡残缺版。
        // #431 体积闸从 500KB 降到 50KB：入口从 2.7MB 单文件瘦成 ~0.25MB，旧阈值会把合法新入口误判成截断。
        return res.clone().text().then(async function (t) {
          const minLen = SYNC_MIN;
          if (t.length < minLen) { finish({ ok: false, len: 0, seen: 0 }); return; }
          if (!/<\/html>\s*$/i.test(t.trim())) { finish({ ok: false, len: 0, seen: 0 }); return; }
          // 镜像守卫：入口引的合并件版号都低于目标版＝镜像分支缓存还没跟上（旧页），不收也不落账，回源重试。
          const v = htmlVer(t);
          if (isMirror && navWant && v && v < navWant) { finish({ ok: false, len: 0, seen: 0 }); return; }
          await navVerSave(nav, canon(u), res, t);   // #614 与导航同一写手
          finish({ ok: true, len: _cl || t.length, seen: 0 });
        }, function () { finish({ ok: false, len: 0, seen: 0 }); });
      }).catch(function () { finish({ ok: false, len: 0, seen: seen }); });
    });
    // 镜像优先（只对原版 github.io 站点生效）：镜像 404/慢/校验不过 → 退回原地址再拉一次。
    // 第一发失败已计入的字节先扣回去，避免「镜像失败 + 回源重下」把账算成两倍。
    const grab = async (u, isNav) => {
      const mu = updMirrorUrl(u, !isNav);
      if (mu) {
        const r1 = await grabOne(mu, u, isNav, UPD_MIRROR_MS, true);
        if (r1.ok) return r1;
        if (r1.seen > 0) bytes = Math.max(0, bytes - r1.seen);
      }
      return await grabOne(u, u, isNav, UPD_FETCH_MS, false);
    };
    // #4818 四批：**已经在账本里的件不再重下**（文件名带版号＝内容寻址，同一 URL 的内容永不变化）。
    // 弱网下点「再试一次」从「整包 5MB 重来」变成「只补缺的那几件」；正常更新也省掉重复件。
    // 导航那两发仍强制走网络（要看线上最新那一页）；核心合并件跳过前先验长度/收尾标记，防旧 SW 留下的残件。
    const runOne = async (u) => {
      const isNav = isNavUrl(u);
      if (!isNav && !run.force) {
        try {
          const hit = await code.match(canon(u));
          if (hit) {
            const isCore = /\/dist\/app\.v[^/]+\.(?:css|js)$/.test(new URL(u, self.registration.scope).pathname);
            let good = true;
            if (isCore) {
              // 2026-12-15：不整份读成字符串；只认落盘成功时写的小标记（旧 SW 留下的无标记缓存一律重下）
              good = await codeMetaHas(canon(u));
            }
            if (good) { done++; okN++; okMap[u] = true; bytes += sizeOf(u); tick(); return true; }
          }
        } catch (x) {}
      }
      const r = await grab(u, isNav);
      done++;
      if (r.ok) {
        okN++; okMap[u] = true;
        const rest = (sizeOf(u) || r.len || 0) - (r.seen || 0);
        if (rest > 0) bytes += rest;
      } else { failN++; if (failNames.length < 5) failNames.push(relOf(u) || u); }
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
  })().then((r) => {
    post({ type: 'UPD_PREFETCH_DONE', ok: !!r.ok, okN: r.okN, done: r.done, total: r.total, failed: r.failed, bytes: r.bytes, totalBytes: r.totalBytes, failedNames: r.failedNames || [] });
    if (_updFlight === run) _updFlight = null;
    return r;
  }).catch(() => {
    post({ type: 'UPD_PREFETCH_DONE', ok: false, okN: 0, done: 0, total: 0, failed: 0, bytes: 0, totalBytes: 0, failedNames: [] });
    if (_updFlight === run) _updFlight = null;
  });
  try { e.waitUntil(finish); } catch (x) {}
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
      try {
        const hit = await code.match(key);
        if (hit) {
          if (!_codeHeadersDirty(hit)) continue;
          if (await codeSanitizeCached(code, key, hit, 8000)) continue;
        }
      } catch (x) {}
      try {
        const mu = updMirrorUrl(key, true);
        let done = false;
        if (mu) {
          try {
            const rm = await fetch(mu, { cache: 'reload' });
            if (rm && rm.ok) done = await streamValidatePut(code, key, rm, 8000);
          } catch (x) {}
        }
        if (!done) {
          const res = await fetch(key, { cache: 'reload' });
          if (res && res.ok) await streamValidatePut(code, key, res, 8000);
        }
      } catch (x) {}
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
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cs && cs.length) {
      /* 优先交给顶层站内页面；活着时只走 postMessage，不再写 IDB 待取——旧写法无条件落账，
         页面活着也留下一枚 3 分钟内有效的点击标记，刷新/重开后被当冷启动点击再路由一次 */
      const c = cs.find((x) => x && x.url && x.url.indexOf(location.origin) === 0) || cs[0];
      let sent = false;
      try { await c.focus(); } catch (x) {}
      try { c.postMessage({ type: 'MOCHI_NOTIFY_CLICK', tag: tag }); sent = true; } catch (x) {}
      if (sent) return;
    }
    /* 站内没有活页面：先落待取点击标记再开新窗，开机后由 notifyPendingClick 取走一次即删 */
    if (tag) { try { await bgIdbSet('__notify-click', JSON.stringify({ tag: tag, ts: Date.now() })); } catch (x0) {} }
    try {
      await self.clients.openWindow('./');
    } catch (x) {}
  })());
});

// 进聊天 / 打开信箱后，把对应会话留在通知栏的系统通知收掉（2026-12-24，yanio 同口径）。
// 标签格式 nk|kind|cid|ts：没有 data 的旧通知从 tag 解析；带 before 水位只清这之前发出的。
self.addEventListener('message', (e) => {
  const d = (e && e.data) || {};
  if (d.type !== 'MOCHI_NOTIFY_CLEAR') return;
  const kind = String(d.kind || '');
  const cid = String(d.cid || '');
  const before = Math.max(0, Number(d.before) || 0);
  e.waitUntil((async () => {
    if (!self.registration || typeof self.registration.getNotifications !== 'function') return;
    const list = await self.registration.getNotifications();
    await Promise.all((list || []).map((n) => {
      if (!n) return;
      const tag = String(n.tag || '');
      const nd = (n.data && typeof n.data === 'object') ? n.data : {};
      let nk = String(nd.kind || '');
      let ncid = String(nd.cid || '');
      if (!nk || !ncid) {
        const p = tag.split('|');
        if (p[0] === 'nk' && p.length >= 4) { if (!nk) nk = p[1]; if (!ncid) ncid = p[2]; }
      }
      if (kind && nk !== kind) return;
      if (cid && ncid !== cid) return;
      if (!kind && !cid) return;
      const at = Number(nd.at) || 0;
      if (before > 0 && at && at > before) return;
      try { n.close(); } catch (x) {}
    }));
  })().catch(() => {}));
});

// 用户手动划掉 / 关闭了系统通知：通知页面重置该会话的合并计数。
self.addEventListener('notificationclose', (e) => {
  const tag = (e.notification && e.notification.tag) || '';
  if (!tag) return;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    (cs || []).forEach((c) => {
      try { c.postMessage({ type: 'MOCHI_NOTIFY_CLOSED', tag: tag }); } catch (x) {}
    });
  }).catch(() => {}));
});
