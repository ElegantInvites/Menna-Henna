const sharp = require('sharp');
const path = require('path');

const src = path.resolve(process.argv[2]);
const out = path.resolve(process.argv[3]);

function isBlack(r, g, b) {
  return Math.max(r, g, b) < 55;
}

function isCream(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return r > 205 && g > 200 && b > 185 && max - min < 45;
}

function isLampPixel(r, g, b) {
  if (r > 55 && r > g + 18 && r > b + 12 && g < 155 && b < 145) return true;
  if (r > 150 && g > 55 && b < 110 && r > g + 15) return true;
  return false;
}

function isChainPixel(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max - min < 55 && min > 70 && max < 215 && r > 90;
}

function floodClear(data, width, height, channels, seeds, matchFn) {
  const visited = new Uint8Array(width * height);
  const queue = seeds.map(([x, y]) => [x, y]);

  while (queue.length) {
    const [x, y] = queue.shift();
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    const idx = y * width + x;
    if (visited[idx]) continue;
    visited[idx] = 1;

    const i = idx * channels;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (data[i + 3] === 0 || !matchFn(r, g, b)) continue;

    data[i + 3] = 0;
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}

function removeCenterLamp(data, width, height, channels) {
  const top = Math.floor(height * 0.2);
  const left = Math.floor(width * 0.34);
  const right = Math.floor(width * 0.66);
  const seeds = [];

  for (let y = 0; y < top; y += 2) {
    for (let x = left; x < right; x += 2) {
      const i = (y * width + x) * channels;
      if (isLampPixel(data[i], data[i + 1], data[i + 2])) seeds.push([x, y]);
    }
  }

  floodClear(data, width, height, channels, seeds, isLampPixel);

  const chainSeeds = [];
  for (let y = 0; y < Math.floor(height * 0.12); y += 1) {
    for (let x = Math.floor(width * 0.47); x <= Math.floor(width * 0.53); x += 1) {
      const i = (y * width + x) * channels;
      if (data[i + 3] > 0 && isChainPixel(data[i], data[i + 1], data[i + 2])) {
        chainSeeds.push([x, y]);
      }
    }
  }

  floodClear(data, width, height, channels, chainSeeds, isChainPixel);
}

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
      if (isBlack(r, g, b)) data[i + 3] = 0;
    }

    const visited = new Uint8Array(width * height);
    const queue = [[Math.floor(width / 2), Math.floor(height * 0.58)]];

    while (queue.length) {
      const [x, y] = queue.shift();
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const idx = y * width + x;
      if (visited[idx]) continue;
      visited[idx] = 1;

      const i = idx * channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (data[i + 3] === 0 || !isCream(r, g, b)) continue;

      data[i + 3] = 0;
      queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }

    removeCenterLamp(data, width, height, channels);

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
