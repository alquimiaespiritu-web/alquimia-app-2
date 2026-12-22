/* ============================================================
   TIENDA ALQUIMIA — catálogo, ficha de producto y carrito,
   con la experiencia de una tienda Shopify y el diseño de Alquimia.

   De dónde salen los productos:
   - Hoy: en tu computador (localhost) se ven PRODUCTOS DE EJEMPLO,
     marcados como "Ejemplo", sin precio ni creadora inventados.
     En la web pública no se muestra ningún ejemplo: allí aparece
     "Primeras piezas muy pronto" hasta que conectemos Shopify.
   - Después: cargarProductos() pedirá los productos reales a Shopify
     (Storefront API, solo lectura) y el pago se hará en el checkout
     seguro de Shopify. El precio siempre lo pone Shopify, nunca el navegador.
   ============================================================ */
(function () {
  'use strict';

  var ES_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var CARRITO_KEY = 'alq_carrito';

  /* ---------- Categorías (colecciones) ---------- */
  var ICO = {
    cuencos: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8.5 20.5h7"/><path d="M15.5 3.5l4 4"/><path d="M7 14.5c1.5 1 3.2 1.5 5 1.5"/>',
    piedras: '<polygon points="7,3 17,3 21,9 12,21 3,9"/><line x1="3" y1="9" x2="21" y2="9"/><polyline points="7,3 9.5,9 12,21 14.5,9 17,3"/>',
    tarot: '<rect x="3.5" y="5" width="10" height="15" rx="1.5" transform="rotate(-10 8.5 12.5)"/><rect x="10" y="3.5" width="10" height="15" rx="1.5"/><path d="M15 8l1 2.2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z"/>',
    libros: '<path d="M2.5 5.5c3.2-1.2 6.6-.9 9.5 1 2.9-1.9 6.3-2.2 9.5-1v13.5c-3.2-1.2-6.6-.9-9.5 1-2.9-1.9-6.3-2.2-9.5-1z"/><line x1="12" y1="6.5" x2="12" y2="20"/>',
    arte: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="8.5" r="1.6"/>',
    hierbas: '<path d="M5 21c0-6 3-10 10-11-1 7-4.5 10.5-10 11z"/><path d="M5 21c2.5-3.5 5-6 8-8"/><path d="M16 2.5c-1.4 1.4 1.4 2.8 0 4.2"/><path d="M19.5 3.5c-1.1 1.1 1.1 2.2 0 3.3"/>'
  };
  var PILAR_ICO = {
    Cuerpo: '<circle cx="12" cy="12" r="8"/><line x1="4" y1="12" x2="20" y2="12"/>',
    Mente: '<polygon points="12,3 21,20 3,20"/><line x1="8.8" y1="9" x2="15.2" y2="9"/>',
    Alma: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none"/>',
    Tierra: '<polygon points="3,4 21,4 12,21"/><line x1="9.35" y1="16" x2="14.65" y2="16"/>',
    Comunidad: '<polygon points="3,5 21,5 12,21"/>'
  };
  var CATS = {
    cuencos: { n: 'Cuencos e instrumentos rituales', f: 'Lo que suena y vibra', pilar: 'Alma',
      d: 'El sonido acompaña a los rituales desde hace siglos. Cuencos tibetanos, campanas y tambores para abrir y cerrar tus prácticas, meditar o crear un espacio de calma en casa.' },
    piedras: { n: 'Piedras y joyería', f: 'Lo que llevas contigo', pilar: 'Cuerpo',
      d: 'Cada mineral tiene su historia y su tradición. Piedras en bruto o pulidas, y joyas hechas a mano para llevar tu intención contigo.' },
    tarot: { n: 'Tarot y oráculos', f: 'Lo que te ayuda a mirar adentro', pilar: 'Mente',
      d: 'Herramientas para la reflexión y el diálogo contigo misma. Barajas clásicas y de autora, oráculos y runas, con todo lo necesario para tus lecturas.' },
    libros: { n: 'Libros', f: 'Lo que aclara', pilar: 'Mente',
      d: 'Lecturas para aprender y profundizar, de autoras y editoriales independientes de Latinoamérica y Europa.' },
    arte: { n: 'Arte', f: 'Lo que nos une', pilar: 'Comunidad',
      d: 'Pinturas, ilustraciones y tejidos que llevan la simbología a tu casa. Piezas de autora, muchas de ellas únicas.' },
    hierbas: { n: 'Hierbas y sahumerios', f: 'Lo que nace de la tierra', pilar: 'Tierra',
      d: 'Lo que la tierra ofrece para tus rituales de limpieza y aroma: sahumerios, copal, resinas, inciensos y mezclas de hierbas para baños.' }
  };
  var INTENCIONES = { 'limpieza': 'Limpieza', 'proteccion': 'Protección', 'abundancia': 'Abundancia', 'amor-propio': 'Amor propio', 'abrir-caminos': 'Abrir caminos', 'calma': 'Calma' };

  /* ---------- Productos de EJEMPLO (solo en tu computador) ---------- */
  var EJEMPLOS = [
    { id: 'cuenco-martillado', cat: 'cuencos', n: 'Cuenco tibetano martillado a mano', int: ['calma', 'limpieza'],
      d: 'Cuenco de metal martillado a mano, con su baqueta y cojín. Su sonido largo acompaña la meditación y el cierre de los rituales.',
      r: 'Golpea suavemente el borde y deja que el sonido se apague antes de volver a tocarlo. Respira con él.' },
    { id: 'tingsha', cat: 'cuencos', n: 'Campanas tingsha', int: ['limpieza', 'abrir-caminos'],
      d: 'Par de pequeños platillos unidos por un cordón. Su sonido claro se usa tradicionalmente para marcar el inicio y el final de una práctica.',
      r: 'Hazlas sonar en cada rincón de la habitación al terminar una limpieza.' },
    { id: 'cuarzo-rosa', cat: 'piedras', n: 'Cuarzo rosa en bruto', int: ['amor-propio'],
      d: 'Pieza de cuarzo rosa sin pulir. La tradición lo asocia al amor y a la ternura con una misma.',
      r: 'Déjalo en tu mesa de noche como recordatorio de tu intención.' },
    { id: 'pulsera-amatista', cat: 'piedras', n: 'Pulsera de amatista', int: ['calma', 'proteccion'],
      d: 'Pulsera elástica de cuentas de amatista. Una forma sencilla de llevar tu intención contigo durante el día.',
      r: 'Antes de ponértela, sostenla un momento y nombra lo que quieres cuidar.' },
    { id: 'tarot-clasico', cat: 'tarot', n: 'Baraja de tarot clásica', int: ['abrir-caminos', 'amor-propio'],
      d: 'Baraja de 78 cartas con los arcanos mayores y menores, ideal para empezar a leer el tarot.',
      r: 'Saca una carta cada mañana y escribe en una frase lo que te inspira.' },
    { id: 'pano-lectura', cat: 'tarot', n: 'Paño de lectura bordado', int: ['proteccion'],
      d: 'Paño de tela para extender tus cartas y cuidar tu espacio de lectura.',
      r: 'Extiéndelo solo para tus lecturas: así marca un espacio aparte.' },
    { id: 'libro-plantas', cat: 'libros', n: 'Rituales con plantas', int: ['limpieza', 'calma'],
      d: 'Un libro para conocer las plantas que acompañan los rituales de distintas tradiciones y cómo usarlas con respeto.',
      r: 'Lee un capítulo y prepara una infusión o un baño con la planta del día.' },
    { id: 'libro-tarot', cat: 'libros', n: 'Introducción al tarot', int: ['abrir-caminos'],
      d: 'Guía para aprender el significado de cada carta y hacer tus primeras tiradas.',
      r: 'Acompaña tu baraja: una carta, una página, cada día.' },
    { id: 'lamina-luna', cat: 'arte', n: 'Lámina ilustrada · Luna', int: ['calma', 'amor-propio'],
      d: 'Lámina impresa con una ilustración de la luna y sus fases, para tu altar o tu rincón de calma.',
      r: 'Colócala donde medites y obsérvala unos segundos antes de empezar.' },
    { id: 'tejido-altar', cat: 'arte', n: 'Tejido para altar', int: ['abundancia', 'proteccion'],
      d: 'Tejido hecho a mano para vestir tu altar o tu mesa de rituales.',
      r: 'Pon sobre él los objetos de tu intención y cámbialos con cada luna.' },
    { id: 'sahumerio-romero', cat: 'hierbas', n: 'Sahumerio de romero y lavanda', int: ['limpieza', 'calma'],
      d: 'Atado de romero y lavanda secos para sahumar tu casa con un aroma suave.',
      r: 'Enciende la punta, apaga la llama y recorre los espacios de adentro hacia afuera con las ventanas abiertas.' },
    { id: 'copal', cat: 'hierbas', n: 'Copal en resina', int: ['proteccion', 'abrir-caminos'],
      d: 'Resina de copal para quemar sobre carbón, usada en muchas tradiciones de Latinoamérica.',
      r: 'Pon un trozo pequeño sobre el carbón encendido y deja que el humo suba mientras dices tu intención.' }
  ];

  /* De dónde vienen los productos. Cuando conectemos Shopify, aquí se
     pedirán a la Storefront API; mientras tanto, en la web pública no hay ninguno. */
  function cargarProductos() {
    var lista = ES_LOCAL ? EJEMPLOS.map(function (p) { return Object.assign({ ejemplo: true, precio: null }, p); }) : [];
    return Promise.resolve(lista);
  }

  /* ---------- Utilidades ---------- */
  function svg(paths, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function precioTxt(p) { return p.precio == null ? 'Precio por definir' : new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(p.precio); }
  // Imagen provisional: el ícono de la categoría en oro sobre la noche (nunca una foto inventada)
  function imagen(p, grande) {
    return '<div class="t-img' + (grande ? ' grande' : '') + '">' + svg(ICO[p.cat], 't-img-ico') +
      (p.ejemplo ? '<span class="t-ejemplo">Ejemplo</span>' : '') + '</div>';
  }
  function pilarTag(cat) { var pl = CATS[cat].pilar; return '<span class="t-pilar">' + svg(PILAR_ICO[pl]) + pl + '</span>'; }

  /* ---------- Carrito (se guarda solo en este navegador) ---------- */
  function leerCarrito() { try { return JSON.parse(localStorage.getItem(CARRITO_KEY)) || []; } catch (e) { return []; } }
  function guardarCarrito(c) { try { localStorage.setItem(CARRITO_KEY, JSON.stringify(c)); } catch (e) {} pintarContador(); }
  function anadir(id, cant) {
    var c = leerCarrito(), it = c.filter(function (x) { return x.id === id; })[0];
    if (it) it.q = Math.min(99, it.q + cant); else c.push({ id: id, q: cant });
    guardarCarrito(c); abrirCarrito();
  }
  function pintarContador() {
    var n = leerCarrito().reduce(function (a, x) { return a + x.q; }, 0);
    document.querySelectorAll('.t-carrito-n').forEach(function (e) { e.textContent = n; e.hidden = n === 0; });
  }

  var PRODS = [];
  function porId(id) { return PRODS.filter(function (p) { return p.id === id; })[0]; }

  function cajonCarrito() {
    if (document.getElementById('t-cajon')) return;
    var d = document.createElement('div');
    d.id = 't-cajon';
    d.innerHTML =
      '<div class="t-velo" data-cerrar></div>' +
      '<aside class="t-panel" role="dialog" aria-modal="true" aria-labelledby="t-cajon-t">' +
        '<div class="t-panel-head"><h2 id="t-cajon-t">Tu carrito</h2><button type="button" class="t-x" data-cerrar aria-label="Cerrar carrito">×</button></div>' +
        '<div class="t-items" id="t-items"></div>' +
        '<div class="t-panel-pie" id="t-pie"></div>' +
      '</aside>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-cerrar]')) cerrarCarrito();
      var b = e.target.closest('[data-q]');
      if (b) {
        var c = leerCarrito(), it = c.filter(function (x) { return x.id === b.dataset.id; })[0];
        if (it) { it.q += +b.dataset.q; if (it.q <= 0) c = c.filter(function (x) { return x !== it; }); }
        guardarCarrito(c); pintarCarrito();
      }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarCarrito(); });
  }
  function pintarCarrito() {
    var c = leerCarrito().filter(function (x) { return porId(x.id); });
    var items = document.getElementById('t-items'), pie = document.getElementById('t-pie');
    if (!c.length) {
      items.innerHTML = '<p class="t-vacio">Tu carrito está vacío.<br><a href="marketplace.html">Explorar la tienda</a></p>';
      pie.innerHTML = ''; return;
    }
    items.innerHTML = c.map(function (x) {
      var p = porId(x.id);
      return '<div class="t-item">' + imagen(p) +
        '<div class="t-item-txt"><a href="producto.html?p=' + encodeURIComponent(p.id) + '">' + esc(p.n) + '</a><span>' + esc(precioTxt(p)) + '</span>' +
        '<div class="t-cant"><button type="button" data-q="-1" data-id="' + esc(p.id) + '" aria-label="Quitar uno">−</button><b>' + x.q + '</b><button type="button" data-q="1" data-id="' + esc(p.id) + '" aria-label="Añadir uno">+</button></div></div></div>';
    }).join('');
    pie.innerHTML =
      '<div class="t-sub"><span>Subtotal</span><b>Por definir</b></div>' +
      '<p class="t-nota">El envío y los impuestos se calculan en el pago.</p>' +
      '<button type="button" class="btn btn-amatista t-pagar" disabled>Finalizar compra</button>' +
      '<p class="t-nota">El pago seguro se activa cuando conectemos la tienda con Shopify.</p>';
  }
  function abrirCarrito() { cajonCarrito(); pintarCarrito(); document.getElementById('t-cajon').classList.add('abierto'); document.body.classList.add('t-sin-scroll'); }
  function cerrarCarrito() { var d = document.getElementById('t-cajon'); if (d) d.classList.remove('abierto'); document.body.classList.remove('t-sin-scroll'); }

  /* Botón del carrito en la barra superior (en lugar del ícono de perfil) */
  function botonCarrito() {
    var host = document.querySelector('header.bar .bar-right, .nbar .nright');
    if (!host || host.querySelector('.t-carrito')) return;
    var perfil = host.querySelector('.avatar, .navatar');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 't-carrito'; b.setAttribute('aria-label', 'Abrir carrito');
    b.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="t-carrito-n" hidden>0</span>';
    b.addEventListener('click', abrirCarrito);
    if (perfil) perfil.replaceWith(b); else host.appendChild(b);
    pintarContador();
  }

  /* ---------- Tarjeta de producto (como en una colección de Shopify) ---------- */
  function tarjeta(p) {
    return '<article class="t-card">' +
      '<a class="t-card-link" href="producto.html?p=' + encodeURIComponent(p.id) + '">' + imagen(p) +
        '<span class="t-card-cat">' + esc(CATS[p.cat].n) + '</span>' +
        '<h3>' + esc(p.n) + '</h3>' +
        '<span class="t-precio">' + esc(precioTxt(p)) + '</span></a>' +
      '<button type="button" class="t-anadir" data-anadir="' + esc(p.id) + '">Añadir al carrito</button>' +
    '</article>';
  }

  /* ---------- Página de la Tienda: colección con filtros ---------- */
  function coleccion(root) {
    // Sin productos todavía: la Tienda se queda como está (categorías con "muy pronto")
    if (!PRODS.length) { root.hidden = true; return; }
    var base = document.getElementById('t-catalogo-base');
    if (base) base.hidden = true;
    var estado = { cat: (location.hash || '').slice(1), int: '', orden: 'destacados' };
    if (!CATS[estado.cat]) estado.cat = '';
    var catsHtml = '<button type="button" class="fchip" data-cat="">Todo</button>' +
      Object.keys(CATS).map(function (k) { return '<button type="button" class="fchip" data-cat="' + k + '">' + CATS[k].n + '</button>'; }).join('');
    var intHtml = '<option value="">Todas las intenciones</option>' +
      Object.keys(INTENCIONES).map(function (k) { return '<option value="' + k + '">' + INTENCIONES[k] + '</option>'; }).join('');
    root.innerHTML =
      '<div class="t-filtros"><nav class="t-cats" aria-label="Colecciones">' + catsHtml + '</nav>' +
      '<div class="t-ctrl"><label>Intención <select id="t-int">' + intHtml + '</select></label>' +
      '<label>Ordenar <select id="t-orden"><option value="destacados">Destacados</option><option value="az">Nombre, A–Z</option><option value="za">Nombre, Z–A</option></select></label></div></div>' +
      '<header class="t-col-head" id="t-col-head"></header>' +
      '<p class="t-cuenta" id="t-cuenta" aria-live="polite"></p>' +
      '<div class="t-grid" id="t-grid"></div>';

    function pintar() {
      root.querySelectorAll('.t-cats .fchip').forEach(function (b) { b.classList.toggle('active', b.dataset.cat === estado.cat); });
      var head = root.querySelector('#t-col-head');
      if (estado.cat) {
        var c = CATS[estado.cat];
        head.innerHTML = '<div class="t-col-ico">' + svg(ICO[estado.cat]) + '</div><div>' + pilarTag(estado.cat) +
          '<h2>' + c.n + '</h2><p class="t-fr">' + c.f + '</p><p class="t-desc">' + c.d + '</p></div>';
      } else {
        head.innerHTML = '';
      }
      var lista = PRODS.filter(function (p) { return (!estado.cat || p.cat === estado.cat) && (!estado.int || p.int.indexOf(estado.int) > -1); });
      if (estado.orden === 'az') lista.sort(function (a, b) { return a.n.localeCompare(b.n, 'es'); });
      if (estado.orden === 'za') lista.sort(function (a, b) { return b.n.localeCompare(a.n, 'es'); });
      var grid = root.querySelector('#t-grid');
      if (!PRODS.length) {
        root.querySelector('#t-cuenta').textContent = '';
        grid.innerHTML = '<div class="t-pronto">' + svg('<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z"/>') +
          '<h3>Primeras piezas muy pronto</h3><p>Estamos eligiendo a mano cada producto y a cada creadora. Mientras tanto, descubre qué acompaña tu ritual en <a href="primer-paso.html">El Primer Paso</a>.</p></div>';
        return;
      }
      root.querySelector('#t-cuenta').textContent = lista.length + (lista.length === 1 ? ' producto' : ' productos');
      grid.innerHTML = lista.length ? lista.map(tarjeta).join('') : '<p class="t-vacio">No hay productos con estos filtros todavía.</p>';
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (b) { estado.cat = b.dataset.cat; try { history.replaceState(null, '', estado.cat ? '#' + estado.cat : location.pathname); } catch (er) {} pintar(); }
    });
    root.querySelector('#t-int').addEventListener('change', function (e) { estado.int = e.target.value; pintar(); });
    root.querySelector('#t-orden').addEventListener('change', function (e) { estado.orden = e.target.value; pintar(); });
    window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (CATS[h] || h === '') { estado.cat = h; pintar(); } });
    pintar();
  }

  /* ---------- Ficha de producto ---------- */
  function ficha(root) {
    var id = new URLSearchParams(location.search).get('p');
    var p = porId(id);
    if (!p) {
      root.innerHTML = '<div class="t-pronto"><h3>Este producto no está disponible</h3><p><a href="marketplace.html">Volver a la tienda</a></p></div>';
      return;
    }
    document.title = p.n + ' | Alquimia Soy';
    var c = CATS[p.cat];
    var ints = p.int.map(function (k) { return '<a href="primer-paso.html?intencion=' + k + '">' + INTENCIONES[k] + '</a>'; }).join('');
    var parecidos = PRODS.filter(function (x) { return x.id !== p.id && (x.cat === p.cat || x.int.some(function (i) { return p.int.indexOf(i) > -1; })); }).slice(0, 4);
    root.innerHTML =
      '<nav class="t-migas" aria-label="Ruta"><a href="marketplace.html">Tienda</a> / <a href="marketplace.html#' + p.cat + '">' + c.n + '</a></nav>' +
      '<div class="t-ficha">' +
        '<div class="t-galeria">' + imagen(p, true) + '</div>' +
        '<div class="t-info">' + pilarTag(p.cat) +
          '<h1>' + esc(p.n) + '</h1>' +
          '<p class="t-precio grande">' + esc(precioTxt(p)) + '</p>' +
          '<p class="t-desc">' + esc(p.d) + '</p>' +
          '<div class="t-ints"><span>Acompaña rituales de</span>' + ints + '</div>' +
          '<div class="t-comprar"><div class="t-cant grande"><button type="button" id="t-menos" aria-label="Quitar uno">−</button><b id="t-q">1</b><button type="button" id="t-mas" aria-label="Añadir uno">+</button></div>' +
          '<button type="button" class="btn btn-amatista" id="t-anadir">Añadir al carrito</button></div>' +
          '<details open><summary>Cómo usarlo en tu ritual</summary><p>' + esc(p.r) + '</p></details>' +
          '<details><summary>Origen y creadora</summary><p>' + (p.ejemplo ? 'Aquí irá el nombre de la creadora, su país y cómo se hace la pieza.' : esc(p.origen || '')) + '</p></details>' +
          '<details><summary>Envío</summary><p>Cada creadora prepara y envía tu pedido. Enviamos a España y otros países de Europa; el costo y el plazo se calculan en el pago.</p></details>' +
          '<p class="t-aviso">Productos para acompañar tus rituales según la tradición. No sustituyen ningún tratamiento médico ni prometen resultados.</p>' +
        '</div>' +
      '</div>' +
      (parecidos.length ? '<section class="t-relacionados"><h2>También te puede acompañar</h2><div class="t-grid">' + parecidos.map(tarjeta).join('') + '</div></section>' : '');
    var q = 1, qe = root.querySelector('#t-q');
    root.querySelector('#t-menos').addEventListener('click', function () { q = Math.max(1, q - 1); qe.textContent = q; });
    root.querySelector('#t-mas').addEventListener('click', function () { q = Math.min(99, q + 1); qe.textContent = q; });
    root.querySelector('#t-anadir').addEventListener('click', function () { anadir(p.id, q); });
  }

  /* ---------- Formularios (Netlify Forms): gracias sin salir de la página ---------- */
  function formularios() {
    document.querySelectorAll('input[name="form-name"]').forEach(function (i) {
      var f = i.form, ok = f.querySelector('.form-ok'), mal = f.querySelector('.form-error');
      if (!ok || !mal || !window.fetch) return; // sin esto, el formulario se envía de la forma normal
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var b = f.querySelector('[type=submit]'); b.disabled = true; ok.hidden = mal.hidden = true;
        fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() })
          .then(function (r) { if (!r.ok) throw new Error(r.status); f.reset(); ok.hidden = false; })
          .catch(function () { mal.hidden = false; })
          .then(function () { b.disabled = false; });
      });
    });
    // "Avísame cuando llegue" de cada categoría: deja marcada esa categoría en el newsletter
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-avisa]'); if (!a) return;
      var c = document.querySelector('#avisame input[type=checkbox][value="' + a.dataset.avisa + '"]'); if (c) c.checked = true;
    });
  }

  /* ---------- Arranque ---------- */
  function iniciar() {
    botonCarrito();
    formularios();
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-anadir]');
      if (b) { e.preventDefault(); anadir(b.dataset.anadir, 1); }
    });
    cargarProductos().then(function (lista) {
      PRODS = lista;
      var col = document.getElementById('t-coleccion'); if (col) coleccion(col);
      var fi = document.getElementById('t-producto'); if (fi) ficha(fi);
      pintarContador();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  // La barra del motor viejo la inserta reskin-nuevo.js: si llega después, ponemos el carrito ahí también
  window.addEventListener('load', botonCarrito);
})();
