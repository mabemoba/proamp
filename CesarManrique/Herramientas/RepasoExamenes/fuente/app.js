// Menú general de repaso de exámenes. Rutas por hash:
//   #/                      inicio: carrusel con las asignaturas
//   #/PRO                   una asignatura (apartado Examen)
//   #/PRO/resumen           una asignatura en el apartado Resumen (también examen | ayuda)
//   #/PRO/ut2/creador       el creador de ese examen, dentro del menú
//   #/PRO/ut3/real/0        el examen real n.º 0 de ese examen
//   #/PRO/ut2/repaso/0      el resumen n.º 0 de ese examen
//   #/BAE/ut5/ayuda/0       la ayuda n.º 0 de ese examen (TutorBD…)
'use strict';
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = 'concep.repasoExamenes.tema';
// Siempre se abre en claro; el botón cambia el tema solo mientras la página está abierta
const leerTema = () => 'light';
const guardarTema = t => { try { localStorage.setItem(LS, t); } catch (e) { /* sin almacenamiento: no pasa nada */ } };
let tema = leerTema();
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const IC = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5v14M15 5v14"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4l13 8-13 8z"/></svg>',
  examen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  ayuda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/></svg>',
  ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  vacio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>'
};
// Ilustración de cada asignatura (viewBox 200×200, trazo con currentColor)
const ARTE = {
  BAE: '<ellipse cx="78" cy="46" rx="50" ry="16"/><path d="M28 46v84c0 9 22 16 50 16s50-7 50-16V46"/><path d="M28 74c0 9 22 16 50 16s50-7 50-16M28 102c0 9 22 16 50 16s50-7 50-16"/><rect x="116" y="118" width="70" height="54" rx="6"/><path d="M116 136h70M116 154h70M139 118v54M162 118v54"/>',
  ITK: '<path d="M78 22l50 18v40c0 34-22 58-50 70-28-12-50-36-50-70V40z"/><path d="M78 62v44M56 84h44"/><path d="M96 168h22l10-22 14 40 10-26 10 8h22"/>',
  ETS: '<circle cx="46" cy="36" r="11"/><circle cx="46" cy="164" r="11"/><circle cx="118" cy="86" r="11"/><path d="M46 47v106M118 97c0 30-72 20-72 46"/><circle cx="150" cy="150" r="17"/><path d="M150 122v10M150 168v10M122 150h10M168 150h10M130 130l7 7M163 163l7 7M130 170l7-7M163 137l7-7"/>',
  IKL: '<path d="M30 28h96a12 12 0 0 1 12 12v44a12 12 0 0 1-12 12H72l-24 20V96H30a12 12 0 0 1-12-12V40a12 12 0 0 1 12-12z"/><path d="M92 112h78a12 12 0 0 1 12 12v34a12 12 0 0 1-12 12h-10v18l-22-18H92a12 12 0 0 1-12-12v-34a12 12 0 0 1 12-12z"/><text x="48" y="74" font-family="Arial, sans-serif" font-weight="700" font-size="34" fill="currentColor" stroke="none">Hi!</text><text x="104" y="152" font-family="Arial, sans-serif" font-weight="700" font-size="28" fill="currentColor" stroke="none">Aa</text>',
  DJK: '<path d="M50 96a26 26 0 0 1 2-52 34 34 0 0 1 64-8 26 26 0 0 1 18 60z"/><circle cx="36" cy="160" r="10"/><circle cx="100" cy="176" r="10"/><circle cx="166" cy="150" r="10"/><path d="M60 96l-20 54M92 96l6 70M120 96l40 46M46 160l44 14M110 174l46-20"/>',
  SSF: '<rect x="24" y="26" width="100" height="36" rx="7"/><rect x="24" y="72" width="100" height="36" rx="7"/><rect x="24" y="118" width="100" height="36" rx="7"/><path d="M40 44h4M40 90h4M40 136h4M84 44h26M84 90h26M84 136h26"/><rect x="138" y="124" width="46" height="46" rx="7"/><path d="M150 124v-10M172 124v-10M150 170v10M172 170v10M138 136h-10M138 158h-10M184 136h10M184 158h10"/>',
  PRO: '<rect x="16" y="26" width="140" height="102" rx="11"/><path d="M16 48h140"/><circle cx="30" cy="37" r="3"/><circle cx="42" cy="37" r="3"/><path d="M44 70l-12 12 12 12M62 70h56M62 86h38M62 102h64"/><path d="M128 146h46v22a23 23 0 0 1-46 0z"/><path d="M174 152h6a9 9 0 0 1 0 18h-6"/><path d="M140 134c0-6 6-6 6-12M156 134c0-6 6-6 6-12"/>',
  LND: '<path d="M58 34L22 70l36 36M118 34l36 36-36 36M98 26L78 114"/><circle cx="120" cy="142" r="9"/><circle cx="76" cy="178" r="8"/><circle cx="120" cy="178" r="8"/><circle cx="164" cy="178" r="8"/><path d="M120 151v19M114 148l-32 24M126 148l32 24"/>'
};
const arte = (id, cls) => ARTE[id] ? '<svg class="' + cls + '" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ARTE[id] + '</svg>' : '';
const mezclar = (hex, otro, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * p + parseInt(otro.slice(i, i + 2), 16) * (1 - p)).toString(16).padStart(2, '0')).join('');
const svgUrl = (w, h, color, cuerpo) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" color="' + color + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + cuerpo + '</svg>') + '")';
// Fondo de la página de una asignatura: su ilustración repetida
const fondoAsig = (id, color) => svgUrl(320, 320, color, '<g transform="translate(18 18) scale(.62)">' + ARTE[id] + '</g><g opacity=".7" transform="translate(178 170) scale(.5) rotate(-14 100 100)">' + ARTE[id] + '</g>');
// Fondo de la portada: las 8 ilustraciones, cada una con su color
const fondoPortada = oscuroTema => svgUrl(720, 360, '#000', ASIGNATURAS.map((a, k) =>
  '<g color="' + (oscuroTema ? mezclar(a.color, '#ffffff', .6) : a.color) + '" transform="translate(' + (24 + (k % 4) * 176 + (k >= 4 ? 70 : 0)) % 720 + ' ' + (24 + Math.floor(k / 4) * 178) + ') scale(.62) rotate(' + (k % 2 ? 10 : -8) + ' 100 100)">' + ARTE[a.id] + '</g>').join(''));
const LOCKUP = '<a class="c-lockup" href="#/" aria-label="Inicio"><svg viewBox="0 0 68 194" aria-hidden="true"><use href="#concep-simbolo"/></svg><span class="c-wordmark">Pro<b>AMP</b></span></a>';
const CREDITOS = '<p class="aviso creditos">Los exámenes se basan en el repaso de 1.º DAM de JoseConcep10 (<a href="https://github.com/JoseConcep10/1DAM" target="_blank" rel="noopener">github.com/JoseConcep10/1DAM</a>).</p>';

