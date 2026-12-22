/* Pruebas de la bienvenida al newsletter. No envían nada: Resend es simulado.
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
  assert.equal(m[0].body.from, "Alquimia Soy <hola@alquimiasoy.com>");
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
