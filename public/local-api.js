// Máy chủ giả cho bản chạy thử trên máy.
// Chỉ bật khi mở bằng file:// hoặc localhost / 127.0.0.1. Trên web thật (Cloudflare) file này không làm gì.
(function () {
  var host = location.hostname;
  var isLocal = location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1';
  if (!isLocal) return;
  window.TV_LOCAL = true;

  // Lối tắt từ trang chủ: index.html?tab=war | scrim | gacha | seo
  try {
    var t = new URLSearchParams(location.search).get('tab');
    if (t === 'war' || t === 'scrim') localStorage.setItem('tvtab', t);
    if (t) window.TV_START_TAB = t;
  } catch (e) {}

  var realFetch = window.fetch ? window.fetch.bind(window) : null;
  var TABS = ['war', 'scrim', 'gacha', 'seo'];
  var key = function (t) { return 'tvlocal_' + t; };
  var reply = function (obj, status) {
    return Promise.resolve(new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: { 'content-type': 'application/json;charset=utf-8' }
    }));
  };

  window.fetch = function (input, opts) {
    opts = opts || {};
    var raw = typeof input === 'string' ? input : (input && input.url) || '';
    var url;
    try { url = new URL(raw, 'http://local.test/'); } catch (e) { return realFetch(input, opts); }
    if (url.pathname.indexOf('/api/') !== 0) return realFetch(input, opts);
    var method = (opts.method || 'GET').toUpperCase();
    var p = url.pathname;

    if (p === '/api/login') return reply({ ok: true }); // mật khẩu nào cũng được khi chạy thử

    if (p === '/api/state' && method === 'GET') {
      var out = {};
      TABS.forEach(function (t) {
        var s = localStorage.getItem(key(t));
        if (!s) { out[t] = { empty: true }; return; }
        var r = JSON.parse(s);
        if (String(r.ts) === url.searchParams.get(t)) return;
        out[t] = r;
      });
      return reply(out);
    }

    if (p === '/api/state' && method === 'PUT') {
      var tab = url.searchParams.get('tab');
      if (TABS.indexOf(tab) < 0) return reply({ error: 'tab' }, 400);
      var body = JSON.parse(opts.body || '{}');
      var old = JSON.parse(localStorage.getItem(key(tab)) || '{"ts":0}');
      var ts = Math.max(Date.now(), old.ts + 1);
      localStorage.setItem(key(tab), JSON.stringify({ ts: ts, json: body.json }));
      return reply({ ts: ts });
    }

    if (p === '/api/discord') return reply({ error: 'Bản chạy thử trên máy chưa nối với bot Discord' }, 503);
    if (p === '/api/publish') return reply({ error: 'Bản chạy thử trên máy không gửi được vào Discord' }, 503);
    return reply({ error: 'Không có ở bản chạy thử' }, 404);
  };
})();
