/* ============================================================
   COMUNIDAD — cuentas con código por correo, muro y preguntas.
   Los permisos los decide la base de datos (COMUNIDAD-supabase.sql), no esta
   página: esconder un botón aquí es solo comodidad.
   Todo lo que escriben las personas pasa por esc() antes de mostrarse.
   Los textos van en los dos idiomas con T('español','inglés').
   ============================================================ */
(function () {
  'use strict';
  var SB_URL = 'https://cxmpypestxedhwymxsdl.supabase.co';
  var SB_KEY = 'sb_publishable_yCJOMWSvHdNlCk1EWk_MbA_WWqMBQcp'; // pública por diseño
  var ADMIN = 'alquimiaespiritu@gmail.com'; // solo para mostrar botones
  var EMO = ['💜', '✨', '🌙', '🔮', '🕯️', '🌿', '🌸', '🔥', '🤍', '🙏', '🫂', '😊', '😂', '🥹', '😍', '🤔', '👏', '🎉'];
  var TEMAS = { Cuerpo: 'Body', Mente: 'Mind', Alma: 'Soul', Tierra: 'Earth', Comunidad: 'Community' };
  var PAG = 15, MAX = 4 * 1024 * 1024;

  var puerta = document.getElementById('com-puerta'), app = document.getElementById('com-app'), visita = document.getElementById('com-visita');
  if (!puerta || !app) return;
  var en = document.documentElement.lang === 'en';
  function T(es, ing) { return en ? ing : es; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(s, r) { return (r || document).querySelector(s); }

  var sb, yo = null, correo = '', admin = false, tab = 'muro', gente = {}, posts = [], mas = false, archivo = null, vuelta = 0;

  function aviso(t) {
    var a = $('.com-aviso') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'com-aviso' }));
    a.setAttribute('role', 'status'); a.setAttribute('data-notrad', ''); a.textContent = t; a.hidden = false;
    clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.hidden = true; }, 5000);
  }
  function explica(e) {
    var m = String((e && e.message) || '');
    if (/com_limite/.test(m) || (e && (e.status === 429 || e.code === '429'))) return T('Vas muy rápido. Espera un poco y vuelve a intentarlo.', 'You are going very fast. Wait a little and try again.');
    if (/fetch|network/i.test(m)) return T('No hay conexión. Revisa tu internet.', 'No connection. Check your internet.');
    return T('No se pudo hacer. Inténtalo de nuevo.', 'That did not work. Please try again.');
  }
  async function ok(q) { var r = await q; if (r.error) throw r.error; return r.data; }

  /* ---------- Entrar ---------- */
  function verPuerta(h) { app.hidden = true; visita.hidden = false; puerta.innerHTML = h; }
  function pideCorreo(err) {
    verPuerta('<h2>' + T('Entra o crea tu cuenta', 'Sign in or create your account') + '</h2><p>' + T('Escribe tu correo y te mandamos un código. No necesitas contraseña.', 'Enter your email and we will send you a code. You do not need a password.') + '</p>' +
      '<form class="com-f" data-f="correo"><label>' + T('Correo', 'Email') + '<input type="email" name="email" required maxlength="120" autocomplete="email" value="' + esc(correo) + '"></label>' +
      '<p class="com-error" role="alert"' + (err ? '' : ' hidden') + '>' + esc(err) + '</p><button class="btn btn-amatista">' + T('Enviarme el código', 'Send me the code') + '</button></form>');
  }
  function pideCodigo(err) {
    verPuerta('<h2>' + T('Revisa tu correo', 'Check your email') + '</h2><p>' + T('Mandamos un código a', 'We sent a code to') + ' <b>' + esc(correo) + '</b>. ' + T('Puede tardar un minuto; mira también en spam.', 'It can take a minute; check your spam folder too.') + '</p>' +
      '<form class="com-f" data-f="codigo"><label>' + T('Código', 'Code') + '<input class="com-cod" name="codigo" required inputmode="numeric" pattern="[0-9 ]{6,12}" maxlength="12" autocomplete="one-time-code"></label>' +
      '<p class="com-error" role="alert"' + (err ? '' : ' hidden') + '>' + esc(err) + '</p><button class="btn btn-amatista">' + T('Entrar', 'Sign in') + '</button></form>' +
      '<button class="com-link" data-a="otro">' + T('Usar otro correo o pedir otro código', 'Use another email or request a new code') + '</button>');
    $('.com-cod').focus();
  }
  function pideNombre() {
    verPuerta('<h2>' + T('¿Cómo quieres que te llamen?', 'What should we call you?') + '</h2><p>' + T('Las demás personas verán tu nombre, nunca tu correo.', 'Other members will see your name, never your email.') + '</p>' +
      '<form class="com-f" data-f="unirse"><label>' + T('Nombre', 'Name') + '<input name="nombre" required minlength="2" maxlength="40" autocomplete="given-name"></label>' +
      '<label class="check"><input type="checkbox" required><span>' + T('Tengo 18 años o más y acepto las', 'I am 18 or older and I accept the') + ' <a href="#normas">' + T('normas de la comunidad', 'community rules') + '</a>.</span></label>' +
      '<label class="check"><input type="checkbox" required><span>' + T('Acepto que Alquimia guarde lo que publique, aunque hable de mis creencias o de cómo me siento, y lo muestre a los demás miembros.', 'I agree that Alquimia stores what I post, even if it is about my beliefs or how I feel, and shows it to other members.') + ' <a href="privacidad.html" target="_blank" rel="noopener">' + T('Política de privacidad', 'Privacy policy') + '</a></span></label>' +
      '<button class="btn btn-amatista">' + T('Unirme a la comunidad', 'Join the community') + '</button></form><button class="com-link" data-a="salir">' + T('Salir', 'Sign out') + '</button>');
  }
  function mensaje(t, p, salir) { verPuerta('<h2>' + t + '</h2><p>' + p + '</p>' + (salir ? '<button class="com-link" data-a="salir">' + T('Salir', 'Sign out') + '</button>' : '')); }

  async function entrar() {
    var s = (await sb.auth.getSession()).data.session;
    if (!s) return pideCorreo();
    var r = await sb.rpc('com_mi_estado');
    if (r.error) {
      if (r.status === 401) { await sb.auth.signOut({ scope: 'local' }); return pideCorreo(); }
      return mensaje(T('La comunidad no está disponible ahora', 'The community is not available right now'), T('Vuelve a intentarlo en un rato.', 'Please try again in a while.'));
    }
    if (r.data === 'sin_codigo') { correo = s.user.email || ''; return pideCorreo(T('Por seguridad, confirma tu correo con un código.', 'For security, confirm your email with a code.')); }
    if (r.data === 'nuevo') return pideNombre();
    if (r.data === 'bloqueado') return mensaje(T('Tu acceso está en pausa', 'Your access is paused'), T('Escríbenos a alquimiaespiritu@gmail.com y lo revisamos.', 'Write to alquimiaespiritu@gmail.com and we will review it.'), true);
    yo = s.user.id; admin = s.user.email === ADMIN;
    await cargaGente([yo]);
    visita.hidden = true; app.hidden = false; marco(); await abre('muro');
    latido(); if (!entrar.t) entrar.t = setInterval(function () { if (!document.hidden && yo) latido(); }, 60000);
  }

  /* ---------- Datos ---------- */
  async function cargaGente(ids) {
    ids = ids.filter(function (i, n) { return !gente[i] && ids.indexOf(i) === n; });
    if (ids.length) (await ok(sb.from('com_miembros').select('user_id,nombre,sobre,lugar,visto_at').in('user_id', ids))).forEach(function (g) { gente[g.user_id] = g; });
  }
  async function completa(ps) {
    if (!ps.length) return ps;
    var ids = ps.map(function (p) { return p.id; }), fotos = ps.filter(function (p) { return p.imagen; }).map(function (p) { return p.imagen; });
    var r = await Promise.all([
      ok(sb.from('com_respuestas').select('id,publicacion,autor,texto,creado_at').in('publicacion', ids).order('id')),
      ok(sb.from('com_reacciones').select('publicacion,autor,emoji').in('publicacion', ids)),
      fotos.length ? sb.storage.from('comunidad').createSignedUrls(fotos, 3600) : { data: [] }
    ]);
    ps.forEach(function (p) {
      p.resp = r[0].filter(function (x) { return x.publicacion === p.id; });
      p.reac = r[1].filter(function (x) { return x.publicacion === p.id; });
      var f = (r[2].data || []).find(function (x) { return x.path === p.imagen; });
      p.url = p.imagen && f && f.signedUrl;
    });
    await cargaGente(ps.concat(r[0]).map(function (x) { return x.autor; }));
    return ps;
  }
  async function trae(antes) {
    var q = sb.from('com_publicaciones').select('id,autor,tipo,tema,texto,imagen,creado_at').eq('tipo', tab === 'preguntas' ? 'pregunta' : 'muro').order('id', { ascending: false }).limit(PAG + 1);
    if (antes) q = q.lt('id', antes);
    var ps = await ok(q); mas = ps.length > PAG;
    return completa(ps.slice(0, PAG));
  }
  async function refresca(id) {
    var i = posts.findIndex(function (p) { return p.id === id; }); if (i < 0) return;
    var ab = posts[i].ab; await completa([posts[i]]); posts[i].ab = ab;
    var el = $('[data-post="' + id + '"]'); if (el) el.outerHTML = post(posts[i]);
  }

  /* ---------- Dibujar ---------- */
  function hace(f) {
    var s = (new Date(f) - Date.now()) / 1000, a = Math.abs(s), r = new Intl.RelativeTimeFormat(en ? 'en' : 'es', { numeric: 'auto' });
    if (a < 60) return T('ahora', 'now');
    return a < 3600 ? r.format(Math.round(s / 60), 'minute') : a < 86400 ? r.format(Math.round(s / 3600), 'hour') : a < 2592000 ? r.format(Math.round(s / 86400), 'day') : new Date(f).toLocaleDateString(en ? 'en-GB' : 'es-ES');
  }
  function de(id) { return gente[id] || { nombre: T('Miembro', 'Member'), sobre: '', lugar: '' }; }
  function av(g) { return '<span class="com-av' + (g.visto_at && Date.now() - new Date(g.visto_at) < 180000 ? ' on' : '') + '" aria-hidden="true">' + esc(Array.from(g.nombre.trim())[0].toUpperCase()) + '</span>'; }
  function pers(g, det, fin) { return '<div class="com-pers">' + av(g) + '<div><b>' + esc(g.nombre) + '</b><small>' + det.filter(Boolean).map(esc).join(' · ') + '</small></div>' + (fin || '') + '</div>'; }
  function moderar(tipo, x) {
    var h = x.autor === yo || admin ? '<button class="' + (tipo === 'p' ? 'com-mini' : 'com-link') + '" data-a="borrar" data-t="' + tipo + '" data-id="' + x.id + '">' + T('Borrar', 'Delete') + '</button>' : '';
    if (x.autor !== yo) h += '<button class="' + (tipo === 'p' ? 'com-mini' : 'com-link') + '" data-a="reportar" data-t="' + tipo + '" data-id="' + x.id + '">' + T('Reportar', 'Report') + '</button>';
    if (admin && x.autor !== yo) h += '<button class="' + (tipo === 'p' ? 'com-mini' : 'com-link') + '" data-a="bloquear" data-id="' + esc(x.autor) + '">' + T('Bloquear persona', 'Block person') + '</button>';
    return h;
  }
  function post(p) {
    var g = de(p.autor), n = {};
    p.reac.forEach(function (r) { (n[r.emoji] = n[r.emoji] || []).push(r.autor); });
    var rx = EMO.filter(function (e) { return n[e]; }).map(function (e) { var m = n[e].indexOf(yo) > -1; return '<button class="com-mini' + (m ? ' yo' : '') + '" aria-pressed="' + m + '" data-a="reac" data-e="' + e + '" data-id="' + p.id + '">' + e + ' ' + n[e].length + '</button>'; }).join('');
    return '<article class="post" data-post="' + p.id + '">' + pers(g, [g.sobre, g.lugar, hace(p.creado_at)], p.tema ? '<span class="com-tema">' + esc(en ? TEMAS[p.tema] : p.tema) + '</span>' : '') +
      (p.texto ? '<div class="com-txt">' + esc(p.texto) + '</div>' : '') + (p.url ? '<img class="com-foto" loading="lazy" alt="' + T('Imagen compartida por', 'Image shared by') + ' ' + esc(g.nombre) + '" src="' + esc(p.url) + '">' : '') +
      '<div class="com-pie">' + rx + '<button class="com-mini" data-a="mas" data-id="' + p.id + '" aria-label="' + T('Reaccionar', 'React') + '">😊 +</button><button class="com-mini" data-a="resp" data-id="' + p.id + '" aria-expanded="' + !!p.ab + '">' + T('Responder', 'Reply') + (p.resp.length ? ' (' + p.resp.length + ')' : '') + '</button>' + moderar('p', p) + '</div><div class="com-emojis" hidden></div>' +
      (p.resp.length || p.ab ? '<div class="com-resp">' + (p.ab || p.resp.length < 4 ? p.resp : p.resp.slice(-2)).map(function (r) { var q = de(r.autor); return '<div class="com-pers">' + av(q) + '<div><b>' + esc(q.nombre) + '</b> <small>' + esc(hace(r.creado_at)) + '</small><div class="com-txt">' + esc(r.texto) + '</div>' + moderar('r', r) + '</div></div>'; }).join('') +
        (p.ab ? '<form class="com-fila" data-f="resp" data-id="' + p.id + '"><input name="texto" required maxlength="800" autocomplete="off" aria-label="' + T('Tu respuesta', 'Your reply') + '" placeholder="' + T('Escribe una respuesta…', 'Write a reply…') + '"><button class="com-btn-linea">' + T('Enviar', 'Send') + '</button></form>' : '') + '</div>' : '') + '</article>';
  }
  function marco() {
    var t = [['muro', T('Muro', 'Wall')], ['preguntas', T('Preguntas', 'Questions')]]; if (admin) t.push(['reportes', T('Reportes', 'Reports')]);
    app.innerHTML = '<div class="com-barra"><div class="com-tabs" role="tablist">' + t.map(function (x) { return '<button role="tab" data-a="tab" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><button class="com-mini com-yo" data-a="tab" data-t="perfil">' + T('Mi perfil', 'My profile') + '</button></div>' +
      '<div class="com-grid"><div id="com-vista" aria-live="polite"></div><aside class="com-lado"><div class="card"><h3>' + T('En línea ahora', 'Online now') + '</h3><div id="com-online"></div></div><div class="card"><h3>' + T('Nuestros acuerdos', 'Our agreements') + '</h3><ul><li>' + [T('Sin juicios', 'No judgement'), T('Confidencialidad', 'Confidentiality'), T('Escucha real', 'Real listening'), T('Apoyo mutuo', 'Mutual support')].join('</li><li>') + '</li></ul><p style="margin-top:10px"><a class="com-link" href="#normas">' + T('Ver las normas', 'See the rules') + '</a></p></div></aside></div>';
  }
  function caja() {
    var q = tab === 'preguntas', ph = q ? T('Escribe tu pregunta…', 'Write your question…') : T('¿Qué quieres compartir hoy?', 'What would you like to share today?');
    return '<form class="card com-caja" data-f="publicar"><textarea name="texto" maxlength="1500" aria-label="' + ph + '" placeholder="' + ph + '"' + (q ? ' required' : '') + '></textarea><div class="com-previa" hidden></div><div class="com-emojis" hidden></div><div class="com-pie"><button type="button" class="com-mini" data-a="foto">' + T('Imagen o GIF', 'Image or GIF') + '</button><button type="button" class="com-mini" data-a="emoji">' + T('Emoji', 'Emoji') + '</button>' +
      (q ? '<select name="tema" aria-label="' + T('Tema', 'Topic') + '">' + Object.keys(TEMAS).map(function (k) { return '<option value="' + k + '">' + (en ? TEMAS[k] : k) + '</option>'; }).join('') + '</select>' : '') + '<button class="btn btn-amatista">' + (q ? T('Preguntar', 'Ask') : T('Publicar', 'Post')) + '</button></div></form>';
  }
  function lista() {
    $('#com-lista').innerHTML = posts.length ? posts.map(post).join('') + (mas ? '<button class="com-btn-linea" data-a="masposts">' + T('Ver más', 'See more') + '</button>' : '') : '<p class="card com-vacio">' + (tab === 'preguntas' ? T('Todavía no hay preguntas. Haz la primera.', 'No questions yet. Ask the first one.') : T('Todavía no hay publicaciones. Comparte la primera.', 'No posts yet. Share the first one.')) + '</p>';
  }
  async function abre(t) {
    tab = t; archivo = null; var v = ++vuelta, z = $('#com-vista');
    app.querySelectorAll('[data-a="tab"]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === t); });
    if (t === 'perfil') return perfil();
    z.innerHTML = '<p class="com-vacio">' + T('Cargando…', 'Loading…') + '</p>';
    try {
      if (t === 'reportes') return await reportes(v);
      var ps = await trae(); if (v !== vuelta) return;
      posts = ps; z.innerHTML = '<div class="com-lista">' + caja() + '<button class="com-btn-linea" id="com-nuevas" data-a="nuevas" hidden>' + T('Ver publicaciones nuevas', 'See new posts') + '</button></div><div class="com-lista" id="com-lista" style="margin-top:16px"></div>'; lista();
    } catch (e) { if (v === vuelta) z.innerHTML = '<p class="com-vacio">' + esc(explica(e)) + '</p>'; }
  }
  function perfil() {
    var g = de(yo);
    $('#com-vista').innerHTML = '<div class="com-lista"><form class="card com-f" style="margin:0" data-f="perfil"><h2>' + T('Mi perfil', 'My profile') + '</h2><label>' + T('Nombre', 'Name') + '<input name="nombre" required minlength="2" maxlength="40" value="' + esc(g.nombre) + '"></label><label>' + T('Sobre ti (opcional)', 'About you (optional)') + '<input name="sobre" maxlength="160" value="' + esc(g.sobre) + '"></label><label>' + T('Ciudad o país (opcional)', 'City or country (optional)') + '<input name="lugar" maxlength="60" value="' + esc(g.lugar) + '"></label><button class="btn btn-amatista">' + T('Guardar', 'Save') + '</button></form>' +
      '<div class="card"><button class="com-btn-linea" data-a="salir">' + T('Cerrar sesión', 'Sign out') + '</button><p style="margin:16px 0 4px">' + T('Si te vas, se borran tu perfil, tus publicaciones, tus respuestas y tus imágenes. No se puede deshacer.', 'If you leave, your profile, posts, replies and images are deleted. This cannot be undone.') + '</p><button class="com-link" data-a="irse">' + T('Irme de la comunidad y borrar lo mío', 'Leave the community and delete my content') + '</button></div></div>';
  }
  async function reportes(v) {
    var rs = await ok(sb.from('com_reportes').select('id,publicacion,respuesta,creado_at').order('id')), bl = await ok(sb.rpc('com_bloqueados'));
    var pi = rs.map(function (r) { return r.publicacion; }).filter(Boolean), ri = rs.map(function (r) { return r.respuesta; }).filter(Boolean);
    var ps = pi.length ? await ok(sb.from('com_publicaciones').select('id,autor,texto,imagen').in('id', pi)) : [], qs = ri.length ? await ok(sb.from('com_respuestas').select('id,autor,texto').in('id', ri)) : [];
    var fs = ps.map(function (p) { return p.imagen; }).filter(Boolean), us = fs.length ? (await sb.storage.from('comunidad').createSignedUrls(fs, 3600)).data || [] : [];
    await cargaGente(ps.concat(qs).map(function (x) { return x.autor; })); if (v !== vuelta) return;
    function fila(x, t) {
      var n = rs.filter(function (r) { return (t === 'p' ? r.publicacion : r.respuesta) === x.id; }).map(function (r) { return r.id; }), f = us.find(function (u) { return x.imagen && u.path === x.imagen; });
      return '<article class="post">' + pers(de(x.autor), [n.length === 1 ? T('1 reporte', '1 report') : n.length + T(' reportes', ' reports')]) + '<div class="com-txt">' + esc(x.texto) + '</div>' + (f && f.signedUrl ? '<img class="com-foto" alt="" src="' + esc(f.signedUrl) + '">' : '') + '<div class="com-pie">' + moderar(t, x).replace(/<button[^>]*data-a="reportar"[^>]*>[^<]*<\/button>/, '').replace(/com-link/g, 'com-mini') + '<button class="com-mini" data-a="resolver" data-ids="' + n.join(',') + '">' + T('Está bien, quitar reporte', 'It is fine, dismiss') + '</button></div></article>';
    }
    $('#com-vista').innerHTML = '<div class="com-lista"><h2>' + T('Reportes', 'Reports') + '</h2>' + (rs.length ? ps.map(function (p) { return fila(p, 'p'); }).join('') + qs.map(function (q) { return fila(q, 'r'); }).join('') : '<p class="card com-vacio">' + T('No hay nada por revisar.', 'Nothing to review.') + '</p>') +
      (bl.length ? '<div class="card"><h3>' + T('Personas bloqueadas', 'Blocked people') + '</h3>' + bl.map(function (b) { return '<div class="com-pers" style="margin-top:10px"><div><b>' + esc(b.nombre) + '</b></div><button class="com-mini" data-a="desbloquear" data-id="' + esc(b.user_id) + '">' + T('Desbloquear', 'Unblock') + '</button></div>'; }).join('') + '</div>' : '') + '</div>';
  }
  async function latido() {
    try {
      await sb.rpc('com_estoy');
      var r = await ok(sb.from('com_miembros').select('user_id,nombre,sobre,lugar,visto_at').gt('visto_at', new Date(Date.now() - 180000).toISOString()).order('visto_at', { ascending: false }).limit(12));
      r.forEach(function (g) { gente[g.user_id] = g; });
      var o = $('#com-online'); if (o) o.innerHTML = r.map(function (g) { return pers(g, [g.sobre]); }).join('');
      var b = $('#com-nuevas');
      if (b) { var n = await ok(sb.from('com_publicaciones').select('id').eq('tipo', tab === 'preguntas' ? 'pregunta' : 'muro').neq('autor', yo).gt('id', posts.length ? posts[0].id : 0).limit(1)); b.hidden = !n.length; }
    } catch (e) { /* se vuelve a intentar en un minuto */ }
  }

  /* ---------- Imágenes ---------- */
  function elige() {
    var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/jpeg,image/png,image/webp,image/gif';
    i.onchange = async function () {
      var f = i.files[0]; if (!f) return;
      try {
        if (!/^image\/(jpeg|png|webp|gif)$/.test(f.type)) throw 0;
        if (f.type !== 'image/gif') f = await achica(f);
      } catch (e) { return aviso(T('Esa imagen no se puede usar. Prueba con JPG, PNG, WebP o GIF.', 'That image cannot be used. Try JPG, PNG, WebP or GIF.')); }
      if (f.size > MAX) return aviso(T('La imagen pesa demasiado (máximo 4 MB).', 'The image is too large (4 MB maximum).'));
      var p = $('.com-caja .com-previa'); if (!p) return;
      archivo = f; p.innerHTML = '<img alt="' + T('Vista previa', 'Preview') + '"><button type="button" data-a="quitar" aria-label="' + T('Quitar imagen', 'Remove image') + '">×</button>'; $('img', p).src = URL.createObjectURL(f); p.hidden = false;
    };
    i.click();
  }
  async function achica(f) { // máximo 1600 px; de paso desaparecen los datos ocultos
    var b = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    return new Promise(function (si, no) { c.toBlob(function (r) { r ? si(r) : no(new Error('lienzo')); }, 'image/jpeg', 0.85); });
  }
  async function sube(f) {
    var s = (await sb.auth.getSession()).data.session, r = await fetch('/api/comunidad-imagen', { method: 'POST', headers: { 'Content-Type': f.type, Authorization: 'Bearer ' + (s && s.access_token) }, body: f });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok || !d.path) throw { status: r.status, message: 'imagen' };
    return d.path;
  }
  function quitaFoto(rutas) { return rutas.length ? sb.storage.from('comunidad').remove(rutas) : null; }

  /* ---------- Acciones ---------- */
  function emojis(caja, fn) {
    if (!caja.hidden) { caja.hidden = true; return; }
    caja.innerHTML = EMO.map(function (e) { return '<button type="button" aria-label="' + e + '">' + e + '</button>'; }).join(''); caja.hidden = false;
    caja.onclick = function (ev) { var b = ev.target.closest('button'); if (b) { ev.stopPropagation(); fn(b.textContent); } };
  }
  async function reacciona(id, e) {
    var p = posts.find(function (x) { return x.id === id; }); if (!p) return;
    var mia = p.reac.some(function (r) { return r.autor === yo && r.emoji === e; });
    await ok(mia ? sb.from('com_reacciones').delete().eq('publicacion', id).eq('autor', yo).eq('emoji', e) : sb.from('com_reacciones').insert({ publicacion: id, emoji: e }));
    await refresca(id);
  }
  var A = {
    otro: function () { pideCorreo(); },
    salir: async function () { await sb.auth.signOut({ scope: 'local' }); yo = null; admin = false; gente = {}; posts = []; pideCorreo(); },
    irse: async function () {
      if (!confirm(T('¿Borrar tu perfil y todo lo que publicaste? No se puede deshacer.', 'Delete your profile and everything you posted? This cannot be undone.'))) return;
      for (var i = 0; i < 50; i++) { // primero las imágenes, mientras todavía hay permiso
        var l = await ok(sb.storage.from('comunidad').list(yo, { limit: 100 })); if (!l.length) break;
        await ok(quitaFoto(l.map(function (x) { return yo + '/' + x.name; })));
      }
      await ok(sb.from('com_miembros').delete().eq('user_id', yo)); await A.salir(); aviso(T('Borramos lo tuyo. Gracias por haber estado aquí.', 'Your content is deleted. Thank you for being here.'));
    },
    tab: function (d) { return abre(d.t); },
    nuevas: function () { return abre(tab); },
    masposts: async function () { posts = posts.concat(await trae(posts[posts.length - 1].id)); lista(); },
    foto: elige,
    quitar: function () { archivo = null; var p = $('.com-previa'); p.innerHTML = ''; p.hidden = true; },
    emoji: function (d, b) { var f = b.closest('form'); emojis($('.com-emojis', f), function (e) { var t = f.elements.texto; if (t.value.length + e.length <= 1500) t.value += e; t.focus(); }); },
    mas: function (d, b) { emojis($('.com-emojis', b.closest('.post')), function (e) { reacciona(+d.id, e).catch(function (x) { aviso(explica(x)); }); }); },
    reac: function (d) { return reacciona(+d.id, d.e); },
    resp: function (d) { var p = posts.find(function (x) { return x.id === +d.id; }); p.ab = !p.ab; $('[data-post="' + p.id + '"]').outerHTML = post(p); if (p.ab) $('[data-post="' + p.id + '"] form input').focus(); },
    borrar: async function (d) {
      if (!confirm(T('¿Borrar esto? No se puede deshacer.', 'Delete this? It cannot be undone.'))) return;
      var id = +d.id;
      if (d.t === 'p') {
        var x = await ok(sb.from('com_publicaciones').delete().eq('id', id).select('imagen'));
        if (x[0] && x[0].imagen) await quitaFoto([x[0].imagen]);
        posts = posts.filter(function (p) { return p.id !== id; });
      } else await ok(sb.from('com_respuestas').delete().eq('id', id));
      if (tab === 'reportes') return abre(tab);
      if (d.t === 'p') lista(); else { var p = posts.find(function (q) { return q.resp.some(function (r) { return r.id === id; }); }); if (p) await refresca(p.id); }
    },
    reportar: async function (d) {
      var f = {}; f[d.t === 'p' ? 'publicacion' : 'respuesta'] = +d.id;
      var r = await sb.from('com_reportes').insert(f); if (r.error && r.error.code !== '23505') throw r.error;
      aviso(T('Gracias. Alquimia lo revisará.', 'Thank you. Alquimia will review it.'));
    },
    resolver: async function (d) { await ok(sb.from('com_reportes').delete().in('id', d.ids.split(',').map(Number))); return abre('reportes'); },
    bloquear: async function (d) {
      if (!confirm(T('¿Bloquear a esta persona? No podrá entrar ni publicar.', 'Block this person? They will not be able to enter or post.'))) return;
      await ok(sb.rpc('com_bloquear', { quien: d.id, valor: true })); aviso(T('Persona bloqueada.', 'Person blocked.')); if (tab === 'reportes') return abre(tab);
    },
    desbloquear: async function (d) { await ok(sb.rpc('com_bloquear', { quien: d.id, valor: false })); return abre('reportes'); }
  };
  var F = {
    correo: async function (v) {
      correo = v.email.trim();
      var r = await sb.auth.signInWithOtp({ email: correo, options: { shouldCreateUser: true } });
      if (r.error) return pideCorreo(explica(r.error));
      pideCodigo();
    },
    codigo: async function (v) {
      var r = await sb.auth.verifyOtp({ email: correo, token: v.codigo.replace(/\s/g, ''), type: 'email' });
      if (r.error) return pideCodigo(r.error.status === 429 ? explica(r.error) : T('El código no es correcto o ya venció.', 'The code is wrong or has expired.'));
      await entrar();
    },
    unirse: async function (v) { await ok(sb.from('com_miembros').insert({ nombre: v.nombre.trim() })); await entrar(); },
    perfil: async function (v) {
      await ok(sb.from('com_miembros').update({ nombre: v.nombre.trim(), sobre: v.sobre.trim(), lugar: v.lugar.trim() }).eq('user_id', yo));
      delete gente[yo]; await cargaGente([yo]); aviso(T('Perfil guardado.', 'Profile saved.')); latido();
    },
    publicar: async function (v) {
      var t = v.texto.trim(), q = tab === 'preguntas', ruta = null; if (!t && !archivo) return;
      if (archivo) ruta = await sube(archivo);
      try { await ok(sb.from('com_publicaciones').insert({ tipo: q ? 'pregunta' : 'muro', tema: q ? v.tema : null, texto: t, imagen: ruta })); }
      catch (e) { if (ruta) await quitaFoto([ruta]); throw e; }
      await abre(tab);
    },
    resp: async function (v, f) { var t = v.texto.trim(); if (!t) return; await ok(sb.from('com_respuestas').insert({ publicacion: +f.dataset.id, texto: t })); await refresca(+f.dataset.id); }
  };
  async function hacer(b, fn) {
    if (b && b.disabled) return; if (b) b.disabled = true;
    try { await fn(); } catch (e) { aviso(explica(e)); } finally { if (b) b.disabled = false; }
  }
  document.addEventListener('click', function (ev) { var b = ev.target.closest('#com-puerta [data-a],#com-app [data-a]'); if (b) hacer(b, function () { return A[b.dataset.a](b.dataset, b); }); });
  document.addEventListener('submit', function (ev) {
    var f = ev.target; if (!f.dataset.f || !F[f.dataset.f]) return; ev.preventDefault();
    var v = {}; new FormData(f).forEach(function (x, k) { v[k] = x; }); hacer($('button:not([type=button])', f), function () { return F[f.dataset.f](v, f); });
  });

  if (!window.supabase) return mensaje(T('No se pudo cargar la comunidad', 'The community could not load'), T('Revisa tu internet y vuelve a abrir la página.', 'Check your internet and open the page again.'));
  sb = window.supabase.createClient(SB_URL, SB_KEY);
  entrar().catch(function (e) { mensaje(T('No se pudo cargar la comunidad', 'The community could not load'), esc(explica(e))); });
})();
