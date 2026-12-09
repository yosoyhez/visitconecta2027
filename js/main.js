/* Visit Conecta · Wireframe · comportamiento del prototipo (sin servidor) */
(function () {
  'use strict';

  /* ---------- Menú móvil ---------- */
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  /* ---------- Submenús del menú principal ---------- */
  const subItems = Array.from(document.querySelectorAll('.nav-item.has-sub'));
  const setSub = (item, open) => {
    item.classList.toggle('is-open', open);
    item.querySelector('.sub-toggle').setAttribute('aria-expanded', String(open));
  };
  subItems.forEach(item => {
    item.querySelector('.sub-toggle').addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      subItems.forEach(o => setSub(o, false));
      setSub(item, open);
    });
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-item.has-sub')) subItems.forEach(o => setSub(o, false));
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') subItems.forEach(o => setSub(o, false));
  });

  /* ---------- Dropdowns del buscador ---------- */
  const dropdowns = Array.from(document.querySelectorAll('.dropdown'));
  const state = {};

  function close(dd) {
    dd.classList.remove('is-open');
    dd.querySelector('.field-trigger').setAttribute('aria-expanded', 'false');
    dd.querySelectorAll('li.is-active').forEach(li => li.classList.remove('is-active'));
  }
  function closeAll(except) {
    dropdowns.forEach(dd => { if (dd !== except) close(dd); });
  }
  function open(dd) {
    closeAll(dd);
    dd.classList.add('is-open');
    dd.querySelector('.field-trigger').setAttribute('aria-expanded', 'true');
    const items = dd.querySelectorAll('li');
    const sel = dd.querySelector('li[aria-selected="true"]') || items[0];
    if (sel) sel.classList.add('is-active');
  }
  function select(dd, li) {
    dd.querySelectorAll('li').forEach(o => o.setAttribute('aria-selected', 'false'));
    li.setAttribute('aria-selected', 'true');
    const value = dd.querySelector('.field-value');
    value.textContent = li.textContent;
    value.classList.remove('is-placeholder');
    state[dd.dataset.name] = { value: li.dataset.value, label: li.textContent };
    dd.classList.remove('has-error');
    close(dd);
    dd.querySelector('.field-trigger').focus();
  }

  dropdowns.forEach(dd => {
    const trigger = dd.querySelector('.field-trigger');
    const items = Array.from(dd.querySelectorAll('li'));

    trigger.addEventListener('click', () => {
      dd.classList.contains('is-open') ? close(dd) : open(dd);
    });
    items.forEach(li => li.addEventListener('click', () => select(dd, li)));

    dd.addEventListener('keydown', e => {
      const isOpen = dd.classList.contains('is-open');
      const idx = items.findIndex(li => li.classList.contains('is-active'));
      if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault(); open(dd); return;
      }
      if (!isOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close(dd); trigger.focus(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = e.key === 'ArrowDown'
          ? Math.min(items.length - 1, idx + 1)
          : Math.max(0, idx - 1);
        items.forEach(li => li.classList.remove('is-active'));
        items[next].classList.add('is-active');
        items[next].scrollIntoView({ block: 'nearest' });
      }
      if ((e.key === 'Enter' || e.key === ' ') && idx >= 0) {
        e.preventDefault(); select(dd, items[idx]);
      }
    });
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.dropdown')) closeAll();
  });

  /* ---------- Bogotá en cifras: burbujas según el scroll ---------- */
  const stats = document.getElementById('statsScroll');
  if (stats) {
    const bubbles = Array.from(stats.querySelectorAll('.bubble'));
    const cta = stats.querySelector('.stats-cta');
    const spine = stats.querySelector('.stats-spine');
    const fill = stats.querySelector('.stats-spine-fill');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      bubbles.forEach(b => b.classList.add('is-visible'));
      cta.classList.add('is-visible');
    } else {
      let ticking = false;

      // La línea crece hasta el 70 % de la altura de la pantalla;
      // cada burbuja aparece cuando la línea llega a su centro.
      const update = () => {
        ticking = false;
        const spineRect = spine.getBoundingClientRect();
        const reach = window.innerHeight * 0.7 - spineRect.top;
        const h = Math.min(spineRect.height, Math.max(0, reach));
        fill.style.height = h + 'px';
        bubbles.forEach(b => {
          const r = b.getBoundingClientRect();
          const center = r.top + r.height / 2 - spineRect.top;
          b.classList.toggle('is-visible', h >= center);
        });
        const c = cta.getBoundingClientRect();
        cta.classList.toggle('is-visible',
          bubbles[bubbles.length - 1].classList.contains('is-visible') &&
          c.top < window.innerHeight * 0.9);
      };
      window.addEventListener('scroll', () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      }, { passive: true });
      window.addEventListener('resize', update);
      update();
    }
  }

  /* ---------- Envío: lleva al listado de locaciones con la búsqueda aplicada ---------- */
  const form = document.getElementById('eventSearch');
  const feedback = document.getElementById('searchFeedback');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const missing = dropdowns.filter(dd => !state[dd.dataset.name]);
    missing.forEach(dd => dd.classList.add('has-error'));
    if (missing.length) {
      feedback.textContent = 'Selecciona el número de asistentes y el tipo de evento.';
      return;
    }
    feedback.textContent = '';
    const params = new URLSearchParams({ tipo: 'locaciones', asistentes: state.asistentes.value });
    if (state.tipo.value !== 'otro') params.set('evento', state.tipo.value);
    const fecha = document.getElementById('fecha').value;
    if (fecha) params.set('fecha', fecha);
    window.location.href = 'listado.html?' + params.toString();
  });
})();
