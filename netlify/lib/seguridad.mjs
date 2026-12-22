/* Alquimia — comprobaciones de seguridad que comparten las funciones del servidor.

   Orden en cada función: método y origen → límite de intentos → tamaño y formato
   → sesión (si hace falta) → datos. Lo que falla se responde con un mensaje corto;
   el detalle técnico queda solo en el registro de Netlify, nunca en la respuesta. */

import { createHash, timingSafeEqual } from "node:crypto";

const SB_URL = "https://cxmpypestxedhwymxsdl.supabase.co";
const SB_KEY = "sb_publishable_yCJOMWSvHdNlCk1EWk_MbA_WWqMBQcp"; // pública: es la misma del navegador
const ADMIN_EMAILS = ["alquimiaespiritu@gmail.com"]; // la misma cuenta que usa admin.html
const SITE_ORIGINS = ["https://alquimiasoy.com", "https://www.alquimiasoy.com"];

// Error con un mensaje que sí se le puede mostrar a la persona.
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
}

// Envuelve una función: los errores inesperados no revelan detalles internos.
export function secure(name, run) {
  return async (req, context) => {
    try {
      return json(200, await run(req, context || {}));
    } catch (e) {
      if (e instanceof HttpError) return json(e.status, { error: e.message });
      console.error(name + ":", e);
      return json(500, { error: "No se pudo completar. Inténtalo de nuevo más tarde." });
    }
  };
}

// Solo POST y solo desde la propia web.
export function checkOrigin(req) {
  if (req.method !== "POST") throw new HttpError(405, "Método no permitido.");
  const origin = req.headers.get("origin") || "";
  const own = new URL(req.url).origin; // vistas previas de Netlify y pruebas locales
  if (origin !== own && !SITE_ORIGINS.includes(origin)) throw new HttpError(403, "Origen no permitido.");
}

export async function readJson(req, maxBytes) {
  if (!/^application\/json\b/i.test(req.headers.get("content-type") || "")) throw new HttpError(415, "Formato no válido.");
  if (Number(req.headers.get("content-length") || 0) > maxBytes) throw new HttpError(413, "Demasiados datos.");
  const raw = await req.text();
  if (Buffer.byteLength(raw) > maxBytes) throw new HttpError(413, "Demasiados datos.");
  let data;
  try { data = JSON.parse(raw); } catch (e) { throw new HttpError(400, "Datos no válidos."); }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new HttpError(400, "Datos no válidos.");
  return data;
}

/* Límite de intentos en memoria. Cada copia de la función lleva su propia cuenta, así
   que es un freno extra: el límite firme es el "rateLimit" de Netlify (el plan gratis
   permite 2 por proyecto; los usan ai y resend-welcome). */
const hits = new Map();
export function limit(key, max, windowMs) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until <= now) hits.delete(k);
  let h = hits.get(key);
  if (!h || h.until <= now) { h = { n: 0, until: now + windowMs }; hits.set(key, h); }
  h.n++;
  if (h.n > max) throw new HttpError(429, "Demasiados intentos. Espera un poco y vuelve a probar.");
}

// Pregunta a Supabase de quién es la sesión. No se confía en nada que diga el navegador.
export async function requireUser(req) {
  const m = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/.exec(req.headers.get("authorization") || "");
  if (!m) throw new HttpError(401, "Inicia sesión para continuar.");
  const res = await fetch(SB_URL + "/auth/v1/user", {
    headers: { apikey: SB_KEY, Authorization: "Bearer " + m[1] },
    signal: AbortSignal.timeout(8000)
  });
  if (res.status >= 500) throw new Error("Supabase respondió " + res.status);
  if (!res.ok) throw new HttpError(401, "Tu sesión venció. Vuelve a entrar.");
  const user = await res.json();
  if (!user || !user.id || !user.email) throw new HttpError(401, "Inicia sesión para continuar.");
  // Supabase ya validó la firma, así que su contenido es de fiar.
  let amr = [];
  try { amr = JSON.parse(Buffer.from(m[1].split(".")[1], "base64url").toString("utf8")).amr || []; } catch (e) {}
  const byCode = Array.isArray(amr) && amr.some(a => (a && a.method ? a.method : a) === "otp");
  return { id: user.id, email: String(user.email).toLowerCase(), byCode };
}

/* En este proyecto Supabase da sesión al registrarse con clave SIN confirmar el correo:
   cualquiera podría abrir una cuenta con el email de otra persona. Entrar con el código
   que llega por email sí demuestra que el buzón es suyo. */
export async function requireVerifiedUser(req) {
  const user = await requireUser(req);
  if (!user.byCode) throw new HttpError(403, "Primero confirma tu correo con el código.");
  return user;
}

export async function requireAdmin(req) {
  const user = await requireUser(req);
  if (!ADMIN_EMAILS.includes(user.email)) throw new HttpError(403, "No autorizado.");
  return user;
}

export function sameSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const h = s => createHash("sha256").update(s).digest();
  return timingSafeEqual(h(a), h(b));
}

export function isEmail(s) {
  return typeof s === "string" && s.length <= 254 && /^[^\s@<>"',;:()\\]+@[^\s@<>"',;:()\\]+\.[a-z]{2,}$/i.test(s);
}

// Texto corto, en una línea y sin etiquetas ni enlaces, apto para meter en un correo.
export function plain(s, max) {
  if (typeof s !== "string") return "";
  return s.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ")
    .replace(/(?:https?:|www\.)\S*/gi, " ")
    .replace(/\b[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}(?:\/\S*)?/gi, " ")
    .replace(/[<>{}]/g, "")
    .replace(/\s+/g, " ").trim().slice(0, max);
}