// Texto legible sobre el color de la asignatura (blanco o negro según su luminancia)
function lum(hex) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
}
function tinta(hex) { const L = lum(hex); return (1.05) / (L + .05) >= (L + .05) / .05 ? '#FFFFFF' : '#0B0B0C'; }
// Los colores muy oscuros (DJK, SSF) se aclaran en el tema oscuro para que se vean sobre el negro
const oscuro = hex => lum(hex) < .09;
const varsColor = a => 'style="--c0:' + a.color + ';--t0:' + tinta(a.color) + '"' + (oscuro(a.color) ? ' data-oscuro' : '');
const ruta = r => encodeURI(r);
// Nombre unificado: «Creador de examen UT1–UT3», «Resumen del examen UT5» (o «… de teoría» si no hay unidad)
const nombreDoc = (e, tipo) => (tipo === 'creador' ? 'Creador de examen ' : 'Resumen del examen ') + (/^(UT|Unit)/.test(e.unidades) ? e.unidades : 'de ' + e.unidades.toLowerCase());
const nombreCompleto = a => a.nombre + (a.ciclo ? ' (' + a.ciclo + ')' : '');

// Los tres apartados de cada asignatura y qué va en cada uno
const SECCIONES = [
  { id: 'examen', titulo: 'Examen', ico: IC.examen, intro: 'Practica con exámenes como el de verdad: preguntas nuevas cada vez y corrección automática.',
    vacioT: 'Todavía no hay exámenes', vacioP: 'Cuando hagamos un creador de examen para esta asignatura, aparecerá aquí.' },
  { id: 'resumen', titulo: 'Resumen', ico: IC.doc, intro: 'Lo que entra en cada examen en un PDF, con las preguntas más probables.',
    vacioT: 'Todavía no hay resúmenes', vacioP: 'Los resúmenes de examen en PDF de esta asignatura aparecerán aquí.' },
  { id: 'ayuda', titulo: 'Ayuda', ico: IC.ayuda, intro: 'Herramientas que te enseñan a hacer los ejercicios paso a paso.',
    vacioT: 'Todavía no hay ayudas', vacioP: 'Cuando haya un tutor o una herramienta de apoyo para esta asignatura, aparecerá aquí.' }
];
// Documentos de una asignatura, ya repartidos por apartado: { examen: [...], resumen: [...], ayuda: [...] }
function documentos(a) {
  const d = { examen: [], resumen: [], ayuda: [] };
  a.examenes.forEach((e, i) => {
    if (e.creador) d.examen.push({ e, i, tipo: 'creador', j: 0, doc: e.creador, nombre: nombreDoc(e, 'creador') });
    (e.reales || []).forEach((p, j) => d.examen.push({ e, i, tipo: 'real', j, doc: p, nombre: p.titulo || 'Examen real' }));
    (e.repasos || []).forEach((p, j) => d.resumen.push({ e, i, tipo: 'repaso', j, doc: p, nombre: p.titulo || nombreDoc(e, 'repaso') }));
    (e.ayudas || []).forEach((p, j) => d.ayuda.push({ e, i, tipo: 'ayuda', j, doc: p, nombre: p.titulo || 'Ayuda' }));
  });
  return d;
}
// Nombre corto de un documento para listas: «UT2 · Java: …» o su título propio
const etiquetaDoc = x => x.tipo === 'real' || x.tipo === 'ayuda' ? x.nombre : x.e.unidades + ' · ' + x.e.titulo;
const hrefDoc = (a, x) => '#/' + a.id + '/' + x.e.id + '/' + x.tipo + (x.tipo === 'creador' ? '' : '/' + x.j);
const seccionDe = tipo => tipo === 'repaso' ? 'resumen' : tipo === 'ayuda' ? 'ayuda' : 'examen';

function themeClass() { return tema === 'light' ? 'concep' : 'concep-dark'; }
// Los oyentes de window de cada vista se quitan al cambiar de vista
let ctlVista = null;
const sig = () => ({ signal: ctlVista.signal });
function mount(html, asig) {
  if (ctlVista) ctlVista.abort();
  ctlVista = new AbortController();
  document.body.classList.toggle('claro', tema === 'light');
  const root = document.createElement('div');
  root.className = themeClass() + (asig ? ' en-asig' : '');
  if (asig) { root.style.setProperty('--asig0', asig.color); root.style.setProperty('--asig-tinta0', tinta(asig.color)); root.style.setProperty('--asig-contra0', tinta(asig.color) === '#FFFFFF' ? '#000' : '#fff'); if (oscuro(asig.color)) root.dataset.oscuro = ''; }
  if (asig && ARTE[asig.id]) { root.style.setProperty('--arte-claro', fondoAsig(asig.id, asig.color)); root.style.setProperty('--arte-oscuro', fondoAsig(asig.id, mezclar(asig.color, '#ffffff', .55))); }
  else { root.style.setProperty('--arte-claro', fondoPortada(false)); root.style.setProperty('--arte-oscuro', fondoPortada(true)); }
  root.innerHTML = html;
  app.replaceChildren(root);
}
function topBar(centro, derecha) {
  return '<header class="top">' + LOCKUP + '<span class="sep" aria-hidden="true"></span>' + centro + '<div class="grow"></div><div class="acc">' + (derecha || '') +
    '<button class="btn btn--ghost icon-btn" data-tema title="Cambiar tema" aria-label="Cambiar tema claro u oscuro">' + (tema === 'light' ? IC.moon : IC.sun) + '</button></div></header>';
}
function pestanas(actual) {
  return '<nav class="qtabs" aria-label="Asignaturas">' + ASIGNATURAS.map(a =>
    '<a class="qtab" href="#/' + a.id + '" ' + varsColor(a) + ' aria-current="' + (a.id === actual) + '" title="' + esc(nombreCompleto(a)) + '"><span class="dot"></span>' + a.id + '</a>').join('') + '</nav>';
}

/* ================= inicio: carrusel de asignaturas ================= */
const LS_CARR = 'concep.repasoExamenes.carrusel';
// Palanca de tragaperras (oculta hasta el secreto): brazo con bola que gira sobre el eje del soporte
const PALANCA = '<button class="palanca" type="button" hidden aria-label="Tirar de la palanca">' +
  '<span class="pal-soporte" aria-hidden="true"></span><span class="pal-brazo" aria-hidden="true"><span class="pal-bola"></span></span><span class="pal-eje" aria-hidden="true"></span></button>';
