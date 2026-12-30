/* Sonic Mars v74: opens without a connection. The page itself keeps the game and its songs (files.json); this keeps the page. */
var SHELL = 'sonicmars-shell', FILES = ['./', 'index.html', 'manifest.webmanifest', 'controls.png', 'logo.png', 'upheaval.ttf', 'icon-180.png', 'icon-192.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /files\.json$/.test(u.pathname)) return;
  if (/[?&]h=/.test(u.search)) { e.respondWith(caches.match(r.url).then(function (c) { return c || fetch(r); })); return; }
  // the page: newest first, the kept copy if the network is slow or away
  e.respondWith(new Promise(function (ok, no) {
    var done = false, kept = function () { return caches.match(r, { ignoreSearch: true }); };
    var t = setTimeout(function () { kept().then(function (c) { if (c && !done) { done = true; ok(c); } }); }, 3000);
    fetch(r).then(function (res) {
      clearTimeout(t);
      if (res.ok && !res.redirected) { var k = res.clone(); caches.open(SHELL).then(function (c) { c.put(r.url.split('?')[0], k); }); }
      if (!done) { done = true; ok(res); }
    }).catch(function (x) { clearTimeout(t); kept().then(function (c) { if (done) return; done = true; if (c) ok(c); else no(x); }); });
  }));
});
