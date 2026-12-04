'use strict';
/* dibujos de línea de cada apartado: trazo en gris y un detalle en el acento */
const S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const D = {
  algo: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><rect x="40" y="4" width="60" height="18" rx="9"/><path d="M70 22v8"/><rect x="40" y="30" width="60" height="18"/><path d="M70 48v8"/><path class="a" d="M70 56l22 13-22 13-22-13z"/><path d="M92 69h28v28H70M48 69H20"/></svg>`,
  hola: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><rect x="14" y="10" width="112" height="84" rx="8"/><path d="M14 28h112"/><circle cx="26" cy="19" r="2"/><circle cx="36" cy="19" r="2"/><path class="a" d="M30 48l12 9-12 9"/><path d="M52 68h26"/></svg>`,
  vars: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><rect x="10" y="34" width="54" height="44" rx="4"/><rect x="76" y="34" width="54" height="44" rx="4"/><path d="M10 50h54M76 50h54"/><g stroke="none" fill="currentColor" font-family="JetBrains Mono,monospace" font-size="12"><text x="24" y="46">int</text><text x="85" y="46">String</text><text x="32" y="69" class="a" fill="var(--acc)">3</text><text x="88" y="69">"Ana"</text></g><path d="M37 34V22M103 34V22"/></svg>`,
  ops: `<svg width="140" height="104" viewBox="0 0 140 104"><g fill="currentColor" font-family="JetBrains Mono,monospace"><g font-size="26"><text x="14" y="44">+</text><text x="46" y="44">−</text><text x="14" y="84">×</text><text x="46" y="84">÷</text></g><text x="84" y="50" font-size="13">3.9</text><text x="80" y="70" font-size="12" fill="var(--acc)">(int)</text><text x="90" y="92" font-size="13">3</text></g></svg>`,
  scan: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><rect x="10" y="54" width="22" height="20" rx="4"/><rect x="36" y="54" width="22" height="20" rx="4"/><rect x="62" y="54" width="22" height="20" rx="4"/><rect x="10" y="78" width="74" height="18" rx="4"/><path class="a" d="M92 64h20M104 56l8 8-8 8"/><rect x="116" y="48" width="18" height="32" rx="3"/><path d="M47 54V30h48"/></svg>`,
  cond: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><path class="a" d="M70 6l26 16-26 16-26-16z"/><path d="M44 22H22v24M96 22h22v24"/><rect x="4" y="46" width="36" height="18" rx="3"/><rect x="100" y="46" width="36" height="18" rx="3"/><path d="M22 64v18h96V64M70 82v14"/><g stroke="none" fill="currentColor" font-family="Inter,sans-serif" font-size="11"><text x="24" y="16">sí</text><text x="103" y="16">no</text></g></svg>`,
  loop: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><rect x="46" y="38" width="48" height="28" rx="4"/><path class="a" d="M100 30a40 34 0 1 1-10-10"/><path class="a" d="M80 14l12 6-8 10"/><g stroke="none" fill="currentColor" font-family="JetBrains Mono,monospace" font-size="12"><text x="54" y="57">i++</text></g></svg>`,
  anid: `<svg width="140" height="104" viewBox="0 0 140 104"><g fill="currentColor" font-family="JetBrains Mono,monospace" font-size="16" font-weight="500"><text x="62" y="24">*</text><text x="52" y="44">* * *</text><text x="42" y="64">* * * * *</text><text x="32" y="84" fill="var(--acc)">* * * * * * *</text></g></svg>`,
  texto: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><rect x="12" y="28" width="116" height="30" rx="3"/><path d="M41 28v30M70 28v30M99 28v30"/><g stroke="none" fill="currentColor" font-family="JetBrains Mono,monospace"><g font-size="15"><text x="21" y="49">H</text><text x="50" y="49">o</text><text x="79" y="49">l</text><text x="108" y="49">a</text></g><g font-size="11" fill="var(--acc)"><text x="19" y="76">72</text><text x="44" y="76">111</text><text x="73" y="76">108</text><text x="104" y="76">97</text></g></g></svg>`,
  func: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><rect x="44" y="26" width="52" height="52" rx="8"/><path d="M8 40h30M30 34l8 6-8 6M8 64h30M30 58l8 6-8 6"/><path class="a" d="M96 52h34M122 46l8 6-8 6"/><g stroke="none" fill="currentColor" font-family="JetBrains Mono,monospace" font-size="15"><text x="58" y="57">f( )</text></g></svg>`,
  array: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><rect x="6" y="34" width="128" height="30" rx="3"/><path d="M38 34v30M70 34v30M102 34v30"/><g stroke="none" fill="currentColor" font-family="JetBrains Mono,monospace"><g font-size="15"><text x="17" y="54">7</text><text x="49" y="54">5</text><text x="81" y="54" fill="var(--acc)">9</text><text x="113" y="54">6</text></g><g font-size="11" fill="currentColor" opacity=".7"><text x="18" y="82">0</text><text x="50" y="82">1</text><text x="82" y="82">2</text><text x="114" y="82">3</text></g></g></svg>`,
  matriz: `<svg width="140" height="104" viewBox="0 0 140 104" ${S}><rect x="34" y="10" width="72" height="84" rx="3"/><path d="M58 10v84M82 10v84M34 38h72M34 66h72"/><rect class="a" x="38" y="14" width="16" height="20" rx="2" fill="var(--acc)" stroke="none" opacity=".9"/><rect x="62" y="42" width="16" height="20" rx="2" fill="var(--acc)" stroke="none" opacity=".9"/><rect x="86" y="70" width="16" height="20" rx="2" fill="var(--acc)" stroke="none" opacity=".9"/></svg>`,
};
const TEMAS = [
  { ut: 1, d: 'algo', t: 'Antes de programar', s: 'Algoritmos, pseudocódigo, diagramas de flujo y el teorema de la programación estructurada.', p: 100 },
  { ut: 1, d: 'hola', t: 'Tu primer programa', s: 'Estructura de una clase, compilar y ejecutar, la máquina virtual y NetBeans.', p: 100 },
  { ut: 1, d: 'vars', t: 'Variables y tipos', s: 'Tipos primitivos, String, constantes y nombres válidos.', p: 100 },
  { ut: 1, d: 'ops', t: 'Operadores y conversiones', s: 'Aritméticos, relacionales y lógicos, la precedencia y el casting.', p: 90 },
  { ut: 1, d: 'scan', t: 'Leer del teclado', s: 'Scanner, nextInt y nextLine, y el salto de línea que se queda en el búfer.', p: 100 },
  { ut: 2, d: 'cond', t: 'Condicionales', s: 'if, else if, condiciones compuestas, switch y el operador ?:.', p: 85 },
  { ut: 2, d: 'loop', t: 'Bucles', s: 'while, do-while y for, contadores y acumuladores, break y continue.', p: 75 },
  { ut: 2, d: 'anid', t: 'Bucles anidados', s: 'Figuras con asteriscos, tablas y errores de precisión con double.', p: 60 },
  { ut: 2, d: 'texto', t: 'Texto y caracteres', s: 'String, char y el código ASCII, Math y expresiones regulares.', p: 55 },
  { ut: 2, d: 'func', t: 'Funciones', s: 'Parámetros, return, procedimientos y sobrecarga de métodos.', p: 70 },
  { ut: 3, d: 'array', t: 'Arrays', s: 'Recorrer, buscar, contar, máximo y media, y ordenar con la burbuja.', p: 35, cur: 1 },
  { ut: 3, d: 'matriz', t: 'Matrices', s: 'Arrays bidimensionales, filas, columnas y diagonales, y cómo pasarlos a métodos.', p: 10, cur: 1 },
];
const UTS = { 1: 'Elementos de un programa', 2: 'Control de flujo y funciones', 3: 'Métodos y arrays' };
const ID = { algo: 'antes', hola: 'primer-programa', vars: 'variables', ops: 'operadores', scan: 'teclado', cond: 'condicionales', loop: 'bucles', anid: 'bucles-anidados', texto: 'texto', func: 'funciones', array: 'arrays', matriz: 'matrices' };
const FL = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- temario: pestañas por unidad y tarjetas horizontales ---------- */
const card = x => `<a class="caja comp" href="#/ut${x.ut}/${ID[x.d]}"><span class="img">${D[x.d]}</span><span class="cuerpo"><span class="fila"><span class="tag">Unidad ${x.ut}</span></span><h3>${x.t}</h3><p>${x.s}</p><span class="pie"><span class="bar"><i style="width:${x.p}%"></i></span>${x.p} %</span></span></a>`;
const TABS = [['', 'Todas'], ['ut1', 'Unidad 1'], ['ut2', 'Unidad 2'], ['ut3', 'Unidad 3']];
function temario(filtro) {
  document.getElementById('tabs').innerHTML = TABS.map(([k, n]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === filtro}">${n}</button>`).join('');
  document.getElementById('c-temario').innerHTML = TEMAS.filter(x => !filtro || 'ut' + x.ut === filtro).map(card).join('');
}
document.getElementById('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = '#/temario' + (b.dataset.k ? '/' + b.dataset.k : ''); });

/* ---------- inicio: niveles que se abren de uno en uno (unidades, apartados, apartado) ---------- */
const DU = { 1: 'algo', 2: 'cond', 3: 'array' };
const ESC = document.getElementById('esc'), escL = document.getElementById('esc-lab'), escH = document.getElementById('h-inicio'), escP = document.getElementById('esc-sub'), volver = document.getElementById('volver');
const visto = { u: 0, t: {} };
let repinta = null;
addEventListener('resize', () => repinta && repinta());
document.fonts && document.fonts.ready.then(() => repinta && repinta());
const CH = d => `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const caraUnidad = u => `<span class="img">${D[DU[u]]}</span><span class="txt"><span class="tag">Unidad ${u}</span><h2>${UTS[u]}</h2><span class="pie"><span>${TEMAS.filter(x => x.ut === u).length} apartados</span><a class="pill negro entrar" href="#/ut${u}">Entrar ${FL}</a></span></span>`;
const caraTema = x => `<span class="img">${D[x.d]}</span><span class="txt"><span class="tag">Unidad ${x.ut}</span><h2>${x.t}</h2><p>${x.s}</p><span class="pie"><a class="pill negro entrar" href="#/ut${x.ut}/${ID[x.d]}">Empezar ${FL}</a></span></span>`;
const IC = p => `<svg width="26" height="26" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
/* partes de un apartado; los módulos (js/ejercicios.js, js/apuntes.js…) se registran en window.PROAMP_PARTES */
window.PROAMP_PARTES = window.PROAMP_PARTES || {};
window.PROAMP = { temas: TEMAS, uts: UTS, id: ID, dibujos: D };
const PASOS = [
  ['teoria', 'Teoría a cinco niveles', 'Del nivel niño al de experto: eliges tú.', IC('<path d="M4 18v-3M8 18v-6M12 18V9M16 18V6M20 18V3"/>')],
  ['ejemplos', 'Ejemplos que se ejecutan', 'Cambia los datos y mira qué pasa.', IC('<path d="M7 4v14l11-7z"/>')],
  ['ejercicios', 'Ruta de ejercicios', 'De menos a más, con tres pistas.', IC('<circle cx="5" cy="17" r="2"/><circle cx="17" cy="5" r="2"/><path d="M7 17h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5"/>')],
  ['tutor', 'Tutor paso a paso', 'Te guía sin darte la solución.', IC('<path d="M4 5h14v10H9l-5 4z"/>')],
  ['examen', 'Mini examen', 'Comprueba lo que sabes, con tiempo.', IC('<rect x="5" y="3" width="12" height="16" rx="2"/><path d="M8 8h6M8 12h6M8 16h3"/>')],
];

/* carrusel de tarjetas: se arrastra (ratón o dedo), con flechas, teclado y puntos; una tarjeta delante cada vez */
function carrusel(items, cara, inicial, alCambiar) {
  const n = items.length;
  ESC.innerHTML = `<div class="pista" tabindex="0" role="region" aria-roledescription="carrusel" aria-label="Tarjetas: usa las flechas para cambiar">${items.map((x, i) => `<div class="ficha" data-i="${i}"><div class="flota"><div class="cara">${cara(x)}</div></div></div>`).join('')}</div>
    <div class="mando"><button class="circ ant" type="button" aria-label="Anterior">${CH('M11 4L6 9l5 5')}</button><span class="puntos">${items.map((_, i) => `<button type="button" aria-label="${i + 1} de ${n}"></button>`).join('')}</span><button class="circ sig" type="button" aria-label="Siguiente">${CH('M7 4l5 5-5 5')}</button></div>`;
  const pista = ESC.querySelector('.pista'), fichas = [...pista.querySelectorAll('.ficha')], puntos = [...ESC.querySelectorAll('.puntos button')];
  const ant = ESC.querySelector('.ant'), sig = ESC.querySelector('.sig');
  let pos = clamp(inicial, 0, n - 1), actual = pos, s = 1;
  const hueco = () => Math.min(innerWidth * 0.62, 360) * s;
  // la vista entera tiene que caber sin bajar: si falta alto, las tarjetas se encogen (sin pasar del 60 %)
  function mide() {
    const alto = Math.max(...fichas.map(f => f.offsetHeight)) + 34;
    const libre = innerHeight - (pista.getBoundingClientRect().top + scrollY) - 60;
    s = clamp(libre / alto, 0.6, 1);
    pista.style.height = Math.round(alto * s) + 'px';
  }
  function pinta() {
    const g = hueco(), c = Math.round(pos);
    fichas.forEach((f, i) => {
      const o = i - pos, a = Math.abs(o);
      f.style.transform = `translateX(${(o * g).toFixed(1)}px) translateZ(${(-a * 160).toFixed(1)}px) rotateY(${(clamp(o, -1, 1) * -22).toFixed(2)}deg) scale(${s.toFixed(3)})`;
      f.style.opacity = a > 1.9 ? 0 : (1 - a * 0.42).toFixed(3);
      f.style.zIndex = 50 - Math.round(a * 10);
      f.classList.toggle('foc', i === c);
      f.setAttribute('aria-hidden', i === c ? 'false' : 'true');
      f.querySelectorAll('a').forEach(l => { l.tabIndex = i === c ? 0 : -1; });
    });
    puntos.forEach((p, i) => p.setAttribute('aria-current', i === c ? 'true' : 'false'));
    ant.disabled = c === 0; sig.disabled = c === n - 1;
  }
  function ir(i) { actual = clamp(i, 0, n - 1); pista.classList.add('suave'); pos = actual; pinta(); alCambiar(actual); }
  // arrastrar: el puntero solo se captura cuando de verdad se mueve, así los clics normales siguen funcionando
  let x0 = 0, p0 = 0, t0 = 0, id = null, arr = false, tras = false;
  pista.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; id = e.pointerId; x0 = e.clientX; p0 = pos; t0 = performance.now(); arr = false; });
  pista.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0;
    if (!arr && Math.abs(dx) > 8) { arr = true; pista.setPointerCapture(id); pista.classList.remove('suave'); pista.classList.add('arr'); }
    if (arr) { pos = clamp(p0 - dx / hueco(), -0.35, n - 0.65); pinta(); }
  });
  const suelta = e => {
    if (e.pointerId !== id) return;
    id = null;
    if (!arr) return;
    arr = false; pista.classList.remove('arr');
    const v = (e.clientX - x0) / Math.max(16, performance.now() - t0);
    ir(Math.round(pos - v * 0.35));
    tras = true; setTimeout(() => { tras = false; }, 0);
  };
  pista.addEventListener('pointerup', suelta); pista.addEventListener('pointercancel', suelta);
  pista.addEventListener('click', e => {
    if (tras) { e.preventDefault(); e.stopPropagation(); return; }
    const f = e.target.closest('.ficha');
    if (f && +f.dataset.i !== actual) { e.preventDefault(); ir(+f.dataset.i); }
  }, true);
  pista.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { ir(actual + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { ir(actual - 1); e.preventDefault(); }
    else if (e.key === 'Enter' && e.target === pista) { const l = fichas[actual].querySelector('.entrar'); if (l) location.hash = l.getAttribute('href'); }
  });
  ant.addEventListener('click', () => ir(actual - 1)); sig.addEventListener('click', () => ir(actual + 1));
  puntos.forEach((p, i) => p.addEventListener('click', () => ir(i)));
  // la tarjeta de delante se inclina un poco hacia el ratón
  const recta = k => { k.style.removeProperty('--rx'); k.style.removeProperty('--ry'); };
  pista.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || arr) return;
    const k = e.target.closest('.ficha.foc .cara');
    fichas.forEach(f => { const c = f.querySelector('.cara'); if (c !== k) recta(c); });
    if (!k) return;
    const r = k.getBoundingClientRect();
    k.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2) + 'deg');
    k.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 9).toFixed(2) + 'deg');
  });
  pista.addEventListener('pointerleave', () => fichas.forEach(f => recta(f.querySelector('.cara'))));
  repinta = () => { mide(); pinta(); };
  mide(); pinta();
}

