/* 言情字卡 · 花园入口（jy-garden.js）
   在站点右侧「♪ QQ」下面加一个「花」按钮，点开新标签进入 garden.html。 */
(function () {
  if (window.__jyGarden) return;
  window.__jyGarden = 1;

  var URL = 'garden.html?v=2';

  function boot() {
    if (!document.body) return setTimeout(boot, 200);
    if (document.getElementById('jyGardenFab')) return;

    var css = document.createElement('style');
    css.textContent = '#jyGardenFab{position:fixed;right:12px;top:calc(50% + 46px);z-index:2147483000;' +
      'display:flex;align-items:center;gap:4px;padding:8px 10px;border-radius:20px;' +
      'background:rgba(74,107,79,.9);color:#fff;font-size:12px;line-height:1;' +
      'box-shadow:0 4px 14px rgba(0,0,0,.22);user-select:none;cursor:pointer;pointer-events:auto;' +
      'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}' +
      '#jyGardenFab b{font-size:13px;font-weight:600}';
    (document.head || document.documentElement).appendChild(css);

    var fab = document.createElement('div');
    fab.id = 'jyGardenFab';
    fab.innerHTML = '<b>花</b><span>花园</span>';
    document.body.appendChild(fab);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#jyGardenFab')) {
      e.preventDefault(); e.stopPropagation();
      window.open(URL, '_blank');
    }
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

