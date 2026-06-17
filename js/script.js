/**
 * حنة منه — Luxury Arabic Henna Invitation
 */
(function () {
  'use strict';

  const E = {
    lux: 'power3.inOut',
    soft: 'power2.out',
    cine: 'power4.inOut',
    expo: 'expo.inOut'
  };
  const MUSIC_VOL = 0.35;

  let musicOn = false;
  let musicMuted = false;
  let curtainsOpened = false;
  let introPlayed = false;
  let brideIdleTweens = [];
  let brideParticlesBound = false;
  let curtainSwayTweens = [];
  let curtainParticleRaf;
  let curtainParticlesActive = false;
  let scrollUnlocked = false;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  const els = {
    invite: $('#invite'),
    lampL: $('#lamp-l'),
    lampR: $('#lamp-r'),
    sideLeft: $('#side-left'),
    sideRight: $('#side-right'),
    inviteCenter: $('#invite-center'),
    incenseSmoke: $('#incense-smoke'),
    brideBody: $('#bride-body'),
    brideVeil: $('.bride-veil'),
    brideGlints: $$('.bride-glint'),
    brideWrap: $('#bride-wrap'),
    brideParticles: $('#bride-particles'),
    btnMusic: $('#btn-music'),
    bgMusic: $('#bg-music'),
    canvas: $('#particles'),
    curtainLayer: $('#curtain-layer'),
    curtainLeft: $('#curtain-left'),
    curtainRight: $('#curtain-right'),
    curtainBodyL: $('#curtain-body-l'),
    curtainBodyR: $('#curtain-body-r'),
    curtainHint: $('#curtain-hint'),
    curtainParticles: $('#curtain-particles'),
    curtainLampL: $('#curtain-lamp-l'),
    curtainLampR: $('#curtain-lamp-r')
  };

  function init() {
    initParticles();
    initAudio();
    bindControls();
    startBrideIdle();
    startCurtains();
  }

  /* ─── Curtain overlay ─── */
  function startCurtains() {
    if (typeof gsap === 'undefined' || !els.curtainLayer) {
      if (els.curtainLayer) els.curtainLayer.style.display = 'none';
      startDanceIntro();
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.curtainLayer.style.display = 'none';
      startDanceIntro();
      return;
    }

    gsap.set([els.curtainLeft, els.curtainRight], { xPercent: 0 });
    gsap.set([els.curtainBodyL, els.curtainBodyR], { scaleX: 1, skewX: 0 });
    gsap.set(els.curtainParticles, { opacity: 0 });

    startCurtainLampSwing();

    els.curtainLayer.addEventListener('click', onOpenCurtains);
    els.curtainLayer.addEventListener('touchend', (e) => {
      e.preventDefault();
      onOpenCurtains();
    }, { passive: false });
  }

  function startCurtainLampSwing() {
    if (typeof gsap === 'undefined') return;
    stopCurtainLampSwing();

    curtainSwayTweens = [
      gsap.to(els.curtainLampL, {
        rotation: 4,
        duration: 4.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        transformOrigin: 'top center'
      }),
      gsap.to(els.curtainLampR, {
        rotation: -4,
        duration: 4.8,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 0.5,
        transformOrigin: 'top center'
      })
    ];
  }

  function stopCurtainLampSwing() {
    curtainSwayTweens.forEach((t) => t.kill());
    curtainSwayTweens = [];
  }

  function playCurtainOpenSound() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const duration = 1.8;
      const sampleRate = ctx.sampleRate;
      const length = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const env = Math.pow(1 - t / duration, 1.6);
        data[i] = (Math.random() * 2 - 1) * env * 0.35 * Math.sin(t * 12);
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(280, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.6);
      filter.Q.value = 0.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
      source.stop(ctx.currentTime + duration);
    } catch (_) { /* silent fallback */ }
  }

  function startCurtainParticles() {
    const canvas = els.curtainParticles;
    if (!canvas || curtainParticlesActive) return;
    curtainParticlesActive = true;

    const ctx = canvas.getContext('2d');
    let pts = [];
    let w, h;

    function count() { return window.innerWidth >= 768 ? 80 : 48; }

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      while (pts.length < count()) pts.push(make());
      pts.length = count();
    }

    function make() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.2 + 0.4,
        vx: (Math.random() - 0.5) * 0.2,
        vy: -Math.random() * 0.14 - 0.04,
        a: Math.random() * 0.5 + 0.15,
        p: Math.random() * Math.PI * 2
      };
    }

    function draw() {
      if (!curtainParticlesActive) return;
      ctx.clearRect(0, 0, w, h);
      pts.forEach((pt) => {
        pt.p += 0.016;
        pt.x += pt.vx;
        pt.y += pt.vy;
        const a = pt.a * (0.35 + 0.65 * Math.sin(pt.p));
        if (pt.y < -12) { pt.y = h + 12; pt.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 216, 120, ${a})`;
        ctx.fill();
      });
      curtainParticleRaf = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
  }

  function stopCurtainParticles() {
    curtainParticlesActive = false;
    if (curtainParticleRaf) cancelAnimationFrame(curtainParticleRaf);
  }

  function onOpenCurtains() {
    if (curtainsOpened) return;
    curtainsOpened = true;

    playCurtainOpenSound();
    startMusic();
    startCurtainParticles();
    stopCurtainLampSwing();
    els.curtainLayer.classList.add('is-open');

    const foldsL = $$('.open-curtain--left .curtain-fold');
    const foldsR = $$('.open-curtain--right .curtain-fold');

    const tl = gsap.timeline({
      onComplete: () => {
        stopCurtainParticles();
        els.curtainLayer.classList.add('is-done');
        playIntro();
      }
    });

    tl.to(els.curtainHint, { opacity: 0, duration: 0.2, ease: E.soft })
      .to(els.curtainParticles, { opacity: 1, duration: 0.6, ease: E.soft }, 0)
      .to(els.curtainLeft, { xPercent: -115, duration: 2.5, ease: E.expo }, 0.05)
      .to(els.curtainRight, { xPercent: 115, duration: 2.5, ease: E.expo }, 0.05)
      .to(els.curtainBodyL, { scaleX: 1.1, skewX: -2, duration: 1.2, ease: 'power2.out' }, 0.05)
      .to(els.curtainBodyR, { scaleX: 1.1, skewX: 2, duration: 1.2, ease: 'power2.out' }, 0.05)
      .to([els.curtainBodyL, els.curtainBodyR], { scaleX: 1, skewX: 0, duration: 1.3, ease: 'power2.inOut' }, 1.25)
      .to(foldsL, { xPercent: -3, scaleY: 1.02, stagger: 0.02, duration: 1, ease: 'power2.out' }, 0.05)
      .to(foldsR, { xPercent: 3, scaleY: 1.02, stagger: 0.02, duration: 1, ease: 'power2.out' }, 0.05)
      .to(els.curtainLayer, { opacity: 0, duration: 0.4, ease: E.soft }, 2.35);
  }

  function unlockScroll() {
    if (scrollUnlocked) return;
    scrollUnlocked = true;
    document.body.classList.remove('scroll-locked');
    window.dispatchEvent(new CustomEvent('scroll-unlocked'));
  }

  /* ─── Invitation reveal ─── */
  function playIntro() {
    if (introPlayed) return;
    introPlayed = true;

    unlockScroll();
    startLampSwing();

    if (typeof gsap === 'undefined') {
      [els.sideLeft, els.sideRight, els.inviteCenter, els.lampL, els.lampR, els.incenseSmoke].forEach((el) => {
        if (el) el.style.opacity = '1';
      });
      return;
    }

    gsap.set([els.lampL, els.lampR], { opacity: 0, y: -24 });
    gsap.set(els.sideLeft, { opacity: 0, x: -40 });
    gsap.set(els.sideRight, { opacity: 0, x: 40 });
    gsap.set(els.inviteCenter, { opacity: 0, y: 28, scale: 0.96 });
    gsap.set(els.incenseSmoke, { opacity: 0 });

    const tl = gsap.timeline({ defaults: { ease: E.lux } });

    tl.to(els.lampL, { opacity: 1, y: 0, duration: 1.4, ease: E.cine }, 0.1)
      .to(els.lampR, { opacity: 1, y: 0, duration: 1.4, ease: E.cine }, 0.25)
      .to(els.inviteCenter, { opacity: 1, y: 0, scale: 1, duration: 1.6, ease: E.cine }, 0.35)
      .to('#invite-title', { letterSpacing: '0.02em', duration: 1.2, ease: E.soft }, 0.45)
      .to(els.sideLeft, { opacity: 1, x: 0, duration: 1.5, ease: E.cine }, 0.55)
      .to(els.sideRight, { opacity: 1, x: 0, duration: 1.5, ease: E.cine }, 0.7)
      .to(els.incenseSmoke, { opacity: 1, duration: 1.2, ease: E.soft }, 1.2)
      .from('#invite-subtitle', { opacity: 0, y: 12, duration: 0.9, ease: E.soft }, 0.85)
      .from('.detail-row', { opacity: 0, y: 10, duration: 0.75, stagger: 0.15, ease: E.soft }, 1.0);
  }

  function startLampSwing() {
    if (typeof gsap === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.to(els.lampL, {
      rotation: 3,
      duration: 4.2,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      transformOrigin: 'top center'
    });

    gsap.to(els.lampR, {
      rotation: -3,
      duration: 4.8,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: 0.6,
      transformOrigin: 'top center'
    });
  }

  function startBrideIdle() {
    if (typeof gsap === 'undefined' || !els.brideBody) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    brideIdleTweens.forEach((t) => t.kill());
    brideIdleTweens = [];

    const add = (tween) => {
      brideIdleTweens.push(tween);
      return tween;
    };
    const ease = 'sine.inOut';

    gsap.set(els.brideBody, { transformOrigin: '50% 92%' });
    if (els.brideVeil) gsap.set(els.brideVeil, { transformOrigin: '55% 10%' });

    add(gsap.fromTo(els.brideBody, { rotation: -2.5 }, {
      rotation: 2.5,
      duration: 5.5,
      yoyo: true,
      repeat: -1,
      ease
    }));

    add(gsap.fromTo(els.brideBody, { scaleY: 1 }, {
      scaleY: 1.012,
      scaleX: 1.006,
      duration: 4,
      yoyo: true,
      repeat: -1,
      ease
    }));

    if (els.brideVeil) {
      add(gsap.to(els.brideVeil, {
        rotation: 2,
        x: 2,
        skewX: 1,
        duration: 4.5,
        yoyo: true,
        repeat: -1,
        ease,
        delay: 0.4
      }));
    }

    els.brideGlints.forEach((glint, i) => {
      add(gsap.to(glint, {
        opacity: 0.8,
        scale: 1.15,
        duration: 2 + i * 0.3,
        yoyo: true,
        repeat: -1,
        ease,
        delay: i * 0.5
      }));
    });

    initBrideParticles();
  }

  function initParticles() {
    const canvas = els.canvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let pts = [];
    let w, h;

    function count() { return window.innerWidth >= 768 ? 90 : 55; }

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = Math.max(document.documentElement.scrollHeight, window.innerHeight);
      while (pts.length < count()) pts.push(make());
      pts.length = count();
    }

    function make() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.8 + 0.3,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -Math.random() * 0.1 - 0.02,
        a: Math.random() * 0.35 + 0.08,
        p: Math.random() * Math.PI * 2,
        depth: Math.random()
      };
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      pts.forEach((pt) => {
        pt.p += 0.012 + pt.depth * 0.008;
        pt.x += pt.vx * (0.4 + pt.depth * 0.6);
        pt.y += pt.vy * (0.4 + pt.depth * 0.6);
        const a = pt.a * (0.25 + 0.75 * Math.sin(pt.p)) * (0.4 + pt.depth * 0.6);
        if (pt.y < -8) { pt.y = h + 8; pt.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (0.5 + pt.depth * 0.8), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 212, 138, ${a})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll-unlocked', () => {
      h = canvas.height = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    });
  }

  function initBrideParticles() {
    const canvas = els.brideParticles;
    const wrap = els.brideWrap;
    if (!canvas || !wrap || brideParticlesBound) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    brideParticlesBound = true;

    const ctx = canvas.getContext('2d');
    let pts = [];
    let w, h, cx, cy;

    function count() { return window.innerWidth >= 768 ? 24 : 14; }

    function resize() {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.floor(rect.width * 1.1));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = w * 0.5;
      cy = h * 0.45;
      while (pts.length < count()) pts.push(make());
      pts.length = count();
    }

    function make() {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 0.4 + 0.1;
      return {
        ox: Math.cos(angle) * dist,
        oy: Math.sin(angle) * dist,
        r: Math.random() * 1.4 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.006,
        tw: Math.random() * 0.4 + 0.2
      };
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      pts.forEach((pt) => {
        pt.phase += pt.speed;
        const px = cx + pt.ox * w * 0.85 + Math.sin(pt.phase) * 4;
        const py = cy + pt.oy * h * 0.7 - pt.phase * 14;
        const wrapY = ((py % h) + h) % h;
        const a = pt.tw * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(pt.phase * 2)));
        ctx.beginPath();
        ctx.arc(px, wrapY, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 212, 138, ${a})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
  }

  function initAudio() {
    if (!els.bgMusic) return;
    els.bgMusic.volume = MUSIC_VOL;
    els.bgMusic.load();
    els.btnMusic?.classList.add('muted');
  }

  function startMusic() {
    if (!els.bgMusic || musicMuted || musicOn) return;
    els.bgMusic.volume = MUSIC_VOL;
    els.bgMusic.play().then(() => {
      musicOn = true;
      els.btnMusic?.classList.remove('muted');
    }).catch(() => {});
  }

  function toggleMusic() {
    if (!els.bgMusic) return;
    if (!musicOn) {
      musicMuted = false;
      startMusic();
      return;
    }
    if (els.bgMusic.paused) {
      musicMuted = false;
      els.bgMusic.play().then(() => els.btnMusic?.classList.remove('muted'));
    } else {
      musicMuted = true;
      els.bgMusic.pause();
      els.btnMusic?.classList.add('muted');
    }
  }

  function bindControls() {
    els.btnMusic?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMusic();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
