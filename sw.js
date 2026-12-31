/* Wortbahn — offline copy. Network first, so an update shows up on the next visit; the cache is only the fallback. */
const CACHE = "sprechen-41";
self.addEventListener("install", event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const html = await (await fetch("./", { cache: "reload" })).text();
  const files = [...html.matchAll(/(?:src|href)="((?:assets\/|manifest)[^"]+)"/g)].map(m => m[1]);
  const fonts = [400, 500, 600, "400i", "condensed-600", "condensed-700"].map(w => `assets/fonts/fira-sans-${w}.woff2`);
  await cache.addAll([
    "./", "welcome.html", "design.html", /*hosted "privacy.html", "impressum.html", */
    "assets/pages.css", "assets/welcome.js", "assets/welcome.css", "assets/design.js", "assets/asr-worker.js",
    // Chromium can bring the first story poster into lazy-load range on an offline reload.
    "assets/scenes/mosaic/ankunft.webp", ...new Set([...files, ...fonts])
  ]);
  self.skipWaiting();
})()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith("sprechen-") && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("message", event => {
  if (!Array.isArray(event.data?.images)) return;
  const scenes = new URL("assets/scenes/", self.registration.scope).href;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled([...new Set(event.data.images)].map(async src => {
      const url = new URL(src);
      if (url.href.startsWith(scenes) && url.href.endsWith(".webp") && !await cache.match(url.href)) {
        await cache.add(new Request(url.href, { cache: "force-cache" }));
      }
    }));
  })());
});
self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return; // never cache an account
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Content-hashed audio clips are immutable: serve from cache first, fetch and cache on first play.
    if (url.pathname.includes("/assets/audio/") && url.pathname.endsWith(".mp4")) {
      const hit = await cache.match(request);
      if (hit) return hit;
      try {
        const fresh = await fetch(request);
        if (fresh.ok) event.waitUntil(cache.put(request, fresh.clone()).catch(() => {}));
        return fresh;
      } catch {
        return Response.error();
      }
    }
    try {
      const fresh = await fetch(request);
      if (fresh.ok) event.waitUntil(cache.put(request, fresh.clone()).catch(() => {}));
      return fresh;
    } catch {
      return (await cache.match(request, { ignoreSearch: true })) || (request.mode === "navigate" ? cache.match("./") : undefined) || Response.error();
    }
  })());
});