function escena(p) {
  ESC.classList.remove('entra'); void ESC.offsetWidth; ESC.classList.add('entra');
  const m = /^ut([123])$/.exec(p[0] || '');
  document.getElementById('mas').hidden = !!m;
  if (!m) {
    escL.textContent = 'Programación · 1.º DAM'; escH.textContent = 'Elige por dónde empezar'; escP.hidden = true; volver.hidden = true;
    carrusel([1, 2, 3], caraUnidad, visto.u, i => { visto.u = i; }); return;
  }
  const u = +m[1], ts = TEMAS.filter(x => x.ut === u), tema = ts.find(x => ID[x.d] === p[1]);
  visto.u = u - 1; volver.hidden = false;
  if (!tema) {
    escL.textContent = 'Unidad ' + u; escH.textContent = UTS[u]; escP.textContent = 'Elige un apartado'; escP.hidden = false;
    volver.href = '#/'; volver.querySelector('span').textContent = 'Unidades';
    carrusel(ts, caraTema, visto.t[u] || 0, i => { visto.t[u] = i; }); return;
  }
  visto.t[u] = ts.indexOf(tema); repinta = null;
  const base = '#/ut' + u + '/' + ID[tema.d], parte = PASOS.find(x => x[0] === p[2]), fn = parte && window.PROAMP_PARTES[parte[0]];
  if (fn) {
    // nivel 4: una parte del apartado (la pinta su módulo)
    escL.textContent = `Unidad ${u} · ${tema.t}`; escH.textContent = parte[1]; escP.textContent = parte[2]; escP.hidden = false;
    volver.href = base; volver.querySelector('span').textContent = tema.t;
    ESC.innerHTML = '<div class="parte" id="parte"></div>';
    fn({ ut: u, id: ID[tema.d], titulo: tema.t, resumen: tema.s }, document.getElementById('parte'));
    return;
  }
  escL.textContent = `Unidad ${u} · apartado ${ts.indexOf(tema) + 1} de ${ts.length}`; escH.textContent = tema.t; escP.textContent = tema.s; escP.hidden = false;
  volver.href = '#/ut' + u; volver.querySelector('span').textContent = 'Apartados';
  ESC.innerHTML = `<div class="pasos">${PASOS.map(([k, t, d, ic], i) => window.PROAMP_PARTES[k]
    ? `<a class="caja paso" style="--k:${i}" href="${base}/${k}"><span class="ic">${ic}</span><span><h2>${t}</h2><p>${d}</p></span><span class="tag">Abrir</span></a>`
    : `<div class="caja paso" style="--k:${i}"><span class="ic">${ic}</span><span><h2>${t}</h2><p>${d}</p></span><span class="tag gris">Pronto</span></div>`).join('')}</div>`;
}

