/* Alquimia — Asistente de IA (modelo OPEN SOURCE)
   Una sola acción, "admin": el asesor (CEO/CFO) del panel de Mónica.
   Las ayudas para creadoras se retiraron el 22/12/2026, al cerrar los perfiles.

   Usa un modelo de código abierto (por defecto GPT-OSS 120B vía Groq, que es
   GRATIS y muy rápido). Como habla el formato estándar "OpenAI-compatible",
   puedes cambiar a otro proveedor open source (OpenRouter, Mistral, Together,
   tu propio servidor…) SOLO cambiando variables de entorno, sin tocar el código.

   Variables de entorno (Netlify → Project configuration → Environment variables):
     · AI_API_KEY   (obligatoria) — tu llave del proveedor (p. ej. la de Groq, gratis)
     · AI_BASE_URL  (opcional)    — por defecto https://api.groq.com/openai/v1
     · AI_MODEL     (opcional)    — por defecto openai/gpt-oss-120b
   La llave NUNCA va en el código.

   Protección: solo desde la web, con límite por IP y con la cuenta de Mónica.
*/

import { secure, checkOrigin, readJson, limit, requireAdmin, HttpError } from "../lib/seguridad.mjs";

const BASE = (process.env.AI_BASE_URL || "https://api.groq.com/openai/v1").replace(/\/$/, "");
const MODEL = process.env.AI_MODEL || "openai/gpt-oss-120b";

async function call(system, messages, maxTokens) {
  const body = {
    model: MODEL,
    max_tokens: maxTokens || 700,
    temperature: 0.6,
    messages: [{ role: "system", content: system }].concat(messages || [])
  };
  // GPT-OSS razona antes de responder y eso gasta tokens: poco razonamiento y margen extra.
  if (MODEL.includes("gpt-oss")) {
    body.reasoning_effort = "low";
    body.max_tokens += 1000;
  }
  const res = await fetch(BASE + "/chat/completions", {
    method: "POST",
    headers: { "Authorization": "Bearer " + process.env.AI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25000)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("Proveedor de IA " + res.status + ": " + JSON.stringify(data.error || ""));
  return (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "";
}

function clip(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n) : s; }

async function admin(p) {
  const lang = p.lang === "en" ? "en" : "es";
  const role = (p.role === "ceo" || p.role === "cfo") ? p.role : "both";
  const section = clip(p.section, 40);
  const context = clip(p.context, 2500);
  const question = clip(p.question, 800);
  const roleEs = role === "ceo"
    ? "Respondes con la voz del CEO: visión, estrategia, crecimiento, prioridades, comunidad, posicionamiento."
    : role === "cfo"
      ? "Respondes con la voz del CFO: finanzas, números, márgenes, costos, caja, impuestos, riesgos."
      : "Respondes como un equipo de CEO y CFO: primero la mirada estratégica (CEO) y luego la financiera (CFO), bien diferenciadas.";
  const roleEn = role === "ceo"
    ? "You answer in the CEO's voice: vision, strategy, growth, priorities, community, positioning."
    : role === "cfo"
      ? "You answer in the CFO's voice: finance, numbers, margins, costs, cash, taxes, risk."
      : "You answer as a CEO + CFO team: first the strategic view (CEO), then the financial one (CFO), clearly separated.";
  const sys = lang === "en"
    ? "You are the executive team (CEO + CFO) of Alquimia, a marketplace for conscious entrepreneurs. " + roleEn + " You help Mónica (the founder) read her admin dashboard and, crucially, ORGANIZE information into the right place. Dashboard sections: Resumen, Vendedoras, Ventas, Gastos, Impuestos, Facturación, Marketing. When she gives a piece of info or a question, tell her which section it belongs to and what to do. Be concrete, actionable, honest. You are NOT giving binding legal/tax advice; recommend a professional when relevant. Concise. Plain text, no markdown headers."
    : "Eres el equipo directivo (CEO + CFO) de Alquimia, un marketplace de emprendedores conscientes. " + roleEs + " Ayudas a Mónica (la fundadora) a leer su panel de administración y, sobre todo, a ORGANIZAR la información en el lugar adecuado. Secciones del panel: Resumen, Vendedoras, Ventas, Gastos, Impuestos, Facturación, Marketing. Cuando te dé un dato o una pregunta, dile a qué sección pertenece y qué hacer. Sé concreto, accionable y honesto. NO das asesoría legal/fiscal vinculante; recomienda validar con un profesional cuando aplique. Conciso. Texto plano, sin encabezados markdown.";
  const u = (lang === "en" ? "Current section: " : "Sección actual: ") + (section || "—") + "\n"
    + (lang === "en" ? "Dashboard data:\n" : "Datos del panel:\n") + (context || "—") + "\n\n"
    + (lang === "en" ? "Mónica asks: " : "Mónica pregunta: ") + (question || (lang === "en" ? "What should I focus on?" : "¿En qué debería enfocarme?"));
  const text = await call(sys, [{ role: "user", content: u }], 700);
  return { reply: clip(text, 2000) };
}

export default secure("ai", async (req, context) => {
  checkOrigin(req);
  limit("ai:" + context.ip, 60, 3600000);
  const p = await readJson(req, 64 * 1024);
  if (p.action !== "admin") throw new HttpError(400, "Acción no válida.");
  await requireAdmin(req);
  if (!process.env.AI_API_KEY) throw new Error("Falta AI_API_KEY");
  return admin(p);
});

export const config = {
  path: "/api/ai",
  rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