// Lluvia de monedas por encima de toda la página; al acabar se borra sola y llama a fin()
// Sonido de casino sintetizado con Web Audio (sin ficheros): swing de fondo mientras la palanca está fuera,
// clic de ruleta al pasar cada tarjeta, tirón de palanca y fanfarria con monedas. Solo suena tras el secreto.
const Casino = (() => {
  let ctx = null, master = null, musica = null, ruido = null, reloj = 0, sig = 0, paso = 0, apagar = 0;
  const BPM = 132, NEGRA = 60 / BPM, ESPERA_MS = 30000;   // sin tirar en 30 s, la música se apaga
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // Progresión I6 – vi7 – ii7 – V7 en do, tipo lounge de casino (raíz MIDI + intervalos)
  const PROG = [[48, [0, 4, 7, 9]], [45, [0, 3, 7, 10]], [50, [0, 3, 7, 10]], [43, [0, 4, 7, 10]]];
  const MELO = [[0, 2, 3, null, 2, 1, 3, null], [3, 2, 1, null, 0, 1, 2, 3], [0, 1, 2, 3, null, 3, 2, null], [3, 2, 1, 0, 1, null, 2, null]];
  function iniciar() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = .9;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
      musica = ctx.createGain(); musica.gain.value = 0; musica.connect(master);
      ruido = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate);
      const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (reloj) ctx.resume(); });
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function nota(f, t, dur, { tipo = 'sine', vol = .2, ataque = .005, corte = 0, destino = master } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let ult = o;
    if (corte) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = corte; o.connect(fl); ult = fl; }
    ult.connect(g); g.connect(destino);
    o.start(t); o.stop(t + dur + .05);
  }
  function chasquido(t, dur, { vol = .15, paso = 6000, tipo = 'highpass', destino = master } = {}) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; fl.type = tipo; fl.frequency.value = paso;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(destino);
    s.start(t, Math.random() * .4); s.stop(t + dur + .02);
  }
  // Un paso = una corchea con swing (2/3 + 1/3 de negra); 32 pasos = 4 compases
  function tocarPaso(p, t) {
    const [raiz, iv] = PROG[Math.floor(p / 8) % 4], e = p % 8, sigRaiz = PROG[(Math.floor(p / 8) + 1) % 4][0];
    if (e % 2 === 0) {
      const bajo = [raiz, raiz + iv[1], raiz + iv[2], sigRaiz + 1][e / 2];   // bajo caminante con aproximación cromática
      nota(hz(bajo - 12), t, NEGRA * .95, { tipo: 'triangle', vol: .32, corte: 900, destino: musica });
      chasquido(t, .09, { vol: e === 0 || e === 4 ? .05 : .03, paso: 8000, destino: musica });   // ride
    } else {
      chasquido(t, .04, { vol: .035, paso: 9000, destino: musica });   // charles con swing
    }
    if (e === 3 || e === 7) iv.forEach(x => nota(hz(raiz + 12 + x), t, .16, { tipo: 'square', vol: .028, corte: 1600, destino: musica }));   // golpes de acorde
    const m = MELO[Math.floor(p / 8) % 4][e];
    if (m != null) {   // campanita de tragaperras
      const f = hz(raiz + 24 + iv[m]);
      nota(f, t, .45, { vol: .07, destino: musica }); nota(f * 2, t, .2, { vol: .025, destino: musica });
    }
  }
  function programar() {
    while (sig < ctx.currentTime + .15) { tocarPaso(paso, sig); sig += NEGRA * (paso % 2 ? 1 / 3 : 2 / 3); paso++; }
  }
  // Sube la música (o la mantiene) y reinicia la cuenta de 30 s sin actividad
  function musicaOn() {
    if (!iniciar()) return;
    clearTimeout(apagar); apagar = setTimeout(musicaOff, ESPERA_MS);
    if (reloj) return;
    sig = ctx.currentTime + .08; paso = 0;
    musica.gain.cancelScheduledValues(ctx.currentTime); musica.gain.setValueAtTime(musica.gain.value, ctx.currentTime); musica.gain.linearRampToValueAtTime(.55, ctx.currentTime + .6);
    programar(); reloj = setInterval(programar, 25);
  }
  function musicaOff() {
    clearTimeout(apagar);
    if (!reloj || !ctx) return;
    const r = reloj; reloj = 0;
    musica.gain.cancelScheduledValues(ctx.currentTime); musica.gain.setValueAtTime(musica.gain.value, ctx.currentTime); musica.gain.linearRampToValueAtTime(0, ctx.currentTime + .8);
    setTimeout(() => { if (!reloj) clearInterval(r); }, 900);
  }
  return {
    activo: () => !!ctx && !!reloj,
    musicaOn, musicaOff,
    // Todo se calla de golpe (al salir de la portada)
    parar() { clearTimeout(apagar); if (reloj) { clearInterval(reloj); reloj = 0; } if (ctx) { musica.gain.cancelScheduledValues(ctx.currentTime); musica.gain.setValueAtTime(0, ctx.currentTime); } },
    palanca() {
      if (!iniciar()) return;
      const t = ctx.currentTime;
      for (let i = 0; i < 5; i++) chasquido(t + i * .035, .03, { vol: .18, paso: 2500 + i * 400 });   // trinquete
      nota(90, t + .2, .25, { tipo: 'triangle', vol: .5 }); chasquido(t + .2, .08, { vol: .25, paso: 600, tipo: 'lowpass' });   // golpe
    },
    tic() {   // clic de la ruleta al pasar una tarjeta
      if (!ctx) return;
      const t = ctx.currentTime;
      chasquido(t, .025, { vol: .22, paso: 3500 }); nota(1900, t, .03, { tipo: 'square', vol: .03 });
    },
    premio() {
      if (!iniciar()) return;
      const t = ctx.currentTime + .05;
      [72, 76, 79, 84, 88, 91].forEach((m, i) => nota(hz(m), t + i * .08, .25, { tipo: 'square', vol: .07, corte: 3500 }));   // arpegio
      [60, 64, 67, 72, 76].forEach(m => nota(hz(m), t + .5, 1.2, { tipo: 'sawtooth', vol: .05, ataque: .03, corte: 2400 }));   // acorde final
      for (let i = 0; i < 18; i++) {   // monedas tintineando
        const tc = t + .3 + Math.random() * 2.6;
        nota(1976, tc, .22, { vol: .06 }); nota(2637, tc + .045, .3, { vol: .05 });
      }
    }
  };
})();
function lluviaMonedas(a, fin) {
  const capa = document.createElement('div');
  capa.className = 'lluvia';
  capa.setAttribute('role', 'status');
  capa.innerHTML = '<div class="premio" style="--c0:' + a.color + '"><small>¡Premio!</small>' + esc(a.nombre) + '</div>';
  document.body.appendChild(capa);
  const premio = capa.firstChild;
  if (sinMovimiento()) { setTimeout(() => { capa.remove(); fin(); }, 2200); return; }
  premio.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.06)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' });
  let fino = 0;
  for (let i = 0; i < 70; i++) {
    const m = document.createElement('span'), t = 26 + Math.random() * 22;
    m.className = 'moneda';
    m.style.cssText = 'left:' + (Math.random() * 100).toFixed(1) + 'vw;width:' + t.toFixed(0) + 'px;height:' + t.toFixed(0) + 'px;font-size:' + (t * .5).toFixed(0) + 'px';
    capa.appendChild(m);
    const dur = 1600 + Math.random() * 1400, delay = Math.random() * 1300, giro = (Math.random() < .5 ? -1 : 1) * (180 + Math.random() * 540);
    const deriva = (Math.random() - .5) * 120;
    m.animate([{ transform: 'translate(0, -80px) rotate(0) rotateY(0)' }, { transform: 'translate(' + deriva.toFixed(0) + 'px, calc(100vh + 80px)) rotate(' + giro.toFixed(0) + 'deg) rotateY(' + (giro * 2).toFixed(0) + 'deg)' }],
      { duration: dur, delay, easing: 'cubic-bezier(.45, 0, .9, .6)', fill: 'both' });
    fino = Math.max(fino, dur + delay);
  }
  setTimeout(() => premio.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-20px)' }], { duration: 400, fill: 'forwards' }), fino - 300);
  setTimeout(() => { capa.remove(); fin(); }, fino + 150);
}
function vistaInicio() {
  const tot = { examen: 0, resumen: 0, ayuda: 0 };
  const tarjetas = ASIGNATURAS.map((a, k) => {
    const d = documentos(a);
    SECCIONES.forEach(s => { tot[s.id] += d[s.id].length; });
    const cifras = SECCIONES.map(s => '<span class="cifra' + (d[s.id].length ? '' : ' cero') + '">' + s.ico + '<b>' + d[s.id].length + '</b><span>' + s.titulo + '</span></span>').join('');
    return '<a class="slide" href="#/' + a.id + '" ' + varsColor(a) + ' data-k="' + k + '" aria-label="' + esc(nombreCompleto(a)) + '">' +
      '<span class="brillo" aria-hidden="true"></span>' + arte(a.id, 'arte') +
      '<span class="sigla">' + a.id + (a.ciclo ? '<small>' + a.ciclo + '</small>' : '') + '</span>' +
      '<span class="nom">' + esc(a.nombre) + '</span>' +
      '<span class="cifras">' + cifras + '</span>' +
      '<span class="entrar">Entrar ' + IC.arrow + '</span></a>';
  }).join('');
  const puntos = ASIGNATURAS.map((a, k) => '<button class="punto" type="button" data-ir="' + k + '" ' + varsColor(a) + ' aria-label="Ir a ' + esc(a.nombre) + '"><span class="dot"></span>' + a.id + '</button>').join('');
  mount(topBar('<div class="modulo"><b>Repaso de exámenes</b><span>1.º DAM · CIFP César Manrique</span></div>', '<button class="secreto" type="button" tabindex="-1" aria-hidden="true" data-secreto></button>') +
    '<main class="page fade-in"><section class="hero"><div class="halo" aria-hidden="true"></div><div><span class="eyebrow">ProAMP · 1.º DAM · 2026-2027</span>' +
    '<h1>Repaso de exámenes</h1><p>Gira el carrusel y elige asignatura. Dentro tienes tres apartados: <b>Examen</b> para practicar, <b>Resumen</b> para repasar y <b>Ayuda</b> para aprender paso a paso.</p></div>' +
    '<div class="hero-stats">' + SECCIONES.map(s => '<div class="stat"><div class="v">' + tot[s.id] + '</div><div class="l">' + s.ico + s.titulo + '</div></div>').join('') + '</div></section>' +
    '<section class="carrusel" aria-roledescription="carrusel" aria-labelledby="h-asigs">' +
      '<div class="carr-cab"><h2 id="h-asigs">Asignaturas <span class="pos" aria-live="polite"></span></h2>' +
      '<div class="carr-flechas"><button class="btn icon-btn" type="button" data-mover="-1" aria-label="Asignatura anterior">' + IC.back + '</button>' +
      '<button class="btn icon-btn" type="button" data-mover="1" aria-label="Asignatura siguiente">' + IC.next + '</button></div></div>' +
      '<div class="escena" tabindex="0" aria-label="Asignaturas: usa las flechas para girar">' +
        '<div class="fondo" aria-hidden="true"></div><div class="aro">' + tarjetas + '</div>' + PALANCA + '</div>' +
      '<div class="puntos" role="group" aria-label="Ir a una asignatura">' + puntos + '</div>' +
      '<div class="ficha"></div>' +
    '</section>' + CREDITOS + '</main>');
  document.title = 'Repaso de exámenes · ProAMP';
  iniciarCarrusel();
}

