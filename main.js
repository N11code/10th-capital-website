/* ==========================================================
   10th Capital Investments: effects
   Plain JavaScript, no libraries. Shared by every page.
   ========================================================== */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Footer year ---------- */
  document.querySelectorAll('.year').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Top bar: see-through over the home photo, white after scrolling ---------- */
  const nav = document.getElementById('nav');
  const onScrollNav = () => nav.classList.toggle('is-solid', window.scrollY > 40);
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.querySelector('.nav__menu');
  const menu = document.getElementById('mobile-menu');
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => {
      const open = menu.hidden;
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('menu-open', open);
      if (open) nav.classList.add('is-solid'); else onScrollNav();
    });
  }

  /* ---------- Big titles rise in word by word ---------- */
  document.querySelectorAll('[data-words]').forEach(el => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map((w, i) =>
      '<span class="word" aria-hidden="true"><span style="transition-delay:' + (0.1 + i * 0.1) + 's">' + w + '</span></span>'
    ).join(' ');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
  });

  /* ---------- Blocks slide up as they come into view ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  }

  /* ---------- Home: hero slideshow ----------
     Crossfades every 6 seconds with a slow zoom. Pauses when the tab is
     hidden; the pause button stops it until pressed again. */
  const slides = [...document.querySelectorAll('.slides .slide')];
  const dotsBox = document.querySelector('.slides__dots');
  const pauseBtn = document.querySelector('.slides__pause');
  const controls = document.querySelector('.slides__controls');
  if (slides.length && slides.length < 2 && controls) controls.hidden = true;
  if (slides.length > 1 && dotsBox && pauseBtn) {
    let current = 0, timer = null, stopped = reduceMotion;
    const dots = slides.map((_, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'slides__dot' + (i === 0 ? ' is-active' : '');
      d.setAttribute('aria-label', 'Show photo ' + (i + 1));
      if (i === 0) d.setAttribute('aria-current', 'true');
      d.addEventListener('click', () => { show(i); restart(); });
      dotsBox.appendChild(d);
      return d;
    });
    function show(i) {
      slides[current].classList.remove('is-active');
      dots[current].classList.remove('is-active');
      dots[current].removeAttribute('aria-current');
      current = (i + slides.length) % slides.length;
      void slides[current].offsetWidth;   // restarts the slow zoom
      slides[current].classList.add('is-active');
      dots[current].classList.add('is-active');
      dots[current].setAttribute('aria-current', 'true');
    }
    function restart() {
      clearInterval(timer);
      if (!stopped && !document.hidden) timer = setInterval(() => show(current + 1), 6000);
    }
    document.addEventListener('visibilitychange', restart);
    pauseBtn.addEventListener('click', () => {
      stopped = !stopped;
      pauseBtn.classList.toggle('is-paused', stopped);
      pauseBtn.setAttribute('aria-label', stopped ? 'Play slideshow' : 'Pause slideshow');
      restart();
    });
    if (stopped) { pauseBtn.classList.add('is-paused'); pauseBtn.setAttribute('aria-label', 'Play slideshow'); }
    restart();
  }

  /* ---------- Home: hero text drifts up slightly as you scroll ---------- */
  const heroCenter = document.querySelector('.hero__center');
  if (heroCenter && !reduceMotion) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        heroCenter.style.translate = '0 ' + (y * -0.25).toFixed(1) + 'px';
        heroCenter.style.opacity = (1 - y / (window.innerHeight * 0.8)).toFixed(3);
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Home: product names change the picture on hover ---------- */
  const items = document.querySelectorAll('.plist__item');
  const panels = document.querySelectorAll('.pmedia__panel');
  items.forEach(item => {
    const activate = () => {
      items.forEach(i => i.classList.toggle('is-active', i === item));
      panels.forEach(p => p.classList.toggle('is-active', p.dataset.panel === item.dataset.show));
    };
    item.addEventListener('mouseenter', activate);
    item.addEventListener('focus', activate);
  });

  /* ---------- Highlight the store button that matches this phone ---------- */
  const ua = navigator.userAgent || '';
  const platform = /iPhone|iPad|iPod/i.test(ua) ? 'ios' : /Android/i.test(ua) ? 'android' : null;
  if (platform) document.querySelectorAll('.store[data-store="' + platform + '"]').forEach(s => s.classList.add('is-yours'));
})();
