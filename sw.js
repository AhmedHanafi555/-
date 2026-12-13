/* حاسبة الجُمّل والعمر — offline cache (network-first for pages so updates show up) */
var CACHE = "jummal-v2";
var ASSETS = ["./", "./index.html", "./manifest.json"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function cachePut(req, res) {
  try { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {}); } catch (e) {}
}

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = e.request.url;
  var isDoc = e.request.mode === "navigate" || e.request.destination === "document" || /\.html(\?|$)/.test(url);
  if (isDoc) {
    e.respondWith(
      fetch(e.request).then(function (res) { cachePut(e.request, res); return res; })
        .catch(function () {
          return caches.match(e.request).then(function (hit) { return hit || caches.match("./index.html"); });
        })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) { cachePut(e.request, res); return res; })
        .catch(function () { return caches.match("./index.html"); });
    })
  );
});
