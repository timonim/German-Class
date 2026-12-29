/* Wortbahn — offline copy. Network first, so an update shows up on the next visit; the cache is only the fallback. */
const CACHE = "sprechen-33";
self.addEventListener("install", event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const html = await (await fetch("./", { cache: "reload" })).text();
  const files = [...html.matchAll(/(?:src|href)="((?:assets\/|manifest)[^"]+)"/g)].map(m => m[1]);
  const fonts = [400, 500, 600, "400i", "condensed-600", "condensed-700"].map(w => `assets/fonts/fira-sans-${w}.woff2`);
  await cache.addAll(["./", "welcome.html", "design.html", /*hosted "privacy.html", "impressum.html", */"assets/pages.css", "assets/welcome.js", "assets/design.js", ...new Set([...files, ...fonts])]);
  self.skipWaiting();
})()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith("sprechen-") && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return; // never cache an account
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(request);
      if (fresh.ok) cache.put(request, fresh.clone());
      return fresh;
    } catch {
      return (await cache.match(request, { ignoreSearch: true })) || (request.mode === "navigate" ? cache.match("./") : undefined) || Response.error();
    }
  })());
});
