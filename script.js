/* ============================================
   GKHT Exotics — Global Scripts
   ============================================ */

/* ---- Local preview shim ----
   Links are extensionless (/fleet, /cars/az-gkht-bmw-m4) because GitHub Pages
   resolves those to the .html file. Opening the files directly with file://
   has no server to do that, so rewrite the links to real filenames.
   Completely inert on the live site. */
(function () {
  if (window.location.protocol !== 'file:') return;

  function toFile(u) {
    if (!u) return u;
    if (/^(https?:|mailto:|tel:|sms:|data:|javascript:|#)/i.test(u)) return u;
    var hash = '', i = u.indexOf('#');
    if (i > -1) { hash = u.slice(i); u = u.slice(0, i); }
    if (u === '') return u + hash;
    if (u.slice(-1) === '/') return u + 'index.html' + hash;   // "../"  -> "../index.html"
    if (/\.[a-z0-9]+$/i.test(u)) return u + hash;              // already has an extension
    return u + '.html' + hash;                                 // "../fleet" -> "../fleet.html"
  }

  function patch() {
    document.querySelectorAll('a[href]').forEach(function (a) {
      a.setAttribute('href', toFile(a.getAttribute('href')));
    });
    document.querySelectorAll('[data-href]').forEach(function (el) {
      el.setAttribute('data-href', toFile(el.getAttribute('data-href')));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', patch);
  } else {
    patch();
  }
})();

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Nav: scroll class ---- */
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- Nav: active link ----
     Normalise both sides to a bare page name so it works for extensionless
     URLs (/fleet), the served .html file, and local file:// previews. */
  const pageName = p => {
    const last = p.split('/').filter(Boolean).pop() || 'index';
    return last.replace(/\.html$/, '').toLowerCase();
  };
  const current = pageName(window.location.pathname);
  document.querySelectorAll('.nav__link').forEach(link => {
    const target = pageName(link.getAttribute('href') || '');
    if (target === current) link.classList.add('active');
  });

  /* ---- Mobile menu ---- */
  const hamburger = document.querySelector('.nav__hamburger');
  const mobileMenu = document.querySelector('.nav__mobile');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    mobileMenu.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---- Fade-in on scroll ---- */
  const fadeEls = document.querySelectorAll('.fade-in');
  if (fadeEls.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    fadeEls.forEach(el => observer.observe(el));
  }

  /* ---- Hero parallax (home only) ---- */
  const heroBg = document.querySelector('.hero__bg');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const offset = window.scrollY;
      heroBg.style.transform = `translateY(${offset * 0.4}px)`;
    }, { passive: true });
  }

  /* ---- Ticker animation (home only) ---- */
  const ticker = document.querySelector('.ticker__track');
  if (ticker) {
    // Clone the content for seamless loop
    ticker.innerHTML += ticker.innerHTML;
  }

  /* ---- Whole fleet card is clickable ----
     Lives here rather than inline on fleet.html so it also applies to the
     city landing pages, which reuse the same card markup. The VIEW anchor
     stays the crawlable link; this just widens the hit area to the image
     and body. Clicks that land on a real <a> are left alone. */
  document.querySelectorAll('.fleet-card[data-href]').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', e => {
      if (e.target.closest('a')) return;          // let real links behave normally
      const href = card.dataset.href;
      if (!href) return;
      if (e.metaKey || e.ctrlKey || e.button === 1) {
        window.open(href, '_blank', 'noopener');  // cmd/ctrl-click opens a new tab
      } else {
        window.location.href = href;
      }
    });
    card.addEventListener('auxclick', e => {      // middle-click
      if (e.button === 1 && !e.target.closest('a') && card.dataset.href) {
        e.preventDefault();
        window.open(card.dataset.href, '_blank', 'noopener');
      }
    });
  });

});

/* Keep the footer copyright year current.
   The real year stays hard-coded in the HTML so crawlers and no-JS visitors
   see it; this only steps it forward once the calendar rolls over. */
(function () {
  var y = String(new Date().getFullYear());
  document.querySelectorAll('.js-year').forEach(function (el) {
    if (el.textContent.trim() !== y) el.textContent = y;
  });
})();

/* ---- Google Ads conversion measurement (added 5 Dec 2026) ----
   Lets Google Ads count how many ad clicks turn into a tap on the phone
   number, a tap on the text link, or a sent booking form. Nothing else.
   - Measurement only: Google's ad-personalisation signals are switched off.
   - No form answers or contact details are passed to Google.
   - Does not load at all when the browser sends Global Privacy Control or
     Do Not Track (see privacy.html, section 8). Keep the two in step.
   Account 922-274-3133. Conversion actions: "Phone or text tap on website"
   and "Booking form sent". */
(function () {
  if (window.location.protocol === 'file:') return;
  if (navigator.globalPrivacyControl === true ||
      navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

  var AW_ID = 'AW-10834088798';
  var TAP = AW_ID + '/pI8tCL_lhsYdEN6mjK4o';
  var FORM = AW_ID + '/Q87eCOr-hsYdEN6mjK4o';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('set', 'allow_ad_personalization_signals', false);
  gtag('config', AW_ID);

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + AW_ID;
  document.head.appendChild(s);

  /* Phone and text links. The "Reserve" text link opens the contact page on
     desktop instead of a text, so text links only count on phones. */
  var isPhone = /Mobi|Android/i.test(navigator.userAgent);
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"], a[href^="sms:"]') : null;
    if (!a) return;
    if (a.getAttribute('href').indexOf('sms:') === 0 && !isPhone) return;
    gtag('event', 'conversion', { send_to: TAP, value: 1.0, currency: 'USD' });
  }, true);

  /* Booking form (Tally embed on the contact page). Tally tells the page
     when a form is sent; only that fact is counted, never the answers. */
  var formCounted = false;
  window.addEventListener('message', function (e) {
    if (formCounted || !/(^|\.)tally\.so$/.test((e.origin || '').replace(/^https?:\/\//, ''))) return;
    var d = e.data;
    var name = typeof d === 'string' ? d : (d && d.event) || '';
    if (String(name).indexOf('Tally.FormSubmitted') === -1) return;
    formCounted = true;
    gtag('event', 'conversion', { send_to: FORM, value: 1.0, currency: 'USD' });
  });
})();
