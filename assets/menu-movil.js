/* ============================================================
   Menú móvil (botón ☰) compartido para TODO el sitio.
   Al activarse en pantallas pequeñas, muestra/oculta la navegación.
   Funciona en los dos tipos de barra:
     - Barra propia de las páginas nuevas:  header.bar > .bar-in  + nav.main
     - Barra del reskin (reskin-nuevo.js):  .nbar > .naq          + .nnav
   No toca el contenido: solo agrega el botón y despliega el menú que ya existe.
   ============================================================ */
(function () {
  function run() {
    if (window.__menuMovil) return;

    // Detecta qué barra tiene la página
    var host = null, nav = null;
    var barIn = document.querySelector('header.bar .bar-in');
    if (barIn && barIn.querySelector('nav.main')) { host = barIn; nav = barIn.querySelector('nav.main'); }
    if (!host) {
      var naq = document.querySelector('.nbar .naq');
      if (naq && naq.querySelector('.nnav')) { host = naq; nav = naq.querySelector('.nnav'); }
    }
    if (!host || !nav) return;        // esta página no tiene barra con menú
    window.__menuMovil = true;

    // CSS inyectado (no hay que tocar el CSS de cada página)
    var css =
      '.mm-btn{display:none;background:none;border:none;cursor:pointer;color:#EEDFEB;padding:8px;margin-left:8px;line-height:0;align-items:center;justify-content:center}' +
      '.mm-btn svg{display:block}' +
      '@media(max-width:820px){' +
        '.mm-btn{display:inline-flex}' +
        '.mm-nav{display:none !important;position:absolute;left:0;right:0;top:100%;background:#4B244A;' +
          'flex-direction:column;align-items:flex-start;gap:0;margin:0;padding:6px 24px 14px;' +
          'border-bottom:1px solid rgba(224,195,133,.28);box-shadow:0 18px 40px rgba(42,21,43,.32)}' +
        '.mm-nav.mm-open{display:flex !important}' +
        '.mm-nav a{padding:13px 2px;font-size:1.06rem;width:100%;border-top:1px solid rgba(224,195,133,.14)}' +
        '.mm-nav a:first-child{border-top:none}' +
      '}' +
      // En teléfonos estrechos, compacta la barra para que el botón del menú quepa en pantalla
      '@media(max-width:480px){' +
        'header.bar .bar-in,.nbar .naq{gap:8px}' +
        'header.bar .brand{gap:7px}header.bar .brand b{font-size:.95rem;letter-spacing:.05em}header.bar .brand .sello{width:30px;height:30px}' +
        'header.bar .bar-right{gap:7px}header.bar .selector{padding:5px 9px;font-size:.82rem}' +
        '.nbar .naq{padding-left:14px;padding-right:14px}.nbar .nbrand{gap:7px}.nbar .nbrand b{font-size:.95rem;letter-spacing:.05em}.nbar .nsello{width:30px;height:30px}.nbar .nright{gap:7px}.nbar .nsel{padding:5px 9px;font-size:.82rem}.nbar .navatar{width:33px;height:33px}' +
        'header.bar .avatar,header.bar .avatar-nav{width:33px;height:33px}.mm-btn{padding:4px;margin-left:0}' +
      '}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    nav.classList.add('mm-nav');

    // Botón hamburguesa (y una X cuando está abierto)
    var btn = document.createElement('button');
    btn.className = 'mm-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Abrir menú');
    btn.setAttribute('aria-expanded', 'false');
    var ICON_OPEN = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
    var ICON_CLOSE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';
    btn.innerHTML = ICON_OPEN;
    host.appendChild(btn);

    function setOpen(open) {
      if (open) { nav.classList.add('mm-open'); btn.innerHTML = ICON_CLOSE; btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', 'Cerrar menú'); }
      else { nav.classList.remove('mm-open'); btn.innerHTML = ICON_OPEN; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Abrir menú'); }
    }

    btn.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!nav.classList.contains('mm-open')); });
    nav.addEventListener('click', function (e) { e.stopPropagation(); });       // clics dentro del menú no lo cierran salvo en un enlace
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('click', function () { setOpen(false); });          // tocar fuera cierra el menú
    window.addEventListener('resize', function () { if (window.innerWidth > 820) setOpen(false); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
