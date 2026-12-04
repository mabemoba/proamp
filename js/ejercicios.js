/* Ruta de ejercicios de ProAMP.
   Parte 1 (núcleo, sirve también en Node para las pruebas): cómo se monta el programa de una prueba y cómo se compara su salida.
   Parte 2 (interfaz): un ejercicio cada vez, con editor, consola, pruebas, pistas y progreso. */
(function (root) {
'use strict';

/* ================= Núcleo ================= */
const limpia = s => String(s).replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '').replace(/^\n+/, '');
// con ws se ignoran los espacios sobrantes y las líneas en blanco (para listas y tablas)
const sinEspacios = s => limpia(s).split('\n').map(l => l.trim().replace(/\s+/g, ' ')).filter(Boolean).join('\n');
const sinTildes = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* Salida completa y «cola» (lo escrito después de leer el último dato) a partir de los trozos del intérprete */
function textos(out) {
  let todo = '', cola = '';
  for (const o of out || []) { if (o.k === 'in') cola = ''; else { todo += o.s; cola += o.s; } }
  return { todo, cola };
}

/* Una prueba puede traer una clase «driver» que llama a los métodos del alumno: se pone delante, con los import del alumno arriba */
function ajustarDriver(drv, src) {
  if (!/\bEjercicio\./.test(drv) || /\b(class|enum|interface)\s+Ejercicio\b/.test(src)) return drv;
  const meth = (/\bEjercicio\.(\w+)\s*\(/.exec(drv) || [])[1];
  const re = /\b(?:class|enum|interface)\s+(\w+)/g; const cls = []; let m;
  while ((m = re.exec(src))) cls.push({ name: m[1], at: m.index });
  if (!cls.length) return drv;
  let pick = cls[0].name;
  if (meth) for (let i = 0; i < cls.length; i++) {
    const cuerpo = src.slice(cls[i].at, i + 1 < cls.length ? cls[i + 1].at : src.length);
    if (new RegExp('\\b' + meth + '\\s*\\(').test(cuerpo)) { pick = cls[i].name; break; }
  }
  return drv.replace(/\bEjercicio\./g, pick + '.');
}
function preparar(codigo, prueba) {
  if (!prueba || !prueba.driver) return codigo;
  const imps = [];
  const resto = codigo.replace(/^[ \t]*import\s+[^;]+;[ \t]*\r?\n?/gm, l => { imps.push(l.trim()); return ''; });
  // atajo: java.js no admite nombres completos (java.util.Arrays): se quitan y se importa java.util.*
  const drv = ajustarDriver(prueba.driver, codigo).replace(/\bjava\.util\./g, '');
  return 'import java.util.*;\n' + imps.join('\n') + '\n' + drv + '\n\n' + resto;
}

/* Comparación con tokens (números por valor, textos como expresiones sin tildes ni mayúsculas), en orden */
const NUM_RE = /\d+(?:[.,]\d+)?(?:e-?\d+)?/gi;
function numeros(text) {
  const r = []; let m; NUM_RE.lastIndex = 0;
  while ((m = NUM_RE.exec(text))) {
    const s0 = m.index, raw = m[0];
    const neg = text[s0 - 1] === '-' && !/[0-9a-z]/.test(text[s0 - 2] || '');
    const sg = neg ? -1 : 1, st = neg ? s0 - 1 : s0;
    if (/[.,]/.test(raw)) { // «3,5» vale como decimal y como lista (3 y 5)
      r.push({ v: sg * parseFloat(raw.replace(',', '.')), s: st, e: s0 + raw.length });
      const [a, b] = raw.split(/[.,]/);
      r.push({ v: sg * parseInt(a, 10), s: st, e: s0 + a.length });
      const b0 = s0 + a.length + 1; r.push({ v: parseFloat(b), s: b0, e: b0 + b.length });
    } else r.push({ v: sg * parseFloat(raw), s: st, e: s0 + raw.length });
  }
  return r.sort((x, y) => x.s - y.s || (y.e - x.e));
}
function buscaTok(out, nums, tok, desde) {
  if (typeof tok === 'number') {
    const t = Number.isInteger(tok) ? 0.0001 : 0.011;
    for (const n of nums) if (n.s >= desde && Math.abs(n.v - tok) <= t + Math.abs(tok) * 1e-9) return n;
    return null;
  }
  const p = sinTildes(tok);
  const re = p.startsWith('~') ? new RegExp(p.slice(1), 'g') : new RegExp('(?<![a-z0-9])(?:' + p + ')(?![a-z0-9])', 'g');
  re.lastIndex = desde;
  const m = re.exec(out);
  return m ? { s: m.index, e: m.index + m[0].length } : null;
}
function cumpleBusca(texto, busca, no) {
  const out = sinTildes(texto), nums = numeros(out);
  let pos = 0;
  for (const tok of busca || []) { const h = buscaTok(out, nums, tok, pos); if (!h) return false; pos = h.e; }
  for (const tok of no || []) if (buscaTok(out, nums, tok, 0)) return false;
  return true;
}

/* Resultado de una ejecución (res.out, res.status) frente a una prueba: { ok, obtenido } */
function evaluar(prueba, res) {
  if (res.status === 'compile-error') return { ok: false, obtenido: 'No compila: ' + (res.errors[0] ? 'línea ' + res.errors[0].line + ', ' + res.errors[0].msg : '') };
  if (res.status === 'timeout' || res.status === 'too-long') return { ok: false, obtenido: 'El programa no termina (¿bucle infinito?)' };
  const t = textos(res.out);
  const obtenido = prueba.cola ? t.cola : t.todo;
  let ok;
  if (prueba.busca) ok = cumpleBusca(obtenido, prueba.busca, prueba.no);
  else if (prueba.ws) ok = sinEspacios(obtenido) === sinEspacios(prueba.salida);
  else ok = limpia(obtenido) === limpia(prueba.salida);
  if (res.status === 'need-input') return { ok: false, obtenido: limpia(obtenido) + '\n(el programa pide más datos de los que da la prueba)' };
  return { ok, obtenido: limpia(obtenido) };
}

const nucleo = { limpia, textos, preparar, evaluar, cumpleBusca, numeros };
if (typeof module !== 'undefined' && module.exports) module.exports = nucleo;
root.PROAMP_NUCLEO = nucleo;
if (typeof window === 'undefined') return;

/* ================= Interfaz ================= */
const EJ = window.PROAMP_EJERCICIOS || [];
const CLAVE = 'proamp-ejercicios';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } };
const guarda = p => { try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch (e) { /* sin almacenamiento: el progreso dura lo que la página */ } };
const memoria = {}; // último ejercicio abierto de cada apartado (solo en esta visita)

