// Even Here offline helper. Generated at build time by script/offline-worker.ts.
const VERSION = "v1f8ltzm";
const SHELL = "even-here-shell-" + VERSION;
const SAVED = "even-here-saved"; // Bible books and pictures opened before; kept across updates
const FILES = ["./","./index.html","./manifest.webmanifest","./assets/_filesystem-web-stub-BkKGSK-G.js","./assets/index-B3if7Fw_.css","./assets/index-BkZ1SuWS.js","./assets/index-ClUSQG2c.js","./assets/index-D14SwPwK.js","./assets/index-DVGDdfaP.js","./assets/index-DV_3k2gG.js","./assets/index-DwaLcrv8.js","./assets/index-JNb59Upp.js","./assets/inter-latin-400-normal-C38fXH4l.woff2","./assets/inter-latin-500-normal-Cerq10X2.woff2","./assets/inter-latin-600-normal-LgqL8muc.woff2","./assets/inter-latin-700-normal-Yt3aPRUw.woff2","./assets/playfair-display-latin-500-italic-BFrGFGAj.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/web-9CvIaXLd.js","./assets/web-B2g58vO7.js","./assets/web-Clxjvhoh.js","./assets/web-D0PrX2xk.js","./apple-touch-icon.png","./favicon.png","./icon-192.png","./icon-512.png","./logo.svg","./img/advent-wreath.jpg","./img/anger-stream.jpg","./img/bg-page.jpg","./img/bg-prayer.jpg","./img/bg-study.jpg","./img/bible-window.jpg","./img/fast-wilderness.jpg","./img/group-daily.jpg","./img/group-men.jpg","./img/group-women.jpg","./img/group-young.jpg","./img/hero-valley.jpg","./img/journal-candle.jpg","./img/journey-valley.jpg","./img/lamb-comfort.png","./img/lamb-hello.png","./img/lamb-joy.png","./img/lamb-read.png","./img/lamb-rest.png","./img/learn-lamp.jpg","./img/logo-lockup.png","./img/logo.png","./img/peace-still-water.jpg","./img/plan-anxiety.jpg","./img/plan-faith.jpg","./img/plan-forgiveness.jpg","./img/plan-know-jesus.jpg","./img/planner-week.jpg","./img/prayer-closet.jpg","./img/prayer-leaves.jpg","./img/roots-tree.jpg","./img/sos-lighthouse.jpg","./img/stones-cairn.jpg","./img/study-journal.jpg","./img/testimony-summit.jpg","./img/verse-mountain.jpg","./img/walk-path.jpg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("even-here-shell-") && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Only this site's own files. Sign-in, database, payments and AI go straight to the network.
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL("./", self.registration.scope).pathname)) return;
  if (req.headers.has("range")) return; // music streams as before

  // Opening the app: try the network for the newest version, fall back to the saved copy.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL).then((c) => c.put("./index.html", copy));
          return res;
        })
        .catch(() => caches.match("./index.html", { ignoreSearch: true }))
    );
    return;
  }

  // Everything else from this site: use the saved copy if there is one, otherwise fetch and save it.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && res.type === "basic" && !/\/music\//.test(url.pathname)) {
            const copy = res.clone();
            caches.open(SAVED).then((c) => c.put(req, copy));
          }
          return res;
        })
    )
  );
});
