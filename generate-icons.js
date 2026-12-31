import fs from 'fs';
import zlib from 'zlib';

function createPNG(width, height, bgColor = [0, 43, 73, 255], accentColor = [255, 204, 0, 255]) {
  // Uncompressed RGBA rows with filter byte 0
  const rowLength = width * 4 + 1;
  const rawData = Buffer.alloc(height * rowLength);

  const cx = width / 2;
  const cy = height / 2;
  const r = width * 0.38;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowLength;
    rawData[rowOffset] = 0; // Filter: None

    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Squircle/rounded badge shape
      const isInBadge = Math.abs(dx) < width * 0.42 && Math.abs(dy) < height * 0.42;
      const isGradCap = (Math.abs(dx) + Math.abs(dy + height * 0.12) * 1.5) < r * 0.8;
      const isRing = Math.abs(dist - r * 0.75) < width * 0.035 && dy > 0;

      if (isGradCap || isRing) {
        rawData[pixelOffset] = accentColor[0];
        rawData[pixelOffset + 1] = accentColor[1];
        rawData[pixelOffset + 2] = accentColor[2];
        rawData[pixelOffset + 3] = accentColor[3];
      } else if (isInBadge) {
        rawData[pixelOffset] = bgColor[0];
        rawData[pixelOffset + 1] = bgColor[1];
        rawData[pixelOffset + 2] = bgColor[2];
        rawData[pixelOffset + 3] = bgColor[3];
      } else {
        // Transparent outside squircle
        rawData[pixelOffset] = 0;
        rawData[pixelOffset + 1] = 0;
        rawData[pixelOffset + 2] = 0;
        rawData[pixelOffset + 3] = 0;
      }
    }
  }

  const compressedData = zlib.deflateSync(rawData);

  // PNG Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8 bits per channel
  ihdrData[9] = 6; // RGBA color type
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace

  const ihdrChunk = makeChunk('IHDR', ihdrData);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function crc32(buf) {
  let crc = 0 ^ -1;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) c = 0xedb88320 ^ (c >>> 1);
    else c = c >>> 1;
  }
  crcTable[n] = c;
}

function makeChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(4 + 4 + len + 4);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4);
  data.copy(chunk, 8);
  const typeAndData = Buffer.concat([Buffer.from(type), data]);
  chunk.writeUInt32BE(crc32(typeAndData), 8 + len);
  return chunk;
}

if (!fs.existsSync('./public')) {
  fs.mkdirSync('./public');
}

fs.writeFileSync('./public/pwa-192x192.png', createPNG(192, 192));
fs.writeFileSync('./public/pwa-512x512.png', createPNG(512, 512));
fs.writeFileSync('./public/pwa-maskable-512x512.png', createPNG(512, 512, [0, 43, 73, 255], [255, 204, 0, 255]));
fs.writeFileSync('./public/apple-touch-icon.png', createPNG(180, 180));
fs.writeFileSync('./public/favicon.ico', createPNG(64, 64));
console.log('Successfully generated valid PWA PNG icons!');
