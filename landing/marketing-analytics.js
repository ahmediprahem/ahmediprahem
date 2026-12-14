/* Marketing pages only. Leave off until the GTM container and GA4 settings are approved. */
(function () {
  'use strict';
  const approved = false;
  const pages = ['/', '/about/', '/dietitian-software/'];
  const key = 'zenha_marketing_v2';
  const hosts = ['https://www.zenhapro.com', 'https://zenhapro.com'];
  const sections = new Set(['#top','#pro','#client','#features','#studio','#ai','#nc','#safe',
    '#app','#arabic','#clinic','#compare','#file','#local','#plan','#pricing','#privacy','#zenha']);
  // A tag can read document.referrer even when its own script uses no-referrer.
  function safeReferrer() {
    if (!document.referrer) return true;
    try {
      const ref = new URL(document.referrer);
      return !ref.search && !ref.hash && !ref.username && !ref.password
        && (hosts.includes(ref.origin) ? pages.includes(ref.pathname)
          : ref.protocol === 'https:' && ref.pathname === '/'
            && !/(^|\.)zenhapro\.com\.?$/i.test(ref.hostname));
    } catch (_) { return false; }
  }
  const clean = () => hosts.includes(location.origin) && pages.includes(location.pathname)
    && safeReferrer() && !location.search && (!location.hash || sections.has(location.hash))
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
  function stop(reload = true) {
    if (stopped) return;
    stopped = true;
    window['ga-disable-G-WQRNY3KQ5S'] = true;
    if (reload && window.__zenhaMarketingAnalytics) location.reload();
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
    catch (_) {
      // A full store may still allow removal. Never reload into stale consent.
      try {
        localStorage.removeItem(key);
        if (localStorage.getItem(key) !== null) throw Error();
      } catch (_) {
        stop(false);
        button.textContent = 'إعادة محاولة حفظ الرفض';
        alert('توقف القياس في هذه الصفحة. تعذّر حفظ الرفض لباقي الصفحات. امسح بيانات الموقع من إعدادات المتصفح.');
        return;
      }
      if (allow) alert('تعذّر حفظ الموافقة. ستظل التحليلات متوقفة.');
    }
    sync();
  });
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('hashchange', sync);
  window.addEventListener('popstate', sync);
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