/* Ejecuta Java en un worker; si tarda más de 4 s lo corta */
const Runner = {
  w: null, seq: 0, pend: new Map(), roto: false,
  worker() {
    if (this.roto) return null;
    if (!this.w) {
      try {
        this.w = new Worker('js/worker.js');
        this.w.onmessage = e => { const p = this.pend.get(e.data.id); if (p) { clearTimeout(p.t); this.pend.delete(e.data.id); p.res(e.data.results); } };
        this.w.onerror = () => { this.roto = true; };
      } catch (e) { this.roto = true; return null; }
    }
    return this.w;
  },
  run(code, runs, interactive) {
    const w = this.worker();
    if (!w) { // plan B: en el hilo principal, con menos pasos permitidos
      const c = JavaMini.compile(code);
      return Promise.resolve(runs.map(r => JavaMini.execute(c, { input: r.input, interactive, limit: 3e6 })));
    }
    return new Promise(res => {
      const id = ++this.seq;
      const t = setTimeout(() => {
        try { this.w.terminate(); } catch (e) { }
        this.w = null;
        for (const [, p] of this.pend) { clearTimeout(p.t); p.res(p.runs.map(() => ({ status: 'timeout', out: [], errors: [] }))); }
        this.pend.clear();
      }, 4000);
      this.pend.set(id, { res, t, runs });
      w.postMessage({ id, code, runs, interactive: !!interactive });
    });
  },
};

