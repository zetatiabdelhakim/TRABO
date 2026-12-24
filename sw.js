// Keeps a full copy of the game on the phone. The game opens from that copy,
// then asks for a fresh one, so a new version appears the next time it opens.
const CACHE = 'trabo';
const FILES = [
  './',
  'index.html', 'style.css', 'manifest.webmanifest',
  'app.js', 'board.js', 'clock.js', 'examples.js', 'game.js', 'lesson.js',
  'lines.js', 'match.js', 'players.js', 'rules.js', 'sound.js',
  'fonts/federo.woff2', 'fonts/jost.woff2',
  'icon.svg', 'stone.webp',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

// All files or none, so versions never mix.
async function refresh() {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(file => new Request(file, { cache: 'no-cache' })));
}

addEventListener('install', event => {
  skipWaiting();
  event.waitUntil(refresh());
});

addEventListener('activate', event => event.waitUntil(clients.claim()));

addEventListener('message', event => event.waitUntil(refresh().catch(() => { /* offline */ })));

addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then(copy => copy ?? fetch(event.request)));
});
