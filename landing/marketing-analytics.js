/* Marketing pages only. Leave off until the GTM container and GA4 settings are approved. */
(function () {
  'use strict';
  const approved = false;
  const pages = ['/', '/about/', '/dietitian-software/'];
  const key = 'zenha_marketing_v2';
  const hosts = ['https://www.zenhapro.com', 'https://zenhapro.com'];
  const sections = new Set(['#top','#pro','#client','#features','#studio','#ai','#nc','#safe',
    '#app','#arabic','#clinic','#compare','#file','#local','#plan','#pricing','#privacy','#zenha']);
  const clean = () => hosts.includes(location.origin) && pages.includes(location.pathname)
    && !location.search && (!location.hash || sections.has(location.hash))
    && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1';
  const footer = document.querySelector('footer');
  if (!footer || !hosts.includes(location.origin) || !pages.includes(location.pathname)) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.style.cssText = 'font:inherit;padding:10px 16px;border-radius:12px;cursor:pointer;background:white;color:#16324a;margin:12px';
  footer.appendChild(button);
  function consent() {
    try { return localStorage.getItem(key) === 'yes'; } catch (_) { return false; }
  }
  let stopped = false;
  function stop() {
    if (stopped) return;
    stopped = true;
    window['ga-disable-G-WQRNY3KQ5S'] = true;
    if (window.__zenhaMarketingAnalytics) location.reload();
  }
  function start() {
    if (stopped || !approved || !clean() || !consent() || location.hash || window.__zenhaMarketingAnalytics) return;
    window.__zenhaMarketingAnalytics = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({'gtm.start': Date.now(), event:'gtm.js'});
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WR7J34V4';
    document.head.appendChild(script);
  }
  function sync() {
    button.textContent = consent() ? 'سحب الموافقة على التحليلات' : 'إعدادات التحليلات';
    if (consent() && approved && clean()) start();
    else if (window.__zenhaMarketingAnalytics) stop();
  }
  button.addEventListener('click', function () {
    if (!consent() && (!approved || !clean() || location.hash)) {
      alert('التحليلات الاختيارية متوقفة في هذه الصفحة.');
      return;
    }
    const allow = !consent() && confirm('هل تسمح بقياس نقرات أزرار الموقع عبر Google Analytics وGoogle Tag Manager باستخدام ملفات تعريف الارتباط؟ يمكنك سحب الموافقة من أسفل الصفحة.');
    try { localStorage.setItem(key, allow ? 'yes' : 'no'); }
    catch (_) { stop(); return; }
    sync();
  });
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('hashchange', sync);
  document.addEventListener('click', function (e) {
    if (stopped || !approved || !window.__zenhaMarketingAnalytics || !clean() || !consent()) return;
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link || link.closest('form')) return;
    const intent = link.dataset.intent;
    const href = link.getAttribute('href');
    let event;
    if (href === 'https://login.zenhapro.com/') {
      if (intent === 'trial') event = 'marketing_trial_click';
      else if (intent === 'registration') event = 'marketing_registration_click';
      else event = 'marketing_app_click';
    } else if (href === '/dietitian-software/') event = 'marketing_software_click';
    else if (href === '#pricing' || href === '/dietitian-software/#pricing') event = 'marketing_pricing_click';
    else if (href === 'https://www.instagram.com/zenha.pro/') {
      event = intent === 'subscription' ? 'marketing_subscription_click' : 'marketing_contact_click';
    }
    if (event) window.dataLayer.push({event});
  });
  sync();
})();
