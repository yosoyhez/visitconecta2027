/* Visit Conecta · Internas de "Razones" · escenas ligadas al scroll (sin librerías) */
(function () {
  'use strict';

  const HEADER = 72; // alto del header sticky

  const RAZONES = [
    { slug: 'ubicacion', href: 'razon-ubicacion.html', title: 'Ubicación y esencia',
      text: 'En el corazón de Latinoamérica, con infraestructura de talla mundial y experiencias auténticas.' },
    { slug: 'conectividad', href: 'razon-conectividad.html', title: 'Conectividad',
      text: 'El Dorado, mejor aeropuerto de Sudamérica, a minutos de las zonas de negocios.' },
    { slug: 'infraestructura', href: 'razon-infraestructura.html', title: 'Infraestructura',
      text: 'Un distrito ferial integrado y una oferta hotelera de clase internacional.' },
    { slug: 'eventos', href: 'razon-eventos.html', title: 'Anfitriona de eventos internacionales',
      text: 'Sede de grandes reuniones globales, reconocida por el ICCA Ranking.' },
  ];

  /* ---------- utilidades ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const fmt = n => Math.round(n).toLocaleString('es-CO');
  const pair = str => (str || '0,0').split(',').map(Number);

  // progreso 0–1 de una sección con contenido sticky
  function progressOf(el) {
    const r = el.getBoundingClientRect();
    const travel = el.offsetHeight - window.innerHeight + HEADER;
    return clamp((HEADER - r.top) / (travel || 1));
  }

  // marca pasos superados (is-passed) y el último activo (is-current)
  function markSteps(items, p, ats) {
    let cur = -1;
    items.forEach((it, i) => {
      const on = p >= ats[i];
      it.classList.toggle('is-passed', on);
      if (on) cur = i;
    });
    items.forEach((it, i) => it.classList.toggle('is-current', i === cur));
    return cur;
  }

  /* ---------- "Otras razones" ---------- */
  const other = document.getElementById('otherReasons');
  if (other) {
    const current = document.body.dataset.razon;
    other.innerHTML = RAZONES.filter(r => r.slug !== current).map(r => `
      <a href="${r.href}" class="card-plan">
        <div class="card-media"><span class="ph-label">Imagen</span></div>
        <div class="card-body">
          <h3 class="card-title">${r.title}</h3>
          <p class="card-text">${r.text}</p>
          <span class="card-link">Ver razón →</span>
        </div>
      </a>`).join('');
  }

  /* ---------- Escenas ---------- */
  const scenes = {

    /* Conectividad: un avión recorre la ruta y va revelando cada dato */
    plane(el) {
      const NS = 'http://www.w3.org/2000/svg';
      const VB = { w: 1000, h: 560 };
      const svg = el.querySelector('svg');
      const path = el.querySelector('.flight-path');
      const trail = el.querySelector('.flight-trail');
      const plane = el.querySelector('.plane');
      const stops = Array.from(el.querySelectorAll('.stop'));
      const ats = stops.map(s => parseFloat(s.dataset.at));
      const L = path.getTotalLength();
      trail.setAttribute('stroke-dasharray', L);

      const dots = ats.map(a => {
        const pt = path.getPointAtLength(L * a);
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', pt.x);
        c.setAttribute('cy', pt.y);
        c.setAttribute('r', 7);
        c.setAttribute('class', 'waypoint');
        svg.insertBefore(c, plane);
        return c;
      });
      stops.forEach((s, i) => {
        const pt = path.getPointAtLength(L * ats[i]);
        s.style.left = (pt.x / VB.w * 100) + '%';
        s.style.top = (pt.y / VB.h * 100) + '%';
        s.style.setProperty('--tx', pt.x < 200 ? '-12%' : pt.x > 800 ? '-88%' : '-50%');
      });

      return {
        update(p) {
          const q = range(p, 0.02, 0.94);
          const d = L * q;
          const a = path.getPointAtLength(d);
          const ahead = path.getPointAtLength(Math.min(L, d + 2));
          const behind = path.getPointAtLength(Math.max(0, d - 2));
          const ang = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI;
          plane.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${ang})`);
          trail.setAttribute('stroke-dashoffset', L - d);
          markSteps(stops, q, ats);
          dots.forEach((c, i) => c.classList.toggle('is-passed', q >= ats[i]));
        }
      };
    },

    /* Ubicación: zoom del continente a Bogotá y anillos de distancia */
    zoom(el) {
      const g = el.querySelector('.zoom-group');
      const texts = Array.from(el.querySelectorAll('.zoom-text'));
      const fades = Array.from(el.querySelectorAll('[data-in]'));
      const rings = Array.from(el.querySelectorAll('.ring-g'));
      const steps = Array.from(el.querySelectorAll('.loc-step'));
      const ats = steps.map(s => parseFloat(s.dataset.at));

      return {
        update(p) {
          const s = 1 + 2.5 * ease(range(p, 0.18, 0.42)) + 4 * ease(range(p, 0.45, 0.68));
          g.setAttribute('transform', `translate(300 300) scale(${s}) translate(-300 -300)`);
          texts.forEach(t => t.setAttribute('font-size', parseFloat(t.dataset.size) / s));
          fades.forEach(f => {
            const [i0, i1] = pair(f.dataset.in);
            const [o0, o1] = pair(f.dataset.out || '2,3');
            const op = (i1 > i0 ? range(p, i0, i1) : 1) * (1 - range(p, o0, o1));
            f.style.opacity = op;
          });
          rings.forEach((r, i) => {
            const t = ease(range(p, 0.72 + i * 0.07, 0.8 + i * 0.07));
            r.style.opacity = t;
            r.style.transform = `scale(${0.5 + 0.5 * t})`;
          });
          markSteps(steps, p, ats);
        }
      };
    },

    /* Infraestructura: el plano del Distrito Ferial se construye y los contadores suben */
    build(el) {
      const blks = Array.from(el.querySelectorAll('.blk'));
      const ats = blks.map(b => parseFloat(b.dataset.at));
      const caps = Array.from(el.querySelectorAll('.plan-cap'));
      const counters = Array.from(el.querySelectorAll('.counter-num'));
      return {
        update(p) {
          markSteps(blks, p, ats);
          markSteps(caps, p, ats);
          counters.forEach(c => {
            const [a, b] = pair(c.dataset.range);
            const v = Number(c.dataset.target) * ease(range(p, a, b));
            c.textContent = (c.dataset.prefix || '') + fmt(v) + (c.dataset.suffix || '');
          });
        }
      };
    },

    /* Eventos: línea horizontal que avanza con el scroll vertical y suma asistentes */
    timeline(el) {
      const sticky = el.querySelector('.scrolly-sticky');
      const viewport = el.querySelector('.events-viewport');
      const track = el.querySelector('.events-track');
      const cards = Array.from(track.children);
      const total = el.querySelector('.events-total-num');
      let dist = 0;

      function resize() {
        dist = Math.max(0, track.scrollWidth - viewport.clientWidth);
        el.style.height = (dist + window.innerHeight - HEADER) + 'px';
      }
      resize();

      return {
        resize,
        update(p) {
          track.style.transform = `translateX(${-dist * p}px)`;
          const vr = viewport.getBoundingClientRect();
          const mid = vr.left + vr.width / 2;
          let sum = 0;
          cards.forEach(c => {
            const r = c.getBoundingClientRect();
            const on = r.left + 40 < mid;
            c.classList.toggle('is-passed', on);
            if (on) sum += Number(c.dataset.attendees || 0);
          });
          total.textContent = fmt(sum);
          sticky.dataset.count = sum;
        }
      };
    },
  };

  /* ---------- Motor ---------- */
  const active = Array.from(document.querySelectorAll('[data-scene]'))
    .filter(el => scenes[el.dataset.scene])
    .map(el => ({
      el,
      scene: scenes[el.dataset.scene](el),
      bar: el.querySelector('.scene-progress span'),
    }));

  function update() {
    active.forEach(({ el, scene, bar }) => {
      const p = progressOf(el);
      scene.update(p);
      if (bar) bar.style.width = (p * 100) + '%';
    });
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); }
  }, { passive: true });
  window.addEventListener('resize', () => {
    active.forEach(({ scene }) => scene.resize && scene.resize());
    update();
  });
  update();

  // expuesto para depuración del prototipo
  window.__razones = { update };
})();
