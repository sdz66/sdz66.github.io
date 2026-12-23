/* ==========================================================================
   单栋芝 · 个人主页 — front-end interactions
   Theme toggle · dock lens / scroll spy · term popovers · reveal on scroll
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement;

  /* ---------- Theme toggle ---------- */
  var toggle = document.getElementById('themeToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (next === 'dark') root.setAttribute('data-theme', 'dark');
      else root.removeAttribute('data-theme');
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
    });
  }

  /* ---------- Dock: sliding lens + scroll spy ---------- */
  var dock = document.querySelector('.dock');
  var lens = document.querySelector('.dock-lens');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.dock a[data-nav]'));
  var sections = navLinks
    .map(function (a) {
      return document.getElementById(a.getAttribute('data-nav'));
    })
    .filter(Boolean);
  var activeId = '';

  function moveLens(link) {
    if (!lens || !link || !dock) return;
    lens.style.width = link.offsetWidth + 'px';
    lens.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    lens.classList.add('ready');
  }

  function setActive(id) {
    if (!id || id === activeId) return;
    activeId = id;
    var activeLink = null;
    navLinks.forEach(function (a) {
      var on = a.getAttribute('data-nav') === id;
      a.classList.toggle('active', on);
      if (on) activeLink = a;
    });
    if (activeLink) moveLens(activeLink);
  }

  var ticking = false;
  function updateActive() {
    ticking = false;
    if (!sections.length) return;
    var probe = window.scrollY + Math.min(190, window.innerHeight * 0.32);
    var current = sections[0].id;
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].getBoundingClientRect().top + window.scrollY;
      if (top <= probe) current = sections[i].id;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6) {
      current = sections[sections.length - 1].id;
    }
    setActive(current);
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActive);
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', function () {
    var activeLink = document.querySelector('.dock a.active');
    if (activeLink) {
      lens.classList.remove('ready');
      moveLens(activeLink);
    }
    updateActive();
  });

  /* ---------- Inline term popovers ---------- */
  var terms = Array.prototype.slice.call(document.querySelectorAll('.term'));

  function closeTerms(except) {
    terms.forEach(function (t) {
      if (t !== except) t.classList.remove('active');
    });
  }

  function openTerm(term) {
    var tip = term.querySelector('.tip');
    if (!tip) return;
    closeTerms(term);
    term.classList.add('active');
    tip.style.setProperty('--shift', '0px');
    var r = tip.getBoundingClientRect();
    var pad = 12;
    var shift = 0;
    if (r.left < pad) shift = pad - r.left;
    else if (r.right > window.innerWidth - pad) shift = -(r.right - (window.innerWidth - pad));
    if (shift !== 0) tip.style.setProperty('--shift', shift + 'px');
  }

  terms.forEach(function (term) {
    term.addEventListener('mouseenter', function () {
      openTerm(term);
    });
    term.addEventListener('mouseleave', function () {
      term.classList.remove('active');
    });
    term.addEventListener('focus', function () {
      openTerm(term);
    });
    term.addEventListener('blur', function () {
      term.classList.remove('active');
    });
    term.addEventListener('click', function (e) {
      e.stopPropagation();
      openTerm(term);
    });
    term.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openTerm(term);
      } else if (e.key === 'Escape') {
        term.classList.remove('active');
      }
    });
  });

  document.addEventListener('click', function () {
    closeTerms();
  });

  /* ---------- Mobile photo shrinks as the page scrolls ---------- */
  var heroPhoto = document.querySelector('.hero-photo');
  if (heroPhoto) {
    var photoMq = window.matchMedia('(max-width: 960px)');
    var photoTick = false;
    var updatePhoto = function () {
      photoTick = false;
      if (!photoMq.matches) {
        heroPhoto.style.removeProperty('--photo-scale');
        return;
      }
      var progress = Math.min(1, Math.max(0, window.scrollY / 300));
      heroPhoto.style.setProperty('--photo-scale', (1 - progress * 0.45).toFixed(3));
    };
    window.addEventListener(
      'scroll',
      function () {
        if (!photoTick) {
          photoTick = true;
          window.requestAnimationFrame(updatePhoto);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', updatePhoto);
    if (photoMq.addEventListener) photoMq.addEventListener('change', updatePhoto);
    else if (photoMq.addListener) photoMq.addListener(updatePhoto);
    updatePhoto();
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) {
      el.classList.add('in');
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    );
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 4, 3) * 45 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- Init ---------- */
  updateActive();
  window.addEventListener('load', function () {
    var activeLink = document.querySelector('.dock a.active');
    if (activeLink) moveLens(activeLink);
    updateActive();
  });
});
