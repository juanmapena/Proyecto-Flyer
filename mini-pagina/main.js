// Contacto desde config.js, animaciones de entrada y las secciones interactivas.
(() => {
  const c = window.CONTACTO || {};
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const waLink = (msg) => `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(msg || c.mensaje || '')}`;
  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = waLink(a.dataset.msg); });
  document.querySelectorAll('[data-phone]').forEach((p) => { p.textContent = c.telefono || ''; });

  // Menú del celular.
  const hamb = document.getElementById('hamb');
  const links = document.getElementById('navLinks');
  const menu = (abrir) => { links.classList.toggle('abierto', abrir); document.body.classList.toggle('menu-abierto', abrir); hamb.setAttribute('aria-expanded', abrir); hamb.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú'); };
  hamb.addEventListener('click', () => menu(hamb.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });

  // Títulos: cada palabra sube desde abajo, una detrás de otra.
  const split = (el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span');
            const s = document.createElement('span');
            w.className = 'w';
            s.textContent = part;
            s.style.setProperty('--i', i++);
            w.append(s);
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      });
    };
    walk(el);
  };
  document.querySelectorAll('[data-split]').forEach(split);

  // Título principal: entra letra por letra y las letras cerca del cursor se levantan.
  const kin = document.querySelector('.kinetic');
  if (kin) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const pal = document.createElement('span');
            pal.className = 'pal';
            pal.setAttribute('aria-hidden', 'true');
            [...part].forEach((ch) => {
              const s = document.createElement('span');
              s.className = 'ch';
              s.textContent = ch;
              s.style.setProperty('--i', i++);
              pal.append(s);
            });
            frag.append(pal);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(kin);
    const chars = [...kin.querySelectorAll('.ch')];
    if (!reduce) {
      kin.classList.add('entra');
      requestAnimationFrame(() => requestAnimationFrame(() => kin.classList.add('in')));
      setTimeout(() => kin.classList.remove('entra', 'in'), 1600 + chars.length * 22);
      if (window.matchMedia('(hover: hover)').matches) {
        let raf = 0;
        kin.addEventListener('pointermove', (e) => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => chars.forEach((s) => {
            const r = s.getBoundingClientRect();
            const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
            s.style.setProperty('--k', Math.max(0, 1 - d / 140).toFixed(3));
          }));
        });
        kin.addEventListener('pointerleave', () => chars.forEach((s) => s.style.setProperty('--k', 0)));
      }
    }
  }

  // Automatización: ejemplos con haces que recorren las conexiones.
  const flow = document.getElementById('flow');
  const datos = JSON.parse(document.getElementById('datosEjemplos').textContent);
  const tabsEj = document.getElementById('ejemplos');
  const svg = document.getElementById('beams');
  const hub = document.getElementById('hub');
  const nodos = [...flow.querySelectorAll('.node')];
  let actual = 0, timers = [], auto = null, tocado = false, visible = false;

  tabsEj.innerHTML = datos.map((d, n) => `<button type="button" role="tab" aria-selected="${n === 0}">${d.nombre}</button>`).join('');
  const NS = 'http://www.w3.org/2000/svg';
  const centro = (el, lado) => {
    const f = flow.getBoundingClientRect(), r = el.getBoundingClientRect();
    const x = r.left - f.left, y = r.top - f.top;
    return { l: [x, y + r.height / 2], r: [x + r.width, y + r.height / 2], t: [x + r.width / 2, y], b: [x + r.width / 2, y + r.height] }[lado];
  };
  const curva = (a, b, horiz) => {
    if (horiz) { const m = (b[0] - a[0]) / 2; return `M${a[0]},${a[1]} C${a[0] + m},${a[1]} ${b[0] - m},${b[1]} ${b[0]},${b[1]}`; }
    const m = (b[1] - a[1]) / 2; return `M${a[0]},${a[1]} C${a[0]},${a[1] + m} ${b[0]},${b[1] - m} ${b[0]},${b[1]}`;
  };
  const dibujar = () => {
    const d = datos[actual];
    const f = flow.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${f.width} ${f.height}`);
    svg.innerHTML = '';
    const h = hub.getBoundingClientRect();
    const horiz = nodos[0].getBoundingClientRect().right < h.left;
    nodos.forEach((n) => {
      const id = n.dataset.node, entra = n.closest('.fuentes');
      const a = entra ? centro(n, horiz ? 'r' : 'b') : centro(hub, horiz ? 'r' : 'b');
      const b = entra ? centro(hub, horiz ? 'l' : 't') : centro(n, horiz ? 'l' : 't');
      const p = curva(a, b, horiz);
      const base = document.createElementNS(NS, 'path');
      base.setAttribute('d', p); base.setAttribute('class', 'base'); svg.append(base);
      if ((entra ? d.fuentes : d.salidas).includes(id)) {
        const luz = document.createElementNS(NS, 'path');
        luz.setAttribute('d', p); luz.setAttribute('class', 'luz'); luz.setAttribute('pathLength', '100');
        luz.style.animationDelay = entra ? '0s' : '1.1s';
        svg.append(luz);
      }
    });
  };
  const mostrar = (n) => {
    actual = n;
    const d = datos[n];
    [...tabsEj.children].forEach((b, k) => b.setAttribute('aria-selected', k === n));
    nodos.forEach((el) => el.classList.toggle('activo', [...d.fuentes, ...d.salidas].includes(el.dataset.node)));
    document.getElementById('cfNombre').textContent = d.nombre;
    document.getElementById('cfDisparo').textContent = d.disparo;
    const ol = document.getElementById('cfPasos');
    ol.innerHTML = d.pasos.map((p) => `<li><i><svg><use href="#i-check"/></svg></i>${p}</li>`).join('');
    timers.forEach(clearTimeout); timers = [];
    const items = [...ol.children];
    if (reduce) items.forEach((li) => li.classList.add('hecho'));
    else items.forEach((li, k) => timers.push(setTimeout(() => { li.classList.add('hecho'); hub.classList.remove('pulso'); void hub.offsetWidth; hub.classList.add('pulso'); }, 900 + k * 900)));
    dibujar();
  };
  const girar = () => { clearInterval(auto); if (!tocado && !reduce && visible) auto = setInterval(() => mostrar((actual + 1) % datos.length), 6500); };
  tabsEj.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    tocado = true; clearInterval(auto); mostrar([...tabsEj.children].indexOf(b));
  });
  new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting; if (visible) girar(); else clearInterval(auto); }), { threshold: 0.3 }).observe(flow);
  let rs = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(dibujar); });
  mostrar(0);
  document.fonts && document.fonts.ready.then(dibujar);

  // Rubros: pestañas.
  const rtabs = [...document.querySelectorAll('.rtab')];
  const elegir = (t, foco) => {
    rtabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); p.hidden = !on; if (on) { p.classList.remove('cambia'); void p.offsetWidth; p.classList.add('cambia'); } });
    if (foco) t.focus();
    t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
  };
  rtabs.forEach((t, k) => {
    t.addEventListener('click', () => elegir(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') elegir(rtabs[(k + 1) % rtabs.length], true);
      if (e.key === 'ArrowLeft') elegir(rtabs[(k - 1 + rtabs.length) % rtabs.length], true);
    });
  });


  // Cómo trabajamos: las tarjetas avanzan de costado mientras bajás.
  const secP = document.getElementById('como-trabajo');
  const track = document.getElementById('pasosTrack');
  const prog = document.getElementById('pasosProg');
  const pasos = [...track.children];
  const sticky = secP.querySelector('.pasos-sticky');
  let pObjetivo = 0, pActual = 0, anim = 0, kActual = -1, anchoPrev = innerWidth;
  // Usa la altura del bloque fijo (no la de la ventana), así no salta cuando el celular muestra u oculta la barra del navegador.
  const medir = () => {
    const total = secP.offsetHeight - sticky.offsetHeight;
    pObjetivo = Math.min(1, Math.max(0, -secP.getBoundingClientRect().top / (total || 1)));
  };
  const pintar = () => {
    pActual += (pObjetivo - pActual) * 0.2;
    if (Math.abs(pObjetivo - pActual) < 0.0005) pActual = pObjetivo;
    const extra = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
    track.style.transform = `translate3d(${Math.round(-pActual * extra)}px, 0, 0)`;
    prog.style.width = `${Math.max(8, pActual * 100)}%`;
    const k = Math.min(pasos.length - 1, Math.round(pActual * (pasos.length - 1)));
    if (k !== kActual) { pasos.forEach((el, n) => el.classList.toggle('actual', n === k)); kActual = k; }
    anim = pActual === pObjetivo ? 0 : requestAnimationFrame(pintar);
  };
  const moverPasos = () => {
    if (reduce) return;
    medir();
    if (!anim) anim = requestAnimationFrame(pintar);
  };
  window.addEventListener('scroll', moverPasos, { passive: true });
  window.addEventListener('resize', () => { if (innerWidth !== anchoPrev) { anchoPrev = innerWidth; moverPasos(); } });
  medir(); pActual = pObjetivo; if (!reduce) pintar();

  // Tarjetas que van juntas aparecen escalonadas.
  document.querySelectorAll('.bento, .faq-list').forEach((g) => {
    [...g.children].forEach((el, n) => el.style.setProperty('--d', `${n * 0.07}s`));
  });

  // La planilla suma un pedido nuevo cuando aparece en pantalla.
  const tabla = document.getElementById('tabla');
  const nuevaFila = () => {
    const f = document.createElement('div');
    f.className = 'fila nueva';
    f.innerHTML = '<span>20:40</span><span>Tomás</span><span>1 x Difusor de varillas</span><span>$ 18.500</span>';
    tabla.children[1].remove(); tabla.append(f);
  };

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.contains(tabla) && !reduce) setTimeout(nuevaFila, 1200);
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, [data-split]').forEach((el) => io.observe(el));
})();
