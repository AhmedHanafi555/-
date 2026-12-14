/* عَدّاد الحكاية — offline cache (network-first for the page so updates show up) */
var CACHE = "adad-hkaya-v4";
var ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function put(req, res) { try { var c = res.clone(); caches.open(CACHE).then(function (x) { x.put(req, c); }).catch(function () {}); } catch (e) {} }
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var doc = e.request.mode === "navigate" || e.request.destination === "document" || /\.html(\?|$)/.test(e.request.url);
  if (doc) {
    e.respondWith(fetch(e.request).then(function (r) { put(e.request, r); return r; })
      .catch(function () { return caches.match(e.request).then(function (h) { return h || caches.match("./index.html"); }); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (h) {
    if (h) return h;
    return fetch(e.request).then(function (r) { put(e.request, r); return r; })
      .catch(function () { return caches.match("./index.html"); });
  }));
});

