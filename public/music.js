// Nhạc nền cho mọi trang: nối tiếp khi chuyển trang, nút bật/tắt ở góc dưới.
// Đặt file nhạc vào assets/nhac-nen.mp3. Không có file thì nút tự ẩn.
(function () {
  var SRC = 'assets/nhac-nen.mp3';
  var VOL = 0.35;             // âm lượng vừa phải (0 đến 1)
  var KEY_ON = 'tvmusic';     // 'on' | 'off'
  var KEY_T = 'tvmusic_t';    // vị trí đang nghe (giây)
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };

  var css = '#tvmusic{position:fixed;right:18px;bottom:18px;z-index:200;width:52px;height:52px;border-radius:50%;' +
    'display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;color:#F2FFF8;' +
    'background:rgba(4,28,32,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(190,255,230,.5);' +
    'transition:background-color .2s ease,transform .2s ease}' +
    '#tvmusic:hover{background:rgba(4,40,44,.82)}#tvmusic:active{transform:scale(.95)}' +
    '#tvmusic:focus-visible{outline:3px solid #FFE9A8;outline-offset:3px}' +
    '#tvmusic svg{width:24px;height:24px}#tvmusic .off{display:none}#tvmusic[aria-pressed="false"] .on{display:none}#tvmusic[aria-pressed="false"] .off{display:block}' +
    '#tvmusic .tip{position:absolute;right:62px;white-space:nowrap;font:14px "VongXuyen",system-ui,sans-serif;background:rgba(4,28,32,.82);color:#F2FFF8;padding:6px 12px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity .2s ease}' +
    '#tvmusic:hover .tip,#tvmusic:focus-visible .tip,#tvmusic.hint .tip{opacity:1}' +
    '@media (prefers-reduced-motion:reduce){#tvmusic,#tvmusic .tip{transition:none}}';

  var ICON_ON = '<svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  var ICON_OFF = '<svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 6 6"/><path d="m22 9-6 6"/></svg>';

  function init() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var a = new Audio(); a.src = SRC; a.loop = true; a.preload = 'auto'; a.volume = 0;
    var btn = document.createElement('button');
    btn.id = 'tvmusic'; btn.type = 'button';
    btn.innerHTML = ICON_ON + ICON_OFF + '<span class="tip"></span>';
    var tip = btn.querySelector('.tip');
    var wantOn = get(KEY_ON) !== 'off';
    var fadeT = 0;

    function show() {
      var playing = !a.paused;
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('aria-label', playing ? 'Tắt nhạc nền' : 'Bật nhạc nền');
      tip.textContent = playing ? 'Tắt nhạc' : (wantOn ? 'Bấm để bật nhạc' : 'Bật nhạc');
    }
    function fadeTo(v, done) {
      clearInterval(fadeT);
      fadeT = setInterval(function () {
        var d = v - a.volume;
        if (Math.abs(d) < 0.02) { a.volume = v; clearInterval(fadeT); if (done) done(); return; }
        a.volume = Math.min(1, Math.max(0, a.volume + d * 0.15));
      }, 60);
    }
    function play() {
      var p = a.play();
      if (p && p.then) p.then(function () { fadeTo(VOL); show(); }).catch(function () { show(); waitGesture(); });
      else { fadeTo(VOL); show(); }
    }
    function pause() { fadeTo(0, function () { a.pause(); show(); }); }
    var waiting = false;
    function waitGesture() {
      if (waiting) return; waiting = true;
      btn.classList.add('hint');
      var go = function (e) {
        if (e && e.target && e.target.closest && e.target.closest('#tvmusic')) return; // nút tự xử lý
        off(); if (wantOn && a.paused) play();
      };
      var off = function () { waiting = false; btn.classList.remove('hint'); ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { document.removeEventListener(t, go, true); }); };
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { document.addEventListener(t, go, true); });
    }

    btn.addEventListener('click', function () {
      if (a.paused) { wantOn = true; set(KEY_ON, 'on'); play(); }
      else { wantOn = false; set(KEY_ON, 'off'); pause(); }
    });
    a.addEventListener('loadedmetadata', function () {
      var t = parseFloat(get(KEY_T) || '0');
      if (t > 0 && a.duration && t < a.duration) a.currentTime = t;
    });
    a.addEventListener('error', function () { btn.remove(); }); // chưa có file nhạc
    setInterval(function () { if (!a.paused) set(KEY_T, String(a.currentTime)); }, 1000);
    window.addEventListener('pagehide', function () { set(KEY_T, String(a.currentTime)); });

    document.body.appendChild(btn);
    show();
    if (wantOn) play();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
