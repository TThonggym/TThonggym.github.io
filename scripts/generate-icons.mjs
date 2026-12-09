import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ICONS_DIR = join(__dirname, '..', 'public', 'icons');

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function distRoundedRect(px, py, cx, cy, hw, hh, r) {
  const dx = Math.max(Math.abs(px - cx) - (hw - r), 0);
  const dy = Math.max(Math.abs(py - cy) - (hh - r), 0);
  return Math.hypot(dx, dy) - r;
}

function renderIcon(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  const scale = maskable ? 0.72 : 0.84;

  const setPx = (x, y, r, g, b, a = 255) => {
    const idx = (y * size + x) * 4;
    buf[idx] = r;
    buf[idx + 1] = g;
    buf[idx + 2] = b;
    buf[idx + 3] = a;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Normalized coords in [-1, 1]
      const nx = ((x + 0.5) / size) * 2 - 1;
      const ny = ((y + 0.5) / size) * 2 - 1;

      // Base dark athletic background (#0b0f15)
      let r = 11, g = 15, b = 21;

      // Inner rounded orange badge (#f97316)
      const badgeD = distRoundedRect(nx, ny, 0, 0, scale, scale, 0.24 * scale);
      if (badgeD <= 0) {
        r = 249; g = 115; b = 22;
      } else if (badgeD < 0.015) {
        const t = 1 - badgeD / 0.015;
        r = Math.round(11 + (249 - 11) * t);
        g = Math.round(15 + (115 - 15) * t);
        b = Math.round(21 + (22 - 21) * t);
      }

      // Crisp dark dumbbell silhouette inside the badge (#0b0f15)
      const s = scale * 0.72;
      const bar = distRoundedRect(nx, ny, 0, 0, 0.56 * s, 0.075 * s, 0.03 * s);
      const innerL = distRoundedRect(nx, ny, -0.42 * s, 0, 0.095 * s, 0.38 * s, 0.04 * s);
      const innerR = distRoundedRect(nx, ny, 0.42 * s, 0, 0.095 * s, 0.38 * s, 0.04 * s);
      const outerL = distRoundedRect(nx, ny, -0.64 * s, 0, 0.08 * s, 0.25 * s, 0.035 * s);
      const outerR = distRoundedRect(nx, ny, 0.64 * s, 0, 0.08 * s, 0.25 * s, 0.035 * s);
      const dumbbellD = Math.min(bar, innerL, innerR, outerL, outerR);

      if (dumbbellD <= 0) {
        r = 11; g = 15; b = 21;
      } else if (dumbbellD < 0.018 && badgeD <= 0) {
        const t = dumbbellD / 0.018;
        r = Math.round(11 + (249 - 11) * t);
        g = Math.round(15 + (115 - 15) * t);
        b = Math.round(21 + (22 - 21) * t);
      }

      setPx(x, y, r, g, b, 255);
    }
  }
  return encodePng(size, size, buf);
}

mkdirSync(ICONS_DIR, { recursive: true });
const specs = [
  { file: 'icon-180.png', size: 180, maskable: false },
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-512-maskable.png', size: 512, maskable: true },
];

for (const item of specs) {
  const png = renderIcon(item.size, item.maskable);
  writeFileSync(join(ICONS_DIR, item.file), png);
  console.log(`Generated ${item.file} (${png.length} bytes)`);
}
