/**
 * Remove gray/white background from bride illustration.
 * Output: assets/bride-transparent.png
 */
const sharp = require('sharp');
const path = require('path');

const src = path.join(__dirname, '..', 'assets', 'bride-source-new.png');
const out = path.join(__dirname, '..', 'assets', 'bride-transparent.png');

function isBg(r, g, b, a) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;

  if (lum > 248) return true;
  if (max - min < 18 && lum > 200) return true;
  if (max - min < 28 && lum > 175 && lum < 215) return true;
  return false;
}

function isWatermark(r, g, b, a) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (a < 10) return false;
  if (max - min > 35) return false;
  if (min > 210 && max > 225) return true;
  if (min > 195 && max > 210 && r > g && g >= b) return true;
  return false;
}

function floodBg(data, w, h, ch) {
  const visited = new Uint8Array(w * h);
  const q = [];

  function seed(x, y) {
    const i = (y * w + x) * ch;
    if (isBg(data[i], data[i + 1], data[i + 2], data[i + 3])) q.push([x, y]);
  }

  for (let x = 0; x < w; x++) { seed(x, 0); seed(x, h - 1); }
  for (let y = 0; y < h; y++) { seed(0, y); seed(w - 1, y); }

  while (q.length) {
    const [x, y] = q.pop();
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const p = y * w + x;
    if (visited[p]) continue;
    const i = p * ch;
    if (!isBg(data[i], data[i + 1], data[i + 2], data[i + 3])) continue;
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
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        if (isBg(r, g, b, data[i + 3])) {
          data[i + 3] = 0;
          continue;
        }

        if (isWatermark(r, g, b, data[i + 3])) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum > 200) data[i + 3] = Math.min(data[i + 3], 40);
        }

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        if (max - min < 22 && max > 170 && max < 240) {
          const edge = Math.min(
            data[i + 3],
            Math.floor((240 - max) * 4.5)
          );
          data[i + 3] = edge;
        }
      }
    }

    return sharp(data, { raw: { width, height, channels } })
      .png({ compressionLevel: 9 })
      .toFile(out);
  })
  .then(async () => {
    const meta = await sharp(out).metadata();
    console.log('Saved:', out, meta.width + 'x' + meta.height);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
