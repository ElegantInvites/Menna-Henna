/**
 * Generate 1200x630 social preview image for Open Graph.
 * Output: assets/images/bride-preview.jpg
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const W = 1200;
const H = 630;
const outDir = path.join(__dirname, '..', 'assets', 'images');
const out = path.join(outDir, 'bride-preview.jpg');
const brideSrc = path.join(__dirname, '..', 'assets', 'bride-transparent.png');

async function run() {
  fs.mkdirSync(outDir, { recursive: true });

  const bgSvg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="glow" cx="72%" cy="58%" r="48%">
        <stop offset="0%" stop-color="#f3e8d4"/>
        <stop offset="100%" stop-color="#f8f4ef"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="#f8f4ef"/>
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
    <ellipse cx="340" cy="520" rx="220" ry="18" fill="rgba(122,16,36,0.06)"/>
  </svg>`);

  const brideH = 540;
  const brideBuf = await sharp(brideSrc)
    .resize({ height: brideH, fit: 'inside' })
    .toBuffer();
  const brideMeta = await sharp(brideBuf).metadata();

  const brideLeft = W - brideMeta.width - 70;
  const brideTop = H - brideMeta.height - 35;

  const textSvg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <text x="340" y="310" text-anchor="middle"
      font-family="Georgia, 'Times New Roman', serif"
      font-size="78" font-weight="700"
      fill="#7A1024"
      letter-spacing="2">Menna Henna</text>
    <line x1="180" y1="360" x2="500" y2="360" stroke="#C9A227" stroke-width="2" opacity="0.55"/>
    <circle cx="180" cy="360" r="4" fill="#C9A227" opacity="0.7"/>
    <circle cx="500" cy="360" r="4" fill="#C9A227" opacity="0.7"/>
  </svg>`);

  await sharp(bgSvg)
    .composite([
      { input: brideBuf, left: brideLeft, top: brideTop },
      { input: textSvg, left: 0, top: 0 }
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(out);

  const meta = await sharp(out).metadata();
  console.log('Saved:', out, meta.width + 'x' + meta.height);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
