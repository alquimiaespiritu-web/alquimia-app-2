/* Pruebas de los correos automáticos de los formularios. No envían nada: Resend es simulado.
   node --test netlify/tests/bienvenida.test.mjs */
import test from "node:test";
import assert from "node:assert/strict";
process.env.RESEND_API_KEY = "falsa";
console.error = () => {};
const fn = (await import("../functions/submission-created.mjs")).default;
let sent, reply;
test.beforeEach(() => { sent = []; reply = () => Response.json({ id: "x" }); });
globalThis.fetch = async (url, o) => { sent.push({ path: new URL(url).pathname, method: o.method, headers: o.headers, body: JSON.parse(o.body) }); return reply(new URL(url).pathname, o.method); };
const call = async (data, form_name = "newsletter") => (await fn(new Request("https://alquimiasoy.com/x", { method: "POST", body: JSON.stringify({ payload: { form_name, data } }) }))).status;
const ana = { nombre: "Ana Pérez", email: " Ana@Ejemplo.com ", idioma: "es", acepto: "si" };
const mails = () => sent.filter(s => s.path === "/emails");

test("envía la bienvenida a quien se inscribe, no a Alquimia", async () => {
  assert.equal(await call(ana), 200);
  const m = mails(); assert.equal(m.length, 1);
  assert.deepEqual(m[0].body.to, ["ana@ejemplo.com"]);
  assert.equal(m[0].body.from, "Alquimia Soy <info@alquimiasoy.com>");
  assert.match(m[0].body.html, /Hola, Ana:/); assert.match(m[0].body.text, /BAJA/);
  assert.ok(m[0].headers["Idempotency-Key"]);
  assert.equal(sent[0].path, "/contacts");
});
test("en inglés y sin nombre", async () => {
  await call({ ...ana, nombre: "", idioma: "en" });
  assert.match(mails()[0].body.subject, /^Welcome/); assert.match(mails()[0].body.html, /Hello:/);
});
test("no escribe con otros formularios, sin permiso o con correos falsos", async () => {
  await call(ana, "contacto"); await call({ ...ana, acepto: "" }); await call({ ...ana, email: "a@b.com, c@d.com" }); await call({});
  assert.equal(sent.length, 0);
});
test("el nombre no puede meter código ni enlaces", async () => {
  await call({ ...ana, nombre: "<script>alert(1)</script>" }); await call({ ...ana, nombre: "https://malo.com" });
  for (const m of mails()) { assert.doesNotMatch(m.body.html, /<script|malo\.com/); assert.doesNotMatch(m.body.text, /malo\.com/); }
});
test("si falla la lista, el correo sale; si falla el correo, queda como error", async () => {
  reply = p => p.startsWith("/contacts") ? new Response("no", { status: 401 }) : Response.json({ id: "x" });
  assert.equal(await call(ana), 200); assert.equal(mails().length, 1);
  reply = () => new Response("no", { status: 409 }); assert.equal(await call(ana), 200);
  reply = () => new Response("no", { status: 500 }); assert.equal(await call(ana), 500);
});

const prov = { nombre: "Luz Gómez", marca: "Taller Luz", email: "luz@ejemplo.com", pais: "España", "categorias[]": ["piedras", "tarot"], web: "@tallerluz", mensaje: "Hago collares.\nA mano.", idioma: "es" };
test("proveedora: confirma a la persona y avisa a Alquimia, sin apuntarla al newsletter", async () => {
  assert.equal(await call(prov, "trabaja"), 200);
  assert.equal(sent.length, 2);
  const a = mails().find(m => m.body.to[0] === "luz@ejemplo.com").body, b = mails().find(m => m.body.to[0] === "alquimiaespiritu@gmail.com").body;
  assert.match(a.html, /Hola, Luz:/); assert.match(a.subject, /Recibimos tu propuesta/); assert.doesNotMatch(a.html, /collares|BAJA/);
  assert.equal(b.reply_to, "luz@ejemplo.com"); assert.match(b.subject, /Taller Luz/); assert.match(b.text, /piedras, tarot/); assert.match(b.text, /Hago collares/); assert.equal(b.html, undefined);
});
test("proveedora: inglés, y si falla un correo el otro sale", async () => {
  await call({ ...prov, idioma: "en" }, "trabaja"); assert.ok(mails().some(m => /We received your proposal/.test(m.body.subject)));
  sent = []; let k = 0; reply = () => k++ ? Response.json({ id: "x" }) : new Response("no", { status: 500 });
  assert.equal(await call(prov, "trabaja"), 500); assert.equal(mails().length, 2);
});
test("proveedora: datos raros no rompen nada ni meten cabeceras", async () => {
  await call({ ...prov, marca: "A\r\nBcc: x@y.com", email: "no-es-correo" }, "trabaja"); assert.equal(sent.length, 0);
  await call({ email: "luz@ejemplo.com", marca: "A\r\nBcc: x" }, "trabaja"); for (const m of mails()) assert.doesNotMatch(m.body.subject, /[\r\n]/);
});
