/**
 * Convert hero PNG assets to optimized WebP.
 * Usage: node tools/convert-webp.js
 */
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const ROOT = path.join(__dirname, '..', 'assets');
const FILES = ['bride', 'henna-ground', 'chandelier', 'belly-dancer'];

async function convert(name) {
  const src = path.join(ROOT, `${name}.png`);
  const dest = path.join(ROOT, `${name}.webp`);
  if (!fs.existsSync(src)) {
    console.warn(`skip ${name}: png missing`);
    return;
  }
  const before = fs.statSync(src).size;
  await sharp(src)
    .webp({ quality: 86, effort: 6, alphaQuality: 90 })
    .toFile(dest);
  const after = fs.statSync(dest).size;
  const meta = await sharp(dest).metadata();
  console.log(`${name}.webp  ${meta.width}x${meta.height}  ${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB`);
}

(async () => {
  for (const name of FILES) await convert(name);
})();
