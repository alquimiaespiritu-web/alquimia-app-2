/* Alquimia — sube una imagen de la comunidad.
   Solo miembros con el correo confirmado. Revisa el contenido real, quita los datos ocultos,
   le pone nombre el servidor y la guarda en la carpeta privada "comunidad" de Supabase.
   El navegador no puede subir directamente (ver las reglas de storage.objects).

   Variable de entorno: SUPABASE_SERVICE_ROLE_KEY (secreta, ya se usa para las notificaciones). */

import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { secure, checkOrigin, limit, requireVerifiedUser, HttpError } from "../lib/seguridad.mjs";
import { cleanImage } from "../lib/imagen.mjs";

const SB_URL = "https://cxmpypestxedhwymxsdl.supabase.co";
const MAX_BYTES = 4 * 1024 * 1024;
const PER_DAY = 20;

export default secure("comunidad-imagen", async (req, context) => {
  checkOrigin(req);
  limit("img:" + context.ip, 60, 3600000);
  if (!/^image\/(jpeg|png|webp|gif)$/i.test(req.headers.get("content-type") || "")) throw new HttpError(415, "Formato no válido.");
  if (Number(req.headers.get("content-length") || 0) > MAX_BYTES) throw new HttpError(413, "La imagen pesa demasiado.");
  const user = await requireVerifiedUser(req);
  limit("img:" + user.id, 10, 600000);

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY");
  const sb = createClient(SB_URL, key, { auth: { persistSession: false } });
  const { data: member, error } = await sb.from("com_miembros").select("bloqueado").eq("user_id", user.id).maybeSingle();
  if (error) throw new Error("com_miembros: " + error.message);
  if (!member || member.bloqueado) throw new HttpError(403, "Solo para miembros de la comunidad.");

  const raw = await req.arrayBuffer();
  if (raw.byteLength > MAX_BYTES) throw new HttpError(413, "La imagen pesa demasiado.");
  const img = cleanImage(raw);
  if (!img) throw new HttpError(415, "Formato no válido.");

  const bucket = sb.storage.from("comunidad");
  const recent = await bucket.list(user.id, { limit: PER_DAY, sortBy: { column: "created_at", order: "desc" } });
  if (recent.error) throw new Error("listar: " + recent.error.message);
  if (recent.data.length >= PER_DAY && Date.parse(recent.data[PER_DAY - 1].created_at) > Date.now() - 86400000) {
    throw new HttpError(429, "Llegaste al máximo de imágenes por hoy.");
  }
  const path = user.id + "/" + randomUUID() + "." + img.ext;
  const up = await bucket.upload(path, img.data, { contentType: img.type, cacheControl: "3600", upsert: false });
  if (up.error) throw new Error("subir: " + up.error.message);
  return { path };
});

export const config = { path: "/api/comunidad-imagen" };
