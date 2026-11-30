/* Brief de marca · 360 Pádel — lógica del formulario paso a paso */
(function () {
  'use strict';

  const C = window.BRIEF_CONFIG || {};
  const Q = window.BRIEF_Q;
  const B = window.BRIEF_BLOCKS;
  const KEY = 'brief-360padel-v2';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  Q.forEach((q, i) => { q.n = i + 1; q.id = 'q' + (i + 1); });
  B.forEach((b, i) => { b.i = i; b.qs = Q.filter((q) => q.b === b.name); });

  // Pasos: 0 inicio · 1 contacto · 2..10 bloques · 11 revisión · 12 final
  const S_INTRO = 0, S_CONTACT = 1, S_FIRST = 2, S_REVIEW = 2 + B.length, S_DONE = S_REVIEW + 1;

  const app = document.getElementById('app');
  const bar = document.getElementById('bar');
  const saved = document.getElementById('saved');
  const live = document.getElementById('live');

  let S = { step: 0, max: 0, a: {}, c: { name: '', email: '', phone: '' }, fromReview: false };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.a) S = Object.assign(S, raw, { fromReview: false });
    if (S.step >= S_DONE) S.step = 0;
  } catch (e) { /* sin almacenamiento */ }
  const resumeStep = S.step;
  S.step = S_INTRO;

  /* ---------- Utilidades ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));
  const ARR = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const ARR_L = '<svg class="arr-l" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>';
  const TICK = '<span class="tick" aria-hidden="true"><svg viewBox="0 0 16 16"><path pathLength="1" d="M3.5 8.4l3 3 6-6.6"/></svg></span>';

  function announce(msg) { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30); }

  let saveT;
  function save() {
    clearTimeout(saveT);
    if (S.step >= S_DONE) return;
    saveT = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify({ step: S.step, max: S.max, a: S.a, c: S.c }));
        saved.classList.add('on');
        saved.classList.remove('pulse'); void saved.offsetWidth; saved.classList.add('pulse');
      } catch (e) { /* lleno o bloqueado */ }
    }, 250);
  }

  /* ---------- Modelo de respuestas ---------- */
  function get(q) {
    if (!S.a[q.id]) {
      if (q.type === 'long') S.a[q.id] = '';
      else if (q.type === 'single') S.a[q.id] = { v: '', other: '', detail: '' };
      else if (q.type === 'multi') S.a[q.id] = { v: [], other: '', detail: '' };
      else if (q.type === 'pairs') S.a[q.id] = q.o.map(() => -1);
      else if (q.type === 'groups') S.a[q.id] = q.g.map(() => []);
    }
    return S.a[q.id];
  }

  function answered(q) {
    const a = get(q);
    if (q.type === 'long') return a.trim().length > 0;
    if (q.type === 'single') return !!a.v && (a.v !== 'Otro' || a.other.trim().length > 0);
    if (q.type === 'multi') return a.v.length > 0 && (!a.v.includes('Otro') || a.other.trim().length > 0);
    if (q.type === 'pairs') return a.every((x) => x >= 0);
    if (q.type === 'groups') return a.every((g) => g.length > 0);
    return false;
  }

  function errorFor(q) {
    if (q.opt || answered(q)) return '';
    const a = get(q);
    if (q.type === 'long') return 'Escriban una respuesta para continuar.';
    if (q.type === 'single') return a.v === 'Otro' ? 'Cuéntennos cuál es la otra opción.' : 'Elijan una opción.';
    if (q.type === 'multi') return a.v.includes('Otro') ? 'Cuéntennos cuál es la otra opción.' : 'Elijan al menos una opción.';
    if (q.type === 'pairs') return 'Elijan un lado en cada par.';
    if (q.type === 'groups') return 'Elijan al menos una opción en cada grupo.';
    return '';
  }

  function fmt(q) {
    const a = get(q);
    const withOther = (v) => (v === 'Otro' ? 'Otro: ' + a.other.trim() : v);
    if (q.type === 'long') return a.trim();
    if (q.type === 'single') return a.v ? withOther(a.v) : '';
    if (q.type === 'multi') return a.v.map(withOther).join(', ');
    if (q.type === 'pairs') return q.o.map((p, i) => (a[i] >= 0 ? p[a[i]] : '—')).join(' · ');
    if (q.type === 'groups') return q.g.map((g, i) => g.l + ': ' + (a[i].join(', ') || '—')).join('\n');
    return '';
  }

  function progress() {
    const done = Q.filter(answered).length;
    bar.style.transform = 'scaleX(' + (S.step >= S_DONE ? 1 : done / Q.length) + ')';
    const p = $('.rail-p');
    if (p && window.innerWidth > 960) p.innerHTML = '<b>' + done + '</b> de ' + Q.length + ' respondidas';
  }

  /* ---------- Plantillas ---------- */
  function optBtn(q, val, label, on, role, extra) {
    const st = role === 'radio' ? 'role="radio" aria-checked="' + on + '"' : 'aria-pressed="' + on + '"';
    return '<button type="button" class="opt" ' + st + ' data-act="pick" data-q="' + q.id + '" data-v="' + esc(val) + '"' + (extra || '') + '>' +
      TICK + '<span>' + esc(label) + '</span></button>';
  }

  function otherField(q, on) {
    const a = get(q);
    return '<div class="reveal' + (on ? ' on' : '') + '" data-other="' + q.id + '"><div><div class="field">' +
      '<label for="' + q.id + '-other">¿Cuál?</label>' +
      '<div class="line"><input class="inp" id="' + q.id + '-other" type="text" data-q="' + q.id + '" data-k="other" value="' + esc(a.other) + '" placeholder="Escríbanlo aquí" autocomplete="off"' + (on ? '' : ' tabindex="-1"') + '></div>' +
      '</div></div></div>';
  }

  function qHTML(q, k) {
    const a = get(q);
    const tid = q.id + '-t';
    let hint = q.h ? esc(q.h) : '';
    if (q.max) hint += ' <span class="count" data-count="' + q.id + '">' + a.v.length + ' de ' + q.max + '</span>';
    let body = '';

    if (q.type === 'long') {
      body = '<div class="line box"><textarea class="area" id="' + q.id + '-v" data-q="' + q.id + '" data-k="v" aria-labelledby="' + tid + '" aria-describedby="' + q.id + '-err" placeholder="Escriban con sus palabras…">' + esc(a) + '</textarea></div>';
    }
    if (q.type === 'single' || q.type === 'multi') {
      const role = q.type === 'single' ? 'radio' : null;
      const isOn = (v) => (q.type === 'single' ? a.v === v : a.v.includes(v));
      const opts = q.o.concat(q.other ? ['Otro'] : []);
      const cls = opts.length <= 3 ? ' one' : '';
      body = '<div class="opts' + cls + '" ' + (role ? 'role="radiogroup"' : 'role="group"') + ' aria-labelledby="' + tid + '" aria-describedby="' + q.id + '-err">' +
        opts.map((v) => optBtn(q, v, v, isOn(v), role)).join('') + '</div>';
      if (q.other) body += otherField(q, isOn('Otro'));
    }
    if (q.type === 'pairs') {
      body = '<div class="pairs">' + q.o.map((p, i) => {
        const side = a[i];
        return '<div class="pair" role="radiogroup" aria-label="' + esc(p[0] + ' o ' + p[1]) + '"' + (side >= 0 ? ' data-side="' + side + '"' : '') + ' data-pair="' + q.id + '-' + i + '">' +
          '<span class="thumb" aria-hidden="true"></span><span class="pair-or" aria-hidden="true">o</span>' +
          p.map((label, s) => '<button type="button" class="side" role="radio" aria-checked="' + (side === s) + '" data-act="pair" data-q="' + q.id + '" data-i="' + i + '" data-s="' + s + '">' + esc(label) + '</button>').join('') +
          '</div>';
      }).join('') + '</div>';
    }
    if (q.type === 'groups') {
      body = q.g.map((g, gi) => '<div class="group"><p class="glabel" id="' + q.id + '-g' + gi + '">' + esc(g.l) + '</p>' +
        '<div class="opts" role="group" aria-labelledby="' + q.id + '-g' + gi + '">' +
        g.o.map((v) => optBtn(q, v, v, a[gi].includes(v), null, ' data-g="' + gi + '"')).join('') + '</div></div>').join('');
      hint = 'Pueden elegir varias opciones en cada grupo.';
    }
    if (q.detail) {
      body += '<div class="field detail"><label for="' + q.id + '-d">' + esc(q.detail) + ' <span class="opt-t">Opcional</span></label>' +
        '<div class="line box"><textarea class="area sm" id="' + q.id + '-d" data-q="' + q.id + '" data-k="detail">' + esc(a.detail) + '</textarea></div></div>';
    }

    return '<article class="q" id="' + q.id + '" style="--i:' + (k + 2) + '">' +
      '<div class="q-head"><p class="q-num">Pregunta ' + pad(q.n) + ' <span>/ ' + Q.length + (q.opt ? ' · Opcional' : '') + '</span></p>' +
      '<h3 id="' + tid + '">' + esc(q.t) + '</h3>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + '</div>' +
      body + '<p class="err" id="' + q.id + '-err"></p></article>';
  }

  function footer(backLabel, nextLabel, nextShort, act) {
    return '<footer class="step-f" style="--i:20">' +
      '<button type="button" class="btn-ghost" data-act="back">' + ARR_L + '<span>' + backLabel + '</span></button>' +
      '<div class="right"><span class="kb"><kbd>Ctrl</kbd>+<kbd>Enter</kbd></span>' +
      '<button type="button" class="btn" data-act="' + (act || 'next') + '"><span class="lbl-long">' + nextLabel + '</span><span class="lbl-short">' + (nextShort || 'Siguiente') + '</span>' + ARR + '</button></div>' +
      '</footer>';
  }

  /* ---------- Vistas ---------- */
  function viewIntro() {
    const resume = resumeStep > S_INTRO && resumeStep < S_DONE;
    const route = B.map((b, i) => '<li><b>' + pad(i + 1) + '</b>' + esc(b.name) + '</li>').join('');
    return '<section class="intro" aria-labelledby="intro-h">' +
      '<div class="intro-txt">' +
        '<p class="eyebrow" data-e style="--d:0">Brief de marca · Rebranding</p>' +
        '<h1 id="intro-h" data-e style="--d:1" tabindex="-1">Construyamos la nueva línea visual de <em>360 Pádel</em>.</h1>' +
        '<p class="lead" data-e style="--d:2">Este brief nos ayuda a entender la marca, su público y lo que esperan del rebranding. Cada respuesta se convierte en una decisión de diseño: tipografía, fotografía, patrones, íconos, plantillas y video.</p>' +
        '<ul class="facts" data-e style="--d:3"><li><b>30</b><span>preguntas</span></li><li><b>9</b><span>bloques</span></li><li><b>15–20</b><span>minutos</span></li></ul>' +
        '<div class="cta" data-e style="--d:4">' +
          (resume
            ? '<button type="button" class="btn btn-lg" data-act="resume">Continuar donde quedaron' + ARR + '</button><button type="button" class="link muted" data-act="restart">Empezar de nuevo</button>'
            : '<button type="button" class="btn btn-lg" data-act="start">Empezar el brief' + ARR + '</button><p class="tip">El avance se guarda en este dispositivo: pueden pausar y retomar cuando quieran.</p>') +
        '</div>' +
        '<ol class="route" data-e style="--d:5" aria-label="Bloques del brief">' + route + '</ol>' +
      '</div>' +
      courtSVG() +
    '</section>';
  }

  function courtSVG() {
    // Cancha de pádel vista desde arriba (20 × 10 m) con el giro "360" alrededor
    return '<figure class="court" aria-hidden="true" data-e style="--d:2">' +
      '<svg viewBox="0 0 320 400" preserveAspectRatio="xMidYMid meet">' +
        '<circle class="ring-d draw" pathLength="1" cx="160" cy="200" r="176" style="--t:1.4s;--w:.9s"/>' +
        '<rect class="ln draw" pathLength="1" x="80" y="40" width="160" height="320" style="--t:1.1s;--w:.2s"/>' +
        '<line class="ln draw" pathLength="1" x1="80" y1="88.8" x2="240" y2="88.8" style="--t:.5s;--w:.9s"/>' +
        '<line class="ln draw" pathLength="1" x1="80" y1="311.2" x2="240" y2="311.2" style="--t:.5s;--w:1s"/>' +
        '<line class="ln draw" pathLength="1" x1="160" y1="88.8" x2="160" y2="311.2" style="--t:.6s;--w:1.15s"/>' +
        '<line class="ln net draw" pathLength="1" x1="64" y1="200" x2="256" y2="200" style="--t:.6s;--w:1.3s"/>' +
        '<line class="ln thin draw" pathLength="1" x1="80" y1="64" x2="240" y2="64" style="--t:.5s;--w:1.35s"/>' +
        '<line class="ln thin draw" pathLength="1" x1="80" y1="336" x2="240" y2="336" style="--t:.5s;--w:1.4s"/>' +
        '<g class="ring-g"><circle class="ring draw" pathLength="1" cx="160" cy="200" r="150" style="--t:1.5s;--w:1.1s"/></g>' +
        '<g class="ball-g"><circle class="ball" r="7"><animateMotion dur="1.1s" begin="indefinite" fill="freeze" path="M160 318 C228 250 220 150 160 82" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".77 0 .175 1"/></circle></g>' +
        '<text class="deg" x="258" y="58">360°</text>' +
        '<text class="tag" x="160" y="392" text-anchor="middle">20 × 10 M</text>' +
      '</svg></figure>';
  }

  function viewContact() {
    const c = S.c;
    const f = (id, label, type, val, ac, ph, extra) =>
      '<div class="field" data-field="' + id + '"><label for="c-' + id + '">' + label + '</label>' +
      '<div class="line"><input class="inp" id="c-' + id + '" type="' + type + '" data-c="' + id + '" value="' + esc(val) + '" autocomplete="' + ac + '" placeholder="' + ph + '" aria-describedby="c-' + id + '-err" ' + (extra || '') + '></div>' +
      '<p class="err" id="c-' + id + '-err"></p></div>';
    return '<header class="step-h" style="--i:0"><p class="eyebrow">Antes de empezar</p>' +
      '<h2 tabindex="-1">¿Quién responde el brief?</h2>' +
      '<p class="lead">Así sabremos con quién conversar sobre las respuestas. Lo ideal es que lo responda el equipo de comunicaciones.</p>' +
      '<div class="step-m"><span class="chip blue">Datos de contacto</span><span class="chip">3 campos</span></div></header>' +
      '<div class="contact" style="--i:1">' +
        f('name', 'Nombre completo', 'text', c.name, 'name', 'Nombre y apellido') +
        f('email', 'Correo electrónico', 'email', c.email, 'email', 'nombre@correo.com', 'inputmode="email" spellcheck="false"') +
        f('phone', 'Número de teléfono', 'tel', c.phone, 'tel', '+57 300 000 0000', 'inputmode="tel"') +
      '</div>' +
      footer('Inicio', 'Empezar: ' + B[0].name, 'Empezar');
  }

  function viewBlock(bi) {
    const b = B[bi];
    const first = b.qs[0].n, last = b.qs[b.qs.length - 1].n;
    const next = bi < B.length - 1 ? 'Siguiente: ' + B[bi + 1].name : 'Revisar respuestas';
    const nextLabel = S.fromReview ? 'Guardar y volver a la revisión' : next;
    return '<header class="step-h" style="--i:0"><p class="eyebrow">Bloque ' + pad(bi + 1) + ' de ' + pad(B.length) + '</p>' +
      '<h2 tabindex="-1">' + esc(b.name) + '</h2><p class="lead">' + esc(b.d) + '</p>' +
      '<div class="step-m"><span class="chip blue">' + b.qs.length + (b.qs.length === 1 ? ' pregunta' : ' preguntas') + '</span>' +
      '<span class="chip">Preguntas ' + pad(first) + (last !== first ? '–' + pad(last) : '') + '</span></div></header>' +
      '<div class="qs">' + b.qs.map(qHTML).join('') + '</div>' +
      footer(bi === 0 ? 'Contacto' : B[bi - 1].name, nextLabel, S.fromReview ? 'Guardar' : (bi < B.length - 1 ? 'Siguiente' : 'Revisar'));
  }

  function viewReview() {
    const c = S.c;
    const row = (dt, dd) => '<div><dt>' + esc(dt) + '</dt><dd' + (dd ? '' : ' class="empty"') + '>' + esc(dd || 'Sin respuesta') + '</dd></div>';
    const contact = '<section class="rv-b"><div class="rv-h"><h3><span>00</span>Contacto</h3><button type="button" class="link" data-act="edit" data-s="' + S_CONTACT + '">Editar</button></div>' +
      '<dl>' + row('Nombre completo', c.name) + row('Correo electrónico', c.email) + row('Teléfono', c.phone) + '</dl></section>';
    const blocks = B.map((b, i) => '<section class="rv-b"><div class="rv-h"><h3><span>' + pad(i + 1) + '</span>' + esc(b.name) + '</h3>' +
      '<button type="button" class="link" data-act="edit" data-s="' + (S_FIRST + i) + '" aria-label="Editar bloque ' + esc(b.name) + '">Editar</button></div><dl>' +
      b.qs.map((q) => {
        let r = row(pad(q.n) + '. ' + q.t, fmt(q));
        if (q.detail && get(q).detail.trim()) r += row(q.detail, get(q).detail.trim());
        return r;
      }).join('') + '</dl></section>').join('');
    return '<header class="step-h" style="--i:0"><p class="eyebrow">Último paso</p>' +
      '<h2 tabindex="-1">Revisen antes de enviar</h2>' +
      '<p class="lead">Este es el brief completo. Si algo no está como lo quieren, editen el bloque y vuelvan aquí.</p>' +
      '<div class="step-m"><span class="chip blue">' + Q.filter(answered).length + ' de ' + Q.length + ' respondidas</span></div></header>' +
      '<div class="rv" style="--i:1">' + contact + blocks + '</div>' +
      '<div class="send-err" id="send-err" role="alert" hidden style="--i:2"></div>' +
      '<form class="sr" aria-hidden="true"><label>No llenar <input type="text" name="_gotcha" id="gotcha" tabindex="-1" autocomplete="off"></label></form>' +
      footer(B[B.length - 1].name, 'Enviar el brief', 'Enviar', 'submit');
  }

  function viewDone() {
    const first = (S.c.name || '').trim().split(/\s+/)[0];
    const ct = C.contacto || {};
    const wa = ct.whatsapp ? 'https://wa.me/' + ct.whatsapp + '?text=' + encodeURIComponent('Hola Edwar, ya enviamos el brief de marca de 360 Pádel.') : '';
    return '<section class="done" aria-labelledby="done-h">' +
      '<div class="done-txt">' +
        '<svg class="okmark" viewBox="0 0 72 72" aria-hidden="true" data-e style="--d:0"><circle class="draw" pathLength="1" cx="36" cy="36" r="33" style="--t:.7s;--w:.1s"/><path class="draw" pathLength="1" d="M22 37l10 10 19-21" style="--t:.45s;--w:.65s"/></svg>' +
        '<p class="eyebrow" data-e style="--d:1">Brief recibido</p>' +
        '<h1 id="done-h" tabindex="-1" data-e style="--d:2">Gracias' + (first ? ', ' + esc(first) : '') + '. Ya tenemos el punto de partida.</h1>' +
        '<p class="lead" data-e style="--d:3">Con estas respuestas arrancamos el diagnóstico y la dirección visual de 360 Pádel. Los contactaré pronto para revisar los siguientes pasos.</p>' +
        '<div class="cta" data-e style="--d:4"><button type="button" class="btn" data-act="pdfwa">Enviar PDF por WhatsApp' + ARR + '</button></div>' +
        '<div class="contact-l" data-e style="--d:4">' +
          (ct.correo ? '<a class="link" href="mailto:' + esc(ct.correo) + '">' + esc(ct.correo) + '</a>' : '') +
          (wa ? '<a class="link" href="' + wa + '" target="_blank" rel="noopener">Escribir por WhatsApp</a>' : '') +
        '</div>' +
        '<p class="sign" data-e style="--d:5"><b>' + esc(ct.nombre || 'Jhon Edwar Hernández Cuevas') + '</b>Diseñador Gráfico & Publicista · Estudio Creativo</p>' +
      '</div>' +
      '<div class="next-l" data-e style="--d:3"><p class="rail-t" id="next-t">Lo que sigue</p><ol aria-labelledby="next-t">' +
        '<li><b>01</b><span>Diagnóstico<small>Lectura del brief, del feed actual y de los archivos de marca.</small></span></li>' +
        '<li><b>02</b><span>Concepto<small>Moodboard con dos rutas visuales para elegir.</small></span></li>' +
        '<li><b>03</b><span>Sistema gráfico<small>Plantillas por formato, patrones, íconos y línea para video.</small></span></li>' +
        '<li><b>04</b><span>Manual de identidad<small>Usos del logo, colores, tipografía, fotografía y aplicaciones.</small></span></li>' +
      '</ol></div>' +
    '</section>';
  }

  /* ---------- Carcasa con el recorrido ---------- */
  const RAIL = [{ s: S_CONTACT, n: '00', l: 'Contacto' }].concat(B.map((b, i) => ({ s: S_FIRST + i, n: pad(i + 1), l: b.name, c: b.qs.length })), [{ s: S_REVIEW, n: '✓', l: 'Revisión' }]);
  const CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6"/></svg>';

  function ensureShell() {
    if ($('.shell')) return;
    app.innerHTML = '<div class="shell">' +
      '<nav class="rail" aria-label="Recorrido del brief"><p class="rail-t">Recorrido</p><p class="rail-p"></p>' +
      '<div class="rail-mini" aria-hidden="true">' + RAIL.map(() => '<i></i>').join('') + '</div>' +
      '<div class="rail-list"><span class="rail-ind" aria-hidden="true"></span><ol>' + RAIL.map((r) =>
        '<li><button type="button" class="rail-i" data-act="jump" data-s="' + r.s + '"><span class="rail-n">' + r.n + '</span><span>' + esc(r.l) + '</span><span class="rail-s">' + CHECK + '</span></button></li>').join('') +
      '</ol></div></nav><div class="stage"><div class="stage-in" id="stage"></div></div></div>';
  }

  function blockDone(s) {
    if (s === S_CONTACT) return contactErrors(true).length === 0;
    if (s >= S_FIRST && s < S_REVIEW) return B[s - S_FIRST].qs.every((q) => q.opt || answered(q));
    return false;
  }

  function updateRail() {
    const btns = $$('.rail-i');
    const minis = $$('.rail-mini i');
    btns.forEach((b, k) => {
      const s = RAIL[k].s;
      const cur = s === S.step;
      const done = !cur && blockDone(s);
      b.classList.toggle('is-current', cur);
      b.classList.toggle('is-done', done);
      if (cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.setAttribute('aria-disabled', s > S.max ? 'true' : 'false');
      if (minis[k]) { minis[k].classList.toggle('is-current', cur); minis[k].classList.toggle('is-done', done || s < S.step); }
    });
    const curBtn = btns.find((b) => b.classList.contains('is-current'));
    const ind = $('.rail-ind');
    if (curBtn && ind) {
      const li = curBtn.parentElement;
      ind.style.transform = 'translateY(' + li.offsetTop + 'px)';
      ind.style.height = li.offsetHeight + 'px';
    }
    const p = $('.rail-p');
    if (p && window.innerWidth <= 960) {
      const r = RAIL.find((x) => x.s === S.step);
      p.innerHTML = r ? (S.step >= S_FIRST && S.step < S_REVIEW ? 'Bloque <b>' + r.n + '</b> de ' + pad(B.length) + ' · ' + esc(r.l) : '<b>' + esc(r.l) + '</b>') : '';
    } else progress();
  }

  /* ---------- Navegación ---------- */
  let busy = false;
  function render(step, dir) {
    dir = dir || 1;
    const prev = S.step;
    S.step = step;
    S.max = Math.max(S.max, Math.min(step, S_REVIEW));
    if (step === S_DONE) { clearTimeout(saveT); try { localStorage.removeItem(KEY); } catch (e) { /* nada */ } }
    else save();

    if (step === S_INTRO || step === S_DONE) {
      const html = step === S_INTRO ? viewIntro() : viewDone();
      const swap = () => {
        app.innerHTML = html;
        window.scrollTo(0, 0);
        enterOnce();
        const h = $('h1', app); if (h) h.focus({ preventScroll: true });
        progress();
      };
      if (prev !== step && app.firstElementChild && !reduce.matches) {
        app.firstElementChild.style.transition = 'opacity .2s var(--ease-in)';
        app.firstElementChild.style.opacity = '0';
        setTimeout(swap, 200);
      } else swap();
      return;
    }

    const fresh = !$('.shell');
    const html = step === S_CONTACT ? viewContact() : step === S_REVIEW ? viewReview() : viewBlock(step - S_FIRST);
    const paint = () => {
      ensureShell();
      const stage = $('#stage');
      stage.style.setProperty('--dir', dir);
      stage.classList.remove('leave', 'enter');
      stage.innerHTML = html;
      window.scrollTo(0, 0);
      void stage.offsetWidth;
      stage.classList.add('enter');
      $$('.area', stage).forEach(autosize);
      updateRail();
      progress();
      const h = $('h2', stage); if (h) h.focus({ preventScroll: true });
      announce(h ? h.textContent : '');
      busy = false;
    };

    if (fresh) {
      if (app.firstElementChild && !reduce.matches) {
        app.firstElementChild.style.transition = 'opacity .2s var(--ease-in)';
        app.firstElementChild.style.opacity = '0';
        busy = true; setTimeout(paint, 200);
      } else paint();
      return;
    }
    const stage = $('#stage');
    if (reduce.matches) { paint(); return; }
    busy = true;
    stage.style.setProperty('--dir', dir);
    stage.classList.remove('enter');
    stage.classList.add('leave');
    setTimeout(paint, 180);
  }

  let ballT;
  function enterOnce() {
    app.classList.add('js-enter');
    app.classList.remove('entered');
    void app.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => app.classList.add('entered')));
    const g = $('.ball-g', app);
    if (!g) return;
    const m = $('animateMotion', g);
    clearTimeout(ballT);
    if (reduce.matches || !m || !m.beginElement) { g.setAttribute('transform', 'translate(160 82)'); if (m) m.remove(); g.style.opacity = 1; return; }
    ballT = setTimeout(() => { g.style.opacity = 1; m.beginElement(); }, 2250);
  }

  /* ---------- Validación ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_RE = /^[+0-9 ()-]{7,}$/;
  function contactErrors(silent) {
    const c = S.c, errs = [];
    if (c.name.trim().length < 3) errs.push(['name', 'Escriban su nombre completo.']);
    if (!EMAIL_RE.test(c.email.trim())) errs.push(['email', 'Escriban un correo válido.']);
    if (!PHONE_RE.test(c.phone.trim())) errs.push(['phone', 'Escriban un número de teléfono válido.']);
    if (!silent) {
      ['name', 'email', 'phone'].forEach((id) => {
        const e = errs.find((x) => x[0] === id);
        const fEl = $('[data-field="' + id + '"]');
        const errEl = $('#c-' + id + '-err');
        if (!fEl) return;
        fEl.classList.toggle('has-err', !!e);
        errEl.textContent = e ? e[1] : '';
        errEl.classList.toggle('on', !!e);
        $('#c-' + id).setAttribute('aria-invalid', e ? 'true' : 'false');
      });
    }
    return errs;
  }

  function showQErr(q, msg) {
    const el = $('#' + q.id);
    if (!el) return;
    const err = $('#' + q.id + '-err', el);
    el.classList.toggle('has-err', !!msg);
    err.textContent = msg || '';
    err.classList.toggle('on', !!msg);
  }

  function validateStep() {
    if (S.step === S_CONTACT) {
      const errs = contactErrors(false);
      if (errs.length) { const f = $('#c-' + errs[0][0]); f.focus(); announce(errs[0][1]); return false; }
      return true;
    }
    if (S.step >= S_FIRST && S.step < S_REVIEW) {
      const bad = B[S.step - S_FIRST].qs.filter((q) => { const m = errorFor(q); showQErr(q, m); return !!m; });
      if (bad.length) {
        const el = $('#' + bad[0].id);
        el.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
        if (!reduce.matches) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
        const focusable = $('textarea, button.opt, button.side', el);
        if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 300);
        announce('Faltan ' + bad.length + (bad.length === 1 ? ' respuesta' : ' respuestas') + ' en este bloque.');
        return false;
      }
    }
    return true;
  }

  function next() {
    if (busy) return;
    if (!validateStep()) return;
    if (S.fromReview && S.step < S_REVIEW) { S.fromReview = false; render(S_REVIEW, 1); return; }
    render(S.step + 1, 1);
  }
  function back() {
    if (busy) return;
    if (S.fromReview && S.step < S_REVIEW) { S.fromReview = false; render(S_REVIEW, -1); return; }
    render(Math.max(S_INTRO, S.step - 1), -1);
  }

  /* ---------- Sincronizar estado sin repintar ---------- */
  function syncQ(q) {
    const el = $('#' + q.id);
    if (!el) return;
    const a = get(q);
    if (q.type === 'single') {
      $$('.opt', el).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === a.v)));
    }
    if (q.type === 'multi') {
      const capped = q.max && a.v.length >= q.max;
      $$('.opt', el).forEach((b) => {
        const on = a.v.includes(b.dataset.v);
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('is-capped', !!capped && !on);
      });
      const cnt = $('[data-count]', el);
      if (cnt) cnt.textContent = a.v.length + ' de ' + q.max;
    }
    if (q.type === 'groups') {
      $$('.opt', el).forEach((b) => b.setAttribute('aria-pressed', String(a[+b.dataset.g].includes(b.dataset.v))));
    }
    if (q.type === 'pairs') {
      a.forEach((side, i) => {
        const p = $('[data-pair="' + q.id + '-' + i + '"]', el);
        if (side >= 0) p.dataset.side = side;
        $$('.side', p).forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.s === side)));
      });
    }
    if (q.other) {
      const on = q.type === 'single' ? a.v === 'Otro' : a.v.includes('Otro');
      const r = $('[data-other="' + q.id + '"]', el);
      const wasOn = r.classList.contains('on');
      r.classList.toggle('on', on);
      const inp = $('input', r);
      if (on) inp.removeAttribute('tabindex'); else inp.setAttribute('tabindex', '-1');
      if (on && !wasOn) setTimeout(() => inp.focus({ preventScroll: true }), 180);
    }
    if (el.classList.contains('has-err') && !errorFor(q)) showQErr(q, '');
    progress();
    save();
  }

  const byId = (id) => Q.find((q) => q.id === id);

  function pick(btn) {
    const q = byId(btn.dataset.q);
    const a = get(q);
    const v = btn.dataset.v;
    if (q.type === 'single') a.v = v;
    if (q.type === 'multi') {
      const i = a.v.indexOf(v);
      if (i >= 0) a.v.splice(i, 1);
      else if (q.max && a.v.length >= q.max) {
        const cnt = $('[data-count="' + q.id + '"]');
        if (cnt) { cnt.classList.remove('bump'); void cnt.offsetWidth; cnt.classList.add('bump'); }
        announce('Pueden elegir hasta ' + q.max + ' opciones. Quiten una para cambiarla.');
        return;
      } else a.v.push(v);
    }
    if (q.type === 'groups') {
      const g = a[+btn.dataset.g];
      const i = g.indexOf(v);
      if (i >= 0) g.splice(i, 1); else g.push(v);
    }
    syncQ(q);
  }

  /* ---------- Envío ---------- */
  function payload() {
    const c = S.c;
    const d = {
      _subject: 'Brief de marca 360 Pádel · ' + c.name.trim(),
      'Nombre completo': c.name.trim(),
      email: c.email.trim(),
      'Teléfono': c.phone.trim()
    };
    Q.forEach((q) => {
      d[pad(q.n) + ' · ' + q.b + ' · ' + q.t] = fmt(q) || '—';
      if (q.detail) d[pad(q.n) + ' · ' + q.detail] = get(q).detail.trim() || '—';
    });
    d['Enviado'] = new Date().toLocaleString('es-CO');
    return d;
  }

  function summaryText() {
    const d = payload();
    return Object.keys(d).filter((k) => k !== '_subject').map((k) => k + '\n' + d[k]).join('\n\n');
  }

  let lastData = null;
  function notifyExtras(data) {
    const w = C.whatsapp || {};
    if (w.callmebotApiKey && w.phone) {
      const text = 'Nuevo brief de marca de 360 Pádel recibido. Revisa tu correo para ver las respuestas.';
      const img = new Image();
      img.src = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(w.phone) + '&text=' + encodeURIComponent(text) + '&apikey=' + encodeURIComponent(w.callmebotApiKey);
    }
    if (C.webhookUrl) {
      try { fetch(C.webhookUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(data) }); } catch (e) { /* opcional */ }
    }
  }

  function sendError(msg) {
    const box = $('#send-err');
    const ct = C.contacto || {};
    box.innerHTML = '<b>' + esc(msg) + '</b><span>Sus respuestas siguen guardadas en este dispositivo. Pueden intentarlo de nuevo o copiarlas y enviarlas por correo.</span>' +
      '<div class="row"><button type="button" class="link" data-act="copy">Copiar respuestas</button>' +
      (ct.correo ? '<a class="link" href="mailto:' + esc(ct.correo) + '?subject=' + encodeURIComponent('Brief de marca 360 Pádel') + '">Abrir el correo</a>' : '') + '</div>';
    box.hidden = false;
    box.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
  }

  async function submit(btn) {
    if (busy) return;
    if ($('#gotcha') && $('#gotcha').value) return;
    // Revisar que todo esté completo
    if (contactErrors(true).length) { S.fromReview = true; render(S_CONTACT, -1); setTimeout(() => contactErrors(false), 400); return; }
    const missing = Q.find((q) => !q.opt && !answered(q));
    if (missing) {
      S.fromReview = true;
      render(S_FIRST + B.findIndex((b) => b.name === missing.b), -1);
      setTimeout(validateStep, 450);
      return;
    }
    if (!C.formspreeId) { sendError('El envío aún no está configurado (falta el ID de Formspree en js/config.js).'); return; }

    const data = payload();
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span><span>Enviando…</span>';
    $('#send-err').hidden = true;
    try {
      const r = await fetch('https://formspree.io/f/' + encodeURIComponent(C.formspreeId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      if (!r.ok) {
        let m = 'No pudimos enviar el brief (' + r.status + ').';
        try { const j = await r.json(); if (j && j.errors && j.errors[0]) m = 'No pudimos enviar el brief: ' + j.errors[0].message; } catch (e) { /* sin cuerpo */ }
        throw new Error(m);
      }
      notifyExtras(data);
      lastData = data;
      try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
      render(S_DONE, 1);
      if (window.BriefPDF) window.BriefPDF.prepare(lastData).catch(() => {});
    } catch (e) {
      btn.disabled = false;
      btn.innerHTML = label;
      sendError(e && e.message && /brief/.test(e.message) ? e.message : 'No pudimos enviar el brief. Revisen la conexión a internet.');
    }
  }

  /* ---------- Textareas que crecen ---------- */
  const nativeSizing = CSS.supports && CSS.supports('field-sizing', 'content');
  function autosize(t) {
    if (nativeSizing) return;
    t.style.height = 'auto';
    t.style.height = Math.min(t.scrollHeight + 4, 420) + 'px';
  }

  /* ---------- Eventos ---------- */
  app.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || t.getAttribute('aria-disabled') === 'true') return;
    const act = t.dataset.act;
    if (act === 'start') { render(S_CONTACT, 1); }
    else if (act === 'resume') { render(Math.max(S_CONTACT, resumeStep), 1); }
    else if (act === 'restart') {
      S = { step: 0, max: 0, a: {}, c: { name: '', email: '', phone: '' }, fromReview: false };
      try { localStorage.removeItem(KEY); } catch (x) { /* nada */ }
      render(S_CONTACT, 1);
    }
    else if (act === 'next') next();
    else if (act === 'back') back();
    else if (act === 'submit') submit(t);
    else if (act === 'pick') pick(t);
    else if (act === 'pair') {
      const q = byId(t.dataset.q);
      get(q)[+t.dataset.i] = +t.dataset.s;
      syncQ(q);
    }
    else if (act === 'jump') {
      const s = +t.dataset.s;
      if (s === S.step) return;
      S.fromReview = false;
      render(s, s > S.step ? 1 : -1);
    }
    else if (act === 'edit') { S.fromReview = true; render(+t.dataset.s, -1); }
    else if (act === 'pdfwa') {
      if (window.BriefPDF && lastData) window.BriefPDF.share(t, lastData);
    }
    else if (act === 'copy') {
      const txt = summaryText();
      const ok = () => { t.textContent = 'Copiadas ✓'; announce('Respuestas copiadas'); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, () => fallbackCopy(txt, ok)); else fallbackCopy(txt, ok);
    }
  });

  function fallbackCopy(txt, ok) {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); ok(); } catch (e) { /* nada */ }
    ta.remove();
  }

  app.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.c) {
      S.c[t.dataset.c] = t.value;
      const f = t.closest('.field');
      if (f && f.classList.contains('has-err')) contactErrors(false);
      save();
      return;
    }
    if (!t.dataset.q) return;
    const q = byId(t.dataset.q);
    const a = get(q);
    const k = t.dataset.k;
    if (q.type === 'long' && k === 'v') S.a[q.id] = t.value; else a[k] = t.value;
    if (t.tagName === 'TEXTAREA') autosize(t);
    const el = $('#' + q.id);
    if (el && el.classList.contains('has-err') && !errorFor(q)) showQErr(q, '');
    progress();
    save();
  });

  // Flechas dentro de los grupos de opción única
  app.addEventListener('keydown', (e) => {
    const t = e.target;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      const btn = $('.step-f [data-act="next"], .step-f [data-act="submit"]');
      if (btn) btn.click();
      return;
    }
    if (e.key === 'Enter' && t.matches('input.inp')) {
      e.preventDefault();
      if (S.step === S_CONTACT) {
        const ins = $$('input.inp');
        const i = ins.indexOf(t);
        if (i < ins.length - 1) ins[i + 1].focus(); else next();
      }
      return;
    }
    if (t.matches('[role="radio"]') && ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
      const group = t.closest('[role="radiogroup"]');
      const radios = $$('[role="radio"]', group);
      const i = radios.indexOf(t);
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
      const n = radios[(i + d + radios.length) % radios.length];
      e.preventDefault();
      n.focus();
      n.click();
    }
  });

  window.addEventListener('resize', () => { if ($('.shell')) updateRail(); });

  /* ---------- Arranque ---------- */
  app.innerHTML = viewIntro();
  enterOnce();
  progress();
  if (resumeStep > S_INTRO) saved.classList.add('on');
})();
