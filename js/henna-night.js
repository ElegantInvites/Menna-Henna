/**
 * ليلة الحناء — premium showcase animations
 */
(function () {
  'use strict';

  const EASE = 'power1.inOut';
  const DANCE_DUR = 4;

  let danceTl;
  let particleRaf;
  let petalRaf;
  let hennaNightReady = false;
  let lampsStarted = false;
  let contentRevealed = false;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  function init() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const glow = $('#henna-night-glow');
      if (glow) glow.style.opacity = '0.6';
      showContentInstant();
      return;
    }

    if (document.body.classList.contains('scroll-locked')) {
      window.addEventListener('scroll-unlocked', boot, { once: true });
    } else {
      boot();
    }

    const section = $('#henna-night');
    if (!section || typeof IntersectionObserver === 'undefined') {
      startWhenVisible();
      return;
    }

    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        startWhenVisible();
        obs.disconnect();
      }
    }, { threshold: 0.15 });

    obs.observe(section);
  }

  function boot() {
    initParticles();
    initPetals();
  }

  function startWhenVisible() {
    if (hennaNightReady) return;
    hennaNightReady = true;
    startBellyDance();
    startLampSwing();
    startGlowPulse();
    startSmoke();
    startCardSmoke();
    startCardFloat();
    startTitleShimmer();
    revealContent();
  }

  function showContentInstant() {
    const divider = $('#henna-night-divider');
    if (divider) divider.style.opacity = '1';
    $$('.henna-card-line').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    $$('.henna-card-feature').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  function revealContent() {
    if (contentRevealed || typeof gsap === 'undefined') return;
    contentRevealed = true;

    const divider = $('#henna-night-divider');
    const lines = $$('.henna-card-line');
    const features = $$('.henna-card-feature');
    const title = $('#henna-card-title');

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

    if (divider) {
      tl.fromTo(divider, { opacity: 0, scaleY: 0.6 }, { opacity: 1, scaleY: 1, duration: 0.9 }, 0.2);
    }

    if (title) {
      tl.fromTo(title, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.85 }, 0.35);
    }

    lines.forEach((line, i) => {
      tl.fromTo(line, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.75 }, 0.55 + i * 0.22);
    });

    features.forEach((feat, i) => {
      tl.fromTo(feat, { opacity: 0, x: 18 }, { opacity: 1, x: 0, duration: 0.65 }, 1.1 + i * 0.15);
    });
  }

  function startBellyDance() {
    if (typeof gsap === 'undefined') return;

    const rig = $('#henna-dancer-rig');
    const skirt = $('.henna-dancer-skirt');
    const figure = $('#henna-dancer');
    const spotlight = $('#henna-dancer-spotlight');

    if (!rig) return;

    gsap.set(rig, { transformOrigin: '50% 88%' });
    if (figure) gsap.set(figure, { transformOrigin: '50% 55%' });
    if (skirt) gsap.set(skirt, { transformOrigin: '50% 52%' });

    if (danceTl) danceTl.kill();

    danceTl = gsap.timeline({ repeat: -1, defaults: { ease: EASE, duration: DANCE_DUR / 2 } });

    danceTl
      .to(rig, { x: 10, rotation: 1.8, y: -5 }, 0)
      .to(rig, { x: -10, rotation: -1.8, y: 0 }, DANCE_DUR / 2)
      .to(figure, { rotation: 2.2, skewX: 1.2 }, 0)
      .to(figure, { rotation: -2.2, skewX: -1.2 }, DANCE_DUR / 2)
      .to(figure, { y: -2, scale: 1.008 }, 0)
      .to(figure, { y: 0, scale: 1 }, DANCE_DUR / 2)
      .to(skirt, { rotation: 5, skewX: 3.5, x: 3 }, 0)
      .to(skirt, { rotation: -5, skewX: -3.5, x: -3 }, DANCE_DUR / 2);

    if (spotlight) {
      gsap.to(spotlight, {
        opacity: 0.75,
        scale: 1.05,
        duration: 3.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1
      });
    }
  }

  function startCardFloat() {
    const card = $('#henna-content-card');
    if (!card || typeof gsap === 'undefined') return;

    gsap.to(card, {
      y: -6,
      duration: 3.5,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1
    });
  }

  function startTitleShimmer() {
    const shimmer = $('#henna-card-shimmer');
    const titleText = $('.henna-card-title-text');
    if (typeof gsap === 'undefined') return;

    if (shimmer) {
      gsap.to(shimmer, {
        right: '140%',
        duration: 3.8,
        ease: 'power2.inOut',
        repeat: -1,
        repeatDelay: 2.5
      });
    }

    if (titleText) {
      gsap.to(titleText, {
        textShadow: '0 0 18px rgba(201, 162, 39, 0.45)',
        duration: 2.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1
      });
    }
  }

  function startLampSwing() {
    if (typeof gsap === 'undefined' || lampsStarted) return;
    lampsStarted = true;

    const lamps = [
      { el: $('#henna-lamp-l .henna-lamp-swing'), rot: 3, delay: 0 },
      { el: $('#henna-lamp-c .henna-lamp-swing'), rot: -2.5, delay: 0.3 },
      { el: $('#henna-lamp-r .henna-lamp-swing'), rot: 3.5, delay: 0.6 }
    ];

    lamps.forEach(({ el, rot, delay }) => {
      if (!el) return;
      gsap.to(el, {
        rotation: rot,
        duration: 3.8 + delay,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay,
        transformOrigin: 'top center'
      });
    });
  }

  function startGlowPulse() {
    const glow = $('#henna-night-glow');
    if (!glow || typeof gsap === 'undefined') return;

    gsap.to(glow, {
      opacity: 0.55,
      scale: 1.06,
      duration: 3,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1
    });
  }

  function startSmoke() {
    if (typeof gsap === 'undefined') return;

    $$('.henna-smoke-puff').forEach((puff, i) => {
      gsap.fromTo(puff,
        { opacity: 0, y: 0, scale: 0.5 },
        {
          opacity: 0.5,
          y: -70 - i * 8,
          x: (i % 2 ? 1 : -1) * 12,
          scale: 2.2,
          duration: 4.5 + i * 0.5,
          ease: 'power1.out',
          repeat: -1,
          delay: i * 0.7
        }
      );
    });
  }

  function startCardSmoke() {
    if (typeof gsap === 'undefined') return;

    $$('.henna-card-smoke-puff').forEach((puff, i) => {
      gsap.fromTo(puff,
        { opacity: 0, y: 0 },
        {
          opacity: 0.45,
          y: -35 - i * 6,
          x: (i % 2 ? 1 : -1) * 6,
          duration: 3.5 + i * 0.4,
          ease: 'power1.out',
          repeat: -1,
          delay: i * 0.5
        }
      );
    });
  }

  function initParticles() {
    const canvas = $('#henna-night-particles');
    const stage = $('#henna-night-stage');
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d');
    let pts = [];
    let w, h;
    let running = false;

    function count() { return window.innerWidth >= 768 ? 50 : 30; }

    function resize() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      while (pts.length < count()) pts.push(makeGold());
      pts.length = count();
    }

    function makeGold() {
      return {
        x: Math.random() * w,
        y: h + Math.random() * 40,
        r: Math.random() * 1.8 + 0.4,
        vy: -(Math.random() * 0.35 + 0.15),
        vx: (Math.random() - 0.5) * 0.12,
        a: Math.random() * 0.45 + 0.15,
        p: Math.random() * Math.PI * 2
      };
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      pts.forEach((pt) => {
        pt.p += 0.014;
        pt.x += pt.vx + Math.sin(pt.p) * 0.08;
        pt.y += pt.vy;
        const a = pt.a * (0.4 + 0.6 * Math.sin(pt.p));
        if (pt.y < -10) {
          pt.y = h + 10;
          pt.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 212, 138, ${a})`;
        ctx.fill();
      });
      particleRaf = requestAnimationFrame(draw);
    }

    const obs = new IntersectionObserver((entries) => {
      running = entries[0].isIntersecting;
      if (running) {
        resize();
        draw();
      } else if (particleRaf) {
        cancelAnimationFrame(particleRaf);
      }
    }, { threshold: 0.1 });

    obs.observe(stage);
    window.addEventListener('resize', resize);
  }

  function initPetals() {
    const canvas = $('#henna-night-petals');
    const stage = $('#henna-night-stage');
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d');
    let petals = [];
    let w, h;
    let running = false;

    const colors = [
      'rgba(201, 162, 39, 0.35)',
      'rgba(107, 21, 32, 0.2)',
      'rgba(232, 180, 160, 0.3)',
      'rgba(232, 212, 138, 0.4)'
    ];

    function count() { return window.innerWidth >= 768 ? 18 : 10; }

    function resize() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      while (petals.length < count()) petals.push(makePetal());
      petals.length = count();
    }

    function makePetal() {
      return {
        x: Math.random() * w,
        y: -Math.random() * h,
        w: Math.random() * 6 + 4,
        h: Math.random() * 4 + 3,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.03,
        vy: Math.random() * 0.4 + 0.2,
        vx: (Math.random() - 0.5) * 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
        sway: Math.random() * Math.PI * 2
      };
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w, p.h, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      petals.forEach((p) => {
        p.sway += 0.02;
        p.rot += p.vr;
        p.x += p.vx + Math.sin(p.sway) * 0.3;
        p.y += p.vy;
        if (p.y > h + 20) {
          p.y = -15;
          p.x = Math.random() * w;
        }
        drawPetal(p);
      });
      petalRaf = requestAnimationFrame(draw);
    }

    const obs = new IntersectionObserver((entries) => {
      running = entries[0].isIntersecting;
      if (running) {
        resize();
        draw();
      } else if (petalRaf) {
        cancelAnimationFrame(petalRaf);
      }
    }, { threshold: 0.1 });

    obs.observe(stage);
    window.addEventListener('resize', resize);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('app-ready')) init();
    else window.addEventListener('app-ready', init, { once: true });
  });
})();
