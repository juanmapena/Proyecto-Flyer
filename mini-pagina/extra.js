// Barra de arriba con fondo al bajar y la ola de puntos del footer.
(() => {
  const nav = document.getElementById('nav');
  const fondo = () => nav.classList.toggle('con-fondo', window.scrollY > 40);
  window.addEventListener('scroll', fondo, { passive: true });
  fondo();

  const cv = document.getElementById('lienzo');
  if (!cv) return;
  const cx = cv.getContext('2d');
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0;
  const medir = () => {
    const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = W * d; cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
  };
  const borde = (x, t) => H * (0.30 + 0.16 * Math.sin(x / W * Math.PI * 1.6 + t) + 0.07 * Math.sin(x / W * Math.PI * 4.2 - t * 1.3));
  const dibujar = (t) => {
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#000';
    const s = W < 600 ? 10 : 14;
    for (let y = s / 2; y < H + s; y += s) {
      const corre = Math.round(y / s) % 2 ? s / 2 : 0;
      for (let x = corre; x < W + s; x += s) {
        const v = Math.max(0, Math.min(1, (y - borde(x, t)) / (H * 0.62)));
        if (v <= 0.02) continue;
        cx.beginPath(); cx.arc(x, y, s * 0.56 * Math.sqrt(v), 0, Math.PI * 2); cx.fill();
      }
    }
  };
  const arrancar = () => { medir(); dibujar(0); };
  arrancar();
  let rs = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(arrancar); });
  if (quieto) return;
  let visible = false;
  const t0 = performance.now();
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(cv);
  const loop = (n) => { if (visible) dibujar((n - t0) / 4200); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();

// El título del contacto ocupa justo el ancho de la tarjeta y queda recortado abajo.
(() => {
  const h = document.querySelector('.panel-fit');
  if (!h) return;
  const ajustar = () => {
    const caja = h.parentElement;
    if (!caja.clientWidth) return;
    h.style.fontSize = '100px';
    const r = document.createRange(); r.selectNodeContents(h);
    const fs = 100 * caja.clientWidth / r.getBoundingClientRect().width * 0.985;
    h.style.fontSize = fs + 'px';
    caja.style.height = fs * 0.84 + 'px';
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(ajustar);
  addEventListener('resize', ajustar);
})();
