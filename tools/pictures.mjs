/* How large is a picture? Read from its first bytes, so that the page can keep the right room free before the picture
   is there. And does it say where it was taken? */
import fs from 'node:fs';

// what a camera writes into a picture: a list of numbered entries, somewhere in the file
function notes(b, at) {
  const little = b[at] === 0x49,
    u16 = o => o + 2 > b.length ? 0 : little ? b.readUInt16LE(o) : b.readUInt16BE(o),
    u32 = o => o + 4 > b.length ? 0 : little ? b.readUInt32LE(o) : b.readUInt32BE(o),
    dir = at + u32(at + 4), list = new Map();
  for (let k = 0; k < Math.min(u16(dir), 200); k++) list.set(u16(dir + 2 + k * 12), u16(dir + 10 + k * 12));
  return list;
}
const TURNED = 0x112, PLACE = 0x8825;

// a phone writes the coordinates into every photo, unless one tells it not to
export function tellsPlace(file) {
  if (!/\.(jpe?g|png|webp|avif|heic|tiff?)$/i.test(file)) return false;
  const b = fs.readFileSync(file);
  if (b.includes('GPSLatitude')) return true;
  for (const start of ['II*\0', 'MM\0*'])
    for (let at = b.indexOf(start, 0, 'latin1'); at >= 0; at = b.indexOf(start, at + 4, 'latin1'))
      if (notes(b, at).has(PLACE)) return true;
  return false;
}

export function pictureSize(file) {
  const b = fs.readFileSync(file), text = (a, n) => b.toString('latin1', a, a + n);
  if (text(1, 3) === 'PNG') return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (text(0, 3) === 'GIF') return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') {
    if (text(12, 4) === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (text(12, 4) === 'VP8L') {
      const n = b.readUInt32LE(21);
      return { width: (n & 0x3fff) + 1, height: (n >> 14 & 0x3fff) + 1 };
    }
    return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  }
  if (b[0] === 0xff && b[1] === 0xd8) { // JPEG, where a phone may have stored it lying on its side
    let turned = false;
    for (let i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) { i++; continue; }
      const kind = b[i + 1], long = b.readUInt16BE(i + 2);
      if (kind === 0xe1 && text(i + 4, 4) === 'Exif') turned = notes(b, i + 10).get(TURNED) >= 5;
      if (kind >= 0xc0 && kind <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(kind)) {
        const h = b.readUInt16BE(i + 5), w = b.readUInt16BE(i + 7);
        return turned ? { width: h, height: w } : { width: w, height: h };
      }
      i += 2 + long;
    }
  }
  if (text(4, 4) === 'ftyp') {
    const at = b.indexOf('ispe');
    if (at > 0) return { width: b.readUInt32BE(at + 8), height: b.readUInt32BE(at + 12) };
  }
  if (/<svg/i.test(text(0, 1000))) {
    const s = b.toString('utf8', 0, 2000),
      box = /viewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s),
      w = /<svg[^>]*\swidth=["']([\d.]+)/.exec(s),
      h = /<svg[^>]*\sheight=["']([\d.]+)/.exec(s);
    if (w && h) return { width: +w[1], height: +h[1] };
    if (box) return { width: Math.round(box[1]), height: Math.round(box[2]) };
  }
  return {};
}