/* vistas por la dirección: #/ (unidades), #/ut1, #/ut1/bucles, #/temario, #/temario/ut2, #/examen */
function ver() {
  const partes = location.hash.replace(/^#\/?/, '').split('/'), v = partes[0];
  const id = ['temario', 'examen', 'apuntes', 'guia'].includes(v) ? v : 'inicio';
  document.querySelectorAll('.v').forEach(s => s.classList.toggle('on', s.id === 'v-' + id));
  document.querySelectorAll('[data-v]').forEach(a => { if (a.dataset.v === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (id === 'inicio') escena(partes);
  if (id === 'apuntes' && window.PROAMP_PARTES.apuntes) window.PROAMP_PARTES.apuntes(document.getElementById('apuntes-app'));
  if (id === 'temario') temario(/^ut[123]$/.test(partes[1] || '') ? partes[1] : '');
  scrollTo(0, 0);
}
addEventListener('hashchange', ver); ver();

/* los bloques de debajo aparecen al llegar a ellos (umbral 0 y, por si acaso, se muestran todos a los 2 s) */
const revs = document.querySelectorAll('.rev');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -10% 0px' });
  revs.forEach(r => io.observe(r));
  addEventListener('scroll', function f() { if (scrollY > 40) { setTimeout(() => revs.forEach(r => r.classList.add('vis')), 2000); removeEventListener('scroll', f); } });
} else revs.forEach(r => r.classList.add('vis'));

/* tema claro u oscuro: se guarda en este navegador */
const R = document.documentElement, q = new URLSearchParams(location.search);
const leer = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
R.dataset.theme = q.get('t') || leer('proamp-tema') || 'light'; // el tema claro es el de siempre; el oscuro, solo si se elige
document.querySelector('.tema').addEventListener('click', () => { R.dataset.theme = R.dataset.theme === 'dark' ? 'light' : 'dark'; guardar('proamp-tema', R.dataset.theme); });
