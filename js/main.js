// Anderson's Taxidermy — shared site behavior
// Mobile nav, sticky header, gallery lightbox, contact form

document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('main-nav');
  var icon = document.getElementById('nav-icon-bars');
  var header = document.querySelector('.site-header');

  var HAMBURGER = 'M4 7h16M4 12h16M4 17h16';
  var CLOSE = 'M6 6l12 12M18 6L6 18';

  function setHeaderHeight() {
    if (header) document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setHeaderHeight();
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (icon) icon.setAttribute('d', isOpen ? CLOSE : HAMBURGER);
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        if (icon) icon.setAttribute('d', HAMBURGER);
      });
    });
  }

  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Keep the copyright year current
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // ---------- Gallery lightbox ----------
  var galleryImgs = Array.prototype.slice.call(document.querySelectorAll('.gallery-grid figure img'));
  if (galleryImgs.length) {
    var lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML =
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="lb-close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button type="button" class="lb-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<button type="button" class="lb-next" aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('figcaption');
    var current = 0;
    var lastFocus = null;

    var show = function (i) {
      current = (i + galleryImgs.length) % galleryImgs.length;
      var src = galleryImgs[current];
      var cap = src.closest('figure').querySelector('figcaption');
      lbImg.src = src.currentSrc || src.src;
      lbImg.alt = src.alt;
      lbCap.textContent = cap ? cap.textContent : '';
    };
    var open = function (i) {
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add('open');
      document.body.classList.add('lb-open');
      lb.querySelector('.lb-close').focus();
    };
    var close = function () {
      lb.classList.remove('open');
      document.body.classList.remove('lb-open');
      if (lastFocus) lastFocus.focus();
    };

    galleryImgs.forEach(function (img, i) {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.addEventListener('click', function () { open(i); });
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
      });
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  // ---------- Contact form ----------
  // Until a real Formspree form ID is set in contact.html, the form opens the
  // visitor's email app with the message pre-filled, so inquiries never get lost.
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      if (data.get('_gotcha')) return;

      var showStatus = function (type, msg) {
        if (!status) return;
        status.className = 'form-status ' + type;
        status.textContent = msg;
      };

      if (form.action.indexOf('YOUR_FORM_ID') !== -1) {
        var body =
          'Name: ' + (data.get('name') || '') + '\n' +
          'Email: ' + (data.get('email') || '') + '\n' +
          'Phone: ' + (data.get('phone') || '') + '\n\n' +
          (data.get('message') || '');
        window.location.href = 'mailto:andersons_taxidermy@outlook.com' +
          '?subject=' + encodeURIComponent('Mount inquiry from ' + (data.get('name') || 'website')) +
          '&body=' + encodeURIComponent(body);
        showStatus('success', 'Your email app should open with your message ready to send. If it doesn\u2019t, call 517-294-3572 or email andersons_taxidermy@outlook.com.');
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error('Request failed');
          form.reset();
          showStatus('success', 'Thanks! Your message was sent. We\u2019ll get back to you soon.');
        })
        .catch(function () {
          showStatus('error', 'Sorry, something went wrong. Please call 517-294-3572 or email andersons_taxidermy@outlook.com.');
        })
        .then(function () { if (btn) btn.disabled = false; });
    });
  }
});