const NOMBRE_NIVEL = ['', 'Nivel 1', 'Nivel 2', 'Nivel 3', 'Nivel 4', 'Nivel 5'];
const miraTok = t => typeof t === 'number' ? String(t).replace('.', ',') : String(t).replace(/^~/, '').split('|')[0];

window.PROAMP_PARTES = window.PROAMP_PARTES || {};
window.PROAMP_PARTES.ejercicios = (tema, el) => {
  const lista = EJ.filter(e => e.apartado === tema.id);
  if (!lista.length) { el.innerHTML = '<div class="caja ej-vacio"><p>Este apartado aún no tiene ejercicios.</p></div>'; return; }
  let prog = lee();
  let idx = memoria[tema.id] != null ? memoria[tema.id] : Math.max(0, lista.findIndex(e => !(prog[e.id] && prog[e.id].ok)));
  let ed = null;

  function pintaPuntos() {
    const niveles = [...new Set(lista.map(e => e.nivel))];
    const hechos = lista.filter(e => prog[e.id] && prog[e.id].ok).length;
    return `<div class="ej-ruta" role="navigation" aria-label="Ejercicios del apartado"><p class="ej-cuenta"><b>${hechos}</b> de ${lista.length} hechos</p>` +
      niveles.map(n => `<div class="ej-nivel"><span class="lab">${NOMBRE_NIVEL[n]}</span><span class="ej-puntos">` +
        lista.map((e, i) => e.nivel !== n ? '' :
          `<button type="button" class="ej-punto${prog[e.id] && prog[e.id].ok ? ' hecho' : ''}${i === idx ? ' actual' : ''}" data-i="${i}" aria-label="Ejercicio ${i + 1}: ${esc(e.titulo)}${prog[e.id] && prog[e.id].ok ? ' (hecho)' : ''}" aria-current="${i === idx}"><i></i></button>`).join('') +
        '</span></div>').join('') + '</div>';
  }

  function pinta() {
    memoria[tema.id] = idx;
    const e = lista[idx], hecho = !!(prog[e.id] && prog[e.id].ok);
    let pistas = 0, fallo = false;
    el.innerHTML = pintaPuntos() + `<article class="caja ej-tarjeta">
      <header><span class="tag">${NOMBRE_NIVEL[e.nivel]}</span><span class="lab">${idx + 1} / ${lista.length}${hecho ? ' · hecho' : ''}</span></header>
      <h2>${esc(e.titulo)}</h2>
      <div class="ej-enun">${e.enunciado}</div>
      ${e.requisitos ? '<ul class="ej-req">' + e.requisitos.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' : ''}
      <div class="ej-cuerpo"></div>
      <div class="ej-pistas" aria-live="polite"></div>
      <div class="ej-sol" hidden></div>
      <footer class="ej-pie"><button type="button" class="pill linea ej-bpista">Pista (0/3)</button>
        <button type="button" class="pill linea ej-bsol" disabled title="Se abre después de un intento fallido">Ver solución</button>
        <span class="ej-sp"></span><button type="button" class="pill negro ej-sig">${idx + 1 < lista.length ? 'Siguiente' : 'Volver al primero'}</button></footer>
    </article>`;
    const $ = s => el.querySelector(s), cuerpo = $('.ej-cuerpo'), bP = $('.ej-bpista'), bS = $('.ej-bsol'), pistasEl = $('.ej-pistas'), solEl = $('.ej-sol');
    el.querySelectorAll('.ej-punto').forEach(b => b.addEventListener('click', () => { idx = +b.dataset.i; pinta(); }));
    $('.ej-sig').addEventListener('click', () => { idx = (idx + 1) % lista.length; pinta(); el.scrollIntoView({ block: 'start' }); });
    bP.addEventListener('click', () => {
      if (pistas >= 3) return;
      pistasEl.insertAdjacentHTML('beforeend', `<div class="ej-pista"><span class="lab">Pista ${pistas + 1}</span><p>${e.pistas[pistas]}</p></div>`);
      pistas++; bP.textContent = 'Pista (' + pistas + '/3)'; if (pistas === 3) bP.disabled = true;
    });
    const abreFallo = () => { fallo = true; bS.disabled = false; bS.removeAttribute('title'); };
    const marcaHecho = () => {
      prog[e.id] = { ok: true, t: Date.now() }; guarda(prog);
      el.querySelector('.ej-ruta').outerHTML = pintaPuntos();
      el.querySelectorAll('.ej-punto').forEach(b => b.addEventListener('click', () => { idx = +b.dataset.i; pinta(); }));
      $('.ej-sig').classList.add('pulso');
    };
    bS.addEventListener('click', () => {
      if (!fallo) return;
      solEl.hidden = false;
      if (e.tipo === 'test') solEl.innerHTML = '<span class="lab">Explicación</span><p>' + e.solucion + '</p>';
      else {
        solEl.innerHTML = '<span class="lab">Una solución</span><div class="ej-solcod"></div><button type="button" class="pill linea ej-usar">Ponerla en mi editor</button>';
        new CodeEditor(solEl.querySelector('.ej-solcod'), { value: e.solucion.replace(/\s+$/, ''), readOnly: true, label: 'Solución del ejercicio' });
        solEl.querySelector('.ej-usar').addEventListener('click', () => { ed.value = e.solucion.replace(/\s+$/, ''); ed.ta.focus(); });
      }
    });
    if (e.tipo === 'test') return pintaTest(e, cuerpo, marcaHecho, abreFallo);

    /* ---- ejercicio de Java ---- */
    cuerpo.innerHTML = `<div class="ej-ed"></div>
      <div class="ej-acc"><button type="button" class="pill negro ej-run">Ejecutar</button><button type="button" class="pill linea ej-chk">Comprobar</button>
        <button type="button" class="pill linea ej-ini" hidden>Volver a la plantilla</button></div>
      ${e.pruebas.some(p => p.driver) ? '<p class="ej-nota">«Comprobar» llama a tus métodos con varios datos. En el <code>main</code> puedes probarlos tú.</p>' : ''}
      <div class="ej-con" hidden><div class="ej-conbar"><span class="ej-est"><i></i><span>Consola</span></span></div><div class="ej-out" role="log" aria-live="polite"></div></div>
      <div class="ej-tabla" hidden></div>`;
    const guardado = prog[e.id] && prog[e.id].codigo;
    const ini = e.plantilla.replace(/\s+$/, '');
    ed = new CodeEditor(cuerpo.querySelector('.ej-ed'), { value: guardado || ini, minLines: 8, label: 'Editor de código Java', onRun: () => run(), onChange: v => { ini0.hidden = v === ini; } });
    const ini0 = cuerpo.querySelector('.ej-ini'); ini0.hidden = (guardado || ini) === ini;
    ini0.addEventListener('click', () => { ed.value = ini; });
    const con = cuerpo.querySelector('.ej-con'), out = cuerpo.querySelector('.ej-out'), est = cuerpo.querySelector('.ej-est'), tabla = cuerpo.querySelector('.ej-tabla');
    const estado = (c, t) => { est.className = 'ej-est ' + c; est.lastElementChild.textContent = t; };
    const pintaOut = segs => (segs || []).map(o => `<span class="o-${o.k === 'out' ? 'out' : o.k}">${esc(o.s)}</span>`).join('');
    let datos = [];
    async function run() {
      con.hidden = false; estado('esp', 'Ejecutando…');
      const [r] = await Runner.run(ed.value, [{ input: datos }], true);
      if (r.status === 'compile-error') {
        estado('mal', 'No compila');
        out.innerHTML = r.errors.map(x => `<span class="o-ce"><b>Línea ${x.line}</b> ${esc(x.msg || 'error de sintaxis')}</span>`).join('');
        return;
      }
      let h = pintaOut(r.out);
      if (r.status === 'need-input') {
        estado('esp', 'Esperando que escribas…');
        out.innerHTML = h + '<span class="ej-in"><input type="text" aria-label="Escribe el dato y pulsa Intro" autocomplete="off" spellcheck="false"></span><span class="ej-ayuda">Escribe y pulsa Intro: es lo que el usuario teclearía.</span>';
        const inp = out.querySelector('input');
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); datos.push(inp.value); run(); } });
        inp.focus({ preventScroll: true });
        return;
      }
      if (r.status === 'timeout' || r.status === 'too-long') { estado('mal', 'Detenido'); h += '<span class="o-sys">El programa no termina: ¿hay un bucle infinito?</span>'; }
      else if (r.status === 'exception') estado('mal', 'Terminó con un error');
      else estado('bien', 'Terminado');
      out.innerHTML = h || '<span class="o-sys">(el programa no escribió nada)</span>';
    }
    cuerpo.querySelector('.ej-run').addEventListener('click', () => { datos = []; run(); });
    cuerpo.querySelector('.ej-chk').addEventListener('click', async ev => {
      const b = ev.currentTarget; b.disabled = true; b.textContent = 'Comprobando…';
      const codigo = ed.value, filas = [];
      for (const p of e.pruebas) {
        const [r] = await Runner.run(nucleo.preparar(codigo, p), [{ input: p.entrada || [] }], false);
        filas.push({ p, v: nucleo.evaluar(p, r) });
      }
      b.disabled = false; b.textContent = 'Comprobar';
      const bien = filas.filter(f => f.v.ok).length, todo = bien === filas.length;
      tabla.hidden = false;
      tabla.innerHTML = `<p class="ej-res ${todo ? 'bien' : 'mal'}" role="status">${todo ? '¡Correcto! Pasa las ' + filas.length + ' pruebas.' : 'Pasa ' + bien + ' de ' + filas.length + ' pruebas.'}</p>
        <div class="ej-scroll"><table><thead><tr><th></th><th>Datos</th><th>Debe salir</th><th>Tu salida</th></tr></thead><tbody>` +
        filas.map(({ p, v }, i) => `<tr class="${v.ok ? 'bien' : 'mal'}"><td class="ej-marca" aria-label="${v.ok ? 'Correcta' : 'Fallida'}">${v.ok ? '✓' : '✗'}</td>
          <td>${p.driver ? '<i>llama a tus métodos</i>' : p.entrada && p.entrada.length ? '<code>' + esc(p.entrada.join(' · ')) + '</code>' : '<i>sin datos</i>'}${p.nota ? '<br><small>' + esc(p.nota) + '</small>' : ''}</td>
          <td><pre>${esc(p.busca ? 'Debe incluir: ' + p.busca.map(miraTok).join(' · ') + (p.no ? '\nNo debe incluir: ' + p.no.map(miraTok).join(' · ') : '') : p.salida) || '(nada)'}</pre></td>
          <td><pre>${esc(v.obtenido) || '(nada)'}</pre></td></tr>`).join('') + '</tbody></table></div>';
      if (todo) { prog[e.id] = Object.assign(prog[e.id] || {}, { codigo: codigo }); marcaHecho(); } else abreFallo();
    });
  }

  function pintaTest(e, cuerpo, marcaHecho, abreFallo) {
    cuerpo.innerHTML = '<div class="ej-ops" role="group" aria-label="Opciones">' + e.opciones.map((o, i) => `<button type="button" class="ej-op" data-i="${i}"><span class="circ">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('') + '</div><p class="ej-res" role="status"></p>';
    const res = cuerpo.querySelector('.ej-res');
    cuerpo.querySelectorAll('.ej-op').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (i === e.correcta) {
        b.classList.add('bien'); res.className = 'ej-res bien'; res.innerHTML = '¡Correcto! ' + e.solucion;
        cuerpo.querySelectorAll('.ej-op').forEach(x => { x.disabled = true; }); marcaHecho();
      } else { b.classList.add('mal'); b.disabled = true; res.className = 'ej-res mal'; res.textContent = 'Esa no es. Prueba otra o abre una pista.'; abreFallo(); }
    }));
  }
  pinta();
};
})(typeof self !== 'undefined' ? self : this);
