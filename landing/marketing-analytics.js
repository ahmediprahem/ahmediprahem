/* Marketing-only analytics. No calculator inputs, form values or customer data. */
(function () {
  'use strict';
  if (!['zenhapro.com','www.zenhapro.com'].includes(location.hostname) || !['/','/about/','/dietitian-software/'].includes(location.pathname) || location.search || location.hash) return;
  function start() {
    if (window.__zenhaMarketingAnalytics) return;
    window.__zenhaMarketingAnalytics = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({'gtm.start': Date.now(),event:'gtm.js'});
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WR7J34V4';
    document.head.appendChild(s);
  }
  try { if (localStorage.getItem('zenha_marketing_analytics') === 'yes') start(); } catch (_) {}
  document.addEventListener('click', function (e) {
    if (!window.__zenhaMarketingAnalytics) return;
    var link = e.target.closest && e.target.closest('a[href]');
    if (!link) return;
    var url = new URL(link.href, location.origin);
    if (url.origin === 'https://login.zenhapro.com' && url.pathname === '/' && !url.search && !url.hash) {
      window.dataLayer.push({event:'marketing_app_click'});
    } else if (url.origin === location.origin && url.pathname === '/dietitian-software/' && !url.search && !url.hash) {
      window.dataLayer.push({event:'marketing_software_click'});
    }
  });
  var b = document.createElement('button');
  b.type = 'button'; b.textContent = 'إعدادات التحليلات';
  b.addEventListener('click', function () {
    var yes = window.confirm('هل توافق على تشغيل تحليلات استخدام الموقع التسويقي؟ يمكنك إلغاء الموافقة من هذا الزر.');
    try { localStorage.setItem('zenha_marketing_analytics',yes?'yes':'no'); } catch (_) { return; }
    if (yes) start(); else location.reload();
  });
  var footer = document.querySelector('footer');
  if (footer) footer.appendChild(b);
})();
