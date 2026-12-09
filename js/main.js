/* DRAWN TO EXCLUDE — scroll choreography + cited map explorer */
(() => {
'use strict';

const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE = window.matchMedia('(max-width: 46rem)').matches;
gsap.registerPlugin(ScrollTrigger);

const HOLC_FILL = { A: '#76A865', B: '#7CB5BD', C: '#E8D400', D: '#D9838D' };
const GRADE_LABEL = { A: '"Best"', B: '"Still Desirable"', C: '"Definitely Declining"', D: '"Hazardous"' };
const NEUTRAL = '#D3CCBC';
const HOLC_BOUNDS = [[-73.9183, 40.87731], [-73.72721, 41.01203]];
const COUNTY_BOUNDS = [[-73.98, 40.87], [-73.62, 41.33]];
const OTHER = '#B4AB98';

/* ── helpers ───────────────────────────────────────── */
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const hexLerp = (a, b, t) => toHex(lerp(hx(a), hx(b), t));

/* sequential ramp for "% Black residents recorded on the form" */
const RAMP = ['#F6F1E4', '#EEC9A4', '#DC7F72', '#B3243A', '#5E0B16'].map(hx);
function rampColor(pct) {
  if (pct === null || pct === undefined) return NEUTRAL;
  const t = Math.min(1, Math.pow(pct / 90, 0.72));
  const s = t * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(s));
  return toHex(lerp(RAMP[i], RAMP[i + 1], s - i));
}

function fmt(v, dec, comma, prefix, suffix) {
  let s = dec > 0 ? v.toFixed(dec) : String(Math.round(v));
  if (comma) s = Number(s).toLocaleString('en-US');
  return (prefix || '') + s + (suffix || '');
}

/* count-up on any [data-count] inside a scope */
function countUp(scope) {
  scope.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: RM ? 0 : 1.5, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = fmt(obj.v, dec, el.dataset.comma, el.dataset.prefix, el.dataset.suffix); },
      onComplete: () => { el.textContent = fmt(target, dec, el.dataset.comma, el.dataset.prefix, el.dataset.suffix); }
    });
  });
}

/* ── progress bar ──────────────────────────────────── */
gsap.to('#progBar', {
  scaleX: 1, ease: 'none',
  scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true }
});

/* ── BEAT 1 — hero macro pull-back ─────────────────── */
(() => {
  const plate = document.getElementById('heroPlate');
  const S0 = MOBILE ? 2.6 : 3.4;
  gsap.set(plate, { scale: S0 });
  gsap.set('#heroImprint', { opacity: 0, y: -8 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero', start: 'top top', end: '+=2600',
      pin: true, scrub: 0.6, anticipatePin: 1,
      onUpdate: self => gsap.set('#cueFill', { scaleY: self.progress })
    }
  });
  tl.to(plate, { scale: 1, ease: 'none', duration: 1 }, 0)
    .fromTo('.hero__title', { letterSpacing: '0.06em', opacity: 0.86 },
            { letterSpacing: '-0.022em', opacity: 1, ease: 'none', duration: 0.55 }, 0)
    .to('#heroImprint', { opacity: 1, y: 0, ease: 'none', duration: 0.15 }, 0.82)
    .to('.hero__vig', { opacity: 0.55, ease: 'none', duration: 0.4 }, 0.6);
})();

/* ── BEAT 2 — thesis word sweep ────────────────────── */
(() => {
  const p = document.getElementById('thesisP');
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok.trim()) { frag.appendChild(document.createTextNode(tok)); return; }
          const s = document.createElement('span');
          s.className = 'w'; s.textContent = tok;
          frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(p);
  gsap.to(p.querySelectorAll('.w'), {
    opacity: 1, ease: 'none', stagger: 1,
    scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 45%', scrub: 0.4 }
  });
})();

/* ── BEAT 4 — timeline rail ────────────────────────── */
gsap.to('#rail .rail__row', {
  opacity: 1, y: 0, duration: RM ? 0 : 0.7, ease: 'power2.out', stagger: 0.16,
  scrollTrigger: { trigger: '#rail', start: 'top 72%', once: true }
});

/* ── BEAT 6 — form rows ────────────────────────────── */
gsap.to('#formRows .frow', {
  opacity: 1, duration: RM ? 0 : 0.4, ease: 'none', stagger: 0.13,
  scrollTrigger: { trigger: '#formRows', start: 'top 80%', once: true }
});

/* ── BEAT 7 — cards ───────────────────────────────── */
gsap.to('#afterGrid .acard', {
  opacity: 1, y: 0, duration: RM ? 0 : 0.7, ease: 'power2.out', stagger: 0.14,
  scrollTrigger: { trigger: '#afterGrid', start: 'top 78%', once: true }
});

