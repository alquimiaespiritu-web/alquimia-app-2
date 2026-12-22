/* Alquimia — Conexión con Resend + disparo de eventos (triggers).

   Un flujo: type "suscriptora", al registrarse una compradora. payload evento: { intereses }
   (El de "aliada" se retiró el 22/12/2026, al cerrar los perfiles.)

   Qué hace (SOLO conexión + trigger; el ENVÍO lo hacen tus automatizaciones de Resend):
   1) CONEXIÓN: crea/actualiza el contacto en Resend (POST /contacts) con first_name + propiedades
      (perfil + intereses). Así la plantilla resuelve {{{FIRST_NAME}}}.
   2) TRIGGER: dispara el evento (POST /events/send) con su payload. La automatización montada
      en Resend (suscriptora.bienvenida) envía la plantilla publicada.

   Env: RESEND_API_KEY (obligatoria) — nunca va en el frontend.
   Fire-and-forget desde la web: si Resend falla, el registro igual se completa.

   Protección:
     · "suscriptora" exige una sesión abierta con el código del correo y usa SOLO ese correo. */

import { secure, checkOrigin, readJson, limit, requireVerifiedUser, plain, HttpError } from "../lib/seguridad.mjs";

const API = "https://api.resend.com";

async function api(path, body, method) {
  const res = await fetch(API + path, {
    method: method || "POST",
    headers: { "Authorization": "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000)
  });
  let out = {}; try { out = await res.json(); } catch (e) {}
  return { ok: res.ok, status: res.status, out: out };
}

function firstName(name) { return String(name || "").trim().split(" ")[0] || ""; }

// CONEXIÓN: crea el contacto; si ya existe, lo actualiza por email.
async function upsertContact(email, name, properties) {
  const fn = firstName(name);
  let r = await api("/contacts", { email: email, first_name: fn, unsubscribed: false, properties: properties });
  if (!r.ok) r = await api("/contacts/" + encodeURIComponent(email), { first_name: fn, properties: properties }, "PATCH");
  return r;
}

export default secure("resend-welcome", async (req, context) => {
  checkOrigin(req);
  limit("resend:" + context.ip, 30, 3600000);
  const d = await readJson(req, 4096);

  if (d.type !== "suscriptora") throw new HttpError(400, "Tipo no válido.");
  const user = await requireVerifiedUser(req);
  limit("resend:" + user.id, 2, 86400000);
  const email = user.email;
  const payload = { intereses: plain(d.intereses, 200) };
  if (!process.env.RESEND_API_KEY) throw new Error("Falta RESEND_API_KEY");

  // 1) CONEXIÓN: sincroniza el contacto (nombre + propiedades).
  try { await upsertContact(email, plain(d.name, 60), Object.assign({ perfil: d.type }, payload)); }
  catch (e) { console.error("resend-welcome contacto:", e); }
  // 2) TRIGGER: dispara el evento → tu automatización de Resend envía la plantilla.
  const r = await api("/events/send", { event: "suscriptora.bienvenida", email: email, payload: payload });
  if (!r.ok) throw new Error("Resend " + r.status + ": " + JSON.stringify(r.out).slice(0, 300));
  return { ok: true };
});

export const config = {
  path: "/api/resend-welcome",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
