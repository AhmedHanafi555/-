// غيّر رقم النسخة ده مع كل تحديث عشان الموبايل يستبدل النسخة القديمة
const VERSION = 'v3.5-2026-12-21';
const CACHE = 'hesabat-elmoallem-' + VERSION;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png', './icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  // مفيش skipWaiting هنا: النسخة الجديدة تستنى في الدور
  // لحد ما المستخدم يدوس «تحديث» في الشريط اللي فوق.
  // كل ملف لوحده: لو ملف ناقص على السيرفر (manifest أو أيقونة) الكاش يشتغل بالباقي
  // بدل ما التركيب كله يفشل وتضيع الأوفلاين.
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.allSettled(FILES.map((f) => c.add(new Request(f, { cache: 'reload' }))))
    )
  );
});

// البرنامج بيبعت الرسالة دي لما المستخدم يدوس «تحديث»
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('hesabat-elmoallem-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// الشبكة الأول (عشان التحديثات توصل)، ولو مفيش نت يفتح من الكاش
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
