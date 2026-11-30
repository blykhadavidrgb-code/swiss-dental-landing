(function () {
  'use strict';

  // шлях до кореня сайту (працює і з /, і з /en/)
  var BASE = document.currentScript.src.replace(/js\/main\.js.*$/, '');
  var LANG = document.documentElement.lang === 'en' ? 'en' : 'de';
  var T = {
    de: { slide: 'Bild ', close: 'Schliessen', play: 'Video abspielen' },
    en: { slide: 'Image ', close: 'Close', play: 'Play video' }
  }[LANG];

  /* ---------- Mobile menu ---------- */
  var menu = document.querySelector('[data-mobile-menu]');
  var burger = document.querySelector('[data-burger]');
  var burgerClose = document.querySelector('[data-burger-close]');

  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  }
  burger.addEventListener('click', function () { setMenu(true); });
  burgerClose.addEventListener('click', function () { setMenu(false); });
  menu.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });

  /* ---------- Language dropdown ---------- */
  document.querySelectorAll('[data-lang]').forEach(function (lang) {
    var toggle = lang.querySelector('.lang__toggle');
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !lang.classList.contains('is-open');
      lang.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', function () {
    document.querySelectorAll('[data-lang].is-open').forEach(function (l) {
      l.classList.remove('is-open');
      l.querySelector('.lang__toggle').setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Program accordion ---------- */
  document.querySelectorAll('[data-accordion] .acc-item').forEach(function (item) {
    var head = item.querySelector('.acc-item__head');
    head.addEventListener('click', function () {
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Speaker sliders ---------- */
  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    var slides = slider.querySelectorAll('.slider__slide');
    var dotsWrap = slider.querySelector('.slider__dots');
    var prev = slider.querySelector('.slider__btn--prev');
    var next = slider.querySelector('.slider__btn:not(.slider__btn--prev)');
    var index = 0;
    var dots = [];

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider__dot';
      dot.setAttribute('aria-label', T.slide + (i + 1));
      dot.addEventListener('click', function () { go(i); });
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === index); });
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === index); });
      prev.disabled = slides.length < 2 || index === 0;
    }
    prev.addEventListener('click', function () { go(index - 1); });
    next.addEventListener('click', function () { go(index + 1); });

    // свайп на мобільних
    var startX = null;
    slider.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
    go(0);
  });

  /* ---------- Cookies ---------- */
  var cookies = document.querySelector('[data-cookies]');
  var COOKIE_KEY = 'sdds-cookie-consent';
  var consent = null;
  try { consent = localStorage.getItem(COOKIE_KEY); } catch (e) {}
  if (!consent) cookies.hidden = false;

  function hideCookies(value) {
    if (value) { try { localStorage.setItem(COOKIE_KEY, value); } catch (e) {} }
    cookies.classList.add('is-hiding');
    setTimeout(function () { cookies.hidden = true; }, 300);
  }
  cookies.querySelectorAll('[data-cookies-accept]').forEach(function (btn) {
    btn.addEventListener('click', function () { hideCookies(btn.getAttribute('data-cookies-accept')); });
  });
  cookies.querySelector('[data-cookies-close]').addEventListener('click', function () { hideCookies(null); });

  /* ---------- Video modal ---------- */
  // Відео з анотації макета (Google Drive)
  var VIDEO_SRC = 'https://drive.google.com/file/d/1eLwMW0c0WJwvSuQXUHULLJzmZqwjlt2m/preview';
  var modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML =
    '<div class="modal__box">' +
      '<div class="modal__screen">' +
        '<button class="modal__close" type="button" aria-label="' + T.close + '"></button>' +
        '<button class="play modal__play" type="button" aria-label="' + T.play + '">' +
          '<span class="play__inner"><img src="' + BASE + 'assets/icons/play.svg" alt="" width="28" height="28"></span>' +
        '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);
  var screen = modal.querySelector('.modal__screen');

  function startVideo() {
    if (screen.querySelector('iframe, video')) return;
    var isFile = /\.(mp4|webm)(\?|$)/i.test(VIDEO_SRC);
    var el = document.createElement(isFile ? 'video' : 'iframe');
    el.src = VIDEO_SRC;
    if (isFile) { el.controls = true; el.autoplay = true; }
    else { el.allow = 'autoplay; fullscreen'; el.allowFullscreen = true; }
    screen.insertBefore(el, screen.firstChild);
    modal.classList.add('is-playing');
  }
  function openVideo() {
    modal.classList.add('is-open');
    document.body.classList.add('menu-open');
  }
  function closeVideo() {
    modal.classList.remove('is-open', 'is-playing');
    document.body.classList.remove('menu-open');
    var media = screen.querySelector('video, iframe');
    if (media) media.remove();
  }
  document.querySelectorAll('[data-video-open]').forEach(function (b) { b.addEventListener('click', openVideo); });
  modal.querySelector('.modal__play').addEventListener('click', startVideo);
  modal.addEventListener('click', function (e) {
    if (e.target === modal || e.target.classList.contains('modal__close')) closeVideo();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (modal.classList.contains('is-open')) closeVideo();
    if (menu.classList.contains('is-open')) setMenu(false);
  });

  /* ---------- Popups: Mehr lesen / Read more, Zahlung ---------- */
  var openPopupEl = null;
  function openPopup(id) {
    var el = document.getElementById(id);
    if (!el) return;
    if (openPopupEl) closePopup();
    el.hidden = false;
    requestAnimationFrame(function () { el.classList.add('is-open'); });
    el.scrollTop = 0;
    document.body.classList.add('menu-open');
    openPopupEl = el;
    syncBars(el);
    var c = el.querySelector('.popup__close'); if (c) c.focus({ preventScroll: true });
  }
  function closePopup() {
    var el = openPopupEl; if (!el) return;
    el.classList.remove('is-open');
    openPopupEl = null;
    document.body.classList.remove('menu-open');
    setTimeout(function () { if (!el.classList.contains('is-open')) el.hidden = true; }, 250);
  }
  document.querySelectorAll('[data-popup-open]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openPopup(a.getAttribute('href').slice(1)); });
  });
  document.querySelectorAll('.popup').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.hasAttribute('data-popup-close')) closePopup();
    });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openPopupEl) closePopup(); });

  // власний скролбар як у макеті (сірий трек 6px + повзунок)
  function syncBars(root) {
    root.querySelectorAll('[data-popup-scroll]').forEach(function (box) {
      var text = box.querySelector('.popup__text'), bar = box.querySelector('.popup__bar'), thumb = bar && bar.querySelector('span');
      if (!thumb) return;
      var track = bar.clientHeight - 4;
      var ratio = text.clientHeight / text.scrollHeight;
      thumb.style.display = ratio >= 1 ? 'none' : '';
      var h = Math.max(40, Math.round(track * ratio));
      thumb.style.height = h + 'px';
      var max = text.scrollHeight - text.clientHeight;
      thumb.style.top = 2 + (max > 0 ? (text.scrollTop / max) * (track - h) : 0) + 'px';
    });
  }
  document.querySelectorAll('[data-popup-scroll]').forEach(function (box) {
    var text = box.querySelector('.popup__text'), bar = box.querySelector('.popup__bar'), thumb = bar.querySelector('span');
    text.addEventListener('scroll', function () { syncBars(box.parentNode); });
    var startY = null, startTop = 0;
    thumb.addEventListener('pointerdown', function (e) { startY = e.clientY; startTop = text.scrollTop; thumb.setPointerCapture(e.pointerId); });
    thumb.addEventListener('pointermove', function (e) {
      if (startY === null) return;
      var track = bar.clientHeight - 4 - thumb.offsetHeight;
      text.scrollTop = startTop + (e.clientY - startY) * (text.scrollHeight - text.clientHeight) / Math.max(track, 1);
    });
    thumb.addEventListener('pointerup', function () { startY = null; });
    bar.addEventListener('click', function (e) {
      if (e.target !== bar) return;
      var r = bar.getBoundingClientRect();
      text.scrollTop = (e.clientY - r.top) / r.height * (text.scrollHeight - text.clientHeight);
    });
  });
  window.addEventListener('resize', function () { if (openPopupEl) syncBars(openPopupEl); });
  // заздалегідь декодуємо фото попапів, щоб вони відкривались без затримки
  window.addEventListener('load', function () {
    setTimeout(function () {
      document.querySelectorAll('.popup img').forEach(function (img) { if (img.decode) img.decode().catch(function () {}); });
    }, 800);
  });

  /* ---------- Registration form ---------- */
  var form = document.querySelector('[data-form]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var valid = true;
    form.querySelectorAll('[required]').forEach(function (input) {
      var wrap = input.closest('.field, .checkbox');
      var ok = input.type === 'checkbox' ? input.checked : input.checkValidity() && input.value.trim() !== '';
      wrap.classList.toggle('is-invalid', !ok);
      if (!ok) valid = false;
    });
    if (!valid) {
      var first = form.querySelector('.is-invalid input, .is-invalid textarea');
      if (first) first.focus();
      return;
    }
    // TODO: підключити відправку даних (fetch на бекенд / CRM).
    // Після успішної реєстрації показуємо попап з даними для оплати (як у макеті).
    form.reset();
    openPopup('popup-payment');
  });
  form.addEventListener('input', function (e) {
    var wrap = e.target.closest('.is-invalid');
    if (wrap) wrap.classList.remove('is-invalid');
  });
})();