// Aro 3D: las tarjetas van en círculo y cada una gira a su ángulo (no se gira el aro entero:
// con el aro de canto, Chrome deja de recibir clics en las tarjetas). «rot» es un número sin límite (vueltas infinitas);
// la tarjeta de delante es rot mod n.
function iniciarCarrusel() {
  const escena = app.querySelector('.escena'), aro = escena.querySelector('.aro');
  const slides = [...aro.querySelectorAll('.slide')], n = slides.length, paso = 360 / n;
  const puntos = [...app.querySelectorAll('.punto')];
  const pos = app.querySelector('.carrusel .pos'), btnAuto = app.querySelector('[data-auto]');
  const mod = k => ((k % n) + n) % n;
  let rot = 0, actual = -1, arr = null, tragarClic = false;
  let auto = false, pausa = false, timer = null, tirando = false;

  const fondo = escena.querySelector('.fondo'), ficha = app.querySelector('.ficha');
  const docs = ASIGNATURAS.map(documentos);
  // Pasa el color de la asignatura k a otro elemento (solo las variables, no la posición de la tarjeta)
  const colorDe = (el, k) => { const a = ASIGNATURAS[k]; el.style.setProperty('--c0', a.color); el.style.setProperty('--t0', tinta(a.color)); el.toggleAttribute('data-oscuro', oscuro(a.color)); };
  // Ficha de la asignatura de delante: accesos directos a sus tres apartados
  const pintarFicha = k => {
    const a = ASIGNATURAS[k], d = docs[k];
    colorDe(ficha, k);
    ficha.innerHTML = arte(a.id, 'marca') + '<div class="ficha-cab"><span class="eyebrow">Asignatura ' + (k + 1) + ' de ' + n + '</span>' +
      '<h3>' + esc(a.nombre) + (a.ciclo ? ' <small>' + esc(a.ciclo) + '</small>' : '') + '</h3>' +
      '<a class="btn btn--primary" href="#/' + a.id + '">Entrar en ' + a.id + ' ' + IC.arrow + '</a></div>' +
      '<div class="ficha-secs">' + SECCIONES.map(s => {
        const lista = d[s.id];
        return '<a class="fsec' + (lista.length ? '' : ' cero') + '" href="#/' + a.id + '/' + s.id + '">' +
          '<span class="fsec-deco" aria-hidden="true">' + s.ico + '</span>' +
          '<span class="fsec-top"><span class="fsec-ico">' + s.ico + '</span><span class="fsec-n">' + lista.length + '</span></span>' +
          '<b class="fsec-t">' + s.titulo + '</b>' +
          (lista.length ? '<ul class="fsec-lista">' + lista.slice(0, 3).map(x => '<li>' + esc(etiquetaDoc(x)) + '</li>').join('') +
            (lista.length > 3 ? '<li class="mas">y ' + (lista.length - 3) + ' más</li>' : '') + '</ul>'
            : '<span class="fsec-vacio">Nada todavía</span>') +
          '<span class="fsec-ir">' + (lista.length ? 'Ver ' + s.titulo.toLowerCase() : 'Ver apartado') + IC.arrow + '</span></a>';
      }).join('') + '</div>';
  };
  let w = 300;
  let mostrado = 0, anim = 0;   // posición que se ve ahora (puede ser fraccionaria) y animación en curso
  const medir = () => { w = slides[0].offsetWidth; pintar(rot); };
  // Abanico: la de delante en el centro y el resto a los lados, giradas hacia dentro y más al fondo.
  // r puede ser fraccionario mientras se arrastra
  function pintar(r) {
    mostrado = r;
    slides.forEach((s, k) => {
      let o = ((k - r) % n + n) % n; if (o > n / 2) o -= n;   // distancia con signo a la de delante
      const d = Math.abs(o), sg = Math.sign(o);
      s.style.pointerEvents = d > 3.5 ? 'none' : '';
      const x = sg * (Math.min(d, 1) * w * .86 + Math.max(0, d - 1) * w * .6);
      s.style.transform = 'translateX(' + x.toFixed(1) + 'px) translateZ(' + (-Math.min(d, 3.5) * 120).toFixed(1) + 'px) rotateY(' + (sg * Math.min(d, 1) * 16).toFixed(2) + 'deg)';
      s.style.setProperty('--d', Math.min(1, d / 2).toFixed(3));
      s.style.setProperty('--f', Math.max(0, Math.min(1, 3.6 - d)).toFixed(3));   // la de detrás del todo se desvanece
      s.style.setProperty('--e', Math.max(0, Math.min(1, (d - 1) / 2)).toFixed(3));   // difuminado de las lejanas
      s.style.zIndex = String(100 - Math.round(d * 10));
    });
    const k = mod(Math.round(r));
    if (k !== actual) {
      if (actual !== -1 && (tirando || Casino.activo())) Casino.tic();
      actual = k;
      colorDe(fondo, k);
      pintarFicha(k);
      const marca = ficha.querySelector('.marca');
      if (!sinMovimiento() && marca.animate) marca.animate([{ opacity: 0, transform: 'translateX(40px) rotate(-8deg)' }, { opacity: 1, transform: 'rotate(-8deg)' }], { duration: 700, easing: 'cubic-bezier(.22, .9, .25, 1)' });
      slides.forEach((s, j) => { s.classList.toggle('activa', j === k); s.tabIndex = j === k ? 0 : -1; s.setAttribute('aria-hidden', String(j !== k)); });
      puntos.forEach((p, j) => p.setAttribute('aria-current', String(j === k)));
      pos.textContent = (k + 1) + ' / ' + n;
      try { sessionStorage.setItem(LS_CARR, String(k)); } catch (e) { /* nada */ }
      // Solo se desplaza la fila de puntos, nunca la página
      const fila = puntos[k].parentElement, p = puntos[k];
      const fr = fila.getBoundingClientRect(), pr = p.getBoundingClientRect();
      if (pr.left < fr.left || pr.right > fr.right) fila.scrollLeft += pr.left - fr.left - (fr.width - pr.width) / 2;
    }
  }
  // El giro se anima fotograma a fotograma: así cada tarjeta recorre el abanico y solo cambia de lado
  // por detrás, cuando ya es invisible (con una transición CSS cruzarían la pantalla en línea recta)
  // dur y potencia opcionales: con potencia alta la curva frena despacio al final, como una ruleta
  let animFin = 0, alAcabar = null;
  function animarA(dest, dur, potencia = 3) {
    cancelAnimationFrame(anim);
    const desde = mostrado, t0 = performance.now();
    if (dur == null) dur = Math.min(1300, 650 + Math.abs(dest - desde) * 130);
    if (sinMovimiento()) dur = 0;
    animFin = t0 + dur;
    const fotograma = t => {
      if (!escena.isConnected) return;
      const p = dur ? Math.min(1, (t - t0) / dur) : 1;
      pintar(desde + (dest - desde) * (1 - Math.pow(1 - p, potencia)));
      if (p < 1) anim = requestAnimationFrame(fotograma);
      else if (alAcabar) { const f = alAcabar; alAcabar = null; f(); }
    };
    anim = requestAnimationFrame(fotograma);
  }
  const girar = (r, dur, potencia) => { if (tirando && dur == null) return; rot = r; alAcabar = null; animarA(rot, dur, potencia); reprogramar(); };
  // Inercia al soltar: sigue a la velocidad del dedo y va frenando hasta pararse justo en una tarjeta.
  // La curva 1-(1-p)^3 empieza a 3·D/T tarjetas por ms: T se elige para que arranque a la velocidad del gesto
  const ROCE = 900;   // ms: cuanto más, más lejos llega con el mismo impulso
  const deslizar = (r0, v) => {
    v = Math.max(-.03, Math.min(.03, v));
    let dest = Math.round(r0 + v * ROCE);
    if (dest === Math.round(r0) && Math.abs(v) > .0012) dest += Math.sign(v);   // un tirón claro siempre pasa de tarjeta
    const D = dest - r0;
    const T = D && Math.sign(D) === Math.sign(v) ? Math.max(350, Math.min(6000, 3 * D / v)) : 450;
    girar(dest, T, 3);
  };
  // Ir a la tarjeta k por el camino más corto
  const irA = k => { let dlt = mod(k - rot); if (dlt > n / 2) dlt -= n; girar(rot + dlt); };

  // Avance automático: cada 4 s; se para con el ratón encima, con el foco dentro o al arrastrar
  function reprogramar() {
    clearTimeout(timer);
    if (!escena.isConnected) return;   // vista desmontada: la cadena de giros se acaba aquí
    // Si aún está deslizando o la palanca la está girando, se espera a que pare
    if (auto && !pausa && !document.hidden) timer = setTimeout(() => (performance.now() < animFin || tirando ? reprogramar() : girar(rot + 1)), 4000);
    escena.classList.toggle('girando', auto && !pausa);
  }
  // Sin giro automático ni su botón (Andrew, 2026-12-05): el carrusel solo se mueve cuando lo mueves tú
  const pintarAuto = () => {
    if (!btnAuto) return;
    btnAuto.innerHTML = auto ? IC.pause : IC.play;
    btnAuto.setAttribute('aria-label', 'Giro automático');
    btnAuto.title = auto ? 'Parar el giro automático' : 'Activar el giro automático';
    btnAuto.setAttribute('aria-pressed', String(auto));
  };
  if (btnAuto) btnAuto.addEventListener('click', () => { auto = !auto; pintarAuto(); reprogramar(); });
  const carr = app.querySelector('.carrusel');
  carr.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') { pausa = true; reprogramar(); } });
  carr.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') { pausa = false; reprogramar(); } });
  carr.addEventListener('focusin', () => { pausa = true; reprogramar(); });
  carr.addEventListener('focusout', ev => { if (!carr.contains(ev.relatedTarget)) { pausa = false; reprogramar(); } });
  document.addEventListener('visibilitychange', reprogramar, sig());
  ctlVista.signal.addEventListener('abort', () => { clearTimeout(timer); cancelAnimationFrame(anim); Casino.parar(); });

  app.querySelectorAll('[data-mover]').forEach(b => b.addEventListener('click', () => girar(rot + +b.dataset.mover)));
  puntos.forEach((p, k) => p.addEventListener('click', () => irA(k)));
  escena.addEventListener('keydown', ev => {
    const m = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (m) { ev.preventDefault(); girar(rot + m); slides[actual].focus({ preventScroll: true }); }
    else if (ev.key === 'Home') { ev.preventDefault(); irA(0); }
    else if (ev.key === 'End') { ev.preventDefault(); irA(n - 1); }
  });
  // Clic en una tarjeta de atrás: gira hasta ella; en la de delante: entra
  slides.forEach((s, k) => s.addEventListener('click', ev => { if (k !== actual) { ev.preventDefault(); irA(k); } }));
  escena.addEventListener('click', ev => { if (tragarClic) { ev.preventDefault(); ev.stopImmediatePropagation(); tragarClic = false; } }, { capture: true });

  // Arrastrar (ratón y dedo): el aro sigue al puntero y al soltar encaja en la tarjeta más cercana
  escena.addEventListener('pointerdown', ev => {
    if (ev.button !== 0) return;
    tragarClic = false;
    if (tirando) return;
    arr = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, r: mostrado, movido: false, muestras: [] };
  });
  addEventListener('pointermove', ev => {
    if (!arr || ev.pointerId !== arr.id) return;
    const dx = ev.clientX - arr.x;
    if (!arr.movido) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(ev.clientY - arr.y) > Math.abs(dx)) { arr = null; return; }   // scroll vertical: no es nuestro
      arr.movido = true; escena.classList.add('arrastrando'); cancelAnimationFrame(anim); clearTimeout(timer);
      try { escena.setPointerCapture(ev.pointerId); } catch (e) { /* nada */ }
    }
    const r = arr.r - dx / (w * .75);
    pintar(r);
    arr.muestras.push({ t: performance.now(), r });
    if (arr.muestras.length > 8) arr.muestras.shift();
  }, sig());
  const soltar = ev => {
    if (!arr || ev.pointerId !== arr.id) return;
    const a = arr; arr = null;
    if (!a.movido) return;
    escena.classList.remove('arrastrando');
    tragarClic = true; setTimeout(() => { tragarClic = false; }, 0);
    const dx = ev.clientX - a.x;
    const r = a.r - dx / (w * .75);
    // Velocidad de los últimos 100 ms del gesto (si se quedó quieto antes de soltar, no hay impulso)
    const ahora = performance.now(), m = a.muestras.filter(s => ahora - s.t < 100);
    const v = m.length > 1 && m[m.length - 1].t > m[0].t ? (m[m.length - 1].r - m[0].r) / (m[m.length - 1].t - m[0].t) : 0;
    if (Math.abs(v) > .0008) deslizar(r, v);
    // Sin impulso: encaja en la más cercana (un gesto corto pero claro también pasa de tarjeta)
    else girar(Math.round(Math.abs(r - a.r) < .5 && Math.abs(dx) > 30 ? a.r - Math.sign(dx) : r));
  };
  addEventListener('pointerup', soltar, sig());
  addEventListener('pointercancel', soltar, sig());
  escena.addEventListener('dragstart', ev => ev.preventDefault());

  // Secreto: 7 toques seguidos en el botón invisible junto a la luna sacan (o guardan) la palanca
  const secreto = app.querySelector('[data-secreto]'), palanca = escena.querySelector('.palanca');
  let toques = 0, ultimoToque = 0;
  const mostrarPalanca = si => {
    if (si === !palanca.hidden) return;
    if (si) Casino.musicaOn(); else Casino.musicaOff();
    if (si) { palanca.hidden = false; if (!sinMovimiento()) palanca.animate([{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22, .9, .25, 1)' }); }
    else if (sinMovimiento()) palanca.hidden = true;
    else palanca.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(60px)' }], { duration: 400, easing: 'ease-in' }).onfinish = () => { palanca.hidden = true; };
  };
  secreto.addEventListener('click', () => {
    const ahora = performance.now();
    toques = ahora - ultimoToque < 1500 ? toques + 1 : 1;
    ultimoToque = ahora;
    if (toques >= 7 && !tirando) { toques = 0; mostrarPalanca(palanca.hidden); }
  });
  // Tirar de la palanca: el carrusel gira varias vueltas y frena poco a poco en una asignatura al azar
  const PREMIO = ['PRO', 'BAE'];
  palanca.addEventListener('pointerdown', ev => ev.stopPropagation());
  palanca.addEventListener('click', ev => {
    ev.preventDefault();
    if (tirando) return;
    tirando = true; palanca.classList.add('tirada'); palanca.disabled = true;
    Casino.palanca(); Casino.musicaOn();
    clearTimeout(timer);
    setTimeout(() => palanca.classList.remove('tirada'), 550);
    const k = Math.floor(Math.random() * n), base = Math.round(mostrado);
    const dest = base + n * (3 + Math.floor(Math.random() * 2)) + mod(k - mod(base));
    girar(dest, 5200, 4);
    alAcabar = () => {
      tirando = false; palanca.disabled = false; reprogramar();
      if (PREMIO.includes(ASIGNATURAS[mod(dest)].id)) { palanca.disabled = true; Casino.premio(); lluviaMonedas(ASIGNATURAS[mod(dest)], () => { palanca.disabled = false; mostrarPalanca(false); }); }
    };
  });

  addEventListener('resize', () => { if (escena.isConnected) { aro.classList.add('sin-anim'); medir(); requestAnimationFrame(() => aro.classList.remove('sin-anim')); } }, sig());
  try { rot = +sessionStorage.getItem(LS_CARR) || 0; } catch (e) { /* nada */ }
  medir(); pintarAuto(); reprogramar();
  requestAnimationFrame(() => requestAnimationFrame(() => aro.classList.remove('sin-anim')));
  if (document.fonts) document.fonts.ready.then(() => { if (escena.isConnected) medir(); });
}

/* ================= asignatura: deslizador Examen / Resumen / Ayuda ================= */
function vistaAsignatura(a, secId) {
  const d = documentos(a);
  // Sin apartado en la URL se abre el primero que tenga algo
  let idx = SECCIONES.findIndex(s => s.id === String(secId || '').toLowerCase());
  const porDefecto = Math.max(0, SECCIONES.findIndex(s => d[s.id].length));
  if (idx < 0) idx = porDefecto;
  const TIPO = { creador: 'Creador de examen', real: 'Examen real', repaso: 'Resumen en PDF', ayuda: 'Ayuda interactiva' };
  const etiquetas = t => t ? '<ul class="ex-tags">' + t.split(/,\s*/).filter(Boolean).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';
  const tarjeta = (x, s) => {
    const propio = x.tipo === 'real' || x.tipo === 'ayuda';   // tienen título y nota propios
    return '<a class="examen examen--' + s.id + '" data-ex="' + x.i + '" href="' + hrefDoc(a, x) + '">' +
      '<div class="ex-cab">' + arte(a.id, 'ex-arte') + '<span class="ex-u">' + esc(x.e.unidades) + '</span><span class="ex-chips"><span class="ex-chip">' + s.ico + TIPO[x.tipo] + '</span>' +
        (x.e.fecha ? '<span class="ex-chip">' + esc(x.e.fecha) + '</span>' : '') + '</span></div>' +
      '<div class="ex-cuerpo"><h3>' + esc(propio ? x.nombre : x.e.titulo) + '</h3>' +
        (propio ? (x.doc.nota ? '<p>' + esc(x.doc.nota) + '</p>' : '') : (x.e.descripcion ? '<p>' + esc(x.e.descripcion) + '</p>' : '') + etiquetas(x.doc.nota)) + '</div>' +
      '<div class="ex-pie"><span class="btn' + (s.id === 'resumen' ? '' : ' btn--primary') + '">' + (x.tipo === 'creador' ? IC.play + 'Empezar' : x.tipo === 'repaso' ? IC.doc + 'Abrir resumen' : IC.arrow + 'Abrir') + '</span>' +
        '<span class="ex-flecha" aria-hidden="true">' + IC.next + '</span></div></a>';
  };
  const vacio = s => '<div class="vacio"><div class="ico">' + s.ico + '</div><h3>' + s.vacioT + '</h3><p>' + s.vacioP + '</p></div>';
  const paneles = SECCIONES.map((s, k) => {
    const ant = SECCIONES[k - 1], sig = SECCIONES[k + 1];
    return '<section class="panel" id="panel-' + s.id + '" role="tabpanel" aria-labelledby="tab-' + s.id + '" data-k="' + k + '">' +
      '<p class="intro">' + s.intro + '</p>' +
      (d[s.id].length ? '<div class="examenes">' + d[s.id].map(x => tarjeta(x, s)).join('') + '</div>' : vacio(s)) +
      '<div class="panel-pie">' +
        (ant ? '<button class="btn btn--ghost" type="button" data-sec="' + (k - 1) + '">' + IC.back + ant.titulo + '</button>' : '<span></span>') +
        (sig ? '<button class="btn btn--ghost" type="button" data-sec="' + (k + 1) + '">' + sig.titulo + IC.next + '</button>' : '') +
      '</div></section>';
  }).join('');
  const selector = '<div class="selector" role="tablist" aria-label="Apartados">' + '<span class="pildora" aria-hidden="true"></span>' +
    SECCIONES.map((s, k) => '<button class="sel" type="button" role="tab" id="tab-' + s.id + '" aria-controls="panel-' + s.id + '" data-sec="' + k + '">' + s.ico +
      '<span class="t">' + s.titulo + '</span><span class="cuenta">' + d[s.id].length + '</span></button>').join('') + '</div>';
  const n = a.examenes.length;
  // Botón principal: practicar el último examen que tenga creador
  const practicar = [...d.examen].reverse().find(x => x.tipo === 'creador') || d.examen[d.examen.length - 1];
  const portada = '<section class="pa">' +
    '<span class="pa-orbitas" aria-hidden="true"></span>' + arte(a.id, 'pa-arte') +
    '<div class="pa-txt"><span class="pa-eyebrow">' + a.id + (a.ciclo ? ' · ' + esc(a.ciclo) : '') + ' · 1.º DAM</span>' +
      '<h1>' + esc(a.nombre) + '</h1>' +
      '<p>' + (n ? n + (n === 1 ? ' examen' : ' exámenes') + ': ' + a.examenes.map(e => esc(e.unidades)).join(' · ') : 'Todavía no hay exámenes') + '</p>' +
      '<div class="pa-acc">' + (practicar ? '<a class="btn pa-btn" href="' + hrefDoc(a, practicar) + '">' + IC.play + 'Practicar ' + esc(practicar.e.unidades) + '</a>' : '') +
        (d.resumen.length ? '<button class="btn pa-btn2" type="button" data-sec="1">' + IC.doc + 'Ver resúmenes</button>' : '') + '</div></div>' +
    '<div class="pa-cifras">' + SECCIONES.map((s, k) => '<button class="pa-cifra" type="button" data-sec="' + k + '" aria-label="' + s.titulo + ': ' + d[s.id].length + '">' +
      '<span class="pa-cifra-ico">' + s.ico + '</span><b>' + d[s.id].length + '</b><span>' + s.titulo + '</span></button>').join('') + '</div></section>';
  // Temario: un nodo por examen con lo que tiene de cada apartado
  const ruta = n ? '<section class="ruta" aria-labelledby="h-ruta"><h2 id="h-ruta" class="mini">Temario</h2><ol class="ruta-lista">' + a.examenes.map((e, i) => {
      const tiene = SECCIONES.map(s => d[s.id].some(x => x.i === i));
      const resumen = SECCIONES.filter((s, k) => tiene[k]).map(s => s.titulo.toLowerCase()).join(', ');
      return '<li><button class="nodo" type="button" data-ex="' + i + '"' + (resumen ? '' : ' disabled') + ' aria-label="' + esc(e.unidades + ': ' + e.titulo + (resumen ? '. Tiene ' + resumen : '')) + '">' +
        '<span class="nodo-u">' + esc(e.unidades) + '</span><span class="nodo-t">' + esc(e.titulo) + '</span>' +
        '<span class="nodo-r" aria-hidden="true">' + SECCIONES.map((s, k) => '<span class="nodo-i' + (tiene[k] ? ' si' : '') + '" title="' + s.titulo + (tiene[k] ? '' : ': no hay') + '">' + s.ico + '</span>').join('') + '</span></button></li>';
    }).join('') + '</ol></section>' : '';
  mount(topBar(pestanas(a.id)) +
    '<main class="page fade-in">' + portada + ruta +
    '<div class="seccion">' + selector + '<div class="slider"><div class="pista">' + paneles + '</div></div></div>' +
    (d.examen.length || d.ayuda.length ? '<p class="aviso">Los exámenes y las ayudas se abren dentro de este menú. Si alguno no guarda tu progreso o no se ve bien, usa «Abrir aparte» para abrirlo en su propia pestaña.</p>' : '') + CREDITOS +
    '</main>', a);
  document.title = a.id + ' · Repaso de exámenes';

  const slider = app.querySelector('.slider'), pista = app.querySelector('.pista');
  const panels = [...pista.children], tabs = [...app.querySelectorAll('.sel')];
  const selEl = app.querySelector('.selector');
  const altura = () => Math.max(...panels.map(p => p.offsetHeight));
  // El selector se pega justo debajo de la barra superior, que en móvil ocupa dos filas
  const barra = app.querySelector('.top');
  const fijar = () => { if (!selEl.isConnected) return; const h = barra.offsetHeight + 8; selEl.style.top = h + 'px'; selEl.style.scrollMarginTop = (h + 8) + 'px'; };
  const mostrar = (k, foco) => {
    idx = Math.max(0, Math.min(SECCIONES.length - 1, k));
    selEl.style.setProperty('--i', idx);
    pista.style.transform = 'translateX(' + (-100 * idx) + '%)';
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === idx)); t.tabIndex = j === idx ? 0 : -1; });
    panels.forEach((p, j) => { p.inert = j !== idx; p.classList.toggle('activo', j === idx); });
    slider.style.height = altura() + 'px';
    history.replaceState(null, '', '#/' + a.id + (idx !== porDefecto ? '/' + SECCIONES[idx].id : ''));
    if (foco) tabs[idx].focus();
  };
  app.querySelectorAll('[data-sec]').forEach(b => b.addEventListener('click', () => {
    mostrar(+b.dataset.sec, false);
    if (b.closest('.pa')) selEl.scrollIntoView({ block: 'nearest', behavior: sinMovimiento() ? 'auto' : 'smooth' });
  }));
  // Nodo del temario: abre el apartado donde está ese examen y lo resalta
  app.querySelectorAll('.nodo').forEach(b => b.addEventListener('click', () => {
    const i = b.dataset.ex, sel = '.examen[data-ex="' + i + '"]';
    const k = panels[idx].querySelector(sel) ? idx : panels.findIndex(p => p.querySelector(sel));
    if (k < 0) return;
    mostrar(k, false);
    const card = panels[k].querySelector(sel);
    card.scrollIntoView({ block: 'center', behavior: sinMovimiento() ? 'auto' : 'smooth' });
    card.classList.remove('destacar'); void card.offsetWidth; card.classList.add('destacar');
  }));
  selEl.addEventListener('keydown', ev => {
    const m = { ArrowRight: idx + 1, ArrowLeft: idx - 1, Home: 0, End: SECCIONES.length - 1 }[ev.key];
    if (m !== undefined) { ev.preventDefault(); mostrar(m, true); }
  });
  // Deslizar con el dedo entre apartados
  let t0 = null;
  slider.addEventListener('touchstart', ev => { const t = ev.touches[0]; t0 = { x: t.clientX, y: t.clientY }; }, { passive: true });
  slider.addEventListener('touchend', ev => {
    if (!t0) return;
    const t = ev.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y; t0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) mostrar(idx + (dx < 0 ? 1 : -1), false);
  }, { passive: true });
  const ajustar = () => { if (slider.isConnected) { slider.style.height = altura() + 'px'; fijar(); } };
  addEventListener('resize', ajustar, sig());
  if (document.fonts) document.fonts.ready.then(ajustar);
  fijar();
  slider.classList.add('sin-anim'); mostrar(idx, false);
  requestAnimationFrame(() => requestAnimationFrame(() => slider.classList.remove('sin-anim')));
}

