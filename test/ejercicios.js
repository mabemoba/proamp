// Pruebas de la Ruta de ejercicios.
//   node test/ejercicios.js          estructura de los datos + todas las soluciones en java.js
//   node test/ejercicios.js --jdk    además, contrasta cada salida con el JDK de verdad (tarda unos minutos)
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm');
const { spawn } = require('child_process');
const J = require('../js/java.js'), N = require('../js/ejercicios.js');
const raiz = path.join(__dirname, '..');

const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(raiz, 'js/datos-ejercicios.js'), 'utf8'), ctx);
const EJ = ctx.window.PROAMP_EJERCICIOS;
const APARTADOS = ['antes', 'primer-programa', 'variables', 'operadores', 'teclado', 'condicionales', 'bucles', 'bucles-anidados', 'texto', 'funciones', 'arrays', 'matrices'];

let ok = 0, mal = 0;
const falla = (id, m) => { mal++; console.log('✗ ' + id + ': ' + m); };
const bien = () => { ok++; };

// 1. Estructura
const ids = new Set();
for (const e of EJ) {
  if (ids.has(e.id)) falla(e.id, 'id repetido'); ids.add(e.id);
  if (!APARTADOS.includes(e.apartado)) falla(e.id, 'apartado desconocido ' + e.apartado);
  else if (!(e.nivel >= 1 && e.nivel <= 5)) falla(e.id, 'nivel fuera de 1-5');
  else if (!e.titulo || !e.enunciado) falla(e.id, 'falta título o enunciado');
  else if (!Array.isArray(e.pistas) || e.pistas.length !== 3 || e.pistas.some(p => !p || p.length < 8)) falla(e.id, 'tiene que haber 3 pistas con texto');
  else if (e.tipo === 'test') {
    if (!Array.isArray(e.opciones) || e.opciones.length < 3 || !(e.correcta >= 0 && e.correcta < e.opciones.length)) falla(e.id, 'test sin opciones o sin respuesta correcta');
    else bien();
  } else if (e.tipo === 'java') {
    if (!e.plantilla || !e.solucion || !e.pruebas.length) falla(e.id, 'java sin plantilla, solución o pruebas');
    else bien();
  } else falla(e.id, 'tipo desconocido');
}
for (const a of APARTADOS) if (!EJ.some(e => e.apartado === a)) falla(a, 'apartado sin ejercicios');

// 2. Soluciones en java.js: compilan, terminan y dan exactamente la salida de cada prueba
const aJDK = [];
for (const e of EJ.filter(e => e.tipo === 'java')) {
  const c0 = J.compile(e.solucion);
  if (!c0.ok) { falla(e.id, 'la solución no compila'); continue; }
  const pl = J.compile(e.plantilla);
  if (!pl.ok && /Paso|Escribe aquí/.test(e.plantilla) && !/Corrige|errores/i.test(e.titulo)) { /* la plantilla con huecos puede no compilar si falta código: solo se avisa en la interfaz */ }
  e.pruebas.forEach((p, i) => {
    const src = N.preparar(e.solucion, p);
    const c = J.compile(src);
    if (!c.ok) return falla(e.id, 'prueba ' + (i + 1) + ': no compila con el driver');
    const r = J.execute(c, { input: p.entrada || [], interactive: false, limit: 2e7 });
    if (r.status !== 'ok') return falla(e.id, 'prueba ' + (i + 1) + ': estado ' + r.status);
    const v = N.evaluar(p, r);
    if (!v.ok) return falla(e.id, 'prueba ' + (i + 1) + ': esperaba «' + p.salida + '» y salió «' + v.obtenido + '»');
    bien(); aJDK.push({ e, p, i, src, mia: N.limpia(N.textos(r.out).todo) });
  });
}

// 3. Sin eval ni new Function (la web tiene CSP script-src 'self')
for (const f of ['java.js', 'editor.js', 'worker.js', 'ejercicios.js']) {
  const t = fs.readFileSync(path.join(raiz, 'js', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
  if (/\beval\s*\(|new\s+Function\s*\(/.test(t)) falla(f, 'usa eval o new Function'); else bien();
}

// 4. Contraste con el JDK
function jdk(caso, dir) {
  return new Promise(res => {
    const f = path.join(dir, 'Prueba' + Math.random().toString(36).slice(2) + '.java');
    fs.writeFileSync(f, caso.src);
    const p = spawn('java', ['-Duser.language=es', '-Duser.country=ES', '-Dstdout.encoding=UTF-8', '-Dfile.encoding=UTF-8', f], { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
    p.on('close', code => res({ code, out, err }));
    p.stdin.on('error', () => { });
    p.stdin.end((caso.p.entrada || []).map(l => l + '\n').join(''));
  });
}
async function contraste() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'proamp-jdk-'));
  const cola = aJDK.slice(); let n = 0, malJ = 0;
  const trabajador = async () => {
    for (let c; (c = cola.shift());) {
      const r = await jdk(c, dir); n++;
      if (r.code !== 0 || N.limpia(r.out) !== c.mia) { malJ++; falla(c.e.id, 'JDK distinto en la prueba ' + (c.i + 1) + (r.code ? ' (' + r.err.split('\n')[0] + ')' : '') + '\n   JDK: ' + JSON.stringify(N.limpia(r.out).slice(0, 200)) + '\n   mío: ' + JSON.stringify(c.mia.slice(0, 200))); }
      else bien();
    }
  };
  await Promise.all([trabajador(), trabajador(), trabajador(), trabajador()]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('JDK: ' + (n - malJ) + ' de ' + n + ' salidas iguales');
}
(async () => {
  if (process.argv.includes('--jdk')) await contraste();
  console.log('\n' + ok + ' bien, ' + mal + ' mal' + ' (' + EJ.length + ' ejercicios)');
  process.exit(mal ? 1 : 0);
})();
