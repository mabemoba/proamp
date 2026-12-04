/* Mini Java: analizador, comprobador de tipos e intérprete de un subconjunto de Java
   (todo lo previo a la programación orientada a objetos: tipos, operadores, E/S, control,
   métodos static, arrays, matrices y Strings). Funciona en el navegador y en Node. */
(function (root) {
'use strict';

/* ================= Errores ================= */
class CompileError extends Error {
  constructor(msg, line, col, len) { super(msg); this.line = line || 1; this.col = col || 1; this.len = len || 1; }
}
class JavaEx { // excepción de Java en ejecución
  constructor(type, msg, stack) { this.type = type; this.msg = msg; this.stack = stack; }
}
class NeedInput { }
class TooLong { constructor(why) { this.why = why; } }

/* ================= Léxico ================= */
const KW = new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum extends ' +
  'final finally float for goto if implements import instanceof int interface long native new package private protected public ' +
  'return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null').split(' '));
const PRIM = new Set(['byte', 'short', 'int', 'long', 'float', 'double', 'char', 'boolean']);
const OPS = ['>>>=', '<<=', '>>=', '>>>', '...', '->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=',
  '&=', '|=', '^=', '<<', '>>', '(', ')', '{', '}', '[', ']', ';', ',', '.', '@', '=', '>', '<', '!', '~', '?', ':', '+', '-', '*', '/', '&', '|', '^', '%'];
const isIdStart = c => /[A-Za-z_$À-￿]/.test(c);
const isIdPart = c => /[A-Za-z0-9_$À-￿]/.test(c);
const ESC = { n: 10, t: 9, r: 13, b: 8, f: 12, s: 32, '0': 0, "'": 39, '"': 34, '\\': 92 };

function lex(src, tolerant) {
  const toks = [];
  let i = 0, line = 1, col = 1;
  const n = src.length;
  const adv = k => { for (let j = 0; j < k; j++) { if (src[i] === '\n') { line++; col = 1; } else col++; i++; } };
  const err = (msg, l, c, len) => { throw new CompileError(msg, l, c, len); };
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n' || c === '\f') { adv(1); continue; }
    const sl = line, sc = col, sp = i;
    if (c === '/' && src[i + 1] === '/') {
      let j = i; while (j < n && src[j] !== '\n') j++;
      if (tolerant) toks.push({ t: 'com', v: src.slice(i, j), line: sl, col: sc, pos: sp, end: j });
      adv(j - i); continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      let j = src.indexOf('*/', i + 2);
      if (j < 0) { if (!tolerant) err('comentario sin cerrar: falta */', sl, sc, 2); j = n; } else j += 2;
      if (tolerant) toks.push({ t: 'com', v: src.slice(i, j), line: sl, col: sc, pos: sp, end: j });
      adv(j - i); continue;
    }
    if (isIdStart(c)) {
      let j = i + 1; while (j < n && isIdPart(src[j])) j++;
      const v = src.slice(i, j);
      toks.push({ t: KW.has(v) ? 'kw' : 'id', v, line: sl, col: sc, pos: sp, end: j });
      adv(j - i); continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let j = i, kind = 'int', radix = 10, body;
      if (c === '0' && /[xX]/.test(src[i + 1] || '')) { j = i + 2; while (j < n && /[0-9a-fA-F_]/.test(src[j])) j++; radix = 16; }
      else if (c === '0' && /[bB]/.test(src[i + 1] || '')) { j = i + 2; while (j < n && /[01_]/.test(src[j])) j++; radix = 2; }
      else {
        while (j < n && /[0-9_]/.test(src[j])) j++;
        if (src[j] === '.' && /[0-9]/.test(src[j + 1] || '')) { kind = 'double'; j++; while (j < n && /[0-9_]/.test(src[j])) j++; }
        else if (src[j] === '.' && !isIdStart(src[j + 1] || ' ')) { kind = 'double'; j++; }
        if (/[eE]/.test(src[j] || '') && /[0-9+-]/.test(src[j + 1] || '')) { kind = 'double'; j += 2; while (j < n && /[0-9]/.test(src[j])) j++; }
      }
      body = src.slice(i, j).replace(/_/g, '');
      const suf = src[j] || '';
      if (/[lL]/.test(suf) && kind === 'int') { kind = 'long'; j++; }
      else if (/[fF]/.test(suf)) { kind = 'float'; j++; }
      else if (/[dD]/.test(suf)) { kind = 'double'; j++; }
      if (j < n && isIdPart(src[j])) { if (!tolerant) err('número mal escrito: ' + src.slice(i, j + 1), sl, sc, j + 1 - i); }
      let val;
      if (kind === 'int' || kind === 'long') {
        let big;
        if (radix === 16) big = BigInt('0x' + (body.slice(2) || '0'));
        else if (radix === 2) big = BigInt('0b' + (body.slice(2) || '0'));
        else if (body.length > 1 && body[0] === '0') { radix = 8; big = BigInt('0o' + body.slice(1)); }
        else big = BigInt(body);
        if (kind === 'int') {
          const lim = radix === 10 ? 2147483648n : 4294967295n;
          if (big > lim && !tolerant) err('número entero demasiado grande: ' + body + ' (para números grandes usa long y la letra L)', sl, sc, j - i);
          val = radix === 10 ? big : BigInt.asIntN(32, big);
        } else val = BigInt.asIntN(64, big);
      } else {
        val = Number(body);
        if (kind === 'float') val = Math.fround(val);
      }
      toks.push({ t: 'num', v: src.slice(i, j), kind, val, line: sl, col: sc, pos: sp, end: j });
      adv(j - i); continue;
    }
    if (c === '"') {
      if (src.startsWith('"""', i)) { if (!tolerant) err('los bloques de texto """ no están incluidos en esta guía', sl, sc, 3); }
      let j = i + 1, s = '', bad = false;
      while (j < n && src[j] !== '"' && src[j] !== '\n') {
        if (src[j] === '\\') {
          const e = src[j + 1];
          if (e === 'u') { s += String.fromCharCode(parseInt(src.slice(j + 2, j + 6), 16)); j += 6; continue; }
          if (e in ESC) { s += String.fromCharCode(ESC[e]); j += 2; continue; }
          bad = true; j += 2; continue;
        }
        s += src[j]; j++;
      }
      if (src[j] !== '"') { if (!tolerant) err('falta cerrar el texto con comillas dobles "', sl, sc, j - i); toks.push({ t: 'str', v: src.slice(i, j), val: s, line: sl, col: sc, pos: sp, end: j }); adv(j - i); continue; }
      if (bad && !tolerant) err('secuencia de escape no válida (usa \\n, \\t, \\", \\\\ …)', sl, sc, j + 1 - i);
      toks.push({ t: 'str', v: src.slice(i, j + 1), val: s, line: sl, col: sc, pos: sp, end: j + 1 });
      adv(j + 1 - i); continue;
    }
    if (c === "'") {
      let j = i + 1, code = null;
      if (src[j] === '\\') {
        const e = src[j + 1];
        if (e === 'u') { code = parseInt(src.slice(j + 2, j + 6), 16); j += 6; }
        else if (e in ESC) { code = ESC[e]; j += 2; }
        else j += 2;
      } else if (src[j] !== "'" && src[j] !== '\n' && j < n) { code = src.charCodeAt(j); j++; }
      if (src[j] !== "'") {
        let k = j; while (k < n && src[k] !== "'" && src[k] !== '\n') k++;
        if (!tolerant) {
          if (src[k] === "'" && k > i + 1) err("un char lleva un solo carácter entre comillas simples; para texto usa String y comillas dobles", sl, sc, k + 1 - i);
          err("falta cerrar el carácter con comilla simple '", sl, sc, Math.max(1, k - i));
        }
        toks.push({ t: 'chr', v: src.slice(i, k + 1), val: code || 0, line: sl, col: sc, pos: sp, end: Math.min(n, k + 1) }); adv(Math.min(n, k + 1) - i); continue;
      }
      if (code === null && !tolerant) err("carácter vacío ''", sl, sc, 2);
      toks.push({ t: 'chr', v: src.slice(i, j + 1), val: code || 0, line: sl, col: sc, pos: sp, end: j + 1 });
      adv(j + 1 - i); continue;
    }
    let op = null;
    for (const o of OPS) if (src.startsWith(o, i)) { op = o; break; }
    if (!op) {
      if (!tolerant) err('carácter no válido: ' + c, sl, sc, 1);
      toks.push({ t: 'bad', v: c, line: sl, col: sc, pos: sp, end: i + 1 }); adv(1); continue;
    }
    toks.push({ t: 'op', v: op, line: sl, col: sc, pos: sp, end: i + op.length });
    adv(op.length);
  }
  toks.push({ t: 'eof', v: '<fin>', line, col, pos: n, end: n });
  return toks;
}

/* ================= Sintaxis ================= */
const BINPREC = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, 'instanceof': 7, '<<': 8, '>>': 8, '>>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>>=']);
const MODS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'synchronized', 'native', 'transient', 'volatile', 'strictfp']);
const TYPE_ALIAS = { 'java.lang.String': 'String', 'java.util.Scanner': 'Scanner' };

class Parser {
  constructor(toks) { this.t = toks; this.i = 0; }
  get cur() { return this.t[this.i]; }
  peek(k = 1) { return this.t[Math.min(this.i + k, this.t.length - 1)]; }
  next() { const t = this.t[this.i]; if (this.i < this.t.length - 1) this.i++; return t; }
  prev() { return this.t[Math.max(0, this.i - 1)]; }
  is(v, tok = this.cur) { return (tok.t === 'op' || tok.t === 'kw') && tok.v === v; }
  eat(v) { if (this.is(v)) { this.next(); return true; } return false; }
  fail(msg, tok = this.cur) {
    if (tok.t === 'eof') throw new CompileError('el código se ha terminado antes de tiempo: ¿falta cerrar una llave }?', tok.line, tok.col, 1);
    throw new CompileError(msg, tok.line, tok.col, Math.max(1, (tok.end - tok.pos) || 1));
  }
  failAfterPrev(msg) { // como javac: el error se marca al final del token anterior
    const p = this.prev();
    if (this.cur.t === 'eof' && msg.indexOf(';') < 0) this.fail(msg);
    const endCol = p.col + (p.end - p.pos);
    throw new CompileError(msg, p.line, endCol, 1);
  }
  expect(v) {
    if (this.is(v)) return this.next();
    if (v === ';' || v === ')' || v === ']') this.failAfterPrev(`se esperaba '${v}'`);
    if (this.cur.t === 'eof') this.fail('');
    this.fail(`se esperaba '${v}' y se encontró '${this.cur.v}'`);
  }
  ident(what = 'un nombre') {
    const t = this.cur;
    if (t.t === 'id') return this.next();
    if (t.t === 'kw') this.fail(`'${t.v}' es una palabra reservada y no se puede usar como nombre`);
    this.fail(`se esperaba ${what} y se encontró '${t.v}'`);
  }
  node(k, tok, props) { return Object.assign({ k, line: tok.line, col: tok.col, len: Math.max(1, tok.end - tok.pos) }, props); }

