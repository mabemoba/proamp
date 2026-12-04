'use strict';
/* Apuntes: generador de documentos de estudio (#/apuntes) y teoría de cada apartado (#/utN/apartado/teoria).
   Los datos están en js/datos-apuntes.js (window.PROAMP_APUNTES). Se registra en window.PROAMP_PARTES. */
(function () {
  window.PROAMP_PARTES = window.PROAMP_PARTES || {};
  const UTS = { 1: 'Elementos de un programa', 2: 'Control de flujo y funciones', 3: 'Métodos y arrays' };
  const CLAVE = 'proamp-apuntes';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const datos = () => window.PROAMP_APUNTES || {};
  const ids = () => Object.keys(datos());
  const porUnidad = u => ids().filter(i => datos()[i].unidad === u);
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { return null; } };
  const guardar = v => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) {} };

  /* ---------- trozos del documento ---------- */
  const lista = (cls, a) => `<ul class="${cls}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const bloqueCodigo = s => `<figure class="ap-cod"><pre><code>${esc(s.codigo)}</code></pre>${s.salida ? `<figcaption class="lab">Salida</figcaption><pre class="sal"><code>${esc(s.salida)}</code></pre>` : ''}</figure>`;
  const bloqueErrores = es => `<div class="ap-errs"><h3>Errores típicos</h3>${es.map(e => `<article class="ap-err"><p class="e">${esc(e.error)}</p><p><span class="lab">Por qué</span> ${esc(e.porque)}</p><p><span class="lab">Cómo arreglarlo</span> ${esc(e.arreglo)}</p></article>`).join('')}</div>`;

  /* cuerpo de un apartado; o = { codigo, errores, completo } */
  function cuerpo(a, o) {
    let h = `<div class="ap-res"><span class="lab">En resumen</span>${lista('ap-pts', a.resumen)}</div>`;
    if (o.completo) {
      h += a.secciones.map(s => `<section class="ap-s"><h3>${esc(s.titulo)}</h3>${s.texto}${o.codigo && s.codigo ? bloqueCodigo(s) : ''}</section>`).join('');
      if (o.errores && a.errores.length) h += bloqueErrores(a.errores);
    }
    return h;
  }
  const cabecera = (id, a) => `<header class="ap-cab"><span class="tag">Unidad ${a.unidad}</span><h2>${esc(a.titulo)}</h2></header>`;

  function documento(sel, o) {
    const D = datos();
    const orden = ids().filter(i => sel.includes(i));
    const unidades = [...new Set(orden.map(i => D[i].unidad))];
    const ind = orden.map((i, n) => `<li><button type="button" class="ap-lk" data-a="ap-${i}"><span>${esc(D[i].titulo)}</span><small>Unidad ${D[i].unidad}</small></button></li>`).join('')
      + (o.chuleta ? '<li><button type="button" class="ap-lk" data-a="ap-chuleta"><span>Chuleta final</span><small>Todo en una hoja</small></button></li>' : '');
    let h = `<div class="ap-portada"><span class="lab">Programación · 1.º DAM</span><h1>Apuntes de Java</h1><p>${orden.length} ${orden.length === 1 ? 'apartado' : 'apartados'} · ${o.completo ? 'versión completa' : 'versión resumen'} · ${unidades.map(u => 'Unidad ' + u).join(', ')}</p></div>`;
    h += `<nav class="ap-ind" aria-label="Índice"><h2>Índice</h2><ol>${ind}</ol></nav>`;
    h += orden.map(i => `<article class="ap-sec" id="ap-${i}">${cabecera(i, D[i])}${cuerpo(D[i], o)}</article>`).join('');
    if (o.chuleta) {
      h += `<article class="ap-sec ap-chu" id="ap-chuleta"><header class="ap-cab"><span class="tag">Repaso</span><h2>Chuleta final</h2></header><div class="ap-chus">${orden.map(i => `<section><h3>${esc(D[i].titulo)}</h3>${lista('ap-pts', D[i].chuleta)}</section>`).join('')}</div></article>`;
    }
    return h;
  }

  /* ---------- generador ---------- */
  function generador(el) {
    const D = datos();
    const todos = ids();
    if (!todos.length) { el.innerHTML = '<p class="pronto-txt">Los apuntes se están preparando.</p>'; return; }
    const g = leer() || {};
    const st = {
      sel: Array.isArray(g.sel) ? g.sel.filter(i => D[i]) : porUnidad(1),
      completo: g.completo !== false,
      codigo: g.codigo !== false, errores: g.errores !== false, chuleta: g.chuleta !== false,
    };
    const unidades = [1, 2, 3].filter(u => porUnidad(u).length);
    el.innerHTML = `<div class="ap-gen">
      <div class="caja ap-panel">
        <div class="ap-fila"><span class="lab">1 · Apartados</span><button type="button" class="chip" data-todo="1">Todo</button></div>
        ${unidades.map(u => `<div class="ap-uni"><div class="ap-fila"><span class="ap-un">Unidad ${u} · ${UTS[u]}</span><button type="button" class="chip" data-u="${u}">Toda la unidad</button></div>
          <div class="chips">${porUnidad(u).map(i => `<button type="button" class="chip" data-i="${i}" aria-pressed="false">${esc(D[i].titulo)}</button>`).join('')}</div></div>`).join('')}
        <div class="ap-opc">
          <div><span class="lab">2 · Detalle</span><div class="seg ap-seg" role="group" aria-label="Detalle"><button type="button" data-d="r">Resumen</button><button type="button" data-d="c">Completo</button></div></div>
          <div><span class="lab">3 · Qué incluir</span><div class="chips"><button type="button" class="chip" data-o="codigo" aria-pressed="false">Ejemplos de código</button><button type="button" class="chip" data-o="errores" aria-pressed="false">Errores típicos</button><button type="button" class="chip" data-o="chuleta" aria-pressed="false">Chuleta final</button></div></div>
        </div>
        <div class="ap-acc"><button type="button" class="pill negro" data-gen>Generar apuntes</button><span class="ap-est" role="status" aria-live="polite"></span></div>
      </div>
      <div class="ap-salida" hidden>
        <div class="ap-barra"><button type="button" class="pill linea" data-imp>Imprimir o guardar en PDF</button><button type="button" class="pill linea" data-copiar>Copiar texto</button><span class="ap-est" role="status" aria-live="polite"></span></div>
        <div class="ap-hoja" id="ap-doc" lang="es"></div>
      </div></div>`;
    const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
    const estGen = $('.ap-acc .ap-est'), estBarra = $('.ap-barra .ap-est');
    function pinta() {
      $$('[data-i]').forEach(b => { const on = st.sel.includes(b.dataset.i); b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
      $$('[data-u]').forEach(b => { const on = porUnidad(+b.dataset.u).every(i => st.sel.includes(i)); b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
      const t = $('[data-todo]'); const tOn = todos.every(i => st.sel.includes(i)); t.classList.toggle('sel', tOn); t.setAttribute('aria-pressed', tOn);
      $$('[data-d]').forEach(b => b.classList.toggle('on', (b.dataset.d === 'c') === st.completo));
      $$('[data-o]').forEach(b => {
        const k = b.dataset.o, off = k !== 'chuleta' && !st.completo;
        b.classList.toggle('sel', st[k] && !off); b.setAttribute('aria-pressed', st[k] && !off);
        b.disabled = off; b.title = off ? 'Solo en la versión completa' : '';
      });
    }
    const alterna = lista => { const todosOn = lista.every(i => st.sel.includes(i)); st.sel = todosOn ? st.sel.filter(i => !lista.includes(i)) : [...new Set([...st.sel, ...lista])]; };
    $('.ap-gen').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.i) { alterna([b.dataset.i]); }
      else if (b.dataset.u) { alterna(porUnidad(+b.dataset.u)); }
      else if (b.dataset.todo) { alterna(todos); }
      else if (b.dataset.d) { st.completo = b.dataset.d === 'c'; }
      else if (b.dataset.o) { st[b.dataset.o] = !st[b.dataset.o]; }
      else if ('gen' in b.dataset) { generar(); return; }
      else if ('imp' in b.dataset) { window.print(); return; }
      else if ('copiar' in b.dataset) { copiar(); return; }
      else if (b.dataset.a) { const t = document.getElementById(b.dataset.a); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      else return;
      guardar(st); pinta();
    });
    function generar() {
      estBarra.textContent = '';
      if (!st.sel.length) { estGen.textContent = 'Elige al menos un apartado.'; return; }
      estGen.textContent = '';
      guardar(st);
      $('#ap-doc').innerHTML = documento(st.sel, { completo: st.completo, codigo: st.codigo, errores: st.errores, chuleta: st.chuleta });
      const s = $('.ap-salida'); s.hidden = false;
      s.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    async function copiar() {
      const txt = $('#ap-doc').innerText.replace(/\n{3,}/g, '\n\n').trim();
      try { await navigator.clipboard.writeText(txt); }
      catch (e) {
        const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e2) { estBarra.textContent = 'No se ha podido copiar.'; ta.remove(); return; }
        ta.remove();
      }
      estBarra.textContent = 'Texto copiado.';
    }
    pinta();
  }

  /* ---------- teoría de un apartado ---------- */
  function teoria(tema, el) {
    const a = datos()[tema.id];
    if (!a) { el.innerHTML = '<p class="pronto-txt">La teoría de este apartado se está preparando.</p>'; return; }
    el.innerHTML = `<div class="ap-teoria ap-hoja" lang="es">${cuerpo(a, { completo: true, codigo: true, errores: true })}
      <div class="ap-chus ap-una"><section><h3>Chuleta</h3>${lista('ap-pts', a.chuleta)}</section></div></div>`;
  }

  window.PROAMP_PARTES.apuntes = generador;
  window.PROAMP_PARTES.teoria = teoria;
})();
