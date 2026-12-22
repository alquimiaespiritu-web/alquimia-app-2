/* Alquimia — Envío de notificaciones push.
   Se usa desde el PANEL de administración (admin.html) para:
     · "broadcast": mandar un aviso a todo el mundo o a un tema (noticias, promos…).
     · "seller-approved": avisar a una vendedora que su perfil ya está publicado.
       Las dos exigen la sesión de administración de Mónica Y la clave de avisos.
     · "event": aviso automático a Mónica de una vendedora nueva. Mensaje fijo; exige
       una sesión abierta con el código del correo.

   Variables de entorno en Netlify (Project configuration → Environment variables):
     · VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY  (obligatorias) — las llaves de notificaciones.
     · VAPID_SUBJECT        (opcional) — por defecto mailto:alquimiaespiritu@gmail.com
     · SUPABASE_URL         (opcional) — por defecto el proyecto de Alquimia.
     · SUPABASE_SERVICE_ROLE_KEY (obligatoria) — para leer las suscripciones (secreta).
     · ADMIN_PUSH_TOKEN     (obligatoria) — clave que autoriza los envíos del panel.
*/
import webpush from "web-push";
import { createClient } from "@supabase/supabase-js";
import { secure, checkOrigin, readJson, limit, requireVerifiedUser, requireAdmin, sameSecret, HttpError } from "../lib/seguridad.mjs";

const SB_URL = process.env.SUPABASE_URL || "https://cxmpypestxedhwymxsdl.supabase.co";
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || "";

function sb() { return createClient(SB_URL, SB_KEY, { auth: { persistSession: false } }); }

function vapidReady() {
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return false;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:alquimiaespiritu@gmail.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  return true;
}

function subObject(row) {
  return { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } };
}

// Envía a una lista de filas de suscripción; borra las que ya no existen (410/404).
async function sendTo(rows, payloadFor) {
  const client = sb();
  let ok = 0, gone = 0, fail = 0;
  await Promise.all((rows || []).map(async (row) => {
    const payload = typeof payloadFor === "function" ? payloadFor(row) : payloadFor;
    if (!payload) return;
    try {
      await webpush.sendNotification(subObject(row), JSON.stringify(payload));
      ok++;
    } catch (e) {
      const code = e && e.statusCode;
      if (code === 404 || code === 410) {
        gone++;
        try { await client.from("push_subscriptions").delete().eq("endpoint", row.endpoint); } catch (x) {}
      } else { fail++; }
    }
  }));
  return { sent: ok, removed: gone, failed: fail };
}

// El aviso solo puede abrir páginas de la propia web.
function ownUrl(value, fallback) {
  const v = String(value || fallback).slice(0, 300);
  let u;
  try { u = new URL(v, "https://alquimiasoy.com/"); } catch (e) { u = null; }
  if (!u || u.origin !== "https://alquimiasoy.com") throw new HttpError(400, "El enlace debe ser de alquimiasoy.com.");
  return u.pathname + u.search + u.hash;
}

export default secure("push-send", async (req, context) => {
  checkOrigin(req);
  limit("push:" + context.ip, 30, 3600000);
  const p = await readJson(req, 8192);

  if (p.action === "event") {
    if (p.type !== "new-seller") throw new HttpError(400, "Tipo de evento no válido.");
    const user = await requireVerifiedUser(req);
    limit("push:" + user.id, 2, 86400000);
  } else if (p.action === "broadcast" || p.action === "seller-approved") {
    await requireAdmin(req);
    if (!sameSecret(p.token, process.env.ADMIN_PUSH_TOKEN || "")) throw new HttpError(401, "La clave de avisos no es correcta.");
  } else {
    throw new HttpError(400, "Acción no válida.");
  }

  // Los datos se revisan antes de tocar la base o enviar nada.
  const subs = q => q.then(({ data, error }) => { if (error) throw new Error(error.message); return data || []; });
  const all = () => {
    if (!SB_KEY) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY");
    if (!vapidReady()) throw new Error("Faltan las llaves VAPID");
    return sb().from("push_subscriptions").select("*");
  };
  const icon = "icons/icon-192.png";

  if (p.action === "event") {
    const rows = await subs(all().contains("topics", ["admin"]));
    await sendTo(rows, { title: "Nueva vendedora en Alquimia ✨", body: "Alguien acaba de registrarse. Revísala para aprobarla.", url: "admin.html", icon, tag: p.type });
    return { ok: true };
  }

  if (p.action === "broadcast") {
    const topic = String(p.topic || "general");
    if (!/^[a-z0-9_-]{1,40}$/i.test(topic)) throw new HttpError(400, "Tema no válido.");
    const title = String(p.title || "Alquimia").slice(0, 100);
    const body = String(p.body || "").slice(0, 300);
    const url = ownUrl(p.url, "index.html");
    const q = all();
    const rows = await subs(topic === "all" ? q : q.contains("topics", [topic]));
    return sendTo(rows, { title, body, url, icon, tag: "broadcast-" + topic });
  }

  const sellerId = String(p.sellerId || "");
  if (!/^[\w-]{1,64}$/.test(sellerId)) throw new HttpError(400, "Perfil no válido.");
  const title = String(p.title || "¡Tu perfil ya está en Alquimia! ✨").slice(0, 100);
  const body = String(p.body || "Tu perfil fue aprobado y ya es visible para toda la comunidad.").slice(0, 300);
  const url = ownUrl(p.url, "profile.html?id=" + sellerId);
  const rows = await subs(all().eq("seller_id", sellerId));
  return sendTo(rows, { title, body, url, icon, tag: "approved" });
});

export const config = { path: "/api/push-send" };
