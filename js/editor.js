/* Editor de código ligero (textarea + capa resaltada), con comportamiento parecido a VS Code.
   Lenguajes: Java (por defecto), SQL y XML. Historial propio de deshacer/rehacer (botones y Ctrl+Z / Ctrl+Y). */
(function () {
'use strict';
const TYPES = new Set(['String', 'Scanner', 'System', 'Math', 'Integer', 'Double', 'Character', 'Boolean', 'Long', 'Float', 'Arrays', 'StringBuilder',
  'BufferedReader', 'InputStreamReader', 'Random', 'Object', 'IOException', 'Exception', 'ArithmeticException', 'NumberFormatException',
  'InputMismatchException', 'ArrayIndexOutOfBoundsException', 'NullPointerException', 'StringIndexOutOfBoundsException', 'RuntimeException']);
const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
const CLOSERS = new Set([')', ']', '}', '"', "'"]);
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// Resaltado de SQL (SQL Server): palabras clave, tipos, funciones, textos, números y comentarios
const SQL_KW = new Set(('select from where and or not in between like is null order by group having as distinct top percent asc desc on join inner left right ' +
  'outer full cross union all case when then else end exists insert into values update set delete create table alter drop primary key foreign references ' +
  'constraint default check unique identity with ties go truncate use if print dateformat language identity_insert database').split(' '));
const SQL_TIPOS = new Set('int integer smallint bigint tinyint decimal numeric float real money bit char varchar nchar nvarchar text date datetime time'.split(' '));
function highlightSQL(code) {
  const re = /(--[^\n]*)|(N?'(?:[^']|'')*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(\s*\()?/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    let cls = null;
    if (m[1]) cls = 'c'; else if (m[2]) cls = 's'; else if (m[3]) cls = 'n';
    else { const w = m[4].toLowerCase(); if (SQL_KW.has(w)) cls = 'k'; else if (SQL_TIPOS.has(w)) cls = 'kt'; else if (m[5]) cls = 'm'; }
    if (m[4] && m[5]) out += (cls ? `<span class="${cls}">${esc(m[4])}</span>` : esc(m[4])) + esc(m[5]);
    else out += cls ? `<span class="${cls}">${esc(m[0])}</span>` : esc(m[0]);
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}
// Resaltado de XML y DTD: etiquetas, atributos, valores, comentarios, CDATA, declaraciones y entidades
function highlightXML(code) {
  const re = /(<!--[\s\S]*?(?:-->|$))|(<!\[CDATA\[[\s\S]*?(?:\]\]>|$))|(<\?[\s\S]*?(?:\?>|$))|(<!(?:DOCTYPE|ELEMENT|ATTLIST|ENTITY|NOTATION)\b)|(<\/?)([A-Za-z_:][\w.:-]*)|(&[#\w.:-]+;|%[\w.:-]+;)|("[^"\n]*"?|'[^'\n]*'?)|(#(?:PCDATA|REQUIRED|IMPLIED|FIXED)|\b(?:EMPTY|ANY|CDATA|IDREFS|IDREF|ID|NMTOKENS|NMTOKEN|ENTITIES|ENTITY|SYSTEM|PUBLIC|NDATA)\b)|([A-Za-z_:][\w.:-]*)(?=\s*=)/g;
  let out = '', last = 0, m;
  const sp = (c, t) => '<span class="' + c + '">' + esc(t) + '</span>';
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    if (m[1] || m[2] || m[3]) out += sp('c', m[0]);
    else if (m[4]) out += sp('k', m[4]);
    else if (m[5]) out += esc(m[5]) + sp('t', m[6]);
    else if (m[7]) out += sp('n', m[7]);
    else if (m[8]) out += sp('s', m[8]);
    else if (m[9]) out += sp('kt', m[9]);
    else if (m[10]) out += sp('m', m[10]);
    else out += esc(m[0]);
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}
// Resaltado de XPath 1.0: textos, números, ejes, funciones y pruebas de nodo, @atributos, $variables y operadores con nombre
function highlightXPath(code) {
  const re = /("[^"]*"?|'[^']*'?)|(\d+(?:\.\d*)?|\.\d+)|(@\*|@[A-Za-z_][\w.:-]*)|(\$[A-Za-z_][\w.:-]*)|([A-Za-z_][\w.-]*)(\s*::|\s*\()?/g;
  let out = '', last = 0, m, antes;
  const sp = (c, t) => '<span class="' + c + '">' + esc(t) + '</span>';
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    if (m[1]) out += sp('s', m[1]);
    else if (m[2]) out += sp('n', m[2]);
    else if (m[3]) out += sp('m', m[3]);
    else if (m[4]) out += sp('kt', m[4]);
    else if (m[6]) out += sp(/::/.test(m[6]) ? 'k' : 'm', m[5]) + esc(m[6]);
    else if (/^(and|or|div|mod)$/.test(m[5]) && /\S/.test(antes = code.slice(Math.max(0, m.index - 40), m.index)) && !/[/@[(,|:]\s*$/.test(antes)) out += sp('k', m[5]); // ventana corta: no recorre todo el texto en cada palabra
    else out += sp('t', m[5]);
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}
function highlight(code) {
  let toks;
  try { toks = JavaMini.lex(code, true); } catch (e) { return esc(code); }
  let out = '', last = 0;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.t === 'eof') break;
    out += esc(code.slice(last, t.pos));
    const txt = esc(code.slice(t.pos, t.end));
    let cls = null;
    switch (t.t) {
      case 'kw': cls = (t.v === 'true' || t.v === 'false' || t.v === 'null') ? 'n' : JavaMini.PRIM.has(t.v) ? 'kt' : 'k'; break;
      case 'id': {
        const nx = toks[i + 1];
        if (TYPES.has(t.v) || (/^[A-Z]/.test(t.v) && !/^[A-Z0-9_]+$/.test(t.v))) cls = 't';
        else if (nx && nx.t === 'op' && nx.v === '(') cls = 'm';
        else if (/^[A-Z0-9_]{2,}$/.test(t.v)) cls = 'n';
        else if (t.v === 'var') cls = 'kt';
        break;
      }
      case 'num': cls = 'n'; break;
      case 'str': case 'chr': cls = 's'; break;
      case 'com': cls = 'c'; break;
      case 'bad': cls = 'xbad'; break;
    }
    out += cls ? `<span class="${cls}">${txt}</span>` : txt;
    last = t.end;
  }
  out += esc(code.slice(last));
  return out;
}

class CodeEditor {
  constructor(host, o) {
    this.o = Object.assign({ value: '', minLines: 1, readOnly: false, lineStart: 1, lang: 'java', label: 'Editor de código Java' }, o);
    this.hi = this.o.lang === 'sql' ? highlightSQL : this.o.lang === 'xml' ? highlightXML : this.o.lang === 'xpath' ? highlightXPath : highlight;
    this.hist = [{ v: this.o.value, s: 0, e: 0 }]; this.hpos = 0; this.htime = 0;
    this.host = host;
    host.classList.add('ed');
    if (this.o.readOnly) host.classList.add('ro');
    host.innerHTML = `<div class="ed-gut" aria-hidden="true"></div><div class="ed-scroll"><div class="ed-wrap"><pre class="ed-hl" aria-hidden="true"></pre><div class="ed-marks" aria-hidden="true"></div><textarea wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div></div>`;
    this.gut = host.querySelector('.ed-gut');
    this.hl = host.querySelector('.ed-hl');
    this.marksEl = host.querySelector('.ed-marks');
    this.ta = host.querySelector('textarea');
    this.ta.setAttribute('aria-label', this.o.label);
    if (this.o.readOnly) this.ta.readOnly = true;
    if (this.o.max) { this.o.value = this.o.value.slice(0, this.o.max); this.ta.maxLength = this.o.max; } // tope de caracteres (también lo que venga guardado)
    this.ta.value = this.o.value;
    this.marks = [];
    this.ta.addEventListener('input', () => this.changed());
    this.ta.addEventListener('keydown', e => this.key(e));
    this.ta.addEventListener('paste', e => {
      const t = (e.clipboardData || window.clipboardData).getData('text');
      if (t && t.includes('\t')) { e.preventDefault(); this.insert(t.replace(/\t/g, '    ')); }
    });
    this.ta.addEventListener('focus', () => host.classList.add('focus'));
    this.ta.addEventListener('blur', () => host.classList.remove('focus'));
    this.ta.addEventListener('keyup', () => this.cursorLine());
    this.ta.addEventListener('click', () => this.cursorLine());
    // fundido en el borde derecho mientras quede código oculto por ese lado
    this.scroller = host.querySelector('.ed-scroll');
    this.scroller.addEventListener('scroll', () => this.edge(), { passive: true });
    if (window.ResizeObserver) new ResizeObserver(() => this.edge()).observe(this.scroller);
    this.render();
  }
  edge() {
    const s = this.scroller;
    this.host.classList.toggle('mas', s.scrollWidth - s.clientWidth - s.scrollLeft > 4);
  }
  get value() { return this.ta.value; }
  set value(v) { this.ta.value = this.o.max ? String(v).slice(0, this.o.max) : v; this.render(); this.snapshot(true); }
  // ---- historial: cada pausa al escribir, y cada cambio hecho por un botón, es un paso que se puede deshacer ----
  snapshot(forzar) {
    const v = this.ta.value; if (v === this.hist[this.hpos].v) return;
    const ahora = Date.now();
    this.hist.length = this.hpos + 1;
    // se agrupan las teclas seguidas (como en VS Code); un pegado o un cambio grande es siempre un paso propio
    const pequeno = Math.abs(v.length - this.hist[this.hpos].v.length) <= 2;
    if (!forzar && pequeno && ahora - this.htime < 700 && this.hpos > 0) this.hist[this.hpos] = { v, s: this.ta.selectionStart, e: this.ta.selectionEnd };
    else { this.hist.push({ v, s: this.ta.selectionStart, e: this.ta.selectionEnd }); this.hpos++; if (this.hist.length > 200) { this.hist.shift(); this.hpos--; } }
    this.htime = forzar ? 0 : ahora;
    this.historyChanged();
  }
  canUndo() { return this.hpos > 0; }
  canRedo() { return this.hpos < this.hist.length - 1; }
  restore(k) {
    const h = this.hist[k]; this.hpos = k; this.htime = 0;
    this.ta.value = h.v; this.render(); this.ta.focus(); this.ta.setSelectionRange(h.s, h.e);
    this.historyChanged();
    if (this.o.onChange) this.o.onChange(this.ta.value);
  }
  undo() { if (this.canUndo()) this.restore(this.hpos - 1); }
  redo() { if (this.canRedo()) this.restore(this.hpos + 1); }
  historyChanged() { (this.hbtns || []).forEach(b => { b.disabled = b.dataset.h === 'u' ? !this.canUndo() : !this.canRedo(); }); }
  historyButtons() { // dos botones (deshacer y rehacer) para colocar en la barra de cada editor
    const mk = (h, label, atajo, path) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn ico'; b.dataset.h = h;
      b.setAttribute('aria-label', label); b.title = `${label} (${atajo})`;
      b.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      b.addEventListener('click', () => (h === 'u' ? this.undo() : this.redo()));
      return b;
    };
    this.hbtns = [mk('u', 'Deshacer', 'Ctrl+Z', 'M5.5 3.5l-3 3 3 3M2.5 6.5H10a3.5 3.5 0 010 7H7'), mk('r', 'Rehacer', 'Ctrl+Y', 'M10.5 3.5l3 3-3 3M13.5 6.5H6a3.5 3.5 0 000 7h3')];
    this.historyChanged();
    return this.hbtns;
  }
  setLineStart(n) { if (n !== this.o.lineStart) { this.o.lineStart = n; this.renderGutter(); this.renderMarks(); } }
  changed() { if (this.o.max && this.ta.value.length > this.o.max) this.ta.value = this.ta.value.slice(0, this.o.max); this.render(); this.snapshot(false); if (this.o.onChange) this.o.onChange(this.ta.value); }
  render() {
    const v = this.ta.value;
    this.hl.innerHTML = this.hi(v) + '\n';
    this.renderGutter();
    this.renderMarks();
    if (this.scroller) this.edge();
  }
  lineCount() { return Math.max(this.o.minLines, this.ta.value.split('\n').length); }
  renderGutter() {
    const n = this.lineCount(), s = this.o.lineStart;
    let h = '';
    for (let i = 0; i < n; i++) h += `<span data-l="${i + 1}">${s + i}</span>`;
    this.gut.innerHTML = h;
    this.hl.style.minHeight = `calc(${n} * var(--lh) + 2 * var(--ed-py))`;
    this.cursorLine();
  }
  cursorLine() {
    if (this.o.readOnly) return;
    const ln = this.ta.value.slice(0, this.ta.selectionStart).split('\n').length;
    if (this._cl === ln && this._ce === document.activeElement) return;
    this._cl = ln;
    this.gut.querySelectorAll('.cur').forEach(x => x.classList.remove('cur'));
    if (document.activeElement === this.ta) { const g = this.gut.querySelector(`[data-l="${ln}"]`); if (g) g.classList.add('cur'); }
  }
  setMarks(marks) { this.marks = marks || []; this.renderMarks(); }
  renderMarks() {
    const lines = this.ta.value.split('\n');
    let h = '';
    const seen = new Set();
    for (const m of this.marks) {
      const l = m.line; if (l < 1 || l > lines.length + 1) continue;
      const text = lines[l - 1] || '';
      const col = Math.min(Math.max(1, m.col), text.length + 1);
      const len = Math.max(1, Math.min(m.len || 1, Math.max(1, text.length - col + 1)));
      const top = `calc(${l - 1} * var(--lh) + var(--ed-py))`;
      h += `<div class="ln-bg ${m.sev || 'err'}" style="top:${top}"></div>`;
      h += `<div class="sq ${m.sev || 'err'}" style="top:${top};left:calc(var(--ed-px) + ${col - 1}ch);width:${len}ch"></div>`;
      if (!seen.has(l)) { seen.add(l); h += `<div class="lens ${m.sev || 'err'}" style="top:${top};left:calc(var(--ed-px) + ${text.length + 3}ch)">${esc(m.msg)}</div>`; }
    }
    this.marksEl.innerHTML = h;
    this.gut.querySelectorAll('.e').forEach(x => x.classList.remove('e', 'w'));
    for (const m of this.marks) { const g = this.gut.querySelector(`[data-l="${m.line}"]`); if (g) g.classList.add('e', m.sev === 'warn' ? 'w' : 'e'); }
  }
  focus() { this.ta.focus(); }
  // ---- edición ----
  insert(text, selStart, selEnd) {
    const ta = this.ta;
    if (selStart !== undefined) ta.setSelectionRange(selStart, selEnd);
    ta.focus();
    if (!document.execCommand('insertText', false, text)) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
      this.changed();
    }
  }
  key(e) {
    if (this.o.readOnly) return;
    const ta = this.ta, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
    const lineStart = v.lastIndexOf('\n', s - 1) + 1;
    const line = v.slice(lineStart, v.indexOf('\n', s) < 0 ? v.length : v.indexOf('\n', s));
    const indent = /^ */.exec(line)[0];
    const before = v[s - 1], after = v[s];
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); if (this.o.onRun) this.o.onRun(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) this.redo(); else this.undo(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'y') { e.preventDefault(); this.redo(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.code === 'Slash' || e.key === '7')) { e.preventDefault(); this.toggleComment(); return; }
    if (e.key === 'Escape') { ta.blur(); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      if (s !== en && v.slice(s, en).includes('\n')) return this.shiftLines(e.shiftKey ? -1 : 1);
      if (e.shiftKey) return this.shiftLines(-1);
      const colNow = s - lineStart;
      return this.insert(' '.repeat(4 - (colNow % 4)));
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      const cur = v.slice(lineStart, s);
      let ind = /^ */.exec(cur)[0];
      const trimmed = cur.trimEnd();
      const opens = /[{(\[]$/.test(trimmed) || /^\s*(case\b.*|default\s*):\s*$/.test(trimmed);
      if (before === '{' && after === '}') return this.insertAndPlace('\n' + ind + '    ' + '\n' + ind, ind.length + 5);
      if (opens) ind += '    ';
      return this.insert('\n' + ind);
    }
    if (e.key === 'Backspace' && s === en && s > 0) {
      if (PAIRS[before] && PAIRS[before] === after && (before !== '"' || true)) { e.preventDefault(); return this.insert('', s - 1, s + 1); }
      const cur = v.slice(lineStart, s);
      if (cur.length && /^ +$/.test(cur)) { e.preventDefault(); const k = cur.length % 4 || 4; return this.insert('', s - k, s); }
      return;
    }
    // en modo papel no hay cierre automático de paréntesis ni comillas, como en un examen escrito
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !(this.o.sinAyudas && this.o.sinAyudas())) {
      const ch = e.key;
      if (CLOSERS.has(ch) && after === ch && s === en) {
        if (ch === '}' || ch === ')' || ch === ']' || this.pairedQuote(v, s)) { e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); return; }
      }
      if (ch === '}' && /^ +$/.test(v.slice(lineStart, s)) && s === en) {
        e.preventDefault();
        const cur = v.slice(lineStart, s); const k = Math.min(4, cur.length);
        return this.insert('}', s - k, s);
      }
      if (PAIRS[ch] && s === en) {
        const okAfter = !after || /[\s)\]};,]/.test(after);
        if (ch === '"' || ch === "'") {
          const insideWord = before && /[\w]/.test(before);
          if (insideWord || !okAfter || this.inString(v, s)) return;
        } else if (!okAfter) return;
        e.preventDefault();
        return this.insertAndPlace(ch + PAIRS[ch], 1);
      }
      if (PAIRS[ch] && s !== en && (ch === '(' || ch === '"' || ch === '[')) {
        e.preventDefault(); const sel = v.slice(s, en); return this.insert(ch + sel + PAIRS[ch]);
      }
    }
  }
  inString(v, s) { const ls = v.lastIndexOf('\n', s - 1) + 1; const seg = v.slice(ls, s).replace(/\\./g, ''); return (seg.split('"').length - 1) % 2 === 1; }
  pairedQuote(v, s) { return this.inString(v, s); }
  insertAndPlace(text, caretOffset) {
    const s = this.ta.selectionStart;
    this.insert(text);
    this.ta.setSelectionRange(s + caretOffset, s + caretOffset);
  }
  shiftLines(dir) {
    const ta = this.ta, v = ta.value;
    const s = ta.selectionStart, en = ta.selectionEnd;
    const ls = v.lastIndexOf('\n', s - 1) + 1;
    let le = v.indexOf('\n', en - (en > s && v[en - 1] === '\n' ? 1 : 0)); if (le < 0) le = v.length;
    const block = v.slice(ls, le).split('\n');
    const nb = block.map(l => dir > 0 ? '    ' + l : l.replace(/^ {1,4}/, '')).join('\n');
    this.insert(nb, ls, le);
    ta.setSelectionRange(ls, ls + nb.length);
  }
  toggleComment() {
    const ta = this.ta, v = ta.value;
    if (this.o.lang === 'xpath') return; // XPath 1.0 no tiene comentarios
    if (this.o.lang === 'xml') { // en XML se comenta con <!-- … --> la selección (o la línea)
      let a = ta.selectionStart, b = ta.selectionEnd;
      if (a === b) { a = v.lastIndexOf('\n', a - 1) + 1; b = v.indexOf('\n', b); if (b < 0) b = v.length; }
      const t = v.slice(a, b), m = /^(\s*)<!--\s?([\s\S]*?)\s?-->(\s*)$/.exec(t);
      const nb = m ? m[1] + m[2] + m[3] : t.replace(/^(\s*)([\s\S]*?)(\s*)$/, '$1<!-- $2 -->$3');
      this.insert(nb, a, b); ta.setSelectionRange(a, a + nb.length); return;
    }
    const s = ta.selectionStart, en = ta.selectionEnd;
    const ls = v.lastIndexOf('\n', s - 1) + 1;
    let le = v.indexOf('\n', en); if (le < 0) le = v.length;
    const lines = v.slice(ls, le).split('\n');
    const c = this.o.lang === 'sql' ? '--' : '//', cre = c === '--' ? /^(\s*)-- ?/ : /^(\s*)\/\/ ?/;
    const all = lines.filter(l => l.trim()).every(l => l.trim().startsWith(c));
    const minInd = Math.min(...lines.filter(l => l.trim()).map(l => /^ */.exec(l)[0].length));
    const nb = lines.map(l => !l.trim() ? l : all ? l.replace(cre, '$1') : l.slice(0, minInd) + c + ' ' + l.slice(minInd)).join('\n');
    this.insert(nb, ls, le);
    ta.setSelectionRange(ls, ls + nb.length);
  }
}
window.CodeEditor = CodeEditor;
window.highlightJava = highlight;
window.highlightSQL = highlightSQL;
window.highlightXML = highlightXML;
window.highlightXPath = highlightXPath;
})();
