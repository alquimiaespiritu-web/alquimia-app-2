/* Alquimia — correo de bienvenida al newsletter.
   Netlify ejecuta esta función sola cada vez que acepta un formulario (el nombre del archivo
   es el que la conecta) y no deja llamarla desde fuera. Lo que cae en spam no llega aquí.

   Solo actúa con el formulario "newsletter" (portada y Tienda):
   1) guarda a la persona en los contactos de Resend, para poder mandarle el newsletter;
   2) le envía la bienvenida, en español o inglés. Como máximo una al día por correo.

   Env: RESEND_API_KEY (secreta, solo en Netlify). */

import { createHash } from "node:crypto";
import { isEmail, plain } from "../lib/seguridad.mjs";

const API = "https://api.resend.com";
const FROM = "Alquimia Soy <hola@alquimiasoy.com>";
const REPLY = "alquimiaespiritu@gmail.com";
const SITE = "https://alquimiasoy.com";

const TXT = {
  es: {
    subject: "Te damos la bienvenida a Alquimia Soy",
    hi: n => n ? `Hola, ${n}:` : "Hola:",
    body: [
      "Gracias por unirte. Ya estás en nuestra lista.",
      "Estamos preparando una tienda de herramientas para rituales, elegidas con intención. Serás de las primeras personas en saber cuándo abre, y te escribiremos con novedades, descuentos e ideas para tus rituales.",
      "Mientras tanto, puedes elegir una intención y ver qué puede acompañar tu ritual."
    ],
    button: "Dar el Primer Paso",
    bye: "Con cariño,\nAlquimia Soy",
    why: "Recibes este correo porque alguien inscribió esta dirección en alquimiasoy.com.",
    out: "Si no fuiste tú o quieres darte de baja, responde con la palabra BAJA.",
    privacy: "Política de privacidad", unsub: "Baja"
  },
  en: {
    subject: "Welcome to Alquimia Soy",
    hi: n => n ? `Hello, ${n}:` : "Hello:",
    body: [
      "Thank you for joining. You are now on our list.",
      "We are preparing a shop of tools for rituals, chosen with intention. You will be among the first to know when it opens, and we will write to you with news, discounts and ideas for your rituals.",
      "In the meantime, you can choose an intention and see what could accompany your ritual."
    ],
    button: "Take the First Step",
    bye: "With love,\nAlquimia Soy",
    why: "You are receiving this email because someone signed up this address at alquimiasoy.com.",
    out: "If it was not you or you want to unsubscribe, reply with the word UNSUBSCRIBE.",
    privacy: "Privacy policy", unsub: "Unsubscribe"
  }
};
const esc = s => s.replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

export function welcome(name, lang) {
  const t = TXT[lang] || TXT.es, link = SITE + "/primer-paso.html", priv = SITE + "/privacidad.html";
  const p = s => `<p style="margin:0 0 16px">${esc(s)}</p>`;
  const html = `<!DOCTYPE html><html lang="${lang === "en" ? "en" : "es"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(t.subject)}</title></head>
<body style="margin:0;padding:0;background:#F1E7D4"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1E7D4"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FBF5EA;border:1px solid #E4D7BF;border-radius:18px;overflow:hidden">
<tr><td align="center" style="background:#2A1638;padding:28px 24px"><img src="${SITE}/icons/icon-192.png" width="72" height="72" alt="" style="display:block;border-radius:16px;margin:0 auto 12px"><span style="font-family:Georgia,serif;font-size:19px;letter-spacing:4px;color:#E0C385">ALQUIMIA SOY</span></td></tr>
<tr><td style="padding:32px 30px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.65;color:#41313F">
<p style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#4B244A">${esc(t.hi(name))}</p>${t.body.map(p).join("")}
<p style="margin:26px 0;text-align:center"><a href="${link}" style="display:inline-block;background:#7A4E9B;color:#ffffff;text-decoration:none;font-weight:bold;border-radius:999px;padding:14px 28px">${esc(t.button)}</a></p>
<p style="margin:0">${esc(t.bye).replace("\n", "<br>")}</p></td></tr>
<tr><td style="padding:18px 30px 26px;border-top:1px solid #E4D7BF;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#6F5F69">${esc(t.why)} ${esc(t.out)} <a href="${priv}" style="color:#6B4289">${esc(t.privacy)}</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = [t.hi(name), ...t.body, t.button + ": " + link, t.bye, t.why + " " + t.out, t.privacy + ": " + priv].join("\n\n");
  return { subject: t.subject, html, text, headers: { "List-Unsubscribe": `<mailto:${REPLY}?subject=${t.unsub}>` } };
}

async function api(path, body, method = "POST", extra = {}) {
  const res = await fetch(API + path, {
    method, headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json", ...extra },
    body: JSON.stringify(body), signal: AbortSignal.timeout(8000)
  });
  return { ok: res.ok, status: res.status, text: res.ok ? "" : (await res.text()).slice(0, 300) };
}

const done = (status = 200) => new Response(null, { status });

export default async req => {
  let payload;
  try { payload = (await req.json()).payload; } catch (e) { return done(400); }
  if (!payload || payload.form_name !== "newsletter") return done(); // los demás formularios solo avisan a Alquimia
  const d = payload.data || {};
  const email = String(d.email || "").trim().toLowerCase();
  if (!isEmail(email) || d.acepto !== "si") return done();
  if (!process.env.RESEND_API_KEY) { console.error("bienvenida: falta RESEND_API_KEY"); return done(500); }

  const name = plain(d.nombre, 40).split(" ")[0], lang = d.idioma === "en" ? "en" : "es";
  try { // si falla la lista, la bienvenida sale igual
    const contact = { first_name: name, unsubscribed: false };
    let c = await api("/contacts", { email, ...contact });
    if (!c.ok) c = await api("/contacts/" + encodeURIComponent(email), contact, "PATCH");
    if (!c.ok) console.error("bienvenida, contacto:", c.status, c.text);
  } catch (e) { console.error("bienvenida, contacto:", e.message); }

  try {
    const key = "bienvenida-" + createHash("sha256").update(email).digest("hex").slice(0, 40);
    const r = await api("/emails", { from: FROM, to: [email], reply_to: REPLY, ...welcome(name, lang) }, "POST", { "Idempotency-Key": key });
    if (r.ok || r.status === 409) return done(); // 409: ya la recibió hoy
    console.error("bienvenida, envío:", r.status, r.text);
  } catch (e) { console.error("bienvenida, envío:", e.message); }
  return done(500);
};
