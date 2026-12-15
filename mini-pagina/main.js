// Contacto desde config.js y animaciones de entrada al scrollear.
(() => {
  const c = window.CONTACTO || {};
  const wa = `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(c.mensaje || '')}`;
  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = wa; });
  document.querySelectorAll('[data-phone]').forEach((p) => { p.textContent = c.telefono || ''; });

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

  // Las tarjetas que van juntas aparecen escalonadas.
  document.querySelectorAll('.ideas, .svc').forEach((g) => {
    [...g.children].forEach((el, n) => el.style.setProperty('--d', `${n * 0.08}s`));
  });

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, [data-split]').forEach((el) => io.observe(el));
})();
