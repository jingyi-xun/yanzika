// 本件由 tools/assemble.py 生成·勿手改：首屏 JS 分片（进这一页那一刻才取），源＝js/ 那些拆分件
function _rhNum(v) { return Math.max(0, Math.min(100, Number(v) || 0)); }
function _rhPct(v) {
const n = Math.round(_rhNum(v) * 10) / 10;
return (n % 1 === 0 ? n.toFixed(0) : n.toFixed(1)) + '%';
}
function _rhMul(v) { return String(Math.round((Number(v) || 1) * 100) / 100); }
function _rhFamOf(cid, key) {
const en = (data.cjian && data.cjian.by) ? data.cjian.by[cid] : null;
if (!en || !key) return '';
const k = (typeof _cjDoKeyOf === 'function') ? _cjDoKeyOf(en) : '';
const d = (k && typeof CJ_DO !== 'undefined') ? CJ_DO[k] : null;
return (d && !d.flat && d.label) ? d.label : '';
}
function _rhNameOf(cid, c) {
if (c && c.kind === 'group') return c.name || '这个群';
try { if (typeof chatPartnerNameOf === 'function') return chatPartnerNameOf(cid) || (c && c.name) || 'TA'; } catch (e) {}
return (c && c.name) || 'TA';
}
function _rhLiveData() {
const cid = data.activeChat;
if (!cid) return null;
const c = (data.contacts || []).find(x => x && x.id === cid) || null;
const isGroup = !!(c && c.kind === 'group');
const bh = (cid === data.activeChat)
? (data.behavior || (data.chatSettings && data.chatSettings[cid]) || defaults.behavior || {})
: ((data.chatSettings && data.chatSettings[cid]) || defaults.behavior || {});
const D = (typeof defaults !== 'undefined' && defaults.behavior) ? defaults.behavior : {};
const baseRn = _rhNum(bh.rnProb != null ? bh.rnProb : D.rnProb);
const baseStray = _rhNum(bh.strayProb != null ? bh.strayProb : D.strayProb);
const rnOn = bh.rnOn !== false;
const strayOn = bh.strayOn !== false;
const byState = bh.rnByState !== false;
const mul = (byState && typeof cjActivityNrMul === 'function') ? cjActivityNrMul(cid, bh) : 1;
const effRn = _rhNum(baseRn * mul);
const actKey = (typeof _cjActOf === 'function') ? _cjActOf(cid) : '';
const actLabel = (actKey && typeof CJ_ACTIVITY !== 'undefined' && CJ_ACTIVITY[actKey]) ? CJ_ACTIVITY[actKey].label : '';
const pStray = strayOn ? baseStray / 100 : 0;
const pRn = rnOn ? effRn / 100 : 0;
const total = (1 - (1 - pStray) * (1 - pRn)) * 100;
return { cid, c, isGroup, baseRn, baseStray, rnOn, strayOn, byState, mul, effRn, actKey, actLabel, fam: _rhFamOf(cid, actKey), total };
}
function _rhFamTableHTML(base0) {
if (typeof CJ_DO === 'undefined' || typeof CJ_ACTIVITY === 'undefined') return '';
const base = _rhNum(base0) || 20;
const head = `<div class="rh-tr rh-th" role="row"><span>TA 在做什么</span><span>族倍率</span><span>你填 ${base} 时</span></div>`;
let out = '';
Object.keys(CJ_ACTIVITY).forEach(act => {
const fams = Object.keys(CJ_DO).filter(k => (CJ_DO[k].a || []).indexOf(act) >= 0);
if (!fams.length) return;
const b = (typeof CJ_ACTIVITY_NR !== 'undefined' && CJ_ACTIVITY_NR[act] > 0) ? CJ_ACTIVITY_NR[act] : 1;
const flat = fams.length === 1 && CJ_DO[fams[0]].flat;
const ps = fams.map(k => base * b * (Number(CJ_DO[k].nr) || 1));
const lo = _rhPct(Math.min.apply(null, ps)), hi = _rhPct(Math.max.apply(null, ps));
out += `<div class="rh-tr rh-grp" role="row"><span>${escapeHTML(CJ_ACTIVITY[act].label)} · ×${_rhMul(b)}</span><span>${flat ? '不分族' : fams.length + ' 族'}</span><span>${lo === hi ? lo : lo + '–' + hi}</span></div>`;
if (flat) return;
fams.forEach((k, i) => {
const d = CJ_DO[k];
out += `<div class="rh-tr rh-sub" role="row"><span>${escapeHTML(d.label)}</span><span>×${_rhMul(d.nr)}</span><span>${_rhPct(ps[i])}</span><span class="rh-say">${escapeHTML(d.say || '')}</span></div>`;
});
});
return out ? head + out : '';
}
function renderReplyHelp() {
const box = document.getElementById('rhLive');
if (!box) return;
const famBox = document.getElementById('rhFamTable');
if (famBox) famBox.innerHTML = _rhFamTableHTML(20);
const d = _rhLiveData();
if (!d) { box.innerHTML = ''; box.hidden = true; return; }
box.hidden = false;
const who = escapeHTML(_rhNameOf(d.cid, d.c));
const swTxt = !d.rnOn && !d.strayOn ? '两枚都关着'
: !d.rnOn ? '「已读不回」关着'
: !d.strayOn ? '「话没挤过来」关着'
: '两枚都开着';
const go = '<button type="button" class="rh-go" data-rh-go>去「回复节奏」调整</button>';
if (d.isGroup) {
box.innerHTML = `
      <div class="rh-live-top"><span class="rh-live-kicker">此刻这一本 · 群聊</span><span class="rh-live-who">${who}</span></div>
      <p class="rh-live-main">群聊里「已读不回」按<b>每位成员各自</b>的档抽；「话没挤过来」这一枚在群聊里不抽。</p>
      <div class="rh-live-rows">
        <div class="rh-live-row"><span>本群底座（没单独设过的成员跟随这里）</span><b>${_rhPct(d.baseRn)}</b></div>
        <div class="rh-live-row"><span>「允许已读不回」</span><b>${d.rnOn ? '开' : '关'}</b></div>
        <div class="rh-live-row"><span>「按此刻在做什么浮动」</span><b>${d.byState ? '开 · 每位成员按各自状态' : '关'}</b></div>
      </div>
      <p class="rh-live-note">每位成员点进自己的单聊还能单独设；这一页显示的是本群这份底座。</p>
      ${go}`;
return;
}
let stateLine;
if (!d.byState) stateLine = '随状态浮动已关（×1）';
else if (!d.actKey) stateLine = '读不到 TA 此刻在做什么（×1）';
else stateLine = '此刻：' + d.actLabel + (d.fam ? ' · ' + d.fam : '') + '（×' + _rhMul(d.mul) + '）';
const main = (d.rnOn || d.strayOn)
? `按现在的设置，这一轮大约 <b>${_rhPct(d.total)}</b> 不会给你正文。`
: '两枚都关着：每一轮都会给你正文。';
box.innerHTML = `
    <div class="rh-live-top"><span class="rh-live-kicker">此刻这一本</span><span class="rh-live-who">${who}</span></div>
    <p class="rh-live-main">${main}</p>
    <div class="rh-live-rows">
      <div class="rh-live-row"><span>话没挤过来</span><b>${_rhPct(d.baseStray)}${d.strayOn ? '' : '（已关）'}</b></div>
      <div class="rh-live-row"><span>已读不回</span><b>${_rhPct(d.baseRn)} × ${_rhMul(d.mul)} = ${_rhPct(d.effRn)}${d.rnOn ? '' : '（已关）'}</b></div>
      <div class="rh-live-row"><span>TA 此刻</span><b>${escapeHTML(stateLine)}</b></div>
      <div class="rh-live-row"><span>两枚开关</span><b>${swTxt}</b></div>
    </div>
    <p class="rh-live-note">这个数只代表此刻；TA 的状态每 8–25 分钟变一次，换一程就重新算。连发很多条不会把上面的数变小，原因见下面「为什么连发十几条」。</p>
    ${go}`;
}
function _replyHelpGoMate() {
if (typeof showView === 'function') showView('mate');
const openSpeed = () => {
const card = document.querySelector('#mateView .setting-card[data-fold="speed"]');
if (!card) return false;
if (card.classList.contains('open')) return true;
card.classList.add('open');
try { card.scrollIntoView({ block: 'start' }); } catch (e) {}
return true;
};
setTimeout(openSpeed, 120);
setTimeout(() => {
const card = document.querySelector('#mateView .setting-card[data-fold="speed"]');
if (card && !card.classList.contains('open')) openSpeed();
}, 420);
}
function _rhBind() {
const v = document.getElementById('replyHelpView');
if (!v) return;
if (v.dataset.rhBound === '1') return;
v.dataset.rhBound = '1';
v.addEventListener('click', e => {
if (!e.target.closest('[data-rh-go]')) return;
_replyHelpGoMate();
});
}
if (typeof shellBind === 'function') shellBind('replyHelpView', _rhBind);
_rhBind();
var _diagRenderLock = false;
function renderDiag() {
if (_diagRenderLock) return;
_diagRenderLock = true;
requestAnimationFrame(() => { _diagRenderLock = false; });
const out = $('#diagOutput');
if (out) out.textContent = getDiagnosticInfo();
}
function startFPSMeasure() {
if (window._diagFPSMeasuring) return;
window._diagFPSMeasuring = true;
let frames = 0;
const start = performance.now();
(function tick() {
frames++;
if (performance.now() - start < 1000) requestAnimationFrame(tick);
else {
window._diagFPS = frames;
window._diagFPSAt = Date.now();
window._diagFPSMeasuring = false;
renderDiag();
}
})();
}
function diagFitWidth(innerW, vvW, scale) {
const sc = Number(scale) || 1;
const w = Number(vvW) || 0;
return (sc < 0.99 && w > 0) ? Math.round(w * sc) : (Number(innerW) || 0);
}
function iosFitInp() {
const d = document, de = d.documentElement, b = d.body;
const vv = window.visualViewport, fit = window.__iosFit || null;
const innerH = window.innerHeight, innerW = window.innerWidth;
const fitW = diagFitWidth(innerW, vv && vv.width, vv && vv.scale);
const wide = [];
let wideTotal = 0;
const _docOverY0 = de.scrollHeight - de.clientHeight;
const _docOverX0 = de.scrollWidth - de.clientWidth;
const _vvScale0 = vv ? (vv.scale || 1) : 1;
const _needWideScan = fitW > 0 && (_docOverX0 > 2 || _docOverY0 > 2 ||
Math.abs(_vvScale0 - 1) > 0.01 || Math.abs(fitW - innerW) > 2);
try {
if (_needWideScan) {
const shEl = d.querySelector('.app-shell');
const shq = shEl ? shEl.getBoundingClientRect() : null;
const shL = shq ? shq.left : -9, shR = shq ? shq.right : -9;
const iwNow = window.innerWidth || 0;
const all = b.querySelectorAll('main,section,div,input,textarea,button,img,table,pre,svg');
wideTotal = all.length;
const lim = Math.min(all.length, 8000);
for (let i = 0; i < lim; i++) {
const el = all[i];
const r = el.getBoundingClientRect();
if (r.width > 0 && r.right > fitW + 1) {
const full = (shR > 0 && Math.abs(r.left - shL) <= 2 && Math.abs(r.right - shR) <= 2) ||
(iwNow > 0 && r.left <= 2 && Math.abs(r.right - iwNow) <= 2);
if (!full) {
wide.push((el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '') + ' 超宽' + Math.round(r.right - fitW) + 'px'));
if (wide.length >= 3) break;
}
}
}
}
} catch (e) {}
const small = [];
try {
const eds = b.querySelectorAll('input,textarea');
for (let i = 0; i < eds.length && i < 200; i++) {
const el = eds[i], t = (el.getAttribute('type') || '').toLowerCase();
if (['checkbox', 'radio', 'range', 'file', 'color', 'button', 'submit', 'reset', 'hidden', 'image'].indexOf(t) >= 0) continue;
const r = el.getBoundingClientRect();
if (r.width < 2 || r.height < 2) continue;
const fs = parseFloat(getComputedStyle(el).fontSize) || 0;
if (fs > 0 && fs < 16) small.push(((el.id ? '#' + el.id : el.className ? '.' + String(el.className).split(' ')[0] : el.tagName.toLowerCase())) + '=' + fs + 'px');
}
} catch (e) {}
const shell = d.querySelector('.app-shell'), sr = shell ? shell.getBoundingClientRect() : null;
let shellHidden = false;
try { shellHidden = !!shell && getComputedStyle(shell).display === 'none'; } catch (e) {}
let cvLeft = 0;
try {
d.querySelectorAll('.view').forEach(v => {
try { if (getComputedStyle(v).contentVisibility === 'auto') cvLeft++; } catch (e) {}
});
} catch (e) {}
return {
uaIOS: /iPhone|iPad|iPod/.test(String(navigator.userAgent || '')),
pin: de.classList.contains('ios-pin'), forced: !!(fit && fit.forced),
edge: window.__kbEdge || null,
edgeSaved: (() => { try { return JSON.parse(localStorage.getItem('ordinal-kb-edge') || 'null'); } catch (e) { return null; } })(),
fsPage: (() => { try { return !!(document.fullscreenElement || document.webkitFullscreenElement); } catch (e) { return false; } })(),
offValve: /[?&]iosfit=off\b/.test(String(location.search || '')),
kbFixOff: b.dataset.kbFix === 'off',
fit: fit, kb: !!(fit && fit.kb),
scale: _vvScale0, vvH: vv ? Math.round(vv.height) : 0,
dy: vv ? Math.round(vv.offsetTop || 0) : 0,
innerH: innerH, innerW: innerW,
docOverY: _docOverY0, docOverX: _docOverX0,
shellBottom: sr ? Math.round(sr.bottom) : 0, shellH: sr ? Math.round(sr.height) : 0, shellHidden: shellHidden,
wide: wide, small: small, cvLeft: cvLeft,
fitW: fitW, wideTotal: wideTotal, wideTrunc: wideTotal > 8000,
last: fit ? fit.last : null, log: fit ? (fit.log || []) : [],
kbRec: (window.__kbRec && typeof window.__kbRec.dump === 'function') ? window.__kbRec.dump() : null
};
}
function iosFitJudge(inp) {
const F = [];
const add = (ok, name, detail) => F.push({ ok: !!ok, name: name, detail: detail || '' });
if (!inp.uaIOS) add(true, 'iOS 硬化闸门', '非 iOS，本段判据只作参考');
else add(inp.pin, 'iOS 硬化闸门', inp.pin
? '在位' + (inp.forced ? '（?iosfit=force 试跑）' : '') + '：钉文档∶16px 地板∶.view 退出跳过渲染' + (inp.kbFixOff ? '；但 body[data-kbFix=off] 开着（#361 那把人工退路＝不压壳也不捞框）' : '')
: '未挂载——' + (inp.offValve ? '地址栏带了 iosfit=off' : '地址栏并没有带 iosfit=off＝闸门件没跑起来，多半是缓存里那份旧产物（先看开屏公告那一行版号）') + '，下面那些 ✗ 都是「本来就没开」不是「开了坏」');
const wideSay = (inp.wide && inp.wide.length)
? '；横向越界元素：' + inp.wide.join(' · ') + (inp.wideTrunc ? '（这一页共 ' + inp.wideTotal + ' 枚，只量了前 8000 枚）' : '')
: '';
const over = Math.max(inp.docOverY, inp.docOverX);
add(over <= 2, '整页可拖余量', over <= 2 ? '文档＝布局口（纵向 ' + inp.docOverY + 'px∶横向 ' + inp.docOverX + 'px）'
: '纵向 +' + inp.docOverY + 'px∶横向 +' + inp.docOverX + 'px → 整页可被拖着滚出可视区' + wideSay);
const scaled = Math.abs(inp.scale - 1) > 0.01;
const _gest = inp.fit ? (inp.fit.gestN || 0) : 0;
const _leafSay = (!inp.wide || !inp.wide.length) ? ('；全文没有一枚伸出壳外的元素＝不是内容溢出，更像'
+ (_gest > 0 ? '双指缩小（本会话捏合 ' + _gest + ' 次；双指捏回 1 倍即可，本版起会自动拦并弹回）'
: '双指缩小或上一会话留下的卡死比例（本会话没录到捏合手势）；更新后重开一次再看这一行——复位后又自己缩回去＝真溢出，请把卡顿最明显的那一页开着再抄一张')) : '';
add(!scaled, '页面缩放 scale', !scaled ? '1.00（无自动放大∶无双指缩放）'
: inp.scale.toFixed(2) + ' → ' + (inp.scale > 1 ? '页面被放大（iOS 对 <16px 输入框聚焦的强制放大／用户双指），_vvApply 按 #435 那把闸不补偿' : '页面被缩小（典型成因＝内容横向溢出，iOS 缩到能装下）' + wideSay + _leafSay));
add(!inp.small.length, '输入框 16px 地板', inp.small.length ? inp.small.length + ' 枚可见可编辑控件字号 <16px（iOS 聚焦即整页放大）：' + inp.small.slice(0, 3).join(' · ') : '无一枚 <16px');
add(true, '键盘在场', inp.kb ? ('开着：可视带 ' + inp.vvH + 'px（布局口 ' + inp.innerH + 'px，差 ' + (inp.innerH - inp.vvH) + 'px）∶视觉口平移 ' + inp.dy + 'px') : '收起（可视带＝布局口 ' + inp.innerH + 'px）');
if (inp.kb) {
const gap = Math.abs(inp.shellBottom - (inp.dy + inp.vvH));
add(gap <= 24, '壳与可视带贴合', gap <= 24 ? '壳底边＝带底边（差 ' + gap + 'px）' : '差 ' + gap + 'px → 壳没跟着可视带走（补偿未生效或被摘）');
} else add(true, '壳与可视带贴合', '键盘收起，不判');
const L = inp.last;
if (!L) add(true, '焦点框可视带', '未采到（本机这一轮没聚焦过可编辑控件，或聊天输入栏那一面归 _vvApply 压壳管）');
else if (L.inside) add(true, '焦点框可视带', (L.id ? '#' + L.id : L.cls || '框') + ' 在带内' + (L.moved ? '（捞过 ' + L.moved + 'px）' : '（无需捞）'));
else if (L.noScroller) add(true, '焦点框可视带', (L.id ? '#' + L.id : L.cls || '框') + ' 不在滚动容器里→位置交给压壳那一段（壳底边看 ⑥ 那行）');
else add(false, '焦点框可视带', (L.id ? '#' + L.id : L.cls || '框') + ' 被挤出带外 ' + L.out + 'px（带 ' + L.band + '∶框 ' + L.box + '∶scale ' + L.scale + '）');
if (!inp.kb) {
if (inp.shellHidden || !inp.shellH) add(true, 'dvh 与布局口', '壳还没上屏（0 高' + (inp.shellHidden ? '·display:none' : '') + '：开屏公告那一帧，或初始化没跑起来）→ 不判；在桌面上点「刷新」重算这一屏');
else {
const d2 = Math.abs(inp.shellH - inp.innerH);
add(d2 <= 4, 'dvh 与布局口', d2 <= 4 ? '同数（' + inp.shellH + 'px）' : '差 ' + d2 + 'px → 壳高与可视区不等（地址栏收放中／残留），这一族正是抖的来源');
}
} else add(true, 'dvh 与布局口', '键盘开着，不判');
add(inp.cvLeft === 0 || !inp.pin, '.view 跳过渲染', inp.cvLeft === 0 ? '全部已退出（#004·#316 那一族在 iOS 上收干净）'
: inp.cvLeft + ' 面还挂着 auto（#359 那条几何契约靠 contain，不靠它）');
const edgeOpen = (() => {
const lg = (inp.log || []).slice().reverse().find(e => e.kb && e.gap != null);
if (lg) return lg;
const e = inp.edge;
return e && e.kb && e.gap != null ? e : null;
})();
const edgeSavedOpen = (() => {
const s = inp.edgeSaved && inp.edgeSaved.open;
return s && s.kb && s.gap != null ? s : null;
})();
const edgeUse = edgeOpen || edgeSavedOpen;
if (!edgeUse) add(true, '输入栏与可视带底', '本轮未采到（没弹过键盘＝无沿可记，这一行不是故障）');
else {
const g = Math.round(edgeUse.gap);
const buried = g < -2;
const ghost = (edgeUse.compB === 0 && edgeUse.rowB === 0);
const ageMin = edgeUse.t ? Math.max(0, Math.round((Date.now() - edgeUse.t) / 60000)) : null;
const stale = ageMin != null && ageMin > 30;
const ageTxt = ageMin != null ? '（' + (ageMin >= 1 ? ageMin + ' 分钟前' : '刚刚') + '记的现场）' : '';
const geo = '；现场：底内距 ' + (edgeUse.pad != null ? edgeUse.pad : '未记') + '∶布局口 ' + (edgeUse.ih != null ? edgeUse.ih + 'px' : '未记') +
'∶视觉口 ' + (edgeUse.vvH != null ? edgeUse.vvH + 'px' : '未记') + '∶壳补偿 ' + (edgeUse.sh || '无') +
(edgeUse.tf && edgeUse.tf !== '0px' ? '∶输入栏被「栏位位置」挪过 ' + edgeUse.tf : '');
if (ghost) add(true, '输入栏与可视带底', (edgeOpen ? '' : '上一轮·') + ageTxt + '那一刻聊天输入栏不在屏上（键盘开在别的页／输入栏 hidden），这枚读数不作数；要看真实 gap 请在聊天页开着键盘导诊断' + geo);
else if (stale) add(true, '输入栏与可视带底', (edgeOpen ? '' : '上一轮·') + ageTxt + '现场太久只摆数不判：差 ' + g + 'px' + geo);
else add(!buried && g <= 12, '输入栏与可视带底', (edgeOpen ? '' : '上一轮·') + (buried ? '底边越出可视带 ' + (-g) + 'px → 这一条栏被截在带子外面（核对键盘沿的壳高、平移与视图滚动）' : g <= 12 ? '差 ' + g + 'px（贴着可视带底）' : '差 ' + g + 'px → 输入栏与键盘之间那条带子') + geo);
}
const R = inp.kbRec;
if (!R) add(true, '键盘逐帧', '本轮未采到（不是 iOS 真机，或这一轮还没在输入框里打过字）——要现场就在聊天页点开键盘打两个字，再回这一页');
else add(true, '键盘逐帧', R.n + ' 帧／' + R.span + 'ms：可视带 ' + R.vvMin + '~' + R.vvMax + 'px（翻面 ' + R.vvFlip + ' 次）· 视觉口平移峰 ' + R.topMax + 'px · 壳高翻面 ' + R.shFlip + ' 次'
+ (R.preDocMax || R.preShMax ? ' · 补偿前文档/壳被滚 ' + R.preDocMax + '/' + R.preShMax + 'px' : '') + '（原始逐帧读数在正文末行）');
return F;
}
function iosFitLines() {
let inp = null, F = [];
try { inp = iosFitInp(); F = iosFitJudge(inp); } catch (e) { return ['✗ 判定器出错：' + String((e && e.message) || e)]; }
const L = F.map(f => (f.ok ? '✓ ' : '✗ ') + f.name + (f.detail ? '：' + f.detail : ''));
const log = (inp && inp.log) || [];
L.push(log.length ? '键盘沿（最近 6 条）：' + log.slice(-6).map(e => new Date(e.t).toLocaleTimeString('zh-CN') + (e.kb ? ' 开→' + e.h + 'px' : ' 收') + (e.dy ? '∥平移' + e.dy : '')).join(' · ') : '键盘沿：本轮未采到（没弹过键盘＝无沿可记，这一行不是故障）');
const e = inp && inp.edge;
let _lrSay = '';
if (e && typeof e.icb === 'number') {
_lrSay = '∶ICB ' + e.icb + 'px' + (typeof e.icbBase === 'number' && e.icbBase > 0 ? '（基线 ' + e.icbBase + 'px）' : '') + '∶带底 ' + (e.bandB != null ? e.bandB + 'px' : '未记') +
(e.panned ? '（已平移' + (e.bandTop != null ? ' ' + e.bandTop + 'px' : '') + '）' : '') +
(e.icbShrunk ? '∶包含块随键盘缩' : '∶包含块没缩');
}
L.push(e ? ('键盘沿·输入栏到带底：' + (e.kb ? '键盘开着' : '键盘收起') + ' → ' + (e.gap != null ? e.gap + 'px' : '未记') +
'（底内距 ' + (e.pad != null ? e.pad : '未记') + '∶布局口 ' + (e.ih != null ? e.ih + 'px' : '未记') + '∶视觉口 ' + (e.vvH != null ? e.vvH + 'px' : '未记') +
'∶壳补偿 ' + (e.sh || '无') + (typeof e.shTop === 'number' ? '∶壳顶 ' + e.shTop + 'px' : '') +
(typeof e.pkTop === 'number' ? '∶壳顶峰 ' + e.pkTop + 'px' + (e.pkTop > 0 && typeof e.pkIh === 'number' ? '（峰时布局口 ' + e.pkIh + 'px）' : '') : '') +
_lrSay + (e.mode && e.mode !== 'auto' ? '∶排障开关 ?kb=' + e.mode : '') + '）' + (e.kb ? '' : '｜收起那一沿的读数＝正常底部内距，不判'))
: '键盘沿·输入栏到带底：本轮未采到（这一轮还没弹过键盘）');
const R = inp && inp.kbRec;
if (R) {
L.push('键盘逐帧（' + R.n + ' 帧／' + R.span + 'ms）：' + R.series);
L.push('逐帧字段：t,kb,nx,vvH,vvTop,innerH,shellH,shellTop,chatTop,preDocTop,preDocLeft,preShellTop,preChatTop（t＝ms；nx=-1＝壳高没写内联；pre* ＝归零前读到的值）');
} else L.push('键盘逐帧：本轮未采到（没在 iOS 真机的输入框里打过字＝无帧可记，这一行不是故障）');
try {
const cap = (typeof window.__kbAutoCap === 'boolean') ? (window.__kbAutoCap ? '可用（VirtualKeyboard）' : '不适用') : '未挂（旧产物/非安卓）';
const pr = window.__kbAutoProbe || (() => { try { return JSON.parse(localStorage.getItem('ordinal-kb-auto') || 'null'); } catch (e) { return null; } })();
let s = '键盘叠加补路: ' + cap + ' · 现在=' + ((window.__kbAutoOvOn && window.__kbAutoOvOn()) ? '开着' : '关着');
if (pr && pr.t) {
const fm = a => a ? (a.vv + '/' + a.ih + '/ICB' + a.icb) : '?';
s += ' · 上次聚焦探针: ' + (pr.act || '?') + ' · ' + new Date(+pr.t).toLocaleTimeString('zh-CN')
+ ' · 视口 ' + fm(pr.snap) + (pr.now ? (' → ' + fm(pr.now)) : '')
+ (pr.ph ? (' · 焦点 ' + String(pr.ph).slice(0, 40)) : '') + (pr.kh != null ? (' · 键盘矩形高 ' + pr.kh) : '');
} else s += ' · 还没采到聚焦探针';
L.push(s);
} catch (e) {}
return L;
}
function diagGuardLines() {
const out = ['--- 数据落盘状态（「丢记录」类反馈先看这几行）---'];
let g = null;
try { if (typeof dataGuardState === 'function') g = dataGuardState(); } catch (e) {}
if (!g) { out.push('落盘读数: 接不上主库那道闸（dataGuardState 不在）'); return out; }
out.push('主库读取: ' + (g.readFail ? ('这一趟没读到（' + g.readFail + '）·为防盖掉已有存档，这一趟不写主库') : '正常'));
out.push('主库写入: ' + (g.writeFail ? ('写不进去（' + g.writeFail + '）·这些改动只活在内存里，关掉页面就没了') : '正常'));
if (g.readDetail) out.push('读取错误原文: ' + g.readDetail);
if (g.writeDetail) out.push('写入错误原文: ' + g.writeDetail);
if (g.writeFail) {
const mb = (n) => (typeof _dbMB === 'function' && n ? _dbMB(n) : '');
out.push('写不进的原因: ' + (g.writeCause === 'big'
? ('整份太大（约 ' + mb(g.writeBytes) + '，剔掉图片语音后那一小份约 ' + mb(g.liteBytes) + ' 写得进去）→ 去 更多→数据→存储 压小图片')
: g.writeCause === 'space' ? '这台设备不给写（配额∶空间）→ 腾空间，并在同一页申请持久存储'
: '还没量出来（档本来就不大∶或剔掉图片语音也小不了多少）'));
if (g.writeDismissed) out.push('屏上那条: 已被「知道了」收起（只本趟∶重新起页照旧说·这一格读数不受影响）');
}
out.push('工作模式: ' + (g.lsMode ? '已降级：备用副本就是唯一那一份（主库用不了）' : '正常：数据住 IndexedDB'));
out.push('备用副本: ' + (typeof lsMirrorShapeText === 'function' ? lsMirrorShapeText() : '形状读不到'));
try {
const tok = (typeof imkTokNum === 'function') ? imkTokNum(data) : -1;
let imgSay = '';
if (typeof _ckBrokenImgs === 'function') {
const ck = _ckBrokenImgs();
imgSay = ' · 图 ' + (ck.n + ck.waiting + ck.offscreen) + ' 枚：真坏 ' + ck.n
+ ' · 懒图等取图 ' + ck.waiting + ' · 没打开的视图 ' + ck.offscreen + '（后两类不算坏）'
+ (ck.bad.length ? ' · 坏的是 ' + ck.bad.join(' / ') : '');
} else {
imgSay = ' · 图片读数不可用（js/check.js 的 _ckBrokenImgs 不在包里）';
}
out.push('图片资产: ' + (tok < 0 ? '这一版没有去重层读数'
: tok === 0 ? '正常（盘上令牌全部并回了真图）'
: tok + ' 张图没读回来（盘上那张资产不在了：先按缺图显示，导出/导入时会被摘掉）')
+ imgSay);
} catch (e) {}
if (g.mirrorUntrusted) out.push('较新副本: 拒绝过一份——' + g.mirrorUntrusted);
return out;
}
function diagKaLines() {
const out = [];
try {
const p = (typeof window.__kaProbe === 'function') ? window.__kaProbe() : null;
if (!p) {
out.push('后台保活: 这一版读不到探针（__kaProbe 不在位——旧产物或 background.js 未加载）');
return out;
}
const tr = p.trans || null, au = p.audio || null, hb = p.hb || null;
const ev = p.ev || {}, dk = p.duckIn || {};
const now = Date.now();
let hbDur = 0;
if (hb) {
const end = (hb.resumed && hb.resumed >= hb.hid) ? hb.resumed : now;
hbDur = Math.max(0, Math.round((end - (hb.hid || end)) / 1000));
}
out.push('后台保活: 开关 ' + (p.keep ? '开' : '关')
+ ' · 通知 ' + (p.notify ? '开' : '关') + '/' + (p.perm || '?')
+ ' · 通道 ' + (p.chan || '?')
+ ' · 锚点 ' + (p.anchor || '无')
+ ((tr && tr.waState) ? '（WebAudio ' + tr.waState + '）' : '')
+ ' · 音频 ' + (au ? ((au.paused ? '停着' : '在响') + ' vol=' + (Math.round((Number(au.volume) || 0) * 100) / 100)) : '无元素')
+ ' · 不抢 ' + (p.noduck ? '是' : '否')
+ ' · 前台省电 ' + (p.fgQuiet ? '开' : '关') + (p.fgHold ? '（当前按住）' : '')
+ ' · 音乐让位 ' + (p.music ? '是' : '否'));
out.push('保活后台账: 页面隐藏 ' + (p.hiddenFor ? Math.round(p.hiddenFor / 1000) + 's' : '未隐藏/刚回前台')
+ ' · 本次心跳 ' + (hb ? (hb.n || 0) + ' 次 · 连续 ' + hbDur + 's' : '无')
+ ' · 历史最长后台 ' + (ev.maxHidden ? Math.round(ev.maxHidden / 1000) + 's' : '0s')
+ ' · 最近后台 ' + (ev.lastHidden ? Math.round(ev.lastHidden / 1000) + 's' : '0s')
+ ' · 被收回 ' + (ev.died || 0) + ' 次'
+ ' · 静音通道挂起 ' + (ev.fb || 0) + ' 次'
+ (dk.susp ? (' · 本趟挂起计时 ' + (dk.suspSec >= 0 ? dk.suspSec + 's' : '?')) : '')
+ (dk.fgback ? ' · 后台自救换出声通道' : ''));
out.push('保活其他: 强制媒体通道 ' + (p.forced ? '是（上一轮后台被系统收回过）' : '否')
+ ' · 前台最近动手 ' + (p.actAgo >= 0 ? p.actAgo + 's前' : '?') + '/' + (p.fgIdleMs || '?') + 's'
+ ' · 连接锚点 ' + (p.pc || 'off') + (p.pcCand ? '（候选 ' + p.pcCand + '）' : '')
+ ' · 媒体条 ' + (p.ms ? ((p.ms.metadata ? '有' : '无') + '/' + (p.ms.state || '?')) : '不支持')
+ (p.waErr ? ' · WebAudio错误 ' + p.waErr : ''));
out.push('· 读法：开关开而锚点无／音频停着且「前台省电」没按住＝没在跑；被收回>0＝这趟后台系统杀过页面；'
+ '静音通道挂起>0 且没换出声通道＝后台被系统挂起过；历史最长后台很短＝页面很快被冻结。');
} catch (e) {
out.push('后台保活: 读不到（' + String((e && e.message) || e) + '）');
}
return out;
}
function diagBlurLines() {
const out = ['--- 实时模糊（这一屏正在跑几层采样）---'];
const de = document.documentElement, b = document.body;
const gates = [];
if (de.classList.contains('ios-pin')) gates.push('iOS 常驻不糊');
if (de.classList.contains('mo-lite')) gates.push('弱机常驻不糊');
if (de.classList.contains('mo-bublite')) gates.push('气泡降级（聊天页实测掉帧）');
if (de.classList.contains('frost-lite')) gates.push('省电档（列表磨砂＝关）');
out.push('降级档: ' + (gates.length ? gates.join(' ∶ ') : '无（此刻全站都在真磨砂）'));
try {
const view = b.querySelector('.view.active') || b.querySelector('#' + (b.dataset.view || '') + 'View');
const fam = {};
let total = 0, scanned = 0;
const root = view || b;
const all = root.querySelectorAll('*');
for (let i = 0; i < all.length; i++) {
const el = all[i];
let cs;
try { cs = getComputedStyle(el); } catch (e) { continue; }
const bf = cs.backdropFilter || cs.webkitBackdropFilter || '';
if (!bf || bf === 'none') continue;
const r = el.getBoundingClientRect();
if (!(r.width > 0 && r.height > 0)) continue;
scanned++;
const key = (el.id ? '#' + el.id : (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : el.tagName.toLowerCase()));
const m = /blur\(([^)]+)\)/.exec(bf);
const rad = m ? m[1] : '?';
fam[key] = fam[key] || { n: 0, rad: rad };
fam[key].n++;
total++;
}
out.push('活动面: ' + (view ? (view.id || '（未命名）') : '（读不到，扫了整页）') + ' ∶ 在糊的元素 ' + total + ' 枚');
const keys = Object.keys(fam).sort((a, b2) => fam[b2].n - fam[a].n).slice(0, 10);
keys.forEach(k => out.push('  ' + k + ' ×' + fam[k].n + '  →  ' + fam[k].rad));
if (!total) out.push('  （此刻没有一层在采样：这一屏全是实底/半透不糊）');
} catch (e) { out.push('（模糊读数取不到：' + String((e && e.message) || e) + '）'); }
try {
const cs = getComputedStyle(b);
const _num = (v, unit) => { v = (v || '').trim(); if (!v) return '—'; return /[%a-z]/i.test(v) ? v : v + unit; };
out.push('开关: 卡片毛玻璃=' + (b.dataset.apFrost === 'on' ? '开' : '关')
+ ' ∶ 气泡磨砂=' + (b.dataset.apFrostBubble === 'on' ? '开' : '关')
+ ' ∶ 桌面壁纸=' + (b.dataset.apDesk === 'on' ? '开' : '关'));
out.push('旋钮: 磨砂强度 ' + _num(cs.getPropertyValue('--frost-blur'), 'px')
+ ' ∶ 磨砂浓度 ' + _num(cs.getPropertyValue('--frost-alpha'), '%')
+ ' ∶ 卡片浓度 ' + _num(cs.getPropertyValue('--frost-fill'), '%')
+ ' ∶ 壁纸磨砂 ' + _num(cs.getPropertyValue('--desk-ui-blur'), 'px'));
} catch (e) {}
out.push('· 读法：层数越多＝每帧要重采样越多（十几层往上，安卓上滚动就会掉帧发热）；');
out.push('  想减它：设置 → 外观 →「卡片通透」→「列表磨砂」拨到「关」＝逐条重复面一律不采样。');
return out;
}
function _diagImgKind(v) {
if (!v) return '未设置';
const s = String(v);
if (s.indexOf('data:image') === 0) return '真图（' + Math.max(1, Math.round(s.length / 1024)) + 'KB）';
if (s.indexOf('imk:') === 0) return '未读回 · 指针（图还在本机库，等续读）';
if (/^https?:/i.test(s)) return '外链';
return '其它格式';
}
function diagBeautyLines() {
const out = [];
try {
const d = (typeof data !== 'undefined' && data) || {};
const A = d.apAssets || {};
const n = k => Object.keys((A[k] && typeof A[k] === 'object') ? A[k] : {}).length;
out.push('图片去重层: ' + ((typeof imkDedupOn === 'function' && imkDedupOn())
? '已启用（大图住本机库，树里存短指针）'
: '未启用（?imk=off，或这一版没有去重层）'));
out.push('美化库份数: 背景图 ' + n('bg') + ' ∶ 气泡样式 ' + n('bub') + ' ∶ 字体样式(全站字体) ' + n('font')
+ ' ∶ 引用框 ' + n('quote') + ' ∶ 贴纸 ' + n('stk') + '（份数 > 0＝库没丢）');
let libTok = 0;
['bg', 'stk'].forEach(k => {
const m = (A[k] && typeof A[k] === 'object') ? A[k] : {};
Object.keys(m).forEach(id => {
const it = m[id];
if (it && typeof it.img === 'string' && it.img.indexOf('imk:') === 0) libTok++;
});
});
out.push('美化库未读回: ' + libTok + ' 份（背景图＋贴纸里仍是短指针的；0＝全部并回）');
const a = d.appearance || {};
out.push('桌面壁纸: ' + _diagImgKind(a.deskBg));
const cid = d.activeChat || '';
const ca = (d.chatAppearance && d.chatAppearance[cid]) || {};
out.push('聊天背景（这一位）: ' + _diagImgKind(ca.chatBg) + ' · 单人框背景: ' + _diagImgKind(ca.soloImg)
+ '（当前那档 ' + (ca.soloBg || 'plain') + '）');
let avN = 0, avTok = 0, avNone = 0;
(d.contacts || []).forEach(c => {
if (!c) return;
[c.avatar, c.chatAvatar].forEach(x => {
if (typeof x === 'string' && x) { avN++; if (x.indexOf('imk:') === 0) avTok++; }
});
if (!c.avatar) avNone++;
});
out.push('头像: ' + avN + ' 处有图（未读回 ' + avTok + '）· ' + avNone + ' 位联系人没有人形图 · 我: '
+ _diagImgKind(d.me && d.me.avatar));
let poolN = 0, poolTok = 0;
const poolOne = p => {
if (!p || !Array.isArray(p.av)) return;
poolN += p.av.length;
p.av.forEach(x => { if (typeof x === 'string' && x.indexOf('imk:') === 0) poolTok++; });
};
const av = d.avlib || {};
poolOne(av.ta); poolOne(av.me);
if (av.by && typeof av.by === 'object') Object.keys(av.by).forEach(k => poolOne(av.by[k]));
if (av.meBy && typeof av.meBy === 'object') Object.keys(av.meBy).forEach(k => poolOne(av.meBy[k]));
out.push('头像池: ' + poolN + ' 枚（未读回 ' + poolTok + '）');
const tok = (typeof imkTokNum === 'function') ? imkTokNum(d) : -1;
const pend = (typeof imkTokPending === 'function') ? imkTokPending() : -1;
out.push('待取回图片: ' + (tok < 0
? '这一版没有去重层读数'
: (tok ? tok + ' 张（后台会一枚枚续读；也可去 更多→数据→存储 点「重新取回图片」当场再试）' : '0 张（全部并回）'))
+ (pend >= 0 ? ' · 此刻队列 ' + pend + ' 枚' : ''));
out.push('· 读法：份数 > 0 而「未读回」也多＝库没丢、图还在本机库，更新后重开等它续读；份数是 0＝这一本真被清过（旧版本洗掉的，需要重新添加）。');
} catch (e) {
out.push('美化与图片层: （取不到：' + String((e && e.message) || e) + '）');
}
return out;
}
function _fxTailVerdict(arr, nav) {
if (!Array.isArray(arr) || !arr.length) return '';
let cut = arr.length;
if (nav > 0) { while (cut > 0 && arr[cut - 1] && arr[cut - 1].t >= nav) cut--; }
else { for (let i = arr.length - 1; i >= 0; i--) { if (arr[i] && arr[i].k === 'boot') { cut = i; break; } } }
for (let i = cut - 1; i >= 0; i--) {
if (!arr[i]) continue;
if (arr[i].k === 'hdone') break;
if (arr[i].k === 'hstart') return '；且上一趟关闭时那发主库写没有「落成」记录＝进程在事务落地前被冻结/discard（写侧没赶上的证据；也可能是事务落了、回调没来得及写）';
}
return '';
}
function diagFxLines() {
const out = [];
try {
if (typeof fxReadLedger !== 'function') { out.push('取证账本: 这一版没有'); return out; }
let v = (typeof fxVerdict === 'function') ? fxVerdict() : '';
v = String(v || '').split('；且上一趟关闭时')[0];
const nav = (typeof performance !== 'undefined' && (performance.timeOrigin || (performance.timing && performance.timing.navigationStart))) || 0;
const tail = _fxTailVerdict(fxReadLedger(), nav);
out.push('结论: ' + ((v || '还没有对账记录（装上这一版后开关一次 App 再看）') + (v ? tail : '')));
const arr = fxReadLedger();
out.push('最近 ' + Math.min(15, arr.length) + ' 条账（旧→新）:');
const fmt = e => {
if (e.k === 'save') return (e.ok ? '落盘成功' : '落盘失败') + ' · ' + (e.src || '?') + (e.hid ? ' · 关页/后台' : '')
+ (e.ms >= 0 ? ' · ' + e.ms + 'ms' : '') + (e.a ? ' · 新落资产 ' + e.a : '') + (e.tk ? ' · 新换令牌 ' + e.tk : '');
if (e.k === 'savefail') return '⚠ 落盘失败 · ' + (e.src || '?') + (e.hid ? ' · 关页/后台' : '');
if (e.k === 'hstart') return '关闭/切后台 → 主库写发起（镜像' + (e.mir === 1 ? '已落' : e.mir === 0 ? '没落成' : '?') + '）';
if (e.k === 'hdone') return '主库写落成' + (e.ok ? '' : '（失败）') + (e.ls ? '（LS 通道）' : '');
if (e.k === 'hidden') return '切后台/锁屏';
if (e.k === 'visible') return '回前台';
if (e.k === 'pagehide') return '离开页面';
if (e.k === 'pageshow') return e.disc ? '⚠ 系统曾 discard 本页（上一趟是被系统杀的）' : (e.bfc ? 'bfcache 恢复' : '回前台(pageshow)');
if (e.k === 'boot') return '开机对账: 盘上资产 ' + e.aAll + ' · 树里令牌 ' + e.tok + ' · 缺 ' + e.miss
+ ' · 占用 ' + (e.use >= 0 ? e.use + 'MB' : '?') + ' · 配额 ' + (e.quota >= 0 ? e.quota + 'MB' : '?')
+ ' · ' + (e.per === 1 ? '已拿到「不自动清」承诺' : e.per === 0 ? '⚠ 没拿到「不自动清」承诺' : '?');
if (e.k === 'resume-done') return '后台续读收齐';
if (e.k === 'verdict') return String(e.v || '');
return '';
};
for (const e of arr.slice(-15)) {
const t = new Date(e.t).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
out.push('  ' + t + ' · ' + fmt(e));
}
} catch (e) {
out.push('取证账本: 读不到（' + String((e && e.message) || e) + '）');
}
return out;
}
function getDiagnosticInfo() {
const d = data || {};
const canvas = document.createElement('canvas');
const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
let gpuInfo = '未知';
if (gl) {
const ext = gl.getExtension('WEBGL_debug_renderer_info');
if (ext) {
gpuInfo = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '未知';
} else {
gpuInfo = gl.getParameter(gl.RENDERER) || '未知';
}
}
const ua = navigator.userAgent;
const platform = navigator.platform || '未知';
const language = navigator.language || navigator.userLanguage || '未知';
const languages = (navigator.languages || [language]).join(', ');
const uaParsed = (() => {
const r = { device: '未知', os: '未知', browser: '未知', version: '', webview: false };
if (/iPhone|iPad|iPod/.test(ua)) {
r.os = 'iOS ' + (ua.match(/OS (\d+[_\.]\d+(?:[_\.]\d+)?)/)?.[1]?.replace(/_/g, '.') || '');
r.device = /iPad/.test(ua) ? 'iPad' : /iPod/.test(ua) ? 'iPod' : 'iPhone';
} else if (/Android/.test(ua)) {
r.os = 'Android ' + (ua.match(/Android (\d+(?:\.\d+)?)/)?.[1] || '');
r.device = (ua.match(/;\s*([^;)]+?)\s*Build\//)?.[1] || 'Android设备').trim();
} else if (/Windows NT/.test(ua)) {
const v = ua.match(/Windows NT (\d+\.\d+)/)?.[1];
r.os = 'Windows ' + (v === '10.0' ? '10/11' : v || '');
} else if (/Mac OS X/.test(ua)) {
r.os = 'macOS ' + (ua.match(/Mac OS X (\d+_\d+(?:_\d+)?)/)?.[1]?.replace(/_/g, '.') || '');
} else if (/Linux/.test(ua)) {
r.os = 'Linux';
}
if (/CriOS\/(\d+)/.test(ua)) { r.browser = 'Chrome iOS'; r.version = ua.match(/CriOS\/(\d+(?:\.\d+)?)/)?.[1] || ''; }
else if (/FxiOS\/(\d+)/.test(ua)) { r.browser = 'Firefox iOS'; r.version = ua.match(/FxiOS\/(\d+(?:\.\d+)?)/)?.[1] || ''; }
else if (/EdgiOS\/(\d+)/.test(ua)) { r.browser = 'Edge iOS'; r.version = ua.match(/EdgiOS\/(\d+(?:\.\d+)?)/)?.[1] || ''; }
else if (/Edg\/(\d+)/.test(ua)) { r.browser = 'Edge'; r.version = ua.match(/Edg\/(\d+(?:\.\d+)?)/)?.[1] || ''; }
else if (/Firefox\/(\d+)/.test(ua)) { r.browser = 'Firefox'; r.version = ua.match(/Firefox\/(\d+(?:\.\d+)?)/)?.[1] || ''; }
else if (/Chrome\/(\d+)/.test(ua)) { r.browser = 'Chrome'; r.version = ua.match(/Chrome\/(\d+(?:\.\d+)?)/)?.[1] || ''; }
else if (/Safari\/(\d+)/.test(ua)) { r.browser = 'Safari'; r.version = ua.match(/Version\/(\d+(?:\.\d+)?)/)?.[1] || ua.match(/Safari\/(\d+)/)?.[1] || ''; }
r.webview = /; wv\)/.test(ua) || /WebView/.test(ua) || (r.browser === 'Chrome' && !/Safari\//.test(ua));
return r;
})();
const uaData = navigator.userAgentData;
const uaDataStr = uaData ? `${uaData.platform || '?'} / ${(uaData.brands || []).map(b => `${b.brand}=${b.version}`).join(', ')}` : '不支持';
const orientation = screen.orientation ? screen.orientation.type : '未知';
const angle = screen.orientation ? (screen.orientation.angle || '?') : '?';
const darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? '深色' : '浅色';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? '启用' : '未启用';
const reducedTransparency = window.matchMedia('(prefers-reduced-transparency: reduce)').matches ? '启用' : '未启用';
const pointerMQ = window.matchMedia('(pointer: coarse)').matches ? 'coarse(触摸)'
: window.matchMedia('(pointer: fine)').matches ? 'fine(精确)' : 'none';
const hoverMQ = window.matchMedia('(hover: none)').matches ? 'none(无悬停)'
: window.matchMedia('(hover: hover)').matches ? 'hover(可悬停)' : '未知';
const forcedColors = window.matchMedia('(forced-colors: active)').matches ? '启用' : '未启用';
const invertedColors = window.matchMedia('(inverted-colors: inverted)').matches ? '反色' : '正常';
const cssTests = {
'container-queries': CSS.supports('container-type: inline-size'),
':has()': CSS.supports('selector(:has(*))'),
'aspect-ratio': CSS.supports('aspect-ratio: 1'),
'grid': CSS.supports('display: grid'),
'flexbox': CSS.supports('display: flex'),
'css-grid': CSS.supports('display: grid'),
'subgrid': CSS.supports('grid-template-rows: subgrid'),
'calc()': CSS.supports('width: calc(1px + 1px)'),
'var()': CSS.supports('color: var(--x)'),
'overscroll-behavior': CSS.supports('overscroll-behavior: contain'),
'scroll-behavior:smooth': CSS.supports('scroll-behavior: smooth'),
'touch-action:manipulation': CSS.supports('touch-action: manipulation'),
'-webkit-fill-available': CSS.supports('width: -webkit-fill-available'),
'dvh/svh/lvh': CSS.supports('height: 100dvh') && CSS.supports('height: 100svh') && CSS.supports('height: 100lvh'),
};
const webkitTests = (() => {
const el = document.createElement('div');
el.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;';
document.body.appendChild(el);
const r = {};
el.style.webkitOverflowScrolling = 'touch';
r['-webkit-overflow-scrolling:touch'] = el.style.webkitOverflowScrolling === 'touch' ? '支持' : '不支持';
el.style.webkitTapHighlightColor = 'transparent';
r['-webkit-tap-highlight-color'] = el.style.webkitTapHighlightColor === 'transparent' ? '支持' : '不支持';
el.style.webkitTextSizeAdjust = '100%';
r['-webkit-text-size-adjust'] = el.style.webkitTextSizeAdjust === '100%' ? '支持' : '不支持';
document.body.removeChild(el);
return r;
})();
const isInFrame = window !== window.top;
const isInIframe = !!window.frameElement;
const isPWA = !!window.matchMedia('(display-mode: standalone)').matches;
const isFullscreen = !!window.matchMedia('(display-mode: fullscreen)').matches;
const isMinimalUI = !!window.matchMedia('(display-mode: minimal-ui)').matches;
const referrer = document.referrer || '(直接访问)';
const currentUrl = location.href;
const iosStandalone = navigator.standalone === true ? '是(主屏)' : '否';
const appleMeta = document.querySelector('meta[name="apple-mobile-web-app-capable"]')?.content || '未设置';
const hardwareConcurrency = navigator.hardwareConcurrency || '未知';
const touchPoints = navigator.maxTouchPoints;
const errorList = diagReadErrs().slice(-5);
const errorCount = diagReadErrs().length;
const scrollX = window.pageXOffset || 0;
const scrollY = window.pageYOffset || 0;
const docHeight = document.documentElement.scrollHeight;
const docClientHeight = document.documentElement.clientHeight;
const totalElements = document.querySelectorAll('*').length;
const imgCount = document.querySelectorAll('img').length;
const inputCount = document.querySelectorAll('input, textarea, select').length;
let zoomLevel = '未知';
try {
const vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
const sw = screen.width;
if (vw > 0 && sw > 0) {
zoomLevel = (sw / vw).toFixed(2) + (Math.abs(sw - vw) <= 2 ? ' (正常)' : ' ⚠️ 可能缩放');
}
} catch { zoomLevel = '检测失败'; }
const apiTests = {
'Cache API': 'caches' in window,
'BroadcastChannel': 'BroadcastChannel' in window,
'Web Animations API': 'animate' in document.documentElement,
'Share API': 'share' in navigator,
'Notifications': 'Notification' in window,
'Vibration API': 'vibrate' in navigator,
'Wake Lock API': 'wakeLock' in navigator,
'Barcode API': 'BarcodeDetector' in window,
'Face/Touch ID': 'PublicKeyCredential' in window,
'Clipboard read': !!navigator.clipboard?.readText,
'structuredClone': typeof structuredClone === 'function',
'crypto.randomUUID': !!crypto?.randomUUID,
'scheduler.postTask': !!navigator.scheduler?.postTask,
'requestIdleCallback': typeof requestIdleCallback === 'function',
'inputmode attr': (() => { const i = document.createElement('input'); i.setAttribute('inputmode', 'numeric'); return i.inputMode === 'numeric'; })(),
'enterkeyhint attr': (() => { const i = document.createElement('input'); i.setAttribute('enterkeyhint', 'go'); return i.enterKeyHint === 'go'; })(),
'DeviceMotion权限': typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function',
};
let perfData = null;
try {
const perf = performance.getEntriesByType('navigation')[0];
const t0 = perf && perf.startTime != null ? perf.startTime : 0;
if (perf) perfData = {
unload: (perf.unloadEventEnd - perf.unloadEventStart).toFixed(0) + 'ms',
redirect: (perf.redirectEnd - perf.redirectStart).toFixed(0) + 'ms',
dns: (perf.domainLookupEnd - perf.domainLookupStart).toFixed(0) + 'ms',
tcp: (perf.connectEnd - perf.connectStart).toFixed(0) + 'ms',
ttfb: (perf.responseStart - perf.requestStart).toFixed(0) + 'ms',
response: (perf.responseEnd - perf.responseStart).toFixed(0) + 'ms',
domParse: (perf.domInteractive - t0).toFixed(0) + 'ms',
load: perf.loadEventEnd ? (perf.loadEventEnd - t0).toFixed(0) + 'ms' : '尚未触发 load',
};
} catch {   }
const perfMem = performance.memory ? {
used: (performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(1) + 'MB',
total: (performance.memory.totalJSHeapSize / 1024 / 1024).toFixed(1) + 'MB',
limit: (performance.memory.jsHeapSizeLimit / 1024 / 1024).toFixed(0) + 'MB',
} : null;
let vvInfo = '不支持';
let keyboardHeight = '无';
if (typeof visualViewport !== 'undefined') {
const kh = window.innerHeight - visualViewport.height;
keyboardHeight = kh > 50 ? kh + 'px（推算值，工具栏收展可能误报）' : '无';
vvInfo = `height=${Math.round(visualViewport.height)}px offsetTop=${Math.round(visualViewport.offsetTop)}px scale=${visualViewport.scale} pageLeft=${Math.round(visualViewport.pageLeft)} pageTop=${Math.round(visualViewport.pageTop)}`;
}
const visibilityState = document.visibilityState;
let gpuAccel = '未知';
try {
if (gl) {
const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
gpuAccel = gl.getParameter(debugInfo ? debugInfo.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '未知';
} else {
gpuAccel = '不支持（无 WebGL 上下文）';
}
} catch { gpuAccel = '检测失败'; }
const isSecure = window.isSecureContext;
const protocol = location.protocol;
const viewportMeta = (() => {
const meta = document.querySelector('meta[name="viewport"]');
if (!meta) return '未找到 viewport meta';
return meta.getAttribute('content') || '(空)';
})();
const viewportFit = viewportMeta.includes('viewport-fit=cover') ? 'viewport-fit=cover ✓'
: viewportMeta.includes('viewport-fit=contain') ? 'viewport-fit=contain'
: 'viewport-fit 未设置（安全区域可能无效）';
const themeColor = document.querySelector('meta[name="theme-color"]')?.content || '未设置';
const safeArea = (() => {
const el = document.createElement('div');
el.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);visibility:hidden;';
document.body.appendChild(el);
const cs = getComputedStyle(el);
const r = `top=${cs.paddingTop} bottom=${cs.paddingBottom} left=${cs.paddingLeft} right=${cs.paddingRight}`;
document.body.removeChild(el);
return r;
})();
const vpUnits = (() => {
const units = ['vh', 'dvh', 'svh', 'lvh'];
const r = {};
units.forEach(u => {
const el = document.createElement('div');
el.style.cssText = `position:fixed;top:0;left:0;width:0;height:100${u};visibility:hidden;`;
document.body.appendChild(el);
r[u] = Math.round(el.getBoundingClientRect().height) + 'px';
document.body.removeChild(el);
});
return r;
})();
const vpVerdict = (() => {
try {
const ih = Math.round(window.innerHeight || 0), sh = Math.round(screen.height || 0), oh = Math.round(window.outerHeight || 0);
const fullH = parseFloat(vpUnits.lvh) || sh;
const gap = fullH - ih, ogap = oh - ih;
let guard = '无记录';
try {
const g = JSON.parse(localStorage.getItem('ordinal-vp-guard') || 'null');
if (g && typeof g === 'object') {
const resTxt = { seeing: '发现（等它稳）', nudge: '轻推中', 'reload?': '准备重载', reload: '已重载', ok: '已恢复', 'hold-modal': '弹层在场未动' }[g.res] || g.res;
const whyTxt = g.why === 'boot' ? '（开机即半屏）' : g.why === 'drop' ? '（矮下去没回来）' : '';
guard = resTxt + whyTxt + ' · 当时视口 ' + g.ih + 'px（最高见过 ' + g.best + 'px）· 屏幕 ' + g.scr + 'px · ' + new Date(g.t || 0).toLocaleTimeString('zh-CN');
}
} catch (e) { guard = '读不到'; }
let verdict;
if (gap >= 96 && ogap >= 96) verdict = '⚠️ 布局口比屏幕矮 ' + gap + 'px、outer 仍报满屏 → 疑似「键盘收起后视口没还原」（只能看见半屏那一族）'
+ (sh - fullH >= 96 ? '；100lvh 也矮 ' + (sh - fullH) + 'px＝浏览器 UI 全收起那档同样被压着，不是工具栏' : '');
else if (gap >= 96) verdict = '矮 ' + gap + 'px（普通网页里这是浏览器工具栏，不判）';
else verdict = '正常（差 ' + gap + 'px＝状态栏那一档）';
return [
`布局口∶网页全高(100lvh) = ${ih}∶${fullH}（差 ${gap}px）· 屏幕 ${sh} · outer ${oh} · ${verdict}`,
`视口还原守卫: ${guard}`,
];
} catch (e) { return ['布局口∶屏幕: 量不到']; }
})();
const rootFontSize = getComputedStyle(document.documentElement).fontSize;
const lsTest = (() => {
try {
const k = '__diag_test__';
localStorage.setItem(k, '1');
localStorage.removeItem(k);
return '正常';
} catch (e) { return '异常: ' + e.name; }
})();
const lsSize = (() => {
let total = 0;
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
total += k.length + (localStorage.getItem(k) || '').length;
}
} catch {}
return (total / 1024).toFixed(1) + 'KB';
})();
let fps = window._diagFPS || '';
if (fps) {
const age = window._diagFPSAt ? Math.max(0, Math.round((Date.now() - window._diagFPSAt) / 1000)) : -1;
if (age >= 0) fps = fps + '（' + (age < 60 ? age + ' 秒前' : Math.round(age / 60) + ' 分钟前') + '测' + (age > 600 ? '·可能不代表此刻' : '') + '）';
} else fps = '还没测（导出/复制时会开测，1 秒后再来一次就有）';
let swStatus = window._diagSW || '检测中…';
if (!window._diagSW && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
navigator.serviceWorker.getRegistration().then(reg => {
window._diagSW = reg ? `已注册 (${reg.scope})` : '未注册';
renderDiag();
}).catch(() => { window._diagSW = '不可用（file://）'; renderDiag(); });
} else if (!window._diagSW && !('serviceWorker' in navigator)) {
window._diagSW = '不支持';
}
let idbStatus = window._diagIDB || '检测中…';
if (!window._diagIDB) {
if (!window.indexedDB) {
window._diagIDB = '不支持';
} else {
idbStatus = '支持（需测试）';
try {
const testDB = indexedDB.open('__diag_test__', 1);
testDB.onupgradeneeded = () => testDB.result.createObjectStore('test');
testDB.onsuccess = () => {
window._diagIDB = '正常';
testDB.result.close();
indexedDB.deleteDatabase('__diag_test__');
renderDiag();
};
testDB.onerror = () => { window._diagIDB = '异常'; };
} catch { window._diagIDB = '异常'; }
}
}
let batteryInfo = window._diagBattery || '不支持（该浏览器无 getBattery 接口）';
if (!window._diagBattery && navigator.getBattery) {
navigator.getBattery().then(battery => {
const level = Math.round((battery.level || 0) * 100) + '%';
const charging = battery.charging ? '充电中 ⚡' : (battery.chargingTime === Infinity ? '未充电' : `充电剩余 ${battery.chargingTime}s`);
window._diagBattery = `电量 ${level} - ${charging}`;
renderDiag();
}).catch(() => { window._diagBattery = '读取失败'; });
}
return [
`=== 言字卡 · 诊断信息 ===`,
`生成时间: ${new Date().toLocaleString('zh-CN')}`,
``,
`--- 报修速览（与「反馈」页那段同一份）---`,
...(typeof fbMetaLines === 'function' ? fbMetaLines() : ['（读不到：反馈页那份机器信息不在这版里）']),
``,
`--- 设备信息 ---`,
`平台: ${platform}`,
`用户代理: ${ua}`,
`UA解析: ${uaParsed.device} / ${uaParsed.os} / ${uaParsed.browser} ${uaParsed.version}${uaParsed.webview ? ' [WebView]' : ''}`,
`UA Client Hints: ${uaDataStr}`,
`语言: ${language}`,
`可用语言: ${languages}`,
`CPU 核心数: ${hardwareConcurrency}`,
`触摸点数: ${touchPoints}`,
`内存 (.deviceMemory): ${navigator.deviceMemory || '不支持'}`,
``,
`--- 屏幕与视口 ---`,
`屏幕分辨率: ${screen.width} × ${screen.height}`,
`可用屏幕(avail): ${screen.availWidth} × ${screen.availHeight}`,
`outer 尺寸: ${window.outerWidth} × ${window.outerHeight}`,
`屏幕色深: ${screen.colorDepth}bit`,
`设备像素比: ${window.devicePixelRatio || '未知'}`,
`视口: ${window.innerWidth} × ${window.innerHeight}`,
`CSS可视区域: ${typeof visualViewport !== 'undefined' ? `${visualViewport.width}px × ${visualViewport.height}px` : '不支持'}`,
`根字号: ${rootFontSize}`,
`安全区域(实测): ${safeArea}`,
...topInsetLines(),
`视口单位实测: 100vh=${vpUnits.vh} 100dvh=${vpUnits.dvh} 100svh=${vpUnits.svh} 100lvh=${vpUnits.lvh}`,
...vpVerdict,
`Zoom: ${zoomLevel}`,
``,
`--- 系统偏好 ---`,
`深色模式: ${darkMode}`,
`屏幕方向: ${orientation} (${angle}°)`,
`减少动态效果: ${reducedMotion}`,
`减少透明度: ${reducedTransparency}`,
`pointer: ${pointerMQ}`,
`hover: ${hoverMQ}`,
`forced-colors: ${forcedColors}`,
`inverted-colors: ${invertedColors}`,
``,
`--- 运行环境 ---`,
`页面模式: ${isInFrame ? (isInIframe ? 'iframe 嵌入' : '嵌套框架') : (isPWA ? 'PWA 应用' : (isFullscreen ? '全屏' : (isMinimalUI ? 'minimal-ui' : '普通网页')))} `,
`iOS standalone: ${iosStandalone}`,
`apple-mobile-web-app-capable: ${appleMeta}`,
`当前 URL: ${currentUrl}`,
`来源页面: ${referrer}`,
`安全上下文: ${isSecure ? '是 (HTTPS)' : '否 (HTTP)'}`,
`协议: ${protocol}`,
`viewport meta: ${viewportMeta}`,
`viewport-fit: ${viewportFit}`,
`theme-color: ${themeColor}`,
``,
`--- 浏览器能力 ---`,
`IndexedDB: ${idbStatus}`,
`localStorage: ${typeof localStorage !== 'undefined' ? '支持' : '不支持'} (写入:${lsTest}, 已用:${lsSize})`,
`Service Worker: ${swStatus}`,
`WebGL: ${!!gl ? '支持' : '不支持'}`,
`GPU: ${gpuInfo}`,
`网络在线: ${navigator.onLine ? '在线' : '离线'}`,
`在线协议: ${navigator.onLine ? (navigator.connection ? navigator.connection.effectiveType : '未知') : '离线'}`,
`连接类型: ${navigator.connection ? navigator.connection.effectiveType + (navigator.connection.type ? ' (' + navigator.connection.type + ')' : '（该内核不暴露网络类型）') : '不支持'}`,
`JS堆内存: ${perfMem ? `used=${perfMem.used} total=${perfMem.total} limit=${perfMem.limit}` : '不支持'}`,
`电池: ${batteryInfo}`,
`GPU 渲染: ${gpuAccel}`,
``,
`--- CSS 特性支持 ---`,
...Object.entries(cssTests).map(([k, v]) => `${k}: ${v ? '✓' : '✗'}`),
...Object.entries(webkitTests).map(([k, v]) => `${k}: ${v}`),
``,
`--- 键盘与 visualViewport ---`,
`visualViewport: ${vvInfo}`,
`键盘高度: ${keyboardHeight}`,
``,
`--- iOS 视口与键盘适配判定 ---`,
...iosFitLines(),
``,
`--- 页面状态 ---`,
`滚动位置: x=${scrollX}, y=${scrollY}`,
`文档高度: ${docHeight}px, 可视高度: ${docClientHeight}px`,
`DOM 元素总数: ${totalElements}`,
`图片数: ${imgCount}, 表单控件数: ${inputCount}`,
`焦点在: ${(() => { try { const a = document.activeElement; if (!a || a === document.body) return '（无·body）'; return (a.tagName || '?').toLowerCase() + (a.id ? '#' + a.id : '') + (a.className ? '.' + String(a.className).split(' ')[0] : ''); } catch (e) { return '取不到'; } })()}`,
`聊天输入框: ${(() => { try { const i = document.getElementById('messageInput'); if (!i) return '不在 DOM'; return '值 ' + String(i.value || '').length + ' 字 · 只读 ' + (i.readOnly ? '是' : '否') + ' · 禁用 ' + (i.disabled ? '是' : '否') + ' · 可见 ' + (i.offsetParent === null ? '否' : '是'); } catch (e) { return '取不到'; } })()}`,
`页面错误数: ${errorCount}`,
`可见性: ${visibilityState}`,
``,
`--- 页面性能 ---`,
`DOM 解析: ${perfData ? perfData.domParse : '不支持'}`,
`首字节 (TTFB): ${perfData ? perfData.ttfb : '不支持'}`,
`页面加载: ${perfData ? perfData.load : '不支持'}`,
`rAF 实测帧率: ${fps} fps`,
...(() => {
try {
const marks = window.__bootMarks;
if (!Array.isArray(marks) || !marks.length) return ['开屏分段: 无读数（旧版本或记号笔未挂上）'];
let prev = 0;
return ['开屏分段:'].concat(marks.map(mk => {
const t = Math.round(Number(mk.t) || 0);
const line = `  ${mk.tag}: ${t}ms${prev ? `（+${t - prev}）` : ''}`;
prev = t;
return line;
}));
} catch (e) { return ['开屏分段: 读数取不到']; }
})(),
``,
`--- API 支持 ---`,
...Object.entries(apiTests).map(([k, v]) => `${k}: ${v ? '✓' : '✗'}`),
``,
`--- 错误列表 (最近5条) ---`,
...(errorList.length ? errorList.map(e => `[${e.time}] ${e.type}: ${e.msg}`) : ['(无)']),
``,
`--- 应用状态 ---`,
`当前主题: ${d.theme || 'white'}`,
`头像形状: ${d.avatarShape || 'circle'}（聊天）`,
`朋友圈头像形状: ${d.momentsAvatarShape || 'circle'}`,
`联系人: ${(d.contacts || []).length}（群 ${(d.contacts || []).filter(c => c && c.kind === 'group').length}）`,
`活跃会话: ${d.activeChat ? d.activeChat : '（空·没有归属）'}`,
`消息数: ${d.messages?.length || 0}`,
`字卡分组: ${d.groups?.length || 0}`,
`总字卡数: ${d.groups?.reduce((s, g) => s + (g.cards?.length || 0), 0) || 0}`,
`表情包数: ${d.stickers?.length || 0}`,
`收到信件: ${d.receivedLetters?.length || 0}`,
`寄出信件: ${d.sentLetters?.length || 0}`,
`纪念日: ${d.anniversary || '未设置'}`,
`存储与体积: 见「更多 → 数据 → 存储」折叠卡（占用读数与清理只有那一处宿主，这里不再各印一份）`,
``,
`--- 美化与图片层（「美化消失／头像壁纸不显示」先看这段）---`,
...diagBeautyLines(),
``,
`--- 丢图取证（「表情包图片莫名丢失」先看这段）---`,
...diagFxLines(),
``,
...diagGuardLines(),
``,
`--- 后台保活探针（「保活容易掉」先看这段）---`,
...diagKaLines(),
``,
`--- 功能检测 ---`,
`clipboard.writeText: ${!!navigator.clipboard?.writeText ? '支持' : '不支持'}`,
`IntersectionObserver: ${!!IntersectionObserver ? '支持' : '不支持'}`,
`CSS env(safe-area-inset-*): 支持`,
`pointer events: ${'ontouchstart' in window ? '触摸屏' : '鼠标'}`,
`问问TA: ${(() => { try {
      const bound = typeof openAsk === 'function';
      const left = (typeof _askBanLeftMs === 'function') ? Math.max(0, Math.round(_askBanLeftMs() / 60000)) : -1;
      const cfg = (typeof _askBanCfg === 'function') ? _askBanCfg() : null;
      const mask = document.getElementById('askMask');
      return (bound ? '面板已接上' : '面板没接上（openAsk 不在＝点了必无反应）') +
        ' · 本会话禁用剩 ' + (left < 0 ? '读不到' : left + ' 分钟') +
        ' · 禁用档 ' + (cfg ? (cfg.on ? '开 ' + cfg.prob + '%' : '关') : '?') +
        ' · 遮罩 ' + (mask ? (mask.hidden ? '收着' : '开着') : '没宿主');
    } catch (e) { return '读不到（' + e.message + '）'; } })()}`,
].join('\n');
}
function env(name) {
try {
return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
} catch { return '?'; }
}
function topInsetLines() {
const out = [];
try {
const d = document.createElement('div');
d.style.cssText = 'position:fixed;left:-9999px;top:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden';
document.body.appendChild(d);
const envTop = getComputedStyle(d).paddingTop;
d.remove();
const head = document.querySelector('#chatView .chat-head');
const cs = head ? getComputedStyle(head) : null;
const pad = cs ? cs.paddingTop : '读不到';
const rect = head ? head.getBoundingClientRect().height : 0;
const bar = rect > 0 ? (Math.round(rect * 10) / 10 + 'px') : '聊天页此刻没画（在别一页）';
const zoom = String(getComputedStyle(document.body).getPropertyValue('--ui-zoom')).trim() || '1';
const mode = (typeof _safeTopMode === 'function') ? (_safeTopMode() === 'narrow' ? '收窄' : '自动') : '自动';
out.push('顶部留白: 设备报(env)=' + envTop + ' · 顶栏上内距=' + pad + ' · 顶栏实高=' + bar + ' · 站内字号倍率=' + zoom + ' · 档=' + mode);
out.push('· 顶部留白怎么读（三句对三种成因）: ①顶栏实高 ≈ (56 + 顶栏上内距) × 站内字号倍率。②设备报了数、顶栏上方却多一条空白＝这台浏览器已自己让开位置、不该再让第二次 → 界面布局 → 顶部留白改「收窄」。③设备报 0 而名字被状态栏压住＝反过来漏算，那一族不在网页里治（归浏览器自己的状态栏设置）。④字号倍率不是 1 时这一笔被缩放层再乘一次（34px 在 140% 档吃成 47.6）＝同一台机器上「留白」随字号档变长。');
} catch (e) { out.push('顶部留白: （取不到：' + String((e && e.message) || e) + '）'); }
return out;
}
function screenInfoText() {
const out = [];
const inp = (() => { try { return iosFitInp(); } catch (e) { return null; } })();
out.push('=== 言字卡 · 屏幕信息 ===');
out.push('生成时间: ' + new Date().toLocaleString('zh-CN'));
out.push('');
out.push('--- 视口与屏幕 ---');
try {
out.push('屏幕分辨率: ' + screen.width + ' × ' + screen.height);
out.push('视口(布局口): ' + window.innerWidth + ' × ' + window.innerHeight);
const vv = window.visualViewport;
if (vv) out.push('视觉口: ' + Math.round(vv.width) + ' × ' + Math.round(vv.height) + 'px offsetTop=' + Math.round(vv.offsetTop || 0) + 'px pageTop=' + Math.round(vv.pageTop || 0) + 'px scrollY=' + Math.round(window.scrollY || 0) + 'px scale=' + (vv.scale || 1));
const sh = document.querySelector('.app-shell'), cv = document.getElementById('chatView');
if (sh) { const r = sh.getBoundingClientRect(); out.push('壳几何: top=' + Math.round(r.top) + 'px height=' + Math.round(r.height) + 'px marginTop=' + (sh.style.marginTop || '无') + 'px inlineHeight=' + (sh.style.height || '无')); }
if (cv) out.push('聊天视图滚动: ' + Math.round(cv.scrollTop) + 'px');
out.push('设备像素比: ' + (window.devicePixelRatio || 1));
out.push('页面模式: ' + (function () { try { return matchMedia('(display-mode: standalone)').matches ? 'PWA 应用' : '普通网页'; } catch (e) { return '未知'; } })());
out.push('全屏模式: ' + (inp && inp.fsPage ? '开（requestFullscreen）' : '关'));
out.push('iOS standalone: ' + (navigator.standalone === true ? '是(主屏)' : '否'));
} catch (e) { out.push('（视口读数取不到：' + String((e && e.message) || e) + '）'); }
try {
const d = document.createElement('div');
d.style.cssText = 'position:fixed;left:-9999px;top:0;width:0;height:100dvh;padding-bottom:env(safe-area-inset-bottom,0px)';
document.body.appendChild(d);
const cs = getComputedStyle(d);
const probe = (v) => { d.style.height = v; return Math.round(parseFloat(getComputedStyle(d).height)) || 0; };
out.push('视口单位: 100vh=' + probe('100vh') + 'px 100dvh=' + probe('100dvh') + 'px 100svh=' + probe('100svh') + 'px 100lvh=' + probe('100lvh') + 'px');
out.push('底部安全区(env): ' + cs.paddingBottom);
d.remove();
topInsetLines().forEach(l => out.push(l));
} catch (e) { out.push('（视口单位读数取不到：' + String((e && e.message) || e) + '）'); }
out.push('页面缩放 Zoom: ' + (inp ? inp.scale.toFixed(2) : '?'));
out.push('排障开关: ' + (window.__kbForce && window.__kbForce !== 'auto' ? ('?kb=' + window.__kbForce + '（在位的排障档）') : '出厂（不带参数）'));
out.push('');
out.push('--- 版本、数据与卡顿账（这一趟现量）---');
try { out.push('版本: ' + (window.APP_VER || '未读到（旧产物）')); } catch (e) { out.push('版本: 未读到'); }
try {
const pr = window.__updProg;
if (pr && pr.total) {
const old = Date.now() - (+pr.ts || 0) > 180000;
const mbB = pr.totalBytes ? (' · ' + (Math.round((pr.bytes || 0) / 104857.6) / 10) + '/' + (Math.round(pr.totalBytes / 104857.6) / 10) + 'MB') : '';
out.push('更新进度: ' + (pr.done || 0) + '/' + pr.total + ' 件' + mbB + (old ? '（这一发已超过 3 分钟，可能被系统冻结了）' : '（正在拉）'));
}
} catch (e) {}
try {
const lj = JSON.parse(localStorage.getItem('ordinal-upd-last') || 'null');
if (lj && lj.ts) {
const un = Array.isArray(lj.names) && lj.names.length ? (' · 卡在 ' + lj.names.slice(0, 3).join('、')) : '';
out.push('上次更新: ' + (lj.ok ? '已拉齐' : (lj.timeout ? '超时没下完' : '没拉齐')) +
' · ' + (lj.okN || 0) + '/' + (lj.total || 0) + ' 件' + un +
' · 目标 ' + (lj.want || '?') + '（本机当时 ' + (lj.from || '?') + '）· ' +
new Date(+lj.ts).toLocaleString('zh-CN'));
}
} catch (e) {}
try {
const sf = window.__srLastFail;
if (sf && sf.at) out.push('最近一次助眠声音: 失败 · ' + String(sf.msg || '').slice(0, 60) + ' · ' + new Date(sf.at).toLocaleTimeString('zh-CN'));
else out.push('最近一次助眠声音: 本轮没有失败记录');
} catch (e) {}
try {
const bm = window.__bootMarks;
if (Array.isArray(bm) && bm.length) {
out.push('开机分段: ' + bm.map(function (m) { return String(m.tag) + ' ' + Math.round(Number(m.t) || 0) + 'ms'; }).join(' → ')
+ (window.__bootStuck ? (' · 上次卡在 ' + window.__bootStuck) : ''));
} else {
out.push('开机分段: 无读数（旧版本或记号笔未挂上）');
}
} catch (e) {}
try {
const kd = (window.__kbRec && typeof window.__kbRec.dump === 'function') ? window.__kbRec.dump() : null;
if (kd) {
out.push('键盘逐帧: ' + kd.n + ' 帧 / ' + kd.span + 'ms · 壳高翻 ' + kd.shFlip + ' · 带高翻 ' + kd.vvFlip
+ ' · 壳顶最大 ' + kd.topMax + 'px · 补偿前文档滚 ' + kd.preDocMax + 'px');
} else {
out.push('键盘逐帧: 本轮没采到（没弹过键盘或不是 iOS 主屏形态）');
}
} catch (e) {}
try {
const lp = window.__mmLastPlay;
if (lp && lp.at) {
const MODE = { cache: '缓存', synth: '现合成', record: '录音' };
out.push('最近一次语音: 音色 ' + (lp.timbre || '（录音）') + ' · ' + (MODE[lp.mode] || lp.mode || '?') + ' · ' + new Date(lp.at).toLocaleTimeString('zh-CN') + (lp.cid ? (' · ' + lp.cid) : ''));
} else {
out.push('最近一次语音: 本轮还没播过');
}
} catch (e) {}
try {
const perm = ('Notification' in window) ? Notification.permission : 'unsupported';
const err = window.__bgLastNotifyError || '';
out.push('系统通知: 权限 ' + perm + (err ? (' · 最近一次失败: ' + err) : ' · 最近一次投递没有记下错误'));
} catch (e) {}
try { diagKaLines().forEach(function (l) { out.push(l); }); } catch (e) {}
try {
const w = window.__updWait;
if (w && w.want) {
const SRC = { ls: 'localStorage', ss: 'sessionStorage', cookie: 'cookie', name: 'window.name', mem: '内存' };
out.push('换版待办: 有 · 目标 ' + String(w.want) + ' · 失败 ' + (w.count || 0) + ' 次 · 来源 ' + (SRC[window.__updWaitSrc] || window.__updWaitSrc || '?'));
} else {
out.push('换版待办: 无（这一趟检查时没有在等新版）');
}
} catch (e) {}
try {
const chats = (typeof data !== 'undefined' && data && data.chats) ? Object.keys(data.chats).length : 0;
const cur = (typeof data !== 'undefined' && data && Array.isArray(data.messages)) ? data.messages.length : 0;
const listEl = document.getElementById('messageList');
const domN = listEl ? listEl.querySelectorAll('.message').length : 0;
let bytes = -1;
try {
const _rev = (typeof data !== 'undefined' && data) ? (Number(data._rev) || 0) : -1;
const _c = window.__roughBytesCache;
if (_rev >= 0 && _c && _c.rev === _rev) bytes = _c.bytes;
else {
bytes = (typeof _roughJsonBytes === 'function') ? _roughJsonBytes(data, 64 * 1024 * 1024) : -1;
if (_rev >= 0) { try { window.__roughBytesCache = { rev: _rev, bytes: bytes }; } catch (e3) {} }
}
} catch (e2) { bytes = -1; }
out.push('会话: ' + chats + ' 本 · 当前会话: ' + cur + ' 条 · 屏上消息: ' + domN + ' 条');
out.push('存档估算: ' + (bytes === -1 ? '>64MB（量到 64MB 就收手）' : (Math.round(bytes / 1048576 * 10) / 10) + 'MB')
+ ' · 分库: ' + (typeof _splitMode !== 'undefined' ? (_splitMode ? '开' : '关') : '未知'));
try {
const _gs = (typeof dataGuardState === 'function') ? (dataGuardState() || {}) : {};
const _au = _gs.msgsAudit;
if (_au && _au.split) {
if (_au.fail) {
out.push('消息库对账: ✗ ' + (_au.reason === 'read-fail'
? '这一趟没读出消息记录'
: ('记录不齐 ' + (_au.short || []).map(function (x) { return x.cid + ' 树里' + x.want + '/盘上' + x.got; }).join('、')))
+ '（已落写闸，未回写主库）');
} else {
out.push('消息库对账: ✓ ' + (_au.checked || 0) + ' 本全部对齐 · 记录 ' + (_au.records || 0) + ' 条'
+ (_au.reason === 'rescued' ? ' · 靠尾快照/整树副本补回 ' + (_au.healed || 0) + ' 条' : ''));
}
} else if (_au) {
out.push('消息库对账: 未分库（单档整树）');
} else {
out.push('消息库对账: 未测（这一趟没走分库读：新装/空库或降级模式）');
}
if (_gs.readFail) out.push('读闸: ' + _gs.readFail + (_gs.readDetail ? ' · ' + _gs.readDetail : ''));
} catch (eAu) {}
} catch (e) { out.push('（会话与数据读数取不到：' + String((e && e.message) || e) + '）'); }
try {
const lt = (window.__ltStat && window.__ltStat.recent) ? window.__ltStat.recent : null;
out.push('长任务(近 2 分钟): ' + (lt ? (lt.n + ' 次 · 最长 ' + lt.max + 'ms'
+ (lt.maxTag ? '（' + lt.maxTag + '）' : '') + ' · 最近 ' + lt.last + 'ms') : '未采到（?moperf=off 或旧产物）'));
if (lt && lt.rows && lt.rows.length) {
out.push('  最近几发: ' + lt.rows.map(r => r.d + 'ms' + (r.tag ? '·' + r.tag : '')).join(' / '));
}
if (lt && lt.top && lt.top.length) {
out.push('  按签合计: ' + lt.top.map(t => t.tag + ' ×' + t.n + ' 最长' + t.max + 'ms').join(' / '));
}
if (typeof _msgStart !== 'undefined' && typeof _lastMsgCount !== 'undefined') {
out.push('消息窗口: 屏上第 ' + _msgStart + '–' + _lastMsgCount + ' 条（数据共 ' + (data.messages ? data.messages.length : 0) + ' 条）');
}
} catch (e) { out.push('（卡顿账取不到：' + String((e && e.message) || e) + '）'); }
try {
const ja = window.__jankAuto;
if (ja && typeof ja.lines === 'function') ja.lines().forEach(l => out.push(l));
} catch (e) { out.push('（自动卡顿记录取不到：' + String((e && e.message) || e) + '）'); }
out.push('');
out.push('--- 键盘与输入栏 ---');
try { iosFitLines().forEach(l => out.push(l)); } catch (e) { out.push('（键盘那一族读数取不到：' + String((e && e.message) || e) + '）'); }
const e2 = window.__kbEdge;
if (e2) out.push('键盘沿现场(原始): ' + JSON.stringify(e2));
const eS = (inp && inp.edgeSaved) || null;
if (eS && (eS.open || eS.close)) {
if (eS.open) out.push('键盘沿·上一轮(开): ' + JSON.stringify(eS.open));
if (eS.close) out.push('键盘沿·上一轮(关): ' + JSON.stringify(eS.close));
} else out.push('键盘沿·上一轮: 本机还没存过（装上一版之后开过一次键盘就会记下来）');
out.push('');
try { diagBlurLines().forEach(l => out.push(l)); } catch (e) { out.push('（实时模糊读数取不到：' + String((e && e.message) || e) + '）'); }
out.push('');
out.push('--- 怎么读这三行 ---');
out.push('· 判定器那十条 ✓/✗ 是结论层：✗ 的那几条就是要修的地方（红字不是故障清单，是「这一项没达标」）。');
out.push('· 「输入栏与可视带底」与「键盘沿·输入栏到带底」里的 px＝屏上那条带子有多高：>12px 才叫带子。');
out.push('· 底内距＝输入栏自己的内距（安全区那一笔在这）∶壳补偿＝壳上那行内联高度（空＝没压，交给 dvh 让位）。');
out.push('· 「壳顶峰」＝这一次键盘动画里壳顶被推下去的最大值（0＝整趟没下移，现在应当恒 0）：若它几百 px，说明壳又被 margin-top 下移了（#4779 已撤掉那条路，复活即为回归）。');
out.push('· 「ICB」＝固定件（贴底面板／朋友圈发布层）真正对齐的那只包含块；「带底」＝视觉口上沿＋视觉口高。带底明显小于 ICB＝键盘真的盖在页面上（壳按带高压、面板按差值让位）；带底≈ICB＝包含块自己跟着键盘缩（原生让位）；「已平移」＝浏览器把焦点框捞进带里，壳顶不许再动。');
out.push('· 若「输入栏与可视带底」判 ✓（0~12px）而屏上<b>仍有一条带子</b>：那一条在页面之外（输入法窗口自己的顶栏／浏览器窗口底色），网页画不进去；地址栏加 ?kb=overlay 再试一次＝页面留在键盘后面，那条带子后面就换成聊天自己的背景。判 ✗ 写着「越出可视带」＝输入栏这条<b>栏本身</b>落在带子外面；看上面的 vvTop／pageTop／scrollY／shTop／viewScroll，分清是壳高、平移还是外层视图滚动，不要只归到栏位位置。');
out.push('· 「键盘沿」的每一发都带时刻：判定器只对 <b>30 分钟内</b>的现场下 ✗ 结论，更老的只摆数（「上一轮」那一行会写明是几分钟前记的）；现场里 rowB/compB＝0 ＝ 聊天输入栏那一刻不在屏上，这枚读数不作数。');
return out.join('\n');
}
function renderScreenInfo() {
const out = document.getElementById('screenOut');
if (!out) return;
try { out.textContent = screenInfoText(); }
catch (e) { out.textContent = '屏幕信息生成失败：' + String((e && e.message) || e); }
try { renderJankInfo(); } catch (e) {}
}
function renderJankInfo() {
const out = document.getElementById('jankOut');
if (!out) return;
const R = window.__jankRec;
if (!R) { out.textContent = '取证器没装上（地址带 ?moperf=off 时整件不启用）。'; return; }
const lines = R.lines();
if (R.on) lines.unshift('● 正在记录：已采 ' + R.frames + ' 帧。照平时那样用，到点自己停；点「结束并看结果」可以提前收。');
try {
const ja = window.__jankAuto;
if (ja && typeof ja.lines === 'function') { lines.push(''); ja.lines().forEach(l => lines.push(l)); }
} catch (e) {}
out.textContent = lines.join('\n');
}
var _diagSaveSay = (r, kind) => r === 'none'
? '这个窗口存不了文件：点上面的「复制」把内容发出去，或到 Safari 里打开本站（地址相同）再导'
: (r === 'share' ? '已打开系统分享面板：选「存储到「文件」」就收好了'
: (r === 'native' ? '已存进「下载/言字卡」' : '已导出 ' + kind));
var _diagDiagText = () => {
try {
const stale = !window._diagFPS || !window._diagFPSAt || (Date.now() - window._diagFPSAt > 600000);
if (stale && typeof startFPSMeasure === 'function') startFPSMeasure();
} catch (e) {}
let t = '';
try { if (typeof getDiagnosticInfo === 'function') t = getDiagnosticInfo(); } catch (e) {}
const o = document.getElementById('diagOutput');
if (o && t) o.textContent = t;
return t || (o ? (o.textContent || '') : '');
};
var _diagScreenText = () => {
try { if (typeof renderScreenInfo === 'function') renderScreenInfo(); } catch (e) {}
const o = document.getElementById('screenOut');
return o ? (o.textContent || '') : '';
};
var _diagStamp = () => {
const d = new Date(), p = (n) => String(n).length < 2 ? '0' + n : '' + n;
return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
};
var _diagDocxExport = (text, fname) => {
const run = () => {
if (typeof docxBlobFromText !== 'function') { showToast('导不出来，网络好了再点一次'); return; }
const blob = docxBlobFromText(text);
const r = saveBlobToDevice(blob, fname);
showToast(_diagSaveSay(r, 'DOCX'));
};
if (typeof docxBlobFromText === 'function') { run(); return; }
if (typeof ensureChunk !== 'function') { run(); return; }
ensureChunk('cards').then(ok => {
if (!ok || typeof docxBlobFromText !== 'function') { showToast('导不出来，网络好了再点一次'); return; }
const r = saveBlobToDevice(docxBlobFromText(text), fname);
if (r === 'none') { showToast('导出要用的那一小段已经就位：再点一次「导出」就能存', 6000); return; }
showToast(_diagSaveSay(r, 'DOCX'));
});
};
function _diagBindShell() {
const on = (el, fn) => {
if (!el || el.dataset.diagBound === '1') return;
el.dataset.diagBound = '1';
el.addEventListener('click', fn);
};
const output = document.getElementById('diagOutput');
if (output) {
const refresh = () => {
startFPSMeasure();
if (typeof getDiagnosticInfo !== 'function') return;
const o = document.getElementById('diagOutput');
if (o) o.textContent = getDiagnosticInfo();
};
const fold = output.closest('.fold');
const hd = fold && fold.querySelector('.fold-hd');
on(hd, () => {
setTimeout(refresh, 0);
try {
if (typeof docxBlobFromText !== 'function' && typeof ensureChunk === 'function') ensureChunk('cards');
} catch (e) {}
});
on(document.getElementById('diagCopy'), async () => {
showToast((await copyTextToClipboard(_diagDiagText())) ? '已复制' : '复制失败，请手动选择文本复制');
});
on(document.getElementById('diagRefresh'), refresh);
on(document.getElementById('diagExport'), () => {
const blob = new Blob([_diagDiagText()], { type: 'text/plain;charset=utf-8' });
const r = saveBlobToDevice(blob, '言字卡-诊断信息-' + _diagStamp() + '.txt');
showToast(_diagSaveSay(r, 'TXT'));
});
}
const sOut = document.getElementById('screenOut');
if (sOut) {
on(document.getElementById('screenCopy'), async () => {
showToast((await copyTextToClipboard(_diagScreenText())) ? '已复制' : '复制失败，请手动选择文本复制');
});
on(document.getElementById('screenRefresh'), () => { try { renderScreenInfo(); } catch (e) {} });
on(document.getElementById('screenExport'), () => {
_diagDocxExport(_diagScreenText(), '言字卡-屏幕信息-' + _diagStamp() + '.docx');
});
}
const jankStart = document.getElementById('jankStart');
if (jankStart && jankStart.dataset.diagBound !== '1') {
let jkTick = 0;
const jkPaint = () => { try { renderJankInfo(); } catch (e) {} };
const jkStopTick = () => { if (jkTick) { clearInterval(jkTick); jkTick = 0; } };
on(jankStart, () => {
const R = window.__jankRec;
if (!R || !R.start(60)) { showToast('取证器没装上，这次记不了'); return; }
showToast('开始记录，60 秒后自动停');
jkPaint();
jkStopTick();
jkTick = setInterval(() => { if (!R.on) { jkStopTick(); } jkPaint(); }, 500);
});
on(document.getElementById('jankStop'), () => {
const R = window.__jankRec;
const r = R && R.stop();
jkStopTick();
jkPaint();
showToast(r ? ('记录结束：' + r.frames + ' 帧，最差 ' + r.max + 'ms') : '刚才没在记录');
});
on(document.getElementById('jankCopy'), async () => {
const el = document.getElementById('jankOut');
showToast((await copyTextToClipboard(el ? el.textContent : '')) ? '已复制' : '复制失败，请手动选择文本复制');
});
on(document.getElementById('jankClear'), () => {
const R = window.__jankRec;
if (R) R.clear();
jkPaint();
showToast('已清掉');
});
}
if (!window.__diagVisBound) {
window.__diagVisBound = 1;
document.addEventListener('visibilitychange', function () {
if (document.hidden) return;
try {
const bv = document.body && document.body.dataset ? document.body.dataset.view : '';
if (bv === 'screen' && document.getElementById('screenOut')) { renderScreenInfo(); return; }
const o = document.getElementById('diagOutput');
const fold = o && o.closest ? o.closest('.fold') : null;
if (o && fold && fold.classList.contains('open')) _diagDiagText();
} catch (e) {}
});
}
}
try { (window.__shellBinds = window.__shellBinds || {})['settingsView'] = [].concat(window.__shellBinds['settingsView'] || [], _diagBindShell); } catch (e) {}
_diagBindShell();
var CK_LABEL = { ok: '过', warn: '要看', bad: '不通', none: '没试' };
var CK_MARK = { ok: '✓', warn: '!', bad: '✗', none: '·' };
var _ckRes = {};
var _ckBusy = {};
var _ckAt = 0;
var _ckNote = '';
var CK_FREE = ['store', 'space', 'voc', 'dead', 'bage', 'img', 'words', 'active', 'css', 'font', 'num', 'build', 'fit', 'bg', 'bxconf', 'bxconn', 'bxgate', 'bxbal'];
function _ckTxt(segs) {
return segs.map(g => String(typeof g === 'string' ? g : g.v)).join('');
}
function _ckHtml(segs) {
return segs.map(g => {
const s = String(typeof g === 'string' ? g : g.v);
const k = (typeof g === 'object' && g.k) || '';
if (k === 'b') return '<b>' + escapeHTML(s) + '</b>';
if (k === 'w') return '<span class="ckx-who">' + escapeHTML(s) + '</span>';
return escapeHTML(s);
}).join('');
}
function _ckR(s, ...t) { return { s: s, t: t }; }
var CK_NOHOST = w => _ckR('bad', '这一行查不了：', { k: 'w', v: w }, ' 没给页面用（写它的那一件没把这一只口挂出来）＝这一行是死的，不是没问题');
function _ckCan(fn) { return typeof window[fn] === 'function'; }
function _ckGo(tab, fold, hit) {
if (typeof _hubGoFold !== 'function') { try { showView('settings'); } catch (e) {} }
else _hubGoFold(tab, fold, hit);
if (!hit) return;
setTimeout(() => {
const el = document.getElementById(hit);
if (!el) return;
el.classList.add('ap-hit');
setTimeout(() => el.classList.remove('ap-hit'), 1600);
try { el.scrollIntoView({ block: 'center' }); } catch (e) {}
}, 120);
}
async function _ckStoreTrial() {
if (typeof dbWriteProbe !== 'function') return CK_NOHOST('db.js 的存试探针');
const r = await dbWriteProbe();
if (r.mode === 'ls') {
return r.ok ? _ckR('ok', '本机那一份：写得进、读得回、也擦干净了')
: _ckR('bad', '本机那一份写不进去（', { k: 'w', v: String(r.err || '') }, '）——这一趟改的东西关掉页面就没了');
}
if (r.step === 'open') return _ckR('bad', '本机存档打不开（', { k: 'w', v: String(r.err || '') }, '），所以现在什么都存不下');
if (r.step === 'write') return _ckR('bad', '写不进去（', { k: 'w', v: String(r.err || '') }, '）——这一趟改的东西只活在内存里，关掉页面就没了');
if (!r.ok) return _ckR('bad', '写进去了，读回来的却不是那一枚——本机存档已经不可信，先导一份出来再说');
const tail = r.left ? ['·只是那一格测试记录没擦掉（几十字节，不影响你的东西）'] : [];
return _ckR('ok', '真存了一条测试记录：写得进、读回来一字不差、也擦干净了', ...tail);
}
function _ckBackupText(obj) {
const raw = String((obj && obj.raw) || '');
if (!raw.trim()) return _ckR('none', '没选文件，所以没验（选了也只是**读它**，不会导进来）');
let d = null;
try { d = JSON.parse(raw); } catch (e) { return _ckR('bad', '这份文件不是能读的 JSON（', { k: 'w', v: String((e && e.message) || e).slice(0, 60) }, '）'); }
if (!d || typeof d !== 'object' || !d.chats) return _ckR('bad', '这份里没有会话那一段——多半不是本站导出的那份');
if (typeof _importStats !== 'function') return CK_NOHOST('_importStats');
const st = _importStats(d);
const cur = typeof _exportPayloadShape === 'function' ? _exportPayloadShape(data) : null;
const cst = cur ? _importStats(cur) : null;
const bits = [];
if (st.msgs) bits.push(st.msgs + ' 条消息');
if (st.contacts) bits.push(st.contacts + ' 位');
if (st.cards) bits.push(st.cards + ' 张字卡');
if (st.letters) bits.push(st.letters + ' 封信');
if (st.moments) bits.push(st.moments + ' 条朋友圈');
const p = ['这份装了 ', { k: 'b', v: bits.join('∶') || '一样都没有' }, ''];
if (obj.name) p.push('（', { k: 'w', v: String(obj.name).slice(0, 24) }, '）');
let s = 'ok';
let imgN = 0;
try {
if (typeof stWalkImages === 'function') { const imgs = []; stWalkImages(d, [], 0, imgs, typeof stAliasSkip === 'function' ? stAliasSkip(d) : {}); imgN = imgs.length; }
} catch (e) {}
if (imgN) p.push(' ∶ 图和语音 ', { k: 'b', v: imgN + ' 项', }, '带在里面');
const vidN = typeof videoCount === 'function' ? videoCount() : 0;
if (vidN) { s = 'warn'; p.push(' ∶ 但视频 ', { k: 'w', v: vidN + ' 段', }, '带不走（那几段只存在这台设备上，换机那天才知道＝没了）'); }
if (cst) {
const gap = [];
if (cst.msgs !== st.msgs) gap.push('消息 现在 ' + cst.msgs + ' ∶ 这份 ' + st.msgs);
if (cst.contacts !== st.contacts) gap.push('人 现在 ' + cst.contacts + ' ∶ 这份 ' + st.contacts);
if (cst.cards !== st.cards) gap.push('字卡 现在 ' + cst.cards + ' ∶ 这份 ' + st.cards);
if (gap.length) p.push(' ∶ 和你现在这份比 ', { k: 'w', v: gap.join('∶') }, '（差多少不一定是坏：导完之后你又聊过的话就这么多）');
}
return { s: s, t: p };
}
function _ckBrokenImgs() {
const out = { n: 0, scanned: 0, bad: [], waiting: 0, waitAlt: [], offscreen: 0 };
try {
const all = document.images || [];
for (let i = 0; i < all.length && i < 400; i++) {
const im = all[i];
const addr = String(im.getAttribute('src') || im.getAttribute('data-src') || '');
if (!addr.trim()) continue;
if (!String(im.getAttribute('src') || '').trim()) {
const r = im.getBoundingClientRect();
if (!r.width && !r.height) { out.offscreen++; continue; }
out.waiting++;
if (out.waitAlt.length < 3) out.waitAlt.push(String(im.alt || im.id || '（这一张）').slice(0, 16));
continue;
}
if (!im.complete) continue;
out.scanned++;
if (im.naturalWidth === 0) {
out.n++;
if (out.bad.length < 3) out.bad.push(String(im.alt || im.id || '（这一张）').slice(0, 16));
}
}
} catch (e) {}
return out;
}
function _ckImgHeads() {
const out = { n: 0, cut: 0, where: [] };
try {
if (typeof stWalkImages !== 'function' || typeof stAliasSkip !== 'function' || typeof data === 'undefined' || !data) return null;
const imgs = [];
stWalkImages(data, [], 0, imgs, stAliasSkip(data));
out.n = imgs.length;
imgs.forEach(it => {
const s = String(it.raw || '');
const comma = s.indexOf(',');
if (comma < 0 || comma > s.length - 8) { out.cut++; if (out.where.length < 2) out.where.push(typeof stPathText === 'function' ? stPathText(it.trail) : '（一处）'); }
});
} catch (e) { return null; }
return out;
}
async function _ckImgTrial() {
const b = _ckBrokenImgs(), h = _ckImgHeads();
const parts = [];
if (h && h.cut) parts.push('存档里有 ', { k: 'b', v: h.cut + ' 张图片数据断了一半' }, '（', { k: 'w', v: h.where.join('∶') }, '）——屏上就是空白一块');
else parts.push(h ? ('存档里 ' + h.n + ' 张图，都是完整的') : '图片这一项读不到');
if (b.n) parts.push(' ∶ 屏上还有 ', { k: 'b', v: b.n + ' 张开不了' }, '（', { k: 'w', v: b.bad.join('∶') }, '）');
if (b.waiting) parts.push(' ∶ 另有 ', { k: 'b', v: b.waiting + ' 张在屏上却没去取图' }, '（', { k: 'w', v: b.waitAlt.join('∶') }, '）——滑一下那一屏，或退出这一页再进来');
const s = (h && h.cut) || b.n || b.waiting ? 'bad' : 'ok';
const note = '查的屏上那 ' + b.scanned + ' 张' + (b.offscreen ? ' ∶ 还有 ' + b.offscreen + ' 张住在没打开的那几页里（没轮到它，不算坏）' : '');
return { s: s, t: parts, note: note };
}
var _ckRebuildArm = 0;
function _ckSpaceRebuildAct() {
return async () => {
let hasBackup = false;
try { hasBackup = !!localStorage.getItem('lastBackupAt'); } catch (e) {}
if (!hasBackup) return _ckR('warn', '还没成功导出过备份，这一发先不动手——本节上面那枚「现在就导一份」导完再来');
const now = Date.now();
if (!_ckRebuildArm || now - _ckRebuildArm > 8000) {
_ckRebuildArm = now;
return { s: 'warn', t: ['这是两段确认：8 秒内再按一下同一枚才动手（数据一条不动，只把浏览器攒的旧空间还回来）'], pay: { label: '确认重写（8 秒内）', act: _ckSpaceRebuildAct() } };
}
_ckRebuildArm = 0;
if (typeof rebuildMainDb !== 'function') return CK_NOHOST('rebuildMainDb');
const p = typeof showProgress === 'function' ? showProgress('正在重写主库（数据越多越久，别关页面）') : null;
const steps = { flush: [8, '先把手里的改动落盘'], delete: [25, '删旧库'], reopen: [45, '重开新库'], write: [65, '把数据写回去'], done: [100, '已重写完成'] };
try {
await rebuildMainDb(step => { const w = steps[step]; try { if (p && w) p(w[0], w[1]); } catch (e2) {} });
try { if (typeof hideProgress === 'function') hideProgress(); } catch (e2) {}
return _ckR('ok', '重写完成：浏览器报的占用要几分钟才刷新，稍等再按「试一下」看新数');
} catch (e) {
try { if (typeof hideProgress === 'function') hideProgress(); } catch (e2) {}
return _ckR('bad', '没做成：', { k: 'w', v: String((e && e.message) || e).slice(0, 90) });
}
};
}
async function _ckSpaceTrial() {
if (typeof storageScan !== 'function') return CK_NOHOST('storageScan');
let r = await storageScan();
if (!r) { await new Promise(res => setTimeout(res, 700)); r = await storageScan(); }
if (!r) return _ckR('bad', '这一行没跑完：本机存储那一栏自己读不动');
const p = [];
if (r.est) p.push('占了 ', { k: 'b', v: stFmt(r.est.usage) }, ' ∶ 这台设备还能放 ', { k: 'b', v: stFmt(r.est.quota) });
else p.push('这台设备的浏览器没把占用报给我们');
p.push(' ∶ 图 ', { k: 'b', v: (r.imgN || 0) + ' 张' }, ' 共 ', { k: 'b', v: stFmt(r.imgTotal || 0) });
if (r.dup && r.dup.waste > 0) p.push('（同一张图存了 ' + r.dup.kinds + ' 份，多占 ', { k: 'w', v: stFmt(r.dup.waste) }, '，要压小去 更多 → 数据 → 存储）');
let out = { s: 'ok', t: p, persisted: r.persisted };
let quotaHot = false;
if (r.est) {
const dbBytes = (r.mainDb && !r.mainDb.err) ? (r.mainDb.all + r.mainDb.msgs + (r.mainDb.assets || 0)) : null;
const known = (dbBytes != null ? dbBytes : (r.mainBytes || 0)) + (r.lsOwn || 0) + (r.keepalive || 0);
const diff = r.est.usage - known;
if (diff > 1048576) {
p.push(' ∶ 其中你的数据约 ', { k: 'b', v: stFmt(known) }, '，浏览器攒的旧空间约 ', { k: 'w', v: stFmt(diff) }, '（是上限不是承诺：报数有延迟，重写一次主库当场全还）');
out.pay = { label: '重写主库（按两下）', act: _ckSpaceRebuildAct() };
} else if (diff <= 0 && known > 0) {
p.push('（逐项之和比浏览器报的总数还多：它的估计值刷新有延迟，以逐项为准）');
}
if (r.est.quota > 0) {
const ratio = r.est.usage / r.est.quota;
p.push('（占这台设备给它的 ', { k: 'b', v: Math.round(ratio * 100) + '%' }, '）');
if (ratio >= 0.85) quotaHot = true;
}
}
const persist = r.persisted;
let s = 'ok';
if (persist === false) { s = 'warn'; p.push(' ∶ 还没拿到「不会被自动清掉」那一句'); }
else if (persist === null) p.push(' ∶ 这台设备没有申请那一步的接口（这样打开的网页被系统整站清掉是可能的）');
if (quotaHot) { s = 'warn'; p.push(' ∶ 这台设备给的配额快用完了'); }
out.s = s;
return out;
}
var CK_MMREF = 'mmref:';
function _ckVoiceBytes() {
const out = { n: 0, inline: 0, inlineN: 0, refN: 0, tokN: 0, refBytes: -1 };
try {
const chats = (typeof data !== 'undefined' && data && data.chats) || null;
if (!chats) return out;
for (const cid in chats) {
const ms = chats[cid] && chats[cid].msgs;
if (!Array.isArray(ms)) continue;
for (let i = 0; i < ms.length; i++) {
const m = ms[i];
if (!m) continue;
const vs = [m.voice, (m.fav && m.fav.voice && typeof m.fav.voice.src === 'string') ? m.fav.voice.src : ''];
for (let j = 0; j < vs.length; j++) {
const v = vs[j];
if (typeof v !== 'string' || !v) continue;
out.n++;
if (v.indexOf(CK_MMREF) === 0) out.refN++;
else if (v.indexOf('imk:') === 0) out.tokN++;
else if (v.indexOf('data:') === 0) { out.inlineN++; out.inline += (typeof stJsonBytes === 'function' ? stJsonBytes(v) : v.length + 2); }
}
}
}
} catch (e) {}
return out;
}
async function _ckVocTrial() {
const vb = _ckVoiceBytes();
if (!vb.n) return _ckR('ok', '这本还没录过语音（消息里一条都没有）');
if (vb.refN && typeof stFileGroups === 'function') {
try {
const fg = await stFileGroups();
let b = 0;
const sizes = (fg && fg.sizes) || {};
for (const k in sizes) if (k.indexOf('mmv:') === 0) b += sizes[k];
vb.refBytes = b;
} catch (e) {}
}
const p = ['语音 ', { k: 'b', v: vb.n + ' 条' }];
if (vb.refN) {
p.push(' ∶ 寄存在轻库 ', { k: 'b', v: stFmt(vb.refBytes > 0 ? vb.refBytes : 0) }, '（', { k: 'w', v: vb.refN + ' 条，只在本机' }, '）');
if (vb.refBytes < 0) p.push('（这一台读不出逐键大小，只数得出条数）');
}
if (vb.tokN) p.push(' ∶ 存进去重层 ', { k: 'b', v: vb.tokN + ' 条' }, '（同一份只存一遍，字节算在「你的数据」里）');
if (vb.inlineN) p.push(' ∶ 埋在聊天记录里 ', { k: 'b', v: stFmt(vb.inline) }, '（', { k: 'w', v: vb.inlineN + ' 条' }, '，跟着整本记录一起落盘）');
return _ckR('ok', ...p);
}
function _ckTreeToks() {
const out = { keys: new Set(), pend: 0 };
try {
if (typeof data === 'undefined' || !data) return out;
const skipMsg = !!data.chats;
(function walk(node, depth) {
if (!node || depth > 7) return;
const t = typeof node;
if (t === 'string') {
if (node.length < 160 && node.indexOf('imk:') === 0) {
const k = node.slice(4);
if (!out.keys.has(k)) {
out.keys.add(k);
if (typeof imkTokGet === 'function' && !imkTokGet(node)) out.pend++;
}
}
return;
}
if (t !== 'object') return;
if (Array.isArray(node)) { for (let i = 0; i < node.length; i++) walk(node[i], depth + 1); return; }
for (const k in node) {
if (!Object.prototype.hasOwnProperty.call(node, k)) continue;
if (depth === 0 && skipMsg && k === 'messages') continue;
walk(node[k], depth + 1);
}
})(data, 0);
} catch (e) {}
return out;
}
async function _ckDeadTrial() {
if (typeof storageScan !== 'function') return CK_NOHOST('storageScan');
let r = await storageScan();
if (!r) { await new Promise(res => setTimeout(res, 700)); r = await storageScan(); }
if (!r) return _ckR('bad', '这一行没跑完：本机存储那一栏自己读不动');
const chats = (typeof data !== 'undefined' && data && data.chats) || {};
const per = (r.mainDb && Array.isArray(r.mainDb.perCid)) ? r.mainDb.perCid : [];
const orph = per.filter(c => c && c.cid && !(chats[c.cid] && Array.isArray(chats[c.cid].msgs)));
const deadBytes = orph.reduce((a, c) => a + (c.bytes || 0), 0);
const tok = _ckTreeToks();
const assetN = (r.mainDb && r.mainDb.assetN) || 0;
if (!orph.length && !tok.pend && assetN <= tok.keys.size) return _ckR('ok', '查得到的死重是零（删掉的会话没留残本，图和语音也没有没人认领的旧份）');
const p = [];
if (orph.length) p.push('已删会话留下的孤儿记录 ', { k: 'b', v: orph.length + ' 本' }, '，占 ', { k: 'b', v: stFmt(deadBytes) });
if (tok.pend) p.push((p.length ? ' ∶ ' : '') + '还有 ', { k: 'w', v: tok.pend + ' 枚' }, '媒体没从存档取回，「没人认领的旧份」这一半先不盘点');
else if (assetN > tok.keys.size) p.push((p.length ? ' ∶ ' : '') + '没人认领的旧图/旧语音约 ', { k: 'b', v: (assetN - tok.keys.size) + ' 份' });
p.push(' ∶ 这些要重写一次主库才交还（「占多少」那一行里就有那枚钮）');
return _ckR('warn', ...p);
}
function _ckBageTrial() {
let t = 0;
try { t = Number(localStorage.getItem('lastBackupAt')) || 0; } catch (e) {}
if (!t) return _ckR('warn', '还没成功导出过备份——换设备／清浏览器数据那天，这一本就全没了。上面那枚「现在就导一份」导完这行就变');
const days = Math.floor((Date.now() - t) / 86400000);
if (days < 1) return _ckR('ok', '上次导出就是今天');
if (days > 30) return _ckR('warn', '距上次导出已经 ', { k: 'b', v: days + ' 天' }, '——上面那枚「现在就导一份」按一下就好');
return _ckR('ok', '距上次导出 ', { k: 'b', v: days + ' 天' }, '（30 天内都算新鲜）');
}
var CK_TEST_MARK = '【测试】这一句是刚查的';
async function _ckReplyTrial() {
const o = typeof currentContact === 'function' ? currentContact() : null;
if (!o) return _ckR('warn', '现在没选中谁——先在聊天页点开一位，这一发才知道问的是他');
const cid = o.id;
if (typeof partnerReply !== 'function') return CK_NOHOST('partnerReply');
const before = (data.chats && data.chats[cid] && data.chats[cid].msgs) ? data.chats[cid].msgs.length : 0;
const t0 = Date.now();
const mine = { id: (typeof nextId === 'function' ? nextId() : Date.now()), from: 'me', text: CK_TEST_MARK, time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), date: new Date().getFullYear() + '-' + (new Date().getMonth() + 1) + '-' + new Date().getDate() };
if (!data.chats[cid]) data.chats[cid] = { msgs: [], unread: 0, draft: '' };
data.chats[cid].msgs.push(mine);
if (cid === data.activeChat) { try { data.messages = data.chats[cid].msgs; } catch (e) {} }
const ids = [mine.id];
try { renderMessages(); } catch (e) {}
try { save(); } catch (e) {}
try { partnerReply(cid, CK_TEST_MARK); } catch (e) { return _ckR('bad', '话是发出去了，但他那边那一条链没跑起来（', { k: 'w', v: String((e && e.message) || e).slice(0, 40) }, '）'); }
let first = 0, n = 0, quiet = 0;
for (let i = 0; i < 62; i++) {
await new Promise(res => setTimeout(res, 400));
const ms = (data.chats[cid] && data.chats[cid].msgs) || [];
const nowN = ms.length - before - 1;
if (nowN > n) { if (!first) first = Date.now() - t0; n = nowN; quiet = 0; }
else if (n > 0) quiet++;
ms.forEach(m => { if (m && m.id && ids.indexOf(m.id) < 0 && m.from !== 'me') ids.push(m.id); });
const busy = typeof _pendingBusy === 'function' ? _pendingBusy(cid) : false;
if (n > 0 && quiet >= 5 && !busy) break;
}
try { save(); } catch (e) {}
const undo = { label: '撤掉刚才那几条（我的与他接的）', act: () => _ckWithdraw(cid, before) };
if (!n) {
const why = [];
if (typeof chatSilentOn === 'function' && chatSilentOn(cid)) why.push('他在「不再主动找我」那份名单里（只影响他自己开口，回话不受影响）');
if (typeof nightOn === 'function' && nightOn()) why.push('此刻是夜里那一档');
return { s: 'bad', t: ['等了 25 秒，他没有回话', ...why.map(w => ' ∶ ' + w), ' ∶ 屏上那条「', { k: 'w', v: CK_TEST_MARK }, '」是刚发的，可以撤'], cid: cid, undo: { label: '撤掉我刚发的那一条', act: () => _ckWithdraw(cid, before) } };
}
return {
s: 'ok', t: ['他回了 ∶ ', { k: 'b', v: (Math.round(first / 100) / 10) + ' 秒' }, ' 接话 ∶ 一共 ', { k: 'b', v: n + ' 条' }, '（等他这一轮说完）'],
cid: cid, ids: ids, undo: undo,
keep: { label: '就留着，不撤', act: async () => _ckR('ok', '留下了——那就当正常说过一次话') }
};
}
async function _ckWithdraw(cid, before) {
const ms = (data.chats[cid] && data.chats[cid].msgs) || [];
let n = 0;
for (let i = ms.length - 1; i >= before; i--) {
const m = ms[i];
if (!m || m.src) continue;
if (m.from === 'me' && m.text !== CK_TEST_MARK) continue;
const id = m.id; ms.splice(i, 1); n++;
try { if (typeof msgJournalDropMsg === 'function') msgJournalDropMsg(cid, id); } catch (e) {}
}
if (cid === data.activeChat) { try { data.messages = ms; } catch (e) {} }
try { flushSave(); } catch (e) { try { save(); } catch (x) {} }
try { renderMessages(); } catch (e) {}
return _ckR('ok', '撤掉了这一发的 ', n + ' 条', cid === data.activeChat ? '（聊天页已经回到你原来那一屏）' : '');
}
var CK_TTS_LINE = '这一句是刚查的，用来听他的声音通不通';
function _ckVoiceOwner() {
const o = typeof currentContact === 'function' ? currentContact() : null;
if (!o) return { none: true };
if (o.kind === 'group') {
const ms = (o.members || []).filter(Boolean);
const ready = ms.filter(nm => { try { return mmTtsReady(mmOwnerOf(o.id, nm)); } catch (e) { return false; } });
return { group: true, total: ms.length, ready: ready.length, owner: ready.length ? mmOwnerOf(o.id, ready[0]) : null, names: ms.filter(nm => !(ready.indexOf(nm) >= 0)) };
}
return { single: true, name: o.name, ready: mmTtsReady(o), owner: o };
}
async function _ckVoiceTrial() {
if (!_ckCan('mmSettings')) return CK_NOHOST('mmSettings');
const v = mmSettings() || {};
if (!v.on) return _ckR('bad', '声音的总开关没勾，全站一个字也不会念出来');
if (!String(v.key || '').trim()) return _ckR('bad', '要填的那一串密钥还空着（MiniMax 开放平台那一串），所以念不出来');
const who = _ckVoiceOwner();
if (who.none) return _ckR('warn', '现在没选中谁——先在聊天页点开一位，这一发才知道问的是他的声音');
if (who.group && !who.ready) return _ckR('bad', '群里 ' + who.total + ' 位都没绑声音（', { k: 'w', v: (who.names || []).slice(0, 3).join('∶') }, '）——一人一号，不借别人的声音');
if (who.single && !who.ready) return _ckR('bad', '这位还没绑声音，气泡上也不会有小喇叭');
const owner = who.owner;
const timbre = String(owner.mmTimbre || '').trim();
let url = null;
try { url = typeof mmLibraryLookup === 'function' ? mmLibraryLookup(CK_TTS_LINE, timbre, owner.id) : null; } catch (e) {}
if (url && typeof mmVoiceURL === 'function') { try { url = (await mmVoiceURL(url)) || url; } catch (e) {} }
if (url && String(url).indexOf('mmref:') !== 0) {
const played = await _mmPlayNow(url);
return played ? _ckR('ok', '放了库里存好的那一句（', { k: 'w', v: owner.name || '这位' }, '）——一次都没花')
: _ckR('warn', '声音已经有了（库里那句），但这台设备不让你这样点开它——先点一下屏幕任何地方再试');
}
return {
s: 'warn', t: ['库里没有这一句，所以先不放（放就得现合成一次）。要真听，按下面那枚——', { k: 'b', v: '会花一次额度' }],
pay: { label: '真念一句（会花一次额度）', act: async () => {
try {
const u = await mmSynth(CK_TTS_LINE, timbre);
const played = await _mmPlayNow(u);
try { mmSaveToLibrary(CK_TTS_LINE, timbre, u, owner); } catch (e) {}
return played ? _ckR('ok', '念出来了也放进他那本声音的卡里了——下次同句同音色就一次都不花')
: _ckR('warn', '合成成功了，但这台设备不让这样开播（浏览器拦自动播放）：声音已经拿到，再点一次就响');
} catch (e) { return _ckR('bad', '念不成：', { k: 'w', v: String((e && e.message) || e).slice(0, 80) }, '——哪一道门断了，去 设置 → AI 按「检测为什么没声音」'); }
} }
};
}
async function _ckPlayerTrial() {
if (typeof ensureChunk === 'function') {
const ok = await ensureChunk('player');
if (!ok) return CK_NOHOST('播放器那一片');
}
if (typeof plTracks !== 'function' || typeof plPlayable !== 'function' || typeof _plNcmUrl !== 'function') return CK_NOHOST('播放器那几把尺');
const list = plTracks().filter(t => t && t.src === 'ncm' && t.nid && plPlayable(t));
if (!list.length) return _ckR('warn', '曲库里还没有网易云的歌——先到 播放器 → 曲库 收一首进来（搜索一首或贴一份歌单），再按这一发');
const t = list.find(x => !x.vip) || list[0];
const name = String(t.name || '这一首');
let url = '';
try { url = _plNcmUrl(t.nid, 0); } catch (e) {}
if (!url) return _ckR('bad', '这一首连声音地址都拼不出来（接口名单空了）——去播放器的设置里看看音源那几行');
return await new Promise(res => {
let done = false, a = null;
const fin = s => { if (done) return; done = true; clearTimeout(tm); try { a && a.pause(); } catch (e1) {} try { a && (a.src = ''); } catch (e2) {} res(s); };
const tm = setTimeout(() => fin(_ckR('warn', '等了 8 秒没回音——现在用的那几台接口多半没答上（要么全挂了，要么这一首要会员才给得出来）')), 8000);
try {
a = new Audio();
a.addEventListener('playing', () => fin(_ckR('ok', '放得出——声音这一路是通的（拿「' + name + '」试的，响了一下就停）')));
a.addEventListener('error', () => {
let why = '';
try { why = (typeof _plFailWhy === 'function' && _plFailWhy(t).msg) || ''; } catch (e3) {}
fin(_ckR('bad', '这一首放不出来', why ? { k: 'w', v: '（' + why + '）' } : '', '——地址失效的话点播放器里那枚播放键会自己换台重取'));
});
a.volume = 0.5;
a.src = url;
const p = a.play();
if (p && p.catch) p.catch(e => fin(e && e.name === 'NotAllowedError'
? _ckR('warn', '浏览器拦了这一下·再按一次就响（第一次点屏幕要给个手势）')
: _ckR('bad', '这一首放不出来——地址多半失效了；播放器里点播放键会自动换台重取')));
} catch (e4) { fin(_ckR('bad', '这台设备试放不了（', { k: 'w', v: String((e4 && e4.message) || e4).slice(0, 60) }, '）')); }
});
}
async function _ckActiveTrial() {
const o = typeof currentContact === 'function' ? currentContact() : null;
const p = [];
let s = 'ok';
if (_ckCan('silentStatusText')) p.push(_ckCan('chatSilentOn') && o && chatSilentOn(o.id) ? '他在「不用他主动找我」那份名单里，所以不会自己冒出来（回你话不受影响）' : '名单：' + silentStatusText());
else return CK_NOHOST('silentStatusText');
if (o && _ckCan('chatProbOf') && chatProbOf(o.id) === 0) { s = 'warn'; p.push(' ∶ 这位的频率填的是 0＝从不'); }
if (_ckCan('nightOn') && _ckCan('nightStatusText')) {
if (nightOn()) { s = s === 'ok' ? 'warn' : s; p.push(' ∶ 此刻正卡在夜里那一档（23:00–07:00），这一段他不会自己来'); }
}
if (typeof chatProbOf === 'function' && o && chatProbOf(o.id) > 0) p.push(' ∶ 频率 ' + chatProbOf(o.id) + '%');
return { s: s, t: p };
}
async function _ckWordsTrial() {
const o = typeof currentContact === 'function' ? currentContact() : null;
if (!o) return _ckR('warn', '现在没选中谁——字卡是他一本你一本，得分开看');
if (o.kind === 'group') return _ckR('warn', '这是一个群：群里谁开口用谁那本字卡，点开那位本人的单聊才量得准');
if (!_ckCan('_cfStat') || !_ckCan('_cfItems')) {
const ok = (typeof ensureChunk === 'function') ? await ensureChunk('cardfit') : false;
if (!ok || !_ckCan('_cfStat') || !_ckCan('_cfItems')) return CK_NOHOST('字卡适应度那两把尺');
}
let items;
try { items = _cfItems(_cfStat(o.id)) || []; } catch (e) { return _ckR('bad', '这一行没跑完：', { k: 'w', v: String((e && e.message) || e) }); }
const bad = items.filter(x => x.lv === 0), mid = items.filter(x => x.lv === 1);
if (!bad.length && !mid.length) return _ckR('ok', '这位的 ' + items.length + ' 样内容现在都抽得出来');
const parts = [];
if (bad.length) parts.push(bad.length + ' 样一句都抽不出来（', { k: 'w', v: bad.map(x => x.k).join('∶') }, '）');
if (mid.length) parts.push((bad.length ? ' ∶ ' : '') + mid.length + ' 样翻来覆去就那几句（', { k: 'w', v: mid.map(x => x.k).join('∶') }, '）');
return _ckR(bad.length ? 'bad' : 'warn', ...parts, '——他说话就靠这些∶缺哪一类就少那一种');
}
async function _ckNotifyTrial() {
if (!_ckCan('nbPermState')) return CK_NOHOST('nbPermState');
const perm = nbPermState();
if (perm === 'unsupported') return _ckR('warn', '这样打开的网页没有通知这条路（要它就得部署成 https，或装到桌面从主屏幕打开）');
if (perm === 'denied') return _ckR('bad', '通知被拒过一次，浏览器不再问第二遍——得自己去系统或浏览器设置里放行');
if (perm === 'default') return _ckR('warn', '这台设备还没被问过要不要允许：先按 设置 → 通知 那一格里那枚开关，同意之后再来按一次');
if (typeof window.bgNotifyCheck !== 'function') return CK_NOHOST('bgNotifyCheck');
const ap = (typeof data !== 'undefined' && data && data.appearance) || {};
if (!ap.bgNotify) return _ckR('bad', '站里的通知开关没勾，这一发压根不会弹出去（不是这台设备不让）——先去 设置 → 通知 那一格勾上，再回来按一次');
const errBefore = String(window.__bgLastNotifyError || '');
const sentBefore = (typeof window.bgNotifyGateStats === 'function' ? (window.bgNotifyGateStats() || {}).sent : null);
window.bgNotifyCheck('这是一条测试通知', Date.now(), { force: true, late: true, name: '检测功能' });
await new Promise(res => setTimeout(res, 700));
const errAfter = String(window.__bgLastNotifyError || '');
const sentAfter = (typeof window.bgNotifyGateStats === 'function' ? (window.bgNotifyGateStats() || {}).sent : null);
if (errAfter && errAfter !== errBefore) {
return _ckR('bad', '弹不出来：', { k: 'w', v: errAfter.slice(0, 70) }, '（这台设备不让这样弹窗，或那一条路被系统压住了）');
}
if (sentBefore !== null && sentAfter !== null && sentAfter === sentBefore) {
return { s: 'warn', ask: true, t: ['这一发没报错，也没被记账那一栏算成「已发出」∶ 两条读数都摆在这儿', { k: 'b', v: '屏上有没有出现？' }] };
}
return { s: 'warn', ask: true, t: ['这一发没报错 ∶ 但能不能看见只有你自己知道', { k: 'b', v: '屏上有没有出现？' }] };
}
async function _ckNotifySeen(yes) {
if (yes) return _ckR('ok', '看得见——那这条链是通的');
return _ckR('bad', '看不见——多半是系统的省电把它压住了；那一段排障六步在 设置 → 通知 那一格里（下面那枚直接带你过去）');
}
function _ckBgDur(ms) {
ms = Number(ms) || 0;
if (ms < 1000) return ms ? '不到 1 秒' : '0 秒';
const sec = Math.round(ms / 1000);
if (sec < 60) return sec + ' 秒';
const min = Math.floor(sec / 60);
if (min < 60) return min + ' 分' + (sec % 60 ? ' ' + (sec % 60) + ' 秒' : '');
return Math.floor(min / 60) + ' 时' + (min % 60) + ' 分';
}
async function _ckBgTrial() {
const ap = (typeof data !== 'undefined' && data && data.appearance) || {};
if (!ap.bgKeepAlive) return _ckR('warn', '那枚开关没勾：切后台一整页就被冻住，那一段时间里的消息与通知都没有');
if (typeof window.__kaProbe !== 'function') return CK_NOHOST('__kaProbe');
const p = window.__kaProbe() || {};
if (!p.keep || !p.audio) return _ckR('bad', '开关开着，引擎却没起来（这一页此刻并没有在放那段声音）——把保活关一下再开，或回这一页点一下屏幕');
let s = 'ok';
const out = ['开关开着，引擎在跑'];
const paused = p.audio.paused !== false;
if (paused && p.music) out.push(' ∶ 这一刻没放＝', { k: 'b', v: '给播放器让位' }, '（歌那条声音就是页面还活着的凭据，一停它自动接上）');
else if (paused && p.fgHold) out.push(' ∶ 这一刻没放＝', { k: 'b', v: '你正在这一页上动手，它故意按住省电' }, '（手停 ' + Math.round((Number(p.fgIdleMs) || 15000) / 1000) + ' 秒或切后台自动接上——这不是坏了）');
else if (paused) { s = 'bad'; out.push(' ∶ ', { k: 'w', v: '这一刻音频停着：这一段后台不发消息、不弹通知' }, '（回这一页点一下就恢复；老是停在这儿的是别的 App 或系统把这条通道拿走了）'); }
else out.push(' ∶ 音频在放 ·', p.noduck ? '不占你正在听的那条声音' : '占着声音通道（通知栏有那条「后台保活」）');
const ev = p.ev || {};
if (Number(ev.maxHidden)) out.push(' ∶ 这一趟开页面以来，后台最长连续挂过 ', { k: 'b', v: _ckBgDur(ev.maxHidden) }, '（挂得住＝系统在后台留着这一页）');
else out.push(' ∶ 这一趟还没切到过后台，上面那句「挂得住」要切出去一会儿才量得出');
if (Number(ev.fb)) out.push(' ∶ 不占声音那条通道被系统挂起过 ', { k: 'b', v: ev.fb + ' 次' }, '（已经自动换成另一条）');
if (Number(ev.died)) { if (s === 'ok') s = 'warn'; out.push(' ∶ 这一页被系统整个收回去过 ', { k: 'w', v: ev.died + ' 次' }, '——那几段的后台消息是回来才补上的，通知当时弹不出'); }
out.push(' ∶ 页面开着时来消息', (ap.deskPopup === false ? '不会' : '会'), '在屏顶挂一条横幅');
if (typeof popSrcBook === 'function') {
const _offOf = w => POP_SRC_KEYS.filter(k => (popSrcBook(w) || {})[k] === false).map(k => POP_SRC_LABEL[k]);
const _offD = _offOf('desk'), _offB = _offOf('bg');
if (_offD.length) out.push(' ∶ 顶部横幅', { k: 'w', v: '不弹 ' + _offD.join('·') }, '（设置→提醒 里那排「弹窗哪些来源」没勾）');
if (_offB.length) out.push(' ∶ 系统通知', { k: 'w', v: '不弹 ' + _offB.join('·') }, '（那一排「通知哪些来源」没勾）');
}
return { s: s, t: out };
}
async function _ckCssTrial(which) {
const a = typeof _apView === 'function' ? (_apView() || {}) : null;
if (!a) return CK_NOHOST('_apView');
const raw = String(which === 'font' ? (a.customGlobalFontCss || a.customFontCss || '') : (a.customBubbleCss || '')).trim();
const who = (typeof currentContact === 'function' && currentContact()) ? (currentContact().name || '这位') : '全站';
if (!raw) return _ckR('ok', which === 'font' ? '你没写过自己的字体样式∶这一条没什么可查（现在用的是站点那一套）' : '你没写过自己的气泡样式∶这一条没什么可查（现在用的是站点那一套）');
const st = document.createElement('style');
st.textContent = raw;
document.head.appendChild(st);
let rules = [];
try { rules = st.sheet ? [...st.sheet.cssRules] : []; }
catch (e) { try { document.head.removeChild(st); } catch (x) {} return _ckR('bad', '这段样式浏览器整份读不了（', { k: 'w', v: String((e && e.message) || e).slice(0, 60) }, '）'); }
const blocks = (raw.match(/\{/g) || []).length;
const dropped = Math.max(0, blocks - rules.length);
const miss = [];
rules.forEach(r => {
const sel = r.selectorText;
if (!sel) return;
sel.split(',').forEach(one => {
let ok = true, hit = null;
try { hit = document.querySelector(one.trim()); } catch (e) { ok = false; }
if (!ok || !hit) miss.push((ok ? one.trim() : one.trim().slice(0, 24)) + (ok ? '' : '（这句写法看不懂）'));
});
});
let painted = null, deadVar = false;
if (which !== 'font') {
try { if (typeof _bubblePaintProbe === 'function') painted = _bubblePaintProbe(); } catch (e) {}
try {
const el = document.querySelector('.bubble');
if (el && typeof _bubblePaintDecl === 'function') deadVar = !!(_bubblePaintDecl(el) || {}).dead;
} catch (e) {}
}
try { document.head.removeChild(st); } catch (e) {}
const p = ['你这 ', { k: 'b', v: blocks + ' 条' }, ' ∶ ', { k: 'b', v: rules.length + ' 条被收下' }];
let s = 'ok';
if (dropped) { s = 'bad'; p.push(' ∶ ', { k: 'w', v: dropped + ' 条整条被丢掉' }, '（写法不合规矩，最常见是少一个右括号或那一行选择器打错）'); }
if (miss.length) { s = s === 'bad' ? 'bad' : 'warn'; p.push(' ∶ 没套上的 ', { k: 'w', v: miss.length + ' 处' }, '（', { k: 'w', v: miss.slice(0, 2).join('∶') }, '）——屏上没有这样东西：气泡是 .bubble，那些卡各有各的名字'); }
if (painted && painted.part && painted.part.bad) { s = 'bad'; p.push(' ∶ 现在这套下去气泡**画不出东西**（你写的这几条落到一个没有值的变量上）'); }
else if (deadVar) { s = 'warn'; p.push(' ∶ 有用到站点里没有的变量，那几条等于没写'); }
p.push(' ∶ 现在生效的是 ', { k: 'w', v: who }, ' 那一份');
return { s: s, t: p };
}
async function _ckBuildTrial() {
const here = typeof window.APP_VER === 'string' ? window.APP_VER : '';
const proto = String(location.protocol || '');
if (proto === 'file:') return _ckR('warn', '这样双击本地文件的：从来不比线上（这一页是 ', { k: 'w', v: here || '读不到' }, '）');
let online = '', man = null;
try { const j = await (await fetch('./version.json?ts=' + Date.now(), { cache: 'reload' })).json(); online = String(j.ver || ''); } catch (e) { return _ckR('bad', '问不到线上那一版（', { k: 'w', v: String((e && e.message) || e).slice(0, 40) }, '）'); }
try { man = await (await fetch('./asset-manifest.json?ts=' + Date.now(), { cache: 'reload' })).json(); } catch (e) {}
const manifest = (man && Array.isArray(man.files)) ? man.files.join(' ') : '';
const n = s => String(s || '').replace(/^v/, '');
const inName = n((manifest.match(/app\.v(\d+\.\d+\.\d+)/) || [])[1] || '');
const p = ['屏上 ', { k: 'b', v: here || '读不到' }, ' ∶ 线上 ', { k: 'b', v: online || '读不到' }];
if (inName) p.push(' ∶ 那两份文件叫 app.v' + inName);
let coreHit = 0, coreN = 0, lazyHit = 0, lazyN = 0, cacheKnown = false;
try {
const swOn = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
if (swOn && window.caches && man) {
const code = await caches.open('ordinal-code');
const has = async (f) => { try { return !!(await code.match(new URL(f, location.href).href)); } catch (e2) { return false; } };
const cf = Array.isArray(man.files) ? man.files : [];
const lz = Array.isArray(man.lazy) ? man.lazy : [];
coreN = cf.length; lazyN = lz.length; cacheKnown = true;
const hits = await Promise.all(cf.map(has).concat(lz.map(has)));
coreHit = hits.slice(0, cf.length).filter(Boolean).length;
lazyHit = hits.slice(cf.length).filter(Boolean).length;
}
} catch (e) {}
if (cacheKnown) p.push(' ∶ 本机这一套 合并件 ', { k: 'b', v: coreHit + '/' + coreN }, ' · 分片 ', { k: 'b', v: lazyHit + '/' + lazyN });
let prog = null;
try { prog = window.__updProg || null; } catch (e) {}
if (prog && prog.total && (Date.now() - (+prog.ts || 0)) < 180000) {
p.push(' ∶ 正在下 ', { k: 'b', v: prog.done + '/' + prog.total + ' 件（未完成）' }, '（页面会在拉齐后自己重开）');
}
let lastUpd = null;
try { lastUpd = JSON.parse(localStorage.getItem('ordinal-upd-last') || 'null'); } catch (e) {}
if (lastUpd && lastUpd.ts) {
const un = (Array.isArray(lastUpd.names) && lastUpd.names.length) ? (' · 卡在 ' + lastUpd.names.slice(0, 3).join('、')) : '';
p.push(' ∶ 上次更新 ', { k: lastUpd.ok ? 'b' : 'w', v: (lastUpd.ok ? '已拉齐' : (lastUpd.timeout ? '超时没下完' : '没拉齐')) + ' ' + (lastUpd.okN || 0) + '/' + (lastUpd.total || 0) + ' 件' + un });
}
const sameVer = n(here) && n(here) === n(online) && (!inName || inName === n(here));
if (sameVer) {
p.push(' ∶ 是同一版');
if (cacheKnown && coreN > 0 && coreHit > 0 && coreHit < coreN) {
return _ckR('bad', ...p, ' ∶ 但合并件只到了 ' + coreHit + '/' + coreN + '——「开屏是新版、进去还是旧的」就是这一段，按下面那枚补齐');
}
if (cacheKnown && coreN > 0 && coreHit === 0) p.push('（这一版离线件还没落下来：联网正常用一次会自己补上）');
if (window.__updChecked === undefined) p.push('（开屏那一次比版没跑完，这一发是当场重问的）');
return _ckR('ok', ...p);
}
return _ckR('bad', ...p, ' ∶ 对不上——缓存里那一版还在给你用');
}
function _ckSwapTrial() {
return new Promise(function (resolve) {
if (String(location.protocol || '') === 'file:') { resolve(_ckR('warn', '这样双击本地文件：没有「线上那一份」可拉')); return; }
if (typeof window.updSwapNow !== 'function') { resolve(CK_NOHOST('updSwapNow')); return; }
window.updSwapNow(function (st, ver) {
if (st === 'same') { resolve(_ckR('ok', '再问一次：线上就是 ', { k: 'b', v: ver || window.APP_VER || '?' }, ' ∶ 这一版没落后（刚才那次对不上是缓存里的旧读数）')); return; }
if (st === 'busy') { resolve(_ckR('warn', '上一发还在拉（别连点）· 拉完这一页自己重开')); return; }
if (st === 'call') { resolve(_ckR('warn', '通话中先不换版 · 挂断后再按一次')); return; }
if (st === 'fail') { resolve(_ckR('bad', '问不到线上那一版（网络没通）· 连上了再按一次')); return; }
if (st === 'slow') { resolve(_ckR('bad', '新版没下完（', { k: 'w', v: '网络太慢，合并不全' }, '）· 连上网再按一次上面那枚补齐')); return; }
resolve(_ckR('warn', '正在把线上那一份拉进来（整包 · 弱网约一两分钟）· 拉完这一页自己重开，先别退出'));
});
});
}
async function _ckFitTrial() {
if (!_ckCan('iosFitInp')) return CK_NOHOST('iosFitInp');
let inp = null;
try { inp = iosFitInp(); } catch (e) { return _ckR('bad', '这一行没跑完：', { k: 'w', v: String((e && e.message) || e) }); }
const wide = (inp && inp.wide) || [], small = (inp && inp.small) || [];
if (wide.length) return _ckR('bad', { k: 'b', v: wide.length + ' 枚超出屏幕右边' }, '（', { k: 'w', v: wide.join('∶') }, '）——这一族会把整页自动缩小');
if (small.length) return _ckR('warn', { k: 'b', v: small.length + ' 个输入框字不到 16px' }, '（', { k: 'w', v: small.join('∶') }, '）');
return _ckR('ok', '没有超出屏幕的东西 ∶ 看得见的输入框字都不小');
}
async function _ckNumTrial() {
if (!_ckCan('numInputText')) return CK_NOHOST('numInputText');
const cases = [['５０', '50'], ['１２３', '123'], ['2０', '20']];
const bad = cases.filter(c => { try { return numInputText(c[0]) !== c[1]; } catch (e) { return true; } });
const p = [];
let s = 'ok';
if (bad.length) {
s = 'bad';
p.push('全角键盘打的数认不出：' + bad.map(c => c[0]).join('∶') + '——填进去会被当成没填，格子自己弹回旧数');
} else {
p.push('全角键盘打的数认得出：５０→50 ∶ １２３→123 ∶ 混着打 2０→20');
}
if (typeof window.setNumSafe !== 'function') {
s = 'bad';
p.push(' ∶ 「你正敲着的那一格不被程序顶掉」的守卫也不在——想填 30 会被顶成 53');
} else if (s === 'ok') {
p.push(' ∶ 「你正敲着的那一格不被程序顶掉」的守卫也在');
}
p.push(' ∶ 填数的地方＝聊天设置∶信箱设置∶朋友圈设置∶收藏设置∶问问TA∶通话设置——哪一格填了照旧回弹，就按「反馈」报来');
return { s: s, t: p };
}
function _ckIsIOS() {
try {
const ua = String(navigator.userAgent || '');
return /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
} catch (e) { return false; }
}
function _ckRaf(n) {
return new Promise(res => {
let left = Math.max(1, n | 0);
const step = () => { if (--left <= 0) { res(); return; } requestAnimationFrame(step); };
requestAnimationFrame(step);
});
}
function _ckOffText() {
const de = document.documentElement, b = document.body;
let one = '';
if (de.classList.contains('mo-lite')) one = '整站毛玻璃已经自动关掉（弱机档）';
else if (de.classList.contains('ios-pin')) one = 'iPhone 上气泡磨砂本来就不开（常驻不糊那一档）';
else if (de.classList.contains('mo-bublite')) one = '气泡磨砂已经自动关掉（之前实测掉帧）';
else if (b && b.dataset.apFrostBubble !== 'on') one = '气泡磨砂本来是关的';
return one ? ('现在这些已经关着：' + one + '。') : '';
}
function _ckScrollPass(list, ms) {
return new Promise(resolve => {
let closed = false, guard = 0;
const finish = (val) => {
if (closed) return;
closed = true;
try { clearTimeout(guard); } catch (e) {}
resolve(val);
};
try {
const max = Math.max(0, list.scrollHeight - list.clientHeight);
if (max < 160) { finish(null); return; }
const start = Math.max(0, Math.min(list.scrollTop, max));
const roomUp = start, roomDown = max - start;
const travel = Math.max(0, Math.min(Math.max(roomUp, roomDown), Math.max(240, list.clientHeight * 1.5)));
if (travel < 160) { finish(null); return; }
const target = roomUp >= roomDown ? Math.max(0, start - travel) : Math.min(max, start + travel);
const half = ms / 2, t0 = performance.now();
let prev = 0, frames = 0, slow = 0, worst = 0;
const dts = [];
const ease = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
const done = () => {
try { list.scrollTop = start; } catch (e) {}
if (!frames) { finish(null); return; }
dts.sort((a, b) => a - b);
const p95 = dts[Math.min(dts.length - 1, Math.floor(dts.length * 0.95))];
finish({ frames, ms, fps: Math.round(frames / ms * 1000), slow, ratio: slow / frames, max: Math.round(worst), p95: Math.round(p95) });
};
guard = setTimeout(done, ms + 2500);
const step = now => {
if (closed) return;
if (prev) {
const dt = now - prev;
frames++;
dts.push(dt);
if (dt > 34) slow++;
if (dt > worst) worst = dt;
}
prev = now;
const el = now - t0;
if (el >= ms) { done(); return; }
const p = Math.min(1, el / half);
const q = el <= half ? p : 1 - (el - half) / half;
list.scrollTop = start + (target - start) * ease(q);
requestAnimationFrame(step);
};
requestAnimationFrame(step);
} catch (e) { finish(null); }
});
}
function _ckFramePass(ms) {
return new Promise(resolve => {
const t0 = performance.now();
let prev = 0, frames = 0, slow = 0, worst = 0, closed = false, guard = 0;
const finish = () => {
if (closed) return;
closed = true;
try { clearTimeout(guard); } catch (e) {}
const el = performance.now() - t0;
if (!frames) { resolve(null); return; }
resolve({ frames, ms: Math.round(el), fps: Math.round(frames / el * 1000), slow, ratio: slow / frames, max: Math.round(worst) });
};
guard = setTimeout(finish, ms + 1500);
const step = now => {
if (closed) return;
if (prev) {
const dt = now - prev;
frames++;
if (dt > 34) slow++;
if (dt > worst) worst = dt;
}
prev = now;
if (now - t0 >= ms) { finish(); return; }
requestAnimationFrame(step);
};
requestAnimationFrame(step);
});
}
function _ckChatState() {
const list = document.getElementById('messageList');
let total = 0;
try { total = (typeof data !== 'undefined' && data && Array.isArray(data.messages)) ? data.messages.length : 0; } catch (e) {}
return { list, total };
}
async function _ckWithChat(fn) {
if (typeof showView !== 'function') return CK_NOHOST('showView');
const stack = (typeof _navStack !== 'undefined' && Array.isArray(_navStack)) ? _navStack.slice() : null;
try {
if (document.body.dataset.view !== 'chat') showView('chat');
await _ckRaf(2);
await new Promise(res => setTimeout(res, 1650));
await _ckRaf(1);
return await fn();
} finally {
try { if (document.body.dataset.view !== 'hub' || (typeof _haTabOf === 'function' && _haTabOf() !== 'check')) showView('check'); } catch (e) {}
if (stack && typeof _navStack !== 'undefined') {
try {
_navStack.length = 0;
for (let i = 0; i < stack.length; i++) _navStack.push(stack[i]);
if (typeof _setBackTarget === 'function') _setBackTarget('hub');
} catch (e) {}
}
}
}
var _ckSnap = '';
function _ckSnapText() {
const d = (typeof data !== 'undefined' && data) ? data : {};
const nm = v => { try { return (typeof topbarName === 'function' && topbarName(v)) || v || '（读不到）'; } catch (e) { return v || '（读不到）'; } };
const L = [];
const view = document.body.dataset.view || '';
const back = document.getElementById('backChatsBtn');
const backView = (back && back.dataset.view) || '';
L.push('=== 言字卡 · 卡顿现场 ===');
L.push('时间：' + new Date().toLocaleString('zh-CN'));
L.push('版本：' + (window.APP_VER || '读不到'));
L.push('这一页：' + nm(view) + (backView ? (' · 返回键指向：' + nm(backView)) : ''));
L.push('机型：' + String(navigator.userAgent || ''));
const vv = window.visualViewport;
const fit = window.__iosFit || null;
L.push('视口：' + window.innerWidth + '×' + window.innerHeight
+ (vv ? (' · 可视 ' + Math.round(vv.width) + '×' + Math.round(vv.height) + ' @' + Number(vv.scale || 1).toFixed(2)) : '')
+ ' · 键盘：' + (fit && fit.kb ? ('开着（高 ' + Math.round(fit.kbH || 0) + 'px）') : '关着'));
try {
const mem = navigator.deviceMemory, cores = navigator.hardwareConcurrency;
L.push('设备报的：' + (typeof mem === 'number' && mem > 0 ? (mem + 'G 内存') : '内存没报') + ' · ' + (typeof cores === 'number' && cores > 0 ? (cores + ' 核') : '核数没报'));
} catch (e) {}
const off = _ckOffText();
if (off) L.push(off);
const supported = (() => {
try { return typeof PerformanceObserver === 'function' && (PerformanceObserver.supportedEntryTypes || []).indexOf('longtask') >= 0; } catch (e) { return false; }
})();
let lt = null;
try { lt = (window.__ltStat && window.__ltStat.recent) || null; } catch (e) {}
if (!supported) L.push('卡顿记录：这台设备不报（Safari 没有这一项）');
else if (!lt) L.push('卡顿记录：读不到（js/diagsink.js 没挂出来）');
else if (!lt.n) L.push('卡顿记录：近 2 分钟没有一次超过 50ms');
else {
L.push('卡顿记录（近 2 分钟）：' + lt.n + ' 次超过 50ms · 最长 ' + lt.max + 'ms'
+ (lt.maxTag ? ('（那时在做：' + lt.maxTag + '）') : '') + ' · 最近 ' + lt.last + 'ms');
if (lt.top && lt.top.length) L.push('  按来路：' + lt.top.map(t => t.tag + ' ×' + t.n + ' 最长' + t.max + 'ms').join(' / '));
if (lt.rows && lt.rows.length) L.push('  最近几发：' + lt.rows.map(r => r.d + 'ms' + (r.tag ? '·' + r.tag : '')).join(' / '));
}
let errs = [];
try { errs = (typeof diagReadErrs === 'function') ? (diagReadErrs() || []) : []; } catch (e) {}
const cut = Date.now() - 30 * 60 * 1000;
const recentErrs = errs.filter(x => x && (x.ts || 0) >= cut);
if (!errs.length) L.push('页面错误：一条都没记到');
else if (!recentErrs.length) L.push('页面错误：共记到 ' + errs.length + ' 条，最近半小时没有新的');
else {
L.push('页面错误（近半小时）：' + recentErrs.length + ' 条');
recentErrs.slice(-3).forEach(x => L.push('  ' + (x.time || '') + ' ' + (x.type || '') + ' ' + String(x.msg || '').slice(0, 120)));
}
try {
const chats = d.chats ? Object.keys(d.chats).length : 0;
const msgs = Array.isArray(d.messages) ? d.messages.length : 0;
const listEl = document.getElementById('messageList');
const domN = listEl ? listEl.querySelectorAll('.message').length : 0;
let bytes = -1;
try { bytes = (typeof _roughJsonBytes === 'function') ? _roughJsonBytes(d, 32 * 1024 * 1024) : -1; } catch (e) { bytes = -1; }
L.push('数据：' + chats + ' 本会话 · 当前 ' + msgs + ' 条 · 屏上消息 ' + domN + ' 条 · 存档约 '
+ (bytes === -1 ? '>32MB' : ((bytes / 1048576).toFixed(1) + 'MB'))
+ ' · 分库：' + (typeof _splitMode !== 'undefined' ? (_splitMode ? '开' : '关') : '未知'));
} catch (e) {}
try {
const ja = window.__jankAuto;
if (ja && typeof ja.lines === 'function') ja.lines().forEach(l => L.push(l));
} catch (e) {}
L.push('（这一段只在这台设备上生成，没有上传）');
return L.join('\n');
}
async function _ckSnapTrial() {
_ckSnap = _ckSnapText();
const flat = _ckSnap.replace(/\n+/g, ' · ');
const r = _ckR('warn', flat);
r.copy = {
label: '复制这一段现场',
act: async () => {
const ok = await copyTextToClipboard(_ckSnap);
return _ckR(ok ? 'ok' : 'warn', ok
? ('现场已抄走（' + _ckSnap.length + ' 字）——去粘贴发给作者；这一段只在这台设备上生成，没有上传。')
: '没复制成：这台设备不给剪贴板——长按上面那一段选中复制，或去屏幕信息页导出一份。');
}
};
return r;
}
async function _ckJankTrial() {
return _ckWithChat(async () => {
const { list, total } = _ckChatState();
if (!list || !total) return _ckR('warn', '这一位还没有聊天记录——先随便聊两句，再回来按这一下');
const max = Math.max(0, list.scrollHeight - list.clientHeight);
if (max < 160) return _ckR('warn', '这一屏还不够长（只有 ', { k: 'b', v: Math.round(max) + 'px' }, ' 可滚），滑不出能看的结果');
try { window.__ltTag && window.__ltTag('检测·滑一遍'); } catch (e) {}
await _ckScrollPass(list, 700);
const r = await _ckScrollPass(list, 3000);
if (!r) return _ckR('warn', '这一趟没量到帧（页面可能被切到后台了）——回到前台再按一次');
const ios = _ckIsIOS();
const p = ['这一趟滑了 ', { k: 'b', v: r.frames + ' 帧' }, '，约 ', { k: 'b', v: r.fps + ' fps' },
'；慢帧 ', { k: 'b', v: Math.round(r.ratio * 100) + '%' }, '（' + r.slow + ' 帧慢过 34ms），最长一帧 ',
{ k: 'b', v: r.max + 'ms' }, '，95% 的帧在 ' + r.p95 + 'ms 内。'];
const s = r.ratio >= 0.25 ? 'bad' : (r.ratio >= (ios ? 0.04 : 0.10) ? 'warn' : 'ok');
if (s === 'bad') p.push('三分之一以上的帧都慢过 30fps，这就是卡的那一下；接着看下面「重画一屏」那一行。');
else if (s === 'warn') p.push(ios ? '这台 iPhone 的判据是 4% 慢帧就要留意——已经到线了。' : '已经到要留意的线了。');
else p.push('这一趟是顺的。');
if (s !== 'ok') p.push('想立刻试省电档，按下面「去关卡片玻璃」。');
const off = _ckOffText();
if (off) p.push(off);
return _ckR(s, ...p);
});
}
async function _ckKbdTrial() {
return _ckWithChat(async () => {
const inp = document.getElementById('messageInput');
if (!inp) return _ckR('warn', '这一页没有可点的输入框——先随便聊两句再试');
try { window.__ltTag && window.__ltTag('检测·键盘弹出'); } catch (e) {}
const vv0 = window.visualViewport ? window.visualViewport.height : window.innerHeight;
const in0 = window.innerHeight;
try { showToast('点一下输入框，让键盘弹出来（8 秒内）'); } catch (e) {}
const got = await new Promise(resolve => {
if (inputBusy(inp)) { resolve(true); return; }
let done = false;
const on = () => { if (done) return; done = true; inp.removeEventListener('focus', on); resolve(true); };
inp.addEventListener('focus', on, { once: true });
setTimeout(() => { if (done) return; done = true; inp.removeEventListener('focus', on); resolve(false); }, 8000);
});
if (!got) return _ckR('warn', '没点到输入框——这一发要先切到聊天页，再点一下输入框让键盘弹出来；这次没量到');
let kb = false, kbH = 0;
const statsP = _ckFramePass(1400);
await new Promise(r => setTimeout(r, 450));
try {
const fit = window.__iosFit || null;
const vv1 = window.visualViewport ? window.visualViewport.height : window.innerHeight;
const in1 = window.innerHeight;
const drop = Math.max(vv0 - vv1, in0 - in1);
kbH = Math.round(Math.max(drop, (fit && fit.kbH) || 0));
kb = !!((fit && fit.kb) || drop > 80);
} catch (e) {}
const r = await statsP;
try { inp.blur(); } catch (e) {}
await new Promise(res => setTimeout(res, 300));
if (!r) return _ckR('warn', '这一趟没量到帧（页面可能被切到后台了）——回到前台再按一次');
const p = ['键盘弹出这一下量了 ', { k: 'b', v: r.frames + ' 帧' }, '／', { k: 'b', v: r.ms + 'ms' },
'：慢帧 ', { k: 'b', v: Math.round(r.ratio * 100) + '%' }, '（' + r.slow + ' 帧慢过 34ms），最长一帧 ', { k: 'b', v: r.max + 'ms' }, '。'];
if (!kb) p.push('输入框聚焦了，但没检测到键盘弹起（可能用了外接键盘，或这台浏览器不报键盘高度）——这一趟的帧时仍可看。');
else p.push('键盘真弹起来了' + (kbH ? ('（高约 ' + kbH + 'px）') : '') + '。');
const ios = _ckIsIOS();
const s = r.ratio >= 0.25 ? 'bad' : (r.ratio >= (ios ? 0.04 : 0.10) ? 'warn' : 'ok');
p.push(s === 'bad' ? '弹出这一下明显掉帧。' : (s === 'warn' ? '弹出这一下已经到要留意的线了。' : '弹出这一下是顺的。'));
return _ckR(s, ...p);
});
}
async function _ckGlassTrial() {
return _ckWithChat(async () => {
const root = document.documentElement, b = document.body;
const { list, total } = _ckChatState();
if (!list || !total) return _ckR('warn', '这一位还没有聊天记录——先聊两句再来比');
if (root.classList.contains('mo-lite')) return _ckR('warn', '这台设备已经被判成弱机，整站毛玻璃都关着——没有「带玻璃」那一半可比。卡不卡看上面「自己滑一遍」。');
if (root.classList.contains('ios-pin')) return _ckR('ok', 'iPhone 上气泡磨砂本来就是关的（常驻不糊那一档）——这一项可以排除，不用再关什么。');
if (b.dataset.apFrostBubble !== 'on') return _ckR('ok', '气泡磨砂当前就是关着的——本来没付这笔钱，玻璃不是这一屏的负担。');
const max = Math.max(0, list.scrollHeight - list.clientHeight);
if (max < 160) return _ckR('warn', '这一屏还不够长（只有 ', { k: 'b', v: Math.round(max) + 'px' }, ' 可滚），比不出差别');
const wasBub = root.classList.contains('mo-bublite');
let a = null, c = null, autoDeg = false;
try {
try { window.__ltTag && window.__ltTag('检测·玻璃对比'); } catch (e) {}
if (wasBub) root.classList.remove('mo-bublite');
await _ckRaf(2);
await _ckScrollPass(list, 600);
if (!wasBub && root.classList.contains('mo-bublite')) {
autoDeg = true;
return _ckR('warn', '热身这几下它自己就把气泡磨砂关了（说明真的掉帧）——先按上面「自己滑一遍」看读数；它已经替你关掉了，不用再比。');
}
a = await _ckScrollPass(list, 2200);
if (!wasBub && root.classList.contains('mo-bublite')) {
autoDeg = true;
return _ckR('warn', '这一趟量到一半，它自己把气泡磨砂关了（说明真的掉帧）——先按上面「自己滑一遍」看读数；它已经替你关掉了，不用再比。');
}
root.classList.add('mo-bublite');
await _ckRaf(2);
c = await _ckScrollPass(list, 2200);
} finally {
if (wasBub || autoDeg) root.classList.add('mo-bublite'); else root.classList.remove('mo-bublite');
}
if (!a || !c) return _ckR('warn', '这一趟没量到帧（页面可能被切到后台了）——回到前台再按一次');
const pa = Math.round(a.ratio * 100), pc = Math.round(c.ratio * 100);
const p = ['同一段路滑两趟：带气泡磨砂时慢帧 ', { k: 'b', v: pa + '%（' + a.slow + ' 帧）' },
'，摘掉之后 ', { k: 'b', v: pc + '%（' + c.slow + ' 帧）' }, '。'];
if (a.ratio < 0.04) { p.push('带玻璃这一趟本来就顺（慢帧不到 4%），玻璃不是这一屏的瓶颈。'); return _ckR('ok', ...p); }
if (a.ratio - c.ratio >= Math.max(0.03, a.ratio * 0.4)) {
p.push('差得很明显＝气泡磨砂是主因。想稳就按下面「去关卡片玻璃」，或去「聊天设置 → 外观 → 聊天外观 → 毛玻璃」单独关掉。');
return _ckR('warn', ...p);
}
p.push('差得不多＝主因不在气泡磨砂；看下面「重画一屏」那一行的条数与存档大小。');
return _ckR('warn', ...p);
});
}
function _ckBuildWait(maxMs) {
return new Promise(resolve => {
const t0 = performance.now();
let closed = false;
const finish = () => { if (closed) return; closed = true; resolve(performance.now() - t0); };
const busy = () => {
try { return (typeof msgBuildBusy === 'function') ? !!msgBuildBusy() : false; } catch (e) { return false; }
};
if (!busy()) { finish(); return; }
setTimeout(finish, maxMs + 200);
const step = () => { if (closed) return; if (!busy()) { finish(); return; } requestAnimationFrame(step); };
requestAnimationFrame(step);
});
}
async function _ckRepaintTrial() {
return _ckWithChat(async () => {
const { list, total } = _ckChatState();
if (!list || !total) return _ckR('warn', '这一位还没有聊天记录——先聊两句再量');
if (typeof resetMessageRender !== 'function' || typeof renderMessages !== 'function') return CK_NOHOST('消息重画（js/render.js）');
try { window.__ltTag && window.__ltTag('检测·重画一屏'); } catch (e) {}
const t0 = performance.now();
try {
resetMessageRender();
renderMessages();
} catch (e) {
return _ckR('bad', '这一发没画完：', { k: 'w', v: String((e && e.message) || e).slice(0, 80) });
}
const sync = performance.now() - t0;
const wait = await _ckBuildWait(8000);
const totalMs = sync + wait;
const domN = list.querySelectorAll('.message').length;
let bytes = -1;
try { bytes = (typeof _roughJsonBytes === 'function') ? _roughJsonBytes(data, 32 * 1024 * 1024) : -1; } catch (e) { bytes = -1; }
const p = ['这一位有 ', { k: 'b', v: total + ' 条' }, '，屏上重新画了 ', { k: 'b', v: domN + ' 条' },
'：第一片 ', { k: 'b', v: Math.round(sync) + 'ms' }, '，整页建完 ', { k: 'b', v: Math.round(totalMs) + 'ms' }, '。'];
if (bytes > 0) p.push('存档大约 ', { k: 'b', v: (bytes / 1048576).toFixed(1) + 'MB' }, '。');
p.push('第一片超过 50ms 就会被记成卡了一拍；整页建完超过半秒，来回切会话会明显拖。');
const s = (sync >= 120 || totalMs >= 800) ? 'bad' : ((sync >= 50 || totalMs >= 400) ? 'warn' : 'ok');
if (s !== 'ok') p.push('要清旧消息或压图，按下面「去会话瘦身」。');
return _ckR(s, ...p);
});
}
async function _ckLtTrial() {
const supported = (() => {
try { return typeof PerformanceObserver === 'function' && (PerformanceObserver.supportedEntryTypes || []).indexOf('longtask') >= 0; } catch (e) { return false; }
})();
let errs = [];
try { errs = (typeof diagReadErrs === 'function') ? (diagReadErrs() || []) : []; } catch (e) { errs = []; }
const cut = Date.now() - 30 * 60 * 1000;
const recentErrs = errs.filter(x => x && (x.ts || 0) >= cut);
const errTxt = recentErrs.length
? ('最近半小时还记到 ' + recentErrs.length + ' 条页面错误，最后一条是「' + String((recentErrs[recentErrs.length - 1] || {}).msg || '').slice(0, 40) + '」')
: '最近半小时没有页面错误';
if (typeof window.__ltStat === 'undefined' || !window.__ltStat || !window.__ltStat.recent) return CK_NOHOST('卡顿账（js/diagsink.js）');
if (!supported) return _ckR('warn', '这台设备不报「主线程被冻住多久」（Safari 没有这一项）——卡的时候只能按上面那几行当场滑一遍；' + errTxt + '。');
let lt = null;
try { lt = window.__ltStat.recent; } catch (e) { return _ckR('bad', '卡顿账读不出来：', { k: 'w', v: String((e && e.message) || e) }); }
if (!lt || !lt.n) return _ckR('ok', '最近 2 分钟没有一次超过 50ms 的冻屏；' + errTxt + '。');
const top = (lt.top || []).filter(t => t && t.tag && t.tag.indexOf('（未打签）') < 0).slice(0, 3)
.map(t => t.tag + ' ' + t.n + ' 次（最长 ' + t.max + 'ms）').join(' ∶ ');
const p = ['最近 2 分钟主线程被冻住 ', { k: 'b', v: lt.n + ' 次' }, '，最长 ', { k: 'b', v: lt.max + 'ms' },
lt.maxTag ? ('（那时在做：' + lt.maxTag + '）') : '（不知道那时在做什么）'];
if (top) p.push('；按来路：' + top);
p.push('。' + errTxt + '。');
return _ckR(lt.max >= 200 ? 'bad' : 'warn', ...p);
}
var CK_TRIALS = [
{ sec: '这台设备存不存得住', rows: [
{ id: 'store', k: '存一条试试', run: _ckStoreTrial },
{ id: 'backup', k: '这份备份能不能用', pick: true, cost: '只读不导入', run: _ckBackupText, goLabel: '挑一份来验' },
{ id: 'exp', k: '现在就导一份', cost: '本机存一份文件', run: async () => _ckExportTrial(), free: false },
{ id: 'img', k: '图片和头像能不能开', run: _ckImgTrial },
{ id: 'space', k: '占多少 ∶ 会不会被自动清掉', run: _ckSpaceTrial,
do: { label: '去要那一句', cost: '会弹一次授权', act: async () => {
if (typeof storageAct !== 'function') return CK_NOHOST('storageAct');
storageAct('persist');
return _ckR('warn', '已经问了：给没给要等浏览器答一句，再按一次上面那枚看结果');
} } },
{ id: 'voc', k: '语音占了多少', run: _ckVocTrial },
{ id: 'dead', k: '白占地方的死重有多少', run: _ckDeadTrial },
{ id: 'bage', k: '备份多久没导了', run: _ckBageTrial }
] },
{ sec: '他说不说话', rows: [
{ id: 'reply', k: '真发一句，看他回不回', cost: '落一条·测完可撤', run: _ckReplyTrial },
{ id: 'words', k: '他那本字卡抽不抽得出话', run: _ckWordsTrial,
go: { view: 'cardfit', label: '看逐项那一屏' } },
{ id: 'voice', k: '真念一句给你听', cost: '先查库·不花额度', run: _ckVoiceTrial,
go: { tab: 'sound', fold: 'mx', hit: 'mxCheck', label: '去那一格查八道门' } },
{ id: 'active', k: '他会不会自己来找我', run: _ckActiveTrial,
go: { view: 'silent', label: '去那份名单' } }
] },
{ sec: '消息弹不弹给你看', rows: [
{ id: 'notify', k: '真弹一条系统通知', cost: '屏上会真出现一条', run: _ckNotifyTrial,
go: { tab: 'notify', fold: 'bg', hit: 'testNotify', label: '去那六步排障' } },
{ id: 'bg', k: '切后台还在不在跑', run: _ckBgTrial,
go: { tab: 'notify', fold: 'bg', hit: 'bgKeepAlive', label: '去这两枚开关' } }
] },
{ sec: '屏上这一套对不对', rows: [
{ id: 'css', k: '我改的气泡样式生没生效', run: () => _ckCssTrial('bubble'),
go: { view: 'apcss', label: '去改写那一段' } },
{ id: 'font', k: '我改的字体样式生没生效', run: () => _ckCssTrial('font'),
go: { view: 'fontcss', label: '去改写那一段' } },
{ id: 'num', k: '全角数字认不认得', run: _ckNumTrial },
{ id: 'build', k: '是不是线上那一版', cost: '发两发查版本', run: _ckBuildTrial,
do: { label: '拉线上那一份进来', cost: '重下一趟代码·拉完自动重开', act: _ckSwapTrial } },
{ id: 'fit', k: '屏上看看不看得见', run: _ckFitTrial }
] },
{ sec: '卡不卡', rows: [
{ id: 'janksnap', k: '现在就卡了，把现场记下来', run: _ckSnapTrial },
{ id: 'jank', k: '自己滑一遍，看掉不掉帧', cost: '会切到聊天页滚一趟 · 约 6 秒', run: _ckJankTrial,
go: { tab: 'desk', fold: 'light', hit: 'frostCard', label: '去关卡片玻璃' } },
{ id: 'kbd', k: '键盘弹出来那一下卡不卡', cost: '会切到聊天页 · 请点一下输入框 · 约 8 秒', run: _ckKbdTrial },
{ id: 'glass', k: '是不是毛玻璃拖的', cost: '同一段滑两趟对比 · 约 10 秒', run: _ckGlassTrial,
go: { tab: 'desk', fold: 'light', hit: 'frostCard', label: '去关卡片玻璃' } },
{ id: 'repaint', k: '重画一屏要多久', cost: '会重画当前会话 · 约 3 秒', run: _ckRepaintTrial,
go: { tab: 'data', fold: 'storage', hit: 'storageBody', label: '去会话瘦身' } },
{ id: 'janklog', k: '刚才卡的那一下是什么', run: _ckLtTrial,
go: { view: 'screen', label: '去屏幕信息看全文' } }
] },
{ sec: '听歌这一路', rows: [
{ id: 'player', k: '放得出声音吗', cost: '会响一下·会打断正在放的歌', run: _ckPlayerTrial }
] },
{ sec: 'AI 接口通不通', rows: [
{ id: 'bxconf', k: '配置齐不齐', run: _ckBxConf,
go: { view: 'bangxie', label: '去填那一页' } },
{ id: 'bxconn', k: '能不能连通 ∶ Key 认不认', cost: '只读模型名单', run: _ckBxConn },
{ id: 'bxgate', k: '两道总闸各开着没有', run: _ckBxGate,
go: { view: 'bangxie', label: '去那两枚开关' } },
{ id: 'bxbal', k: '接口还剩多少额度 ∶ 余额', cost: '只查余额·不花钱', run: _ckBxBal },
{ id: 'bxtry', k: '真写一张', cost: '会花一次额度', run: _ckBxTry }
] }
];
async function _ckBxHost() {
if (typeof bxCfg === 'function') return true;
if (typeof ensureChunk !== 'function') return false;
return ensureChunk('bangxie');
}
function _ckBxApi() {
return (typeof bxApiFor === 'function') ? bxApiFor(data.activeChat || '') : bxCfg().api;
}
async function _ckBxConf() {
if (!(await _ckBxHost())) return CK_NOHOST('帮写那套（js/bangxie.js）还没取到，网络好了再试');
const c = bxCfg();
const api = _ckBxApi();
const miss = [];
if (!api.base) miss.push('地址');
if (!api.model) miss.push('模型');
const head = '使用帮写字卡' + (c.on ? '开着' : '关着（不自动帮写、不发请求；接口与 Key 都留着，出厂如此不算问题）')
+ ' ∶ 地址' + (api.base ? '填了' : '没填')
+ ' ∶ Key' + (String(api.key || '').trim() ? '填了' : '没填（本地 Ollama 可以不填）')
+ ' ∶ 模型' + (api.model ? '是 ' + api.model : '没填');
if (miss.length) return _ckR('bad', head, '。缺 ' + miss.join('与') + '：去「更多 → 帮写字卡 → 接口」补上');
return _ckR('ok', head);
}
async function _ckBxConn() {
if (!(await _ckBxHost())) return CK_NOHOST('帮写那套传输（js/bangxie.js）还没取到，网络好了再试');
const api = _ckBxApi();
try {
let ids = [], lastErr = null;
for (const u of _bxModelsURLs(api)) {
try {
const j = await _bxFetchJSON(u, null, { api });
ids = (typeof _bxModelIds === 'function') ? _bxModelIds(j) : [];
if (ids.length) break;
} catch (e) {
if (!(api.kind === 'minimax' && e && (e.status === 404 || e.status === 405))) throw e;
lastErr = e;
}
}
if (ids.length) return _ckR('ok', '连上了，Key 被这个接口认下来；它报了 ' + ids.length + ' 个模型');
if (lastErr && api.kind === 'minimax') return _ckR('warn', '几个名单口都问了都没有（最后：' + lastErr.message + '）不算失败；模型照内置候选填，直接按「真写一张」');
return _ckR('warn', '连上了，但没读到模型名单（这一档不判失败）；模型照手填的用，可以按下面那发「真写一张」');
} catch (e) {
return _ckR('bad', (typeof _bxWhy === 'function') ? _bxWhy(e, api) : String((e && e.message) || e));
}
}
async function _ckBxGate() {
if (!(await _ckBxHost())) return CK_NOHOST('帮写那套（js/bangxie.js）还没取到，网络好了再试');
if (typeof aidvCfg !== 'function') return CK_NOHOST('aidvCfg');
const bx = bxCfg().on;
const av = aidvCfg().on === true;
const tail = (bx || av) ? '' : '。两道都关＝哪一面都不会发请求；要用哪面就到「设置 → AI → 帮写字卡」顶部打开哪面';
return _ckR((bx || av) ? 'ok' : 'warn',
'使用帮写字卡' + (bx ? '开着' : '关着') + ' ∶ 占卜的「AI 解读」' + (av ? '开着' : '关着') + '（两道各管各的面）' + tail);
}
async function _ckBxBal() {
if (!(await _ckBxHost())) return CK_NOHOST('帮写那套（js/bangxie.js）还没取到，网络好了再试');
if (typeof bxBalanceOf !== 'function') return CK_NOHOST('bxBalanceOf');
const api = _ckBxApi();
try {
const r = await bxBalanceOf(api);
if (r.ok) return _ckR('ok', r.main || r.text);
return _ckR('warn', r.whyShort || '读不到余额', (r.hint ? (' · ' + r.hint) : ''));
} catch (e) {
return _ckR('bad', (typeof _bxWhy === 'function') ? _bxWhy(e, api) : String((e && e.message) || e));
}
}
async function _ckBxTry() {
if (!(await _ckBxHost())) return CK_NOHOST('帮写那套（js/bangxie.js）还没取到，网络好了再试');
if (typeof bxTryQuiet !== 'function') return CK_NOHOST('bxTryQuiet');
let lastPaint = 0;
const onDelta = raw => {
const now = Date.now();
if (now - lastPaint < 300) return;
lastPaint = now;
const cell = document.querySelector('[data-ck-row="bxtry"] .fit-item-t');
if (!cell) return;
const p = (typeof _bxPartialCards === 'function') ? _bxPartialCards(raw)[0] : null;
cell.innerHTML = _ckHtml('正在写… ' + (p && p.text ? '「' + p.text + '」' : ('已收 ' + String(raw || '').length + ' 字')));
};
const api = _ckBxApi();
try {
const r = await bxTryQuiet({ api: api, onDelta });
return _ckR('ok', '写出来了：「' + (r.text || '') + '」', (r.usage && r.usage.all) ? { k: 'w', v: '（用量 ' + r.usage.in + '/' + r.usage.out + ' tokens）' } : '');
} catch (e) {
if (e && e.busy) return _ckR('warn', String(e.message || e));
return _ckR('bad', (typeof _bxWhy === 'function') ? _bxWhy(e, api) : String((e && e.message) || e));
}
}
async function _ckExportTrial() {  const btn = document.getElementById('exportAll');
if (!btn) return CK_NOHOST('更多 → 数据 里那枚「导出全部数据」');
let last = 0;
try { last = Number(localStorage.getItem('lastBackupAt')) || 0; } catch (e) {}
btn.click();
await new Promise(res => setTimeout(res, 1200));
let now = 0;
try { now = Number(localStorage.getItem('lastBackupAt')) || 0; } catch (e) {}
if (now && now !== last) return _ckR('ok', '已经交出去了（这一刻起「多久没备份」那一笔重新起算）——文件名 言字卡-全部数据.json');
return _ckR('warn', '按下去了，但没看见「存下来了」那一笔：这台设备可能弹了一个保存框等你选地方');
}
function _ckPickFile() {
return new Promise(res => {
const inp = document.getElementById('ckFile');
if (!inp) { res({ raw: '' }); return; }
inp.onchange = () => {
const f = inp.files && inp.files[0];
if (!f) { res({ raw: '' }); return; }
const fr = new FileReader();
fr.onload = () => res({ raw: String(fr.result || ''), name: f.name });
fr.onerror = () => res({ raw: '' });
try { fr.readAsText(f); } catch (e) { res({ raw: '' }); }
};
inp.click();
});
}
async function _ckRun(row) {
if (_ckBusy[row.id]) return;
_ckBusy[row.id] = 1;
_ckNote = '';
renderCheckPage();
let r;
try {
const arg = row.pick ? await _ckPickFile() : undefined;
r = await row.run(arg);
} catch (e) { r = _ckR('bad', '这一行没跑完：', { k: 'w', v: String((e && e.message) || e).slice(0, 90) }); }
_ckBusy[row.id] = 0;
_ckRes[row.id] = r || _ckR('bad', '这一行什么都没回');
renderCheckPage();
}
async function _ckDo(row, spec) {
if (!spec || _ckBusy[row.id]) return;
_ckBusy[row.id] = 1;
_ckNote = '';
renderCheckPage();
let r;
try { r = await spec.act(); } catch (e) { r = _ckR('bad', '这一发没跑完：', { k: 'w', v: String((e && e.message) || e).slice(0, 90) }); }
_ckBusy[row.id] = 0;
_ckRes[row.id] = r || _ckR('ok', '按下去了');
renderCheckPage();
}
async function _ckRunAll() {
if (_ckBusy.__all) return;
_ckBusy.__all = 1;
_ckNote = '';
renderCheckPage();
const rows = CK_TRIALS.reduce((a, s) => a.concat(s.rows), []).filter(r => CK_FREE.indexOf(r.id) >= 0);
for (const row of rows) {
_ckBusy[row.id] = 1; renderCheckPage();
try { _ckRes[row.id] = (await row.run()) || _ckR('bad', '这一行什么都没回'); }
catch (e) { _ckRes[row.id] = _ckR('bad', '这一行没跑完：', { k: 'w', v: String((e && e.message) || e).slice(0, 90) }); }
_ckBusy[row.id] = 0; renderCheckPage();
}
_ckBusy.__all = 0;
_ckAt = Date.now();
const firstBad = CK_ALL().find(r => (_ckRes[r.id] || {}).s === 'bad');
_ckNote = firstBad ? '· 已翻到第一处不通' : '';
renderCheckPage();
if (firstBad) {
const el = document.querySelector('.ckx-row[data-ck-row="' + firstBad.id + '"]');
if (el) { try { el.scrollIntoView({ block: 'center' }); } catch (e) {} }
}
}
var CK_ALL = () => CK_TRIALS.reduce((a, s) => a.concat(s.rows), []);
function checkText() {
const rows = CK_ALL();
const bad = rows.filter(r => (_ckRes[r.id] || {}).s === 'bad').length, warn = rows.filter(r => (_ckRes[r.id] || {}).s === 'warn').length;
const untried = rows.filter(r => !_ckRes[r.id]).length;
const L = [];
L.push('=== 言字卡 · 检测功能 ===');
L.push('版号 ' + (window.APP_VER || '（读不到）') + ' · ' + new Date().toLocaleString('zh-CN'));
L.push('试过 ' + (rows.length - untried) + ' 发 ∶ 不通 ' + bad + ' ∶ 要看 ' + warn + ' ∶ 还没试 ' + untried + '（没试不等于没问题）');
const o = typeof currentContact === 'function' ? currentContact() : null;
L.push('现在这位：' + (o ? (o.name || o.id) : '（没选中会话）'));
L.push('机型：' + String(navigator.userAgent || ''));
CK_TRIALS.forEach(sec => {
L.push('');
L.push('【' + sec.sec + '】');
sec.rows.forEach(r => {
const x = _ckRes[r.id];
L.push(CK_MARK[x ? x.s : 'none'] + ' ' + r.k + '：' + (x ? _ckTxt(x.t) : '没试'));
});
});
return L.join('\n');
}
function _ckBtns(row) {
const out = [];
const r = _ckRes[row.id];
const busy = !!_ckBusy[row.id];
if (!row.pick) out.push({ k: 'run', label: busy ? '正在跑…' : (r ? '再试一次' : '试一下'), cost: row.cost || '', dis: busy });
if (row.pick) out.push({ k: 'file', label: row.goLabel || '挑一份来验', cost: row.cost || '', dis: busy });
if (!busy && row.do && (!r || r.s !== 'ok')) out.push({ k: 'do', label: row.do.label, cost: row.do.cost || '' });
if (!busy && r && r.pay) out.push({ k: 'pay', label: r.pay.label });
if (!busy && r && r.undo) out.push({ k: 'undo', label: r.undo.label });
if (!busy && r && r.keep) out.push({ k: 'keep', label: r.keep.label });
if (!busy && r && r.ask) { out.push({ k: 'seen1', label: '看见了' }); out.push({ k: 'seen0', label: '没看见' }); }
if (!busy && r && r.copy) out.push({ k: 'copy', label: r.copy.label });
if (!busy && row.go) out.push({ k: 'go', label: row.go.label });
return out;
}
function _ckRowHTML(row) {
const r = _ckRes[row.id];
const s = r ? (r.s || 'none') : 'none';
const txt = r ? '<div class="fit-item-t">' + _ckHtml(r.t) + '</div>' : '';
const btns = _ckBtns(row).map(x => '<button type="button" class="soft-btn ckx-btn' + (x.k === 'run' && s === 'bad' ? ' ckx-btn-warn' : '') + '" data-ck="' + escapeHTML(row.id) + '" data-ck-k="' + x.k + '"' + (x.dis ? ' disabled' : '') + '>' + escapeHTML(x.label) + (x.cost ? '<i>' + escapeHTML(x.cost) + '</i>' : '') + '</button>').join('');
return '<div class="ckx-row ckx-s-' + s + '" data-ck-row="' + escapeHTML(row.id) + '">'
+ '<div class="fit-item"><div class="ckx-head"><span class="fit-item-k">' + escapeHTML(row.k)
+ '</span><span class="fit-item-lv">' + (CK_LABEL[s] || '没试') + '</span></div>'
+ txt + '</div>'
+ (btns ? '<div class="ckx-btns">' + btns + '</div>' : '') + '</div>';
}
function renderCheckPage() {
const host = document.getElementById('ckBody');
if (!host) return;
const rows = CK_ALL();
const untried = rows.filter(r => !_ckRes[r.id]).length;
const bad = rows.filter(r => (_ckRes[r.id] || {}).s === 'bad').length, warn = rows.filter(r => (_ckRes[r.id] || {}).s === 'warn').length;
const sum = document.getElementById('ckSum');
if (sum) sum.innerHTML = _ckBusy.__all
? '正在一发一发跑（不要代价的那几发，一两秒）…'
: (untried === rows.length
? '还没有一发跑过。'
: '跑过 ' + (rows.length - untried) + ' 发 ∶ ' + (bad ? '<b>' + bad + '</b> 发不通' : '没有不通的') + ' ∶ ' + warn + ' 发要看' + (untried ? ' ∶ 还有 ' + untried + ' 发没试' : '') + _ckNote);
const run = document.getElementById('ckRun');
if (run) { run.textContent = _ckBusy.__all ? '正在体检…' : '一键体检（不花钱的 ' + CK_FREE.length + ' 发）'; run.disabled = !!_ckBusy.__all; }
host.innerHTML = CK_TRIALS.map(sec => {
const b = sec.rows.filter(r => (_ckRes[r.id] || {}).s === 'bad').length;
return '<div class="fit-sec"><div class="fit-sec-h">' + escapeHTML(sec.sec)
+ '<span class="fit-sec-sub">' + (b ? b + ' 发不通' : sec.rows.length + ' 发') + '</span></div><div class="fit-items ckx-sec">'
+ sec.rows.map(_ckRowHTML).join('') + '</div></div>';
}).join('');
}
async function _ckClick(e) {
const btn = e.target.closest ? e.target.closest('.ckx-btn') : null;
if (!btn) return;
const id = btn.getAttribute('data-ck'), k = btn.getAttribute('data-ck-k');
const row = CK_ALL().find(r => r.id === id);
if (!row) return;
if (k === 'run' || k === 'file') { await _ckRun(row); return; }
if (k === 'do') { await _ckDo(row, row.do); return; }
const r = _ckRes[id] || {};
if (k === 'pay') { await _ckDo(row, r.pay); return; }
if (k === 'undo') { await _ckDo(row, r.undo); return; }
if (k === 'keep') { await _ckDo(row, r.keep); return; }
if (k === 'seen1' || k === 'seen0') { _ckRes[id] = await _ckNotifySeen(k === 'seen1'); renderCheckPage(); return; }
if (k === 'copy') {
try {
const rr = await r.copy.act();
try { showToast(_ckTxt(rr.t)); } catch (x) {}
} catch (x) {
try { showToast('没复制成：这台设备不给剪贴板'); } catch (x2) {}
}
return;
}
if (k === 'go') {
const g = row.go;
if (g.view) { try { showView(g.view); } catch (x) {} return; }
if (g.tab) { _ckGo(g.tab, g.fold, g.hit); return; }
}
}
async function _ckCopyNow() {
const txt = checkText();
const ok = await copyTextToClipboard(txt);
try { showToast(ok ? '已复制这一屏（没试过的行也一起抄走了）' : '没复制成：这台设备不给剪贴板·长按这一段选中复制，或去 更多 → 数据 → 诊断信息 导出一份'); } catch (e) {}
}
function _ckBoot() {
const run = document.getElementById('ckRun'), cp = document.getElementById('ckCopy'), body = document.getElementById('ckBody');
if (run && run.dataset.ckBound !== '1') { run.dataset.ckBound = '1'; run.addEventListener('click', _ckRunAll); }
if (cp && cp.dataset.ckBound !== '1') { cp.dataset.ckBound = '1'; cp.addEventListener('click', _ckCopyNow); }
if (body && body.dataset.ckBound !== '1') { body.dataset.ckBound = '1'; body.addEventListener('click', _ckClick); }
}
try { (window.__shellBinds = window.__shellBinds || {})['hubView'] = [].concat(window.__shellBinds['hubView'] || [], _ckBoot); } catch (e) {}
_ckBoot();
(window.__CHUNK_OK__ = window.__CHUNK_OK__ || {})['ptools'] = true;
