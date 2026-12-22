/* Pruebas de la subida de imágenes. No tocan Supabase: todo es simulado.
   npm install && node --test netlify/tests/imagen.test.mjs */
import test from "node:test";
import assert from "node:assert/strict";
import { cleanImage } from "../lib/imagen.mjs";

process.env.SUPABASE_SERVICE_ROLE_KEY = "falsa";
console.error = () => {};
const seg = (m, s) => { const d = Buffer.from(s, "latin1"), h = Buffer.from([0xff, m, 0, 0]); h.writeUInt16BE(d.length + 2, 2); return Buffer.concat([h, d]); };
const b = (...a) => Buffer.from(a);
const JPG = Buffer.concat([b(0xff, 0xd8), seg(0xe0, "JFIF\0\x01\x01\0\0\x01\0\x01\0\0"), seg(0xe1, "Exif\0\0GPS-SECRETO"), seg(0xfe, "COMENTARIO"), seg(0xc0, "\x08\0\x10\0\x10\x01\x01\x11\0"), seg(0xda, "\x01\x01\0\0\x3f\0"), b(1, 2, 0xff, 0, 3, 0xff, 0xd0, 4), b(0xff, 0xd9), Buffer.from("PEGADO-DETRAS")]);
const ch = (t, d) => { const h = Buffer.alloc(8); h.writeUInt32BE(d.length, 0); h.write(t, 4, "latin1"); return Buffer.concat([h, d, Buffer.alloc(4)]); };
const ihdr = (w, h) => { const d = Buffer.alloc(13); d.writeUInt32BE(w, 0); d.writeUInt32BE(h, 4); return ch("IHDR", d); };
const png = (w = 9) => Buffer.concat([Buffer.from("\x89PNG\r\n\x1a\n", "latin1"), ihdr(w, 9), ch("eXIf", Buffer.from("GPS-SECRETO")), ch("tEXt", Buffer.from("COMENTARIO")), ch("IDAT", b(1, 2)), ch("IEND", b()), Buffer.from("PEGADO")]);
const wc = (t, d) => { const h = Buffer.alloc(8); h.write(t, 0, "latin1"); h.writeUInt32LE(d.length, 4); return Buffer.concat([h, d, Buffer.alloc(d.length & 1)]); };
const vp8x = Buffer.alloc(10); vp8x[0] = 0x0c;
const wbody = Buffer.concat([wc("VP8X", vp8x), wc("VP8 ", b(1, 2, 3)), wc("EXIF", Buffer.from("GPS-SECRETO")), wc("XMP ", Buffer.from("COMENTARIO"))]);
const wh = Buffer.from("RIFF\0\0\0\0WEBP", "latin1"); wh.writeUInt32LE(wbody.length + 4, 4);
const WEBP = Buffer.concat([wh, wbody]);
const GIF = Buffer.concat([Buffer.from("GIF89a", "latin1"), b(9, 0, 9, 0, 0, 0, 0), b(0x21, 0xff, 11), Buffer.from("NETSCAPE2.0"), b(3, 1, 0, 0, 0), b(0x21, 0xfe, 10), Buffer.from("COMENTARIO"), b(0), b(0x21, 0xf9, 4, 0, 0, 0, 0, 0), b(0x2c, 0, 0, 0, 0, 9, 0, 9, 0, 0, 2, 2, 1, 2, 0), b(0x3b), Buffer.from("PEGADO")]);

test("quita ubicación, comentarios y datos pegados detrás", () => {
  for (const [ext, f] of [["jpg", JPG], ["png", png()], ["webp", WEBP], ["gif", GIF]]) {
    const r = cleanImage(f);
    assert.equal(r && r.ext, ext);
    assert.doesNotMatch(r.data.toString("latin1"), /SECRETO|COMENTARIO|PEGADO/);
    assert.deepEqual(cleanImage(r.data).data, r.data, ext + " sigue siendo válida");
  }
  assert.match(cleanImage(GIF).data.toString("latin1"), /NETSCAPE/);
});

test("rechaza lo que no es una imagen, lo cortado y lo gigante", () => {
  for (const f of [Buffer.from("<svg onload=alert(1)>".padEnd(60)), Buffer.from("<!DOCTYPE html>".padEnd(60)), Buffer.alloc(0), Buffer.concat([b(0xff, 0xd8, 0xff), Buffer.from("<script>alert(1)</script>".padEnd(40))]), JPG.subarray(0, 50), png().subarray(0, 45), WEBP.subarray(0, 30), GIF.subarray(0, 40), png(90000)]) assert.equal(cleanImage(f), null);
});

const fn = (await import("../functions/comunidad-imagen.mjs")).default;
const jwt = m => "h." + Buffer.from(JSON.stringify({ amr: [{ method: m }] })).toString("base64url") + ".s";
let member, files, uploads, n = 0;
test.beforeEach(() => { member = { bloqueado: false }; files = []; uploads = []; });
globalThis.fetch = async (u, o = {}) => {
  u = String(u.url || u);
  if (u.includes("/auth/v1/user")) return Response.json({ id: "u-" + n, email: "ana@ejemplo.com" });
  if (u.includes("/rest/v1/com_miembros")) return Response.json(member ? [member] : []);
  if (u.includes("/object/list/")) return Response.json(files);
  uploads.push(u); return Response.json({ Key: "x", Id: "x" });
};
const call = async (body, { token = jwt("otp"), origin = "https://alquimiasoy.com", type = "image/jpeg" } = {}) => {
  const headers = { "content-type": type, origin }; if (token) headers.authorization = "Bearer " + token;
  const r = await fn(new Request("https://alquimiasoy.com/api/comunidad-imagen", { method: "POST", headers, body }), { ip: "1.1.1." + ++n });
  return { status: r.status, body: await r.json() };
};
test("sube con nombre del servidor, en la carpeta de la persona", async () => {
  const r = await call(JPG);
  assert.equal(r.status, 200);
  assert.match(r.body.path, /^u-\d+\/[0-9a-f-]{36}\.jpg$/);
  assert.equal(uploads.length, 1);
});
test("sin permiso no sube nada", async () => {
  assert.equal((await call(JPG, { token: null })).status, 401);
  assert.equal((await call(JPG, { token: jwt("password") })).status, 403);
  assert.equal((await call(JPG, { origin: "https://otra.com" })).status, 403);
  assert.equal((await call(JPG, { type: "text/html" })).status, 415);
  assert.equal((await call(Buffer.from("<html>".padEnd(60)))).status, 415);
  assert.equal((await call(Buffer.alloc(4194305))).status, 413);
  member = null; assert.equal((await call(JPG)).status, 403);
  member = { bloqueado: true }; assert.equal((await call(JPG)).status, 403);
  member = { bloqueado: false }; files = Array.from({ length: 20 }, () => ({ name: "x", created_at: new Date().toISOString() }));
  assert.equal((await call(JPG)).status, 429);
  assert.equal(uploads.length, 0);
});
