// Custom parcel-box artwork for Indonesia Import Parcel Calculator (id-import-parcel).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n - 0.5;
      const ny = (y + 0.5) / n - 0.5;
      const inBox = Math.abs(nx) < 0.27 && Math.abs(ny) < 0.24;
      const border = inBox && (Math.abs(nx) > 0.22 || Math.abs(ny) > 0.19);
      const tapeH = inBox && Math.abs(ny + 0.04) < 0.032;
      const tapeV = inBox && ny < -0.04 && Math.abs(nx) < 0.032;
      const accentDot = Math.hypot(nx - 0.13, ny - 0.09) < 0.048;
      let color = 0x0d5c50; // deep Nusantara teal
      if (accentDot) color = 0xd97736; // warm terracotta customs seal
      else if (border || tapeH || tapeV) color = 0xf6f3ee; // crisp parchment box lines
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
