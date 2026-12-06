/* Cache policy (2026-12-05): the cache name carries a date instead of a hand-written
   version, every cached response is stamped with the time it was stored, and a cache
   hit is only served while it is younger than its TTL: 6 hours for pages and unhashed
   files, 7 days for hashed assets. Everything else stays network-first. */
const C = "ahly-2026-12-05";
const TTL_PAGE = 6 * 3600e3;
const TTL_ASSET = 7 * 86400e3;

self.addEventListener("install", e => { self.skipWaiting() });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())) });

function stamped(res) {
  try {
    const h = new Headers(res.headers);
    h.set("x-sw-cached-at", String(Date.now()));
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  } catch (e) { return res }
}
function fresh(res, ttl) {
  if (!res) return false;
  const at = Number(res.headers.get("x-sw-cached-at") || 0);
  return at > 0 && Date.now() - at < ttl;
}

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.startsWith("/a-") || u.pathname.startsWith("/s-") || u.pathname === "/sw.js" || u.pathname.startsWith("/api/sofa") || u.pathname.startsWith("/api/push") || u.pathname.endsWith(".mp4")) return;
  const hashed = /^\/assets\/.+-[A-Za-z0-9_]{6,}\.(js|css|jpg|png|woff2)$/.test(u.pathname);
  const ttl = (r.mode === "navigate" || !hashed) ? TTL_PAGE : TTL_ASSET;
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok) {
        const cp = stamped(res.clone());
        caches.open(C).then(c => c.put(r, cp)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(r).then(m => {
        if (fresh(m, ttl)) return m;
        if (r.mode === "navigate") return caches.match("/").then(h => fresh(h, TTL_PAGE) ? h : (m || Response.error()));
        return m || Response.error();
      })
    )
  );
});
