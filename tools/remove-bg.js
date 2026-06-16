const sharp = require('sharp');
const path = require('path');

const src = path.resolve(process.argv[2] || path.join(__dirname, '..', 'assets', 'ChatGPT Image Jun 17, 2026, 01_51_00 AM.png'));
const out = path.resolve(process.argv[3] || path.join(__dirname, '..', 'assets', 'henna-ground.png'));

sharp(src)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    const { width, height, channels } = info;
    for (let i = 0; i < data.length; i += channels) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);

      if (max < 55) {
        data[i + 3] = 0;
      } else if (max < 95 && max - min < 30) {
        data[i + 3] = Math.min(data[i + 3], Math.floor((max - 55) * 7));
      }
    }

    return sharp(data, { raw: { width, height, channels: 4 } })
      .trim({ threshold: 5 })
      .png({ compressionLevel: 9 })
      .toFile(out);
  })
  .then(() => console.log('Saved:', out))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
