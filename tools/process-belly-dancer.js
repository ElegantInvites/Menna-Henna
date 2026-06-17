const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const srcCandidates = [
  path.resolve(__dirname, '..', 'assets', 'belly-dancer-source.png'),
  path.resolve(__dirname, '..', 'assets', 'belly-dancer.png'),
];

const src = srcCandidates.find((p) => fs.existsSync(p));
const out = path.resolve(__dirname, '..', 'assets', 'belly-dancer.png');
const drumsOut = path.resolve(__dirname, '..', 'assets', 'arabic-drums.png');
const groundSrc = path.resolve(__dirname, '..', 'assets', 'henna-ground.png');

function saturation(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

function removeBackground(data, info) {
  const { channels } = info;
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;
    const avg = (r + g + b) / 3;
    const sat = saturation(r, g, b);

    /* Black / dark backdrop */
    if (max < 62 && diff < 30) {
      data[i + 3] = 0;
      continue;
    }

    /* Spotlight circle, cream backdrop, halftone dots */
    if (max > 118 && sat < 0.14) {
      data[i + 3] = 0;
      continue;
    }

    if (max > 95 && sat < 0.09) {
      data[i + 3] = 0;
      continue;
    }

    /* Pale warm fringe without much color */
    if (avg > 185 && diff < 42 && r >= g - 12 && g >= b - 12) {
      const fade = Math.max(0, Math.min(1, (avg - 170) / 60));
      data[i + 3] = Math.min(data[i + 3], Math.floor((1 - fade) * 255));
      continue;
    }

    /* Watermark scribbles */
    if (avg > 155 && diff < 46 && max > 140 && sat < 0.2) {
      const fade = Math.max(0, Math.min(1, (avg - 148) / 70));
      data[i + 3] = Math.min(data[i + 3], Math.floor((1 - fade) * 255));
    }
  }
  return data;
}

async function processDancer() {
  if (!src) {
    throw new Error('No belly dancer source image found in assets/');
  }

  const { data, info } = await sharp(src)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  removeBackground(data, info);

  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 12 })
    .png({ compressionLevel: 6, quality: 100 })
    .toFile(out);

  const meta = await sharp(out).metadata();
  console.log('Saved:', out, `(${meta.width}x${meta.height}) from`, path.basename(src));
}

async function extractDrums() {
  const meta = await sharp(groundSrc).metadata();
  const w = meta.width;
  const h = meta.height;
  const cropW = Math.floor(w * 0.22);
  const cropH = Math.floor(h * 0.28);
  const left = Math.floor(w * 0.02);
  const top = Math.floor(h * 0.52);

  const { data, info } = await sharp(groundSrc)
    .extract({ left, top, width: cropW, height: cropH })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  removeBackground(data, info);

  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 8 })
    .png({ compressionLevel: 6 })
    .toFile(drumsOut);

  console.log('Saved:', drumsOut);
}

Promise.all([processDancer()]).catch((err) => {
  console.error(err);
  process.exit(1);
});
