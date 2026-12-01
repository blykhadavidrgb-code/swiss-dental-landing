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

  /* ---------- Зафіксована шапка + активний пункт меню ---------- */
  var header = document.querySelector('.header');
  var root = document.documentElement;
  function syncHeader() {
    if (!header) return;
    root.style.setProperty('--header-h', header.offsetHeight + 'px');
    header.classList.toggle('is-scrolled', window.scrollY > 4);
  }
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__item[href^="#"], .mobile-menu__links a[href^="#"]'));
  var spyIds = [];
  navLinks.forEach(function (a) { var id = a.getAttribute('href').slice(1); if (id !== 'about' && spyIds.indexOf(id) < 0 && document.getElementById(id)) spyIds.push(id); }); // «Über die Veranstaltung» (hero) за замовчуванням не підсвічується
  var navForced = null, spyTick = false;
  function spy() {
    spyTick = false;
    syncHeader();
    if (!spyIds.length) return;
    var line = (header ? header.offsetHeight : 0) + window.innerHeight * 0.25, current = null;
    spyIds.forEach(function (id) {
      var r = document.getElementById(id).getBoundingClientRect();
      if (r.top <= line && r.bottom > line) current = id;
    });
    if (navForced) current = navForced;
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  // після кліку пункт підсвічується одразу, навіть поки сторінка ще плавно прокручується
  navLinks.forEach(function (a) {
    a.addEventListener('click', function () { var id = a.getAttribute('href').slice(1); navForced = spyIds.indexOf(id) >= 0 ? id : null; spy(); });
  });
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function () { if (navForced) { navForced = null; } }, { passive: true });
  });
  window.addEventListener('scroll', function () { if (!spyTick) { spyTick = true; requestAnimationFrame(spy); } }, { passive: true });
  window.addEventListener('resize', spy);
  window.addEventListener('load', spy);
  spy();

  /* ---------- Мобайл: закріплена кнопка «Jetzt anmelden» ---------- */
  // показується внизу екрана, коли кнопки в hero (з плеєром) не видно повністю;
  // коли доскролили до hero-кнопки — ховається, далі при скролі з'являється знову
  var floatCta = document.querySelector('[data-float-cta]');
  var heroCta = document.querySelector('.hero__cta');
  if (floatCta && heroCta && 'IntersectionObserver' in window) {
    var floatLink = floatCta.querySelector('a');
    var setFloat = function (show) {
      floatCta.classList.toggle('is-visible', show);
      floatCta.setAttribute('aria-hidden', String(!show));
      floatLink.tabIndex = show ? 0 : -1;
    };
    var heroVisible = false, formVisible = false, footVisible = false;
    var updateFloat = function () { setFloat(!heroVisible && !formVisible && !footVisible); };
    // унизу футера кнопка не перекриває юридичні посилання й «Cookie-Einstellungen»
    var footBottom = document.querySelector('.footer__bottom');
    if (footBottom) new IntersectionObserver(function (entries) {
      footVisible = entries[0].isIntersecting; updateFloat();
    }).observe(footBottom);
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].intersectionRatio >= 0.98; updateFloat();
    }, { threshold: [0, 0.5, 0.98, 1] }).observe(heroCta);
    // біля форми реєстрації кнопка не потрібна і не перекриває поля
    var regForm = document.querySelector('[data-form]');
    if (regForm) new IntersectionObserver(function (entries) {
      formVisible = entries[0].isIntersecting; updateFloat();
    }, { rootMargin: '0px 0px -25% 0px' }).observe(regForm);
  }

  /* ---------- Мобайл: кнопки «Jetzt anmelden» ведуть одразу до форми ---------- */
  var mobileMq = window.matchMedia('(max-width: 767px)');
  function scrollToForm(smooth) {
    var formEl = document.querySelector('[data-form]');
    if (!formEl) return false;
    var top = formEl.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0) - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#register"]');
    if (!a || !mobileMq.matches) return;
    if (scrollToForm(true)) {
      e.preventDefault();
      if (history.replaceState) history.replaceState(null, '', '#register');
    }
  });
  // перехід з інших сторінок (…/#register) на мобайлі — теж одразу до форми
  if (location.hash === '#register' && mobileMq.matches) {
    window.addEventListener('load', function () { setTimeout(function () { scrollToForm(false); }, 50); });
  }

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

  /* ---------- Program accordion: відкритий лише один пункт ---------- */
  document.querySelectorAll('[data-accordion]').forEach(function (acc) {
    var items = acc.querySelectorAll('.acc-item');
    items.forEach(function (item) {
      var head = item.querySelector('.acc-item__head');
      head.addEventListener('click', function () {
        var open = !item.classList.contains('is-open');
        items.forEach(function (other) {
          other.classList.remove('is-open');
          other.querySelector('.acc-item__head').setAttribute('aria-expanded', 'false');
        });
        if (open) { item.classList.add('is-open'); head.setAttribute('aria-expanded', 'true'); }
      });
    });
  });

  /* ---------- Phone: вибір країни ---------- */
  var COUNTRIES = [['ch','+41'],['de','+49'],['at','+43'],['li','+423'],['it','+39'],['fr','+33'],['ua','+380'],['pl','+48'],['cz','+420'],['sk','+421'],['hu','+36'],['nl','+31'],['be','+32'],['lu','+352'],['gb','+44'],['ie','+353'],['es','+34'],['pt','+351'],['dk','+45'],['se','+46'],['no','+47'],['fi','+358'],['hr','+385'],['si','+386'],['rs','+381'],['ro','+40'],['bg','+359'],['gr','+30'],['tr','+90'],['us','+1'],['ca','+1'],['il','+972'],['ae','+971']];
  var SPRITE = ['de','at','li','it','fr','ua','pl','cz','sk','hu','nl','be','lu','gb','ie','es','pt','dk','se','no','fi','hr','si','rs','ro','bg','gr','tr','us','ca','il','ae'];
  var regionName = (function () {
    try { var dn = new Intl.DisplayNames([LANG], { type: 'region' }); return function (c) { return dn.of(c.toUpperCase()); }; }
    catch (e) { return function (c) { return c.toUpperCase(); }; }
  })();
  function setFlag(el, code) {
    el.setAttribute('data-flag', code);
    var i = SPRITE.indexOf(code);
    el.style.backgroundPosition = i < 0 ? '' : (-16 * i) + 'px 0';
  }
  var TOP = ['ch', 'de', 'at', 'li'];
  var sorted = COUNTRIES.map(function (c) { return { code: c[0], dial: c[1], name: regionName(c[0]) }; });
  sorted = sorted.filter(function (c) { return TOP.indexOf(c.code) > -1; })
    .sort(function (a, b) { return TOP.indexOf(a.code) - TOP.indexOf(b.code); })
    .concat(sorted.filter(function (c) { return TOP.indexOf(c.code) < 0; }).sort(function (a, b) { return a.name.localeCompare(b.name, LANG); }));

  document.querySelectorAll('[data-phone]').forEach(function (picker) {
    var btn = picker.querySelector('.phone-code');
    var flag = btn.querySelector('.phone-flag');
    var dial = btn.querySelector('.phone-code__dial');
    var list = picker.querySelector('.phone-list');
    var search = picker.querySelector('.phone-list__search');
    var box = picker.querySelector('.phone-list__items');
    var hidden = picker.closest('.field').querySelector('[name="phone_country"]');
    var current = 'ch';
    setFlag(flag, current);

    function render(q) {
      q = (q || '').trim().toLowerCase();
      box.innerHTML = '';
      var items = sorted.filter(function (c) { return !q || c.name.toLowerCase().indexOf(q) > -1 || c.dial.indexOf(q.replace(/^\+?/, '+')) === 0; });
      if (!items.length) { box.innerHTML = '<span class="phone-list__empty">—</span>'; return; }
      items.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'phone-list__item' + (c.code === current ? ' is-selected' : '');
        b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(c.code === current));
        b.innerHTML = '<span class="phone-flag"></span><span class="phone-list__name"></span><span class="phone-list__dial"></span>';
        setFlag(b.firstChild, c.code);
        b.children[1].textContent = c.name; b.children[2].textContent = c.dial;
        b.addEventListener('click', function () { choose(c); });
        box.appendChild(b);
      });
    }
    function open() {
      render(''); list.hidden = false; btn.setAttribute('aria-expanded', 'true'); search.value = '';
      if (window.matchMedia('(hover: hover)').matches) search.focus({ preventScroll: true });
      var sel = box.querySelector('.is-selected'); if (sel) box.scrollTop = Math.max(0, sel.offsetTop - box.offsetTop - 40); // відносно списку, без висоти поля пошуку
    }
    function close() { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    function choose(c) {
      current = c.code; setFlag(flag, c.code); dial.textContent = c.dial; hidden.value = c.dial;
      close(); var tel = picker.closest('.field').querySelector('input[type="tel"]'); if (tel) tel.focus();
    }
    btn.addEventListener('click', function (e) { e.preventDefault(); list.hidden ? open() : close(); });
    search.addEventListener('input', function () { render(search.value); });
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); var f = box.querySelector('.phone-list__item'); if (f) f.click(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); var g = box.querySelector('.phone-list__item'); if (g) g.focus(); }
    });
    box.addEventListener('keydown', function (e) {
      var a = document.activeElement;
      if (e.key === 'ArrowDown' && a.nextElementSibling) { e.preventDefault(); a.nextElementSibling.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (a.previousElementSibling || search).focus(); }
    });
    // клік по мітці поля не повинен відкривати список
    picker.closest('label').addEventListener('click', function (e) { if (picker.contains(e.target)) e.preventDefault(); });
    document.addEventListener('click', function (e) { if (!picker.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !list.hidden) { close(); btn.focus(); } });
  });

  /* ---------- Speaker sliders ---------- */
  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    var track = slider.querySelector('.slider__track');
    var slides = slider.querySelectorAll('.slider__slide');
    var dotsWrap = slider.querySelector('.slider__dots');
    var prev = slider.querySelector('.slider__btn--prev');
    var next = slider.querySelector('.slider__btn:not(.slider__btn--prev)');
    var count = slides.length, index = 0, dots = [];
    if (count < 2) { slider.classList.add('slider--single'); return; }

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider__dot';
      dot.setAttribute('aria-label', T.slide + (i + 1));
      dot.addEventListener('click', function () { go(i); });
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    // нескінченна прокрутка: клон останнього слайда на початку, клон першого — в кінці
    var headClone = slides[count - 1].cloneNode(true), tailClone = slides[0].cloneNode(true);
    [headClone, tailClone].forEach(function (c) {
      c.classList.remove('is-active'); c.classList.add('is-clone');
      c.setAttribute('aria-hidden', 'true'); c.removeAttribute('loading'); c.alt = '';
    });
    track.insertBefore(headClone, slides[0]);
    track.appendChild(tailClone);
    var pos = 1;
    function place(p, animate, extra) {
      pos = p;
      if (!animate) track.style.transition = 'none';
      track.style.transform = 'translateX(calc(' + (-100 * p) + '% + ' + (extra || 0) + 'px))';
      if (!animate) { void track.offsetWidth; track.style.transition = ''; }
      else { clearTimeout(fixT); fixT = setTimeout(normalize, 560); } // запасний варіант, якщо transitionend не прийде
    }
    var fixT;
    function normalize() {
      if (pos <= 0) place(count, false);
      else if (pos >= count + 1) place(1, false);
    }
    track.addEventListener('transitionend', function (e) { if (e.target === track) normalize(); });
    function mark() {
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === index); s.setAttribute('aria-hidden', String(k !== index)); });
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === index); d.setAttribute('aria-current', k === index ? 'true' : 'false'); });
    }
    function go(i, animate) {
      normalize(); // якщо ще стоїмо на клоні — непомітно перескочити на справжній слайд
      i = Math.max(-1, Math.min(count, i));
      index = (i + count) % count;
      place(i + 1, animate !== false);
      mark();
    }
    function step(d) { go((pos - 1 + count) % count + d); }
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    slider.setAttribute('tabindex', '0');
    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });

    // свайп / перетягування (тач і миша)
    var startX = null, startY = null, dx = 0, dragging = false;
    slider.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('button')) return;
      normalize();
      startX = e.clientX; startY = e.clientY; dx = 0; dragging = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (startX === null) return;
      var mx = e.clientX - startX, my = e.clientY - startY;
      if (!dragging && Math.abs(mx) > 6 && Math.abs(mx) > Math.abs(my)) { dragging = true; slider.classList.add('is-dragging'); }
      if (!dragging) return;
      dx = mx;
      place(pos, false, dx);
    });
    function end() {
      if (startX === null) return;
      slider.classList.remove('is-dragging');
      if (dragging && Math.abs(dx) > slider.clientWidth * 0.15) step(dx < 0 ? 1 : -1); else place(pos, true);
      startX = null; dragging = false;
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    go(0, false);
  });

  /* ---------- Cookies ---------- */
  var cookies = document.querySelector('[data-cookies]');
  var COOKIE_KEY = 'sdds-cookie-consent';
  var consent = null;
  try { consent = localStorage.getItem(COOKIE_KEY); } catch (e) {}
  if (!consent) cookies.hidden = false;

  var cookieMain = cookies.querySelector('.cookies__main');
  var cookieForm = cookies.querySelector('[data-cookies-form]');
  // збережена згода: 'all' | 'necessary' | JSON {necessary, analytics, marketing}
  function readConsent() {
    var v = null;
    try { v = localStorage.getItem(COOKIE_KEY); } catch (e) {}
    if (v === 'all') return { necessary: true, analytics: true, marketing: true };
    if (v === 'necessary' || !v) return { necessary: true, analytics: false, marketing: false };
    try { return JSON.parse(v); } catch (e) { return { necessary: true, analytics: false, marketing: false }; }
  }
  function showView(settings) {
    cookieMain.hidden = settings;
    cookieForm.hidden = !settings;
    cookies.classList.toggle('is-settings', settings);
    if (settings) {
      var c = readConsent();
      ['analytics', 'marketing'].forEach(function (k) { cookieForm.elements[k].checked = !!c[k]; });
      cookieForm.querySelector('[data-cookies-back]').focus();
    }
  }
  function openCookies(settings) {
    cookies.classList.remove('is-hiding');
    cookies.hidden = false;
    showView(!!settings);
  }
  function hideCookies(value) {
    if (value) { try { localStorage.setItem(COOKIE_KEY, typeof value === 'string' ? value : JSON.stringify(value)); } catch (e) {} }
    cookies.classList.add('is-hiding');
    setTimeout(function () { cookies.hidden = true; showView(false); }, 300);
  }
  cookies.querySelectorAll('[data-cookies-accept]').forEach(function (btn) {
    btn.addEventListener('click', function () { hideCookies(btn.getAttribute('data-cookies-accept')); });
  });
  cookies.querySelector('[data-cookies-close]').addEventListener('click', function () { hideCookies(null); });
  cookies.querySelector('[data-cookies-settings]').addEventListener('click', function () { showView(true); });
  cookieForm.querySelector('[data-cookies-back]').addEventListener('click', function () { showView(false); });
  cookieForm.addEventListener('submit', function (e) {
    e.preventDefault();
    hideCookies({ necessary: true, analytics: cookieForm.elements.analytics.checked, marketing: cookieForm.elements.marketing.checked });
  });
  // посилання «Cookie-Einstellungen» у футері — відкрити налаштування будь-коли
  document.querySelectorAll('[data-cookies-open]').forEach(function (btn) {
    btn.addEventListener('click', function () { openCookies(true); });
  });

  /* ---------- Video modal ---------- */
  // Відео з сайту клієнта (swissdentaldesignstudio.ch/expert-lecture). Файл грає напряму у <video> —
  // без сторонніх плеєрів, тож перейти кудись із попапу неможливо.
  // Запасні джерела: та сама копія на Google Drive, а якщо й вона недоступна — вбудований плеєр Drive.
  var VIDEO_ID = '1eLwMW0c0WJwvSuQXUHULLJzmZqwjlt2m';
  var VIDEO_SOURCES = [
    { src: 'https://swissdentaldesignstudio.ch/sdds-nextjs-assets/videos/video-1.MP4' },
    // Google віддає файл з Cross-Origin-Resource-Policy: same-site, тому потрібен CORS-запит
    { src: 'https://drive.usercontent.google.com/download?id=' + VIDEO_ID + '&export=download', cors: true }
  ];
  var VIDEO_FALLBACK = 'https://drive.google.com/file/d/' + VIDEO_ID + '/preview';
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
    var attempt = 0;
    var v = document.createElement('video');
    v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('playsinline', '');
    v.setAttribute('controlsList', 'nodownload noremoteplayback');
    v.disablePictureInPicture = true;
    v.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    function play() {
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function (err) {
        // браузер заборонив автозапуск зі звуком — пробуємо без звуку
        if (err && err.name === 'NotAllowedError') { v.muted = true; v.play().catch(function () {}); }
      });
    }
    function load(i) {
      var srcObj = VIDEO_SOURCES[i];
      if (srcObj.cors) v.crossOrigin = 'anonymous'; else v.removeAttribute('crossorigin');
      v.src = srcObj.src;
      play();
    }
    v.addEventListener('error', function () {
      if (!v.parentNode) return;
      attempt++;
      if (attempt < VIDEO_SOURCES.length) { load(attempt); return; }
      // останній варіант: вбудований плеєр, кнопку «відкрити в Drive» перекриває прозорий шар
      v.remove();
      var f = document.createElement('iframe');
      f.src = VIDEO_FALLBACK; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
      var shield = document.createElement('span');
      shield.className = 'modal__shield';
      screen.insertBefore(shield, screen.firstChild);
      screen.insertBefore(f, screen.firstChild);
    });
    screen.insertBefore(v, screen.firstChild);
    modal.classList.add('is-playing');
    load(0);
  }
  function openVideo() {
    modal.classList.add('is-open');
    document.body.classList.add('menu-open');
    startVideo(); // відео запускається одразу при відкритті попапу
  }
  function closeVideo() {
    modal.classList.remove('is-open', 'is-playing');
    document.body.classList.remove('menu-open');
    screen.querySelectorAll('video, iframe, .modal__shield').forEach(function (m) { m.remove(); });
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
      var track = bar.clientHeight;
      var ratio = text.clientHeight / text.scrollHeight;
      thumb.style.display = ratio >= 1 ? 'none' : '';
      var h = Math.max(40, Math.round(track * ratio));
      thumb.style.height = h + 'px';
      var max = text.scrollHeight - text.clientHeight;
      // градієнти: зверху — коли текст прокручено, знизу — поки не дійшли до кінця
      box.classList.toggle('is-scrolled', text.scrollTop > 2);
      box.classList.toggle('is-end', text.scrollTop >= max - 2);
      thumb.style.top = (max > 0 ? Math.min(1, text.scrollTop / max) * (track - h) : 0) + 'px';
    });
  }
  document.querySelectorAll('[data-popup-scroll]').forEach(function (box) {
    var text = box.querySelector('.popup__text'), bar = box.querySelector('.popup__bar'), thumb = bar.querySelector('span');
    text.addEventListener('scroll', function () { syncBars(box.parentNode); });
    var startY = null, startTop = 0;
    thumb.addEventListener('pointerdown', function (e) { startY = e.clientY; startTop = text.scrollTop; thumb.setPointerCapture(e.pointerId); });
    thumb.addEventListener('pointermove', function (e) {
      if (startY === null) return;
      var track = bar.clientHeight - thumb.offsetHeight;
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

  /* ---------- Зміст юридичних сторінок: підсвічування поточного розділу ---------- */
  var toc = document.querySelector('[data-toc]');
  if (toc) {
    var tocLinks = Array.prototype.slice.call(toc.querySelectorAll('[data-toc-link]'));
    var tocTargets = Array.prototype.slice.call(document.querySelectorAll('[data-toc-target]'));
    var tocTick = false;
    var tocForced = null; // після кліку в змісті підсвічуємо саме обраний пункт (навіть унизу сторінки)
    tocLinks.forEach(function (l) {
      l.addEventListener('click', function () { tocForced = l.getAttribute('href').slice(1); requestAnimationFrame(function () { updateToc(); }); });
    });
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, function () { tocForced = null; }, { passive: true });
    });
    var updateToc = function () {
      tocTick = false;
      var current = tocTargets[0];
      tocTargets.forEach(function (t) { if (t.getBoundingClientRect().top <= window.innerHeight * 0.3) current = t; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        // дійшли до кінця сторінки — активний останній розділ, що видно
        tocTargets.forEach(function (t) { if (t.getBoundingClientRect().top < window.innerHeight) current = t; });
      }
      var id = tocForced || current.id;
      tocLinks.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + id); });
    };
    window.addEventListener('scroll', function () { if (!tocTick) { tocTick = true; requestAnimationFrame(updateToc); } }, { passive: true });
    window.addEventListener('resize', updateToc);
    updateToc();
  }

  /* ---------- Registration form ---------- */
  var form = document.querySelector('[data-form]');
  if (form) (function () { // форма є лише на головній сторінці
  var submitBtn = form.querySelector('.form__submit');
  function fieldOk(input) {
    if (input.type === 'checkbox') return input.checked;
    var v = input.value.trim();
    if (!v) return false;
    if (input.type === 'tel') return v.replace(/\D/g, '').length >= 6;
    return input.checkValidity();
  }
  // кнопка «Jetzt anmelden» активна лише тоді, коли всі обов'язкові поля заповнені коректно
  function updateSubmit() {
    var all = Array.prototype.every.call(form.querySelectorAll('[required]'), fieldOk);
    submitBtn.disabled = !all;
    submitBtn.setAttribute('aria-disabled', String(!all));
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var valid = true;
    form.querySelectorAll('[required]').forEach(function (input) {
      var ok = fieldOk(input);
      input.closest('.field, .checkbox').classList.toggle('is-invalid', !ok);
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
    updateSubmit();
    openPopup('popup-payment');
  });
  form.addEventListener('input', function (e) {
    var wrap = e.target.closest('.is-invalid');
    if (wrap && fieldOk(e.target)) wrap.classList.remove('is-invalid');
    updateSubmit();
  });
  form.addEventListener('change', updateSubmit);
  // поле, яке заповнили з помилкою (напр. неправильний email), підсвічуємо при виході з нього
  form.querySelectorAll('[required]').forEach(function (input) {
    if (input.type === 'checkbox') return;
    input.addEventListener('blur', function () {
      if (input.value.trim()) input.closest('.field').classList.toggle('is-invalid', !fieldOk(input));
    });
  });
  updateSubmit();
  window.addEventListener('pageshow', updateSubmit); // автозаповнення браузера / повернення назад
  })();
})();
