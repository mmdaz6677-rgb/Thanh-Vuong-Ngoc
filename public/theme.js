
/* Ảnh Discord: gắn lớp .tvsnap vào khung được chụp và đổi màu nền ảnh sang tối */
(function(){let real=window.html2canvas;const wrap=function(el,o){try{if(o&&o.backgroundColor==='#eef5f0'){el.classList.add('tvsnap');o=Object.assign({},o,{backgroundColor:'#03181C'})}}catch(e){}return real(el,o)};
try{Object.defineProperty(window,'html2canvas',{configurable:true,get(){return real?wrap:undefined},set(v){real=v}})}catch(e){}})();
// Phần trang trí của giao diện mới: sương, lá rơi, lối về trang chủ. Không đụng logic xếp team.
(function () {
  function petal() {
    return '<svg viewBox="0 0 40 18" aria-hidden="true"><defs><linearGradient id="tvpg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#FFE9C9"/><stop offset=".6" stop-color="#F7A6B8"/><stop offset="1" stop-color="#E86A8A"/></linearGradient></defs>' +
      '<path d="M1 9 C 10 -2, 30 -2, 39 9 C 30 20, 10 20, 1 9 Z" fill="url(#tvpg)"/></svg>';
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function init() {
    if (!document.getElementById('tvdeco')) {
      var d = document.createElement('div');
      d.id = 'tvdeco';
      d.setAttribute('aria-hidden', 'true');
      var h = '<div class="tvmist" style="height:260px;bottom:6%;opacity:.6;animation-duration:30s"></div>' +
        '<div class="tvmist" style="height:200px;bottom:30%;opacity:.45;animation-duration:38s;animation-direction:alternate-reverse"></div>';
      for (var j = 0; j < 24; j++) {
        var z = [3, 4, 5, 6, 7][j % 5];
        h += '<span class="tvff" style="left:' + rnd(1, 99).toFixed(1) + '%;top:' + rnd(8, 96).toFixed(1) + '%;width:' + z + 'px;height:' + z +
          'px;animation-duration:' + rnd(6, 13).toFixed(1) + 's,' + rnd(1.8, 3.8).toFixed(1) + 's;animation-delay:-' + rnd(0, 13).toFixed(1) + 's,-' + rnd(0, 3.8).toFixed(1) + 's"></span>';
      }
      for (var i = 0; i < 12; i++) {
        var w = [12, 14, 16, 20][i % 4];
        h += '<span class="tvpet" style="left:' + rnd(0, 100).toFixed(1) + '%;width:' + w + 'px;height:' + Math.round(w * 0.45) +
          'px;--sway:' + Math.round(rnd(-160, 160)) + 'px;--spin:' + Math.round(rnd(240, 600) * (i % 2 ? 1 : -1)) +
          'deg;animation-duration:' + rnd(14, 26).toFixed(1) + 's;animation-delay:-' + rnd(0, 26).toFixed(1) + 's;opacity:.8">' + petal() + '</span>';
      }
      d.innerHTML = h;
      document.body.insertBefore(d, document.body.firstChild);
    }
    var tabs = document.querySelector('nav.tabs');
    if (tabs && !tabs.querySelector('.tvhome')) {
      var a = document.createElement('a');
      a.className = 'tvhome';
      a.href = 'trang-chu.html';
      a.textContent = 'Trang chủ';
      tabs.insertBefore(a, tabs.firstChild);
    }
    var t = window.TV_START_TAB;
    if (t === 'gacha' || t === 'seo') {
      setTimeout(function () {
        var b = document.querySelector('[data-tab="' + t + '"]');
        if (b) b.click();
      }, 300);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Toàn cảnh: tách dòng phụ thành các thẻ nhỏ để số không bị rớt dòng */
(function(){function chips(){const sm=document.querySelector('#ovc .otitle small');if(!sm||sm.dataset.tv)return;const parts=sm.textContent.split(' · ').map(s=>s.trim()).filter(Boolean);sm.textContent='';sm.dataset.tv='1';
parts.forEach(p=>{const m=p.match(/^(Có đi|Không đi|Chưa)\s+(\d+)$/);if(m){const s=document.createElement('span');s.className='ochip '+(m[1]=='Có đi'?'y':m[1]=='Không đi'?'n':'u');s.append(m[1]);const b=document.createElement('b');b.textContent=m[2];s.append(b);sm.append(s)}else{const s=document.createElement('span');s.className='osub';s.textContent=p;sm.append(s)}});
if(typeof fitOv=='function')fitOv()}
function hook(){const o=window.renderOv;if(typeof o!='function'||o.tv)return;const w=function(){const r=o.apply(this,arguments);try{chips()}catch(e){}return r};w.tv=1;window.renderOv=w}
hook();document.addEventListener('DOMContentLoaded',hook)})();
