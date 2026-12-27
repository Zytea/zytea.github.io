/* How large is a picture? Read from its first bytes, so that the page can keep the right room free before the picture is there. */
import fs from 'node:fs';

export function pictureSize(file) {
  const b = fs.readFileSync(file), text = (a, n) => b.toString('latin1', a, a + n);
  if (text(1, 3) === 'PNG') return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (text(0, 3) === 'GIF') return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') {
    if (text(12, 4) === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) }; if (text(12, 4) === 'VP8L') { const n = b.readUInt32LE(21); return { width: (n & 0x3fff) + 1, height: (n >> 14 & 0x3fff) + 1 }; }
    return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  }
  if (b[0] === 0xff && b[1] === 0xd8) { // JPEG, where a phone may have stored it lying on its side
    let turned = false; for (let i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) { i++; continue; } const kind = b[i + 1], long = b.readUInt16BE(i + 2);
      if (kind === 0xe1 && text(i + 4, 4) === 'Exif') { const t = i + 10, little = text(t, 2) === 'II', u16 = o => little ? b.readUInt16LE(o) : b.readUInt16BE(o), u32 = o => little ? b.readUInt32LE(o) : b.readUInt32BE(o), dir = t + u32(t + 4); for (let k = 0; k < u16(dir); k++) if (u16(dir + 2 + k * 12) === 0x112) turned = u16(dir + 10 + k * 12) >= 5; }
      if (kind >= 0xc0 && kind <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(kind)) { const h = b.readUInt16BE(i + 5), w = b.readUInt16BE(i + 7); return turned ? { width: h, height: w } : { width: w, height: h }; } i += 2 + long;
    }
  }
  if (text(4, 4) === 'ftyp') { const at = b.indexOf('ispe'); if (at > 0) return { width: b.readUInt32BE(at + 8), height: b.readUInt32BE(at + 12) }; }
  if (/<svg/i.test(text(0, 1000))) { const s = b.toString('utf8', 0, 2000), box = /viewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s), w = /<svg[^>]*\swidth=["']([\d.]+)/.exec(s), h = /<svg[^>]*\sheight=["']([\d.]+)/.exec(s); if (w && h) return { width: +w[1], height: +h[1] }; if (box) return { width: Math.round(box[1]), height: Math.round(box[2]) }; }
  return {};
}
