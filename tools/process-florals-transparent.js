/**
 * Remove ivory/white backgrounds from floral & decor crops.
 * Outputs trimmed transparent PNGs + WebP.
 */
const sharp = require('sharp');
const path = require('path');

const assets = path.join(__dirname, '..', 'assets');

const FILES = [
  { in: 'hero-floral-top.png', out: 'hero-floral-top-t.png' },
  { in: 'hero-floral-left.png', out: 'hero-floral-left-t.png' },
  { in: 'hero-floral-corner-tr.png', out: 'hero-floral-corner-t.png' },
  { in: 'hero-moroccan-decor.png', out: 'hero-moroccan-decor-t.png' }
];

function isBg(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const sat = max - min;

  if (lum > 244) return true;
  if (sat < 26 && lum > 192) return true;
  if (sat < 36 && lum > 168 && lum < 228) return true;
  if (r > 230 && g > 224 && b > 212 && sat < 32) return true;
  if (Math.abs(r - 248) < 18 && Math.abs(g - 244) < 18 && Math.abs(b - 239) < 18) return true;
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

async function processOne({ in: inputName, out: outputName }) {
  const src = path.join(assets, inputName);
  const outPng = path.join(assets, outputName);
  const outWebp = outPng.replace(/\.png$/, '.webp');

  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  floodBg(data, width, height, channels);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (isBg(r, g, b)) {
        data[i + 3] = 0;
        continue;
      }
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
        if (max - min < 24 && max > 168 && max < 242) {
          data[i + 3] = Math.min(data[i + 3], Math.floor((242 - max) * 6));
        }
        if (isBg(r, g, b) && data[i + 3] > 0) {
          data[i + 3] = Math.min(data[i + 3], 12);
        }
    }
  }

  const trimmed = await sharp(data, { raw: { width, height, channels } })
    .trim({ threshold: 8 })
    .png({ compressionLevel: 9 })
    .toBuffer();

  await sharp(trimmed).toFile(outPng);
  await sharp(trimmed).webp({ quality: 88, alphaQuality: 92 }).toFile(outWebp);

  const meta = await sharp(outPng).metadata();
  console.log(`${outputName}  ${meta.width}x${meta.height}`);
}

(async () => {
  for (const file of FILES) await processOne(file);
})();
