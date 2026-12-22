/* Alquimia — revisa una imagen por su contenido real y le quita los datos ocultos
   (ubicación GPS, cámara, comentarios) sin volver a comprimirla.
   Devuelve { ext, type, data } o null si no es JPG, PNG, WebP o GIF válido. */

const MAX = 8000; // píxeles por lado
const cat = parts => Buffer.concat(parts);

function jpeg(b) {
  const out = [b.subarray(0, 2)];
  let i = 2, seen = false;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null;
    while (b[i + 1] === 0xff) i++;
    const m = b[i + 1];
    if (m === 0xd9) { out.push(Buffer.from([0xff, 0xd9])); return seen ? cat(out) : null; }
    const len = b.readUInt16BE(i + 2), end = i + 2 + len;
    if (len < 2 || end > b.length) return null;
    const sof = m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc;
    if (sof) {
      if (len < 8) return null;
      const h = b.readUInt16BE(i + 5), w = b.readUInt16BE(i + 7);
      if (!w || !h || w > MAX || h > MAX) return null;
    }
    // Fuera EXIF/XMP (APP1), los demás APP y los comentarios; se quedan JFIF, color (ICC) y Adobe.
    const hidden = m === 0xfe || (m >= 0xe1 && m <= 0xef && m !== 0xe2 && m !== 0xee) ||
      (m === 0xe2 && b.toString("latin1", i + 4, i + 15) !== "ICC_PROFILE");
    if (!hidden) out.push(b.subarray(i, end));
    i = end;
    if (m === 0xda) { // datos de la imagen: hasta la próxima marca real
      seen = true;
      let j = i;
      while (j + 1 < b.length && !(b[j] === 0xff && b[j + 1] !== 0 && b[j + 1] !== 0xff && !(b[j + 1] >= 0xd0 && b[j + 1] <= 0xd7))) j++;
      out.push(b.subarray(i, j));
      i = j;
      if (i + 2 <= b.length && b[i] === 0xff && b[i + 1] === 0xd9) { out.push(b.subarray(i, i + 2)); return cat(out); }
    }
  }
  return null;
}

const PNG_OK = new Set(["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "gAMA", "cHRM", "sRGB", "sBIT", "bKGD", "pHYs", "acTL", "fcTL", "fdAT"]);
function png(b) {
  const out = [b.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= b.length) {
    const len = b.readUInt32BE(i), type = b.toString("latin1", i + 4, i + 8), end = i + 12 + len;
    if (end > b.length || (i === 8) !== (type === "IHDR")) return null;
    if (type === "IHDR") {
      const w = b.readUInt32BE(i + 8), h = b.readUInt32BE(i + 12);
      if (len !== 13 || !w || !h || w > MAX || h > MAX) return null;
    }
    if (PNG_OK.has(type)) out.push(b.subarray(i, end));
    if (type === "IEND") return cat(out);
    i = end;
  }
  return null;
}

const WEBP_OK = new Set(["VP8 ", "VP8L", "VP8X", "ALPH", "ANIM", "ANMF"]);
function webp(b) {
  const out = [];
  let i = 12, image = false;
  const last = Math.min(b.length, 8 + b.readUInt32LE(4));
  while (i + 8 <= last) {
    const type = b.toString("latin1", i, i + 4), len = b.readUInt32LE(i + 4), end = i + 8 + len + (len & 1);
    if (i + 8 + len > last) return null;
    if (WEBP_OK.has(type)) {
      const c = Buffer.from(b.subarray(i, Math.min(end, last)));
      if (type === "VP8X") {
        if (len < 10 || c.readUIntLE(12, 3) >= MAX || c.readUIntLE(15, 3) >= MAX) return null;
        c[8] &= ~0x2c; // ya no lleva ICC, EXIF ni XMP
      } else if (type !== "ALPH" && type !== "ANIM") image = true;
      out.push(c.length & 1 ? cat([c, Buffer.alloc(1)]) : c);
    }
    i = end;
  }
  if (!image) return null;
  const body = cat(out), head = Buffer.from("RIFF\0\0\0\0WEBP", "latin1");
  head.writeUInt32LE(body.length + 4, 4);
  return cat([head, body]);
}

function gif(b) {
  const w = b.readUInt16LE(6), h = b.readUInt16LE(8);
  if (!w || !h || w > MAX || h > MAX) return null;
  let i = 13 + (b[10] & 0x80 ? 3 * (2 << (b[10] & 7)) : 0), image = false;
  const out = [b.subarray(0, i)];
  const blocks = j => { while (j < b.length && b[j]) j += b[j] + 1; return j + 1; };
  while (i < b.length) {
    if (b[i] === 0x3b) { out.push(Buffer.from([0x3b])); return image ? cat(out) : null; }
    let end;
    if (b[i] === 0x2c) {
      end = blocks(i + 10 + (b[i + 9] & 0x80 ? 3 * (2 << (b[i + 9] & 7)) : 0) + 1);
      image = true;
    } else if (b[i] === 0x21) end = blocks(i + 2);
    else return null;
    if (end > b.length) return null;
    // De los bloques extra solo se quedan el ritmo de la animación y su repetición.
    const keep = b[i] === 0x2c || b[i + 1] === 0xf9 || (b[i + 1] === 0xff && b.toString("latin1", i + 3, i + 14) === "NETSCAPE2.0");
    if (keep) out.push(b.subarray(i, end));
    i = end;
  }
  return null;
}

export function cleanImage(input) {
  const b = Buffer.from(input);
  if (b.length < 26) return null;
  let ext, type, data = null;
  try {
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) { ext = "jpg"; type = "image/jpeg"; data = jpeg(b); }
    else if (b.toString("latin1", 0, 8) === "\x89PNG\r\n\x1a\n") { ext = "png"; type = "image/png"; data = png(b); }
    else if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") { ext = "webp"; type = "image/webp"; data = webp(b); }
    else if (/^GIF8[79]a$/.test(b.toString("latin1", 0, 6))) { ext = "gif"; type = "image/gif"; data = gif(b); }
  } catch (e) { return null; } // archivo cortado o manipulado
  return data && { ext, type, data };
}
