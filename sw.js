/* VP Vet Management · Service Worker
   - เปิดโปรแกรมครั้งไหนก็ดึงเวอร์ชันล่าสุดจาก GitHub ก่อนเสมอ (network-first)
   - ถ้าไม่มีอินเทอร์เน็ต จะเปิดจากสำเนาที่เก็บไว้ในเครื่องแทน
   - ไฟล์นี้ไม่ต้องแก้ทุกครั้งที่อัปเดตโปรแกรม อัปโหลดแค่ index.html ก็พอ */
const CACHE = 'vpvet-app';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(new Request(u, { cache: 'reload' }))))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;   // Apps Script / ภายนอก ไม่ยุ่ง
  e.respondWith(
    fetch(r, { cache: 'no-cache' }).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html')))
  );
});
