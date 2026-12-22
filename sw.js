// Service worker for Daily reps.
// Network first: when online you always get the latest version from GitHub Pages,
// and the cached copy is only used offline. Bump VERSION if you change caching itself.
const VERSION = "v1";
const CACHE = "daily-reps-" + VERSION;
const CORE = ["./", "index.html", "css/style.css", "js/plan.js", "js/learn.js", "js/quizbank.js", "js/quizbank2.js", "js/quiz.js", "js/app.js", "js/config.js", "js/sync.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: "no-cache" });
      if (res.ok && (new URL(req.url).origin === location.origin || req.url.startsWith("https://fonts."))) {
        const c = await caches.open(CACHE);
        c.put(req, res.clone());
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === "navigate") return caches.match("index.html");
      throw err;
    }
  })());
});