  unit() {
    const u = { classes: [], imports: [] };
    if (this.eat('package')) { this.qname(); this.expect(';'); }
    while (this.is('import')) {
      const t = this.next(); let s = this.ident().v;
      while (this.eat('.')) { if (this.eat('*')) { s += '.*'; break; } s += '.' + this.ident().v; }
      this.expect(';'); u.imports.push({ name: s, line: t.line });
    }
    while (this.cur.t !== 'eof') {
      const mods = this.mods();
      if (this.is('interface') || this.is('enum') || this.is('record')) this.fail(`'${this.cur.v}' no está incluido en esta guía (llega con los objetos)`);
      if (!this.is('class')) this.fail(this.cur.t === 'id' || PRIM.has(this.cur.v) ? 'los métodos y variables tienen que ir dentro de una clase: public class Main { … }' : `se esperaba 'class' y se encontró '${this.cur.v}'`);
      const ct = this.next(); const name = this.ident('el nombre de la clase');
      if (this.is('extends') || this.is('implements')) this.fail('la herencia (extends/implements) no está incluida en esta guía');
      this.expect('{');
      const cls = { name: name.v, line: name.line, col: name.col, mods, fields: [], methods: [], kwLine: ct.line };
      while (!this.is('}')) {
        if (this.cur.t === 'eof') this.fail('');
        this.member(cls);
      }
      cls.endLine = this.cur.line; this.next();
      u.classes.push(cls);
    }
    return u;
  }
  qname() { let s = this.ident().v; while (this.is('.') && this.peek().t === 'id') { this.next(); s += '.' + this.next().v; } return s; }
  mods() { const m = new Set(); while (this.cur.t === 'kw' && MODS.has(this.cur.v)) m.add(this.next().v); while (this.is('@')) { this.next(); this.ident(); } return m; }
  member(cls) {
    const start = this.cur;
    const mods = this.mods();
    if (this.is('{')) this.fail('los bloques de inicialización no están incluidos en esta guía');
    if (this.is('class')) this.fail('las clases anidadas no están incluidas en esta guía');
    if (this.cur.t === 'id' && this.cur.v === cls.name && this.is('(', this.peek())) this.fail('los constructores son de la parte de objetos, que no está en esta guía');
    let type;
    if (this.is('void')) { this.next(); type = 'void'; } else type = this.type();
    const name = this.ident();
    if (this.is('(')) {
      this.next();
      const params = [];
      if (!this.is(')')) {
        do {
          this.mods();
          const pt = this.type(); let dims = '';
          if (this.eat('...')) dims = '[]';
          const pn = this.ident('el nombre del parámetro');
          let d2 = ''; while (this.is('[') && this.is(']', this.peek())) { this.next(); this.next(); d2 += '[]'; }
          params.push({ type: pt + dims + d2, name: pn.v, line: pn.line, col: pn.col });
        } while (this.eat(','));
      }
      this.expect(')');
      while (this.is('[')) { this.next(); this.expect(']'); type += '[]'; }
      const throws = [];
      if (this.eat('throws')) { do throws.push(this.qname().split('.').pop()); while (this.eat(',')); }
      if (this.is(';')) this.fail('falta el cuerpo del método { … }');
      if (!this.is('{')) this.fail(`se esperaba '{' para abrir el cuerpo del método`);
      const body = this.block();
      cls.methods.push({ name: name.v, type, params, throws, body, mods, line: name.line, col: name.col, endLine: this.prev().line, endCol: this.prev().col, cls: cls.name });
      return;
    }
    // atributos
    let first = true;
    do {
      const nm = first ? name : this.ident(); first = false;
      let t = type; while (this.is('[')) { this.next(); this.expect(']'); t += '[]'; }
      let init = null;
      if (this.eat('=')) init = this.is('{') ? this.arrayInit() : this.expr();
      cls.fields.push({ name: nm.v, type: t, init, mods, line: nm.line, col: nm.col });
    } while (this.eat(','));
    this.expect(';');
  }
  type() {
    const t = this.cur; let base;
    if (t.t === 'kw' && PRIM.has(t.v)) { this.next(); base = t.v; }
    else if (t.t === 'id') { base = this.qname(); base = TYPE_ALIAS[base] || base.split('.').pop(); }
    else this.fail(`se esperaba un tipo (int, double, String…) y se encontró '${t.v}'`);
    if (this.is('<')) this.fail('los genéricos <…> (listas, colecciones) no están incluidos en esta guía');
    while (this.is('[') && this.is(']', this.peek())) { this.next(); this.next(); base += '[]'; }
    return base;
  }
  // ¿empieza aquí una declaración "Tipo nombre"?
  isDecl() {
    const c = this.cur;
    if (this.is('final')) return true;
    if (c.t === 'kw' && PRIM.has(c.v)) return !this.is('.', this.peek());
    if (c.t !== 'id') return false;
    let j = this.i + 1;
    while (this.t[j].t === 'op' && this.t[j].v === '.' && this.t[j + 1].t === 'id') j += 2;
    if (this.t[j].t === 'op' && this.t[j].v === '<') return true;
    while (this.t[j].t === 'op' && this.t[j].v === '[' && this.t[j + 1].t === 'op' && this.t[j + 1].v === ']') j += 2;
    return this.t[j].t === 'id';
  }
  block() {
    const o = this.expect('{');
    const body = [];
    while (!this.is('}')) {
      if (this.cur.t === 'eof') this.fail('');
      body.push(this.stmt());
    }
    const close = this.next();
    return this.node('block', o, { body, endLine: close.line });
  }
  localDecl(noSemi) {
    const t0 = this.cur; let fin = false;
    while (this.is('final')) { this.next(); fin = true; }
    let type = this.type();
    const decls = [];
    do {
      const nm = this.ident('el nombre de la variable');
      let t = type; while (this.is('[')) { this.next(); this.expect(']'); t += '[]'; }
      let init = null;
      if (this.eat('=')) init = this.is('{') ? this.arrayInit() : this.expr();
      decls.push({ name: nm.v, type: t, init, line: nm.line, col: nm.col, len: nm.end - nm.pos });
    } while (this.eat(','));
    if (!noSemi) this.expectSemi();
    return this.node('decl', t0, { decls, final: fin });
  }
  expectSemi() {
    if (this.is(';')) { this.next(); return; }
    if (this.cur.t === 'eof') this.failAfterPrev("se esperaba ';'");
    this.failAfterPrev("se esperaba ';' al final de la instrucción");
  }
  arrayInit() {
    const o = this.expect('{'); const items = [];
    while (!this.is('}')) {
      items.push(this.is('{') ? this.arrayInit() : this.expr());
      if (!this.eat(',')) break;
    }
    if (!this.is('}')) this.fail(`se esperaba ',' o '}' en la lista de valores`);
    this.next();
    return this.node('arrinit', o, { items });
  }
  stmt() {
    const t = this.cur;
    if (this.is('{')) return this.block();
    if (this.is(';')) { this.next(); return this.node('empty', t, {}); }
    if (t.t === 'kw') switch (t.v) {
      case 'if': {
        this.next(); this.expect('(');
        const cond = this.expr(); this.expect(')');
        if (this.is(';')) { const e = this.cur; this.next(); const then = this.node('empty', e, { warnIf: true }); let els = null; if (this.eat('else')) els = this.stmt(); return this.node('if', t, { cond, then, els }); }
        const then = this.stmt();
        let els = null; if (this.eat('else')) els = this.stmt();
        return this.node('if', t, { cond, then, els });
      }
      case 'else': this.fail("'else' sin 'if': revisa las llaves del if anterior");
      case 'while': {
        this.next(); this.expect('('); const cond = this.expr(); this.expect(')');
        const semi = this.is(';');
        const body = this.stmt();
        return this.node('while', t, { cond, body, warnSemi: semi });
      }
      case 'do': {
        this.next(); const body = this.stmt();
        if (!this.is('while')) this.fail("se esperaba 'while' después del bloque do { … }");
        this.next(); this.expect('('); const cond = this.expr(); this.expect(')'); this.expectSemi();
        return this.node('dowhile', t, { body, cond });
      }
      case 'for': {
        this.next(); this.expect('(');
        if (this.isDecl()) {
          const save = this.i;
          this.mods(); const ty = this.type();
          if (this.cur.t === 'id' && this.is(':', this.peek())) {
            const nm = this.next(); this.next();
            const arr = this.expr(); this.expect(')');
            const body = this.stmt();
            return this.node('foreach', t, { vtype: ty, name: nm.v, nline: nm.line, ncol: nm.col, arr, body });
          }
          this.i = save;
        }
        let init = [];
        if (!this.is(';')) {
          if (this.isDecl()) init = [this.localDecl(true)];
          else { do init.push(this.exprStmt(this.expr())); while (this.eat(',')); }
        }
        this.expect(';');
        const cond = this.is(';') ? null : this.expr();
        this.expect(';');
        const upd = [];
        if (!this.is(')')) { do upd.push(this.exprStmt(this.expr())); while (this.eat(',')); }
        this.expect(')');
        const semi = this.is(';');
        const body = this.stmt();
        return this.node('for', t, { init, cond, upd, body, warnSemi: semi });
      }
      case 'switch': return this.switchNode(false);
      case 'case': case 'default': this.fail(`'${t.v}' solo puede ir dentro de un switch`);
      case 'break': case 'continue': {
        this.next(); let label = null;
        if (this.cur.t === 'id') label = this.next().v;
        this.expectSemi(); return this.node(t.v, t, { label });
      }
      case 'return': {
        this.next(); let value = null;
        if (!this.is(';')) value = this.expr();
        this.expectSemi(); return this.node('return', t, { value });
      }
      case 'throw': { this.next(); const value = this.expr(); this.expectSemi(); return this.node('throw', t, { value }); }
      case 'try': {
        this.next();
        const res = [];
        if (this.eat('(')) { while (!this.is(')')) { res.push(this.localDecl(true)); if (!this.eat(';')) break; } this.expect(')'); }
        const body = this.block(); const catches = []; let fin = null;
        while (this.is('catch')) {
          const ct = this.next(); this.expect('('); this.mods();
          const types = [this.qname().split('.').pop()];
          while (this.eat('|')) types.push(this.qname().split('.').pop());
          const nm = this.ident(); this.expect(')');
          catches.push({ types, name: nm.v, body: this.block(), line: ct.line, col: ct.col });
        }
        if (this.eat('finally')) fin = this.block();
        if (!catches.length && !fin && !res.length) this.fail("un 'try' necesita al menos un 'catch' o un 'finally'");
        return this.node('try', t, { res, body, catches, fin });
      }
      case 'class': this.fail('las clases dentro de métodos no están incluidas en esta guía');
      case 'public': case 'private': case 'protected': case 'static':
        this.fail(`'${t.v}' no se puede usar dentro de un método: ¿te falta cerrar la llave } del método anterior?`);
    }
    if (t.t === 'id' && this.is(':', this.peek())) { // etiqueta
      this.next(); this.next(); const body = this.stmt();
      return this.node('label', t, { label: t.v, body });
    }
    if (t.t === 'id' && t.v === 'yield' && !this.is('=', this.peek()) && !this.is('(', this.peek()) && !this.is('.', this.peek())) {
      this.next(); const value = this.expr(); this.expectSemi(); return this.node('yield', t, { value });
    }
    if (t.t === 'id' && t.v === 'var' && this.peek().t === 'id') return this.localDecl();
    if (this.isDecl()) return this.localDecl();
    const e = this.expr();
    const s = this.exprStmt(e);
    this.expectSemi();
    return s;
  }
  exprStmt(e) {
    const ok = e.k === 'assign' || e.k === 'incdec' || e.k === 'call' || e.k === 'new';
    if (!ok) throw new CompileError('esto no es una instrucción completa: ¿falta asignarlo a una variable o mostrarlo con println?', e.line, e.col, e.len || 1);
    return { k: 'expr', e, line: e.line, col: e.col };
  }
  switchNode(isExpr) {
    const t = this.next(); this.expect('('); const sel = this.expr(); this.expect(')'); this.expect('{');
    const cases = []; let arrow = null;
    while (!this.is('}')) {
      const ct = this.cur; const labels = []; let isDef = false;
      if (this.eat('default')) isDef = true;
      else if (this.eat('case')) { do labels.push(this.ternary()); while (this.eat(',')); }
      else this.fail(this.cur.t === 'eof' ? '' : "dentro de un switch cada bloque empieza por 'case' o 'default'");
      let isArrow;
      if (this.eat('->')) isArrow = true; else if (this.is(':')) { this.next(); isArrow = false; } else this.fail("se esperaba ':' o '->' después del case");
      if (arrow === null) arrow = isArrow; else if (arrow !== isArrow) this.fail("no se pueden mezclar 'case …:' y 'case … ->' en el mismo switch", ct);
      const c = { labels, isDef, line: ct.line, col: ct.col, body: [] };
      if (isArrow) {
        if (this.is('{')) c.body = [this.block()];
        else if (this.is('throw')) c.body = [this.stmt()];
        else { const e = this.expr(); this.expectSemi(); c.arrowExpr = e; }
      } else {
        while (!this.is('case') && !this.is('default') && !this.is('}')) { if (this.cur.t === 'eof') this.fail(''); c.body.push(this.stmt()); }
      }
      cases.push(c);
    }
    this.next();
    return this.node(isExpr ? 'switchx' : 'switch', t, { sel, cases, arrow: !!arrow });
  }
  expr() { return this.assign(); }
  assign() {
    const lhs = this.ternary();
    const t = this.cur;
    if (t.t === 'op' && ASSIGN.has(t.v)) {
      if (lhs.k !== 'name' && lhs.k !== 'index' && lhs.k !== 'field') this.fail(`a la izquierda de '${t.v}' tiene que haber una variable`, t);
      this.next();
      const value = this.is('{') ? this.fail('las llaves { … } solo valen al declarar el array: usa new int[]{ … }') : this.assign();
      return Object.assign(this.node('assign', t, { op: t.v, target: lhs, value }), { line: lhs.line, col: lhs.col, opLine: t.line, opCol: t.col });
    }
    return lhs;
  }
  ternary() {
    const c = this.binary(1);
    if (this.is('?')) {
      const q = this.next(); const a = this.ternaryArm(); this.expect(':'); const b = this.ternaryArm();
      return this.node('cond', q, { c, a, b, line: c.line, col: c.col });
    }
    return c;
  }
  ternaryArm() { const e = this.ternary(); if (this.cur.t === 'op' && ASSIGN.has(this.cur.v)) this.fail('pon la asignación entre paréntesis'); return e; }
  binary(minPrec) {
    let left = this.unary();
    for (;;) {
      const t = this.cur;
      const op = (t.t === 'op' || (t.t === 'kw' && t.v === 'instanceof')) ? t.v : null;
      const p = op ? BINPREC[op] : 0;
      if (!p || p < minPrec) return left;
      this.next();
      if (op === 'instanceof') this.fail("'instanceof' es de la parte de objetos y no está en esta guía", t);
      const right = this.binary(p + 1);
      left = Object.assign(this.node('bin', t, { op, l: left, r: right }), { line: left.line, col: left.col, opLine: t.line, opCol: t.col });
    }
  }
  isCast() {
    // '(' ya es el token actual
    const a = this.peek();
    if (a.t === 'kw' && PRIM.has(a.v)) {
      let j = this.i + 2; while (this.t[j].v === '[' && this.t[j + 1].v === ']') j += 2;
      return this.t[j].t === 'op' && this.t[j].v === ')';
    }
    if (a.t !== 'id') return false;
    let j = this.i + 2;
    while (this.t[j].v === '.' && this.t[j + 1].t === 'id') j += 2;
    let arr = false; while (this.t[j].v === '[' && this.t[j + 1].v === ']') { j += 2; arr = true; }
    if (!(this.t[j].t === 'op' && this.t[j].v === ')')) return false;
    const after = this.t[j + 1];
    const known = /^[A-Z]/.test(a.v);
    if (!known && !arr) return false;
    return after.t === 'id' || after.t === 'num' || after.t === 'str' || after.t === 'chr' || (after.t === 'op' && (after.v === '(' || after.v === '!' || after.v === '~')) || (after.t === 'kw' && ['new', 'true', 'false', 'null', 'this'].includes(after.v));
  }
  unary() {
    const t = this.cur;
    if (t.t === 'op') {
      if (t.v === '+' || t.v === '-' || t.v === '!' || t.v === '~') {
        this.next();
        const nx = this.cur;
        if (t.v === '-' && nx.t === 'num' && (nx.kind === 'int' || nx.kind === 'long')) {
          // -2147483648 es válido
          const operand = this.unary();
          if (operand.k === 'lit' && operand.raw === nx) { operand.neg = true; }
          return Object.assign(this.node('unary', t, { op: t.v, e: operand }), {});
        }
        return this.node('unary', t, { op: t.v, e: this.unary() });
      }
      if (t.v === '++' || t.v === '--') {
        this.next(); const e = this.unary();
        if (e.k !== 'name' && e.k !== 'index' && e.k !== 'field') this.fail(`'${t.v}' solo se puede usar con una variable`, t);
        return this.node('incdec', t, { op: t.v, prefix: true, e });
      }
      if (t.v === '(' && this.isCast()) {
        this.next(); const ty = this.type(); this.expect(')');
        const e = this.unary();
        return this.node('cast', t, { to: ty, e });
      }
    }
    return this.postfix(this.primary());
  }
  postfix(e) {
    for (;;) {
      const t = this.cur;
      if (this.is('.')) {
        this.next();
        if (this.is('length') || this.cur.t === 'id' || this.cur.t === 'kw') {
          const nm = this.cur;
          if (nm.t === 'kw' && nm.v !== 'class') this.fail(`se esperaba el nombre de un método o atributo después del punto`);
          this.next();
          if (nm.v === 'class') this.fail("'.class' no está incluido en esta guía", nm);
          if (this.is('(')) { const args = this.args(); e = Object.assign(this.node('call', nm, { obj: e, name: nm.v, args }), { endLine: this.prev().line }); }
          else e = this.node('field', nm, { obj: e, name: nm.v });
          continue;
        }
        this.fail('se esperaba un nombre después del punto');
      }
      if (this.is('[')) {
        this.next(); const idx = this.expr(); this.expect(']');
        e = Object.assign(this.node('index', t, { obj: e, idx }), { line: e.line, col: e.col });
        continue;
      }
      if (this.is('++') || this.is('--')) {
        if (e.k !== 'name' && e.k !== 'index' && e.k !== 'field') this.fail(`'${t.v}' solo se puede usar con una variable`, t);
        this.next(); e = Object.assign(this.node('incdec', t, { op: t.v, prefix: false, e }), { line: e.line, col: e.col });
        continue;
      }
      return e;
    }
  }
  args() {
    this.expect('('); const a = [];
    if (!this.is(')')) { do a.push(this.expr()); while (this.eat(',')); }
    if (!this.is(')')) this.failAfterPrev(this.cur.t === 'op' && this.cur.v === ';' ? "falta cerrar el paréntesis ')'" : "se esperaba ',' o ')' entre los argumentos");
    this.next();
    return a;
  }
  primary() {
    const t = this.cur;
    switch (t.t) {
      case 'num': this.next(); return this.node('lit', t, { lt: t.kind, val: t.val, raw: t });
      case 'str': this.next(); return this.node('lit', t, { lt: 'String', val: t.val });
      case 'chr': this.next(); return this.node('lit', t, { lt: 'char', val: t.val });
      case 'id': {
        this.next();
        if (this.is('(')) { const args = this.args(); return Object.assign(this.node('call', t, { obj: null, name: t.v, args }), { endLine: this.prev().line }); }
        return this.node('name', t, { name: t.v });
      }
      case 'kw':
        if (t.v === 'true' || t.v === 'false') { this.next(); return this.node('lit', t, { lt: 'boolean', val: t.v === 'true' }); }
        if (t.v === 'null') { this.next(); return this.node('lit', t, { lt: 'null', val: null }); }
        if (t.v === 'new') return this.creator();
        if (t.v === 'this' || t.v === 'super') this.fail(`'${t.v}' es de la parte de objetos y no está incluido en esta guía`);
        if (t.v === 'switch') return this.switchNode(true);
        if (PRIM.has(t.v)) this.fail(`'${t.v}' es un tipo: aquí se esperaba un valor o una variable`);
        this.fail(`'${t.v}' no puede ir aquí`);
      case 'op':
        if (t.v === '(') { this.next(); const e = this.expr(); this.expect(')'); return Object.assign(e, { paren: true }); }
        if (t.v === '{') this.fail('las llaves { … } con valores solo se pueden usar al declarar un array');
        this.fail(t.v === ')' ? 'falta un valor antes del paréntesis )' : `no se esperaba '${t.v}' aquí`);
      case 'eof': this.fail('');
      default: this.fail(`no se esperaba '${t.v}' aquí`);
    }
  }
  creator() {
    const t = this.next();
    const bt = this.cur; let base;
    if (bt.t === 'kw' && PRIM.has(bt.v)) { this.next(); base = bt.v; }
    else if (bt.t === 'id') { base = this.qname().split('.').pop(); }
    else this.fail('se esperaba un tipo después de new');
    if (this.is('<')) this.fail('los genéricos <…> no están incluidos en esta guía');
    if (this.is('[')) {
      const dims = []; let extra = 0;
      while (this.is('[')) {
        this.next();
        if (this.is(']')) { this.next(); extra++; }
        else { if (extra) this.fail('las dimensiones con tamaño van primero: new int[3][]'); dims.push(this.expr()); this.expect(']'); }
      }
      const type = base + '[]'.repeat(dims.length + extra);
      if (this.is('{')) {
        if (dims.length) this.fail('no pongas el tamaño si das los valores: new int[]{1, 2, 3}', t);
        return this.node('newarr', t, { type, dims: [], init: this.arrayInit() });
      }
      if (!dims.length) this.fail('falta el tamaño del array: new int[5]', t);
      return this.node('newarr', t, { type, dims, init: null });
    }
    if (this.is('(')) return this.node('new', t, { type: base, args: this.args(), tline: bt.line, tcol: bt.col });
    this.fail("se esperaba '(' o '[' después del tipo");
  }
}

/* ================= Tipos ================= */
const NUMRANK = { byte: 1, short: 2, char: 2, int: 3, long: 4, float: 5, double: 6 };
const BOX = { Integer: 'int', Double: 'double', Character: 'char', Boolean: 'boolean', Long: 'long', Float: 'float', Short: 'short', Byte: 'byte' };
const UNBOX = { int: 'Integer', double: 'Double', char: 'Character', boolean: 'Boolean', long: 'Long', float: 'Float', short: 'Short', byte: 'Byte' };
const isArr = t => typeof t === 'string' && t.endsWith('[]');
const elemOf = t => t.slice(0, -2);
const prim = t => PRIM.has(t);
const unb = t => BOX[t] || t;
const isNum = t => NUMRANK[unb(t)] !== undefined;
const isIntegral = t => ['byte', 'short', 'char', 'int', 'long'].includes(unb(t));
const isBool = t => unb(t) === 'boolean';
const isRef = t => !prim(t) && t !== 'void';
const EXC = { // jerarquía de excepciones: nombre -> [padre, paquete]
  Throwable: [null, 'java.lang'], Exception: ['Throwable', 'java.lang'], Error: ['Throwable', 'java.lang'],
  RuntimeException: ['Exception', 'java.lang'], IOException: ['Exception', 'java.io'], InterruptedException: ['Exception', 'java.lang'],
  ArithmeticException: ['RuntimeException', 'java.lang'], IndexOutOfBoundsException: ['RuntimeException', 'java.lang'],
  ArrayIndexOutOfBoundsException: ['IndexOutOfBoundsException', 'java.lang'], StringIndexOutOfBoundsException: ['IndexOutOfBoundsException', 'java.lang'],
  NullPointerException: ['RuntimeException', 'java.lang'], IllegalArgumentException: ['RuntimeException', 'java.lang'],
  NumberFormatException: ['IllegalArgumentException', 'java.lang'], NegativeArraySizeException: ['RuntimeException', 'java.lang'],
  IllegalStateException: ['RuntimeException', 'java.lang'], ClassCastException: ['RuntimeException', 'java.lang'],
  UnsupportedOperationException: ['RuntimeException', 'java.lang'], NoSuchElementException: ['RuntimeException', 'java.util'],
  InputMismatchException: ['NoSuchElementException', 'java.util'], IllegalFormatException: ['IllegalArgumentException', 'java.util'],
  MissingFormatArgumentException: ['IllegalFormatException', 'java.util'], IllegalFormatConversionException: ['IllegalFormatException', 'java.util'],
  UnknownFormatConversionException: ['IllegalFormatException', 'java.util'], StackOverflowError: ['Error', 'java.lang'],
  OutOfMemoryError: ['Error', 'java.lang'],
};
const isExc = t => t in EXC;
const excIs = (t, sup) => { for (let c = t; c; c = EXC[c] && EXC[c][0]) if (c === sup) return true; return false; };
const isChecked = t => isExc(t) && !excIs(t, 'RuntimeException') && !excIs(t, 'Error');
const KNOWN_REF = new Set(['String', 'Object', 'Scanner', 'BufferedReader', 'InputStreamReader', 'StringBuilder', 'Random', 'Math', 'System',
  'Integer', 'Double', 'Character', 'Boolean', 'Long', 'Float', 'Short', 'Byte', 'Arrays', 'PrintStream', 'InputStream', 'var']);
const NOT_INCLUDED = { ArrayList: 'las listas (ArrayList)', List: 'las listas', HashMap: 'los mapas', Map: 'los mapas', LinkedList: 'las listas', HashSet: 'los conjuntos', Set: 'los conjuntos' };

function lev(a, b) {
  const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9;
  const d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? (a[i - 1] === b[j - 1] ? 0 : 0.3) : 1));
  return d[m][n];
}
function suggest(name, cands) {
  let best = null, bd = 9;
  for (const c of cands) { const d = lev(name, c); if (d < bd) { bd = d; best = c; } }
  return bd <= Math.max(1, Math.min(2, Math.floor(name.length / 3))) ? best : null;
}

