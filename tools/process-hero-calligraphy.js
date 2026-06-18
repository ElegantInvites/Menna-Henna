/**
 * Remove white background from hero calligraphy image.
 * Output: assets/hero-calligraphy.png
 */
const sharp = require('sharp');
const path = require('path');

const src = path.join(__dirname, '..', 'assets', 'hero-calligraphy-source.png');
const out = path.join(__dirname, '..', 'assets', 'hero-calligraphy.png');

function isBg(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const sat = max - min;

  if (lum > 248) return true;
  if (sat < 24 && lum > 215) return true;
  if (sat < 35 && lum > 195 && r > 180 && g > 175 && b > 165) return true;
  return false;
}

function floodBg(data, w, h, ch) {
  const visited = new Uint8Array(w * h);
  const q = [];

  function seed(x, y) {
    const i = (y * w + x) * ch;
    if (isBg(data[i], data[i + 1], data[i + 2])) q.push([x, y]);
  }

  for (let x = 0; x < w; x++) { seed(x, 0); seed(x, h - 1); }
  for (let y = 0; y < h; y++) { seed(0, y); seed(w - 1, y); }

  while (q.length) {
    const [x, y] = q.pop();
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const p = y * w + x;
    if (visited[p]) continue;
    const i = p * ch;
    if (!isBg(data[i], data[i + 1], data[i + 2])) continue;
    visited[p] = 1;
    data[i + 3] = 0;
    q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}

sharp(src)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    const { width, height, channels } = info;
    floodBg(data, width, height, channels);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * channels;
        if (isBg(data[i], data[i + 1], data[i + 2])) data[i + 3] = 0;
      }
    }

    return sharp(data, { raw: { width, height, channels } })
      .trim({ threshold: 12 })
      .png({ compressionLevel: 9 })
      .toFile(out);
  })
  .then(async () => {
    const webp = out.replace('.png', '.webp');
    await sharp(out).webp({ quality: 90, alphaQuality: 95 }).toFile(webp);
    const meta = await sharp(out).metadata();
    console.log('Saved:', out, meta.width + 'x' + meta.height);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
