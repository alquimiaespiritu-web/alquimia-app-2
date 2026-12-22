/* ============================================================
   NOCHE ALQUÍMICA — efectos de magia para todo el sitio.
   Va con assets/magia.css. No cambia textos ni enlaces: solo
   añade capas decorativas encima del contenido que ya existe.
   - Cielo de estrellas y polvo de oro que reacciona al ratón
   - Círculo de transmutación que sigue al cursor (escritorio)
   - Chispas doradas al hacer clic
   - El sello del inicio se dibuja trazo a trazo y lo rodean
     los 5 pilares en órbita
   - Contenido que aparece al bajar y tarjetas que se inclinan
   Si la persona pidió "menos movimiento" en su sistema, solo
   se pinta el cielo quieto: nada se mueve.
   ============================================================ */
(function () {
  'use strict';
  if (window.__magia) return; // no cargar dos veces
  window.__magia = true;

  var QUIETO = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TACTIL = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
  var SVGNS = 'http://www.w3.org/2000/svg';

  // Los cinco símbolos de línea del sello (mismos trazos que las tarjetas de categorías)
  var PILARES = {
    cuerpo:    '<circle cx="12" cy="12" r="8"/><line x1="4" y1="12" x2="20" y2="12"/>',
    mente:     '<polygon points="12,3 21,20 3,20"/><line x1="8.8" y1="9" x2="15.2" y2="9"/>',
    alma:      '<circle cx="12" cy="12" r="8"/><circle class="lleno" cx="12" cy="12" r="2.1"/>',
    planeta:   '<polygon points="3,4 21,4 12,21"/><line x1="9.35" y1="16" x2="14.65" y2="16"/>',
    comunidad: '<polygon points="3,5 21,5 12,21"/>'
  };
  var ORDEN = ['cuerpo', 'mente', 'alma', 'planeta', 'comunidad'];
  // Qué parte del sello del inicio corresponde a cada pilar
  var SELLO_A_PILAR = { 'sym-left': 'cuerpo', 'sym-eye': 'mente', 'sym-soul': 'alma', 'sym-right': 'planeta', 'sym-tri': 'comunidad' };

  function listo(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* ---------- 1. Cielo: estrellas, polvo de oro y estrellas fugaces ---------- */
  function cielo() {
    var c = document.createElement('canvas');
    c.id = 'magia-cielo';
    c.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(c, document.body.firstChild);
    var ctx = c.getContext('2d');
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = 0, H = 0, estrellas = [], polvo = [], fugaz = null;
    var mx = 0, my = 0, px = 0, py = 0; // ratón y paralaje suavizado

    function crear() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var area = W * H;
      var nE = Math.min(220, Math.round(area / (TACTIL ? 9000 : 7000)));
      var nP = Math.min(60, Math.round(area / (TACTIL ? 40000 : 26000)));
      estrellas = []; polvo = [];
      for (var i = 0; i < nE; i++) {
        estrellas.push({
          x: Math.random() * W, y: Math.random() * H,
          r: Math.random() < 0.08 ? 1.3 + Math.random() * 0.8 : 0.35 + Math.random() * 0.8,
          z: 0.2 + Math.random() * 0.8,            // profundidad para el paralaje
          f: Math.random() * Math.PI * 2,          // fase del titileo
          v: 0.6 + Math.random() * 1.6,            // velocidad del titileo
          oro: Math.random() < 0.35
        });
      }
      for (var j = 0; j < nP; j++) polvo.push(nuevaMota(true));
    }
    function nuevaMota(enCualquierLado) {
      return {
        x: Math.random() * W,
        y: enCualquierLado ? Math.random() * H : H + 10,
        r: 0.6 + Math.random() * 1.6,
        vy: 0.12 + Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.15,
        f: Math.random() * Math.PI * 2,
        a: 0.25 + Math.random() * 0.55
      };
    }

    function pintar(t) {
      ctx.clearRect(0, 0, W, H);
      px += (mx - px) * 0.04; py += (my - py) * 0.04;
      var s = t / 1000;
      // estrellas
      for (var i = 0; i < estrellas.length; i++) {
        var e = estrellas[i];
        var brillo = QUIETO ? 0.7 : 0.45 + 0.55 * Math.abs(Math.sin(s * e.v + e.f));
        var x = e.x - px * 18 * e.z, y = e.y - py * 18 * e.z;
        x = ((x % W) + W) % W; y = ((y % H) + H) % H;
        ctx.globalAlpha = brillo * (0.35 + e.z * 0.65);
        ctx.fillStyle = e.oro ? '#F1D99C' : '#EDE3F7';
        ctx.beginPath(); ctx.arc(x, y, e.r, 0, 6.2832); ctx.fill();
        if (e.r > 1.3 && brillo > 0.85) { // destello en cruz de las estrellas grandes
          ctx.globalAlpha = (brillo - 0.85) * 3;
          ctx.fillRect(x - e.r * 4, y - 0.4, e.r * 8, 0.8);
          ctx.fillRect(x - 0.4, y - e.r * 4, 0.8, e.r * 8);
        }
      }
      if (!QUIETO) {
        // polvo de oro que sube despacio, como humo de sahumerio
        for (var j = 0; j < polvo.length; j++) {
          var m = polvo[j];
          m.y -= m.vy; m.x += m.vx + Math.sin(s * 0.6 + m.f) * 0.18;
          if (m.y < -10) polvo[j] = m = nuevaMota(false);
          var gx = m.x - px * 34, gy = m.y - py * 34;
          var g = ctx.createRadialGradient(gx, gy, 0, gx, gy, m.r * 4);
          g.addColorStop(0, 'rgba(255,240,200,' + m.a + ')');
          g.addColorStop(0.4, 'rgba(224,195,133,' + (m.a * 0.5) + ')');
          g.addColorStop(1, 'rgba(198,161,91,0)');
          ctx.globalAlpha = 1; ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(gx, gy, m.r * 4, 0, 6.2832); ctx.fill();
        }
        // estrella fugaz de vez en cuando
        if (!fugaz && Math.random() < 0.0016) {
          fugaz = { x: Math.random() * W * 0.7 + W * 0.2, y: Math.random() * H * 0.35, vida: 0 };
        }
        if (fugaz) {
          fugaz.vida += 1;
          var k = fugaz.vida / 55, fx = fugaz.x - fugaz.vida * 9, fy = fugaz.y + fugaz.vida * 4.2;
          var lg = ctx.createLinearGradient(fx, fy, fx + 120, fy - 56);
          lg.addColorStop(0, 'rgba(255,244,208,' + (1 - k) + ')');
          lg.addColorStop(1, 'rgba(255,244,208,0)');
          ctx.globalAlpha = 1; ctx.strokeStyle = lg; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 120, fy - 56); ctx.stroke();
          if (fugaz.vida > 55) fugaz = null;
        }
      }
      ctx.globalAlpha = 1;
    }

    var corriendo = false;
    function bucle(t) {
      if (!corriendo) return;
      pintar(t);
      requestAnimationFrame(bucle);
    }
    function arrancar() {
      if (QUIETO) { pintar(0); return; }
      if (corriendo || document.hidden) return;
      corriendo = true; requestAnimationFrame(bucle);
    }
    crear(); arrancar();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { crear(); if (QUIETO) pintar(0); }, 150); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) corriendo = false; else arrancar(); // no gasta batería en otra pestaña
    });
    if (!TACTIL) window.addEventListener('mousemove', function (ev) {
      mx = ev.clientX / W - 0.5; my = ev.clientY / H - 0.5;
    }, { passive: true });
  }

  /* ---------- 2. Cursor: un pequeño círculo de transmutación ---------- */
  function cursor() {
    if (QUIETO || TACTIL) return;
    var el = document.createElement('div');
    el.id = 'magia-cursor';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<svg viewBox="-50 -50 100 100"><g class="giro" fill="none" stroke="#E0C385" stroke-width="2">' +
      '<circle r="44" stroke-opacity=".55"/><polygon points="0,-38 33,19 -33,19" stroke-opacity=".8"/>' +
      '<circle r="15" stroke-opacity=".7"/></g><circle r="3.2" fill="#F4DC93"/></svg>';
    document.body.appendChild(el);
    var giro = el.querySelector('.giro');
    var x = -100, y = -100, cx = -100, cy = -100, ang = 0, ultima = 0;
    window.addEventListener('mousemove', function (ev) {
      x = ev.clientX; y = ev.clientY; el.classList.add('on');
      var ahora = performance.now();
      if (ahora - ultima > 45) { ultima = ahora; chispa(x, y, 1, 0.6); } // estela suave
    }, { passive: true });
    document.addEventListener('mouseleave', function () { el.classList.remove('on'); });
    document.addEventListener('mouseover', function (ev) {
      var t = ev.target.closest && ev.target.closest('a,button,.btn,[role=button],input,textarea,select,label,.cat,.chip,.fchip');
      el.classList.toggle('sobre', !!t);
    });
    (function mover() {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; ang += 0.6;
      el.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      giro.setAttribute('transform', 'rotate(' + ang + ')');
      requestAnimationFrame(mover);
    })();
  }

  /* ---------- 3. Chispas de oro ---------- */
  function chispa(x, y, n, fuerza) {
    if (QUIETO) return;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('span');
      p.className = 'magia-chispa';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      document.body.appendChild(p);
      var a = Math.random() * Math.PI * 2, d = (12 + Math.random() * 50) * fuerza;
      var anim = p.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d - 18 * fuerza) + 'px) scale(.2)', opacity: 0 }
      ], { duration: 650 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)' });
      anim.onfinish = (function (q) { return function () { q.remove(); }; })(p);
    }
  }
  function chispasAlClic() {
    if (QUIETO) return;
    document.addEventListener('pointerdown', function (ev) { chispa(ev.clientX, ev.clientY, 14, 1.2); }, { passive: true });
  }

  /* ---------- 4. Sello del inicio: se dibuja y lo rodean los 5 pilares ---------- */
  function selloDelInicio() {
    var logo = document.querySelector('.hero-logo');
    var arte = document.querySelector('.hero-art');
    if (!logo || !arte) return;

    // a) se dibuja trazo a trazo (es el sello oficial: solo animamos su trazo)
    if (!QUIETO) {
      var trazos = logo.querySelectorAll('.seal-g > *');
      for (var i = 0; i < trazos.length; i++) {
        var largo = 1000;
        try { largo = Math.ceil(trazos[i].getTotalLength()) + 2; } catch (e) {}
        trazos[i].style.setProperty('--largo', largo);
        trazos[i].style.setProperty('--retraso', (i * 0.14) + 's');
      }
      logo.classList.add('magia-dibuja');
      // al terminar, quitamos el trazo animado para que el brillo del pilar activo funcione normal
      setTimeout(function () {
        logo.classList.remove('magia-dibuja');
        for (var j = 0; j < trazos.length; j++) { trazos[j].style.removeProperty('--largo'); }
      }, 4200);
    }

    // b) órbita: círculo de transmutación con los 5 pilares girando alrededor
    var orb = document.createElement('div');
    orb.className = 'magia-orbita';
    orb.setAttribute('aria-hidden', 'true');
    var R = 86, html = '';
    for (var k = 0; k < ORDEN.length; k++) {
      var a = -Math.PI / 2 + k * (Math.PI * 2 / ORDEN.length);
      var x = (Math.cos(a) * R).toFixed(2), y = (Math.sin(a) * R).toFixed(2);
      html += '<g transform="translate(' + x + ' ' + y + ')"><g class="pilar-orb" data-pilar="' + ORDEN[k] + '">' +
        '<circle r="11" fill="rgba(13,7,20,.85)" stroke="rgba(198,161,91,.35)" stroke-width=".5"/>' +
        '<g transform="translate(-6.6 -6.6) scale(.55)">' + PILARES[ORDEN[k]] + '</g></g></g>';
    }
    orb.innerHTML =
      '<svg viewBox="-100 -100 200 200">' +
        '<defs><radialGradient id="magiaHalo"><stop offset="0" stop-color="rgba(198,161,91,.22)"/>' +
        '<stop offset=".55" stop-color="rgba(122,78,155,.10)"/><stop offset="1" stop-color="rgba(122,78,155,0)"/></radialGradient></defs>' +
        '<circle class="halo" r="78"/>' +
        '<g class="gira-inv"><circle class="anillo fino" r="97"/>' +
          '<polygon class="anillo" points="0,-97 84,48.5 -84,48.5"/><polygon class="anillo fino" points="0,97 84,-48.5 -84,-48.5"/></g>' +
        '<g class="gira"><circle class="anillo" r="86"/>' + html + '</g>' +
      '</svg>';
    arte.insertBefore(orb, arte.firstChild);
    // centrada exactamente sobre el círculo del sello, un poco más grande que él
    function colocar() {
      // (un <svg> no tiene offsetWidth: medimos con getBoundingClientRect)
      var a = arte.getBoundingClientRect(), l = logo.getBoundingClientRect();
      orb.style.width = (l.width * 1.02) + 'px';
      orb.style.left = (l.left - a.left + l.width / 2) + 'px';
      orb.style.top = (l.top - a.top + l.height / 2) + 'px';
    }
    colocar();
    // se vuelve a centrar si cambia el tamaño (fuentes que terminan de cargar, giro del celular…)
    window.addEventListener('resize', colocar);
    window.addEventListener('load', colocar);
    if (window.ResizeObserver) new ResizeObserver(colocar).observe(arte);

    // los pilares de la órbita no giran sobre sí mismos (un triángulo hacia arriba es Mente,
    // hacia abajo es Planeta), así que contrarrestamos el giro del anillo
    var grupos = orb.querySelectorAll('.pilar-orb');
    if (!QUIETO) {
      var t0 = performance.now();
      (function enderezar(t) {
        var ang = ((t - t0) / 90000) * 360; // mismo ritmo que .gira (90 s por vuelta)
        for (var q = 0; q < grupos.length; q++) grupos[q].setAttribute('transform', 'rotate(' + (-ang) + ')');
        requestAnimationFrame(enderezar);
      })(t0);
    }

    // c) cuando el sello enciende un pilar, su símbolo en la órbita brilla también
    var g = logo.querySelector('.seal-g');
    function sincronizar() {
      var act = logo.querySelector('.sym-active');
      var cual = act ? SELLO_A_PILAR[act.id] : null;
      for (var q = 0; q < grupos.length; q++) {
        var on = grupos[q].getAttribute('data-pilar') === cual;
        grupos[q].style.filter = on ? 'drop-shadow(0 0 5px rgba(244,220,147,1))' : '';
        grupos[q].style.stroke = on ? '#FFF1C4' : '';
      }
    }
    if (g && window.MutationObserver) {
      new MutationObserver(sincronizar).observe(g, { subtree: true, attributes: true, attributeFilter: ['class'] });
      sincronizar();
    }
  }

  /* ---------- 5. Separadores dorados con el símbolo de cada pilar ---------- */
  function separadores() {
    var secs = document.querySelectorAll('body > section + section, main > section + section');
    for (var i = 0; i < secs.length; i++) {
      var p = ORDEN[i % ORDEN.length];
      var d = document.createElement('div');
      d.className = 'magia-sep';
      d.setAttribute('aria-hidden', 'true');
      d.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">' +
        PILARES[p].replace('class="lleno"', 'fill="currentColor" stroke="none"') + '</svg>';
      secs[i].parentNode.insertBefore(d, secs[i]);
    }
  }

  /* ---------- 6. El contenido aparece al bajar ---------- */
  function aparecer() {
    if (QUIETO || !('IntersectionObserver' in window)) return;
    var sel = '.sec-head, .paso, .cat, .card, .valor, .vitem, .chip, .post, .exp, .step, .choice, .faq-item, ' +
              '.magia-sep, section h2, footer .foot-top, .wrap > h1, .wrap > h2, .wrap > p';
    var els = document.querySelectorAll(sel);
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('magia-visible'); en.target.classList.remove('magia-oculto'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('.hero, header, .nbar') || el.classList.contains('magia-oculto')) continue;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9) continue; // lo que ya se ve al entrar no se esconde
      // pequeño escalonado entre hermanos (las tarjetas aparecen una tras otra)
      var hermanos = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.style.setProperty('--retraso', Math.min(hermanos, 6) * 0.09 + 's');
      el.classList.add('magia-oculto');
      io.observe(el);
    }
    // Si la página salta a un ancla (#avisame…), muestra lo que quedó a la vista
    function revisar() {
      var ocultos = document.querySelectorAll('.magia-oculto');
      for (var j = 0; j < ocultos.length; j++) {
        var rr = ocultos[j].getBoundingClientRect();
        if (rr.top < window.innerHeight && rr.bottom > 0) { ocultos[j].classList.add('magia-visible'); ocultos[j].classList.remove('magia-oculto'); io.unobserve(ocultos[j]); }
      }
    }
    window.addEventListener('load', function () { setTimeout(revisar, 60); });
    window.addEventListener('hashchange', function () { setTimeout(revisar, 60); });
  }

  /* ---------- 7. Tarjetas que se inclinan con una luz que sigue al ratón ---------- */
  function inclinar() {
    if (QUIETO || TACTIL) return;
    var els = document.querySelectorAll('.cat, .paso, .card, .post, .exp, .choice');
    Array.prototype.forEach.call(els, function (el) {
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.classList.add('magia-tilt');
      var luz = document.createElement('span');
      luz.className = 'magia-luz'; luz.setAttribute('aria-hidden', 'true');
      el.appendChild(luz);
      el.addEventListener('mousemove', function (ev) {
        var r = el.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (x * 100) + '%'); el.style.setProperty('--my', (y * 100) + '%');
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 7) + 'deg) rotateY(' + ((x - 0.5) * 9) + 'deg) translateY(-4px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
      el.addEventListener('mouseenter', function (ev) { chispa(ev.clientX, ev.clientY, 6, 0.7); });
    });
  }

  listo(function () {
    cielo();
    selloDelInicio();
    separadores();
    aparecer();
    inclinar();
    cursor();
    chispasAlClic();
  });
})();