/* ================= Conversión de valores ================= */
function conv(v, from, to) {
  if (from === to || to === 'Object' || v === null) return v;
  const f = unb(from), t = unb(to);
  if (f === t) return v;
  if (t === 'boolean' || t === 'String') return v;
  switch (t) {
    case 'long':
      if (f === 'float' || f === 'double') return dToLong(v);
      return typeof v === 'bigint' ? v : BigInt(v);
    case 'int': return f === 'long' ? Number(BigInt.asIntN(32, v)) : (f === 'float' || f === 'double') ? dToInt(v) : v;
    case 'short': return wrap16(f === 'long' ? Number(BigInt.asIntN(16, v)) : (f === 'float' || f === 'double') ? dToInt(v) : v);
    case 'byte': return wrap8(f === 'long' ? Number(BigInt.asIntN(8, v)) : (f === 'float' || f === 'double') ? dToInt(v) : v);
    case 'char': return (f === 'long' ? Number(BigInt.asUintN(16, v)) : (f === 'float' || f === 'double') ? dToInt(v) : v) & 0xFFFF;
    case 'float': return Math.fround(typeof v === 'bigint' ? Number(v) : v);
    case 'double': return typeof v === 'bigint' ? Number(v) : v;
  }
  return v;
}
const wrap16 = x => (x << 16) >> 16, wrap8 = x => (x << 24) >> 24;
function dToInt(x) { if (Number.isNaN(x)) return 0; if (x >= 2147483647) return 2147483647; if (x <= -2147483648) return -2147483648; return Math.trunc(x) | 0; }
function dToLong(x) { if (Number.isNaN(x)) return 0n; if (x >= 9223372036854775807) return 9223372036854775807n; if (x <= -9223372036854775808) return -9223372036854775808n; return BigInt(Math.trunc(x)); }