/* ── BEAT 8b — mortality bars ──────────────────────── */
document.querySelectorAll('#costBars .bar__fill').forEach(el => {
  gsap.to(el, {
    width: el.dataset.w + '%', duration: RM ? 0 : 1.1, ease: 'power2.out',
    scrollTrigger: { trigger: '#costBars', start: 'top 82%', once: true }
  });
});

/* ── count-ups ─────────────────────────────────────── */
countUp(document.getElementById('ledgerGrid'));
countUp(document.getElementById('nowGrid'));

/* ══ DATA-DRIVEN: morph + explorer ══════════════════ */
fetch('data/holc.geojson').then(r => r.json()).then(gj => {
  buildMorph(gj);
  buildExplorer(gj);
}).catch(err => {
  console.error('holc.geojson failed', err);
  document.getElementById('morphSvg').innerHTML =
    '<text x="500" y="500" text-anchor="middle" fill="#6E6553" font-size="26">Map data unavailable</text>';
});

/* ── BEAT 5 — the state morph ──────────────────────── */
function buildMorph(gj) {
  const svg = document.getElementById('morphSvg');
  const rings = [];
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  const LAT0 = 40.93, K = Math.cos(LAT0 * Math.PI / 180);

  gj.features.forEach((f, idx) => {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    const parts = [];
    polys.forEach(poly => poly.forEach(ring => {
      const pts = ring.map(([lon, lat]) => {
        const x = lon * K, y = -lat;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        return [x, y];
      });
      parts.push(pts);
    }));
    rings.push({ idx, parts, props: f.properties });
  });

  const PAD = 10, W = 1000;
  const s = (W - PAD * 2) / (maxX - minX);
  const H = Math.round(PAD * 2 + (maxY - minY) * s);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const px = ([x, y]) => [(x - minX) * s + PAD, (y - minY) * s + PAD];

  const paths = [];
  rings.forEach(r => {
    const d = r.parts.map(pts =>
      'M' + pts.map(p => px(p).map(v => v.toFixed(1)).join(',')).join('L') + 'Z'
    ).join(' ');
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', d);
    const g = r.props.grade;
    const base = HOLC_FILL[g] || OTHER;
    el.setAttribute('fill', base);
    el.dataset.grade = g || 'X';
    el.dataset.base = base;
    el.dataset.ramp = g ? rampColor(r.props.negro_percent) : OTHER;
    el.setAttribute('aria-label', `${r.props.label} — ${r.props.category}`);
    svg.appendChild(el);
    paths.push(el);
  });

  // draw order: A first, D last, so the reveal ends on the red
  const order = ['A', 'B', 'C', 'X', 'D'];
  const sorted = [...paths].sort((a, b) => order.indexOf(a.dataset.grade) - order.indexOf(b.dataset.grade));

  const kicker = document.getElementById('morphKicker');
  const label = document.getElementById('morphLabel');
  const legend = document.getElementById('morphLegend');
  const ramp = document.getElementById('morphRamp');
  ramp.querySelector('.rampbar').style.background =
    'linear-gradient(to right,' + [0, 10, 25, 45, 65, 90].map(p => rampColor(p)).join(',') + ')';

  gsap.set(paths, { opacity: RM ? 1 : 0.14 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#morph', start: 'top top', end: MOBILE ? '+=2200' : '+=3000',
      pin: true, scrub: 0.5, anticipatePin: 1
    }
  });

  tl.to(sorted, { opacity: 1, ease: 'none', stagger: { amount: 0.2 }, duration: 0.05 }, 0);

  const morphObj = { t: 0 };
  tl.to(morphObj, {
    t: 1, ease: 'none', duration: 0.3,
    onUpdate: () => {
      paths.forEach(el => {
        if (el.dataset.grade === 'X') return;
        el.setAttribute('fill', hexLerp(el.dataset.base, el.dataset.ramp, morphObj.t));
      });
      const past = morphObj.t > 0.5;
      kicker.textContent = past ? 'Chapter II  ·  the same 92 areas' : 'Chapter II  ·  92 areas, as filed';
      label.textContent = past
        ? 'The share of Black residents the appraisers wrote down'
        : 'The grades the government gave';
      legend.style.opacity = past ? 0 : 1;
      ramp.style.opacity = past ? 1 : 0;
    }
  }, 0.34);

  tl.to('#morphPair', { opacity: 1, ease: 'none', duration: 0.12 }, 0.72);
  tl.to(paths.filter(p => p.dataset.grade !== 'A' && p.dataset.grade !== 'D'),
        { opacity: 0.16, ease: 'none', duration: 0.14 }, 0.74);
}

