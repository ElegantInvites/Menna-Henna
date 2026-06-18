/**
 * Luxury preloader — hides page until fonts, images & window load complete.
 */
(function () {
  'use strict';

  const MIN_SHOW_MS = 700;
  const TIMEOUT_MS = 12000;
  const ASSET_VER = '3';

  const HERO_IMAGES = [
    { webp: `assets/bride-transparent.webp?v=${ASSET_VER}`, png: 'assets/bride-transparent.png?v=3', w: 681, h: 1024 },
    { webp: `assets/hero-decor-right.webp?v=${ASSET_VER}`, png: 'assets/hero-decor-right.png?v=1', w: 978, h: 734 },
    { webp: `assets/hero-calligraphy.webp?v=${ASSET_VER}`, png: 'assets/hero-calligraphy.png?v=1', w: 673, h: 302 },
    { webp: `assets/hero-garland.webp?v=${ASSET_VER}`, png: 'assets/hero-garland.png?v=1', w: 736, h: 453 },
    { webp: `assets/belly-dancer.webp?v=${ASSET_VER}`, png: 'assets/belly-dancer.png?v=4', w: 261, h: 460 }
  ];

  const FONT_FAMILIES = [
    '700 1em "Aref Ruqaa"',
    '500 1em "Reem Kufi"',
    '600 1em "Scheherazade New"',
    '400 1em Cairo'
  ];

  let startedAt = Date.now();
  let finished = false;

  function supportsWebP() {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = img.onerror = () => resolve(img.height === 2);
      img.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
    });
  }

  function preloadImage(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      const done = () => resolve(url);
      img.onload = () => {
        if (img.decode) {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
      };
      img.onerror = done;
      img.src = url;
    });
  }

  function waitWindowLoad() {
    if (document.readyState === 'complete') return Promise.resolve();
    return new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
  }

  function waitFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(
      FONT_FAMILIES.map((spec) => document.fonts.load(spec).catch(() => {}))
    ).then(() => document.fonts.ready);
  }

  function collectDomImages() {
    const urls = new Set();
    document.querySelectorAll('img[src]').forEach((img) => {
      if (img.src) urls.add(img.currentSrc || img.src);
    });
    document.querySelectorAll('picture source[srcset]').forEach((src) => {
      urls.add(src.srcset.split(' ')[0]);
    });
    return [...urls];
  }

  function setProgress(pct) {
    const bar = document.getElementById('app-loader-progress');
    if (bar) bar.style.width = `${Math.min(100, Math.round(pct))}%`;
  }

  function reveal() {
    if (finished) return;
    finished = true;

    const loader = document.getElementById('app-loader');
    const elapsed = Date.now() - startedAt;
    const delay = Math.max(0, MIN_SHOW_MS - elapsed);

    setTimeout(() => {
      setProgress(100);
      document.body.classList.remove('app-loading');
      document.body.classList.add('app-ready');

      if (loader) loader.classList.add('is-done');

      window.setTimeout(() => {
        loader?.remove();
        document.getElementById('critical-load')?.remove();
      }, 750);

      window.dispatchEvent(new CustomEvent('app-ready'));
    }, delay);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }

  async function run() {
    startedAt = Date.now();
    setProgress(8);

    const failSafe = window.setTimeout(() => {
      if (!finished) reveal();
    }, TIMEOUT_MS);

    const webpOk = await supportsWebP();
    setProgress(15);

    const heroUrls = HERO_IMAGES.map((item) => (webpOk ? item.webp : item.png));
    const uniqueHero = [...new Set(heroUrls)];

    let loaded = 0;
    const bump = () => {
      loaded += 1;
      const heroPct = (loaded / uniqueHero.length) * 55;
      setProgress(15 + heroPct);
    };

    await Promise.all(uniqueHero.map((url) => preloadImage(url).then(bump)));
    setProgress(72);

    await waitFonts();
    setProgress(85);

    if (document.readyState === 'loading') {
      await new Promise((r) => document.addEventListener('DOMContentLoaded', r, { once: true }));
    }

    const domUrls = collectDomImages().filter((u) => !uniqueHero.some((h) => u.includes(h.split('?')[0])));
    if (domUrls.length) {
      await Promise.all(domUrls.map((url) => preloadImage(url)));
    }
    setProgress(92);

    await waitWindowLoad();
    setProgress(98);
    window.clearTimeout(failSafe);
    reveal();
  }
})();
