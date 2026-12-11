const CACHE = "smaran-static-v26";
const CORE = [
  "/",
  "/index.html",
  "/style.css",
  "/home.css",
  "/home.js",
  "/config.js",
  "/notify.js",
  "/shared.js",
  "/npc-guide.js",
  "/charts/smaran-charts.js",
  "/games/index.html",
  "/games/style.css",
  "/games/registry.js",
  "/games/daily-routine/index.html",
  "/games/daily-routine/style.css",
  "/games/daily-routine/game.js",
  "/games/visual-memory/index.html",
  "/games/sequence-recall/index.html",
  "/games/attention-pattern/index.html",
  "/games/family-memory/index.html",
  "/games/regional-festivals/index.html",
  "/games/sur-smaran/index.html",
  "/reminders/index.html",
  "/reminders/app.js",
  "/reminders/style.css",
  "/player/progress/index.html",
  "/player/progress/app.js"
];

self.addEventListener("install", event =>
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  )
);

self.addEventListener("activate", event =>
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  )
);

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  // Never cache authenticated or dynamic API JSON responses
  if (
    event.request.headers.has("Authorization") ||
    path.startsWith("/users/") ||
    path.startsWith("/game-sessions") ||
    path.startsWith("/family-") ||
    path.startsWith("/api/") ||
    path.startsWith("/guardian/") ||
    path.startsWith("/guest") ||
    path.startsWith("/adaptive/") ||
    path.startsWith("/reminders")
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then(cached => cached || caches.match("/index.html")))
  );
});