function vistaVisor(a, e, tipo, j) {
  const lista = { creador: [e.creador], real: e.reales, repaso: e.repasos, ayuda: e.ayudas }[tipo] || [];
  const doc = lista[tipo === 'creador' ? 0 : j];
  if (!doc) return vistaAsignatura(a);
  // Los creadores y páginas HTML reciben el tema del menú para que no salga uno claro encima de otro oscuro
  /* Las páginas HTML llevan ?v= para que el móvil no enseñe una copia vieja guardada en caché */
  const src = ruta(doc.ruta) + (tipo === 'creador' || /\.html$/i.test(doc.ruta) ? '?tema=' + tema + '&v=' + Date.now() : '');
  const nombre = doc.titulo || nombreDoc(e, tipo);
  const sec = seccionDe(tipo);
  const volver = '#/' + a.id + (sec === 'examen' ? '' : '/' + sec);
  // Solo una franja fina: volver y asignaturas. La barra con el logotipo es la del propio creador.
  mount('<div class="visor"><nav class="franja" aria-label="Menú de repaso"><a class="btn btn--ghost btn--sm" href="' + volver + '" aria-label="Volver a ' + esc(a.nombre) + '">' + IC.back + '<span class="txt">Volver</span></a>' +
    pestanas(a.id) + '<a class="btn btn--ghost btn--sm icon-btn" href="' + src + '" target="_blank" rel="noopener" aria-label="Abrir aparte" title="Abrir en una pestaña aparte">' + IC.ext + '</a></nav>' +
    '<iframe src="' + src + '" title="' + esc(nombre) + '"></iframe></div>', a);
  const activa = app.querySelector('.qtab[aria-current="true"]');
  if (activa) activa.scrollIntoView({ inline: 'center', block: 'nearest' });
  document.title = nombre + ' · ' + a.id;
}