/* ── BEAT 9 — the explorer ─────────────────────────── */
function buildExplorer(gj) {
  const card = document.getElementById('exCard');
  const body = document.getElementById('exBody');
  document.getElementById('exClose').onclick = () => card.classList.remove('is-on');

  const map = new maplibregl.Map({
    container: 'map',
    attributionControl: false,
    style: {
      version: 8,
      sources: {
        carto: {
          type: 'raster', tileSize: 256, maxzoom: 16,
          tiles: ['https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'],
          attribution: 'Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
        },
        holcscan: {
          type: 'raster', tileSize: 256, minzoom: 7, maxzoom: 15,
          tiles: ['https://s3.amazonaws.com/holc/tiles/NY/LowerWestchesterCo/1940/{z}/{x}/{y}.png'],
          attribution: 'Mapping Inequality, University of Richmond (CC BY-NC)'
        }
      },
      layers: [
        { id: 'carto', type: 'raster', source: 'carto' },
        { id: 'holcscan', type: 'raster', source: 'holcscan', paint: { 'raster-opacity': 0.85 } }
      ]
    },
    bounds: COUNTY_BOUNDS,
    fitBoundsOptions: { padding: 30 }
  });
  document.getElementById('viewCounty').onclick = () =>
    map.fitBounds(COUNTY_BOUNDS, { padding: 30, duration: 900 });
  document.getElementById('viewHolc').onclick = () =>
    map.fitBounds(HOLC_BOUNDS, { padding: 24, duration: 900 });
  map.addControl(new maplibregl.AttributionControl({ compact: true }));
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

  map.on('load', () => {
    map.addSource('holc', { type: 'geojson', data: gj });
    map.addLayer({
      id: 'holc-fill', type: 'fill', source: 'holc',
      paint: {
        'fill-color': ['match', ['get', 'grade'],
          'A', HOLC_FILL.A, 'B', HOLC_FILL.B, 'C', HOLC_FILL.C, 'D', HOLC_FILL.D, OTHER],
        'fill-opacity': 0.55
      }
    });
    map.addLayer({
      id: 'holc-line', type: 'line', source: 'holc',
      paint: { 'line-color': '#14120F', 'line-width': 0.8, 'line-opacity': 0.7 }
    });
    map.addLayer({
      id: 'holc-label', type: 'symbol', source: 'holc',
      layout: { 'text-field': ['get', 'label'], 'text-size': 11, 'text-font': ['Open Sans Bold'] },
      paint: { 'text-color': '#14120F', 'text-halo-color': '#EFE9DC', 'text-halo-width': 1.4 }
    });

    map.on('click', 'holc-fill', e => showArea(e.features[0].properties));
    map.on('mouseenter', 'holc-fill', () => map.getCanvas().style.cursor = 'pointer');
    map.on('mouseleave', 'holc-fill', () => map.getCanvas().style.cursor = '');

    loadSites(map, showSite);
  });

  document.getElementById('tglScan').onchange = e =>
    map.setLayoutProperty('holcscan', 'visibility', e.target.checked ? 'visible' : 'none');
  document.getElementById('tglAreas').onchange = e => {
    ['holc-fill', 'holc-line', 'holc-label'].forEach(l =>
      map.setLayoutProperty(l, 'visibility', e.target.checked ? 'visible' : 'none'));
  };
  const gradeBoxes = [...document.querySelectorAll('.fGrade')];
  const applyGrades = () => {
    const on = gradeBoxes.filter(b => b.checked).map(b => b.value);
    const filt = ['in', ['get', 'grade'], ['literal', on]];
    ['holc-fill', 'holc-line', 'holc-label'].forEach(l => map.setFilter(l, filt));
  };
  gradeBoxes.forEach(b => b.onchange = applyGrades);

  const FIELDS = [
    ['name_of_city', 'City'],
    ['security_grade', 'Security grade'],
    ['occupation_or_type', 'Occupation'],
    ['estimated_annual_family_income', 'Est. family income'],
    ['negro_percent', 'Negro — percent'],
    ['foreign_born_nationality', 'Foreign born'],
    ['infiltration_of', 'Infiltration of'],
    ['favorable_influences', 'Favorable influences'],
    ['detrimental_influences', 'Detrimental influences'],
    ['availability_of_mortgage_funds_home_purchase', 'Mortgage funds, purchase'],
    ['trend_of_desirability', 'Trend of desirability']
  ];

  function showArea(p) {
    let form = p.form;
    if (typeof form === 'string') { try { form = JSON.parse(form); } catch (_) { form = null; } }
    const rows = form ? FIELDS
      .filter(([k]) => form[k])
      .map(([k, lbl]) => `<div><b>${lbl}</b><span>${esc(form[k])}</span></div>`).join('') : '';
    const terrain = form && form.description_of_terrain
      ? `<p>${esc(form.description_of_terrain)}</p>` : '';
    body.innerHTML = `
      <p class="meta">Area ${esc(p.label)} &nbsp;·&nbsp; ${esc(p.city || 'Lower Westchester')}</p>
      <h4>Grade ${esc(p.grade || '—')} &mdash; ${esc(GRADE_LABEL[p.grade] || p.category)}</h4>
      ${terrain}
      ${rows ? `<div class="ex__fields">${rows}</div>` : '<p>No area-description form survives for this polygon.</p>'}
      <div class="cites">
        <a href="https://dsl.richmond.edu/panorama/redlining/map/NY/LowerWestchesterCo/area_descriptions/${encodeURIComponent(p.label)}" target="_blank" rel="noopener">Mapping Inequality</a>
        <a href="https://catalog.archives.gov/id/720357" target="_blank" rel="noopener">HOLC City Survey Files, National Archives</a>
      </div>`;
    card.classList.add('is-on');
  }

  function cleanAddr(a) {
    if (!a) return '';
    const t = a.replace(/^n\.?\s*a\.?[\s,;:\u2014-]*/i, '').trim();
    return /^n\.?\s*a\.?$/i.test(t) ? '' : t;
  }

  function showSite(s) {
    body.innerHTML = `
      <p class="meta">${esc([s.era, s.category].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join('  ·  '))}</p>
      <h4>${esc(s.site_name)}</h4>
      <p class="meta">${esc([cleanAddr(s.street_address), s.municipality].filter(Boolean).join(', '))}</p>
      <p>${esc(s.description || '')}</p>
      <div class="cites">
        ${s.source ? `<a href="${esc(s.source)}" target="_blank" rel="noopener">${esc(s.source_title || 'Source')}</a>` : ''}
        ${s.second_source && s.second_source !== 'n.a.' ? `<a href="${esc(s.second_source)}" target="_blank" rel="noopener">${esc(s.second_source_title || 'Second source')}</a>` : ''}
      </div>`;
    card.classList.add('is-on');
  }
}

