(function() {
  'use strict';

  var COOKIE_NAME = 'zs_consent';
  var COOKIE_DAYS = 365;

  var CATEGORIES = {
    necessary: true,
    analytics: false,
    marketing: false
  };

  function getConsent() {
    try {
      var match = document.cookie.match(new RegExp('(?:^|; )' + COOKIE_NAME + '=([^;]*)'));
      if (match) return JSON.parse(decodeURIComponent(match[1]));
    } catch (e) {}
    return null;
  }

  function setConsent(prefs) {
    var val = encodeURIComponent(JSON.stringify(prefs));
    var d = new Date();
    d.setTime(d.getTime() + COOKIE_DAYS * 86400000);
    document.cookie = COOKIE_NAME + '=' + val + ';expires=' + d.toUTCString() + ';path=/;SameSite=Lax';
  }

  function updateGoogleConsent(prefs) {
    if (typeof gtag !== 'function') return;
    gtag('consent', 'update', {
      analytics_storage: prefs.analytics ? 'granted' : 'denied',
      ad_storage: prefs.marketing ? 'granted' : 'denied',
      ad_user_data: prefs.marketing ? 'granted' : 'denied',
      ad_personalization: prefs.marketing ? 'granted' : 'denied'
    });
  }

  function pushConsentEvent(prefs) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'consent_update',
      consent_analytics: prefs.analytics ? 'granted' : 'denied',
      consent_marketing: prefs.marketing ? 'granted' : 'denied'
    });
  }

  function applyConsent(prefs) {
    setConsent(prefs);
    updateGoogleConsent(prefs);
    pushConsentEvent(prefs);
    hideBanner();
  }

  function acceptAll() {
    applyConsent({ necessary: true, analytics: true, marketing: true });
  }

  function rejectAll() {
    applyConsent({ necessary: true, analytics: false, marketing: false });
  }

  function saveCustom() {
    var analyticsEl = document.getElementById('zs-consent-analytics');
    var marketingEl = document.getElementById('zs-consent-marketing');
    applyConsent({
      necessary: true,
      analytics: analyticsEl ? analyticsEl.checked : false,
      marketing: marketingEl ? marketingEl.checked : false
    });
  }

  function showBanner() {
    var el = document.getElementById('zs-cookie-banner');
    if (el) el.style.display = 'block';
  }

  function hideBanner() {
    var el = document.getElementById('zs-cookie-banner');
    if (el) el.style.display = 'none';
    var panel = document.getElementById('zs-cookie-details');
    if (panel) panel.style.display = 'none';
  }

  function toggleDetails() {
    var panel = document.getElementById('zs-cookie-details');
    if (!panel) return;
    var isHidden = panel.style.display === 'none' || !panel.style.display;
    panel.style.display = isHidden ? 'block' : 'none';
  }

  function reopenSettings() {
    var existing = getConsent();
    if (existing) {
      var analyticsEl = document.getElementById('zs-consent-analytics');
      var marketingEl = document.getElementById('zs-consent-marketing');
      if (analyticsEl) analyticsEl.checked = existing.analytics;
      if (marketingEl) marketingEl.checked = existing.marketing;
    }
    var panel = document.getElementById('zs-cookie-details');
    if (panel) panel.style.display = 'block';
    showBanner();
  }

  function injectBanner() {
    var html = ''
      + '<div id="zs-cookie-banner" style="display:none;position:fixed;bottom:0;left:0;right:0;z-index:9999;'
      + 'background:var(--bg,#fff);border-top:1px solid var(--border,#E6DDD5);box-shadow:0 -4px 24px rgba(0,0,0,0.1);'
      + 'padding:20px max(16px,env(safe-area-inset-left,0px)) calc(20px + env(safe-area-inset-bottom,0px));'
      + 'font-family:var(--font-body,sans-serif);font-size:14px;color:var(--ink,#2D2226);line-height:1.5">'
      + '<div style="max-width:920px;margin:0 auto">'
      + '<p style="margin:0 0 14px;font-size:14px;color:var(--ink-mid,#5A4D50)">'
      + 'Vi bruger cookies til at analysere trafik og forbedre din oplevelse. '
      + 'Du kan acceptere alle, afvise alle eller tilpasse dine indstillinger.'
      + '</p>'
      + '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:4px">'
      + '<button id="zs-accept-all" style="' + btnStyle('var(--gold,#C9A96C)', 'var(--cta-fg,#2D2226)') + '">Accepter alle</button>'
      + '<button id="zs-reject-all" style="' + btnStyle('transparent', 'var(--ink,#2D2226)') + 'border:1.5px solid var(--border,#E6DDD5)">Afvis alle</button>'
      + '<button id="zs-customize" style="' + btnStyle('transparent', 'var(--gold-text,#886C28)') + 'border:1.5px solid var(--border,#E6DDD5)">Tilpas indstillinger</button>'
      + '</div>'

      + '<div id="zs-cookie-details" style="display:none;margin-top:16px;padding-top:16px;border-top:1px solid var(--border,#E6DDD5)">'
      + '<div style="margin-bottom:12px">'
      + '<label style="display:flex;align-items:center;gap:8px;cursor:default">'
      + '<input type="checkbox" checked disabled style="accent-color:var(--gold,#C9A96C)">'
      + '<strong>Nødvendige</strong>'
      + '<span style="color:var(--mute,#897D7F);font-size:13px">— altid aktive. Gemmer dit cookievalg.</span>'
      + '</label>'
      + '</div>'
      + '<div style="margin-bottom:12px">'
      + '<label style="display:flex;align-items:center;gap:8px;cursor:pointer">'
      + '<input type="checkbox" id="zs-consent-analytics" style="accent-color:var(--gold,#C9A96C)">'
      + '<strong>Statistik</strong>'
      + '<span style="color:var(--mute,#897D7F);font-size:13px">— Google Analytics. Hjælper os med at forstå, hvordan siden bruges.</span>'
      + '</label>'
      + '</div>'
      + '<div style="margin-bottom:14px">'
      + '<label style="display:flex;align-items:center;gap:8px;cursor:pointer">'
      + '<input type="checkbox" id="zs-consent-marketing" style="accent-color:var(--gold,#C9A96C)">'
      + '<strong>Marketing</strong>'
      + '<span style="color:var(--mute,#897D7F);font-size:13px">— bruges til målrettet annoncering, hvis vi tilføjer det i fremtiden.</span>'
      + '</label>'
      + '</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:8px">'
      + '<button id="zs-save-custom" style="' + btnStyle('var(--gold,#C9A96C)', 'var(--cta-fg,#2D2226)') + '">Gem indstillinger</button>'
      + '</div>'
      + '<p style="margin:12px 0 0;font-size:12px;color:var(--mute,#897D7F)">'
      + 'Læs mere i vores <a href="/privacy" style="color:var(--gold-text,#886C28)">privatlivspolitik</a>.'
      + '</p>'
      + '</div>'

      + '</div>'
      + '</div>';

    var settingsLink = '<div id="zs-cookie-settings-link" style="position:fixed;bottom:calc(8px + env(safe-area-inset-bottom,0px));'
      + 'left:calc(8px + env(safe-area-inset-left,0px));z-index:9998;display:none">'
      + '<button id="zs-reopen" aria-label="Cookie-indstillinger" style="'
      + 'background:var(--bg-alt,#faf7f3);border:1px solid var(--border,#E6DDD5);border-radius:50%;'
      + 'width:40px;height:40px;cursor:pointer;font-size:18px;line-height:1;display:flex;align-items:center;'
      + 'justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.1);transition:transform 0.15s"'
      + ' title="Cookie-indstillinger">&#9881;</button>'
      + '</div>';

    var wrapper = document.createElement('div');
    wrapper.innerHTML = html + settingsLink;
    while (wrapper.firstChild) {
      document.body.appendChild(wrapper.firstChild);
    }

    document.getElementById('zs-accept-all').addEventListener('click', acceptAll);
    document.getElementById('zs-reject-all').addEventListener('click', rejectAll);
    document.getElementById('zs-customize').addEventListener('click', toggleDetails);
    document.getElementById('zs-save-custom').addEventListener('click', saveCustom);
    document.getElementById('zs-reopen').addEventListener('click', reopenSettings);
  }

  function btnStyle(bg, color) {
    return 'font-family:inherit;font-size:14px;font-weight:600;padding:10px 20px;border:none;'
      + 'border-radius:6px;cursor:pointer;background:' + bg + ';color:' + color + ';transition:opacity 0.15s;';
  }

  function showSettingsIcon() {
    var el = document.getElementById('zs-cookie-settings-link');
    if (el) el.style.display = 'block';
  }

  function init() {
    injectBanner();

    var existing = getConsent();
    if (existing) {
      updateGoogleConsent(existing);
      showSettingsIcon();
    } else {
      showBanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
