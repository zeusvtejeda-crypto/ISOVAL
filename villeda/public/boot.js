'use strict';
(async () => {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  try { V.me = await GET('/api/yo'); } catch { V.me = null; }
  if (location.pathname === '/' || !location.pathname.startsWith('/app')) history.replaceState({}, '', '/app');
  render();
})();
