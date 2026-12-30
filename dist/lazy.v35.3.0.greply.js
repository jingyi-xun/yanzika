// 本件由 tools/assemble.py 生成·勿手改：首屏 JS 分片（进这一页那一刻才取），源＝js/ 那些拆分件
var _GR_TAB = 'pace';
var _GR_SK = 'all';
var _GR_SCID = '';
var _GR_RANGE = {
rsMin: [1, 3600], rsMax: [1, 3600], replyMin: [1, 10], replyMax: [1, 10],
rnProb: [0, 100], rnTipProb: [0, 100], strayProb: [0, 100], referProb: [0, 100], meantProb: [0, 100],
pyProb: [0, 100], pyMin: [1, 20], pyMax: [1, 20], tsMin: [1, 10], tsMax: [1, 10],
touchProb: [0, 100], stickerProb: [0, 100], emojiProb: [0, 100], emojiBigProb: [0, 100], emojiBigMode: [0, 2], kaomojiProb: [0, 100],
imageProb: [0, 100], voiceProb: [0, 100], quoteProb: [0, 100], rcProb: [0, 100], rcRefix: [0, 100],
asProb: [0, 100], asMin: [1, 720], asMax: [1, 720], asCountMin: [1, 10], asCountMax: [1, 10],
asGroupProb: [0, 100], flashProb: [0, 100], mbOpenProb: [0, 100]
};
var _GR_CATS = [
{ id: 'pace', name: '回复节奏' },
{ id: 'score', name: '打分与理解' },
{ id: 'express', name: '表达方式' },
{ id: 'card', name: '卡片玩法' },
{ id: 'active', name: '主动消息' },
{ id: 'collect', name: '信箱与收藏' },
{ id: 'moments', name: '朋友圈' },
{ id: 'world', name: '世界感知' },
{ id: 'sx', name: '时讯与心讯' },
{ id: 'call', name: '通话' },
{ id: 'my', name: '我方输入' },
{ id: 'feat', name: '功能开关' }
];
var _GR_PUNCT = [
['pyPunctSpace', '空格'], ['pyPunctDou', '，'], ['pyPunctPer', '。'], ['pyPunctEx', '！'],
['pyPunctQ', '？'], ['pyPunctEl', '......'], ['pyPunctDash', '——'], ['pyPunctNl', '换行']
];
var _GR_EMO_MODES = [['off', '关'], ['xingyan', '星言'], ['mochi', 'mochi'], ['mixed', '混合']];
var _GR_MOM_LABEL = {
publishProbability: '发圈概率（%）', dailyMaxMoments: '每天最多几条', minPublishIntervalMin: '发圈最短间隔（分）',
maxPublishIntervalMin: '发圈最长间隔（分）', publishCooldownMin: '发圈冷却（分）', minCardsInMoment: '一条动态最少字卡',
maxCardsInMoment: '一条动态最多字卡', useKaomojiProb: '动态颜文字概率（%）', useEmojiProb: '动态 emoji 概率（%）',
useStickerProb: '动态表情包概率（%）', useImageProb: '动态图片概率（%）', multiCardProbability: '多卡评论概率（%）',
maxCardsInComment: '一条评论最多字卡', useStickerInComment: '评论表情包概率（%）', useImageInComment: '评论图片概率（%）',
useKaomojiInComment: '评论颜文字概率（%）', useEmojiInComment: '评论 emoji 概率（%）',
taCommentOnMyPostProbability: 'TA 主动评论我动态（%）', taStickerProbability: 'TA 主动贴贴纸（%）',
taStickerMinSec: 'TA 贴纸最短（秒）', taStickerMaxSec: 'TA 贴纸最长（秒）', stickerReplyProbability: '回贴概率（%）',
stickerReplyMinSec: '回贴最短（秒）', stickerReplyMaxSec: '回贴最长（秒）', likeProbability: '点赞概率（%）',
likeMinSec: '点赞最短（秒）', likeMaxSec: '点赞最长（秒）', commentProbability: '评论概率（%）',
commentMinSec: '评论最短（秒）', commentMaxSec: '评论最长（秒）', replyProbability: '回复评论概率（%）',
replyMinSec: '回复评论最短（秒）', replyMaxSec: '回复评论最长（秒）', returnLikeProbability: '回赞概率（%）',
taCollectProb: 'TA 自动收藏动态概率（%）'
};
var _GR_MM_KEYS = Object.keys(_GR_MOM_LABEL);
var _GR_MB_KEYS = [
['minCardCount', '一封信最少字卡', 1, 99], ['maxCardCount', '一封信最多字卡', 1, 99],
['writeProbability', 'TA 主动写信概率（%）', 0, 100], ['dailyMaxLetters', '每天最多主动写几封', 0, 99],
['minWriteMinutes', '主动写信最短间隔（分）', 1, 1440], ['maxWriteMinutes', '主动写信最长间隔（分）', 1, 1440],
['replyProbability', 'TA 回信概率（%）', 0, 100], ['minReplyMinutes', '回信最短间隔（分）', 1, 1440],
['maxReplyMinutes', '回信最长间隔（分）', 1, 1440], ['minAttachCount', '一封信最少夹图', 0, 10],
['maxAttachCount', '一封信最多夹图', 0, 10]
];
var _GR_MB_BOOLS = [
['writeEnabled', '允许 TA 主动写信'], ['punctEnabled', '信件字卡拼接随机标点'], ['useKaomoji', '正文用颜文字'],
['useEmoji', '正文用 emoji'], ['attachSticker', '夹表情包'], ['attachImage', '夹图片']
];
var _GR_CALL_KEYS = [
['answerProb', '接通概率（%）', 0, 100], ['rejectProb', '拒绝概率（%）', 0, 100],
['missProb', '未接概率（%）', 0, 100], ['busyProb', '忙线概率（%）', 0, 100],
['ringMin', '响铃最快（秒）', 1, 60], ['ringMax', '响铃最慢（秒）', 1, 60],
['callMinLen', '通话最短（分）', 1, 60], ['callMaxLen', '通话最长（分）', 1, 1440],
['incomingProb', 'TA 主动打来概率（%）', 0, 100], ['incomingRingMin', '来电响铃最快（秒）', 1, 120],
['incomingRingMax', '来电响铃最慢（秒）', 1, 120], ['incomingMin', '来电间隔最快（分）', 1, 1440],
['incomingMax', '来电间隔最慢（分）', 1, 1440], ['incomingVideoProb', '来电是视频概率（%）', 0, 100],
['voiceGreetProb', '接通语音概率（%）', 0, 100], ['voiceGreetMin', '接通语音最少几条', 1, 5],
['voiceGreetMax', '接通语音最多几条', 1, 5], ['miniVoiceProb', '小框出声概率（%）', 0, 100]
];
var _GR_CALL_BOOLS = [
['incomingEnable', '允许 TA 主动来电'], ['noAutoHangup', '禁止 TA 主动挂断'],
['voiceGreetEnable', '接通时播放专属字卡语音'], ['miniVoiceEnable', '视频小框里 TA 会自己出声']
];
var _GR_SX_KEYS = [
['perMin', '回复每次最少条数', 1, 7], ['perMax', '回复每次最多条数', 1, 7],
['cardMin', '回复一条最少字卡', 1, 5], ['cardMax', '回复一条最多字卡', 1, 5],
['actPerMin', '主动每次最少条数', 1, 7], ['actPerMax', '主动每次最多条数', 1, 7],
['actCardMin', '主动一条最少字卡', 1, 5], ['actCardMax', '主动一条最多字卡', 1, 5]
];
var _GR_SX_PUNCT = [['space', '空格'], ['dou', '，'], ['per', '。'], ['ex', '！'], ['q', '？'], ['el', '......'], ['dash', '——'], ['nl', '换行']];
var _GR_SPEC_RANGE = {};
_GR_MB_KEYS.forEach(x => { _GR_SPEC_RANGE['mb.' + x[0]] = [x[2], x[3]]; });
_GR_CALL_KEYS.forEach(x => { _GR_SPEC_RANGE['call.' + x[0]] = [x[2], x[3]]; });
_GR_SX_KEYS.forEach(x => { _GR_SPEC_RANGE['sx.by.' + x[0]] = [x[2], x[3]]; });
var _GR_MM_RANGES = { dailyMaxMoments:[0,99], minPublishIntervalMin:[1,1440], maxPublishIntervalMin:[1,1440], publishCooldownMin:[0,1440], minCardsInMoment:[1,99], maxCardsInMoment:[1,99], maxCardsInComment:[1,20], taStickerMinSec:[1,3600], taStickerMaxSec:[1,3600], stickerReplyMinSec:[1,3600], stickerReplyMaxSec:[1,3600], likeMinSec:[1,3600], likeMaxSec:[1,3600], commentMinSec:[1,3600], commentMaxSec:[1,3600], replyMinSec:[1,3600], replyMaxSec:[1,3600] };
Object.keys(_GR_MM_RANGES).forEach(k => { _GR_SPEC_RANGE['mom.' + k] = _GR_MM_RANGES[k]; });
Object.keys(_GR_MOM_LABEL).forEach(k => { if (!_GR_SPEC_RANGE['mom.' + k]) _GR_SPEC_RANGE['mom.' + k] = [0, 100]; });
['cj.talkBlinkProb','cj.hideProb','cj.hideWake','cj.luck','xn.replyMin','xn.replyMax'].forEach(k => { if (!_GR_SPEC_RANGE[k]) _GR_SPEC_RANGE[k] = [0, 100]; });
_GR_SPEC_RANGE['cj.luck'] = [0, 3];
_GR_SPEC_RANGE['xn.replyMin'] = [1, 5];
_GR_SPEC_RANGE['xn.replyMax'] = [1, 5];
function _grEsc(s) {
return (typeof escapeHTML === 'function') ? escapeHTML(String(s == null ? '' : s))
: String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}
function _grDefs() { return (typeof defaults !== 'undefined' && defaults) || {}; }
function _grSingles() { return ((data && data.contacts) || []).filter(c => c && c.id && c.kind !== 'group'); }
function _grGroups() { return ((data && data.contacts) || []).filter(c => c && c.id && c.kind === 'group'); }
function _grFirstCid() { const s = _grSingles()[0]; return s ? s.id : ''; }
function _grTargetCid() { return (_GR_SK !== 'all' && _GR_SCID) ? _GR_SCID : ''; }
function _grBook() {
const tid = _grTargetCid();
const cid = tid || _grFirstCid();
if (cid && data && data.chatSettings && data.chatSettings[cid] && typeof data.chatSettings[cid] === 'object') return data.chatSettings[cid];
if (tid) return {};
return (data && data.behavior) || (_grDefs().behavior) || {};
}
function _grOvMap(mapName) {
const tid = _grTargetCid();
if (!tid) return null;
const m = data && data[mapName];
const o = (m && typeof m === 'object') ? m[tid] : null;
return (o && typeof o === 'object' && !Array.isArray(o)) ? o : null;
}
function _grObjScoped(name, mapName) {
const base = _grObj(name);
if (!mapName) return base;
const ov = _grOvMap(mapName);
return ov ? Object.assign(base, ov) : base;
}
function _grEmScoped() { return _grObjScoped('emotion', 'emotionBy'); }
function _grWbScoped() { return _grObjScoped('wishBack', 'wishBackBy'); }
function _grMbScoped() { return _grObjScoped('mailbox', 'mailboxSettings'); }
function _grMomScoped() { return _grObjScoped('momentsSettings', 'momentsBy'); }
function _grCallScoped() {
const base = _grCallObj();
const tid = _grTargetCid();
const ov = tid && data.callSettingsBy && data.callSettingsBy[tid];
return (ov && typeof ov === 'object') ? Object.assign(base, ov) : base;
}
function _grColScoped() {
const base = _grObj('collectSettings');
const tid = _grTargetCid();
if (!tid) return base;
const ov = data.collectBy && data.collectBy[tid];
if (ov && typeof ov === 'object') {
['taMsgProb', 'taMailProb', 'taSendProb'].forEach(k => { if (typeof ov[k] === 'number' && isFinite(ov[k])) base[k] = ov[k]; });
}
return base;
}
function _grSetOv(mapName, key, val) {
const tid = _grTargetCid();
if (!tid) return false;
if (!data[mapName] || typeof data[mapName] !== 'object') data[mapName] = {};
const map = data[mapName];
const cur = (map[tid] && typeof map[tid] === 'object') ? map[tid] : (map[tid] = {});
cur[key] = val;
return true;
}
function _grBhV(k, d) {
const b = _grBook();
let v = b[k];
if (v === undefined || v === null || v === '') v = (_grDefs().behavior || {})[k];
return (v === undefined || v === null || v === '') ? d : v;
}
function _grBhOn(k) { return _grBhV(k, true) !== false; }
function _grObj(name) {
const d = _grDefs()[name] || {};
const o = (data && data[name] && typeof data[name] === 'object') ? data[name] : {};
return Object.assign({}, d, o);
}
function _grNumParse(v, dflt) {
const s = (typeof numInputText === 'function') ? numInputText(v) : String(v == null ? '' : v).trim();
if (s === '') return null;
const n = Number(s);
return Number.isFinite(n) ? Math.round(n) : dflt;
}
function _grClamp(k, v) {
const r = _GR_RANGE[k];
if (!r) return Math.max(0, Math.min(100, Math.round(v)));
return Math.max(r[0], Math.min(r[1], Math.round(v)));
}
function _grSaveDot() { if (typeof autoSaveToast === 'function') autoSaveToast('全站回复设置已保存'); }
function _grRefreshAll() {
try { if (typeof save === 'function') save(); } catch (e) {}
try { if (typeof renderProfile === 'function') renderProfile(); } catch (e) {}
try { if (typeof renderFoldSummaries === 'function') renderFoldSummaries(); } catch (e) {}
_grPaintValues();
}
function _grEachBook(fn) {
if (!data) return;
if (!data.chatSettings || typeof data.chatSettings !== 'object') data.chatSettings = {};
const seen = {};
((data.contacts) || []).forEach(c => {
if (!c || !c.id) return;
let b = data.chatSettings[c.id];
if (!b || typeof b !== 'object') b = data.chatSettings[c.id] = {};
seen[c.id] = 1;
fn(b, c);
});
if (!Object.keys(seen).length) {
if (!data.behavior || typeof data.behavior !== 'object') data.behavior = {};
fn(data.behavior, null);
}
if (data.activeChat && data.chatSettings[data.activeChat]) data.behavior = data.chatSettings[data.activeChat];
}
function _grNormBook(b) {
[['rsMin', 'rsMax'], ['replyMin', 'replyMax'], ['pyMin', 'pyMax'], ['tsMin', 'tsMax']].forEach(p => {
if (typeof b[p[0]] === 'number' && typeof b[p[1]] === 'number' && b[p[1]] < b[p[0]]) b[p[1]] = b[p[0]];
});
if (typeof b.asMin === 'number' && typeof b.asMax === 'number' && b.asMax < b.asMin) b.asMax = b.asMin;
if (typeof b.asCountMin === 'number' && typeof b.asCountMax === 'number' && b.asCountMax < b.asCountMin) b.asCountMax = b.asCountMin;
}
function _grEachScopedBook(fn) {
if (_GR_SK === 'all') { _grEachBook(fn); return; }
const tid = _grTargetCid();
if (!tid) { _grEachBook(fn); return; }
if (!data.chatSettings || typeof data.chatSettings !== 'object') data.chatSettings = {};
let b = data.chatSettings[tid];
if (!b || typeof b !== 'object') b = data.chatSettings[tid] = JSON.parse(JSON.stringify(_grDefs().behavior || {}));
fn(b);
if (data.activeChat === tid) data.behavior = b;
}
function _grSetBh(k, raw) {
const inv = k.charAt(0) === '!';
const key = inv ? k.slice(1) : k;
const val = inv ? !raw : raw;
_grEachScopedBook(b => {
if (typeof val === 'boolean') b[key] = val;
else if (typeof val === 'number') b[key] = _grClamp(key, val);
else b[key] = val;
_grNormBook(b);
});
if (_GR_SK === 'all' && data && data.groupBh && typeof data.groupBh === 'object') {
Object.keys(data.groupBh).forEach(gid => {
const g = data.groupBh[gid];
if (!g || !g.bh || typeof g.bh !== 'object') return;
Object.keys(g.bh).forEach(nm => {
const pt = g.bh[nm];
if (pt && typeof pt === 'object' && Object.prototype.hasOwnProperty.call(pt, key)) pt[key] = val;
});
});
}
_grSaveDot(); _grRefreshAll();
}
function _grSpecClamp(k, v) {
const r = _GR_SPEC_RANGE[k] || [0, 100];
return Math.max(r[0], Math.min(r[1], Math.round(v)));
}
function _grPlanRec(cid) {
if (!data.planLib || typeof data.planLib !== 'object') data.planLib = { custom: [], by: {} };
if (!data.planLib.by || typeof data.planLib.by !== 'object') data.planLib.by = {};
let rec = data.planLib.by[cid];
if (!rec || typeof rec !== 'object') rec = data.planLib.by[cid] = { cur: '', auto: false, why: '', at: 0, sig: '', hit: { id: '', n: 0 }, swap: 8, swapAt: 0 };
if (typeof rec.swap !== 'number' || !isFinite(rec.swap)) rec.swap = 8;
if (!rec.hit || typeof rec.hit !== 'object') rec.hit = { id: '', n: 0 };
return rec;
}
function _grSetSpecial(k, v) {
if (k.indexOf('tw.') === 0 || k.indexOf('rs.') === 0 || k.indexOf('ud.') === 0) {
const m = k.slice(0, 2), fld = k.slice(3);
const nm = m === 'tw' ? 'topicWill' : (m === 'rs' ? 'replySat' : 'understand');
const base = _grObj(nm);
if (fld === 'on') base.on = !!v;
else if (fld === 'prob') base.prob = Math.max(0, Math.min(100, Math.round(v)));
else if (fld === 'group') base.group = (v === 'all' || v === 'each') ? v : 'reply';
else if (fld === 'scope') base.scope = v === 'ids' ? 'ids' : 'all';
if (nm === 'topicWill') { if (!Array.isArray(base.ids)) base.ids = []; }
data[nm] = base; _grSaveDot(); _grRefreshAll(); return;
}
if (k.indexOf('wb.') === 0) {
const fld = k.slice(3);
const val = fld === 'on' ? !!v : Math.max(0, Math.min(100, Math.round(v)));
if (_GR_SK !== 'all' && fld !== 'on') {
_grSetOv('wishBackBy', fld, val);
} else {
const wb = _grObj('wishBack');
wb[fld] = val;
data.wishBack = wb;
if (_GR_SK === 'all') data.wishBackBy = {};
}
_grSaveDot(); _grRefreshAll(); return;
}
if (k.indexOf('em.') === 0) {
if (_GR_SK === 'group') return;
const fld = k.slice(3);
let val;
if (fld === 'mode') val = (v === 'xingyan' || v === 'mochi' || v === 'mixed') ? v : 'off';
else if (fld === 'tagStyle') val = v === 'frame' ? 'frame' : 'plain';
else if (fld === 'tagGroup') val = !!v;
else val = Math.max(0, Math.min(100, Math.round(v)));
if (_GR_SK !== 'all') _grSetOv('emotionBy', fld, val);
else { const em = _grObj('emotion'); em[fld] = val; data.emotion = em; data.emotionBy = {}; }
_grSaveDot(); _grRefreshAll(); return;
}
if (k.indexOf('col.') === 0) {
const fld = k.slice(4);
const isProb = fld === 'taMsgProb' || fld === 'taMailProb' || fld === 'taSendProb';
if (_GR_SK !== 'all' && isProb) {
_grSetOv('collectBy', fld, Math.max(0, Math.min(100, Math.round(v))));
_grSaveDot(); _grRefreshAll(); return;
}
const cs = _grObj('collectSettings');
if (fld === 'taMsgOn' || fld === 'taMailOn' || fld === 'taSendOn') cs[fld] = v ? 1 : 0;
else if (fld === 'taSendMin' || fld === 'taSendMax') cs[fld] = Math.max(1, Math.min(5, Math.round(v)));
else cs[fld] = Math.max(0, Math.min(100, Math.round(v)));
if (cs.taSendMax < cs.taSendMin) cs.taSendMax = cs.taSendMin;
data.collectSettings = cs;
if (_GR_SK === 'all') data.collectBy = {};
_grSaveDot(); _grRefreshAll(); return;
}
if (k.indexOf('mb.') === 0) {
const fld = k.slice(3);
if (_GR_SK !== 'all') {
const val = (typeof v === 'boolean') ? v : _grSpecClamp(k, v);
_grSetOv('mailboxSettings', fld, val);
_grSaveDot(); _grRefreshAll(); return;
}
const mb = _grObj('mailbox');
if (typeof v === 'boolean') mb[fld] = v;
else mb[fld] = _grSpecClamp(k, v);
mb.maxCardCount = Math.max(mb.minCardCount || 1, mb.maxCardCount || 1);
mb.maxWriteMinutes = Math.max(mb.minWriteMinutes || 1, mb.maxWriteMinutes || 1);
mb.maxReplyMinutes = Math.max(mb.minReplyMinutes || 1, mb.maxReplyMinutes || 1);
mb.maxAttachCount = Math.max(mb.minAttachCount || 0, mb.maxAttachCount || 0);
data.mailbox = mb;
data.mailboxSettings = {};
_grSaveDot(); _grRefreshAll(); return;
}
if (k.indexOf('mom.') === 0) {
const fld = k.slice(4);
if (_GR_SK !== 'all' && fld !== 'momentPopup') {
const val = (fld === 'postEnabled') ? !!v : _grSpecClamp(k, v);
_grSetOv('momentsBy', fld, val);
_grSaveDot(); _grRefreshAll(); return;
}
const ms = _grObj('momentsSettings');
if (fld === 'postEnabled' || fld === 'momentPopup') ms[fld] = !!v;
else ms[fld] = _grSpecClamp(k, v);
['maxPublishIntervalMin:minPublishIntervalMin', 'maxCardsInMoment:minCardsInMoment', 'taStickerMaxSec:taStickerMinSec', 'stickerReplyMaxSec:stickerReplyMinSec', 'likeMaxSec:likeMinSec', 'commentMaxSec:commentMinSec', 'replyMaxSec:replyMinSec'].forEach(pair => {
const a = pair.split(':')[0], b = pair.split(':')[1];
if (ms[a] < ms[b]) ms[a] = ms[b];
});
data.momentsSettings = ms;
data.momentsBy = {};
_grSaveDot(); _grRefreshAll(); return;
}
if (k.indexOf('cj.') === 0) {
const fld = k.slice(3);
if (fld === 'cardProb') {
const p = Math.max(0, Math.min(100, Math.round(v)));
if (!data.cjian) data.cjian = {};
if (!data.cjian.by || typeof data.cjian.by !== 'object') data.cjian.by = {};
const tid = _grTargetCid();
((data.contacts) || []).forEach(c => {
if (!c || !c.id || c.kind === 'group') return;
if (tid && c.id !== tid) return;
const en = data.cjian.by[c.id] && typeof data.cjian.by[c.id] === 'object' ? data.cjian.by[c.id] : (data.cjian.by[c.id] = {});
en.cardProb = p; en.cardNext = 0;
});
_grSaveDot(); _grRefreshAll(); return;
}
if (fld === 'timeOn' && _GR_SK !== 'all' && _grTargetCid()) {
if (!data.cjian) data.cjian = {};
if (!data.cjian.by || typeof data.cjian.by !== 'object') data.cjian.by = {};
const tid = _grTargetCid();
const en = data.cjian.by[tid] && typeof data.cjian.by[tid] === 'object' ? data.cjian.by[tid] : (data.cjian.by[tid] = {});
en.timeOn = !!v;
_grSaveDot(); _grRefreshAll(); return;
}
const r = _grObj('cjian');
const bools = ['enabled', 'moodOn', 'sgOn', 'readOn', 'btOn', 'ngOn', 'undOn', 'timeOn', 'chipOn', 'talkBlinkOn', 'hideOn', 'hideTimeOn'];
if (bools.indexOf(fld) >= 0) r[fld] = !!v;
else if (fld === 'luck') r.luck = Math.max(0, Math.min(3, Math.round(v)));
else r[fld] = Math.max(0, Math.min(100, Math.round(v)));
if (fld === 'timeOn' && r.by && typeof r.by === 'object') {
((data.contacts) || []).forEach(c => { if (c && c.id && r.by[c.id] && typeof r.by[c.id] === 'object') delete r.by[c.id].timeOn; });
}
data.cjian = r;
try { if (fld === 'chipOn' && typeof updateCjChip === 'function') updateCjChip(); } catch (e) {}
_grSaveDot(); _grRefreshAll(); return;
}
if (k === 'sx.actAll') {
if (!data.shixun || typeof data.shixun !== 'object') data.shixun = { by: {} };
if (typeof sxSetGlobalAct === 'function') sxSetGlobalAct(!!v);
else { data.shixun.actAll = !!v; _grSaveDot(); _grRefreshAll(); }
return;
}
if (k.indexOf('sx.pk.') === 0) {
const pk = k.slice(6);
let ok = false;
_grSxEach(b => {
if (!Array.isArray(b.punctKeys)) b.punctKeys = _GR_SX_DEF.punctKeys.slice();
const i = b.punctKeys.indexOf(pk);
if (i >= 0) {
if (b.punctKeys.length <= 1) return;
b.punctKeys.splice(i, 1); ok = true;
} else { b.punctKeys.push(pk); ok = true; }
});
if (!ok) { if (typeof showToast === 'function') showToast('至少保留一个拼接符号'); return; }
_grSaveDot(); _grRefreshAll(); return;
}
if (k.indexOf('sx.by.') === 0) {
const fld = k.slice(6);
_grSxEach(b => {
if (fld === 'active' || fld === 'punct') b[fld] = !!v;
else b[fld] = _grSpecClamp(k, v);
});
_grSaveDot(); _grRefreshAll(); return;
}
if (k.indexOf('xn.') === 0) {
const fld = k.slice(3), x = _grXnx();
if (fld === 'replyMode') x.replyMode = v === 'one' ? 'one' : 'random';
else if (fld === 'pickMode') x.pickMode = v === 'multi' ? 'multi' : 'one';
else if (fld === 'wishMode') x.wishMode = v === 'hold' ? 'hold' : 'auto';
else if (fld === 'replyMin' || fld === 'replyMax') {
const n = Math.max(1, Math.min(5, Math.round(v)));
if (fld === 'replyMin') { x.replyMin = n; if ((Number(x.replyMax) || 3) < n) x.replyMax = n; }
else { x.replyMax = n; if ((Number(x.replyMin) || 1) > n) x.replyMin = n; }
}
data.xinxun = x;
_grSaveDot(); _grRefreshAll(); return;
}
if (k === 'call.resume') { data.callResumeOnReload = !!v; _grSaveDot(); _grRefreshAll(); return; }
if (k.indexOf('call.') === 0) {
const fld = k.slice(5);
const val = (typeof v === 'boolean') ? v : _grSpecClamp(k, v);
if (_GR_SK !== 'all') {
_grSetOv('callSettingsBy', fld, val);
const c2 = _grCallScoped();
if (c2.ringMax < c2.ringMin) _grSetOv('callSettingsBy', 'ringMax', c2.ringMin);
if (c2.callMaxLen < c2.callMinLen) _grSetOv('callSettingsBy', 'callMaxLen', c2.callMinLen);
if (c2.incomingRingMax < c2.incomingRingMin) _grSetOv('callSettingsBy', 'incomingRingMax', c2.incomingRingMin);
if (c2.incomingMax < c2.incomingMin) _grSetOv('callSettingsBy', 'incomingMax', c2.incomingMin);
if (c2.voiceGreetMax < c2.voiceGreetMin) _grSetOv('callSettingsBy', 'voiceGreetMax', c2.voiceGreetMin);
_grSaveDot(); _grRefreshAll(); return;
}
const cs = _grCallObj();
cs[fld] = val;
if (cs.ringMax < cs.ringMin) cs.ringMax = cs.ringMin;
if (cs.callMaxLen < cs.callMinLen) cs.callMaxLen = cs.callMinLen;
if (cs.incomingRingMax < cs.incomingRingMin) cs.incomingRingMax = cs.incomingRingMin;
if (cs.incomingMax < cs.incomingMin) cs.incomingMax = cs.incomingMin;
if (cs.voiceGreetMax < cs.voiceGreetMin) cs.voiceGreetMax = cs.voiceGreetMin;
data.callSettings = cs;
data.callSettingsBy = {};
_grSaveDot(); _grRefreshAll(); return;
}
if (k === 'ref.on') { data.referOn = !!v; _grSaveDot(); _grRefreshAll(); return; }
if (k === 'ref.meantOn') { data.meantOn = !!v; _grSaveDot(); _grRefreshAll(); return; }
if (k === 'my.batchSend') { data.batchSend = !!v; _grSaveDot(); _grRefreshAll(); return; }
if (k === 'my.voiceSend') { data.voiceSend = !!v; _grSaveDot(); _grRefreshAll(); return; }
if (k === 'my.videoSend') { data.videoSend = !!v; _grSaveDot(); _grRefreshAll(); return; }
if (k === 'my.delMsgOn') { data.delMsgOn = !!v; _grSaveDot(); _grRefreshAll(); return; }
if (k === 'plan.swap') { _grPlanSwap(v); return; }
if (k === 'silent.all') {
const list = (data.contacts || []).filter(c => c && c.id);
if (typeof setChatSilent === 'function') {
list.forEach(c => setChatSilent(c.id, !!v));
if (typeof silentPrune === 'function') { try { silentPrune(); } catch (e) {} }
}
_grSaveDot(); _grRefreshAll(); return;
}
}
function _grPlanSwap(v) {
((_GR_SK === 'all') ? _grSingles() : ((data.contacts || []).filter(c => c && c.id === _GR_SCID))).forEach(c => { _grPlanRec(c.id).swap = Math.max(0, Math.min(100, Math.round(v))); });
_grSaveDot(); _grRefreshAll();
}
function _grPlanAuto(on) {
((_GR_SK === 'all') ? _grSingles() : ((data.contacts || []).filter(c => c && c.id === _GR_SCID))).forEach(c => { const r = _grPlanRec(c.id); r.auto = !!on; if (!on) r.hit = { id: '', n: 0 }; });
_grSaveDot(); _grRefreshAll();
}
function _grPlanSave() {
const inp = document.getElementById('grPlanName');
const name = inp ? String(inp.value || '').trim().slice(0, 12) : '';
if (!data.planLib || typeof data.planLib !== 'object') data.planLib = { custom: [], by: {} };
if (!Array.isArray(data.planLib.custom)) data.planLib.custom = [];
if (data.planLib.custom.length >= 20) { if (typeof showToast === 'function') showToast('自存方案已满 20 套，先删一套再存'); return; }
const bh = _grBook(), dflt = _grDefs().behavior || {}, keys = {};
let n = 0;
if (typeof PLAN_KEYS !== 'undefined') PLAN_KEYS.forEach(k => {
if (!Object.prototype.hasOwnProperty.call(bh, k)) return;
if (Object.prototype.hasOwnProperty.call(dflt, k) && dflt[k] === bh[k]) return;
keys[k] = bh[k]; n++;
});
data.planLib.custom.push({ id: 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000), name: name || ('我的方案 ' + (data.planLib.custom.length + 1)), keys: keys, at: Date.now(), auto: false });
if (inp) inp.value = '';
if (typeof showToast === 'function') showToast(n ? ('已存成方案（' + n + ' 格与出厂不同）') : '已存成方案：现在就是出厂「日常」');
_grSaveDot(); _grRefreshAll(); renderGlobalReplyPage();
}
function _grPlanApply(id) {
if (typeof PLAN_KEYS === 'undefined') return;
const dflt = _grDefs().behavior || {};
let plan = null;
if (id !== '__reset__' && typeof _planAll === 'function') plan = (_planAll() || []).find(x => x && x.id === id);
if (id !== '__reset__' && !plan) return;
_grEachScopedBook(b => {
PLAN_KEYS.forEach(k => {
if (plan && plan.keys && Object.prototype.hasOwnProperty.call(plan.keys, k)) b[k] = plan.keys[k];
else if (Object.prototype.hasOwnProperty.call(dflt, k)) b[k] = dflt[k];
});
_grNormBook(b);
});
((_GR_SK === 'all') ? _grSingles() : ((data.contacts || []).filter(c => c && c.id === _GR_SCID))).forEach(c => {
const r = _grPlanRec(c.id);
r.cur = plan ? plan.id : ''; r.auto = false; r.why = ''; r.at = Date.now();
try { r.sig = (typeof _planSigOf === 'function') ? _planSigOf(_grBook()) : ''; } catch (e) {}
r.hit = { id: '', n: 0 };
if (!plan) r.swap = 8;
});
if (_GR_SK === 'all' && data && data.groupBh && typeof data.groupBh === 'object') {
Object.keys(data.groupBh).forEach(gid => {
const g = data.groupBh[gid];
if (!g || !g.bh || typeof g.bh !== 'object') return;
Object.keys(g.bh).forEach(nm => {
const pt = g.bh[nm];
if (!pt || typeof pt !== 'object') return;
PLAN_KEYS.forEach(k => {
if (!Object.prototype.hasOwnProperty.call(pt, k)) return;
if (plan && plan.keys && Object.prototype.hasOwnProperty.call(plan.keys, k)) pt[k] = plan.keys[k];
else if (Object.prototype.hasOwnProperty.call(dflt, k)) pt[k] = dflt[k];
});
});
});
}
const allScope = _GR_SK === 'all';
if (typeof showToast === 'function') showToast(plan
? ('已把「' + plan.name + '」套到' + (allScope ? '全部 TA' : '这一位'))
: ('已恢复' + (allScope ? '全部 TA' : '这一位') + '的出厂回复设置'));
_grSaveDot(); _grRefreshAll();
}
function _grDvBase() {
const cid = _grTargetCid() || _grFirstCid();
const by = (data && data.dvTaBy && typeof data.dvTaBy === 'object') ? data.dvTaBy : {};
const src = (cid && by[cid] && typeof by[cid] === 'object') ? by[cid] : {};
return Object.assign({ on: false, deck: 'both', n: 'free', prob: 15, nMin: 1, nMax: 5, mixSet: ['free', 1, 3, 5] }, src);
}
function _grDvPatch(patch) {
if (typeof featOff === 'function' && featOff('divine')) return;
if (!data.dvTaBy || typeof data.dvTaBy !== 'object') data.dvTaBy = {};
const cur = _grDvBase();
const next = Object.assign({}, cur, patch);
next.on = !!next.on;
next.deck = (next.deck === 'tarot' || next.deck === 'lenormand') ? next.deck : 'both';
next.n = (next.n === 'mix' || next.n === 'free' || next.n === 1 || next.n === 3 || next.n === 5) ? next.n : 'free';
next.prob = Math.max(0, Math.min(100, Math.round(Number(next.prob) || 0)));
next.nMin = Math.max(1, Math.min(10, Math.round(Number(next.nMin) || 1)));
next.nMax = Math.max(next.nMin, Math.min(10, Math.round(Number(next.nMax) || next.nMin)));
next.mixSet = Array.isArray(next.mixSet) && next.mixSet.length ? next.mixSet : ['free', 1, 3, 5];
((_GR_SK === 'all') ? _grSingles() : ((data.contacts || []).filter(c => c && c.id === _GR_SCID))).forEach(c => data.dvTaBy[c.id] = Object.assign({}, next, { mixSet: next.mixSet.slice() }));
_grSaveDot(); _grRefreshAll();
}
function _grDlBase() {
const cid = _grTargetCid() || _grFirstCid();
const by = (data && data.dlTaBy && typeof data.dlTaBy === 'object') ? data.dlTaBy : {};
const src = (cid && by[cid] && typeof by[cid] === 'object') ? by[cid] : {};
return Object.assign({ on: true, prob: 6, nMin: 1, nMax: 2 }, src);
}
function _grDlPatch(patch) {
if (typeof featOff === 'function' && featOff('deal')) return;
if (!data.dlTaBy || typeof data.dlTaBy !== 'object') data.dlTaBy = {};
const next = Object.assign({}, _grDlBase(), patch);
next.on = next.on !== false;
next.prob = Math.max(0, Math.min(100, Math.round(Number(next.prob) || 0)));
next.nMin = Math.max(1, Math.min(5, Math.round(Number(next.nMin) || 1)));
next.nMax = Math.max(next.nMin, Math.min(5, Math.round(Number(next.nMax) || next.nMin)));
((_GR_SK === 'all') ? _grSingles() : ((data.contacts || []).filter(c => c && c.id === _GR_SCID))).forEach(c => data.dlTaBy[c.id] = Object.assign({}, next));
_grSaveDot(); _grRefreshAll();
}
function _grNumRow(k, label, val, hint, min, max, d) {
const r = d || _GR_RANGE[k] || [min || 0, max || 100];
return '<div class="gr-row"><span>' + _grEsc(label) + (hint ? '<small>' + _grEsc(hint) + '</small>' : '') + '</span>'
+ '<input type="text" inputmode="numeric" data-gr-num="' + _grEsc(k) + '" value="' + _grEsc(val) + '" aria-label="' + _grEsc(label) + '"></div>';
}
function _grChkRow(k, label, on, hint) {
return '<label class="gr-chk"><input type="checkbox" data-gr-chk="' + _grEsc(k) + '"' + (on ? ' checked' : '') + '><span>'
+ _grEsc(label) + (hint ? '<small>' + _grEsc(hint) + '</small>' : '') + '</span></label>';
}
function _grChipsRow(k, opts, cur, label) {
return '<div class="gr-row" style="display:block;border-top:0;padding-bottom:0"><span style="display:block">' + _grEsc(label) + '</span>'
+ '<div class="gr-chips">' + opts.map(o => {
const on = String(o[0]) === String(cur);
return '<button type="button" class="gr-chip' + (on ? ' on' : '') + '" data-gr-chip="' + _grEsc(k) + '" data-gr-val="' + _grEsc(o[0]) + '">' + _grEsc(o[1]) + '</button>';
}).join('') + '</div></div>';
}
function _grCard(title, sub, body) {
return '<div class="gr-card"><div class="gr-card-h"><b>' + _grEsc(title) + '</b><small>' + _grEsc(sub) + '</small></div>' + body + '</div>';
}
function _grNumV(k) { return _grBhV(k, (_grDefs().behavior || {})[k] || 0); }
function _grSP(k, label, val, hint, r) {
return _grNumRow(k, label, val, hint, null, null, r || [0, 100]);
}
function _grPaintValues() {
const host = document.getElementById('grBody');
if (!host) return;
host.querySelectorAll('[data-gr-num]').forEach(el => {
if (el.dataset.grNum === 'plan.swap' && inputBusy(el)) return;
const k = el.dataset.grNum;
let v = '';
try { v = _grGetVal(k); } catch (e) {}
el.value = String(v);
});
host.querySelectorAll('[data-gr-chk]').forEach(el => {
const k = el.dataset.grChk;
let on = false;
try { on = _grGetChk(k); } catch (e) {}
el.checked = !!on;
});
host.querySelectorAll('[data-gr-chip]').forEach(el => {
const k = el.dataset.grChip;
let cur = '';
try { cur = _grGetVal(k); } catch (e) {}
el.classList.toggle('on', String(cur) === String(el.dataset.grVal));
});
host.querySelectorAll('[data-gr-mix]').forEach(el => {
const ms = (_grDvBase().mixSet || []).map(String);
el.classList.toggle('on', ms.indexOf(String(el.dataset.grMix)) >= 0);
});
host.querySelectorAll('[data-gr-twcid]').forEach(el => {
const ids = (_grObj('topicWill').ids || []);
el.classList.toggle('on', ids.indexOf(el.dataset.grTwcid) >= 0);
});
host.querySelectorAll('[data-gr-silent]').forEach(el => {
el.classList.toggle('on', typeof chatSilentOn === 'function' ? !!chatSilentOn(el.dataset.grSilent) : false);
});
host.querySelectorAll('[data-gr-sxpk]').forEach(el => {
const keys = _grSxBase().punctKeys || [];
el.classList.toggle('on', keys.indexOf(el.dataset.grSxpk) >= 0);
});
host.querySelectorAll('[data-gr-feat]').forEach(el => {
el.checked = !(typeof featOff === 'function' && featOff(el.dataset.grFeat));
});
}
var _GR_SX_DEF = { active: true, perMin: 1, perMax: 3, cardMin: 1, cardMax: 3, actPerMin: 1, actPerMax: 3, actCardMin: 1, actCardMax: 5, punct: true, punctKeys: ['space', 'dou', 'per', 'ex', 'q', 'el', 'dash', 'nl'] };
function _grSxBase() {
const cid = _grTargetCid() || _grFirstCid();
const by = (data && data.shixun && data.shixun.by && typeof data.shixun.by === 'object') ? data.shixun.by : {};
const one = (cid && by[cid] && typeof by[cid] === 'object') ? by[cid] : {};
const b = Object.assign({}, _GR_SX_DEF, one);
b.punct = b.punct !== false;
if (!Array.isArray(b.punctKeys)) b.punctKeys = _GR_SX_DEF.punctKeys.slice();
return b;
}
function _grSxEach(fn) {
if (!data.shixun || typeof data.shixun !== 'object') data.shixun = { by: {} };
if (!data.shixun.by || typeof data.shixun.by !== 'object') data.shixun.by = {};
const list = (_GR_SK === 'all') ? ((data.contacts) || []) : ((data.contacts) || []).filter(c => c && c.id === _GR_SCID);
list.forEach(c => {
if (!c || !c.id) return;
let b = data.shixun.by[c.id];
if (!b || typeof b !== 'object' || Array.isArray(b)) b = data.shixun.by[c.id] = Object.assign({}, _GR_SX_DEF, { msgs: [] });
const base = _GR_SX_DEF;
if (b.active === undefined) b.active = true;
['perMin', 'perMax', 'cardMin', 'cardMax', 'actPerMin', 'actPerMax', 'actCardMin', 'actCardMax'].forEach(k => {
if (typeof b[k] !== 'number' || !isFinite(b[k])) b[k] = base[k];
});
function fix(lo, hi, max) { while (b[lo] > b[hi]) { if (b[hi] < max) b[hi]++; else b[lo]--; } }
fix('perMin', 'perMax', 7); fix('cardMin', 'cardMax', 5); fix('actPerMin', 'actPerMax', 7); fix('actCardMin', 'actCardMax', 5);
b.punct = b.punct !== false;
if (!Array.isArray(b.punctKeys)) b.punctKeys = _GR_SX_DEF.punctKeys.slice();
fn(b);
});
}
function _grXnx() {
if (!data.xinxun || typeof data.xinxun !== 'object') data.xinxun = { sessions: [] };
return data.xinxun;
}
function _grCallObj() {
const d = _grDefs().callSettings || {};
const o = (data && data.callSettings && typeof data.callSettings === 'object') ? data.callSettings : {};
return Object.assign({}, d, o);
}
function _grCjNow() {
const tid = _grTargetCid();
const ids = (_GR_SK === 'contact' && tid) ? [tid] : _grSingles().map(c => c.id);
if (!ids.length) return;
const go = () => { ids.forEach(id => { try { cjCardSend(id, true); } catch (e) {} }); if (typeof showToast === 'function') showToast('已给 ' + ids.length + ' 位 TA 各发一张感知卡'); };
if (typeof cjCardSend === 'function') { go(); return; }
if (typeof ensureChunk === 'function') ensureChunk('cjian').then(ok => { if (ok && typeof cjCardSend === 'function') go(); else if (typeof showToast === 'function') showToast('世界感知分片没取到，稍后再试'); });
}
function _grGetChk(k) {
if (k.indexOf('tw.') === 0 || k.indexOf('rs.') === 0 || k.indexOf('ud.') === 0) {
const nm = k.slice(0, 2) === 'tw' ? 'topicWill' : (k.slice(0, 2) === 'rs' ? 'replySat' : 'understand');
return _grObj(nm).on !== false;
}
if (k === 'wb.on') return _grWbScoped().on !== false;
if (k === 'ref.on') return (data.referOn !== false);
if (k === 'ref.meantOn') return (data.meantOn !== false);
if (k === 'my.batchSend') return !!data.batchSend;
if (k === 'my.voiceSend') return data.voiceSend === true;
if (k === 'my.videoSend') return data.videoSend === true;
if (k === 'my.delMsgOn') return data.delMsgOn === true;
if (k.indexOf('col.') === 0) {
const fld = k.slice(4), o = _grColScoped();
return Number(o[fld]) ? true : false;
}
if (k === 'silent.all') {
const list = (data.contacts || []).filter(c => c && c.id);
return list.length > 0 && list.every(c => (typeof chatSilentOn === 'function' ? chatSilentOn(c.id) : false));
}
if (k === 'em.tagGroup') return _grEmScoped().tagGroup === true;
if (k === 'plan.auto') {
const cid = _grTargetCid() || _grFirstCid();
const lib = (data.planLib && data.planLib.by) ? data.planLib.by[cid] : null;
return !!(lib && lib.auto);
}
if (k.indexOf('mb.') === 0) return !!_grMbScoped()[k.slice(3)];
if (k === 'mom.postEnabled') return _grMomScoped().postEnabled !== false;
if (k === 'mom.momentPopup') return _grObj('momentsSettings').momentPopup !== false;
if (k.indexOf('cj.') === 0) {
const fld = k.slice(3), o = _grObj('cjian');
if (fld === 'timeOn') {
const tid = _grTargetCid();
const by = tid && data.cjian && data.cjian.by && data.cjian.by[tid];
if (by && typeof by.timeOn === 'boolean') return by.timeOn;
}
if (fld === 'hideTimeOn') return o.hideTimeOn === true;
return o[fld] !== false;
}
if (k === 'sx.actAll') return !(data.shixun && data.shixun.actAll === false);
if (k === 'sx.by.active') return _grSxBase().active !== false;
if (k === 'sx.by.punct') return _grSxBase().punct !== false;
if (k === 'call.resume') return data.callResumeOnReload !== false;
if (k.indexOf('call.') === 0) return _grCallScoped()[k.slice(5)] !== false;
if (k.charAt(0) === '!') return !_grBhOn(k.slice(1));
return _grBhOn(k);
}
function _grGetVal(k) {
if (k === 'plan.swap') {
const cid = _grTargetCid() || _grFirstCid();
const rec = (data.planLib && data.planLib.by) ? data.planLib.by[cid] : null;
return (rec && typeof rec.swap === 'number' && isFinite(rec.swap)) ? Math.round(rec.swap) : 8;
}
if (k.indexOf('tw.') === 0 || k.indexOf('rs.') === 0 || k.indexOf('ud.') === 0) {
const nm = k.slice(0, 2) === 'tw' ? 'topicWill' : (k.slice(0, 2) === 'rs' ? 'replySat' : 'understand');
const fld = k.slice(3), o = _grObj(nm);
if (fld === 'group') return (o.group === 'all' || o.group === 'each') ? o.group : 'reply';
if (fld === 'scope') return o.scope === 'ids' ? 'ids' : 'all';
if (fld === 'prob') return Math.round(Number(o.prob) || 8);
return o.on !== false;
}
if (k.indexOf('wb.') === 0) {
const fld = k.slice(3), o = _grWbScoped();
if (fld === 'on') return o.on !== false;
if (fld === 'kReply') return Math.round(Number(o.kReply) || 34);
if (fld === 'kFound') return Math.round(Number(o.kFound) || 33);
if (fld === 'kMore') return Math.round(Number(o.kMore) || 33);
return Math.round(Number(o.prob) || 20);
}
if (k.indexOf('em.') === 0) {
const fld = k.slice(3), o = _grEmScoped();
if (fld === 'mode') return o.mode || 'mixed';
if (fld === 'tagStyle') return o.tagStyle === 'frame' ? 'frame' : 'plain';
if (fld === 'probMood') return Math.round(Number(o.probMood) || 70);
if (fld === 'probHeart') return Math.round(Number(o.probHeart) || 40);
if (fld === 'probIntent') return Math.round(Number(o.probIntent) || 40);
if (fld === 'rcAppendProb') return Math.round(Number(o.rcAppendProb) || 20);
if (fld === 'rcReplaceProb') return Math.round(Number(o.rcReplaceProb) || 0);
return 0;
}
if (k.indexOf('col.') === 0) {
const fld = k.slice(4), o = _grColScoped();
if (fld === 'taSendMin') return Math.round(Number(o.taSendMin) || 1);
if (fld === 'taSendMax') return Math.max(Number(o.taSendMin) || 1, Math.round(Number(o.taSendMax) || 2));
if (fld === 'taMsgProb') return Math.round(Number(o.taMsgProb) || 15);
if (fld === 'taMailProb') return Math.round(Number(o.taMailProb) || 15);
if (fld === 'taSendProb') return Math.round(Number(o.taSendProb) || 10);
return Number(o[fld]) ? 1 : 0;
}
if (k.indexOf('mb.') === 0) {
const fld = k.slice(3), o = _grMbScoped();
return Math.round(Number(o[fld]) || 0);
}
if (k.indexOf('mom.') === 0) {
const fld = k.slice(4), o = _grMomScoped();
const dv = (_grDefs().momentsSettings || {})[fld];
return Math.round(Number(o[fld] === undefined ? dv : o[fld]) || 0);
}
if (k === 'cj.cardProb') {
const cid = _grTargetCid() || _grFirstCid();
const en = cid && data.cjian && data.cjian.by && data.cjian.by[cid];
return (en && typeof en.cardProb === 'number' && isFinite(en.cardProb)) ? Math.round(en.cardProb) : 40;
}
if (k.indexOf('cj.') === 0) {
const fld = k.slice(3), o = _grObj('cjian');
if (fld === 'luck') return (typeof o.luck === 'number' && isFinite(o.luck)) ? Math.max(0, Math.min(3, Math.round(o.luck))) : 2;
return Math.round(Number(o[fld]) || 0);
}
if (k.indexOf('sx.by.') === 0) {
const fld = k.slice(6), b = _grSxBase();
return Math.round(Number(b[fld]) || 0);
}
if (k === 'xn.replyMode') return _grXnx().replyMode === 'one' ? 'one' : 'random';
if (k === 'xn.pickMode') return _grXnx().pickMode === 'multi' ? 'multi' : 'one';
if (k === 'xn.wishMode') return _grXnx().wishMode === 'hold' ? 'hold' : 'auto';
if (k === 'xn.replyMin') return Math.round(Number(_grXnx().replyMin) || 1);
if (k === 'xn.replyMax') return Math.max(Math.round(Number(_grXnx().replyMin) || 1), Math.round(Number(_grXnx().replyMax) || 3));
if (k === 'call.resume') return data.callResumeOnReload !== false;
if (k.indexOf('call.') === 0) {
const fld = k.slice(5), o = _grCallScoped();
const dv = (_grDefs().callSettings || {})[fld];
return Math.round(Number(o[fld] === undefined ? dv : o[fld]) || 0);
}
if (k === 'dv.on') return !!_grDvBase().on;
if (k === 'dv.deck') return _grDvBase().deck || 'both';
if (k === 'dv.n') return _grDvBase().n;
if (k === 'dv.prob') return Math.round(Number(_grDvBase().prob) || 15);
if (k === 'dv.nMin') return Math.max(1, Math.round(Number(_grDvBase().nMin) || 1));
if (k === 'dv.nMax') return Math.max(Number(_grDvBase().nMin) || 1, Math.round(Number(_grDvBase().nMax) || 5));
if (k === 'dl.on') return _grDlBase().on !== false;
if (k === 'dl.prob') return Math.round(Number(_grDlBase().prob) || 6);
if (k === 'dl.nMin') return Math.max(1, Math.round(Number(_grDlBase().nMin) || 1));
if (k === 'dl.nMax') return Math.max(Number(_grDlBase().nMin) || 1, Math.round(Number(_grDlBase().nMax) || 2));
const _v = _grBhV(k, '');
return (typeof _v === 'boolean') ? (_v ? 1 : 0) : _v;
}
function _grPlanCard() {
if (typeof _planAll !== 'function' || typeof PLAN_KEYS === 'undefined') return '';
const chips = _planAll().map(p => '<button type="button" class="gr-chip" data-gr-plan="' + _grEsc(p.id) + '">' + _grEsc(p.name) + '</button>').join('')
+ '<button type="button" class="gr-chip" data-gr-plan="__reset__">恢复出厂</button>';
return _grCard('回复方案', '套到全部 TA · 存新方案 · 自动换',
'<div class="gr-chips">' + chips + '</div>'
+ '<div class="gr-row"><span>存为新方案</span><input type="text" id="grPlanName" maxlength="12" placeholder="方案名字" style="width:116px"><button type="button" class="gr-chip" data-gr-plan-save="1">保存</button></div>'
+ _grChkRow('plan.auto', '让 TA 自己挑方案', _grGetChk('plan.auto'))
+ _grNumRow('plan.swap', 'TA 自己想换方案的概率（%）', _grGetVal('plan.swap'))
+ '<p class="gr-note">方案会把这套里的节奏／表达／主动概率同步写给每一位 TA；之后仍可单独改某一位。</p>');
}
function _grPaceHTML() {
return _grPlanCard()
+ _grCard('回复快慢与条数', 'TA 多久回 · 一次几条',
_grNumRow('rsMin', '最短回复（秒）', _grNumV('rsMin')) + _grNumRow('rsMax', '最长回复（秒）', _grNumV('rsMax'))
+ _grNumRow('replyMin', '最少回复条数', _grNumV('replyMin')) + _grNumRow('replyMax', '最多回复条数', _grNumV('replyMax')))
+ _grCard('已读不回', '回不回 · 按状态浮动',
_grChkRow('rnOn', '允许「已读不回」', _grBhOn('rnOn'))
+ _grNumRow('rnProb', '已读不回概率（%）', _grNumV('rnProb'))
+ _grChkRow('rnByState', '按 TA 此刻在做什么浮动', _grBhOn('rnByState'))
+ _grChkRow('rnTipOn', '连续已读不回之后的说明语', _grBhOn('rnTipOn'))
+ _grNumRow('rnTipProb', '换说明语的概率（%）', _grNumV('rnTipProb')))
+ _grCard('话没挤过来', '另一道拦截',
_grChkRow('strayOn', '允许「话没挤过来」', _grBhOn('strayOn'))
+ _grNumRow('strayProb', '话没挤过来的概率（%）', _grNumV('strayProb')));
}
function _grScoreHTML() {
if (_GR_SK !== 'all') return '<div class="gr-card"><div class="gr-card-h"><b>打分与理解</b><small>全站一份</small></div><p class="gr-note">话题意愿度、回复满意度、话的理解度三项只存一份全站账，不按联系人或群分开；请切到「全站（所有 TA）」里改。</p></div>';
const tw = _grObj('topicWill'), rs = _grObj('replySat'), ud = _grObj('understand');
const gopts = [['reply', '回你的那位'], ['all', '全群整体'], ['each', '每位成员']];
const twg = tw.group === 'all' || tw.group === 'each' ? tw.group : 'reply';
const rsg = rs.group === 'all' || rs.group === 'each' ? rs.group : 'reply';
const udg = ud.group === 'all' || ud.group === 'each' ? ud.group : 'reply';
const twScope = tw.scope === 'ids' ? 'ids' : 'all';
const twIds = Array.isArray(tw.ids) ? tw.ids : [];
const whoChips = _grSingles().map(c => '<button type="button" class="gr-chip' + (twIds.indexOf(c.id) >= 0 ? ' on' : '') + '" data-gr-twcid="' + _grEsc(c.id) + '">' + _grEsc((typeof chatNameOf === 'function' && chatNameOf(c)) || c.name || 'TA') + '</button>').join('');
return _grCard('话题意愿度', '你发消息时 TA 看你上不上心',
_grChkRow('tw.on', '开启话题意愿度', tw.on !== false)
+ _grSP('tw.prob', '触发概率（%）', Math.round(Number(tw.prob) || 8))
+ _grChipsRow('tw.scope', [['all', '全部联系人'], ['ids', '指定联系人']], twScope, '作用对象')
+ (twScope === 'ids' ? '<div class="gr-chips" data-gr-twids>' + whoChips + '</div>' : '')
+ _grChipsRow('tw.group', gopts, twg, '群聊给谁打意愿度'))
+ _grCard('回复满意度', 'TA 给你这一轮回复打分',
_grChkRow('rs.on', '开启回复满意度', rs.on !== false)
+ _grSP('rs.prob', '触发概率（%）', Math.round(Number(rs.prob) || 8))
+ _grChipsRow('rs.group', gopts, rsg, '群聊给谁打满意度'))
+ _grCard('话的理解度', 'TA 看你对它的话理解多少',
_grChkRow('ud.on', '开启话的理解度', ud.on !== false)
+ _grSP('ud.prob', '触发概率（%）', Math.round(Number(ud.prob) || 8))
+ _grChipsRow('ud.group', gopts, udg, '群聊给谁打理解度'));
}
function _grExpressHTML() {
const em = _grObj('emotion');
const mode = em.mode || 'mixed';
const punct = _GR_PUNCT.map(p => '<button type="button" class="gr-chip' + (_grBhOn(p[0]) ? ' on' : '') + '" data-gr-chip="' + p[0] + '" data-gr-val="' + (_grBhOn(p[0]) ? '1' : '0') + '">' + _grEsc(p[1]) + '</button>').join('');
return _grCard('TA 自己标那两枚签', _GR_SK === 'all' ? '「这句说谁」·「这句本意」' : '只改选中对象的概率；总闸全站一份',
(_GR_SK === 'all' ? (_grChkRow('ref.on', '开启「这句说谁」', data.referOn !== false) + _grChkRow('ref.meantOn', '开启「这句本意」', data.meantOn !== false)) : '')
+ _grNumRow('referProb', '「这句说谁」自己标的概率（%）', _grNumV('referProb'))
+ _grNumRow('meantProb', '「这句本意」自己标的概率（%）', _grNumV('meantProb')))
+ _grCard('多字卡拼句', '拼句 · 标点 · 继续说',
_grChkRow('pyEnabled', '开启多字卡回复', _grBhOn('pyEnabled'))
+ _grNumRow('pyProb', '多字卡概率（%）', _grNumV('pyProb'))
+ _grNumRow('pyMin', '最少张数', _grNumV('pyMin'))
+ _grNumRow('pyMax', '最多张数', _grNumV('pyMax'))
+ _grChkRow('pyPunctEnabled', '拼接随机标点', _grBhOn('pyPunctEnabled'))
+ '<div class="gr-sub">拼接符号（至少留一枚）</div><div class="gr-chips" data-gr-punct>' + punct + '</div>'
+ _grChkRow('csNormal', '让对方继续说 · 按正常回复时间', _grBhOn('csNormal'))
+ _grChkRow('csTriggerName', '点顶部昵称触发继续说', _grBhOn('csTriggerName')))
+ _grCard('回复时夹带', '表情包 · 图片 · 语音 · 撤回',
_grNumRow('touchProb', '拍一拍概率（%）', _grNumV('touchProb'))
+ _grNumRow('stickerProb', '表情包概率（%）', _grNumV('stickerProb'))
+ _grChkRow('tsEnabled', '表情包／图片附带文字', _grBhOn('tsEnabled'))
+ _grNumRow('tsMin', '同一气泡附带图最少张数', _grNumV('tsMin'))
+ _grNumRow('tsMax', '同一气泡附带图最多张数', _grNumV('tsMax'))
+ _grNumRow('emojiProb', 'emoji 概率（%）', _grNumV('emojiProb'))
+ _grNumRow('emojiBigProb', 'emoji 大表情概率（%）', _grNumV('emojiBigProb'))
+ _grChipsRow('emojiBigMode', [['0', '随机'], ['1', '固定大表情'], ['2', '固定小表情']], String(_grBhV('emojiBigMode', 0)), 'emoji 大小模式')
+ _grNumRow('kaomojiProb', '颜文字概率（%）', _grNumV('kaomojiProb'))
+ _grNumRow('imageProb', '图片概率（%）', _grNumV('imageProb'))
+ _grNumRow('voiceProb', '语音概率（%）', _grNumV('voiceProb'))
+ _grNumRow('quoteProb', '引用概率（%）', _grNumV('quoteProb'))
+ _grNumRow('rcProb', '撤回概率（%）', _grNumV('rcProb'))
+ _grNumRow('rcRefix', '撤回补发概率（%）', _grNumV('rcRefix'))
+ _grChkRow('!recallEnable', '禁止联系人撤回消息', _grBhOn('recallEnable')))
+ (_GR_SK === 'group'
? _grCard('聊天情绪', '群聊没有自己的情绪档', '<p class="gr-note">群里按发言的那一位取情绪设置；要改某位 TA 的情绪请切到「指定联系人」，或切到「全站（所有 TA）」。 </p>')
: _grCard('聊天情绪', _GR_SK === 'all' ? '情绪 · 心意 · 意图 · 连接词' : '只改选中的这位 TA',
_grChipsRow('em.mode', _GR_EMO_MODES, mode, '模式')
+ _grChipsRow('em.tagStyle', [['plain', '素排'], ['frame', '灰底小签']], em.tagStyle === 'frame' ? 'frame' : 'plain', '标签样式')
+ _grChkRow('em.tagGroup', '显示分组名', em.tagGroup === true)
+ _grSP('em.probMood', '情绪字卡概率（%）', Math.round(Number(em.probMood) || 70))
+ _grSP('em.probHeart', '心意字卡概率（%）', Math.round(Number(em.probHeart) || 40))
+ _grSP('em.probIntent', '意图字卡概率（%）', Math.round(Number(em.probIntent) || 40))
+ _grSP('em.rcAppendProb', '连接词·句尾补一句（%）', Math.round(Number(em.rcAppendProb) || 20))
+ _grSP('em.rcReplaceProb', '连接词·只回这个词（%）', Math.round(Number(em.rcReplaceProb) || 0))
+ '<p class="gr-note">' + (_GR_SK === 'all' ? '改聊天情绪会收掉各 TA 单独存过的情绪覆盖，全部跟随这里。' : '这里只写选中这一位的情绪覆盖，不动其他 TA。') + '</p>'));
}
function _grCardHTML() {
const wb = _grObj('wishBack');
const dv = _grDvBase(), dl = _grDlBase();
const gs = _GR_SK === 'group';
const dvOff = gs || (typeof featOff === 'function' && featOff('divine'));
const dlOff = gs || (typeof featOff === 'function' && featOff('deal'));
const dvN = dv.n === 'mix' ? 'mix' : (dv.n === 'free' ? 'free' : String(dv.n));
const nOpts = [['free', '自由抽牌'], ['1', '一张'], ['3', '三张'], ['5', '五张'], ['mix', '随机混合']];
return _grCard('想收到的回复', _GR_SK === 'all' ? '回完再补一张卡' : '只改选中对象的概率与占比；总闸全站一份',
(_GR_SK === 'all' ? _grChkRow('wb.on', '开启想收到的回复', wb.on !== false) : '')
+ _grSP('wb.prob', '触发概率（%）', Math.round(Number(wb.prob) || 20))
+ '<div class="gr-sub">卡头三种的占比（%）</div>'
+ _grSP('wb.kReply', '想收到的回复', Math.round(Number(wb.kReply) || 34))
+ _grSP('wb.kFound', '翻到了你说过的话', Math.round(Number(wb.kFound) || 33))
+ _grSP('wb.kMore', '想要更多字卡', Math.round(Number(wb.kMore) || 33))
+ '<p class="gr-note">' + (_GR_SK === 'all' ? '保存后会收掉各 TA 单设的占比与概率，全部跟随这里。' : '总闸「开启想收到的回复」全站一份；其余概率与占比只覆盖选中对象。') + '</p>')
+ (dvOff ? _grCard('TA 发牌面', gs ? '群聊没有这一项' : '占卜功能已收起', '<p class="gr-note">' + (gs ? 'TA 发牌面只在单聊生效，请切到「指定联系人」或全站。' : '占卜已在「功能管理」里收起，此项停用；打开后可在这里统一设置。') + '</p>')
: _grCard('TA 发牌面', 'TA 自己抽一张发给你',
_grChkRow('dv.on', '开启 TA 发牌面', dv.on)
+ _grChipsRow('dv.deck', [['tarot', '塔罗'], ['lenormand', '雷诺曼'], ['both', '两种都有']], dv.deck || 'both', '用哪一副')
+ _grChipsRow('dv.n', nOpts, dvN, '抽几张')
+ '<div class="gr-sub">随机混合时启用哪几档</div><div class="gr-chips">' + [['free', '自由抽牌'], ['1', '一张'], ['3', '三张'], ['5', '五张']].map(o => '<button type="button" class="gr-chip' + (((dv.mixSet || []).map(String)).indexOf(o[0]) >= 0 ? ' on' : '') + '" data-gr-mix="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>'
+ _grNumRow('dv.nMin', '自由抽牌最少张数', Math.max(1, Number(dv.nMin) || 1))
+ _grNumRow('dv.nMax', '自由抽牌最多张数', Math.max(1, Number(dv.nMax) || 5))
+ _grNumRow('dv.prob', '每轮开口时发牌的几率（%）', Math.round(Number(dv.prob) || 15))))
+ (dlOff ? _grCard('TA 抽字卡', gs ? '群聊没有这一项' : '递牌功能已收起', '<p class="gr-note">' + (gs ? 'TA 抽字卡只在单聊生效，请切到「指定联系人」或全站。' : '递牌已在「功能管理」里收起，此项停用；打开后可在这里统一设置。') + '</p>')
: _grCard('TA 抽字卡', 'TA 偶尔自己抽几张递给你',
_grChkRow('dl.on', '开启 TA 抽字卡', dl.on !== false)
+ _grNumRow('dl.nMin', '最少抽几张', Math.max(1, Number(dl.nMin) || 1))
+ _grNumRow('dl.nMax', '最多抽几张', Math.max(1, Number(dl.nMax) || 2))
+ _grNumRow('dl.prob', '每轮开口时抽字卡的几率（%）', Math.round(Number(dl.prob) || 6))));
}
function _grActiveHTML() {
const silentAll = _grGetChk('silent.all');
const mbOff = typeof featOff === 'function' && featOff('mailbox');
const silentChips = (data.contacts || []).filter(c => c && c.id).map(c => '<button type="button" class="gr-chip' + (typeof chatSilentOn === 'function' && chatSilentOn(c.id) ? ' on' : '') + '" data-gr-silent="' + _grEsc(c.id) + '">' + _grEsc((typeof chatNameOf === 'function' && chatNameOf(c)) || c.name || 'TA') + '</button>').join('') || '<span class="gr-msg">还没有联系人</span>';
return _grCard('主动找你', '什么时候开口 · 多久一次',
_grChkRow('asEnabled', '开启主动发送', _grBhOn('asEnabled'))
+ _grNumRow('asProb', '主动概率（%）', _grNumV('asProb'))
+ _grNumRow('asMin', '最少间隔（分钟）', _grNumV('asMin'))
+ _grNumRow('asMax', '最多间隔（分钟）', _grNumV('asMax'))
+ _grNumRow('asCountMin', '条数最少', _grNumV('asCountMin'))
+ _grNumRow('asCountMax', '条数最多', _grNumV('asCountMax'))
+ _grChkRow('dndEnabled', '拉长主动找我的间隔（最长 3 小时一次）', _grBhOn('dndEnabled'))
+ _grChkRow('asBadge', '主动消息显示「主动」小签', _grBhOn('asBadge'))
+ _grChkRow('asByState', '按 TA 此刻在做什么浮动间隔', _grBhOn('asByState'))
+ _grNumRow('asGroupProb', '其中说给群（%）', _grNumV('asGroupProb')))
+ _grCard('回忆闪回', 'TA 自己开口时提旧话',
_grNumRow('flashProb', '每次开口提旧话的机会（%）', _grNumV('flashProb')))
+ (mbOff ? _grCard('强制拆开未读的信', '信箱已收起', '<p class="gr-note">信箱已在「功能管理」里收起，此项停用。</p>')
: _grCard('强制拆开未读的信', '进聊天页时 TA 自己摊开',
_grChkRow('mbOpenOn', 'TA 会把没拆的信直接摊在你面前', _grBhOn('mbOpenOn'))
+ _grNumRow('mbOpenProb', '每次进聊天页的触发概率（%）', _grNumV('mbOpenProb'))))
+ _grCard('免打扰', '按人或全部关掉主动冒泡',
_grChkRow('silent.all', '全部 TA 开启免打扰', silentAll)
+ '<div class="gr-sub">单独控制某一位</div><div class="gr-chips">' + silentChips + '</div>');
}
function _grCollectHTML() {
const mb = _grObj('mailbox');
const mbRows = _GR_MB_KEYS.map(x => _grRowOr('mb.' + x[0], x[1], _grGetVal('mb.' + x[0]))).join('');
const mbBools = _GR_MB_BOOLS.map(x => _grChkRow('mb.' + x[0], x[1], _grGetChk('mb.' + x[0]))).join('');
const mbCard = (_GR_SK === 'group')
? _grCard('信箱', '群聊没有信箱', '<p class="gr-note">信箱按单聊联系人各一册（群聊不写信）；要改某位的信箱请切到「指定联系人」。</p>')
: _grCard('信箱', _GR_SK === 'all' ? 'TA 主动写信与回信（全部 TA 默认）' : '只改选中的这位 TA',
mbBools + mbRows
+ '<p class="gr-note">' + (_GR_SK === 'all' ? '改这里会收掉各 TA 在信箱设置里单独设过的覆盖，全部跟随这里。' : '这里只写选中这一位的单独覆盖，不动其他 TA。') + '</p>');
return mbCard
+ _grCard('收藏', _GR_SK === 'all' ? 'TA 自动收藏与发回（全部 TA 默认）' : '只改选中对象的三项收藏概率',
(_GR_SK === 'all' ? _grChkRow('col.taMsgOn', 'TA 自动收藏聊天消息', _grGetChk('col.taMsgOn')) : '')
+ _grNumRow('col.taMsgProb', '聊天消息（%）', _grGetVal('col.taMsgProb'))
+ (_GR_SK === 'all' ? _grChkRow('col.taMailOn', 'TA 自动收藏信件', _grGetChk('col.taMailOn')) : '')
+ _grNumRow('col.taMailProb', '信件（%）', _grGetVal('col.taMailProb'))
+ (_GR_SK === 'all' ? _grChkRow('col.taSendOn', 'TA 把收藏发回聊天', _grGetChk('col.taSendOn')) : '')
+ _grNumRow('col.taSendProb', '发回聊天（%）', _grGetVal('col.taSendProb'))
+ (_GR_SK === 'all' ? (_grNumRow('col.taSendMin', '一次发回最少条数', _grGetVal('col.taSendMin')) + _grNumRow('col.taSendMax', '一次发回最多条数', _grGetVal('col.taSendMax'))) : '')
+ '<p class="gr-note">' + (_GR_SK === 'all' ? '保存后会收掉各 TA 单设的收藏覆盖，全部跟随这里。' : '三项收藏概率按选中对象单独覆盖；开关与发回条数区间只存一份全站账。') + '</p>');
}
function _grRowOr(k, label, val) { return _grNumRow(k, label, val); }
function _grMomentsHTML() {
return _grCard('朋友圈', 'TA 发动态 · 点赞评论 · 收藏（全部 TA 默认）',
_grChkRow('mom.postEnabled', '允许 TA 发朋友圈', _grGetChk('mom.postEnabled'))
+ (_GR_SK === 'all' ? _grChkRow('mom.momentPopup', '朋友圈互动提醒弹窗', _grGetChk('mom.momentPopup')) : '')
+ _GR_MM_KEYS.map(k => _grNumRow('mom.' + k, _GR_MOM_LABEL[k], _grGetVal('mom.' + k))).join('')
+ '<p class="gr-note">' + (_GR_SK === 'all' ? '改这里会收掉各 TA 在朋友圈设置里单独设过的覆盖，全部跟随这里。' : '除「互动提醒弹窗」全站一份外，其余项按选中对象单独覆盖。') + '</p>');
}
function _grWorldHTML() {
if (_GR_SK === 'group') return '<div class="gr-card"><div class="gr-card-h"><b>世界感知</b><small>群聊没有这一项</small></div><p class="gr-note">世界感知与感知卡只面向单聊 TA；请切到「全站（所有 TA）」或「指定联系人」。</p></div>';
const cjBools = [
['cj.enabled', '靠近提示'], ['cj.moodOn', '情绪感知（含「你」那一行）'], ['cj.sgOn', '情绪卡里的语气行'],
['cj.readOn', 'TA 读你的台词'], ['cj.btOn', '心动感知'], ['cj.ngOn', '干扰感知'], ['cj.undOn', '接住感知'],
['cj.timeOn', 'TA 那边的时间'], ['cj.chipOn', '聊天顶栏那行小字'], ['cj.talkBlinkOn', 'TA 开口时状态可能变'],
['cj.hideOn', 'TA 可以主动收起状态'], ['cj.hideTimeOn', '暂隐时一并收起点时刻']
];
const cardCard = _grCard('感知卡', _GR_SK === 'all' ? '世界感知偶尔来一张' : '只改选中的这位 TA',
_grSP('cj.cardProb', '每次机会的发卡概率（%）', _grGetVal('cj.cardProb'))
+ '<div class="gr-row"><span>手动发一张给别人看</span><button type="button" class="gr-chip" data-gr-cj-now="1">' + (_GR_SK === 'contact' ? '现在给这位 TA 发一张' : '现在给全部 TA 各发一张') + '</button></div>');
if (_GR_SK === 'contact') {
return cardCard
+ _grCard('世界感知 · 按这位 TA', '只改选中的这一位',
_grChkRow('cj.timeOn', 'TA 那边的时间', _grGetChk('cj.timeOn'))
+ '<p class="gr-note">其余世界感知开关（靠近提示、情绪感知、状态暂隐、概率活法等）只存一份全站账，请切到「全站（所有 TA）」改。</p>');
}
return cardCard
+ _grCard('世界感知开关', '时间 · 情绪 · 状态 · 暂隐（全站一份）',
cjBools.map(x => _grChkRow(x[0], x[1], _grGetChk(x[0]))).join('')
+ _grSP('cj.talkBlinkProb', 'TA 开口时换状态的概率（%）', _grGetVal('cj.talkBlinkProb'))
+ _grSP('cj.hideProb', '主动收起状态的概率（%）', _grGetVal('cj.hideProb'))
+ _grSP('cj.hideWake', '暂停中叫醒概率（%）', _grGetVal('cj.hideWake'))
+ _grChipsRow('cj.luck', [['0', '固定'], ['1', '温和'], ['2', '自然'], ['3', '任性']], String(_grGetVal('cj.luck')), '概率的活法'));
}
function _grSxHTML() {
if (_GR_SK === 'group') return '<div class="gr-card"><div class="gr-card-h"><b>时讯与心讯</b><small>群聊没有这一项</small></div><p class="gr-note">时讯与心讯只面向单聊联系人；请切到「全站（所有 TA）」或「指定联系人」。</p></div>';
const sb = _grSxBase();
const pkeys = sb.punctKeys || [];
const sxCard = _grCard('时讯', _GR_SK === 'all' ? '回复 · 主动发讯 · 拼句' : '只改选中的这一位 TA',
_grChkRow('sx.actAll', '全站总闸：联系人可以主动发时讯', _grGetChk('sx.actAll'))
+ _grChkRow('sx.by.active', '这位／全部 TA 都可以主动发时讯', _grGetChk('sx.by.active'))
+ _GR_SX_KEYS.map(x => _grRowOr('sx.by.' + x[0], x[1], _grGetVal('sx.by.' + x[0]))).join('')
+ _grChkRow('sx.by.punct', '时讯拼句随机标点', _grGetChk('sx.by.punct'))
+ '<div class="gr-sub">时讯拼接符号（至少留一枚）</div><div class="gr-chips">'
+ _GR_SX_PUNCT.map(x => '<button type="button" class="gr-chip' + (pkeys.indexOf(x[0]) >= 0 ? ' on' : '') + '" data-gr-sxpk="' + x[0] + '">' + _grEsc(x[1]) + '</button>').join('') + '</div>');
if (_GR_SK === 'contact') return sxCard + '<div class="gr-card"><div class="gr-card-h"><b>心讯</b><small>全站一份</small></div><p class="gr-note">心讯的回牌档、发卡方式、心愿卡模式只存一份全站账；请切到「全站（所有 TA）」改。</p></div>';
return sxCard + _grCard('心讯', 'TA 回牌档 · 发卡方式 · 心愿卡（全站一份）',
_grChipsRow('xn.replyMode', [['one', '一人一句（固定一张）'], ['random', '每轮随机张数']], _grGetVal('xn.replyMode'), 'TA 回牌档')
+ _grNumRow('xn.replyMin', '每轮最少回几张', _grGetVal('xn.replyMin'))
+ _grNumRow('xn.replyMax', '每轮最多回几张', _grGetVal('xn.replyMax'))
+ _grChipsRow('xn.pickMode', [['one', '直接发'], ['multi', '多选']], _grGetVal('xn.pickMode'), '发卡方式')
+ _grChipsRow('xn.wishMode', [['auto', '自动更新'], ['hold', '保持']], _grGetVal('xn.wishMode'), '心愿卡模式'));
}
function _grCallHTML() {
if (_GR_SK === 'group') return '<div class="gr-card"><div class="gr-card-h"><b>通话</b><small>群聊没有通话</small></div><p class="gr-note">群聊不能通话；通话参数按单聊 TA 一位一份（或全站默认）。请切到「全站（所有 TA）」或「指定联系人」。</p></div>';
return _grCard('通话', _GR_SK === 'all' ? '全站默认 · 语音／视频 · 来电' : '只改选中的这位 TA 的通话参数',
_GR_CALL_BOOLS.map(x => _grChkRow('call.' + x[0], x[1], _grGetChk('call.' + x[0]))).join('')
+ _grChkRow('call.resume', '刷新页面不打断通话', _grGetChk('call.resume'))
+ _GR_CALL_KEYS.map(x => _grRowOr('call.' + x[0], x[1], _grGetVal('call.' + x[0]))).join('')
+ '<p class="gr-note">改这里会收掉各 TA 单独设过的通话参数覆盖，全部跟随这里。</p>');
}
function _grFeatHTML() {
if (_GR_SK !== 'all') return '<div class="gr-card"><div class="gr-card-h"><b>功能开关</b><small>全站一份</small></div><p class="gr-note">功能管理开关全站共用，不按联系人或群分开；请切到「全站（所有 TA）」改。</p></div>';
if (typeof FEAT_REGS === 'undefined' || !Array.isArray(FEAT_REGS)) return '<p class="gr-msg">功能管理还没就绪</p>';
return _grCard('功能管理', '关闭＝这项功能对你和 TA 一起停用',
FEAT_REGS.map(f => '<label class="gr-chk"><input type="checkbox" data-gr-feat="' + _grEsc(f.key) + '"' + (!(typeof featOff === 'function' && featOff(f.key)) ? ' checked' : '') + '><span>' + _grEsc(f.name) + '<small>' + _grEsc(f.d || '') + '</small></span></label>').join('')
+ '<p class="gr-note">与「更多 → 功能管理」同一本账；数据不会删。</p>');
}
function _grMyHTML() {
const enter = _grBhOn('enterSend'), merge = _grBhOn('meMergeSend');
if (_GR_SK !== 'all') {
return _grCard('我方输入', '只改选中的这一位／这一个群',
_grChkRow('enterSend', '回车键发送消息', enter)
+ _grChkRow('meMergeSend', '文字和图片合成一条气泡', merge)
+ '<p class="gr-note">批量发送、发送语音、发送视频、允许删除消息只存一份全站账，请切到「全站（所有 TA）」改。</p>');
}
return _grCard('我方输入', '只影响我这侧（全站一份）',
_grChkRow('enterSend', '回车键发送消息', enter)
+ _grChkRow('meMergeSend', '文字和图片合成一条气泡', merge)
+ _grChkRow('my.batchSend', '批量发送', _grGetChk('my.batchSend'))
+ _grChkRow('my.voiceSend', '发送语音', _grGetChk('my.voiceSend'))
+ _grChkRow('my.videoSend', '发送视频', _grGetChk('my.videoSend'))
+ _grChkRow('my.delMsgOn', '允许删除消息', _grGetChk('my.delMsgOn')));
}
function _grRenderScope() {
const host = document.getElementById('grScope');
if (!host) return;
const singles = _grSingles(), groups = _grGroups();
if (_GR_SK === 'contact' && !singles.some(c => c.id === _GR_SCID)) _GR_SCID = singles[0] ? singles[0].id : '';
if (_GR_SK === 'group' && !groups.some(c => c.id === _GR_SCID)) _GR_SCID = groups[0] ? groups[0].id : '';
if (_GR_SK !== 'all' && !_GR_SCID) _GR_SK = 'all';
const nm = c => (typeof chatNameOf === 'function' && chatNameOf(c)) || c.name || 'TA';
const kinds = [['all', '全站（所有 TA）'], ['contact', '指定联系人'], ['group', '指定群聊']];
let h = '<div class="gr-scope-row">' + kinds.map(o => '<button type="button" class="gr-chip' + (_GR_SK === o[0] ? ' on' : '') + '" data-gr-sk="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>';
if (_GR_SK === 'contact') {
h += '<div class="gr-scope-row">' + (singles.length ? singles.map(c => '<button type="button" class="gr-chip' + (c.id === _GR_SCID ? ' on' : '') + '" data-gr-scid="' + _grEsc(c.id) + '">' + _grEsc(nm(c)) + '</button>').join('') : '<span class="gr-msg">还没有联系人</span>') + '</div>';
} else if (_GR_SK === 'group') {
h += '<div class="gr-scope-row">' + (groups.length ? groups.map(c => '<button type="button" class="gr-chip' + (c.id === _GR_SCID ? ' on' : '') + '" data-gr-scid="' + _grEsc(c.id) + '">' + _grEsc(nm(c)) + '</button>').join('') : '<span class="gr-msg">还没有群聊</span>') + '</div>';
}
const tip = _GR_SK === 'all' ? '改一格＝全部 TA 一起改。'
: (_GR_SK === 'contact' ? '只改选中的这一位 TA；标「全站一份」的项（打分与理解、话题意愿度、功能开关等）仍改全站。'
: '只改选中的这一个群聊的共享设置；群里每位成员的单独覆盖仍在群成员自己的设置里调。');
h += '<p class="gr-scope-note">' + tip + '</p>';
host.innerHTML = h;
}
function renderGlobalReplyPage() {
const host = document.getElementById('grBody');
const tabs = document.getElementById('grTabs');
if (!host || !tabs) return;
_grRenderScope();
if (!_GR_CATS.some(c => c.id === _GR_TAB)) _GR_TAB = _GR_CATS[0].id;
tabs.innerHTML = _GR_CATS.map(c => '<button type="button" class="gr-tab' + (c.id === _GR_TAB ? ' on' : '') + '" data-gr-tab="' + c.id + '" role="tab" aria-selected="' + (c.id === _GR_TAB ? 'true' : 'false') + '">' + c.name + '</button>').join('');
let h = '';
if (_GR_TAB === 'pace') h = _grPaceHTML();
else if (_GR_TAB === 'score') h = _grScoreHTML();
else if (_GR_TAB === 'express') h = _grExpressHTML();
else if (_GR_TAB === 'card') h = _grCardHTML();
else if (_GR_TAB === 'active') h = _grActiveHTML();
else if (_GR_TAB === 'collect') h = _grCollectHTML();
else if (_GR_TAB === 'moments') h = _grMomentsHTML();
else if (_GR_TAB === 'world') h = _grWorldHTML();
else if (_GR_TAB === 'sx') h = _grSxHTML();
else if (_GR_TAB === 'call') h = _grCallHTML();
else if (_GR_TAB === 'my') h = _grMyHTML();
else if (_GR_TAB === 'feat') h = _grFeatHTML();
host.innerHTML = '<div class="gr-cat">' + h + '</div>';
_grPaintValues();
}
(function () {
if (window.__grBound) return;
window.__grBound = 1;
const root = () => document.getElementById('gReplySetView');
function onField(el) {
if (!root() || !el) return;
if (el.dataset && el.dataset.grFeat) {
if (typeof featSet === 'function') featSet(el.dataset.grFeat, !el.checked);
renderGlobalReplyPage();
return;
}
if (el.dataset && el.dataset.grNum) {
const k = el.dataset.grNum;
const raw = _grNumParse(el.value, null);
if (raw === null) { _grPaintValues(); return; }
if (k === 'plan.swap') { _grPlanSwap(raw); return; }
if (k.indexOf('dv.') === 0) { const patch = {}; patch[k.slice(3)] = raw; _grDvPatch(patch); return; }
if (k.indexOf('dl.') === 0) { const patch = {}; patch[k.slice(3)] = raw; _grDlPatch(patch); return; }
if (/^(tw|rs|ud|wb|em|col|mb|mom|cj|sx|xn|call)\./.test(k) || k === 'cj.cardProb') {
_grSetSpecial(k, raw); return;
}
_grSetBh(k, raw); return;
}
if (el.dataset && el.dataset.grChk) {
const k = el.dataset.grChk, on = !!el.checked;
if (k === 'plan.auto') { _grPlanAuto(on); return; }
if (/^(ref|my|silent)\./.test(k) || /^(tw|rs|ud|wb|em|col|mb|mom|cj|sx|xn|call)\./.test(k) || k === 'silent.all' || k === 'em.tagGroup') {
_grSetSpecial(k, on); return;
}
if (k === 'dv.on') { _grDvPatch({ on: on }); return; }
if (k === 'dl.on') { _grDlPatch({ on: on }); return; }
_grSetBh(k, on); return;
}
}
document.addEventListener('change', e => {
const t = e.target;
if (!t || !root() || !root().contains(t)) return;
if (t.matches && (t.matches('[data-gr-num]') || t.matches('[data-gr-chk]') || t.matches('[data-gr-feat]'))) onField(t);
});
document.addEventListener('click', e => {
const t = e.target;
if (!t || !root() || !root().contains(t)) return;
const sk = t.closest && t.closest('[data-gr-sk]');
if (sk) { _GR_SK = sk.dataset.grSk; _GR_SCID = ''; renderGlobalReplyPage(); return; }
const scid = t.closest && t.closest('[data-gr-scid]');
if (scid) { _GR_SCID = scid.dataset.grScid; renderGlobalReplyPage(); return; }
const tab = t.closest && t.closest('[data-gr-tab]');
if (tab) { _GR_TAB = tab.dataset.grTab; renderGlobalReplyPage(); return; }
const plan = t.closest && t.closest('[data-gr-plan]');
if (plan) { _grPlanApply(plan.dataset.grPlan); renderGlobalReplyPage(); return; }
if (t.closest && t.closest('[data-gr-plan-save]')) { _grPlanSave(); return; }
if (t.closest && t.closest('[data-gr-cj-now]')) { _grCjNow(); return; }
const twc = t.closest && t.closest('[data-gr-twcid]');
if (twc) {
const tw = _grObj('topicWill');
tw.ids = Array.isArray(tw.ids) ? tw.ids.slice() : [];
const cid = twc.dataset.grTwcid;
const i = tw.ids.indexOf(cid);
if (i >= 0) tw.ids.splice(i, 1); else tw.ids.push(cid);
data.topicWill = tw; _grSaveDot(); _grRefreshAll(); return;
}
const sil = t.closest && t.closest('[data-gr-silent]');
if (sil) {
const cid = sil.dataset.grSilent;
if (typeof setChatSilent === 'function') {
const on = !(typeof chatSilentOn === 'function' && chatSilentOn(cid));
setChatSilent(cid, on);
if (typeof save === 'function') save();
_grRefreshAll();
}
return;
}
const mix = t.closest && t.closest('[data-gr-mix]');
if (mix) {
const v = mix.dataset.grMix;
const cur = _grDvBase();
let ms = (cur.mixSet || ['free', 1, 3, 5]).map(String);
if (ms.indexOf(v) >= 0) {
if (ms.length <= 1) { if (typeof showToast === 'function') showToast('至少要留一种抽法'); return; }
ms = ms.filter(x => x !== v);
} else ms.push(v);
_grDvPatch({ mixSet: ms.map(x => x === 'free' ? 'free' : Number(x)) });
return;
}
const sxpk = t.closest && t.closest('[data-gr-sxpk]');
if (sxpk) { _grSetSpecial('sx.pk.' + sxpk.dataset.grSxpk, true); return; }
const chip = t.closest && t.closest('[data-gr-chip]');
if (!chip) return;
const k = chip.dataset.grChip, v = chip.dataset.grVal;
if (k.indexOf('dv.') === 0) {
const fld = k.slice(3);
const val = fld === 'n' ? (v === 'free' || v === 'mix' ? v : Number(v)) : v;
const patch = {}; patch[fld] = val;
if (fld === 'n' && val === 'mix') patch.mixSet = ['free', 1, 3, 5];
_grDvPatch(patch); return;
}
if (/^(tw|rs|ud|em|xn)\./.test(k)) {
_grSetSpecial(k, v); return;
}
if (k === 'cj.luck') { _grSetSpecial('cj.luck', Number(v)); return; }
if (k === 'emojiBigMode') { _grSetBh(k, Number(v)); return; }
if (k.indexOf('pyPunct') === 0) {
const on = !_grBhOn(k);
if (!on) {
const any = _GR_PUNCT.some(p => p[0] !== k && _grBhOn(p[0]));
if (!any) { if (typeof showToast === 'function') showToast('至少保留一个拼接符号'); return; }
}
_grSetBh(k, on); return;
}
_grSetBh(k, v === '1');
}, true);
})();
window.renderGlobalReplyPage = renderGlobalReplyPage;
(window.__CHUNK_OK__ = window.__CHUNK_OK__ || {})['greply'] = true;