/* ================= Formato de números como Java ================= */
function fmtDouble(x) {
  if (Number.isNaN(x)) return 'NaN';
  if (x === Infinity) return 'Infinity'; if (x === -Infinity) return '-Infinity';
  if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e7) { let s = String(x); if (s.indexOf('.') < 0) s += '.0'; return s; }
  let [m, e] = x.toExponential().split('e'); if (m.indexOf('.') < 0) m += '.0';
  return m + 'E' + (+e);
}
function shortestFloat(x) {
  if (!Number.isFinite(x) || x === 0) return x;
  for (let p = 1; p <= 9; p++) { const y = Number(x.toPrecision(p)); if (Math.fround(y) === x) return y; }
  return x;
}
const fmtFloat = x => fmtDouble(shortestFloat(x));
function jstr(v, t) { // conversión a texto como String.valueOf
  if (v === null || v === undefined) return 'null';
  switch (unb(t)) {
    case 'char': return String.fromCharCode(v);
    case 'double': return fmtDouble(v);
    case 'float': return fmtFloat(v);
    case 'boolean': return v ? 'true' : 'false';
    case 'long': return v.toString();
  }
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  if (typeof v === 'bigint') return v.toString();
  if (typeof v === 'boolean') return String(v);
  if (v.arr) return v.sig + '@' + v.hash;
  if (v.sb !== undefined) return v.sb;
  if (v.exc) return excToString(v);
  if (v.kind) return v.kind + '@' + (v.hash || '1b6d3586');
  return String(v);
}
function excToString(e) { const full = EXC[e.type] ? EXC[e.type][1] + '.' + e.type : e.type; return e.msg != null ? full + ': ' + e.msg : full; }
function digitsOf(x) { // x finito ≠ 0  ->  {neg, d:'12345', e} con valor = d[0].d[1..] × 10^e
  const s = Math.abs(x).toExponential(); const [m, e] = s.split('e');
  return { neg: x < 0, d: m.replace('.', ''), e: +e };
}
function roundDigits(d, keep) { // HALF_UP sobre la cadena de dígitos; devuelve {d, carry}
  if (keep >= d.length) return { d: d + '0'.repeat(keep - d.length), carry: 0 };
  if (keep < 0) return { d: '', carry: 0 };
  const up = d.charCodeAt(keep) - 48 >= 5;
  const a = d.slice(0, keep).split('').map(Number);
  let carry = 0;
  if (up) { let k = a.length - 1; while (k >= 0) { if (a[k] === 9) { a[k] = 0; k--; } else { a[k]++; break; } } if (k < 0) carry = 1; }
  return { d: (carry ? '1' : '') + a.join(''), carry };
}
function fixedHalfUp(x, prec) { // -> {neg, int:'123', frac:'45'}
  if (x === 0) return { neg: Object.is(x, -0), int: '0', frac: '0'.repeat(prec) };
  const { neg, d, e } = digitsOf(x);
  let point = e + 1;
  const r = roundDigits(d, point + prec);
  if (r.carry) point++;
  let ds = r.d;
  if (point <= 0) { ds = '0'.repeat(-point) + ds; point = 0; }
  const ip = point > 0 ? ds.slice(0, point).padEnd(point, '0') : '0';
  let fp = ds.slice(point).padEnd(prec, '0').slice(0, prec);
  const allZero = /^0*$/.test(ip + fp);
  return { neg: neg && !allZero, int: ip.replace(/^0+(?=\d)/, '') || '0', frac: fp };
}
function sciHalfUp(x, prec) {
  if (x === 0) return { neg: false, m: '0', frac: '0'.repeat(prec), e: 0 };
  const { neg, d, e } = digitsOf(x);
  const r = roundDigits(d, prec + 1);
  let ee = e, ds = r.d; if (r.carry) { ee++; ds = ds.slice(0, prec + 1); }
  return { neg, m: ds[0], frac: ds.slice(1, prec + 1).padEnd(prec, '0'), e: ee };
}
const DEC = ',', GRP = '.'; // formato de un ordenador configurado en español
function group(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, GRP); }
function jformat(fmt, args, ctx) { // String.format / printf
  let out = '', ai = 0;
  const re = /%(\d+\$)?([-#+ 0,(]*)(\d+)?(\.\d+)?([a-zA-Z%])/g;
  let last = 0, m;
  while ((m = re.exec(fmt))) {
    out += fmt.slice(last, m.index); last = re.lastIndex;
    const [spec, idx, flags, width, precS, conv] = m;
    if (conv === 'n') { out += '\n'; continue; }
    if (conv === '%') { out += pad('%', width, flags); continue; }
    const lower = conv.toLowerCase();
    if (!'dsfcxobe'.includes(lower) || (conv !== lower && !'SXEB'.includes(conv))) throw ctx.jex('UnknownFormatConversionException', `Conversion = '${conv}'`);
    let ia = idx ? parseInt(idx) - 1 : ai++;
    if (ia >= args.length) throw ctx.jex('MissingFormatArgumentException', `Format specifier '${spec}'`);
    const { v, t } = args[ia];
    const prec = precS ? parseInt(precS.slice(1)) : null;
    const ut = unb(t);
    const wrapName = ut in UNBOX ? 'java.lang.' + UNBOX[ut] : (t === 'String' ? 'java.lang.String' : 'java.lang.Object');
    let s;
    const bad = () => ctx.jex('IllegalFormatConversionException', `${lower} != ${wrapName}`);
    switch (lower) {
      case 'd': {
        if (v === null) { s = 'null'; break; }
        if (!isIntegral(t) || ut === 'char') throw bad();
        let n = BigInt(v); const neg = n < 0n; if (neg) n = -n;
        s = n.toString(); if (flags.includes(',')) s = group(s);
        s = sign(neg, flags) + s;
        if (flags.includes('0') && width) s = zpad(s, +width);
        break;
      }
      case 'f': case 'e': {
        if (v === null) { s = 'null'; break; }
        if (!(ut === 'double' || ut === 'float')) throw bad();
        const p = prec === null ? 6 : prec;
        if (!Number.isFinite(v)) { s = Number.isNaN(v) ? 'NaN' : (v > 0 ? (flags.includes('+') ? '+' : '') + 'Infinity' : '-Infinity'); break; }
        if (lower === 'f') {
          const r = fixedHalfUp(v, p);
          s = (flags.includes(',') ? group(r.int) : r.int) + (p ? DEC + r.frac : '');
          s = sign(r.neg, flags) + s;
        } else {
          const r = sciHalfUp(v, p);
          s = sign(r.neg, flags) + r.m + (p ? DEC + r.frac : '') + 'e' + (r.e < 0 ? '-' : '+') + String(Math.abs(r.e)).padStart(2, '0');
        }
        if (flags.includes('0') && width) s = zpad(s, +width);
        break;
      }
      case 's': s = v === null ? 'null' : jstr(v, t); if (prec !== null) s = s.slice(0, prec); break;
      case 'c': {
        if (v === null) { s = 'null'; break; }
        if (ut === 'char') s = String.fromCharCode(v); else if (['int', 'byte', 'short'].includes(ut)) s = String.fromCodePoint(v); else throw bad();
        break;
      }
      case 'b': s = v === null ? 'false' : (ut === 'boolean' ? String(v) : 'true'); break;
      case 'x': case 'o': {
        if (!isIntegral(t) || ut === 'char') throw bad();
        let n = BigInt(v); if (n < 0n) n = BigInt.asUintN(ut === 'long' ? 64 : ut === 'byte' ? 8 : ut === 'short' ? 16 : 32, n);
        s = n.toString(lower === 'x' ? 16 : 8);
        if (flags.includes('0') && width) s = s.padStart(+width, '0');
        break;
      }
    }
    if (conv !== lower) s = s.toUpperCase();
    out += pad(s, width, flags);
  }
  out += fmt.slice(last);
  return out;
}
function sign(neg, flags) { return neg ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : ''; }
function zpad(s, w) { const m = /^[-+ ]?/.exec(s)[0]; return m + s.slice(m.length).padStart(w - m.length, '0'); }
function pad(s, width, flags) { if (!width) return s; const w = +width; return flags.includes('-') ? s.padEnd(w) : s.padStart(w); }

/* ================= Biblioteca ================= */
// firma: [parámetros, retorno, impl(args, ctx, recv, argTypes), extra]
const S = (params, ret, impl, extra) => Object.assign({ params: params ? params.split(',').filter(Boolean) : [], ret, impl }, extra || {});
const strAt = (s, i, ctx) => { if (i < 0 || i >= s.length) throw ctx.jex('StringIndexOutOfBoundsException', `Index ${i} out of bounds for length ${s.length}`); return s.charCodeAt(i); };
const rangeChk = (s, a, b, ctx) => { if (a < 0 || b > s.length || a > b) throw ctx.jex('StringIndexOutOfBoundsException', `Range [${a}, ${b}) out of bounds for length ${s.length}`); };
const jre = (src) => { // expresión regular de Java -> JS (casos sencillos)
  try { return new RegExp(src.replace(/\\p\{(Upper|Lower|Alpha|Digit|Punct)\}/g, (m, c) => ({ Upper: '[A-Z]', Lower: '[a-z]', Alpha: '[A-Za-z]', Digit: '\\d', Punct: '[!-\\/:-@\\[-`{-~]' })[c]), 'g'); }
  catch (e) { return null; }
};
function jsplit(s, regex, limit, ctx) {
  const re = regex.length === 1 && !'.$|()[{^?*+\\'.includes(regex) ? null : jre(regex);
  let parts;
  if (!re) parts = s.split(regex);
  else {
    parts = []; let last = 0, m; re.lastIndex = 0;
    while ((m = re.exec(s))) {
      if (m[0].length === 0) { if (m.index >= s.length) break; if (m.index === 0) { re.lastIndex++; continue; } }
      if (limit > 0 && parts.length === limit - 1) break;
      parts.push(s.slice(last, m.index)); last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    parts.push(s.slice(last));
  }
  if (!re && limit > 0 && parts.length > limit) parts = parts.slice(0, limit - 1).concat(parts.slice(limit - 1).join(regex));
  if (!limit) while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
  if (!limit && s === '') return [''];
  return parts;
}
const STRING_M = {
  length: [S('', 'int', (a, c, s) => s.length)],
  charAt: [S('int', 'char', (a, c, s) => strAt(s, a[0], c))],
  isEmpty: [S('', 'boolean', (a, c, s) => s.length === 0)],
  isBlank: [S('', 'boolean', (a, c, s) => s.trim().length === 0)],
  substring: [S('int', 'String', (a, c, s) => { rangeChk(s, a[0], s.length, c); return s.slice(a[0]); }), S('int,int', 'String', (a, c, s) => { rangeChk(s, a[0], a[1], c); return s.slice(a[0], a[1]); })],
  indexOf: [S('int', 'int', (a, c, s) => s.indexOf(String.fromCharCode(a[0]))), S('String', 'int', (a, c, s) => s.indexOf(nn(a[0], c))),
    S('int,int', 'int', (a, c, s) => s.indexOf(String.fromCharCode(a[0]), Math.max(0, a[1]))), S('String,int', 'int', (a, c, s) => s.indexOf(nn(a[0], c), Math.max(0, a[1])))],
  lastIndexOf: [S('int', 'int', (a, c, s) => s.lastIndexOf(String.fromCharCode(a[0]))), S('String', 'int', (a, c, s) => s.lastIndexOf(nn(a[0], c))),
    S('int,int', 'int', (a, c, s) => a[1] < 0 ? -1 : s.lastIndexOf(String.fromCharCode(a[0]), a[1])), S('String,int', 'int', (a, c, s) => a[1] < 0 ? -1 : s.lastIndexOf(nn(a[0], c), a[1]))],
  equals: [S('Object', 'boolean', (a, c, s, t) => typeof a[0] === 'string' && a[0] === s)],
  equalsIgnoreCase: [S('String', 'boolean', (a, c, s) => a[0] !== null && a[0].toLowerCase() === s.toLowerCase())],
  compareTo: [S('String', 'int', (a, c, s) => cmpStr(s, nn(a[0], c)))],
  compareToIgnoreCase: [S('String', 'int', (a, c, s) => cmpStr(s.toUpperCase().toLowerCase(), nn(a[0], c).toUpperCase().toLowerCase()))],
  toUpperCase: [S('', 'String', (a, c, s) => s.toUpperCase())],
  toLowerCase: [S('', 'String', (a, c, s) => s.toLowerCase())],
  trim: [S('', 'String', (a, c, s) => s.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, ''))],
  strip: [S('', 'String', (a, c, s) => s.trim())],
  contains: [S('String', 'boolean', (a, c, s) => s.includes(nn(a[0], c)))],
  startsWith: [S('String', 'boolean', (a, c, s) => s.startsWith(nn(a[0], c)))],
  endsWith: [S('String', 'boolean', (a, c, s) => s.endsWith(nn(a[0], c)))],
  concat: [S('String', 'String', (a, c, s) => s + nn(a[0], c))],
  repeat: [S('int', 'String', (a, c, s) => { if (a[0] < 0) throw c.jex('IllegalArgumentException', 'count is negative: ' + a[0]); return s.repeat(a[0]); })],
  replace: [S('char,char', 'String', (a, c, s) => s.split(String.fromCharCode(a[0])).join(String.fromCharCode(a[1]))),
    S('String,String', 'String', (a, c, s) => s.split(nn(a[0], c)).join(nn(a[1], c)))],
  replaceAll: [S('String,String', 'String', (a, c, s) => { const re = jre(a[0]); return re ? s.replace(re, a[1].replace(/\$(\d)/g, '$$$1')) : s; })],
  replaceFirst: [S('String,String', 'String', (a, c, s) => { const re = jre(a[0]); return re ? s.replace(new RegExp(re.source), a[1]) : s; })],
  matches: [S('String', 'boolean', (a, c, s) => { const re = jre('^(?:' + a[0] + ')$'); return re ? new RegExp(re.source).test(s) : false; })],
  split: [S('String', 'String[]', (a, c, s) => c.arr('String', jsplit(s, a[0], 0, c))), S('String,int', 'String[]', (a, c, s) => c.arr('String', jsplit(s, a[0], a[1], c)))],
  toCharArray: [S('', 'char[]', (a, c, s) => c.arr('char', Array.from(s, ch => ch.charCodeAt(0))))],
  chars: [], hashCode: [S('', 'int', (a, c, s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; return h; })],
  toString: [S('', 'String', (a, c, s) => s)],
};
delete STRING_M.chars;
function cmpStr(a, b) { const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) { const d = a.charCodeAt(i) - b.charCodeAt(i); if (d) return d; } return a.length - b.length; }
function nn(v, ctx) { if (v === null) throw ctx.jex('NullPointerException', null); return v; }
const sbAt = (sb, i, c) => { if (i < 0 || i >= sb.sb.length) throw c.jex('StringIndexOutOfBoundsException', `index ${i},length ${sb.sb.length}`); };
const SB_M = {
  append: [S('*', 'StringBuilder', (a, c, sb, t) => { sb.sb += t[0] === 'char[]' ? a[0].data.map(x => String.fromCharCode(x)).join('') : jstr(a[0], t[0]); return sb; })],
  insert: [S('int,*', 'StringBuilder', (a, c, sb, t) => { if (a[0] < 0 || a[0] > sb.sb.length) throw c.jex('StringIndexOutOfBoundsException', `offset ${a[0]}, length ${sb.sb.length}`); sb.sb = sb.sb.slice(0, a[0]) + jstr(a[1], t[1]) + sb.sb.slice(a[0]); return sb; })],
  reverse: [S('', 'StringBuilder', (a, c, sb) => { sb.sb = Array.from(sb.sb).reverse().join(''); return sb; })],
  toString: [S('', 'String', (a, c, sb) => sb.sb)],
  length: [S('', 'int', (a, c, sb) => sb.sb.length)],
  charAt: [S('int', 'char', (a, c, sb) => { sbAt(sb, a[0], c); return sb.sb.charCodeAt(a[0]); })],
  setCharAt: [S('int,char', 'void', (a, c, sb) => { sbAt(sb, a[0], c); sb.sb = sb.sb.slice(0, a[0]) + String.fromCharCode(a[1]) + sb.sb.slice(a[0] + 1); })],
  deleteCharAt: [S('int', 'StringBuilder', (a, c, sb) => { sbAt(sb, a[0], c); sb.sb = sb.sb.slice(0, a[0]) + sb.sb.slice(a[0] + 1); return sb; })],
  delete: [S('int,int', 'StringBuilder', (a, c, sb) => { sb.sb = sb.sb.slice(0, a[0]) + sb.sb.slice(Math.min(a[1], sb.sb.length)); return sb; })],
  replace: [S('int,int,String', 'StringBuilder', (a, c, sb) => { sb.sb = sb.sb.slice(0, a[0]) + a[2] + sb.sb.slice(Math.min(a[1], sb.sb.length)); return sb; })],
  indexOf: [S('String', 'int', (a, c, sb) => sb.sb.indexOf(a[0]))],
  isEmpty: [S('', 'boolean', (a, c, sb) => sb.sb.length === 0)],
  setLength: [S('int', 'void', (a, c, sb) => { sb.sb = sb.sb.slice(0, a[0]).padEnd(a[0], '\0'); })],
};
const WS = /[ \t\n\r\f\v\u001c-\u001f]/;
function scanTok(c, consume) { // devuelve el siguiente token del Scanner (puede pedir líneas)
  const io = c.io;
  for (;;) {
    while (io.pos < io.buf.length && WS.test(io.buf[io.pos])) io.pos++;
    if (io.pos < io.buf.length) break;
    if (!c.fetch()) return null;
  }
  let j = io.pos; while (j < io.buf.length && !WS.test(io.buf[j])) j++;
  const tok = io.buf.slice(io.pos, j);
  if (consume) io.pos = j;
  return tok;
}
const INT_ES = /^[+-]?(\d+|\d{1,3}(\.\d{3})+)$/, DBL_ES = /^[+-]?(\d+|\d{1,3}(\.\d{3})+)?(,\d+)?$/;
function scanInt(c, bits) {
  const tok = scanTok(c, false);
  if (tok === null) throw c.jex('NoSuchElementException', null);
  if (!INT_ES.test(tok)) throw c.jex('InputMismatchException', null);
  const n = BigInt(tok.replace(/\./g, '').replace('+', ''));
  const lim = 1n << BigInt(bits - 1);
  if (n >= lim || n < -lim) throw c.jex('InputMismatchException', `For input string: "${tok}"`);
  scanTok(c, true);
  return bits === 64 ? n : Number(n);
}
function scanDbl(c) {
  const tok = scanTok(c, false);
  if (tok === null) throw c.jex('NoSuchElementException', null);
  if (!DBL_ES.test(tok) || !/\d/.test(tok)) throw c.jex('InputMismatchException', null);
  scanTok(c, true);
  return Number(tok.replace(/\./g, '').replace(',', '.'));
}
const SC_M = {
  nextInt: [S('', 'int', (a, c) => scanInt(c, 32))],
  nextLong: [S('', 'long', (a, c) => scanInt(c, 64))],
  nextShort: [S('', 'short', (a, c) => scanInt(c, 16))],
  nextByte: [S('', 'byte', (a, c) => scanInt(c, 8))],
  nextDouble: [S('', 'double', (a, c) => scanDbl(c))],
  nextFloat: [S('', 'float', (a, c) => Math.fround(scanDbl(c)))],
  nextBoolean: [S('', 'boolean', (a, c) => { const t = scanTok(c, false); if (t === null) throw c.jex('NoSuchElementException', null); if (!/^(true|false)$/i.test(t)) throw c.jex('InputMismatchException', null); scanTok(c, true); return t.toLowerCase() === 'true'; })],
  next: [S('', 'String', (a, c) => { const t = scanTok(c, true); if (t === null) throw c.jex('NoSuchElementException', null); return t; })],
  nextLine: [S('', 'String', (a, c) => { const io = c.io; if (io.pos >= io.buf.length && !c.fetch()) throw c.jex('NoSuchElementException', 'No line found'); const k = io.buf.indexOf('\n', io.pos); const s = io.buf.slice(io.pos, k < 0 ? io.buf.length : k); io.pos = k < 0 ? io.buf.length : k + 1; return s.replace(/\r$/, ''); })],
  hasNext: [S('', 'boolean', (a, c) => scanTok(c, false) !== null)],
  hasNextInt: [S('', 'boolean', (a, c) => { const t = scanTok(c, false); if (t === null || !INT_ES.test(t)) return false; const n = BigInt(t.replace(/\./g, '')); return n < 2147483648n && n >= -2147483648n; })],
  hasNextDouble: [S('', 'boolean', (a, c) => { const t = scanTok(c, false); return t !== null && DBL_ES.test(t) && /\d/.test(t); })],
  hasNextLine: [S('', 'boolean', (a, c) => c.io.pos < c.io.buf.length || c.fetch())],
  close: [S('', 'void', () => { })],
};
const BR_M = {
  readLine: [S('', 'String', (a, c) => { const io = c.io; if (io.pos >= io.buf.length && !c.fetch()) return null; const k = io.buf.indexOf('\n', io.pos); const s = io.buf.slice(io.pos, k < 0 ? io.buf.length : k); io.pos = k < 0 ? io.buf.length : k + 1; return s.replace(/\r$/, ''); }, { throws: 'IOException' })],
  read: [S('', 'int', (a, c) => readChar(c), { throws: 'IOException' })],
  close: [S('', 'void', () => { }, { throws: 'IOException' })],
  ready: [S('', 'boolean', (a, c) => c.io.pos < c.io.buf.length, { throws: 'IOException' })],
};
function readChar(c) { const io = c.io; if (io.pos >= io.buf.length && !c.fetch()) return -1; return io.buf.charCodeAt(io.pos++); }
const RND_M = {
  nextInt: [S('', 'int', (a, c) => (c.rand() * 4294967296 | 0)), S('int', 'int', (a, c) => { if (a[0] <= 0) throw c.jex('IllegalArgumentException', 'bound must be positive'); return Math.floor(c.rand() * a[0]); }),
    S('int,int', 'int', (a, c) => { if (a[0] >= a[1]) throw c.jex('IllegalArgumentException', 'bound must be greater than origin'); return a[0] + Math.floor(c.rand() * (a[1] - a[0])); })],
  nextDouble: [S('', 'double', (a, c) => c.rand())],
  nextBoolean: [S('', 'boolean', (a, c) => c.rand() < 0.5)],
};
const EXC_M = {
  getMessage: [S('', 'String', (a, c, e) => e.msg)],
  toString: [S('', 'String', (a, c, e) => excToString(e))],
  printStackTrace: [S('', 'void', (a, c, e) => { c.err(excToString(e) + '\n' + (e.trace || '')); })],
};
const WRAP_M = t => ({
  intValue: [S('', 'int', (a, c, v) => conv(v, t, 'int'))], doubleValue: [S('', 'double', (a, c, v) => conv(v, t, 'double'))],
  longValue: [S('', 'long', (a, c, v) => conv(v, t, 'long'))], byteValue: [S('', 'byte', (a, c, v) => conv(v, t, 'byte'))],
  charValue: [S('', 'char', (a, c, v) => v)], booleanValue: [S('', 'boolean', (a, c, v) => v)],
  equals: [S('Object', 'boolean', (a, c, v) => a[0] === v)], toString: [S('', 'String', (a, c, v) => jstr(v, t))],
  compareTo: [S(BOX[t] ? t : 'Object', 'int', (a, c, v) => (v < a[0] ? -1 : v > a[0] ? 1 : 0))],
});
const OBJ_M = { equals: [S('Object', 'boolean', (a, c, v) => a[0] === v)], toString: [S('', 'String', (a, c, v, t, rt) => jstr(v, rt))], hashCode: [S('', 'int', () => 0)] };
const ARR_M = { clone: [S('', '@self', (a, c, v) => c.arr(v.el, v.data.slice()))] };

const parseIntJ = (s, c, radix = 10) => {
  if (s === null) throw c.jex('NumberFormatException', 'Cannot parse null string: null');
  const ok = radix === 10 ? /^[+-]?\d+$/.test(s) : new RegExp('^[+-]?[0-9a-z]+$', 'i').test(s);
  const n = ok ? parseInt(s, radix) : NaN;
  if (!ok || Number.isNaN(n) || n > 2147483647 || n < -2147483648) throw c.jex('NumberFormatException', `For input string: "${s}"` + (radix !== 10 ? ` under radix ${radix}` : ''));
  return n;
};
const parseDblJ = (s, c) => {
  if (s === null) throw c.jex('NullPointerException', null);
  const t = s.trim();
  if (!/^[+-]?(NaN|Infinity|((\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)[fFdD]?)$/.test(t)) throw c.jex('NumberFormatException', t === '' ? 'empty String' : `For input string: "${s}"`);
  return Number(t.replace(/[fFdD]$/, ''));
};
const javaRound = x => Math.floor(x + 0.5);
const STATIC = {
  Math: {
    fields: { PI: ['double', Math.PI], E: ['double', Math.E] },
    m: {
      abs: [S('int', 'int', a => a[0] === -2147483648 ? a[0] : Math.abs(a[0])), S('long', 'long', a => a[0] < 0n ? -a[0] : a[0]), S('float', 'float', a => Math.abs(a[0])), S('double', 'double', a => Math.abs(a[0]))],
      max: [S('int,int', 'int', a => Math.max(a[0], a[1])), S('long,long', 'long', a => a[0] > a[1] ? a[0] : a[1]), S('float,float', 'float', a => Math.max(a[0], a[1])), S('double,double', 'double', a => Math.max(a[0], a[1]))],
      min: [S('int,int', 'int', a => Math.min(a[0], a[1])), S('long,long', 'long', a => a[0] < a[1] ? a[0] : a[1]), S('float,float', 'float', a => Math.min(a[0], a[1])), S('double,double', 'double', a => Math.min(a[0], a[1]))],
      pow: [S('double,double', 'double', a => Math.pow(a[0], a[1]))],
      sqrt: [S('double', 'double', a => Math.sqrt(a[0]))], cbrt: [S('double', 'double', a => Math.cbrt(a[0]))],
      round: [S('float', 'int', a => dToInt(javaRound(a[0]))), S('double', 'long', a => dToLong(javaRound(a[0])))],
      floor: [S('double', 'double', a => Math.floor(a[0]))], ceil: [S('double', 'double', a => Math.ceil(a[0]))], rint: [S('double', 'double', a => { const r = Math.round(a[0]); return (Math.abs(a[0] % 1) === 0.5 && r % 2) ? r - 1 : r; })],
      random: [S('', 'double', (a, c) => c.rand())],
      hypot: [S('double,double', 'double', a => Math.hypot(a[0], a[1]))], signum: [S('double', 'double', a => Math.sign(a[0]))],
      log: [S('double', 'double', a => Math.log(a[0]))], log10: [S('double', 'double', a => Math.log10(a[0]))], exp: [S('double', 'double', a => Math.exp(a[0]))],
      sin: [S('double', 'double', a => Math.sin(a[0]))], cos: [S('double', 'double', a => Math.cos(a[0]))], tan: [S('double', 'double', a => Math.tan(a[0]))],
      toRadians: [S('double', 'double', a => a[0] / 180 * Math.PI)], toDegrees: [S('double', 'double', a => a[0] * 180 / Math.PI)],
      floorDiv: [S('int,int', 'int', (a, c) => { if (!a[1]) throw c.jex('ArithmeticException', '/ by zero'); return Math.floor(a[0] / a[1]); })],
      floorMod: [S('int,int', 'int', (a, c) => { if (!a[1]) throw c.jex('ArithmeticException', '/ by zero'); return ((a[0] % a[1]) + a[1]) % a[1]; })],
    },
  },
  Integer: {
    fields: { MAX_VALUE: ['int', 2147483647], MIN_VALUE: ['int', -2147483648] },
    m: {
      parseInt: [S('String', 'int', (a, c) => parseIntJ(a[0], c)), S('String,int', 'int', (a, c) => parseIntJ(a[0], c, a[1]))],
      valueOf: [S('int', 'Integer', a => a[0]), S('String', 'Integer', (a, c) => parseIntJ(a[0], c))],
      toString: [S('int', 'String', a => String(a[0])), S('int,int', 'String', a => a[0].toString(a[1]))],
      toBinaryString: [S('int', 'String', a => (a[0] >>> 0).toString(2))], toHexString: [S('int', 'String', a => (a[0] >>> 0).toString(16))], toOctalString: [S('int', 'String', a => (a[0] >>> 0).toString(8))],
      max: [S('int,int', 'int', a => Math.max(a[0], a[1]))], min: [S('int,int', 'int', a => Math.min(a[0], a[1]))], sum: [S('int,int', 'int', a => (a[0] + a[1]) | 0)],
      compare: [S('int,int', 'int', a => a[0] < a[1] ? -1 : a[0] > a[1] ? 1 : 0)],
    },
  },
  Long: { fields: { MAX_VALUE: ['long', 9223372036854775807n], MIN_VALUE: ['long', -9223372036854775808n] }, m: { parseLong: [S('String', 'long', (a, c) => { if (a[0] === null || !/^[+-]?\d+$/.test(a[0])) throw c.jex('NumberFormatException', `For input string: "${a[0]}"`); return BigInt.asIntN(64, BigInt(a[0])); })], valueOf: [S('long', 'Long', a => a[0])], toString: [S('long', 'String', a => a[0].toString())] } },
  Double: {
    fields: { MAX_VALUE: ['double', Number.MAX_VALUE], MIN_VALUE: ['double', 5e-324], POSITIVE_INFINITY: ['double', Infinity], NEGATIVE_INFINITY: ['double', -Infinity], NaN: ['double', NaN] },
    m: { parseDouble: [S('String', 'double', (a, c) => parseDblJ(a[0], c))], valueOf: [S('double', 'Double', a => a[0]), S('String', 'Double', (a, c) => parseDblJ(a[0], c))], toString: [S('double', 'String', a => fmtDouble(a[0]))], isNaN: [S('double', 'boolean', a => Number.isNaN(a[0]))], compare: [S('double,double', 'int', a => a[0] < a[1] ? -1 : a[0] > a[1] ? 1 : 0)], max: [S('double,double', 'double', a => Math.max(a[0], a[1]))], min: [S('double,double', 'double', a => Math.min(a[0], a[1]))] },
  },
  Float: { fields: { MAX_VALUE: ['float', 3.4028234663852886e38] }, m: { parseFloat: [S('String', 'float', (a, c) => Math.fround(parseDblJ(a[0], c)))] } },
  Short: { fields: { MAX_VALUE: ['short', 32767], MIN_VALUE: ['short', -32768] }, m: { parseShort: [S('String', 'short', (a, c) => { const n = parseIntJ(a[0], c); if (n > 32767 || n < -32768) throw c.jex('NumberFormatException', `Value out of range. Value:"${a[0]}" Radix:10`); return n; })] } },
  Byte: { fields: { MAX_VALUE: ['byte', 127], MIN_VALUE: ['byte', -128] }, m: { parseByte: [S('String', 'byte', (a, c) => { const n = parseIntJ(a[0], c); if (n > 127 || n < -128) throw c.jex('NumberFormatException', `Value out of range. Value:"${a[0]}" Radix:10`); return n; })] } },
  Boolean: { fields: {}, m: { parseBoolean: [S('String', 'boolean', a => a[0] !== null && a[0].toLowerCase() === 'true')], valueOf: [S('boolean', 'Boolean', a => a[0])] } },
  Character: {
    fields: { MAX_VALUE: ['char', 0xFFFF], MIN_VALUE: ['char', 0] },
    m: {
      isDigit: [S('char', 'boolean', a => /\p{Nd}/u.test(String.fromCharCode(a[0])))],
      isLetter: [S('char', 'boolean', a => /\p{L}/u.test(String.fromCharCode(a[0])))],
      isLetterOrDigit: [S('char', 'boolean', a => /[\p{L}\p{Nd}]/u.test(String.fromCharCode(a[0])))],
      isAlphabetic: [S('int', 'boolean', a => /\p{Alphabetic}/u.test(String.fromCharCode(a[0])))],
      isUpperCase: [S('char', 'boolean', a => /\p{Lu}/u.test(String.fromCharCode(a[0])))],
      isLowerCase: [S('char', 'boolean', a => /\p{Ll}/u.test(String.fromCharCode(a[0])))],
      isWhitespace: [S('char', 'boolean', a => /[ \t\n\r\f\v\u001c-\u001f]/.test(String.fromCharCode(a[0])))],
      isSpaceChar: [S('char', 'boolean', a => /\p{Zs}/u.test(String.fromCharCode(a[0])))],
      toUpperCase: [S('char', 'char', a => String.fromCharCode(a[0]).toUpperCase().charCodeAt(0))],
      toLowerCase: [S('char', 'char', a => String.fromCharCode(a[0]).toLowerCase().charCodeAt(0))],
      getNumericValue: [S('char', 'int', a => { const ch = String.fromCharCode(a[0]); if (/\d/.test(ch)) return +ch; if (/[a-z]/i.test(ch)) return ch.toLowerCase().charCodeAt(0) - 87; return -1; })],
      toString: [S('char', 'String', a => String.fromCharCode(a[0]))], valueOf: [S('char', 'Character', a => a[0])],
    },
  },
  String: {
    fields: {},
    m: {
      valueOf: [S('char[]', 'String', (a, c) => nn(a[0], c).data.map(x => String.fromCharCode(x)).join('')), S('*', 'String', (a, c, r, t) => jstr(a[0], t[0]))],
      format: [S('String,*...', 'String', (a, c, r, t) => jformat(nn(a[0], c), a.slice(1).map((v, i) => ({ v, t: t[i + 1] })), c))],
      join: [S('String,*...', 'String', (a, c, r, t) => (t.length === 2 && isArr(t[1]) ? a[1].data : a.slice(1)).map(x => jstr(x, 'String')).join(a[0]))],
      copyValueOf: [S('char[]', 'String', (a) => a[0].data.map(x => String.fromCharCode(x)).join(''))],
    },
  },
  Arrays: {
    fields: {},
    m: {
      toString: [S('*[]', 'String', (a, c, r, t) => a[0] === null ? 'null' : '[' + a[0].data.map(x => jstr(x, elemOf(t[0]))).join(', ') + ']')],
      deepToString: [S('*[]', 'String', (a, c, r, t) => { const f = (v, ty) => v === null ? 'null' : '[' + v.data.map(x => isArr(elemOf(ty)) ? f(x, elemOf(ty)) : jstr(x, elemOf(ty))).join(', ') + ']'; return f(a[0], t[0]); })],
      sort: [S('*[]', 'void', (a, c, r, t) => { const el = elemOf(t[0]); nn(a[0], c).data.sort(el === 'String' ? cmpStr : (x, y) => (x < y ? -1 : x > y ? 1 : 0)); }),
        S('*[],int,int', 'void', (a, c, r, t) => { const d = a[0].data; const part = d.slice(a[1], a[2]).sort((x, y) => (x < y ? -1 : x > y ? 1 : 0)); d.splice(a[1], part.length, ...part); })],
      fill: [S('*[],*', 'void', (a, c, r, t) => { const v = conv(a[1], t[1], elemOf(t[0])); a[0].data.fill(v); })],
      copyOf: [S('*[],int', '@arg0', (a, c, r, t) => { const el = elemOf(t[0]); const d = a[0].data.slice(0, a[1]); while (d.length < a[1]) d.push(defVal(el)); return c.arr(el, d); })],
      copyOfRange: [S('*[],int,int', '@arg0', (a, c, r, t) => { const el = elemOf(t[0]); const d = a[0].data.slice(a[1], a[2]); while (d.length < a[2] - a[1]) d.push(defVal(el)); return c.arr(el, d); })],
      equals: [S('*[],*[]', 'boolean', (a) => a[0] === a[1] || (a[0] && a[1] && a[0].data.length === a[1].data.length && a[0].data.every((x, i) => x === a[1].data[i])))],
      binarySearch: [S('*[],*', 'int', (a, c, r, t) => { const d = a[0].data; let lo = 0, hi = d.length - 1; const k = conv(a[1], t[1], elemOf(t[0])); while (lo <= hi) { const m = (lo + hi) >>> 1; if (d[m] < k) lo = m + 1; else if (d[m] > k) hi = m - 1; else return m; } return -(lo + 1); })],
    },
  },
  System: {
    fields: { out: ['PrintStream', 'out'], err: ['PrintStream', 'err'], in: ['InputStream', 'in'] },
    m: {
      currentTimeMillis: [S('', 'long', () => BigInt(Date.now()))], nanoTime: [S('', 'long', () => BigInt(Math.round(performance.now() * 1e6)))],
      exit: [S('int', 'void', (a, c) => { throw new ExitSignal(a[0]); })],
      arraycopy: [S('Object,int,Object,int,int', 'void', (a, c) => { const [s, sp, d, dp, n] = a; nn(s, c); nn(d, c); if (sp < 0 || dp < 0 || n < 0 || sp + n > s.data.length || dp + n > d.data.length) throw c.jex('ArrayIndexOutOfBoundsException', `arraycopy: last source index ${sp + n} out of bounds for length ${s.data.length}`); const tmp = s.data.slice(sp, sp + n); for (let i = 0; i < n; i++) d.data[dp + i] = tmp[i]; })],
    },
  },
};
class ExitSignal { constructor(code) { this.code = code; } }
const PRINT_M = (which) => {
  const P = (t) => S(t, 'void', (a, c, r, ty) => c.write(which, printStr(a[0], ty[0]) + '\n'));
  const Q = (t) => S(t, 'void', (a, c, r, ty) => c.write(which, printStr(a[0], ty[0])));
  const types = ['boolean', 'char', 'int', 'long', 'float', 'double', 'char[]', 'String', 'Object'];
  return {
    println: [S('', 'void', (a, c) => c.write(which, '\n')), ...types.map(P)],
    print: types.map(Q),
    printf: [S('String,*...', 'void', (a, c, r, t) => c.write(which, jformat(nn(a[0], c), a.slice(1).map((v, i) => ({ v, t: t[i + 1] })), c)))],
    format: [S('String,*...', 'void', (a, c, r, t) => c.write(which, jformat(nn(a[0], c), a.slice(1).map((v, i) => ({ v, t: t[i + 1] })), c)))],
    flush: [S('', 'void', () => { })],
  };
};
function printStr(v, t) { if (t === 'char[]' && v) return v.data.map(x => String.fromCharCode(x)).join(''); if (t === 'char[]' && v === null) return 'null'; return jstr(v, t); }
const INSTANCE = {
  String: STRING_M, StringBuilder: SB_M, Scanner: SC_M, BufferedReader: BR_M, Random: RND_M,
  PrintStream_out: PRINT_M('out'), PrintStream_err: PRINT_M('err'),
  InputStream: { read: [S('', 'int', (a, c) => readChar(c), { throws: 'IOException' })] },
  InputStreamReader: { read: [S('', 'int', (a, c) => readChar(c), { throws: 'IOException' })], close: [S('', 'void', () => { })] },
};
for (const w of ['Integer', 'Double', 'Character', 'Boolean', 'Long', 'Float', 'Short', 'Byte']) INSTANCE[w] = WRAP_M(w);
function defVal(t) {
  switch (t) { case 'int': case 'short': case 'byte': case 'char': case 'float': case 'double': return 0; case 'long': return 0n; case 'boolean': return false; }
  return null;
}

/* ================= Comprobación de tipos + compilación a funciones ================= */
const BRK = 1, CNT = 2, RET = 3, YLD = 4;
class Compiler {
  constructor(unit, opts) {
    this.unit = unit; this.errors = []; this.warnings = []; this.opts = opts || {};
    this.classes = {};
  }
  err(msg, node, len) { const e = new CompileError(msg, node.line, node.col, len || node.len || 1); this.errors.push(e); return e; }
  warn(msg, node, len) { this.warnings.push({ msg, line: node.line, col: node.col, len: len || node.len || 1 }); }
  fatal(msg, node, len) { throw new CompileError(msg, node.line, node.col, len || node.len || 1); }
  run() {
    const u = this.unit;
    if (!u.classes.length) throw new CompileError('falta la clase: public class Main { … }', 1, 1, 1);
    for (const c of u.classes) {
      if (this.classes[c.name]) this.err(`la clase ${c.name} está repetida`, c);
      const cls = { name: c.name, fields: {}, methods: {}, statics: {}, decl: c };
      this.classes[c.name] = cls;
      for (const f of c.fields) {
        if (cls.fields[f.name]) this.err(`la variable ${f.name} ya está definida en la clase ${c.name}`, f);
        this.checkType(f.type, f);
        cls.fields[f.name] = { name: f.name, type: f.type, static: f.mods.has('static'), final: f.mods.has('final'), decl: f, holder: cls.statics };
      }
      for (const m of c.methods) {
        this.checkType(m.type, m, true);
        for (const p of m.params) this.checkType(p.type, p);
        const list = cls.methods[m.name] || (cls.methods[m.name] = []);
        const sigs = m.params.map(p => p.type).join(',');
        if (list.some(o => o.params.map(p => p.type).join(',') === sigs)) this.err(`el método ${m.name}(${sigs}) ya está definido en la clase ${c.name}`, m);
        list.push(Object.assign(m, { static: m.mods.has('static'), clsName: c.name, ptypes: m.params.map(p => p.type) }));
      }
    }
    const main = u.classes.map(c => this.classes[c.name]).find(c => (c.methods.main || []).some(m => m.static && m.params.length === 1 && m.params[0].type === 'String[]' && m.type === 'void'))
      || null;
    // compilar atributos static
    this.inits = [];
    for (const c of u.classes) {
      const cls = this.classes[c.name];
      for (const f of c.fields) {
        const fd = cls.fields[f.name];
        cls.statics[f.name] = defVal(f.type);
        if (f.init) {
          this.beginMethod({ static: true, name: '<init>', clsName: c.name, params: [], type: 'void' }, cls);
          const vf = this.valueInto(f.init, f.type, f);
          this.endMethod();
          const ns = this.nslots;
          this.inits.push(ctx => { cls.statics[f.name] = vf(new Array(ns)); });
        }
        if (!fd.static) this.warn(`la variable ${f.name} no es static: para usarla desde main tiene que ser static`, f);
      }
    }
    for (const c of u.classes) for (const m of c.methods) this.compileMethod(m, this.classes[c.name]);
    return main;
  }
  checkType(t, node, allowVoid) {
    if (t === 'void') { if (!allowVoid) this.err("'void' no es un tipo para variables", node); return; }
    let b = t; while (isArr(b)) b = elemOf(b);
    if (PRIM.has(b) || KNOWN_REF.has(b) || isExc(b) || this.classes[b] || this.unit.classes.some(c => c.name === b)) return;
    if (NOT_INCLUDED[b]) this.err(`${NOT_INCLUDED[b]} no están incluidas en esta guía`, node);
    else { const s = suggest(b, [...PRIM, ...KNOWN_REF]); this.err(`no se encuentra el tipo ${b}` + (s ? ` — ¿querías decir ${s}?` : (b === 'string' ? ' — ¿querías decir String?' : '')), node); }
  }
  beginMethod(m, cls) {
    this.m = m; this.cls = cls; this.scopes = [new Map()]; this.nslots = 0; this.da = new Set(); this.targets = []; this.tryCatches = [];
    this.inSwitchExpr = 0;
  }
  endMethod() { this.m = null; }
  compileMethod(m, cls) {
    this.beginMethod(m, cls);
    const slots = [];
    for (const p of m.params) {
      if (this.lookupLocal(p.name)) this.err(`el parámetro ${p.name} está repetido`, p);
      slots.push(this.declare(p.name, p.type, p, false, true).slot);
    }
    let body;
    try {
      const r = this.block(m.body, true);
      body = r.fn;
      if (m.type !== 'void' && r.cn) this.err(`falta la sentencia return: el método ${m.name} tiene que devolver un ${m.type} en todos los casos`, { line: m.endLine, col: m.endCol, len: 1 });
    } catch (e) { if (e instanceof CompileError) { this.errors.push(e); body = () => { }; } else throw e; }
    m.fn = body; m.slots = slots; m.nslots = this.nslots;
    this.endMethod();
  }
  // ---- ámbitos ----
  lookupLocal(name) { for (let i = this.scopes.length - 1; i >= 0; i--) { const v = this.scopes[i].get(name); if (v) return v; } return null; }
  declare(name, type, node, fin, assigned) {
    if (this.lookupLocal(name)) this.err(`la variable ${name} ya está definida en el método ${this.m.name}: usa otro nombre o quita el tipo para reutilizarla`, node, name.length);
    const v = { name, type, slot: this.nslots++, final: fin, node, allConst: !assigned || !!(node && node.init && node.init.k === 'lit') };
    this.scopes[this.scopes.length - 1].set(name, v);
    if (assigned && this.da) this.da.add(v.slot);
    return v;
  }
  push() { this.scopes.push(new Map()); }
  pop() { this.scopes.pop(); }
  // ---- asignación definida ----
  daCopy() { return this.da === null ? null : new Set(this.da); }
  daMeet(a, b) { if (a === null) return b === null ? null : new Set(b); if (b === null) return new Set(a); return new Set([...a].filter(x => b.has(x))); }
  // ---- sentencias: devuelven {fn, cn} ----
  block(b, isBody) {
    this.push();
    const fns = []; let cn = true, warned = false;
    for (const s of b.body) {
      if (!cn && !warned) { this.err('esta instrucción nunca se ejecuta (código inalcanzable): hay un return, break o bucle infinito antes', s); warned = true; }
      const r = this.stmtSafe(s);
      fns.push(r.fn);
      if (!r.cn) cn = false;
    }
    this.pop();
    const n = fns.length;
    const fn = n === 0 ? () => undefined : n === 1 ? fns[0] : f => { for (let i = 0; i < n; i++) { const r = fns[i](f); if (r) return r; } };
    return { fn, cn };
  }
  stmtSafe(s) {
    try { return this.stmt(s); }
    catch (e) { if (e instanceof CompileError) { this.errors.push(e); return { fn: () => undefined, cn: true }; } throw e; }
  }
  sub(s) { // sentencia hija con ámbito propio
    this.push(); const r = this.stmtSafe(s); this.pop(); return r;
  }
  cond(e) {
    const c = this.expr(e);
    if (!isBool(c.type)) {
      if (e.k === 'assign' && e.op === '=') this.fatal(`en una condición se compara con == (un solo = es asignar)`, { line: e.opLine, col: e.opCol, len: 1 });
      this.fatal(`la condición tiene que ser true o false (boolean), pero esto es ${this.tname(c.type)}`, e);
    }
    return c;
  }
  tname(t) { return t === 'null' ? 'null' : t; }
  stmt(s) {
    const ctx = this.ctxRef();
    const line = s.line;
    const wrap = fn => f => { ctx.c.line(line); return fn(f); };
    switch (s.k) {
      case 'block': return this.block(s);
      case 'empty': if (s.warnIf) this.warn("hay un ';' justo después del if: el if no controla nada", s); return { fn: () => undefined, cn: true };
      case 'expr': {
        const e = this.expr(s.e, true);
        const ef = e.fn;
        return { fn: f => { ctx.c.line(line); ef(f); }, cn: true };
      }
      case 'decl': {
        const parts = [];
        for (const d of s.decls) {
          let type = d.type;
          if (type === 'var') {
            if (!d.init) this.fatal("con 'var' hay que dar un valor inicial", d);
            if (d.init.k === 'arrinit') this.fatal("con 'var' no se puede usar { … }: escribe new int[]{ … }", d);
            const e = this.expr(d.init); type = e.type === 'null' ? this.fatal("con 'var' no se puede asignar null", d) : e.type;
            const v = this.declare(d.name, type, d, s.final, true);
            const slot = v.slot, ef = e.fn;
            parts.push(f => { f[slot] = ef(f); });
            continue;
          }
          this.checkType(type, d);
          let vf = null;
          this.lastConst = undefined;
          if (d.init) vf = this.valueInto(d.init, type, d);
          const v = this.declare(d.name, type, d, s.final, !!d.init);
          if (d.init) v.allConst = this.lastConst !== undefined;
          const slot = v.slot;
          if (vf) parts.push(f => { f[slot] = vf(f); });
          else parts.push(f => { f[slot] = undefined; });
        }
        const n = parts.length;
        return { fn: f => { ctx.c.line(line); for (let i = 0; i < n; i++) parts[i](f); }, cn: true };
      }
      case 'if': {
        const c = this.cond(s.cond);
        const before = this.daCopy();
        const t = this.sub(s.then); const daT = this.da;
        this.da = before === null ? null : new Set(before);
        const e = s.els ? this.sub(s.els) : { fn: null, cn: true }; const daE = this.da;
        this.da = this.daMeet(daT, daE);
        if (c.const === true && !s.els) this.da = daT;
        const cf = c.fn, tf = t.fn, efn = e.fn;
        return { fn: efn ? f => { ctx.c.line(line); return cf(f) ? tf(f) : efn(f); } : f => { ctx.c.line(line); if (cf(f)) return tf(f); }, cn: t.cn || e.cn };
      }
      case 'while': case 'for': case 'dowhile': return this.loop(s);
      case 'foreach': {
        const a = this.expr(s.arr);
        let et;
        if (isArr(a.type)) et = elemOf(a.type);
        else if (a.type === 'String') this.fatal('un String no se recorre con for-each: usa for (int i = 0; i < texto.length(); i++) o texto.toCharArray()', s.arr);
        else this.fatal(`for-each solo recorre arrays, y esto es ${a.type}`, s.arr);
        this.push();
        const vt = s.vtype === 'var' ? et : s.vtype;
        if (s.vtype !== 'var') { this.checkType(vt, s); if (!this.assignable(et, vt)) this.fatal(`tipos incompatibles: los elementos son ${et} y la variable es ${vt}`, { line: s.nline, col: s.ncol, len: s.name.length }); }
        const v = this.declare(s.name, vt, { line: s.nline, col: s.ncol }, false, true);
        const tgt = { kind: 'loop', label: s.label, brk: undefined };
        this.targets.push(tgt);
        const before = this.daCopy();
        const body = this.sub(s.body);
        this.targets.pop(); this.pop();
        this.da = this.daMeet(before, tgt.brk === undefined ? before : tgt.brk);
        const af = a.fn, bf = body.fn, slot = v.slot, cv = this.convFn(et, vt), lbl = s.label;
        return {
          fn: f => {
            ctx.c.line(line);
            const arr = af(f); if (arr === null) throw ctx.c.jex('NullPointerException', 'Cannot read the array length because the array is null');
            const d = arr.data;
            for (let i = 0; i < d.length; i++) {
              ctx.c.tick(); f[slot] = cv(d[i]);
              const r = bf(f);
              if (r) { if (r.k === BRK && (r.l == null || r.l === lbl)) break; if (r.k === CNT && (r.l == null || r.l === lbl)) continue; return r; }
            }
          }, cn: true,
        };
      }
      case 'label': {
        s.body.label = s.label;
        if (['while', 'for', 'dowhile', 'foreach'].includes(s.body.k)) return this.stmt(s.body);
        const tgt = { kind: 'label', label: s.label, brk: undefined };
        this.targets.push(tgt); const r = this.sub(s.body); this.targets.pop();
        const bf = r.fn, lbl = s.label;
        if (tgt.brk !== undefined) this.da = this.daMeet(this.da, tgt.brk);
        return { fn: f => { const x = bf(f); if (x && x.k === BRK && x.l === lbl) return; return x; }, cn: r.cn || tgt.brk !== undefined };
      }
      case 'switch': return this.switchStmt(s, false);
      case 'break': case 'continue': {
        let tgt = null;
        for (let i = this.targets.length - 1; i >= 0; i--) {
          const t = this.targets[i];
          if (s.label ? t.label === s.label : (t.kind === 'loop' || (s.k === 'break' && t.kind === 'switch'))) { tgt = t; break; }
        }
        if (!tgt) this.fatal(s.label ? `no existe la etiqueta ${s.label}` : s.k === 'break' ? "'break' solo se puede usar dentro de un bucle o un switch" : "'continue' solo se puede usar dentro de un bucle", s);
        if (s.k === 'continue' && tgt.kind !== 'loop') this.fatal("'continue' solo se puede usar con bucles", s);
        if (s.k === 'break') tgt.brk = tgt.brk === undefined ? this.daCopy() : this.daMeet(tgt.brk, this.da);
        this.da = null;
        const sig = { k: s.k === 'break' ? BRK : CNT, l: s.label };
        return { fn: () => sig, cn: false };
      }
      case 'return': {
        const m = this.m;
        let vf = null;
        if (m.name === '<init>') this.fatal("'return' no puede ir aquí", s);
        if (m.type === 'void') { if (s.value) this.fatal(`el método ${m.name} es void: no puede devolver un valor`, s.value); }
        else if (!s.value) this.fatal(`falta el valor a devolver: el método ${m.name} devuelve ${m.type}`, s);
        else vf = this.valueInto(s.value, m.type, s.value, 'devolver');
        this.da = null;
        return { fn: vf ? f => { ctx.c.line(line); return { k: RET, v: vf(f) }; } : () => ({ k: RET, v: undefined }), cn: false };
      }
      case 'yield': {
        if (!this.inSwitchExpr) this.fatal("'yield' solo se usa dentro de un switch que devuelve un valor", s);
        const e = this.expr(s.value); this.yieldTypes.push({ type: e.type, node: s.value, e });
        const ef = e.fn; this.da = null;
        return { fn: f => ({ k: YLD, v: ef(f), t: e.type }), cn: false };
      }
      case 'throw': {
        const e = this.expr(s.value);
        if (!isExc(e.type)) this.fatal(`solo se pueden lanzar excepciones con throw, y esto es ${e.type}`, s.value);
        if (isChecked(e.type)) this.checkThrows(e.type, s.value);
        const ef = e.fn; this.da = null;
        return { fn: f => { ctx.c.line(line); const ex = ef(f); if (ex === null) throw ctx.c.jex('NullPointerException', null); throw ctx.c.rethrow(ex); }, cn: false };
      }
      case 'try': return this.tryStmt(s);
    }
    this.fatal('instrucción no reconocida', s);
  }
  ctxRef() { return this.ctxHolder || (this.ctxHolder = { c: null }); }
  loop(s) {
    const ctx = this.ctxRef(), line = s.line, lbl = s.label;
    if (s.warnSemi) this.warn(`hay un ';' justo después del ${s.k}: el bucle no tiene cuerpo`, s);
    this.push();
    let init = [];
    if (s.k === 'for') for (const x of s.init) { const r = this.stmtSafe(x); init.push(r.fn); }
    let c = null;
    if (s.k !== 'dowhile' && s.cond) c = this.cond(s.cond);
    const forever = s.k === 'dowhile' ? false : (!s.cond || (c && c.const === true));
    const tgt = { kind: 'loop', label: lbl, brk: undefined };
    this.targets.push(tgt);
    const before = this.daCopy();
    const body = this.sub(s.body);
    const upd = [];
    if (s.k === 'for') for (const u of s.upd) upd.push(this.stmtSafe(u).fn);
    let afterNormal = forever ? null : before;
    if (s.k === 'dowhile') { if (this.da === null) this.da = before === null ? null : new Set(before); c = this.cond(s.cond); afterNormal = c.const === true ? null : this.da; }
    this.targets.pop();
    this.pop();
    this.da = tgt.brk === undefined ? afterNormal : this.daMeet(afterNormal, tgt.brk);
    const cn = !(forever || (s.k === 'dowhile' && c.const === true)) || tgt.brk !== undefined;
    const cf = c ? c.fn : null, bf = body.fn, nI = init.length, nU = upd.length;
    let fn;
    if (s.k === 'dowhile') fn = f => {
      ctx.c.line(line);
      do {
        ctx.c.tick();
        const r = bf(f);
        if (r) { if (r.k === BRK && (r.l == null || r.l === lbl)) break; if (r.k === CNT && (r.l == null || r.l === lbl)) continue; return r; }
      } while (cf(f));
    };
    else fn = f => {
      ctx.c.line(line);
      for (let i = 0; i < nI; i++) init[i](f);
      for (;;) {
        ctx.c.tick();
        if (cf && !cf(f)) break;
        const r = bf(f);
        if (r) { if (r.k === BRK && (r.l == null || r.l === lbl)) break; if (!(r.k === CNT && (r.l == null || r.l === lbl))) return r; }
        for (let i = 0; i < nU; i++) upd[i](f);
      }
    };
    return { fn, cn };
  }
  switchStmt(s, isExpr) {
    const ctx = this.ctxRef(), line = s.line;
    const sel = this.expr(s.sel);
    const st = unb(sel.type);
    if (!(['int', 'char', 'short', 'byte'].includes(st) || st === 'String')) this.fatal(`switch funciona con int, char o String, no con ${sel.type}` + (st === 'double' || st === 'long' ? '' : ''), s.sel);
    const before = this.daCopy();
    const tgt = { kind: isExpr ? 'swx' : 'switch', brk: undefined };
    if (!isExpr) this.targets.push(tgt);
    const groups = []; const seen = new Set(); let hasDef = false; let lastCn = true; let allArmsAbrupt = true;
    let daEnd, first = true;
    if (isExpr) { this.inSwitchExpr++; this.yieldTypes = this.yieldTypes || []; }
    const savedY = this.yieldTypes; if (isExpr) this.yieldTypes = [];
    this.push();
    for (const c of s.cases) {
      const labels = [];
      for (const l of c.labels) {
        const e = this.expr(l);
        if (e.const === undefined) this.fatal('en un case solo puede ir un valor fijo (un número, un carácter o un texto entre comillas)', l);
        if (st === 'String' ? e.type !== 'String' : !(isIntegral(e.type) && unb(e.type) !== 'long')) this.fatal(`el case tiene que ser del mismo tipo que el switch (${sel.type})`, l);
        const key = typeof e.const === 'string' ? 's' + e.const : 'n' + e.const;
        if (seen.has(key)) this.fatal('este case está repetido', l);
        seen.add(key); labels.push(e.const);
      }
      if (c.isDef) { if (hasDef) this.fatal("solo puede haber un 'default'", c); hasDef = true; }
      if (s.arrow) { this.pop(); this.push(); }
      this.da = s.arrow || first ? (before === null ? null : new Set(before)) : this.daMeet(this.da, before);
      first = false;
      let fn, cn = true;
      if (c.arrowExpr) {
        if (isExpr) { const e = this.expr(c.arrowExpr); this.yieldTypes.push({ type: e.type, node: c.arrowExpr, e }); const ef = e.fn, ty = e.type; fn = f => ({ k: YLD, v: ef(f), t: ty }); cn = false; }
        else { const e = this.expr(c.arrowExpr, true); const ef = e.fn; fn = f => { ef(f); }; cn = true; if (!['assign', 'incdec', 'call', 'new'].includes(c.arrowExpr.k)) this.fatal('esto no es una instrucción completa', c.arrowExpr); }
      } else {
        const fns = [];
        for (const b of c.body) { const r = this.stmtSafe(b); fns.push(r.fn); cn = r.cn; if (!r.cn) break; }
        if (!c.body.length) cn = true;
        fn = f => { for (const x of fns) { const r = x(f); if (r) return r; } };
      }
      if (s.arrow) { if (this.da !== null) daEnd = daEnd === undefined ? new Set(this.da) : this.daMeet(daEnd, this.da); if (cn) allArmsAbrupt = false; }
      groups.push({ labels, isDef: c.isDef, fn, cn });
      lastCn = cn;
    }
    this.pop();
    if (!isExpr) this.targets.pop();
    let cn;
    if (isExpr) {
      this.inSwitchExpr--;
      if (!hasDef) this.fatal('un switch que devuelve un valor necesita un default', s);
    }
    if (s.arrow) {
      if (!hasDef) daEnd = daEnd === undefined ? before : this.daMeet(daEnd, before);
      this.da = daEnd === undefined ? null : daEnd;
      if (tgt.brk !== undefined) this.da = this.daMeet(this.da, tgt.brk);
      cn = !hasDef || !allArmsAbrupt || tgt.brk !== undefined;
    } else {
      let end = lastCn ? this.da : null;
      if (tgt.brk !== undefined) end = end === null ? tgt.brk : this.daMeet(end, tgt.brk);
      if (!hasDef) end = this.daMeet(end === null ? before : end, before);
      this.da = end;
      cn = !hasDef || lastCn || tgt.brk !== undefined;
    }
    const sf = sel.fn, isStr = st === 'String', arrow = s.arrow;
    const map = new Map(); let defIdx = -1;
    groups.forEach((g, i) => { for (const l of g.labels) map.set(l, i); if (g.isDef) defIdx = i; });
    const resType = isExpr ? this.switchType(s) : null;
    const yconv = isExpr ? this.yieldTypes.map(y => ({ t: y.type, f: this.convFn(y.type, resType) })) : null;
    if (isExpr) this.yieldTypes = savedY;
    const fn = f => {
      ctx.c.line(line);
      let v = sf(f);
      if (v === null) throw ctx.c.jex('NullPointerException', null);
      let i = map.has(v) ? map.get(v) : defIdx;
      if (i < 0) { if (isExpr) throw ctx.c.jex('IllegalStateException', null); return; }
      for (; i < groups.length; i++) {
        const r = groups[i].fn(f);
        if (r) {
          if (r.k === YLD) return r;
          if (r.k === BRK && r.l == null && !isExpr) return;
          return r;
        }
        if (arrow) return;
      }
    };
    if (isExpr) {
      return { type: resType, fn: f => { const r = fn(f); if (!r || r.k !== YLD) throw ctx.c.jex('IllegalStateException', 'switch sin valor'); const yc = yconv.find(y => y.t === r.t) || { f: x => x }; return yc.f(r.v); } };
    }
    return { fn, cn };
  }
  switchType(s) {
    const ts = this.yieldTypes.map(y => y.type);
    if (!ts.length) return 'int';
    if (ts.every(t => t === ts[0])) return ts[0];
    if (ts.every(t => isNum(t))) return ts.reduce((a, b) => this.promote(a, b));
    if (ts.every(t => isRef(t) || t === 'null')) return ts.find(t => t !== 'null') || 'Object';
    this.fatal('las ramas del switch devuelven tipos distintos', s);
  }
  checkThrows(type, node) {
    for (let i = this.tryCatches.length - 1; i >= 0; i--) {
      const tc = this.tryCatches[i];
      if (tc.types.some(t => excIs(type, t))) { tc.used.add(type); return; }
      tc.thrown.add(type);
    }
    const m = this.m;
    if (m && m.throws && m.throws.some(t => excIs(type, t))) return;
    this.err(`${type} sin capturar: rodea esta línea con try { … } catch (${type} e) { … } o añade "throws ${type}" al método ${m ? m.name : ''}`, node);
  }
  tryStmt(s) {
    const ctx = this.ctxRef(), line = s.line;
    const allTypes = []; for (const c of s.catches) for (const t of c.types) { if (!isExc(t)) this.fatal(`no se encuentra la excepción ${t}`, c); allTypes.push(t); }
    const tc = { types: allTypes, used: new Set(), thrown: new Set() };
    this.tryCatches.push(tc);
    const before = this.daCopy();
    this.push();
    const res = s.res.map(r => this.stmtSafe(r).fn);
    const body = this.block(s.body);
    this.pop();
    this.tryCatches.pop();
    let daAfter = this.da;
    const catches = [];
    let cn = body.cn;
    for (const c of s.catches) {
      for (const t of c.types) {
        if (isChecked(t) && t !== 'Exception' && t !== 'Throwable' && ![...tc.used].some(u => excIs(u, t) || excIs(t, u))) this.err(`la excepción ${t} nunca se lanza dentro de este try: quita este catch`, c);
      }
      this.da = before === null ? null : new Set(before);
      this.push();
      const v = this.declare(c.name, c.types.length === 1 ? c.types[0] : 'Exception', c, false, true);
      const b = this.block(c.body);
      this.pop();
      daAfter = this.daMeet(daAfter, this.da);
      if (b.cn) cn = true;
      catches.push({ types: c.types, slot: v.slot, fn: b.fn });
    }
    let fin = null;
    if (s.fin) { const keep = daAfter; this.da = before === null ? null : new Set(before); const r = this.block(s.fin); fin = r.fn; if (!r.cn) cn = false; this.da = keep === null || this.da === null ? (keep === null ? null : new Set([...keep, ...this.da])) : new Set([...keep, ...this.da]); }
    else this.da = daAfter;
    const bf = body.fn, nres = res.length;
    return {
      fn: f => {
        ctx.c.line(line);
        let r;
        const depth = ctx.c.depth();
        try {
          for (let i = 0; i < nres; i++) res[i](f);
          r = bf(f);
        } catch (ex) {
          if (!(ex instanceof JavaEx)) { if (ex instanceof NeedInput || ex instanceof TooLong || ex instanceof ExitSignal || !fin) throw ex; }
          ctx.c.unwind(depth);
          const h = ex instanceof JavaEx ? catches.find(c => c.types.some(t => excIs(ex.type, t))) : null;
          if (!h) { if (fin) { const fr = fin(f); if (fr) return fr; } throw ex; }
          f[h.slot] = ex.value || (ex.value = { exc: true, type: ex.type, msg: ex.msg, trace: ex.trace });
          try { r = h.fn(f); }
          catch (e2) { if (fin && !(e2 instanceof NeedInput || e2 instanceof TooLong || e2 instanceof ExitSignal)) { const fr = fin(f); if (fr) return fr; } throw e2; }
        }
        if (fin) { const fr = fin(f); if (fr) return fr; }
        return r;
      }, cn,
    };
  }
  interned(node, r) {
    if (r.const !== undefined) return () => true;
    if (node.k === 'name' && r.local) { const v = r.local; return () => v.allConst; }
    if (r.field && r.field.final) return () => true;
    return () => false;
  }

  /* ---- expresiones: devuelven {type, fn, const?, lv?} ---- */
  promote(a, b) {
    a = unb(a); b = unb(b);
    if (a === 'double' || b === 'double') return 'double';
    if (a === 'float' || b === 'float') return 'float';
    if (a === 'long' || b === 'long') return 'long';
    return 'int';
  }
  uprom(a) { a = unb(a); return ['byte', 'short', 'char'].includes(a) ? 'int' : a; }
  widens(from, to) {
    if (from === to) return true;
    const order = { byte: ['short', 'int', 'long', 'float', 'double'], short: ['int', 'long', 'float', 'double'], char: ['int', 'long', 'float', 'double'], int: ['long', 'float', 'double'], long: ['float', 'double'], float: ['double'] };
    return (order[from] || []).includes(to);
  }
  assignable(from, to, cval, strict) {
    if (from === to) return true;
    if (to === 'Object') return from !== 'void';
    if (from === 'null') return isRef(to);
    if (prim(from) && prim(to)) {
      if (this.widens(from, to)) return true;
      if (cval !== undefined && typeof cval === 'number' && ['byte', 'short', 'char'].includes(to) && ['int', 'short', 'char', 'byte'].includes(from)) {
        const r = { byte: [-128, 127], short: [-32768, 32767], char: [0, 65535] }[to];
        return cval >= r[0] && cval <= r[1];
      }
      return false;
    }
    if (strict) return false;
    if (prim(from) && BOX[to]) { if (BOX[to] === from) return true; if (cval !== undefined && ['Character', 'Short', 'Byte'].includes(to) && from === 'int') return this.assignable(from, BOX[to], cval); return false; }
    if (BOX[from] && prim(to)) return this.widens(BOX[from], to);
    if (isArr(from) && isArr(to)) return from === to;
    if (isExc(from) && isExc(to)) return excIs(from, to);
    return false;
  }
  convFn(from, to) {
    if (from === to || to === 'Object' || from === 'null') return x => x;
    const f = unb(from), t = unb(to);
    if (f === t) return x => x;
    if (!prim(t) || !prim(f)) return x => x;
    return x => conv(x, f, t);
  }
  valueInto(init, type, node, what) {
    if (init.k === 'arrinit') {
      if (!isArr(type)) this.fatal(`las llaves { … } solo sirven para arrays, y la variable es ${type}`, init);
      return this.arrInit(init, type).fn;
    }
    const e = this.expr(init);
    if (e.type === 'void') this.fatal(`este método no devuelve nada (es void): no se puede guardar su resultado`, init);
    if (!this.assignable(e.type, type, e.const)) this.incompatible(e.type, type, init, e);
    this.lastConst = e.const;
    return this.compose(e.fn, this.convFn(e.type, type));
  }
  incompatible(from, to, node, e) {
    if (prim(from) && prim(to) && isNum(from) && isNum(to)) this.fatal(`tipos incompatibles: posible pérdida de precisión al convertir de ${from} a ${to}` + (to === 'int' && (from === 'double' || from === 'float') ? ' — si es lo que quieres, convierte con (int)' : ''), node);
    if (from === 'String' && to === 'char') this.fatal(`tipos incompatibles: un String no se puede guardar en un char — un char va con comillas simples ('a'); para sacar una letra de un texto usa texto.charAt(posición)`, node);
    if (from === 'char' && to === 'String') this.fatal(`tipos incompatibles: un char no se puede guardar en un String — usa comillas dobles ("a") o String.valueOf(letra)`, node);
    if (from === 'String' && isNum(to)) this.fatal(`tipos incompatibles: un String no se puede guardar en un ${to} — para convertir texto en número usa ${to === 'double' ? 'Double.parseDouble' : 'Integer.parseInt'}(…)`, node);
    if (to === 'String' && (prim(from) || BOX[from])) this.fatal(`tipos incompatibles: un ${from} no se puede guardar en un String — usa String.valueOf(…) o "" + valor`, node);
    this.fatal(`tipos incompatibles: ${this.tname(from)} no se puede convertir a ${to}`, node);
  }
  compose(f, c) { if (c.length === 1 && c.toString() === 'x => x') return f; return x => c(f(x)); }
  arrInit(init, type) {
    const et = elemOf(type);
    const items = init.items.map(it => {
      if (it.k === 'arrinit') { if (!isArr(et)) this.fatal(`aquí sobran unas llaves: los elementos son ${et}`, it); return this.arrInit(it, et).fn; }
      return this.valueInto(it, et, it);
    });
    const ctx = this.ctxRef();
    return { type, fn: f => ctx.c.arr(et, items.map(fn => fn(f))) };
  }
  expr(e, asStmt) { return this.expr0(e, asStmt); }
  expr0(e, asStmt) {
    const ctx = this.ctxRef();
    switch (e.k) {
      case 'lit': {
        let v = e.val, t = e.lt;
        if (t === 'int') {
          if (v === 2147483648n && !e.neg) this.fatal('número entero demasiado grande: 2147483648 (el máximo de int es 2147483647)', e);
          v = Number(v);
        }
        return { type: t, fn: () => v, const: t === 'null' ? undefined : v };
      }
      case 'name': return this.name(e);
      case 'field': return this.field(e);
      case 'index': {
        const o = this.expr(e.obj);
        if (!isArr(o.type)) this.fatal(o.type === 'String' ? 'un String no se puede usar con [ ]: para sacar una letra usa texto.charAt(posición)' : `[ ] solo se usa con arrays, y esto es ${o.type}`, e.obj);
        const i = this.expr(e.idx);
        if (!isIntegral(i.type) || unb(i.type) === 'long') this.fatal(`la posición de un array tiene que ser un int, no ${i.type}`, e.idx);
        const of = o.fn, idf = i.fn, et = elemOf(o.type);
        const get = f => { const a = of(f), k = idf(f); return ctx.c.aget(a, k); };
        return {
          type: et, fn: get, lv: {
            get: f => { const a = of(f), k = idf(f); ctx.c.aget(a, k); return { a, k }; },
            read: r => r.a.data[r.k], write: (r, v) => { r.a.data[r.k] = v; },
          },
        };
      }
      case 'call': return this.call(e);
      case 'unary': {
        const x = this.expr(e.e);
        if (e.op === '!') {
          if (!isBool(x.type)) this.fatal(`'!' solo se usa con condiciones (boolean), y esto es ${x.type}`, e);
          const xf = x.fn; return { type: 'boolean', fn: f => !xf(f), const: x.const !== undefined ? !x.const : undefined };
        }
        if (!isNum(x.type)) this.fatal(`'${e.op}' solo se usa con números, y esto es ${x.type}`, e);
        const t = this.uprom(x.type), xf = this.compose(x.fn, this.convFn(x.type, t));
        let fn;
        if (e.op === '+') fn = xf;
        else if (e.op === '-') fn = t === 'int' ? f => (-xf(f)) | 0 : t === 'long' ? f => BigInt.asIntN(64, -xf(f)) : t === 'float' ? f => Math.fround(-xf(f)) : f => -xf(f);
        else { if (!isIntegral(t)) this.fatal("'~' solo se usa con enteros", e); fn = t === 'long' ? f => ~xf(f) : f => ~xf(f); }
        let cst; if (x.const !== undefined) { try { cst = fn([]); } catch (er) { } }
        if (e.e.k === 'lit' && e.e.neg && x.const === 2147483648 && e.op === '-') cst = -2147483648, fn = () => -2147483648;
        return { type: t, fn, const: cst };
      }
      case 'incdec': {
        const x = this.expr(e.e);
        if (!x.lv) this.fatal(`'${e.op}' solo se puede usar con una variable`, e);
        if (!isNum(x.type)) this.fatal(`'${e.op}' solo se usa con números, y esto es ${x.type}`, e);
        if (x.final) this.fatal(`no se puede modificar ${x.final}: es una constante (final)`, e);
        const t = unb(x.type), d = e.op === '++' ? 1 : -1;
        const step = t === 'long' ? v => BigInt.asIntN(64, v + BigInt(d)) : t === 'double' ? v => v + d : t === 'float' ? v => Math.fround(v + d) : v => conv((v + d) | 0, 'int', t);
        const lv = x.lv, pre = e.prefix;
        return { type: x.type, fn: f => { const r = lv.get(f); const old = lv.read(r); const nv = step(old); lv.write(r, nv); return pre ? nv : old; } };
      }
      case 'cast': {
        this.checkType(e.to, e);
        const x = this.expr(e.e);
        const from = x.type, to = e.to;
        const ok = (isNum(from) && isNum(to) && (prim(to) || BOX[to] === unb(from))) || (isBool(from) && isBool(to)) || from === to || (isRef(from) && to === 'Object') || (from === 'Object' && isRef(to)) || (from === 'null' && isRef(to));
        if (!ok) {
          if (from === 'String' && isNum(to)) this.fatal(`no se puede convertir un String en ${to} con (${to}): usa ${to === 'double' ? 'Double.parseDouble' : 'Integer.parseInt'}(texto)`, e);
          if (to === 'String') this.fatal(`no se puede convertir ${from} en String con (String): usa String.valueOf(…) o "" + valor`, e);
          this.fatal(`tipos incompatibles: ${from} no se puede convertir a ${to}`, e);
        }
        const cf = this.convFn(from, to), xf = x.fn;
        let cst; if (x.const !== undefined && prim(to)) cst = conv(x.const, from, to);
        return { type: to, fn: f => cf(xf(f)), const: cst };
      }
      case 'bin': return this.binary(e);
      case 'cond': {
        const c = this.cond(e.c);
        const before = this.daCopy();
        const a = this.expr(e.a); this.da = before === null ? null : new Set(before);
        const b = this.expr(e.b); this.da = before;
        let t;
        if (a.type === b.type) t = a.type;
        else if (isNum(a.type) && isNum(b.type)) {
          const ua = unb(a.type), ub = unb(b.type);
          if ((ua === 'char' && ub === 'int' && b.const !== undefined && b.const >= 0 && b.const <= 65535) ) t = 'char';
          else if ((ub === 'char' && ua === 'int' && a.const !== undefined && a.const >= 0 && a.const <= 65535)) t = 'char';
          else t = this.promote(a.type, b.type);
        }
        else if (isBool(a.type) && isBool(b.type)) t = 'boolean';
        else if (a.type === 'null' && isRef(b.type)) t = b.type;
        else if (b.type === 'null' && isRef(a.type)) t = a.type;
        else if (isRef(a.type) && isRef(b.type)) t = 'Object';
        else if ((a.type === 'String') !== (b.type === 'String')) t = 'Object';
        else this.fatal(`las dos opciones del operador ? : tienen tipos incompatibles (${a.type} y ${b.type})`, e);
        const cf = c.fn, af = this.compose(a.fn, this.convFn(a.type, t)), bf = this.compose(b.fn, this.convFn(b.type, t));
        return { type: t, fn: f => cf(f) ? af(f) : bf(f), const: c.const !== undefined && a.const !== undefined && b.const !== undefined ? (c.const ? conv(a.const, a.type, t) : conv(b.const, b.type, t)) : undefined };
      }
      case 'assign': return this.assignExpr(e);
      case 'newarr': {
        if (e.init) return this.arrInit(e.init, e.type);
        let bt = e.type; while (isArr(bt)) bt = elemOf(bt);
        this.checkType(bt, e);
        const dims = e.dims.map(d => { const x = this.expr(d); if (!isIntegral(x.type) || unb(x.type) === 'long') this.fatal(`el tamaño del array tiene que ser un int, no ${x.type}`, d); return this.compose(x.fn, this.convFn(x.type, 'int')); });
        const type = e.type;
        return {
          type, fn: f => {
            const sizes = dims.map(d => d(f));
            // Tope de memoria: un array gigante (new int[2000000000]) agotaría la memoria del navegador.
            // Como en Java real, se lanza OutOfMemoryError en vez de reventar la pestaña.
            if (sizes.reduce((p, n) => p * Math.max(n, 1), 1) > 2e7) throw ctx.c.jex('OutOfMemoryError', 'Java heap space');
            const mk = (t, k) => {
              const n = sizes[k]; if (n < 0) throw ctx.c.jex('NegativeArraySizeException', String(n));
              const et = elemOf(t);
              const data = new Array(n);
              for (let i = 0; i < n; i++) data[i] = k + 1 < sizes.length ? mk(et, k + 1) : defVal(et);
              return ctx.c.arr(et, data);
            };
            return mk(type, 0);
          },
        };
      }
      case 'new': return this.newObj(e);
      case 'switchx': return this.switchStmt(e, true);
    }
    this.fatal('expresión no reconocida', e);
  }
  name(e) {
    const ctx = this.ctxRef();
    const v = this.lookupLocal(e.name);
    if (v) {
      if (this.da !== null && !this.da.has(v.slot)) {
        this.err(`la variable ${e.name} podría no haberse inicializado: dale un valor al declararla (por ejemplo ${e.name} = ${v.type === 'String' ? '""' : v.type === 'boolean' ? 'false' : '0'})`, e, e.name.length);
        v.reported = true;
      }
      if (v.reported && this.da !== null) this.da.add(v.slot);
      const slot = v.slot;
      return { type: v.type, fn: f => f[slot], lv: { get: () => null, read: (r) => this.__never, write: null }, local: v, final: v.final ? e.name : null, _slot: slot };
    }
    const fd = this.findField(e.name);
    if (fd) {
      if (!fd.static && this.m && this.m.static !== false) this.fatal(`no se puede usar la variable ${e.name} desde un método static porque no es static: añade static a su declaración`, e, e.name.length);
      const h = fd.holder, n = e.name;
      return { type: fd.type, fn: () => h[n], lv: { get: () => null, read: () => h[n], write: (r, val) => { h[n] = val; } }, final: fd.final ? e.name : null, field: fd };
    }
    if (STATIC[e.name] || this.classes[e.name]) return { type: 'class:' + e.name, fn: () => null, cls: e.name };
    if (NOT_INCLUDED[e.name]) this.fatal(`${NOT_INCLUDED[e.name]} no están incluidas en esta guía`, e);
    const cands = [...this.scopes.flatMap(s => [...s.keys()]), ...Object.keys(this.cls ? this.cls.fields : {}), ...Object.keys(STATIC)];
    const sg = suggest(e.name, cands);
    this.fatal(`no se encuentra la variable ${e.name}` + (sg ? ` — ¿querías decir ${sg}?` : ': declárala antes de usarla (por ejemplo int ' + e.name + ' = 0;)'), e, e.name.length);
  }
  findField(name) { return this.cls && this.cls.fields[name] || null; }
  field(e) {
    const o = this.expr(e.obj);
    if (o.cls) {
      const sc = STATIC[o.cls];
      if (sc) {
        const fd = sc.fields[e.name];
        if (!fd) {
          if (sc.m[e.name]) this.fatal(`${o.cls}.${e.name} es un método: lleva paréntesis ${e.name}(…)`, e);
          const sg = suggest(e.name, [...Object.keys(sc.fields), ...Object.keys(sc.m)]);
          this.fatal(`no se encuentra ${o.cls}.${e.name}` + (sg ? ` — ¿querías decir ${sg}?` : ''), e, e.name.length);
        }
        const v = fd[1];
        if (o.cls === 'System') return { type: fd[0], fn: () => v, stream: v };
        return { type: fd[0], fn: () => v, const: v, final: o.cls + '.' + e.name };
      }
      const cls = this.classes[o.cls];
      const fd = cls.fields[e.name];
      if (!fd) this.fatal(`no se encuentra la variable ${e.name} en la clase ${o.cls}`, e);
      const h = fd.holder, n = e.name;
      return { type: fd.type, fn: () => h[n], lv: { get: () => null, read: () => h[n], write: (r, val) => { h[n] = val; } }, final: fd.final ? e.name : null };
    }
    if (isArr(o.type)) {
      if (e.name === 'length') {
        const of = o.fn, ctx = this.ctxRef();
        return { type: 'int', fn: f => { const a = of(f); if (a === null) throw ctx.c.jex('NullPointerException', 'Cannot read the array length because the array is null'); return a.data.length; }, final: 'length' };
      }
      this.fatal(`un array no tiene ${e.name}: lo único que tiene es length`, e);
    }
    if (o.type === 'String' && e.name === 'length') this.fatal('en un String la longitud se pide con paréntesis: texto.length()', e);
    this.fatal(`no se encuentra ${e.name} en ${o.type}` + (o.type === 'String' ? ' — los String se usan con métodos, como texto.length() o texto.charAt(0)' : ''), e, e.name.length);
  }
  resolve(sigs, argTypes, argConsts, label, node) {
    const cand = [];
    for (const phase of [1, 2]) {
      for (const s of sigs) {
        const ps = s.ptypes || s.params;
        const varargs = ps.length && ps[ps.length - 1].endsWith('...');
        if (!varargs && ps.length !== argTypes.length) continue;
        if (varargs && argTypes.length < ps.length - 1) continue;
        let ok = true;
        for (let i = 0; i < argTypes.length && ok; i++) {
          let p = i >= ps.length - 1 && varargs ? ps[ps.length - 1].slice(0, -3) : ps[i];
          const a = argTypes[i];
          if (p === '*') ok = a !== 'void';
          else if (p === '*[]') ok = isArr(a) || a === 'null';
          else ok = this.assignable(a, p, phase === 2 ? argConsts[i] : undefined, phase === 1);
        }
        if (ok) return s;
      }
    }
    return null;
  }
  call(e) {
    const ctx = this.ctxRef();
    let recv = null, sigs = null, label, recvType = null, user = null;
    if (e.obj === null) {
      const cls = this.cls;
      sigs = cls.methods[e.name]; label = e.name;
      if (!sigs) {
        const all = this.unit.classes.flatMap(c => c.methods.map(m => m.name));
        const sg = suggest(e.name, [...new Set([...Object.keys(cls.methods), 'println', 'print'])]);
        if (e.name === 'println' || e.name === 'print' || e.name === 'printf') this.fatal(`para escribir en pantalla hace falta System.out.${e.name}(…)`, e, e.name.length);
        this.fatal(`no se encuentra el método ${e.name}(…)` + (sg ? ` — ¿querías decir ${sg}?` : all.includes(e.name) ? '' : ': ¿lo has definido dentro de la clase?'), e, e.name.length);
      }
      user = cls;
    } else {
      const o = this.expr(e.obj);
      if (o.cls) {
        if (STATIC[o.cls]) { sigs = STATIC[o.cls].m[e.name]; label = o.cls + '.' + e.name; if (!sigs) { const sg = suggest(e.name, Object.keys(STATIC[o.cls].m)); if (STATIC[o.cls].fields[e.name]) this.fatal(`${o.cls}.${e.name} no es un método: va sin paréntesis`, e); this.fatal(`no existe el método ${o.cls}.${e.name}(…)` + (sg ? ` — ¿querías decir ${sg}?` : ''), e, e.name.length); } }
        else { user = this.classes[o.cls]; sigs = user.methods[e.name]; label = o.cls + '.' + e.name; if (!sigs) this.fatal(`no se encuentra el método ${e.name} en la clase ${o.cls}`, e); }
      } else {
        recv = o; recvType = o.type;
        let table;
        if (o.type === 'PrintStream') table = INSTANCE['PrintStream_' + o.stream];
        else if (isArr(o.type)) { if (e.name === 'length') this.fatal('en un array la longitud va sin paréntesis: array.length', e); table = ARR_M; }
        else if (isExc(o.type)) table = EXC_M;
        else if (prim(o.type)) this.fatal(`un ${o.type} no tiene métodos: ${e.name}(…) no se puede usar con un tipo primitivo`, e, e.name.length);
        else table = INSTANCE[o.type] || OBJ_M;
        sigs = table[e.name] || OBJ_M[e.name];
        label = (o.type === 'PrintStream' ? 'System.' + o.stream : o.type) + '.' + e.name;
        if (!sigs) {
          const sg = suggest(e.name, Object.keys(table));
          this.fatal(`${o.type === 'PrintStream' ? 'System.out' : 'un ' + o.type} no tiene el método ${e.name}(…)` + (sg ? ` — ¿querías decir ${sg}?` : ''), e, e.name.length);
        }
      }
    }
    const args = e.args.map(a => this.expr(a));
    for (let i = 0; i < args.length; i++) if (args[i].type === 'void') this.fatal('este método no devuelve nada (es void): no se puede usar como valor', e.args[i]);
    const at = args.map(a => a.type);
    const s = this.resolve(sigs, at, args.map(a => a.const), label, e);
    if (!s) {
      const want = sigs.map(x => user ? `${e.name}(${x.params.map(p => p.type).join(', ')})` : `${label.split('.').pop()}(${x.params.join(', ').replace(/\*\.\.\./g, '…').replace(/\*/g, 'valor')})`);
      this.fatal(`${label}(…) no acepta (${at.join(', ') || 'nada'}). Formas válidas: ${[...new Set(want)].join(' · ')}`, e, e.name.length);
    }
    if (user) {
      const m = s;
      if (!m.static && this.m.static) this.fatal(`no se puede llamar a ${e.name} desde un método static: añade static a la declaración de ${e.name}`, e, e.name.length);
      for (const t of m.throws) if (isChecked(t)) this.checkThrows(t, e);
      const params = m.params.map(p => p.type);
      const cvs = args.map((a, i) => this.compose(a.fn, this.convFn(a.type, params[i])));
      const n = cvs.length, name = m.name, clsName = m.clsName;
      return {
        type: m.type, fn: f => {
          const vals = new Array(n); for (let i = 0; i < n; i++) vals[i] = cvs[i](f);
          return ctx.c.invoke(m, vals, clsName);
        },
      };
    }
    if (s.throws) this.checkThrows(s.throws, e);
    // conversión de argumentos a los tipos de la firma
    const ps = s.params;
    const varargs = ps.length && ps[ps.length - 1].endsWith('...');
    const cvs = args.map((a, i) => {
      let p = varargs && i >= ps.length - 1 ? ps[ps.length - 1].slice(0, -3) : ps[i];
      if (p === '*' || p === '*[]' || p === 'Object') return a.fn;
      return this.compose(a.fn, this.convFn(a.type, p));
    });
    const argTypesRt = args.map((a, i) => { let p = varargs && i >= ps.length - 1 ? ps[ps.length - 1].slice(0, -3) : ps[i]; return (p === '*' || p === '*[]' || p === 'Object') ? a.type : p; });
    let ret = s.ret;
    if (ret === '@self') ret = recvType; else if (ret === '@arg0') ret = at[0];
    const impl = s.impl, n = cvs.length, rf = recv ? recv.fn : null, rt = recvType;
    const isStrRecv = rt === 'String' || rt === 'StringBuilder' || rt === 'Scanner' || rt === 'BufferedReader' || isArr(rt) || BOX[rt] || isExc(rt) || rt === 'Random' || rt === 'Object';
    const mname = e.name;
    const rname = e.obj && e.obj.k === 'name' ? `"${e.obj.name}"` : 'the value';
    return {
      type: ret, fn: f => {
        const r = rf ? rf(f) : null;
        if (rf && r === null && isStrRecv) throw ctx.c.jex('NullPointerException', `Cannot invoke "${rt}.${mname}()" because ${rname} is null`);
        const vals = new Array(n); for (let i = 0; i < n; i++) vals[i] = cvs[i](f);
        return impl(vals, ctx.c, r, argTypesRt, rt);
      },
    };
  }
  newObj(e) {
    const ctx = this.ctxRef();
    const t = e.type;
    const args = e.args.map(a => this.expr(a));
    const at = args.map(a => a.type);
    const sig = (want) => { const s = this.resolve(want.map(p => S(p, t, null)), at, args.map(a => a.const)); return s; };
    const bad = (forms) => this.fatal(`new ${t}(…) no acepta (${at.join(', ') || 'nada'}). Formas válidas: ${forms}`, e);
    switch (t) {
      case 'Scanner':
        if (!(at.length === 1 && at[0] === 'InputStream')) {
          if (at.length === 1 && at[0] === 'String') { const af = args[0].fn; return { type: 'Scanner', fn: f => { ctx.c.loadString(af(f)); return { kind: 'Scanner' }; } }; }
          bad('new Scanner(System.in)');
        }
        return { type: 'Scanner', fn: () => ({ kind: 'Scanner' }) };
      case 'InputStreamReader':
        if (!(at.length === 1 && at[0] === 'InputStream')) bad('new InputStreamReader(System.in)');
        return { type: 'InputStreamReader', fn: () => ({ kind: 'InputStreamReader' }) };
      case 'BufferedReader':
        if (!(at.length === 1 && at[0] === 'InputStreamReader')) bad('new BufferedReader(new InputStreamReader(System.in))');
        return { type: 'BufferedReader', fn: () => ({ kind: 'BufferedReader' }) };
      case 'StringBuilder': case 'StringBuffer': {
        if (!sig(['', 'String', 'int'])) bad('new StringBuilder() · new StringBuilder("texto")');
        const af = args[0] ? args[0].fn : null, a0 = at[0];
        return { type: 'StringBuilder', fn: f => ({ sb: af && a0 === 'String' ? nn(af(f), ctx.c) : '' }) };
      }
      case 'String': {
        if (!sig(['', 'String', 'char[]', 'char[],int,int'])) bad('new String() · new String("texto") · new String(arrayDeChar)');
        const fs = args.map(a => a.fn), a0 = at[0];
        return { type: 'String', fn: f => { if (!fs.length) return ''; const v = nn(fs[0](f), ctx.c); if (a0 === 'String') return v; let d = v.data; if (fs.length === 3) d = d.slice(fs[1](f), fs[1](f) + fs[2](f)); return d.map(x => String.fromCharCode(x)).join(''); } };
      }
      case 'Random': {
        if (!sig(['', 'long'])) bad('new Random()');
        return { type: 'Random', fn: () => ({ kind: 'Random' }) };
      }
      case 'Object': return { type: 'Object', fn: () => ({ kind: 'java.lang.Object', hash: ctx.c && ctx.c.hash() }) };
    }
    if (BOX[t]) {
      const p = BOX[t];
      if (!sig([p, 'String'])) bad(`new ${t}(${p})`);
      this.warn(`new ${t}(…) está obsoleto: escribe directamente el valor o usa ${t}.valueOf(…)`, e);
      const af = args[0].fn, a0 = at[0];
      return { type: t, fn: f => { const v = af(f); if (a0 === 'String') return p === 'double' ? parseDblJ(v, ctx.c) : parseIntJ(v, ctx.c); return conv(v, a0, p); } };
    }
    if (isExc(t)) {
      if (!sig(['', 'String'])) bad(`new ${t}() · new ${t}("mensaje")`);
      const af = args[0] ? args[0].fn : null;
      return { type: t, fn: f => ({ exc: true, type: t, msg: af ? af(f) : null }) };
    }
    if (this.classes[t]) this.fatal('crear objetos de tus propias clases (new ' + t + '()) es de la parte de objetos, que no está en esta guía', e);
    this.checkType(t, { line: e.tline, col: e.tcol, len: t.length });
    this.fatal(`no se puede crear un ${t} aquí`, e);
  }
  binary(e) {
    const ctx = this.ctxRef();
    const op = e.op;
    if (op === '&&' || op === '||') {
      const a = this.cond(e.l);
      const before = this.daCopy();
      const b = this.cond(e.r);
      this.da = before;
      const af = a.fn, bf = b.fn;
      const cst = a.const !== undefined && b.const !== undefined ? (op === '&&' ? a.const && b.const : a.const || b.const) : undefined;
      return { type: 'boolean', fn: op === '&&' ? f => af(f) && bf(f) : f => af(f) || bf(f), const: cst };
    }
    const a = this.expr(e.l), b = this.expr(e.r);
    const ta = a.type, tb = b.type;
    if (ta === 'void' || tb === 'void') this.fatal('un método void no devuelve nada: no se puede operar con él', ta === 'void' ? e.l : e.r);
    const opNode = { line: e.opLine, col: e.opCol, len: op.length };
    const badOp = () => this.fatal(`el operador '${op}' no se puede usar con ${this.tname(ta)} y ${this.tname(tb)}` + (op === '+' && (isBool(ta) || isBool(tb)) ? '' : (ta === 'String' || tb === 'String') && op !== '+' ? ' (con textos solo funciona +)' : ''), opNode);
    let type, fn, pt;
    const fold = (r) => { if (a.const !== undefined && b.const !== undefined) { try { r.const = r.fn([]); } catch (x) { } } return r; };
    if (op === '+' && (ta === 'String' || tb === 'String')) {
      const af = a.fn, bf = b.fn;
      return fold({ type: 'String', fn: f => jstr(af(f), ta) + jstr(bf(f), tb) });
    }
    if (['+', '-', '*', '/', '%'].includes(op)) {
      if (!isNum(ta) || !isNum(tb)) badOp();
      pt = this.promote(ta, tb);
      const af = this.compose(a.fn, this.convFn(ta, pt)), bf = this.compose(b.fn, this.convFn(tb, pt));
      fn = arith(op, pt, af, bf, ctx);
      return fold({ type: pt, fn });
    }
    if (['<<', '>>', '>>>'].includes(op)) {
      if (!isIntegral(ta) || !isIntegral(tb)) badOp();
      const lt = this.uprom(ta), af = this.compose(a.fn, this.convFn(ta, lt)), bf = this.compose(b.fn, this.convFn(tb, 'int'));
      if (lt === 'long') fn = op === '<<' ? f => BigInt.asIntN(64, af(f) << BigInt(bf(f) & 63)) : op === '>>' ? f => af(f) >> BigInt(bf(f) & 63) : f => BigInt.asIntN(64, BigInt.asUintN(64, af(f)) >> BigInt(bf(f) & 63));
      else fn = op === '<<' ? f => af(f) << bf(f) : op === '>>' ? f => af(f) >> bf(f) : f => (af(f) >>> bf(f)) | 0;
      return fold({ type: lt, fn });
    }
    if (['<', '>', '<=', '>='].includes(op)) {
      if (!isNum(ta) || !isNum(tb)) {
        if (ta === 'String' && tb === 'String') this.fatal(`los textos no se comparan con '${op}': usa texto1.compareTo(texto2) ${op} 0`, opNode);
        badOp();
      }
      pt = this.promote(ta, tb);
      const af = this.compose(a.fn, this.convFn(ta, pt)), bf = this.compose(b.fn, this.convFn(tb, pt));
      fn = op === '<' ? f => af(f) < bf(f) : op === '>' ? f => af(f) > bf(f) : op === '<=' ? f => af(f) <= bf(f) : f => af(f) >= bf(f);
      return fold({ type: 'boolean', fn });
    }
    if (op === '==' || op === '!=') {
      const neg = op === '!=';
      if (isNum(ta) && isNum(tb) && (prim(ta) || prim(tb))) {
        pt = this.promote(ta, tb);
        const af = this.compose(a.fn, this.convFn(ta, pt)), bf = this.compose(b.fn, this.convFn(tb, pt));
        fn = neg ? f => af(f) !== bf(f) : f => af(f) === bf(f);
      } else if (isBool(ta) && isBool(tb)) {
        const af = a.fn, bf = b.fn; fn = neg ? f => af(f) !== bf(f) : f => af(f) === bf(f);
      } else if ((isRef(ta) || ta === 'null') && (isRef(tb) || tb === 'null')) {
        if (ta !== tb && ta !== 'null' && tb !== 'null' && ta !== 'Object' && tb !== 'Object' && !(isExc(ta) && isExc(tb))) this.fatal(`no se pueden comparar ${ta} y ${tb} con '${op}'`, opNode);
        if (ta === 'String' && tb === 'String') {
          this.warn(`los String se comparan con .equals(), no con ${op}: ${op} compara si son el mismo objeto y puede fallar`, opNode);
          // simula la identidad: los textos escritos en el código comparten objeto, los creados al ejecutar no
          const il = this.interned(e.l, a), ir = this.interned(e.r, b);
          const af = a.fn, bf = b.fn;
          fn = f => { const x = af(f), y = bf(f); const eq = x === null || y === null ? x === y : x === y && il() && ir(); return neg ? !eq : eq; };
        } else {
          const af = a.fn, bf = b.fn; fn = neg ? f => af(f) !== bf(f) : f => af(f) === bf(f);
        }
      } else {
        if ((ta === 'String' && tb === 'char') || (ta === 'char' && tb === 'String')) this.fatal(`no se puede comparar un String con un char: el char va con comillas simples 'a' y el String con dobles "a"`, opNode);
        this.fatal(`no se pueden comparar ${this.tname(ta)} y ${this.tname(tb)} con '${op}'`, opNode);
      }
      return fold({ type: 'boolean', fn });
    }
    if (op === '&' || op === '|' || op === '^') {
      if (isBool(ta) && isBool(tb)) {
        const af = a.fn, bf = b.fn;
        fn = op === '&' ? f => { const x = af(f); const y = bf(f); return x && y; } : op === '|' ? f => { const x = af(f); const y = bf(f); return x || y; } : f => af(f) !== bf(f);
        return fold({ type: 'boolean', fn });
      }
      if (!isIntegral(ta) || !isIntegral(tb)) badOp();
      pt = this.promote(ta, tb);
      const af = this.compose(a.fn, this.convFn(ta, pt)), bf = this.compose(b.fn, this.convFn(tb, pt));
      fn = op === '&' ? f => af(f) & bf(f) : op === '|' ? f => af(f) | bf(f) : f => af(f) ^ bf(f);
      return fold({ type: pt, fn });
    }
    badOp();
  }
  assignExpr(e) {
    const ctx = this.ctxRef();
    const tnode = e.target;
    let x;
    // la variable de destino no necesita estar inicializada si es "="
    if (e.op === '=' && tnode.k === 'name') {
      const v = this.lookupLocal(tnode.name);
      if (v) {
        if (v.final && (this.da === null || this.da.has(v.slot))) this.fatal(`no se puede cambiar ${tnode.name}: es una constante (final)`, tnode, tnode.name.length);
        this.lastConst = undefined;
        const val = this.valueInto(e.value, v.type, e.value);
        if (this.da) this.da.add(v.slot);
        if (this.lastConst === undefined) v.allConst = false;
        const slot = v.slot;
        if (e.value.k === 'name' && e.value.name === tnode.name) this.warn(`asignas ${tnode.name} a sí misma: no cambia nada`, e);
        return { type: v.type, fn: f => (f[slot] = val(f)) };
      }
    }
    x = this.expr(tnode);
    if (!x.lv && x._slot === undefined) this.fatal('a la izquierda del = tiene que haber una variable', tnode);
    if (x.final) this.fatal(`no se puede cambiar ${x.final}: es una constante (final)`, tnode);
    if (x.local) x.local.allConst = false;
    const T = x.type;
    let valf;
    if (e.op === '=') valf = this.valueInto(e.value, T, e.value);
    else {
      const op = e.op.slice(0, -1);
      const b = this.expr(e.value);
      if (op === '+' && T === 'String') { const bf = b.fn, tb = b.type; valf = (f, old) => old + jstr(bf(f), tb); }
      else {
        const fake = { k: 'bin', op, l: { k: '_' }, r: e.value };
        if (!isNum(T) || !isNum(b.type)) {
          if (isBool(T) && isBool(b.type) && ['&', '|', '^'].includes(op)) { const bf = b.fn; valf = (f, old) => op === '&' ? old && bf(f) : op === '|' ? old || bf(f) : old !== bf(f); }
          else this.fatal(`el operador '${e.op}' no se puede usar con ${T} y ${b.type}`, { line: e.opLine, col: e.opCol, len: e.op.length });
        } else {
          if (['<<', '>>', '>>>', '&', '|', '^'].includes(op) && (!isIntegral(T) || !isIntegral(b.type))) this.fatal(`el operador '${e.op}' solo se usa con enteros`, { line: e.opLine, col: e.opCol, len: 2 });
          const pt = ['<<', '>>', '>>>'].includes(op) ? this.uprom(T) : this.promote(T, b.type);
          const holder = { v: null };
          const af = () => holder.v;
          const bconv = ['<<', '>>', '>>>'].includes(op) ? this.compose(b.fn, this.convFn(b.type, 'int')) : this.compose(b.fn, this.convFn(b.type, pt));
          let opf;
          if (['+', '-', '*', '/', '%'].includes(op)) opf = arith(op, pt, af, bconv, ctx);
          else if (op === '<<') opf = pt === 'long' ? f => BigInt.asIntN(64, holder.v << BigInt(bconv(f) & 63)) : f => holder.v << bconv(f);
          else if (op === '>>') opf = pt === 'long' ? f => holder.v >> BigInt(bconv(f) & 63) : f => holder.v >> bconv(f);
          else if (op === '>>>') opf = pt === 'long' ? f => BigInt.asIntN(64, BigInt.asUintN(64, holder.v) >> BigInt(bconv(f) & 63)) : f => (holder.v >>> bconv(f)) | 0;
          else opf = op === '&' ? f => holder.v & bconv(f) : op === '|' ? f => holder.v | bconv(f) : f => holder.v ^ bconv(f);
          const up = this.convFn(T, pt), down = this.convFn(pt, T);
          valf = (f, old) => { holder.v = up(old); return down(opf(f)); };
        }
      }
    }
    if (x._slot !== undefined) {
      const slot = x._slot;
      if (e.op === '=') return { type: T, fn: f => (f[slot] = valf(f)) };
      return { type: T, fn: f => (f[slot] = valf(f, f[slot])) };
    }
    const lv = x.lv;
    if (e.op === '=') return { type: T, fn: f => { const r = lv.get(f); const v = valf(f); lv.write(r, v); return v; } };
    return { type: T, fn: f => { const r = lv.get(f); const v = valf(f, lv.read(r)); lv.write(r, v); return v; } };
  }
}
// las variables locales también son "lvalues"
const _expr0 = Compiler.prototype.expr0;
Compiler.prototype.expr0 = function (e, asStmt) {
  const r = _expr0.call(this, e, asStmt);
  if (r && r._slot !== undefined) { const slot = r._slot; r.lv = { get: () => null, read: (ref, f) => undefined, write: null }; r.lv = { get: f => f, read: f => f[slot], write: (f, v) => { f[slot] = v; } }; }
  return r;
};
function arith(op, pt, af, bf, ctx) {
  const z = () => { throw ctx.c.jex('ArithmeticException', '/ by zero'); };
  switch (pt) {
    case 'int':
      switch (op) {
        case '+': return f => (af(f) + bf(f)) | 0;
        case '-': return f => (af(f) - bf(f)) | 0;
        case '*': return f => Math.imul(af(f), bf(f));
        case '/': return f => { const x = af(f), y = bf(f); if (y === 0) z(); return (x / y) | 0; };
        case '%': return f => { const x = af(f), y = bf(f); if (y === 0) z(); return (x % y) | 0; };
      }
    case 'long':
      switch (op) {
        case '+': return f => BigInt.asIntN(64, af(f) + bf(f));
        case '-': return f => BigInt.asIntN(64, af(f) - bf(f));
        case '*': return f => BigInt.asIntN(64, af(f) * bf(f));
        case '/': return f => { const x = af(f), y = bf(f); if (y === 0n) z(); return BigInt.asIntN(64, x / y); };
        case '%': return f => { const x = af(f), y = bf(f); if (y === 0n) z(); return x % y; };
      }
    case 'float':
      switch (op) {
        case '+': return f => Math.fround(af(f) + bf(f));
        case '-': return f => Math.fround(af(f) - bf(f));
        case '*': return f => Math.fround(af(f) * bf(f));
        case '/': return f => Math.fround(af(f) / bf(f));
        case '%': return f => Math.fround(af(f) % bf(f));
      }
    default:
      switch (op) {
        case '+': return f => af(f) + bf(f);
        case '-': return f => af(f) - bf(f);
        case '*': return f => af(f) * bf(f);
        case '/': return f => af(f) / bf(f);
        case '%': return f => af(f) % bf(f);
      }
  }
}

/* ================= Ejecución ================= */
let HASHSEQ = 0x1b6d3586;
class Runtime {
  constructor(prog, opts) {
    this.prog = prog; this.opts = opts;
    this.ops = 0; this.limit = opts.limit || 3e6;
    this.out = []; this.outLen = 0;
    this.io = { buf: '', pos: 0, lines: (opts.input || []).slice(), fetched: 0 };
    this.interactive = !!opts.interactive;
    this.stack = [];
    let seed = (opts.seed || 12345) >>> 0;
    this.rand = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    this.hseq = 0x1b6d3586; this.strIds = new WeakMap();
  }
  hash() { this.hseq = (Math.imul(this.hseq, 1103515245) + 12345) >>> 0; return (this.hseq & 0x7fffffff).toString(16); }
  arr(el, data) { return { arr: true, el, data, sig: arrSig(el), hash: this.hash() }; }
  aget(a, k) {
    if (a === null) throw this.jex('NullPointerException', 'Cannot load from array because it is null');
    if (k < 0 || k >= a.data.length) throw this.jex('ArrayIndexOutOfBoundsException', `Index ${k} out of bounds for length ${a.data.length}`);
    return a.data[k];
  }
  sameStr(x, y) { return x === y && false; }
  tick() { if (++this.ops > this.limit) throw new TooLong('loop'); }
  line(l) { const top = this.stack[this.stack.length - 1]; if (top) top.line = l; if (++this.ops > this.limit) throw new TooLong('loop'); }
  depth() { return this.stack.length; }
  unwind(d) { this.stack.length = d; }
  write(which, s) {
    this.outLen += s.length;
    if (this.outLen > 200000) throw new TooLong('output');
    const last = this.out[this.out.length - 1];
    if (last && last.k === which) last.s += s; else this.out.push({ k: which, s });
  }
  err(s) { this.write('err', s); }
  fetch() {
    const io = this.io;
    if (io.fetched < io.lines.length) {
      const l = io.lines[io.fetched++];
      io.buf += l + '\n';
      const last = this.out[this.out.length - 1];
      if (last && last.k === 'in') last.s += l + '\n'; else this.out.push({ k: 'in', s: l + '\n' });
      return true;
    }
    if (this.interactive) throw new NeedInput();
    return false;
  }
  loadString(s) { this.io.buf += s; }
  jex(type, msg) {
    const e = new JavaEx(type, msg, null);
    e.trace = this.trace();
    return e;
  }
  rethrow(v) { const e = new JavaEx(v.type, v.msg); e.value = v; e.trace = v.trace || this.trace(); if (!v.trace) v.trace = e.trace; return e; }
  trace() { return this.stack.slice().reverse().map(s => `\tat ${s.cls}.${s.name}(${this.prog.file}:${s.line})`).join('\n') + '\n'; }
  invoke(m, vals, clsName) {
    if (this.stack.length > 1800) throw this.jex('StackOverflowError', null);
    const f = new Array(m.nslots);
    for (let i = 0; i < m.slots.length; i++) f[m.slots[i]] = vals[i];
    this.stack.push({ cls: clsName, name: m.name, line: m.line });
    const r = m.fn(f);
    this.stack.pop();
    return r && r.k === RET ? r.v : undefined;
  }
}
const arrSig = el => { let d = '[', t = el; while (isArr(t)) { d += '['; t = elemOf(t); } return d + ({ int: 'I', long: 'J', double: 'D', float: 'F', char: 'C', boolean: 'Z', byte: 'B', short: 'S' }[t] || 'Ljava.lang.' + t + ';'); };

/* ================= API ================= */
function compile(src) {
  let unit;
  try { unit = new Parser(lex(src)).unit(); }
  catch (e) { if (e instanceof CompileError) return { ok: false, errors: [e], warnings: [] }; throw e; }
  const c = new Compiler(unit);
  let main = null;
  try { main = c.run(); }
  catch (e) { if (e instanceof CompileError) c.errors.push(e); else throw e; }
  const errors = c.errors.sort((a, b) => a.line - b.line || a.col - b.col);
  if (!errors.length && !main) {
    const cls = unit.classes[0];
    errors.push(new CompileError('falta el método principal: public static void main(String[] args) { … }', cls ? cls.line : 1, cls ? cls.col : 1, cls ? cls.name.length : 1));
  }
  const pub = unit.classes.find(k => k.mods.has('public'));
  const file = (pub || (main && main.decl) || unit.classes[0] || { name: 'Main' }).name + '.java';
  return { ok: errors.length === 0, errors, warnings: c.warnings, prog: { main, compiler: c, file, unit } };
}
function plain(e) { return { msg: e.message, line: e.line, col: e.col, len: e.len }; }
function run(src, opts) { return execute(compile(src), opts); }
function execute(r, opts) {
  opts = opts || {};
  const res = { errors: r.errors.map(plain), warnings: r.warnings, out: [], status: 'compile-error' };
  if (!r.ok) return res;
  const prog = r.prog;
  const rt = new Runtime(prog, opts);
  prog.compiler.ctxRef().c = rt;
  res.status = 'ok';
  try {
    rt.stack.push({ cls: prog.main.name, name: 'main', line: 1 });
    for (const init of prog.compiler.inits) init(rt);
    rt.stack.pop();
    const mm = prog.main.methods.main.find(m => m.static && m.params.length === 1);
    rt.invoke(mm, [rt.arr('String', (opts.args || []).slice())], prog.main.name);
  } catch (e) {
    if (e instanceof JavaEx) {
      res.status = 'exception';
      res.exception = { type: e.type, msg: e.msg, line: (rt.stack[rt.stack.length - 1] || {}).line };
      rt.write('err', `Exception in thread "main" ${excToString(e)}\n${e.trace || ''}`);
    } else if (e instanceof NeedInput) res.status = 'need-input';
    else if (e instanceof TooLong) { res.status = 'too-long'; res.why = e.why; }
    else if (e instanceof ExitSignal) res.status = 'ok';
    else if (e instanceof RangeError && /string length|array length|allocation/i.test(e.message)) { res.status = 'exception'; res.exception = { type: 'OutOfMemoryError' }; rt.write('err', 'Exception in thread "main" java.lang.OutOfMemoryError: Java heap space\n'); }
    else if (e instanceof RangeError) { res.status = 'exception'; res.exception = { type: 'StackOverflowError' }; rt.write('err', 'Exception in thread "main" java.lang.StackOverflowError\n'); }
    else throw e;
  }
  res.out = rt.out;
  res.inputUsed = rt.io.fetched;
  return res;
}
function outText(out, withInput) { return out.filter(o => withInput || o.k !== 'in').map(o => o.s).join(''); }
function diagnose(src) { const r = compile(src); return { errors: r.errors.map(plain), warnings: r.warnings }; }

const api = { lex, compile, run, execute, diagnose, outText, fmtDouble, fmtFloat, jformat, CompileError, KW, PRIM };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
root.JavaMini = api;
})(typeof self !== 'undefined' ? self : this);
