const CACHE_NAME = 'areeb-journey-v5';
const AUDIO_CACHE = 'areeb-audio-v1';
const APP_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './areeb-link.js',
  './fonts/areeb-fonts.css',
  './areeb-theme.css',
  './areeb-phase2.css',
  './areeb-phase2.js',
  './areeb-trace.css',
  './areeb-trace.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const keep = [CACHE_NAME, AUDIO_CACHE];
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => keep.indexOf(key) === -1).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

function buildRangeResponse(fullResponse, rangeHeader) {
  return fullResponse.arrayBuffer().then((buf) => {
    const total = buf.byteLength;
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (!match || (!match[1] && !match[2])) return fullResponse;

    let start = match[1] ? parseInt(match[1], 10) : 0;
    let end = match[2] ? parseInt(match[2], 10) : total - 1;

    if (!match[1] && match[2]) {
      const suffixLen = parseInt(match[2], 10);
      start = Math.max(total - suffixLen, 0);
      end = total - 1;
    }
    if (isNaN(start) || isNaN(end) || start > end || start >= total) {
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': 'bytes */' + total }
      });
    }
    end = Math.min(end, total - 1);
    const sliced = buf.slice(start, end + 1);
    return new Response(sliced, {
      status: 206,
      statusText: 'Partial Content',
      headers: {
        'Content-Type': fullResponse.headers.get('Content-Type') || 'audio/mpeg',
        'Content-Length': String(sliced.byteLength),
        'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
        'Accept-Ranges': 'bytes'
      }
    });
  });
}

function handleAudioRequest(request, url) {
  const cacheKey = url.origin + url.pathname;
  const rangeHeader = request.headers.get('Range');

  return caches.open(AUDIO_CACHE).then((cache) =>
    cache.match(cacheKey).then((cached) => {
      const fullPromise = cached
        ? Promise.resolve(cached)
        : fetch(cacheKey, { method: 'GET', credentials: 'same-origin' }).then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              cache.put(cacheKey, res.clone()).catch(() => {});
            }
            return res;
          });

      return fullPromise.then((res) => {
        if (!res || res.status !== 200) return res;
        return rangeHeader ? buildRangeResponse(res, rangeHeader) : res;
      });
    })
  ).catch(() => fetch(request));
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.indexOf('/fonts/') !== -1) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) { return cached; }
          return fetch(event.request).then((res) => {
            if (res && res.status === 200) { cache.put(event.request, res.clone()).catch(() => {}); }
            return res;
          });
        })
      )
    );
    return;
  }

  if (url.pathname.indexOf('/audio/') !== -1 && /\.mp3$/i.test(url.pathname)) {
    event.respondWith(handleAudioRequest(event.request, url));
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy).catch(() => {}));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