const esc = v => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* documented sites — optional layer, loads only if the file exists */
const SITE_COLOR = {
  'Slavery': '#E0218A',
  'Abolition & free community': '#3D5AFE',
  'Jim Crow North': '#111111',
  'Redlining & exclusion': '#FF8C00',
  'Urban renewal': '#8D5524'
};
const ERA_ORDER = Object.keys(SITE_COLOR);
const siteColor = cat => SITE_COLOR[cat] || '#EFE9DC';

function loadSites(map, onClick) {
  fetch('data/sites.json').then(r => { if (!r.ok) throw new Error('none'); return r.json(); }).then(list => {
    const rows = (Array.isArray(list) ? list : list.sites || []).filter(s => s.lat && s.lng);
    if (!rows.length) return;
    const fc = {
      type: 'FeatureCollection',
      features: rows.map(s => ({
        type: 'Feature',
        properties: { ...s, _c: siteColor(s.category) },
        geometry: { type: 'Point', coordinates: [Number(s.lng), Number(s.lat)] }
      }))
    };
    map.addSource('sites', { type: 'geojson', data: fc });
    map.addLayer({
      id: 'sites', type: 'circle', source: 'sites',
      paint: {
        'circle-radius': 7, 'circle-color': ['get', '_c'],
        'circle-stroke-width': 2, 'circle-stroke-color': '#FFFFFF'
      }
    });
    map.on('click', 'sites', e => onClick(e.features[0].properties));
    map.on('mouseenter', 'sites', () => map.getCanvas().style.cursor = 'pointer');
    map.on('mouseleave', 'sites', () => map.getCanvas().style.cursor = '');

    const cats = ERA_ORDER.filter(e => rows.some(s => s.category === e));
    const box = document.getElementById('siteFilters');
    box.innerHTML = cats.map(c =>
      `<label class="chk"><input type="checkbox" class="fCat" value="${esc(c)}" checked><i class="dot" style="background:${siteColor(c)}"></i><span>${esc(c)}</span></label>`
    ).join('');
    document.getElementById('siteGroup').hidden = false;
    const boxes = [...box.querySelectorAll('.fCat')];
    boxes.forEach(b => b.onchange = () => {
      const on = boxes.filter(x => x.checked).map(x => x.value);
      map.setFilter('sites', ['in', ['get', 'category'], ['literal', on]]);
    });
  }).catch(() => { /* sites layer is optional */ });
}

/* keep pins honest after fonts/images settle */
window.addEventListener('load', () => ScrollTrigger.refresh());
})();
