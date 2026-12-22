/* ============================================================
   Inyecta la barra superior NUEVA (idéntica en todas las páginas)
   en las páginas del motor viejo. Se usa junto con reskin-nuevo.css.
   No toca el contenido: solo pone la barra y oculta la vieja (vía CSS).
   ============================================================ */
(function () {
  var LOGO =
    '<svg class="nsello" viewBox="130 30 420 320" aria-hidden="true">' +
      '<defs><path id="rkIzq" d="M 217.0 249 L 329.6 54"/><path id="rkDer" d="M 350.4 54 L 463.0 249"/></defs>' +
      '<circle cx="340" cy="190" r="130" fill="none" stroke="#C6A15B" stroke-width="3.5"/>' +
      '<polygon points="340,60 452.6,255 227.4,255" fill="rgba(142,91,176,0.16)" stroke="#C6A15B" stroke-width="3"/>' +
      '<g fill="none" stroke="#C6A15B" stroke-width="3">' +
        '<line x1="310.6" y1="110" x2="369.4" y2="110"/>' +
        '<polygon points="255.9,218 298.6,218 277.25,255"/><polygon points="381.4,218 424.1,218 402.75,255"/>' +
        '<line x1="395.9" y1="243" x2="409.6" y2="243"/>' +
        '<circle cx="340" cy="190" r="50"/><line x1="290" y1="190" x2="330" y2="190"/><line x1="350" y1="190" x2="390" y2="190"/>' +
        '<circle cx="340" cy="190" r="10"/>' +
      '</g>' +
      '<circle cx="340" cy="190" r="3.8" fill="#C6A15B"/>' +
      '<g fill="#C6A15B" font-family="Georgia,\'Times New Roman\',serif">' +
        '<text font-size="17" letter-spacing="5"><textPath href="#rkIzq" text-anchor="middle" startOffset="50%">ALQUIMIA</textPath></text>' +
        '<text font-size="16" letter-spacing="1.5"><textPath href="#rkDer" text-anchor="middle" startOffset="50%">TRANSMUTACIÓN</textPath></text>' +
        '<text x="341" y="300" font-size="30" letter-spacing="11" text-anchor="middle">SOY</text>' +
      '</g>' +
    '</svg>';

  var PAIS =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">' +
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 2.6 15.3 0 18M12 3c-2.6 2.7-2.6 15.3 0 18"/></svg>';
  var BOLSA =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">' +
    '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

  function activo(href) {
    var p = (location.pathname.split('/').pop() || 'index.html');
    return p === href ? ' class="active"' : '';
  }

  var EN = window.I18N && window.I18N.lang === 'en';

  function build() {
    if (document.querySelector('header.nbar')) return; // no duplicar
    var bar = document.createElement('header');
    bar.className = 'nbar';
    bar.innerHTML =
      '<div class="naq">' +
        '<a class="nbrand" href="index.html">' + LOGO + '<b>ALQUIMIA SOY</b></a>' +
        '<nav class="nnav">' +
          '<a href="marketplace.html"' + activo('marketplace.html') + '>' + (EN ? 'Shop' : 'Tienda') + '</a>' +
          '<a href="primer-paso.html"' + activo('primer-paso.html') + '>' + (EN ? 'First Step' : 'Primer Paso') + '</a>' +
          '<a href="noticias.html"' + activo('noticias.html') + '>Blog</a>' +
        '</nav>' +
        '<div class="nright">' +
          '<div class="nlang">' +
            '<button type="button" class="nsel nlang-t" aria-haspopup="true"><span id="nlangLabel">ES</span>' +
              '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M6 9l6 6 6-6"/></svg></button>' +
            '<div class="nlang-menu">' +
              '<a data-l="es">Español</a><a data-l="en">English</a>' +
            '</div>' +
          '</div>' +
          '<a class="navatar" href="marketplace.html" title="' + (EN ? 'Shop' : 'Tienda') + '" aria-label="' + (EN ? 'Shop' : 'Tienda') + '">' + BOLSA + '</a>' +
        '</div>' +
      '</div>';
    document.body.insertBefore(bar, document.body.firstChild);
    wireLang(bar);
    wireAdminLogo(bar);
    // Carga el menú móvil compartido (botón ☰) para esta barra.
    if (!document.getElementById('mm-js')) {
      var mm = document.createElement('script');
      mm.id = 'mm-js'; mm.src = 'assets/menu-movil.js'; mm.defer = true;
      document.head.appendChild(mm);
    }
  }

  // El logo de la barra lleva al PANEL de administración cuando la sesión es la
  // de la dueña (Alquimia). Para todo el mundo, el logo sigue yendo al inicio.
  // Esto solo abre la puerta visible; el acceso real lo protege admin.html (Supabase).
  var ADMIN_EMAILS = ['alquimiaespiritu@gmail.com']; // debe coincidir con ADMIN_EMAILS en app.js
  function wireAdminLogo(bar) {
    var brand = bar.querySelector('.nbrand');
    if (!brand) return;
    function abrirPuerta() {
      brand.setAttribute('href', 'admin.html');
      brand.setAttribute('title', 'Panel de administración');
    }
    // 1) Marca ligera (instantánea) por si app.js ya reconoció a la admin antes.
    try { if (localStorage.getItem('alq_admin') === '1') abrirPuerta(); } catch (e) {}
    // 2) Confirmación real contra la sesión de Supabase.
    try {
      var A = window.ALQ;
      if (A && A.authUser) {
        Promise.resolve(A.authUser()).then(function (u) {
          var ok = !!(u && ADMIN_EMAILS.indexOf(String(u.email || '').toLowerCase()) >= 0);
          if (ok) { abrirPuerta(); try { localStorage.setItem('alq_admin', '1'); } catch (e) {} }
          else { try { localStorage.removeItem('alq_admin'); } catch (e) {} }
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function wireLang(bar) {
    var cur = (window.I18N && window.I18N.lang) ? window.I18N.lang : 'es';
    var lbl = bar.querySelector('#nlangLabel');
    if (lbl) lbl.textContent = cur.toUpperCase();
    var box = bar.querySelector('.nlang');
    var trig = bar.querySelector('.nlang-t');
    if (trig) trig.addEventListener('click', function (e) {
      e.stopPropagation();
      box.classList.toggle('open');
    });
    bar.querySelectorAll('.nlang-menu a').forEach(function (a) {
      if (a.getAttribute('data-l') === cur) a.classList.add('on');
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var l = a.getAttribute('data-l');
        if (window.I18N && window.I18N.set) window.I18N.set(l);   // guarda en alq_lang y recarga
        else { try { localStorage.setItem('alq_lang', l); } catch (er) {} location.reload(); }
      });
    });
    document.addEventListener('click', function () { if (box) box.classList.remove('open'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
