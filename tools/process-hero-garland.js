/**
 * Remove white/gray background from hero tassel garland image.
 * Output: assets/hero-garland.png (+ webp)
 */
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const srcCandidates = [
  path.join(__dirname, '..', 'assets', 'hero-garland-source.png'),
  path.join(
    __dirname,
    '..',
    'assets',
    'c__Users_ilink_AppData_Roaming_Cursor_User_workspaceStorage_e88bc7a48b7518a27e3b81550d7b8d8f_images_download__21_-2f085bb9-ece9-4d81-bb83-205eb9cfc092.png'
  ),
  path.join(
    'C:',
    'Users',
    'ilink',
    '.cursor',
    'projects',
    'g-Invitations-Menna-Henna',
    'assets',
    'c__Users_ilink_AppData_Roaming_Cursor_User_workspaceStorage_e88bc7a48b7518a27e3b81550d7b8d8f_images_download__21_-2f085bb9-ece9-4d81-bb83-205eb9cfc092.png'
  )
];

const src = srcCandidates.find((p) => fs.existsSync(p));
const out = path.join(__dirname, '..', 'assets', 'hero-garland.png');

if (!src) {
  console.error('Source garland image not found.');
  process.exit(1);
}

function isBg(r, g, b) {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const spread = Math.max(r, g, b) - Math.min(r, g, b);

  if (lum > 238) return true;
  if (lum > 215 && spread < 28) return true;
  if (r > 198 && g > 198 && b > 198 && spread < 35) return true;

  if (lum < 22) return true;
  if (lum < 42 && spread < 24) return true;

  return false;
}

function bgAlpha(r, g, b) {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const spread = Math.max(r, g, b) - Math.min(r, g, b);

  if (lum > 238) return 0;
  if (lum > 215 && spread < 28) return 0;
  if (r > 198 && g > 198 && b > 198 && spread < 35) {
    const t = (lum - 198) / 40;
    return Math.max(0, Math.min(255, Math.floor(t * 255)));
  }

  if (lum < 22) return 0;
  if (lum < 42 && spread < 24) {
    const t = lum / 42;
    return Math.max(0, Math.min(255, Math.floor(t * 255)));
  }

  return 255;
}

function floodBg(data, w, h, ch) {
  const visited = new Uint8Array(w * h);
  const q = [];

  function seed(x, y) {
    const i = (y * w + x) * ch;
    if (isBg(data[i], data[i + 1], data[i + 2])) q.push([x, y]);
  }

  for (let x = 0; x < w; x++) {
    seed(x, 0);
    seed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    seed(0, y);
    seed(w - 1, y);
  }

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
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = bgAlpha(r, g, b);
        if (a === 0) data[i + 3] = 0;
        else if (a < 255) data[i + 3] = Math.min(data[i + 3], a);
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
    console.log('Source:', src);
    console.log('Saved:', out, meta.width + 'x' + meta.height);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
