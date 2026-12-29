/* API 站点面板 Service Worker
 * 策略：页面与静态资源走「网络优先、失败回缓存」，保证更新能及时生效；
 * 余额查询等跨域 API 请求一律直连、不缓存、不拦截。
 */
const CACHE = 'sites-panel-v40';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './icon-180.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      // 逐个 add，某个图标缺失不至于让整个安装失败
      return Promise.all(ASSETS.map(function (url) {
        return cache.add(url).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 只处理同源静态资源；中转站的余额接口直连，避免被缓存或改写
  if (url.origin !== self.location.origin) return;

  // 打开页面这种导航请求永远绕过 HTTP 缓存去拿最新的（GitHub Pages 的 HTML 带
  // max-age=600，不绕的话改完十分钟内还可能看到老版本）
  const net = (req.mode === 'navigate' || req.destination === 'document')
    ? fetch(req, { cache: 'no-store' })
    : fetch(req);
  event.respondWith(
    net.then(function (res) {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || caches.match('./index.html');
      });
    })
  );
});
