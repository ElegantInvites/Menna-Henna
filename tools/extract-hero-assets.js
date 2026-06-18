/**
 * Extract floral frame & Moroccan decor from reference hero image.
 */
const sharp = require('sharp');
const path = require('path');

const ref = path.join(__dirname, '..', 'assets', 'hero-ref-full.png');
const assets = path.join(__dirname, '..', 'assets');

async function extract(name, left, top, width, height) {
  const out = path.join(assets, name);
  await sharp(ref)
    .extract({ left, top, width, height })
    .png({ compressionLevel: 9 })
    .toFile(out);
  const m = await sharp(out).metadata();
  console.log(name, m.width + 'x' + m.height);
}

(async () => {
  const meta = await sharp(ref).metadata();
  const W = meta.width;
  const H = meta.height;

  await extract('hero-floral-top.png', 0, 0, W, Math.round(H * 0.28));
  await extract('hero-floral-left.png', 0, Math.round(H * 0.12), Math.round(W * 0.32), Math.round(H * 0.55));
  await extract('hero-floral-corner-tr.png', Math.round(W * 0.62), Math.round(H * 0.02), Math.round(W * 0.38), Math.round(H * 0.22));
  await extract('hero-moroccan-decor.png', 0, Math.round(H * 0.68), Math.round(W * 0.48), Math.round(H * 0.32));

  await sharp(path.join(assets, 'hero-bg-texture.png'))
    .resize(1200, 1200, { fit: 'cover' })
    .webp({ quality: 82 })
    .toFile(path.join(assets, 'hero-bg-texture.webp'));

  for (const n of ['hero-floral-top', 'hero-floral-left', 'hero-floral-corner-tr', 'hero-moroccan-decor']) {
    await sharp(path.join(assets, `${n}.png`))
      .webp({ quality: 88, alphaQuality: 90 })
      .toFile(path.join(assets, `${n}.webp`));
  }
})();
