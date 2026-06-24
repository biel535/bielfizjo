(function () {
  const COOKIE_NAME = 'user_consent_v2';
  const COOKIE_DAYS = 365;

  // --- Helpers ---
  function setCookie(name, value, days) {
    const d = new Date();
    d.setTime(d.getTime() + days * 864e5);
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${d.toUTCString()};path=/;SameSite=Lax`;
  }

  function getCookie(name) {
    const v = document.cookie.split('; ').find(r => r.startsWith(name + '='));
    return v ? decodeURIComponent(v.split('=')[1]) : null;
  }

  // --- Update Consent Mode v2 ---
  function updateConsent(analytics, ads) {
    const state = analytics ? 'granted' : 'denied';
    const adsState = ads ? 'granted' : 'denied';

    gtag('consent', 'update', {
      'analytics_storage':  state,
      'ad_storage':         adsState,
      'ad_user_data':       adsState,   // v2
      'ad_personalization': adsState,   // v2
    });

    // Zapisz wybór
    setCookie(COOKIE_NAME, JSON.stringify({ analytics, ads, ts: Date.now() }), COOKIE_DAYS);
  }

  // --- Baner ---
  function hideBanner() {
    document.getElementById('cookie-banner').classList.remove('visible');
  }

  function showBanner() {
    setTimeout(() => {
      document.getElementById('cookie-banner').classList.add('visible');
    }, 300);
  }

  // --- Modal ustawień ---
  function openModal() {
    document.getElementById('consent-modal').classList.add('open');
  }

  function closeModal() {
    document.getElementById('consent-modal').classList.remove('open');
  }

  // --- Init ---
  document.addEventListener('DOMContentLoaded', function () {
    const saved = getCookie(COOKIE_NAME);

    if (saved) {
      // Użytkownik już wybrał — przywróć stan
      const prefs = JSON.parse(saved);
      updateConsent(prefs.analytics, prefs.ads);
      return; // nie pokazuj banera
    }

    showBanner();

    // Przyciski banera
    document.getElementById('btn-accept-all').addEventListener('click', function () {
      updateConsent(true, true);
      hideBanner();
    });

    document.getElementById('btn-reject-all').addEventListener('click', function () {
      updateConsent(false, false);
      hideBanner();
    });

    document.getElementById('btn-settings').addEventListener('click', openModal);

    // Modal
    document.getElementById('btn-modal-save').addEventListener('click', function () {
      const analytics = document.getElementById('toggle-analytics').checked;
      const ads = document.getElementById('toggle-ads').checked;
      updateConsent(analytics, ads);
      closeModal();
      hideBanner();
    });

    document.getElementById('btn-modal-close').addEventListener('click', closeModal);
  });

  // Eksponuj funkcję do ponownego otwarcia preferencji (np. z footera)
  window.openConsentSettings = openModal;
})();