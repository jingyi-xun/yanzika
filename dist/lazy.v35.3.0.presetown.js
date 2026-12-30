// 本件由 tools/assemble.py 生成·勿手改：首屏 JS 分片（进这一页那一刻才取），源＝js/ 那些拆分件
var _PO_FEAT_STORE = 'ordinal-presetown-feat';
var _PO_GRP_STORE = 'ordinal-presetown-grp';
var _PO_WORD_MAX = 60;
var _poFeat = '';
var _poGroup = '';
var _poLab = {};
var _poPanelGroup = '';
var _poPanelLab = '';
var _poEditIndex = -1;
var _poPickQ = '';
var _poPickOwnOnly = false;
var _poPickScroll = false;
var _poGroupMem = (function () {
try {
var s = localStorage.getItem(_PO_GRP_STORE);
var o = s ? JSON.parse(s) : null;
return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
} catch (e) { return {}; }
})();
function _poGroupRemember(feat, name) {
if (!feat || !name) return;
_poGroupMem[feat] = name;
try { localStorage.setItem('ordinal-presetown-grp', JSON.stringify(_poGroupMem)); } catch (e) {}
}
function _poFeatList() {
var have = {};
(data.groups || []).forEach(function (g) { if (g && g.preset) have[presetFeatureOf(g)] = 1; });
return PRESET_OWN_FEATURES.filter(function (f) { return !!have[f]; });
}
function _poFeatOf() {
var fs = _poFeatList();
if (fs.indexOf(_poFeat) < 0) {
try { _poFeat = localStorage.getItem(_PO_FEAT_STORE) || ''; } catch (e) { _poFeat = ''; }
}
if (fs.indexOf(_poFeat) < 0) _poFeat = fs[0] || '';
return _poFeat;
}
function _poFeatSet(f) {
if (_poFeatList().indexOf(f) < 0) return;
_poFeat = f;
try { localStorage.setItem(_PO_FEAT_STORE, f); } catch (e) {}
}
function _poGroupsOf(feat) {
return (data.groups || []).filter(function (g) { return g && g.preset && presetFeatureOf(g) === feat; }).map(function (g) { return g.name; });
}
function _poGroupOf() {
var feat = _poFeatOf();
var gs = _poGroupsOf(feat);
if (gs.indexOf(_poGroup) < 0) {
var mem = _poGroupMem[feat];
_poGroup = (mem && gs.indexOf(mem) >= 0) ? mem : (gs[0] || '');
}
return _poGroup;
}
function _poGroupSet(name) {
var feat = _poFeatOf();
if (_poGroupsOf(feat).indexOf(name) < 0) return;
_poGroup = name;
_poGroupRemember(feat, name);
}
function _poFacCards(name) {
var g = (data.groups || []).find(function (x) { return x && x.preset && x.name === name; });
return ((g && g.cards) || []).map(function (c) { return String(cardText(c) || '').trim(); }).filter(Boolean);
}
function _poLabels(name) {
var all = _poFacCards(name);
var out = [], seen = {}, pre = 0;
all.forEach(function (t) {
var m = /^([^：]{1,20})：(.+)$/.exec(t);
if (!m) return;
pre++;
var lab = m[1].trim();
if (!lab || seen[lab]) return;
seen[lab] = 1;
out.push(lab);
});
if (!pre || pre < all.length) return [];
return out;
}
function _poLabOf(name) {
var ls = _poLabels(name);
if (!ls.length) return '';
var lab = _poLab[name];
if (ls.indexOf(lab) < 0) lab = ls[0];
_poLab[name] = lab;
return lab;
}
function _poLabCount(name, lab) {
var n = 0;
presetOwnCards(name).forEach(function (c) {
if (!c || c.off === true) return;
var l = (typeof c.label === 'string') ? c.label : '';
if (l === lab && String(c.t || '').trim()) n++;
});
return n;
}
function _poCount(name) {
var cs = presetOwnCards(name), off = 0;
cs.forEach(function (c) { if (c && c.off === true) off++; });
return { cards: cs.length, off: off, live: cs.length - off };
}
function _poFeatOwn(feat) {
var n = 0;
_poGroupsOf(feat).forEach(function (name) { n += _poCount(name).live; });
return n;
}
function _poSummary() {
var groups = 0, total = 0;
_poFeatList().forEach(function (f) {
_poGroupsOf(f).forEach(function (name) {
var n = _poCount(name).live;
if (!n) return;
groups++;
total += n;
});
});
return { groups: groups, total: total };
}
function _poOnlyNote(name, lab) {
var n = lab ? _poLabCount(name, lab) : _poCount(name).live;
if (presetOwnOnly(name)) {
return n
? '现在这一组只从你填的句子里挑，出厂的一句都不抽。'
: '现在开着，可' + (lab ? '「' + lab + '」这一档' : '这一组') + '你一句都没填——那一线这次不开口；关掉它，出厂的接回来。';
}
return '现在：出厂 ＋ 你填的 ' + n + ' 句 一起等概率抽（同文不重复占机会）。';
}
function _poFootText(name, labels) {
return (labels.length
? '按档取词：加词时选哪一档，就只在那一档被取用时和出厂句一起抽。'
: '整组取词：你填的句子和出厂这一组一起等概率抽。')
+ '出厂那一本一个字不动；「停用」是这句不再被抽到、句还留着，「删」是真从这一本拿走。这一本只在你这台设备上。';
}
function _poWordHTML(c, i) {
var off = c && c.off === true;
return '<span class="emo-word' + (off ? ' off' : '') + '"><i>' + escapeHTML(c.t) + '</i>'
+ '<button type="button" class="emo-off" data-po-edit="' + i + '" aria-label="改这句">改</button>'
+ '<button type="button" class="emo-del" data-po-del="' + i + '" aria-label="删掉' + escapeHTML(c.t) + '">删</button>'
+ '<button type="button" class="emo-off" data-po-off="' + i + '">' + (off ? '启用' : '停用') + '</button></span>';
}
function _poPickRow(kind, key, value, note) {
return '<button type="button" class="po-pick" data-po-pick="' + kind + '">'
+ '<span class="po-pick-k">' + key + '</span>'
+ '<span class="po-pick-v"><b>' + escapeHTML(value) + '</b>' + (note ? '<small>' + escapeHTML(note) + '</small>' : '') + '</span>'
+ '<span class="po-pick-ar" aria-hidden="true"></span></button>';
}
function _poPaintBody() {
var box = document.getElementById('poBody');
if (!box) return;
var name = _poGroupOf();
if (!name) { box.innerHTML = '<div class="eo-none"><b>这一档还没有预置组</b><span>等这一版把话术补进来，或者先去「系统预设字卡」看这一档。</span></div>'; return; }
var labels = _poLabels(name);
var lab = labels.length ? _poLabOf(name) : '';
var only = presetOwnOnly(name);
var h = '<button type="button" class="eo-only' + (only ? ' on' : '') + '" data-po-only="1" aria-pressed="' + (only ? 'true' : 'false') + '">'
+ '<span class="eo-only-tx"><b>只用我自设的</b><small>' + escapeHTML(_poOnlyNote(name, lab)) + '</small></span>'
+ '<span class="hub-tg' + (only ? '' : ' off') + '"></span></button>';
h += '<button type="button" class="eo-add" data-po-add="1">＋ 加一句</button>';
var rows = [];
presetOwnCards(name).forEach(function (c, i) {
if (!c || typeof c !== 'object') return;
var l = (typeof c.label === 'string') ? c.label : '';
if (l !== lab) return;
if (!String(c.t || '').trim()) return;
rows.push(_poWordHTML(c, i));
});
h += rows.length
? '<div class="emo-words">' + rows.join('') + '</div>'
: '<div class="eo-none"><b>' + (labels.length ? '「' + escapeHTML(lab) + '」这一档还没有自己填的' : '这一组还没有自己填的') + '</b><span>点上面「＋ 加一句」，一行一句；填进去的和出厂这一组一起抽，也可以整组只用你的。</span></div>';
h += '<details class="po-more"><summary>说明</summary><p>' + escapeHTML(_poFootText(name, labels)) + '</p></details>';
if (presetOwnCards(name).length) h += '<button type="button" class="po-clear" id="poClear">清空本组自设</button>';
box.innerHTML = h;
}
function renderPresetOwnPage() {
var box = document.getElementById('poList');
if (!box) return;
var feat = _poFeatOf();
var groups = _poGroupsOf(feat);
var name = _poGroupOf();
var labels = name ? _poLabels(name) : [];
var lab = labels.length ? _poLabOf(name) : '';
var cnt = name ? _poCount(name) : { live: 0, off: 0, cards: 0 };
var facN = name ? _poFacCards(name).length : 0;
var sum = _poSummary();
var h = cardSegHTML('presetown');
h += '<p class="eo-lead">给其他功能补句子。出厂只读，你填的并进这一组一起抽。</p>';
h += '<p class="po-sum">' + (sum.total
? '已填 ' + sum.total + ' 句 · ' + sum.groups + ' 个组有自设'
: '还没有自设句子 · 出厂那一本原样抽') + '</p>';
h += '<div class="po-picks">';
h += _poPickRow('feat', '功能', feat ? presetFeatureLabel(feat) : '（没有可选的功能）', groups.length + ' 组 · 你填 ' + _poFeatOwn(feat) + ' 句');
if (name) h += _poPickRow('group', '组', name, '出厂 ' + facN + ' 句 · 你填 ' + cnt.live + ' 句' + (cnt.off ? '（停用 ' + cnt.off + '）' : ''));
if (labels.length) h += _poPickRow('label', '档', lab, '你填 ' + _poLabCount(name, lab) + ' 句');
h += '</div>';
h += '<div id="poBody"></div>';
box.innerHTML = h;
_poPaintBody();
}
var _poPickKind = '';
function _poPickList() {
var feat = _poFeatOf();
var name = _poGroupOf();
if (_poPickKind === 'feat') {
return _poFeatList().map(function (f) {
var own = _poFeatOwn(f);
return { v: f, t: presetFeatureLabel(f), n: _poGroupsOf(f).length + ' 组 · 你填 ' + own + ' 句', on: f === feat, own: own > 0 };
});
}
if (_poPickKind === 'group') {
return _poGroupsOf(feat).map(function (g) {
var c = _poCount(g), fac = _poFacCards(g).length;
return { v: g, t: g, n: '出厂 ' + fac + ' 句 · 你填 ' + c.live + ' 句' + (c.off ? '（停用 ' + c.off + '）' : ''), on: g === name, own: c.live > 0 };
});
}
var lab = name ? _poLabOf(name) : '';
return _poLabels(name).map(function (L) {
var own = _poLabCount(name, L);
return { v: L, t: L, n: '你填 ' + own + ' 句', on: L === lab, own: own > 0 };
});
}
function _poPickPaint() {
var ti = document.getElementById('poPickTi');
if (ti) ti.textContent = _poPickKind === 'feat' ? '选功能' : (_poPickKind === 'group' ? '选组' : '选档');
var list = document.getElementById('poPickList');
if (!list) return;
var all = _poPickList();
var top = document.getElementById('poPickTop');
if (top) top.hidden = all.length <= 6;
var q = String(_poPickQ || '').trim().toLowerCase();
var rows = all.filter(function (o) {
if (_poPickOwnOnly && !o.own) return false;
if (q && String(o.t).toLowerCase().indexOf(q) < 0) return false;
return true;
});
rows = rows.slice().sort(function (a, b) { return (b.own ? 1 : 0) - (a.own ? 1 : 0); });
var fbtn = document.getElementById('poPickOwnOnly');
if (fbtn) {
fbtn.classList.toggle('on', _poPickOwnOnly);
fbtn.setAttribute('aria-pressed', _poPickOwnOnly ? 'true' : 'false');
}
list.innerHTML = rows.length ? rows.map(function (o) {
return '<button type="button" class="po-opt' + (o.on ? ' on' : '') + '" data-po-opt="' + escapeHTML(o.v) + '">'
+ '<span class="po-opt-tx"><b>' + escapeHTML(o.t) + '</b><small>' + escapeHTML(o.n) + '</small></span>'
+ '<span class="po-opt-ck" aria-hidden="true">✓</span></button>';
}).join('') : '<div class="eo-none"><b>没有可选项</b><span>' + (q || _poPickOwnOnly ? '换个词，或关掉「只看有自设的」再看。' : '这一栏现在空着。') + '</span></div>';
var cur = list.querySelector('.po-opt.on');
if (_poPickScroll && cur && cur.scrollIntoView) {
_poPickScroll = false;
setTimeout(function () { try { cur.scrollIntoView({ block: 'center' }); } catch (e) { try { cur.scrollIntoView(); } catch (e2) {} } }, 30);
}
}
function _poPickOpen(kind) {
if (!kind) return;
_poPickKind = kind;
_poPickQ = '';
_poPickScroll = true;
var inp = document.getElementById('poPickSearch');
if (inp) inp.value = '';
_poPickPaint();
var mask = document.getElementById('poPickMask');
if (mask) mask.hidden = false;
}
function _poPickClose() {
var m = document.getElementById('poPickMask');
if (m) m.hidden = true;
_poPickKind = '';
_poPickQ = '';
}
function _poPanelPaint() {
var name = _poPanelGroup;
var labels = _poLabels(name);
var editing = _poEditIndex >= 0;
var ti = document.getElementById('poAddTi');
if (ti) ti.textContent = (editing ? '改一句 · ' : '加一句 · ') + name;
var yes = document.getElementById('poAddYes');
if (yes) yes.textContent = editing ? '保存' : '添加';
var grp = document.getElementById('poLabGrp');
var row = document.getElementById('poLabRow');
if (grp) grp.hidden = editing || !labels.length;
if (row) {
row.innerHTML = labels.map(function (L) {
return '<button type="button" class="fchip' + (L === _poPanelLab ? ' on' : '') + '" data-po-plab="' + escapeHTML(L) + '">'
+ escapeHTML(L) + '<span class="n">' + _poLabCount(name, L) + '</span></button>';
}).join('');
}
var note = document.getElementById('poAddNote');
if (note) note.textContent = editing
? '只改这一句的正文，档名与停用状态都不动。'
: ((labels.length
? '按这一组自己的档取词：上面选一档，句子就只落在那一档；只写正文即可，带「档名：」的整行粘进来也会自动去掉这层前缀。'
: '这一组整组取词，不用选档。')
+ '一行一句，可一次粘贴多行；同一落点已写的一模一样的会跳过；超过 ' + _PO_WORD_MAX + ' 个字的截到 ' + _PO_WORD_MAX + ' 存下。');
}
function _poPanelOpen() {
var name = _poGroupOf();
if (!name) return;
_poPanelGroup = name;
_poEditIndex = -1;
var labels = _poLabels(name);
_poPanelLab = labels.length ? _poLabOf(name) : '';
var inp = document.getElementById('poInput');
if (inp) inp.value = '';
_poPanelPaint();
var mask = document.getElementById('poAddMask');
if (mask) mask.hidden = false;
if (inp) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
}
function _poPanelEdit(i) {
var name = _poGroupOf();
var c = presetOwnCards(name)[i];
if (!c || typeof c !== 'object') return;
_poPanelGroup = name;
_poPanelLab = (typeof c.label === 'string') ? c.label : '';
_poEditIndex = Number(i);
var inp = document.getElementById('poInput');
if (inp) inp.value = String(c.t || '');
_poPanelPaint();
var mask = document.getElementById('poAddMask');
if (mask) mask.hidden = false;
if (inp) setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 60);
}
function _poPanelClose() {
var m = document.getElementById('poAddMask');
if (m) m.hidden = true;
_poPanelGroup = '';
_poPanelLab = '';
_poEditIndex = -1;
}
function _poPanelSubmit() {
var name = _poPanelGroup;
if (!name) return;
var labels = _poLabels(name);
var lab = labels.length ? _poPanelLab : '';
if (_poEditIndex < 0 && labels.length && !lab) { _poPanelPaint(); showToast('先选一档'); return; }
var inp = document.getElementById('poInput');
var raw = inp ? inp.value : '';
if (!String(raw).trim()) { showToast('先写一句'); return; }
var g = presetOwnEnsure(name);
if (!g) return;
if (_poEditIndex >= 0) {
var ec = g.cards[_poEditIndex];
if (!ec || typeof ec !== 'object') { _poPanelClose(); return; }
var elab = (typeof ec.label === 'string') ? ec.label : '';
var et = String(raw).split(/\r\n|\r|\n|\u2028|\u2029/)[0].trim();
if (elab && et.indexOf(elab + '：') === 0) et = et.slice(elab.length + 1).trim();
if (!et) { showToast('先写一句'); return; }
if (et.length > _PO_WORD_MAX) et = et.slice(0, _PO_WORD_MAX);
var edup = g.cards.some(function (c, idx) {
if (idx === _poEditIndex || !c || typeof c !== 'object') return false;
return ((typeof c.label === 'string') ? c.label : '') === elab && String(c.t || '') === et;
});
if (edup) { showToast('这一落点已经有一句一样的了'); return; }
ec.t = et;
save();
_poPanelClose();
renderPresetOwnPage();
showToast('改好了');
return;
}
var lines = String(raw).split(/\r\n|\r|\n|\u2028|\u2029/);
var added = 0, dup = 0, cut = 0;
for (var i = 0; i < lines.length; i++) {
var one = String(lines[i] || '').trim();
if (!one) continue;
var t = one;
if (lab && t.indexOf(lab + '：') === 0) t = t.slice(lab.length + 1).trim();
if (!t) continue;
if (t.length > _PO_WORD_MAX) { t = t.slice(0, _PO_WORD_MAX); cut++; }
var same = g.cards.some(function (c) {
if (!c || typeof c !== 'object') return false;
var l = (typeof c.label === 'string') ? c.label : '';
return l === lab && String(c.t || '') === t;
});
if (same) { dup++; continue; }
g.cards.push({ t: t, label: lab, off: false });
added++;
}
save();
_poPanelClose();
renderPresetOwnPage();
showToast((added ? '加了 ' + added + ' 句' : (dup ? '这些这一落点里已有' : '没加进一句'))
+ (dup ? '，' + dup + ' 句已有' : '') + (cut ? '，' + cut + ' 句超 ' + _PO_WORD_MAX + ' 字截存' : '')
+ (lab ? ' · 落在「' + lab + '」' : ''));
}
document.addEventListener('click', function (ev) {
var host = document.getElementById('poList');
var mask = document.getElementById('poAddMask');
var pickMask = document.getElementById('poPickMask');
var inPage = (host && host.contains(ev.target)) || (mask && mask.contains(ev.target)) || (pickMask && pickMask.contains(ev.target));
if (!inPage) return;
var pick = ev.target.closest('[data-po-pick]');
if (pick) { _poPickOpen(pick.dataset.poPick); return; }
if (ev.target.closest('#poPickOwnOnly')) { _poPickOwnOnly = !_poPickOwnOnly; _poPickPaint(); return; }
var opt = ev.target.closest('[data-po-opt]');
if (opt) {
var v = String(opt.dataset.poOpt || '');
if (_poPickKind === 'feat') { _poFeatSet(v); _poGroup = ''; }
else if (_poPickKind === 'group') { _poGroupSet(v); }
else if (_poPickKind === 'label') {
var nm0 = _poGroupOf();
if (_poLabels(nm0).indexOf(v) >= 0) _poLab[nm0] = v;
}
_poPickClose();
renderPresetOwnPage();
return;
}
if (ev.target.closest('#poPickClose')) { _poPickClose(); return; }
if (ev.target === pickMask) { _poPickClose(); return; }
if (ev.target.closest('[data-po-only]')) {
var g = presetOwnEnsure(_poGroupOf());
if (!g) return;
g.only = g.only !== true;
save();
_poPaintBody();
return;
}
if (ev.target.closest('[data-po-add]')) { _poPanelOpen(); return; }
var ed = ev.target.closest('[data-po-edit]');
if (ed) { _poPanelEdit(Number(ed.dataset.poEdit)); return; }
var sw = ev.target.closest('[data-po-off]');
if (sw) {
var c = presetOwnCards(_poGroupOf())[Number(sw.dataset.poOff)];
if (!c) return;
c.off = c.off === true ? false : true;
save();
_poPaintBody();
return;
}
var cl = ev.target.closest('#poClear');
if (cl) {
if (!cl.classList.contains('arm')) {
var n = presetOwnCards(_poGroupOf()).length;
cl.classList.add('arm');
cl.textContent = '确认清空这 ' + n + ' 句？';
clearTimeout(cl._poArmT);
cl._poArmT = setTimeout(function () {
if (cl && cl.isConnected) { cl.classList.remove('arm'); cl.textContent = '清空本组自设'; }
}, 2500);
return;
}
var gcl = presetOwnEnsure(_poGroupOf());
if (!gcl) return;
gcl.cards = [];
gcl.only = false;
save();
_poPaintBody();
showToast('清空了这一组的自设句');
return;
}
var del = ev.target.closest('[data-po-del]');
if (del) {
var name = _poGroupOf();
var arr = presetOwnCards(name);
var idx = Number(del.dataset.poDel);
var gone = arr[idx];
if (!gone) return;
arr.splice(idx, 1);
save();
_poPaintBody();
if (gone) showToast('删掉了「' + gone.t + '」');
return;
}
var pl = ev.target.closest('[data-po-plab]');
if (pl) { _poPanelLab = String(pl.dataset.poPlab || '').trim(); _poPanelPaint(); return; }
if (ev.target.closest('#poAddYes')) { _poPanelSubmit(); return; }
if (ev.target.closest('#poAddNo') || ev.target.closest('#poAddClose')) { _poPanelClose(); return; }
if (ev.target === mask) _poPanelClose();
});
document.addEventListener('input', function (ev) {
if (!ev.target || ev.target.id !== 'poPickSearch') return;
_poPickQ = ev.target.value;
_poPickPaint();
});
(window.__CHUNK_OK__ = window.__CHUNK_OK__ || {})['presetown'] = true;
