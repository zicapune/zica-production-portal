/* ZICA Production Portal · picture cache
   Keeps the portal's art and the batch's idea pictures on the device after the first visit, so the map opens fast.
   It only ever touches pictures and PDFs. Code, pages, data and videos always come fresh from the network.
   Portal art is versioned (?v=NN), and uploaded pictures never change their address, so a cached copy is always correct. */
const CACHE = 'zica-pics-v1';
const MAX = 900;   // entries; the oldest are dropped first
const PIC = /\.(webp|png|jpe?g|gif|svg|pdf)(\?|$)/i;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('zica-pics-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

function cacheable(req) {
  if (req.method !== 'GET' || req.headers.has('range')) return false;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) return u.pathname.includes('/assets/') && PIC.test(u.pathname + u.search);
  return /\.supabase\.co$/.test(u.hostname) && u.pathname.includes('/storage/v1/object/public/') && PIC.test(u.pathname);
}

let trimming = false;
async function trim(c) {
  if (trimming) return; trimming = true;
  try { const keys = await c.keys(); for (let i = 0; i < keys.length - MAX; i++) await c.delete(keys[i]); } catch (e) { /* fine */ }
  trimming = false;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (!cacheable(req)) return;   // everything else: the browser handles it normally
  e.respondWith((async () => {
    try {
      const c = await caches.open(CACHE), hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.ok) { c.put(req, res.clone()).then(() => trim(c)).catch(() => {}); }
      return res;
    } catch (err) { return fetch(req); }
  })());
});