function router() {
  const dec = s => { try { return decodeURIComponent(s); } catch (e) { return ''; } };
  const [id, exId, tipo, j] = location.hash.replace(/^#\/?/, '').split('/').map(dec);
  const a = ASIGNATURAS.find(x => x.id === (id || '').toUpperCase());
  if (!a) return vistaInicio();
  const e = exId && a.examenes.find(x => x.id === exId);
  if (e && ['creador', 'real', 'repaso', 'ayuda'].includes(tipo)) return vistaVisor(a, e, tipo, +j || 0);
  vistaAsignatura(a, exId);
  window.scrollTo(0, 0);
  const activa = app.querySelector('.qtab[aria-current="true"]');
  if (activa) activa.scrollIntoView({ inline: 'center', block: 'nearest' });
}

app.addEventListener('click', ev => {
  if (ev.target.closest('[data-tema]')) {
    tema = tema === 'light' ? 'dark' : 'light'; guardarTema(tema);
    const root = app.firstElementChild;
    root.classList.remove('concep', 'concep-dark'); root.classList.add(themeClass());
    document.body.classList.toggle('claro', tema === 'light');
    ev.target.closest('[data-tema]').innerHTML = tema === 'light' ? IC.moon : IC.sun;
  }
});
window.addEventListener('hashchange', router);
router();
