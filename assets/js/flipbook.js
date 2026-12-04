/* ==========================================================
   Lector flipbook — Antología de Cuentos 2° grado
   Requiere: assets/js/vendor/page-flip.browser.js (StPageFlip)
   ========================================================== */
(function () {
  'use strict';

  /* ---- Estrellas de fondo ---- */
  var cielo = document.querySelector('.cielo');
  if (cielo) {
    for (var i = 0; i < 70; i++) {
      var s = document.createElement('span');
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 100 + '%';
      s.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
      var t = Math.random() < 0.15 ? 4 : 2;
      s.style.width = s.style.height = t + 'px';
      cielo.appendChild(s);
    }
  }

  var libro = document.getElementById('libro');
  var paginas = document.querySelectorAll('#libro .pagina');
  var btnPrev = document.getElementById('anterior');
  var btnNext = document.getElementById('siguiente');
  var contador = document.getElementById('contador');

  /* ---- Ajuste del texto ----
     Las medidas están en cqw (relativas al ancho de la página) y la página
     siempre tiene proporción A4, así que el ajuste es igual en cualquier
     pantalla: se mide una sola vez en una página "de prueba" fuera de vista. */
  function ajustarTextos() {
    var prueba = document.createElement('div');
    prueba.className = 'pagina pagina-texto';
    prueba.style.cssText = 'position:absolute;left:-9999px;top:0;width:500px;height:707px;visibility:hidden;';
    prueba.innerHTML = '<div class="marco"><div class="texto"></div></div>';
    document.body.appendChild(prueba);
    var marcoP = prueba.querySelector('.marco');
    var textoP = prueba.querySelector('.texto');
    var cs = getComputedStyle(marcoP);
    var disponible = marcoP.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);

    document.querySelectorAll('#libro .pagina-texto .texto').forEach(function (texto) {
      var fs = parseFloat(texto.dataset.fs || '6');
      textoP.innerHTML = texto.innerHTML;
      textoP.style.setProperty('--fs', fs + 'cqw');
      while (textoP.offsetHeight > disponible && fs > 2.6) {
        fs -= 0.2;
        textoP.style.setProperty('--fs', fs.toFixed(1) + 'cqw');
      }
      texto.style.setProperty('--fs', fs.toFixed(1) + 'cqw');
    });
    prueba.remove();
  }

  var pageFlip = new St.PageFlip(libro, {
    width: 500,            // tamaño base de UNA página (proporción A4)
    height: 707,
    size: 'stretch',
    minWidth: 260,
    maxWidth: 650,
    minHeight: 368,
    maxHeight: 920,
    showCover: true,       // tapa y contratapa rígidas
    usePortrait: true,     // en celulares muestra una página por vez
    mobileScrollSupport: false,
    maxShadowOpacity: 0.45,
    flippingTime: 900,
    drawShadow: true,
    autoSize: true
  });

  ajustarTextos();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarTextos);
  pageFlip.loadFromHTML(paginas);

  var total = pageFlip.getPageCount();
  var partes = (total - 2) / 2;

  function actualizar(idx) {
    if (typeof idx !== 'number') idx = pageFlip.getCurrentPageIndex();
    var ultimo = total - 1;
    var txt;
    if (idx === 0) txt = 'Tapa';
    else if (idx >= ultimo) txt = 'Fin ✨';
    else {
      // cada "parte" del cuento = ilustración + texto
      txt = '📖 ' + Math.ceil(idx / 2) + ' de ' + partes;
    }
    contador.textContent = txt;
    btnPrev.disabled = idx <= 0;
    btnNext.disabled = idx >= ultimo;
  }

  pageFlip.on('flip', function (e) { actualizar(e.data); });
  pageFlip.on('changeOrientation', function () { actualizar(); });
  pageFlip.on('init', function () { actualizar(0); });

  btnPrev.addEventListener('click', function () { pageFlip.flipPrev(); });
  btnNext.addEventListener('click', function () { pageFlip.flipNext(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') pageFlip.flipNext();
    if (e.key === 'ArrowLeft') pageFlip.flipPrev();
  });

  actualizar(0);
})();
