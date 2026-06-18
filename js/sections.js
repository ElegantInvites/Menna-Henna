/**
 * Menna-Henna — Sections 2–8 (scroll, countdown, finale)
 */
(function () {
  'use strict';

  const EVENT_DATE = new Date('2026-08-15T20:00:00+03:00');
  const E = { soft: 'power2.out', lux: 'power3.inOut', cine: 'power4.inOut' };

  let countdownTimer;
  let petalsRaf;
  let scrollObserver;
  let sectionsReady = false;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  function init() {
    if (document.body.classList.contains('scroll-locked')) {
      window.addEventListener('scroll-unlocked', onScrollUnlocked, { once: true });
    } else {
      onScrollUnlocked();
    }
  }

  function onScrollUnlocked() {
    if (sectionsReady) return;
    sectionsReady = true;
    initScrollReveals();
    initCountdown();
    initDetailHoverAnim();
    initFinalePetals();
  }

  /* ─── Scroll reveal ─── */
  function initScrollReveals() {
    if (typeof gsap === 'undefined') {
      $$('.reveal-up').forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const targets = $$('.reveal-up, .detail-card-item, .timeline-item');

    scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        scrollObserver.unobserve(el);

        gsap.to(el, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          ease: E.soft
        });
        el.classList.add('is-visible');
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    targets.forEach((el, i) => {
      gsap.set(el, { opacity: 0, y: 36, scale: 0.98 });
      el.style.transition = 'none';
      scrollObserver.observe(el);

      if (el.closest('.timeline')) {
        el.style.transitionDelay = `${i * 0.05}s`;
      }
    });

    /* Parallax on sections */
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const sy = window.scrollY;
        $$('.page-section:not(.hero-section)').forEach((sec) => {
          const rect = sec.getBoundingClientRect();
          const center = rect.top + rect.height * 0.5;
          const viewCenter = window.innerHeight * 0.5;
          const offset = (center - viewCenter) * 0.04;
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            const inner = sec.querySelector('.sec-inner');
            if (inner && typeof gsap !== 'undefined') {
              gsap.set(inner, { y: offset });
            }
          }
        });
        ticking = false;
      });
    }, { passive: true });
  }

  /* ─── Countdown ─── */
  function initCountdown() {
    const days = $('#cd-days');
    const hours = $('#cd-hours');
    const mins = $('#cd-mins');
    const secs = $('#cd-secs');
    if (!days) return;

    function pad(n) { return String(Math.max(0, n)).padStart(2, '0'); }

    function tick() {
      const now = Date.now();
      const diff = EVENT_DATE.getTime() - now;

      if (diff <= 0) {
        days.textContent = '00';
        hours.textContent = '00';
        mins.textContent = '00';
        secs.textContent = '00';
        return;
      }

      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      const changed = days.textContent !== pad(d);
      days.textContent = pad(d);
      hours.textContent = pad(h);
      mins.textContent = pad(m);
      secs.textContent = pad(s);

      if (changed && typeof gsap !== 'undefined') {
        gsap.fromTo('#countdown-grid .countdown-box', {
          scale: 1
        }, {
          scale: 1.04,
          duration: 0.25,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
          stagger: 0.04
        });
      }
    }

    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  /* ─── Detail card icon pulse ─── */
  function initDetailHoverAnim() {
    if (typeof gsap === 'undefined') return;

    $$('.detail-card-item').forEach((item) => {
      const icon = item.querySelector('.detail-card-icon');
      if (!icon) return;

      item.addEventListener('mouseenter', () => {
        gsap.to(icon, { scale: 1.12, rotation: 5, duration: 0.35, ease: E.soft });
      });
      item.addEventListener('mouseleave', () => {
        gsap.to(icon, { scale: 1, rotation: 0, duration: 0.35, ease: E.soft });
      });
    });
  }

  /* ─── Finale petals + text ─── */
  function initFinalePetals() {
    const canvas = $('#petals-canvas');
    const finale = $('#finale');
    const line1 = $('#finale-line-1');
    const line2 = $('#finale-line-2');
    if (!canvas || !finale) return;

    let started = false;
    const ctx = canvas.getContext('2d');
    let petals = [];
    let w, h;

    function resize() {
      const rect = finale.getBoundingClientRect();
      w = canvas.width = Math.floor(rect.width);
      h = canvas.height = Math.floor(rect.height);
    }

    function makePetal() {
      return {
        x: Math.random() * w,
        y: -20 - Math.random() * h,
        r: Math.random() * 6 + 4,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        vy: Math.random() * 0.8 + 0.4,
        vx: (Math.random() - 0.5) * 0.5,
        hue: Math.random() > 0.5 ? '#6B1520' : '#C9A227',
        a: Math.random() * 0.5 + 0.3
      };
    }

    function drawPetals() {
      ctx.clearRect(0, 0, w, h);
      petals.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.3;
        p.rot += p.spin;
        if (p.y > h + 20) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      petalsRaf = requestAnimationFrame(drawPetals);
    }

    function startFinaleAnim() {
      if (started) return;
      started = true;
      resize();
      while (petals.length < 28) petals.push(makePetal());
      drawPetals();

      if (typeof gsap !== 'undefined') {
        gsap.to(line1, { opacity: 1, y: 0, duration: 1.2, ease: E.cine });
        gsap.fromTo(line1, { y: 24 }, { y: 0, duration: 1.2, ease: E.cine });
        gsap.to(line2, { opacity: 1, y: 0, duration: 1.4, ease: E.cine, delay: 0.5 });
        gsap.fromTo(line2, { y: 30, scale: 0.92 }, { y: 0, scale: 1, duration: 1.4, ease: E.cine, delay: 0.5 });
      } else {
        if (line1) line1.style.opacity = '1';
        if (line2) line2.style.opacity = '1';
      }
    }

    if (typeof gsap !== 'undefined' && line1 && line2) {
      gsap.set([line1, line2], { opacity: 0, y: 24 });
    }

    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        startFinaleAnim();
        obs.disconnect();
      }
    }, { threshold: 0.35 });

    obs.observe(finale);
    window.addEventListener('resize', resize);
  }

  window.MennaSections = { init };

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('app-ready')) init();
    else window.addEventListener('app-ready', init, { once: true });
  });
})();
