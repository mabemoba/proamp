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
const card = x => `<a class="raised card${x.cur ? ' cur' : ''}" href="#/temario"><span class="well"><span class="tag${x.cur ? ' now' : ''}">UT${x.ut}${x.cur ? ' · ahora' : ''}</span>${D[x.d]}</span><span class="txt"><h3>${x.t}</h3><span class="sub">${x.s}</span><span class="pie"><span class="bar"><i style="width:${x.p}%"></i></span>${x.p} %</span></span></a>`;
document.getElementById('c-inicio').innerHTML = TEMAS.map(card).join('');
document.getElementById('c-temario').innerHTML = [1, 2, 3].map(u => `<div class="blk"><h2><span class="ut">UT${u}</span>${UTS[u]}</h2><div class="cards">${TEMAS.filter(x => x.ut === u).map(card).join('')}</div></div>`).join('');

/* vistas por la dirección (#/, #/temario, #/examen) */
function ver() {
  const v = (location.hash.replace('#/', '') || 'inicio').split('/')[0];
  const id = ['temario', 'examen'].includes(v) ? v : 'inicio';
  document.querySelectorAll('.v').forEach(s => s.classList.toggle('on', s.id === 'v-' + id));
  document.querySelectorAll('.nav .key').forEach(a => a.toggleAttribute('aria-current', a.dataset.v === id) || (a.dataset.v === id && a.setAttribute('aria-current', 'page')));
  document.querySelectorAll('.nav .key').forEach(a => { if (a.dataset.v === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(0, 0);
}
addEventListener('hashchange', ver); ver();

/* tema y paleta: se guardan en este navegador */
const R = document.documentElement, q = new URLSearchParams(location.search);
const leer = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
R.dataset.theme = q.get('t') || leer('proamp-tema') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.querySelector('.tema').addEventListener('click', () => { R.dataset.theme = R.dataset.theme === 'dark' ? 'light' : 'dark'; guardar('proamp-tema', R.dataset.theme); });
const PALS = [['cobre', 'Cobre', '#A34A2B'], ['ambar', 'Ámbar', '#F5A400'], ['cobalto', 'Cobalto', '#2F55E8'], ['bermellon', 'Bermellón', '#E2431F'], ['lima', 'Lima', '#9ACD0E']];
const box = document.getElementById('pals');
box.innerHTML = PALS.map(([id, nom, c]) => `<button type="button" data-p="${id}"><i style="background:${c}"></i>${nom}</button>`).join('');
function pal(id) { R.dataset.pal = id; box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === id)); guardar('proamp-paleta', id); }
box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pal(b.dataset.p); });
pal(q.get('pal') || leer('proamp-paleta') || 'cobre');
