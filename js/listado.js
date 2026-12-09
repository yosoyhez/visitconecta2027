/* Visit Conecta · Listado tipo e-commerce (datos de ejemplo, sin servidor)
   Lee y escribe el estado en la URL:
   ?tipo=locaciones|alojamiento|proveedores&asistentes=100-500&evento=congreso,feria&f1=A&f2=B&f3=A&orden=capacidad&fecha=2027-03 */
(function () {
  'use strict';

  /* ---------- Catálogos ---------- */
  const TYPES = {
    locaciones: {
      label: 'Locaciones', singular: 'Locación', name: 'Nombre de la locación',
      desc: 'Centros de convenciones, recintos feriales, hoteles con salones y espacios únicos para tu evento.',
      meta: it => `${it.zona} · ${it.salones} salones`,
      cap: 'Hasta',
    },
    alojamiento: {
      label: 'Alojamiento', singular: 'Alojamiento', name: 'Nombre del hotel',
      desc: 'Hoteles con tarifas y bloqueos para grupos, cerca de los recintos y las zonas de negocios.',
      meta: it => `${it.zona} · ${it.habitaciones} habitaciones`,
      cap: 'Salones hasta',
    },
    proveedores: {
      label: 'Proveedores especializados', singular: 'Proveedor', name: 'Nombre del proveedor',
      desc: 'Operadores profesionales, agencias, montaje, audiovisuales, catering y transporte para tu evento.',
      meta: it => `${it.zona} · Categoría ${it.categoria}`,
      cap: 'Atiende hasta',
    },
  };
  const ORDER = ['locaciones', 'alojamiento', 'proveedores'];

  const EVENTOS = [
    ['congreso', 'Congreso'], ['convencion', 'Convención'], ['reunion', 'Reunión corporativa'],
    ['incentivo', 'Viaje de incentivo'], ['feria', 'Feria / Exposición'], ['seminario', 'Seminario / Taller'],
    ['lanzamiento', 'Lanzamiento de producto'], ['gala', 'Gala / Cena de premiación'],
  ];
  const EVENTO_LABEL = Object.fromEntries(EVENTOS);
  const AFORO = [
    ['20-50', 'Entre 20 y 50', 20], ['50-100', 'Entre 50 y 100', 50],
    ['100-500', 'Entre 100 y 500', 100], ['500+', 'Más de 500', 500],
  ];
  const AFORO_MIN = Object.fromEntries(AFORO.map(a => [a[0], a[2]]));
  const AFORO_LABEL = Object.fromEntries(AFORO.map(a => [a[0], a[1]]));
  const GENERIC = [
    { key: 'f1', label: 'Filtro 1', opts: ['A', 'B', 'C'] },
    { key: 'f2', label: 'Filtro 2', opts: ['A', 'B', 'C'] },
    { key: 'f3', label: 'Filtro 3', opts: ['A', 'B'] },
  ];
  const CAPS = [40, 80, 120, 180, 250, 400, 600, 900, 1500, 3000, 6000, 25000];
  const PAGE = 9;

  /* ---------- Datos de ejemplo (deterministas) ---------- */
  const DATA = {};
  ORDER.forEach(type => {
    DATA[type] = Array.from({ length: 24 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      const ev = EVENTOS.filter((_, k) => (i * 3 + k * 5) % 7 < 4).map(e => e[0]);
      return {
        id: `${type}-${n}`,
        type,
        name: `${TYPES[type].name} ${n}`,
        cap: CAPS[(i * 7 + ORDER.indexOf(type) * 3) % CAPS.length],
        zona: `Zona ${(i % 4) + 1}`,
        salones: 2 + (i * 5) % 18,
        habitaciones: 40 + (i * 37) % 420,
        categoria: (i % 3) + 1,
        ev: ev.length ? ev : ['congreso'],
        f1: 'ABC'[i % 3],
        f2: 'ABC'[(i * 2 + 1) % 3],
        f3: 'AB'[(i >> 1) % 2],
        rel: (i * 11) % 24,
      };
    });
  });

  /* ---------- Estado (URL) ---------- */
  const qs = new URLSearchParams(location.search);
  const list = k => (qs.get(k) || '').split(',').filter(Boolean);
  const state = {
    tipo: TYPES[qs.get('tipo')] ? qs.get('tipo') : 'locaciones',
    asistentes: AFORO_MIN[qs.get('asistentes')] !== undefined ? qs.get('asistentes') : '',
    evento: list('evento').filter(e => EVENTO_LABEL[e]),
    f1: list('f1'), f2: list('f2'), f3: list('f3'),
    orden: ['relevancia', 'capacidad', 'nombre'].includes(qs.get('orden')) ? qs.get('orden') : 'relevancia',
    fecha: /^\d{4}-\d{2}$/.test(qs.get('fecha') || '') ? qs.get('fecha') : '',
    shown: PAGE,
  };

  function syncUrl() {
    const p = new URLSearchParams();
    p.set('tipo', state.tipo);
    if (state.asistentes) p.set('asistentes', state.asistentes);
    if (state.evento.length) p.set('evento', state.evento.join(','));
    GENERIC.forEach(g => { if (state[g.key].length) p.set(g.key, state[g.key].join(',')); });
    if (state.orden !== 'relevancia') p.set('orden', state.orden);
    if (state.fecha) p.set('fecha', state.fecha);
    history.replaceState(null, '', `${location.pathname}?${p.toString().replace(/%2C/g, ',')}`);
  }

  /* ---------- Filtrado ---------- */
  function matches(it, skip) {
    if (skip !== 'asistentes' && state.asistentes && it.cap < AFORO_MIN[state.asistentes]) return false;
    if (skip !== 'evento' && state.evento.length && !state.evento.some(e => it.ev.includes(e))) return false;
    for (const g of GENERIC) {
      if (skip !== g.key && state[g.key].length && !state[g.key].includes(it[g.key])) return false;
    }
    return true;
  }
  const filtered = type => DATA[type].filter(it => matches(it));
  function sorted(items) {
    const arr = items.slice();
    if (state.orden === 'capacidad') arr.sort((a, b) => b.cap - a.cap);
    else if (state.orden === 'nombre') arr.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    else arr.sort((a, b) => a.rel - b.rel);
    return arr;
  }

  /* ---------- Utilidades ---------- */
  const $ = id => document.getElementById(id);
  const fmt = n => n.toLocaleString('es-CO');
  const fechaLabel = v => {
    const [y, m] = v.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Render: filtros ---------- */
  function optionCount(key, value) {
    return DATA[state.tipo].filter(it => {
      if (!matches(it, key)) return false;
      if (key === 'asistentes') return value === '' || it.cap >= AFORO_MIN[value];
      if (key === 'evento') return it.ev.includes(value);
      return it[key] === value;
    }).length;
  }

  function renderFilters() {
    const openState = {};
    document.querySelectorAll('.filter-group').forEach(d => { openState[d.dataset.key] = d.open; });
    const group = (key, label, body) =>
      `<details class="filter-group" data-key="${key}" ${openState[key] === false ? '' : 'open'}>
         <summary>${label}</summary><div class="filter-options">${body}</div></details>`;
    const opt = (type, name, value, label, checked) => {
      const c = optionCount(name, value);
      return `<label class="filter-option ${c ? '' : 'is-empty'}">
        <input type="${type}" name="${name}" value="${value}" ${checked ? 'checked' : ''}>
        <span>${esc(label)}</span><span class="opt-count">${c}</span></label>`;
    };

    let html = group('asistentes', 'Asistentes',
      opt('radio', 'asistentes', '', 'Cualquier aforo', !state.asistentes) +
      AFORO.map(a => opt('radio', 'asistentes', a[0], a[1], state.asistentes === a[0])).join(''));
    html += group('evento', 'Tipo de evento',
      EVENTOS.map(e => opt('checkbox', 'evento', e[0], e[1], state.evento.includes(e[0]))).join(''));
    GENERIC.forEach(g => {
      html += group(g.key, g.label,
        g.opts.map(o => opt('checkbox', g.key, o, `Opción ${o}`, state[g.key].includes(o))).join(''));
    });
    $('filterGroups').innerHTML = html;
  }

  /* ---------- Render: encabezado y pestañas ---------- */
  function renderHeader() {
    const t = TYPES[state.tipo];
    $('listTitle').textContent = t.label;
    $('crumbType').textContent = t.label;
    $('listDesc').textContent = t.desc;
    document.title = `Visit Conecta · ${t.label} (wireframe)`;
    $('typeTabs').innerHTML = ORDER.map(type =>
      `<button type="button" class="type-tab" role="tab" data-tipo="${type}" aria-selected="${type === state.tipo}">
        ${TYPES[type].label}<span class="count">${filtered(type).length}</span></button>`).join('');
  }

  /* ---------- Render: chips ---------- */
  function renderSummary() {
    const chips = [];
    if (state.asistentes) chips.push(['asistentes', state.asistentes, `${AFORO_LABEL[state.asistentes]} asistentes`]);
    state.evento.forEach(e => chips.push(['evento', e, EVENTO_LABEL[e]]));
    GENERIC.forEach(g => state[g.key].forEach(o => chips.push([g.key, o, `${g.label}: Opción ${o}`])));
    if (state.fecha) chips.push(['fecha', state.fecha, `Fecha: ${fechaLabel(state.fecha)}`]);
    $('searchSummary').innerHTML = chips.length
      ? `<span class="summary-label">Tu búsqueda:</span>` + chips.map(([k, v, l]) =>
          `<button type="button" class="chip" data-key="${k}" data-value="${v}" aria-label="Quitar ${esc(l)}">${esc(l)} <span aria-hidden="true">✕</span></button>`).join('') +
        `<button type="button" class="link-btn" id="chipsClear">Limpiar todo</button>`
      : '';
  }

  /* ---------- Render: resultados ---------- */
  function card(it) {
    const t = TYPES[it.type];
    const tags = it.ev.slice(0, 3).map(e => `<li>${EVENTO_LABEL[e]}</li>`).join('');
    const more = it.ev.length > 3 ? `<li>+${it.ev.length - 3}</li>` : '';
    return `<article class="result-card">
      <div class="result-media card-media">
        <span class="ph-label">Imagen</span>
        <button type="button" class="save-btn" aria-pressed="false" aria-label="Guardar ${esc(it.name)}">♡</button>
      </div>
      <div class="result-body">
        <span class="result-type">${t.singular}</span>
        <h3 class="result-name">${esc(it.name)}</h3>
        <p class="result-meta">${esc(t.meta(it))}</p>
        <ul class="result-tags">${tags}${more}</ul>
        <div class="result-foot">
          <span class="result-cap">${t.cap}<strong>${fmt(it.cap)} personas</strong></span>
          <a href="#" class="btn btn-outline">Ver detalle</a>
        </div>
      </div>
    </article>`;
  }

  function renderResults() {
    const items = sorted(filtered(state.tipo));
    const visible = items.slice(0, state.shown);
    $('resultsGrid').innerHTML = visible.map(card).join('');
    $('resultCount').innerHTML = items.length
      ? `Mostrando <strong>${visible.length}</strong> de <strong>${items.length}</strong> ${TYPES[state.tipo].label.toLowerCase()}`
      : '';
    $('emptyState').hidden = items.length > 0;
    $('loadMore').parentElement.hidden = visible.length >= items.length;
    $('sortBy').value = state.orden;
    const active = (state.asistentes ? 1 : 0) + state.evento.length + GENERIC.reduce((n, g) => n + state[g.key].length, 0);
    $('filtersOpen').textContent = active ? `Filtros (${active})` : 'Filtros';
    $('filtersApply').textContent = `Ver ${items.length} resultados`;
  }

  function render() {
    renderHeader();
    renderFilters();
    renderSummary();
    renderResults();
    syncUrl();
  }

  function clearAll() {
    state.asistentes = '';
    state.evento = [];
    GENERIC.forEach(g => { state[g.key] = []; });
    state.fecha = '';
    state.shown = PAGE;
    render();
  }

  /* ---------- Eventos ---------- */
  $('filterGroups').addEventListener('change', e => {
    const input = e.target;
    if (input.name === 'asistentes') state.asistentes = input.value;
    else {
      const arr = state[input.name];
      const i = arr.indexOf(input.value);
      if (input.checked && i < 0) arr.push(input.value);
      if (!input.checked && i >= 0) arr.splice(i, 1);
    }
    state.shown = PAGE;
    render();
  });

  $('typeTabs').addEventListener('click', e => {
    const tab = e.target.closest('.type-tab');
    if (!tab) return;
    state.tipo = tab.dataset.tipo;
    state.shown = PAGE;
    render();
  });

  $('searchSummary').addEventListener('click', e => {
    if (e.target.closest('#chipsClear')) { clearAll(); return; }
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const { key, value } = chip.dataset;
    if (key === 'asistentes') state.asistentes = '';
    else if (key === 'fecha') state.fecha = '';
    else state[key] = state[key].filter(v => v !== value);
    state.shown = PAGE;
    render();
  });

  $('sortBy').addEventListener('change', e => { state.orden = e.target.value; render(); });
  $('loadMore').addEventListener('click', () => { state.shown += PAGE; renderResults(); });
  $('clearFilters').addEventListener('click', clearAll);
  $('emptyClear').addEventListener('click', clearAll);

  $('resultsGrid').addEventListener('click', e => {
    const btn = e.target.closest('.save-btn');
    if (!btn) return;
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? '♥' : '♡';
  });

  // panel de filtros en móvil
  const openFilters = open => document.body.classList.toggle('filters-open', open);
  $('filtersOpen').addEventListener('click', () => openFilters(true));
  $('filtersClose').addEventListener('click', () => openFilters(false));
  $('filtersApply').addEventListener('click', () => openFilters(false));
  $('filtersBackdrop').addEventListener('click', () => openFilters(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') openFilters(false); });

  render();
})();
