// عامل خدمة «إدارة زنها» (للتثبيت على سطح المكتب): الشبكة أولاً دائماً (بيانات الإدارة حيّة)، والواجهة المحفوظة تظهر فقط بلا اتصال
const C = 'zadmin-shell-v2';      // 0.9: الواجهة القديمة المحفوظة بتتمسح
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.add(new Request('./', { credentials: 'include' }))).catch(() => { })); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || r.mode !== 'navigate') return;      // واجهة برمجية وملفات: كما هي بلا تخزين
  e.respondWith(fetch(r).then((res) => { if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(C).then((c) => c.put('./', cp)); } return res; }).catch(() => caches.match('./')));
});
