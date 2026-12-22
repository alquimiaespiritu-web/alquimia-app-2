/* Alquimia — correos automáticos de los formularios.
   Netlify ejecuta esta función sola cada vez que acepta un formulario (el nombre del archivo
   es el que la conecta) y no deja llamarla desde fuera. Lo que cae en spam no llega aquí.

   · "newsletter" (portada y Tienda): guarda a la persona en los contactos de Resend, para
     poder mandarle el newsletter, y le envía la bienvenida.
   · "trabaja" (proveedoras y marcas): confirma a la persona que llegó su propuesta y le manda
     a Alquimia los datos. No la apunta al newsletter, porque no lo ha pedido.
   Cada persona recibe como máximo un correo de cada tipo al día, en español o inglés.

   Env: RESEND_API_KEY (secreta, solo en Netlify). */

import { createHash } from "node:crypto";
import { isEmail, plain } from "../lib/seguridad.mjs";

const API = "https://api.resend.com";
const FROM = "Alquimia Soy <info@alquimiasoy.com>";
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
const TRABAJA = {
  es: {
    subject: "Recibimos tu propuesta | Alquimia Soy",
    hi: TXT.es.hi,
    body: [
      "Gracias por escribirnos. Tu propuesta ya nos llegó.",
      "Leemos cada una con calma para ver si encaja con lo que estamos preparando en la tienda. Te escribiremos a este correo con una respuesta.",
      "Si quieres enviarnos fotos, un catálogo o contarnos algo más, responde a este mensaje."
    ],
    button: "Conocer Alquimia Soy", path: "/",
    bye: TXT.es.bye,
    why: "Recibes este correo porque alguien envió una propuesta con esta dirección en alquimiasoy.com.",
    out: "Si no fuiste tú, responde y borramos los datos.",
    privacy: TXT.es.privacy
  },
  en: {
    subject: "We received your proposal | Alquimia Soy",
    hi: TXT.en.hi,
    body: [
      "Thank you for writing to us. Your proposal has reached us.",
      "We read each one calmly to see whether it fits what we are preparing in the shop. We will write to this address with an answer.",
      "If you would like to send us photos, a catalogue or tell us more, just reply to this message."
    ],
    button: "Discover Alquimia Soy", path: "/",
    bye: TXT.en.bye,
    why: "You are receiving this email because someone sent a proposal with this address at alquimiasoy.com.",
    out: "If it was not you, reply and we will delete the details.",
    privacy: TXT.en.privacy
  }
};
const esc = s => s.replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

export function letter(texts, name, lang) {
  const t = texts[lang] || texts.es, link = SITE + (t.path || "/primer-paso.html"), priv = SITE + "/privacidad.html";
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
  return { subject: t.subject, html, text, ...(t.unsub && { headers: { "List-Unsubscribe": `<mailto:${REPLY}?subject=${t.unsub}>` } }) };
}
export const welcome = (name, lang) => letter(TXT, name, lang);
export const received = (name, lang) => letter(TRABAJA, name, lang);

// Aviso para Alquimia. Es texto simple, para que nada de lo que escriban pueda ejecutarse.
export function notice(d, email) {
  const line = (v, max) => String(Array.isArray(v) ? v.join(", ") : v || "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) || "-";
  return {
    subject: "Nueva propuesta: " + (plain(d.marca, 60) || plain(d.nombre, 60) || "proveedora"),
    text: [
      "Nombre: " + line(d.nombre, 80), "Marca o taller: " + line(d.marca, 80), "Correo: " + email, "País: " + line(d.pais, 60),
      "Qué crea: " + line(d["categorias[]"] || d.categorias, 200), "Instagram o web: " + line(d.web, 200), "",
      "Mensaje:", String(d.mensaje || "-").slice(0, 2000), "",
      "---", "Al responder a este correo le escribes a esta persona. Ya recibió la confirmación automática.",
      "Abre su web solo si te parece de confianza."
    ].join("\n")
  };
}

async function api(path, body, method = "POST", extra = {}) {
  const res = await fetch(API + path, {
    method, headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json", ...extra },
    body: JSON.stringify(body), signal: AbortSignal.timeout(8000)
  });
  return { ok: res.ok, status: res.status, text: res.ok ? "" : (await res.text()).slice(0, 300) };
}

// Envía un correo. La clave evita repetirlo durante 24 horas.
async function send(kind, unique, mail) {
  try {
    const key = kind + "-" + createHash("sha256").update(unique).digest("hex").slice(0, 40);
    const r = await api("/emails", { from: FROM, reply_to: REPLY, ...mail }, "POST", { "Idempotency-Key": key });
    if (r.ok || r.status === 409) return true; // 409: ya se envió hoy
    console.error(kind + ", envío:", r.status, r.text);
  } catch (e) { console.error(kind + ", envío:", e.message); }
  return false;
}

async function saveContact(email, name) { // si falla la lista, la bienvenida sale igual
  try {
    const contact = { first_name: name, unsubscribed: false };
    let c = await api("/contacts", { email, ...contact });
    if (!c.ok) c = await api("/contacts/" + encodeURIComponent(email), contact, "PATCH");
    if (!c.ok) console.error("bienvenida, contacto:", c.status, c.text);
  } catch (e) { console.error("bienvenida, contacto:", e.message); }
}

const done = (status = 200) => new Response(null, { status });

export default async req => {
  let payload;
  try { payload = (await req.json()).payload; } catch (e) { return done(400); }
  const form = payload && payload.form_name;
  if (form !== "newsletter" && form !== "trabaja") return done();
  const d = payload.data || {};
  const email = String(d.email || "").trim().toLowerCase();
  if (!isEmail(email) || (form === "newsletter" && d.acepto !== "si")) return done();
  if (!process.env.RESEND_API_KEY) { console.error(form + ": falta RESEND_API_KEY"); return done(500); }
  const name = plain(d.nombre, 40).split(" ")[0], lang = d.idioma === "en" ? "en" : "es";

  if (form === "newsletter") {
    await saveContact(email, name);
    return done(await send("bienvenida", email, { to: [email], ...welcome(name, lang) }) ? 200 : 500);
  }
  const n = notice(d, email);
  const sent = await Promise.all([ // si uno falla, el otro sale igual
    send("propuesta", email, { to: [email], ...received(name, lang) }),
    send("aviso-propuesta", email + n.subject + n.text, { to: [REPLY], ...n, reply_to: email })
  ]);
  return done(sent.every(Boolean) ? 200 : 500);
};
