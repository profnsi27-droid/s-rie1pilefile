/* =====================================================================
   Mini-interpréteur Python (sous-ensemble pédagogique) – exécution pas à pas
   ---------------------------------------------------------------------
   • Tokeniseur avec indentation (INDENT / DEDENT), parseur récursif, évaluateur
     par générateurs JavaScript (chaque instruction peut être "pausée").
   • Gère : def / return / if / elif / else / while / for / break / continue /
     pass / assert / global, affectations (y compris a, b = ... et +=),
     expressions arithmétiques, booléennes, comparaisons, in, listes, tuples,
     indexation, tranches, appels avec arguments nommés.
   • Les structures abstraites Pile et File sont des objets opaques : seules
     les primitives de l'interface choisie (mode "ex1".."ex4") sont disponibles.
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = (global.NSI = global.NSI || {});

  /* ---------------------------- Erreurs ---------------------------- */
  class PyError extends Error {
    constructor(type, msg, line) {
      super(type + ': ' + msg);
      this.pyType = type; this.pyMsg = msg; this.line = line || null;
    }
    toString() { return (this.line ? 'Ligne ' + this.line + ' → ' : '') + this.pyType + ': ' + this.pyMsg; }
  }

  /* --------------------------- Tokeniseur --------------------------- */
  const KEYWORDS = new Set(['def', 'return', 'if', 'elif', 'else', 'while', 'for', 'in', 'not', 'and', 'or',
    'True', 'False', 'None', 'break', 'continue', 'pass', 'is', 'assert', 'global', 'lambda', 'class',
    'import', 'from', 'try', 'except', 'with', 'yield', 'del', 'raise', 'nonlocal', 'finally', 'as']);
  const OPS3 = ['**=', '//=', '...'];
  const OPS2 = ['==', '!=', '<=', '>=', '**', '//', '+=', '-=', '*=', '/=', '%=', '->'];
  const OPS1 = '+-*/%<>=()[]{},:.;';

  function tokenize(src) {
    src = src.replace(/\r\n?/g, '\n').replace(/\t/g, '    ');
    const toks = []; const n = src.length;
    let i = 0, line = 1, depth = 0, atStart = true; const indents = [0];
    const push = (t, v, l) => toks.push({ t, v, line: l || line });
    while (i < n) {
      if (atStart && depth === 0) {
        let col = 0;
        while (i < n && src[i] === ' ') { col++; i++; }
        if (i >= n) break;
        if (src[i] === '\n') { i++; line++; continue; }
        if (src[i] === '#') { while (i < n && src[i] !== '\n') i++; continue; }
        const top = indents[indents.length - 1];
        if (col > top) { indents.push(col); push('indent'); }
        else if (col < top) {
          while (col < indents[indents.length - 1]) { indents.pop(); push('dedent'); }
          if (col !== indents[indents.length - 1])
            throw new PyError('IndentationError', "l'indentation ne correspond à aucun niveau précédent", line);
        }
        atStart = false;
      }
      const c = src[i];
      if (c === '\n') {
        if (depth === 0) { if (toks.length && toks[toks.length - 1].t !== 'nl') push('nl'); atStart = true; }
        line++; i++; continue;
      }
      if (c === ' ') { i++; continue; }
      if (c === '\\' && src[i + 1] === '\n') { i += 2; line++; continue; }
      if (c === '#') { while (i < n && src[i] !== '\n') i++; continue; }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        const m = /^(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/.exec(src.slice(i));
        push('num', parseFloat(m[0])); i += m[0].length; continue;
      }
      if (/[A-Za-z_\u00C0-\u024F]/.test(c)) {
        const m = /^[A-Za-z_\u00C0-\u024F][A-Za-z0-9_\u00C0-\u024F]*/.exec(src.slice(i));
        const w = m[0];
        // préfixes de chaîne f"" / r"" non pris en charge, sauf r
        if ((w === 'r' || w === 'R') && (src[i + 1] === '"' || src[i + 1] === "'")) { i++; continue; }
        if ((w === 'f' || w === 'F') && (src[i + 1] === '"' || src[i + 1] === "'"))
          throw new PyError('SyntaxError', 'les f-strings ne sont pas prises en charge par ce simulateur', line);
        push(KEYWORDS.has(w) ? 'kw' : 'name', w); i += w.length; continue;
      }
      if (c === '"' || c === "'") {
        const startLine = line;
        const triple = src.substr(i, 3) === c + c + c;
        let j = i + (triple ? 3 : 1); let s = '';
        for (;;) {
          if (j >= n) throw new PyError('SyntaxError', 'chaîne de caractères non terminée', startLine);
          const d = src[j];
          if (triple && src.substr(j, 3) === c + c + c) { j += 3; break; }
          if (!triple && d === c) { j++; break; }
          if (!triple && d === '\n') throw new PyError('SyntaxError', 'chaîne de caractères non terminée', startLine);
          if (d === '\\') {
            const e = src[j + 1];
            const map = { n: '\n', t: '\t', '\\': '\\', "'": "'", '"': '"', '\n': '' };
            s += e in map ? map[e] : '\\' + e; if (e === '\n') line++; j += 2; continue;
          }
          if (d === '\n') line++;
          s += d; j++;
        }
        push('str', s, startLine); i = j; continue;
      }
      let op = null;
      if (OPS3.includes(src.substr(i, 3))) op = src.substr(i, 3);
      else if (OPS2.includes(src.substr(i, 2))) op = src.substr(i, 2);
      else if (OPS1.includes(c)) op = c;
      if (op) {
        if ('([{'.includes(op)) depth++;
        if (')]}'.includes(op)) depth = Math.max(0, depth - 1);
        push('op', op); i += op.length; continue;
      }
      if (c === '×') throw new PyError('SyntaxError', "le symbole × n'existe pas en Python : utilisez *", line);
      throw new PyError('SyntaxError', 'caractère invalide « ' + c + ' »', line);
    }
    if (toks.length && toks[toks.length - 1].t !== 'nl') push('nl');
    while (indents.length > 1) { indents.pop(); push('dedent'); }
    push('eof');
    return toks;
  }

  /* ----------------------------- Parseur ----------------------------- */
  function parse(src) {
    const toks = tokenize(src); let p = 0;
    const peek = (k = 0) => toks[p + k];
    const is = (t, v) => { const k = toks[p]; return k.t === t && (v === undefined || k.v === v); };
    const isOp = v => is('op', v); const isKw = v => is('kw', v);
    const next = () => toks[p++];
    const err = (msg, tok) => new PyError('SyntaxError', msg, (tok || toks[p]).line);
    function expect(t, v) {
      if (!is(t, v)) {
        const k = toks[p];
        const got = k.t === 'nl' ? 'fin de ligne' : k.t === 'eof' ? 'fin du programme' : k.t === 'indent' ? 'indentation inattendue' : k.t === 'dedent' ? 'fin de bloc' : '« ' + k.v + ' »';
        throw err((v ? '« ' + v + ' » attendu' : ({name:'un nom',nl:'une fin de ligne'}[t]||t) + ' attendu') + ', trouvé ' + got);
      }
      return next();
    }

    function program() {
      const body = [];
      while (!is('eof')) {
        if (is('nl')) { next(); continue; }
        if (is('indent')) throw new PyError('IndentationError', 'indentation inattendue', peek().line);
        body.push(...statement());
      }
      return body;
    }
    function block() {
      if (is('nl')) {
        next();
        if (!is('indent')) throw new PyError('IndentationError', 'un bloc indenté est attendu après « : »', peek().line);
        next();
        const body = [];
        while (!is('dedent') && !is('eof')) {
          if (is('nl')) { next(); continue; }
          body.push(...statement());
        }
        if (is('dedent')) next();
        return body;
      }
      return simpleLine();
    }
    function statement() {
      const t = peek();
      if (t.t === 'kw') {
        switch (t.v) {
          case 'def': return [defStmt()];
          case 'if': return [ifStmt()];
          case 'while': {
            next(); const test = expr(); expect('op', ':'); const body = block();
            return [{ type: 'while', test, body, line: t.line }];
          }
          case 'for': {
            next(); const target = targetList(); expect('kw', 'in'); const iter = exprList(); expect('op', ':');
            const body = block();
            return [{ type: 'for', target, iter, body, line: t.line }];
          }
          case 'class': case 'import': case 'from': case 'try': case 'with': case 'lambda': case 'yield': case 'raise':
            throw err('« ' + t.v + ' » n\'est pas pris en charge par ce simulateur pédagogique');
        }
      }
      return simpleLine();
    }
    function simpleLine() {
      const out = [simpleStmt()];
      while (isOp(';')) { next(); if (is('nl')) break; out.push(simpleStmt()); }
      if (!is('eof')) {
        if (is('dedent')) return out;
        expect('nl');
      }
      return out;
    }
    function defStmt() {
      const t = next(); const name = expect('name').v; expect('op', '(');
      const params = [];
      while (!isOp(')')) {
        const pn = expect('name').v; let def = null;
        if (isOp('=')) { next(); def = expr(); }
        params.push({ name: pn, def });
        if (!isOp(')')) expect('op', ',');
      }
      expect('op', ')');
      if (isOp('->')) { next(); expr(); }
      expect('op', ':');
      const body = block();
      let doc = null;
      if (body[0] && body[0].type === 'expr' && body[0].value.type === 'str') doc = body[0].value.value;
      return { type: 'def', name, params, body, doc, line: t.line };
    }
    function ifStmt() {
      const t = next(); const test = expr(); expect('op', ':'); const body = block();
      let orelse = [];
      if (isKw('elif')) { orelse = [ifStmt()]; }
      else if (isKw('else')) { next(); expect('op', ':'); orelse = block(); }
      return { type: 'if', test, body, orelse, line: t.line };
    }
    function simpleStmt() {
      const t = peek();
      if (t.t === 'kw') {
        if (t.v === 'return') { next(); const value = (is('nl') || is('eof') || isOp(';') || is('dedent')) ? null : exprList(); return { type: 'return', value, line: t.line }; }
        if (t.v === 'pass') { next(); return { type: 'pass', line: t.line }; }
        if (t.v === 'break') { next(); return { type: 'break', line: t.line }; }
        if (t.v === 'continue') { next(); return { type: 'continue', line: t.line }; }
        if (t.v === 'global') {
          next(); const names = [expect('name').v];
          while (isOp(',')) { next(); names.push(expect('name').v); }
          return { type: 'global', names, line: t.line };
        }
        if (t.v === 'assert') { next(); const test = expr(); let msg = null; if (isOp(',')) { next(); msg = expr(); } return { type: 'assert', test, msg, line: t.line }; }
        if (t.v === 'del') throw err('« del » n\'est pas pris en charge');
      }
      const first = exprList();
      if (isOp('=')) {
        const targets = [first]; let value;
        while (isOp('=')) { next(); value = exprList(); targets.push(value); }
        value = targets.pop();
        targets.forEach(checkTarget);
        return { type: 'assign', targets, value, line: t.line };
      }
      const aug = ['+=', '-=', '*=', '/=', '//=', '%=', '**='];
      if (is('op') && aug.includes(peek().v)) {
        const op = next().v.slice(0, -1); checkTarget(first);
        const value = exprList();
        return { type: 'augassign', target: first, op, value, line: t.line };
      }
      return { type: 'expr', value: first, line: t.line };
    }
    function checkTarget(e) {
      if (e.type === 'name' || e.type === 'index') return;
      if (e.type === 'tuple' || e.type === 'list') { e.items.forEach(checkTarget); return; }
      throw new PyError('SyntaxError', "impossible d'affecter une valeur à cette expression", e.line);
    }
    function targetList() {
      const items = [primary()];
      while (isOp(',')) { next(); items.push(primary()); }
      const tg = items.length === 1 ? items[0] : { type: 'tuple', items, line: items[0].line };
      checkTarget(tg); return tg;
    }
    function exprList() {
      const t = peek(); const first = expr();
      if (!isOp(',')) return first;
      const items = [first];
      while (isOp(',')) {
        next();
        if (is('nl') || is('eof') || isOp('=') || isOp(')') || isOp(':')) break;
        items.push(expr());
      }
      return { type: 'tuple', items, line: t.line };
    }
    function expr() {
      const t = peek();
      if (isKw('lambda')) throw err('« lambda » n\'est pas pris en charge');
      const e = orExpr();
      if (isKw('if')) {
        next(); const test = orExpr(); expect('kw', 'else'); const orelse = expr();
        return { type: 'ifexp', test, body: e, orelse, line: t.line };
      }
      return e;
    }
    function orExpr() {
      let e = andExpr();
      while (isKw('or')) { const t = next(); e = { type: 'bool', op: 'or', left: e, right: andExpr(), line: t.line }; }
      return e;
    }
    function andExpr() {
      let e = notExpr();
      while (isKw('and')) { const t = next(); e = { type: 'bool', op: 'and', left: e, right: notExpr(), line: t.line }; }
      return e;
    }
    function notExpr() {
      if (isKw('not')) { const t = next(); return { type: 'not', operand: notExpr(), line: t.line }; }
      return comparison();
    }
    function comparison() {
      const t = peek(); const first = arith();
      const ops = []; const rest = [];
      for (;;) {
        let op = null;
        if (is('op') && ['<', '>', '==', '!=', '<=', '>='].includes(peek().v)) op = next().v;
        else if (isKw('in')) { next(); op = 'in'; }
        else if (isKw('not') && peek(1).t === 'kw' && peek(1).v === 'in') { next(); next(); op = 'not in'; }
        else if (isKw('is')) { next(); if (isKw('not')) { next(); op = 'is not'; } else op = 'is'; }
        if (!op) break;
        ops.push(op); rest.push(arith());
      }
      if (!ops.length) return first;
      return { type: 'compare', first, ops, rest, line: t.line };
    }
    function arith() {
      let e = term();
      while (isOp('+') || isOp('-')) { const t = next(); e = { type: 'bin', op: t.v, left: e, right: term(), line: t.line }; }
      return e;
    }
    function term() {
      let e = factor();
      while (isOp('*') || isOp('/') || isOp('//') || isOp('%')) { const t = next(); e = { type: 'bin', op: t.v, left: e, right: factor(), line: t.line }; }
      return e;
    }
    function factor() {
      if (isOp('-') || isOp('+')) { const t = next(); return { type: 'unary', op: t.v, operand: factor(), line: t.line }; }
      return power();
    }
    function power() {
      const e = primary();
      if (isOp('**')) { const t = next(); return { type: 'bin', op: '**', left: e, right: factor(), line: t.line }; }
      return e;
    }
    function primary() {
      let e = atom();
      for (;;) {
        if (isOp('(')) {
          const t = next(); const args = []; const kwargs = [];
          while (!isOp(')')) {
            if (is('name') && peek(1).t === 'op' && peek(1).v === '=') {
              const k = next().v; next(); kwargs.push({ name: k, value: expr() });
            } else args.push(expr());
            if (!isOp(')')) expect('op', ',');
          }
          expect('op', ')');
          e = { type: 'call', func: e, args, kwargs, line: t.line };
        } else if (isOp('[')) {
          const t = next();
          let lo = null, hi = null, isSlice = false;
          if (!isOp(':')) lo = expr();
          if (isOp(':')) { isSlice = true; next(); if (!isOp(']')) hi = expr(); }
          expect('op', ']');
          e = isSlice ? { type: 'slice', obj: e, lo, hi, line: t.line } : { type: 'index', obj: e, index: lo, line: t.line };
        } else if (isOp('.')) {
          const t = next(); const name = expect('name').v;
          e = { type: 'attr', obj: e, name, line: t.line };
        } else break;
      }
      return e;
    }
    function atom() {
      const t = peek();
      if (t.t === 'num') { next(); return { type: 'num', value: t.v, line: t.line }; }
      if (t.t === 'str') {
        next(); let s = t.v;
        while (is('str')) s += next().v;
        return { type: 'str', value: s, line: t.line };
      }
      if (t.t === 'name') { next(); return { type: 'name', id: t.v, line: t.line }; }
      if (t.t === 'kw') {
        if (t.v === 'True' || t.v === 'False') { next(); return { type: 'const', value: t.v === 'True', line: t.line }; }
        if (t.v === 'None') { next(); return { type: 'const', value: null, line: t.line }; }
      }
      if (t.t === 'op' && t.v === '(') {
        next();
        if (isOp(')')) { next(); return { type: 'tuple', items: [], line: t.line }; }
        const first = expr();
        if (isOp(')')) { next(); return first; }
        const items = [first];
        while (isOp(',')) { next(); if (isOp(')')) break; items.push(expr()); }
        expect('op', ')');
        return { type: 'tuple', items, line: t.line };
      }
      if (t.t === 'op' && t.v === '[') {
        next(); const items = [];
        if (!isOp(']')) {
          const first = expr();
          if (isKw('for')) {
            next(); const target = targetList(); expect('kw', 'in'); const iter = orExpr();
            let cond = null; if (isKw('if')) { next(); cond = orExpr(); }
            expect('op', ']');
            return { type: 'listcomp', elt: first, target, iter, cond, line: t.line };
          }
          items.push(first);
          while (isOp(',')) { next(); if (isOp(']')) break; items.push(expr()); }
        }
        expect('op', ']');
        return { type: 'list', items, line: t.line };
      }
      if (t.t === 'op' && t.v === '{') throw err('les dictionnaires et ensembles ne sont pas pris en charge par ce simulateur');
      if (t.t === 'nl') throw err('expression incomplète en fin de ligne');
      if (t.t === 'indent') throw new PyError('IndentationError', 'indentation inattendue', t.line);
      throw err('syntaxe invalide près de « ' + (t.v === undefined ? t.t : t.v) + ' »');
    }
    return program();
  }

  /* ---------------------- Valeurs et structures ---------------------- */
  let UID = 0;
  class PyPile { constructor() { this.items = []; this.uid = ++UID; } }   // items[i] = {v, id} ; dernier = sommet
  class PyFile { constructor() { this.items = []; this.uid = ++UID; } }   // items[0] = tête
  class PyRange { constructor(a, b, s) { this.start = a; this.stop = b; this.step = s; } }
  function tuple(arr) { Object.defineProperty(arr, '__tuple', { value: true }); return arr; }
  const isTuple = v => Array.isArray(v) && v.__tuple === true;

  function typeName(v) {
    if (v === null) return 'NoneType';
    if (typeof v === 'boolean') return 'bool';
    if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
    if (typeof v === 'string') return 'str';
    if (isTuple(v)) return 'tuple';
    if (Array.isArray(v)) return 'list';
    if (v instanceof PyPile) return 'Pile';
    if (v instanceof PyFile) return 'File';
    if (v instanceof PyRange) return 'range';
    if (v && v.kind === 'func') return 'function';
    if (v && v.kind === 'builtin') return 'builtin_function';
    return 'object';
  }
  function reprStr(s) {
    const q = s.includes("'") && !s.includes('"') ? '"' : "'";
    let out = '';
    for (const ch of s) {
      if (ch === '\\') out += '\\\\'; else if (ch === '\n') out += '\\n'; else if (ch === '\t') out += '\\t';
      else if (ch === q) out += '\\' + q; else out += ch;
    }
    return q + out + q;
  }
  function repr(v, seen) {
    if (v === null || v === undefined) return 'None';
    if (v === true) return 'True'; if (v === false) return 'False';
    if (typeof v === 'number') {
      if (v === Infinity) return 'inf'; if (v === -Infinity) return '-inf'; if (Number.isNaN(v)) return 'nan';
      return String(v);
    }
    if (typeof v === 'string') return reprStr(v);
    seen = seen || new Set();
    if (Array.isArray(v)) {
      if (seen.has(v)) return isTuple(v) ? '(...)' : '[...]';
      seen.add(v);
      const inner = v.map(x => repr(x, seen)).join(', ');
      seen.delete(v);
      return isTuple(v) ? '(' + inner + (v.length === 1 ? ',' : '') + ')' : '[' + inner + ']';
    }
    if (v instanceof PyPile) return 'Pile([' + v.items.map(e => repr(e.v, seen)).join(', ') + '] ← sommet)';
    if (v instanceof PyFile) return 'File(enfilement → ' + v.items.slice().reverse().map(e => repr(e.v, seen)).join(' ') + ' → défilement)';
    if (v instanceof PyRange) return 'range(' + v.start + ', ' + v.stop + (v.step !== 1 ? ', ' + v.step : '') + ')';
    if (v.kind === 'func') return '<function ' + v.name + '>';
    if (v.kind === 'builtin') return '<primitive ' + v.name + '>';
    if (v.kind === 'method') return '<méthode ' + v.name + '>';
    return '<objet>';
  }
  const str = v => (typeof v === 'string' ? v : repr(v));
  function truthy(v) {
    if (v === null || v === false || v === 0 || v === '') return false;
    if (Array.isArray(v)) return v.length > 0;
    if (v instanceof PyRange) return rangeLen(v) > 0;
    return true;
  }
  function rangeLen(r) { const n = Math.ceil((r.stop - r.start) / r.step); return Math.max(0, n); }
  function eq(a, b) {
    if (Array.isArray(a) && Array.isArray(b)) {
      if (isTuple(a) !== isTuple(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (!eq(a[i], b[i])) return false;
      return true;
    }
    if (typeof a === 'boolean' && typeof b === 'number') return (a ? 1 : 0) === b;
    if (typeof b === 'boolean' && typeof a === 'number') return (b ? 1 : 0) === a;
    return a === b;
  }

  /* --------------------------- Évaluateur ---------------------------- */
  class Interpreter {
    constructor(opts) {
      opts = opts || {};
      this.mode = opts.mode || 'ex4';
      this.maxSteps = opts.maxSteps || 300000;
      this.out = opts.onPrint || (() => {});
      this.onOp = opts.onOp || (() => {});
      this.steps = 0; this.line = 0; this.depth = 0;
      this.lastPopped = null;
      this.globals = Object.create(null);
      this.globalFrame = { name: '<module>', vars: this.globals, line: 0, isGlobal: true, globalsDecl: new Set() };
      this.callStack = [this.globalFrame];
      this.builtins = makeBuiltins(this);
    }
    error(type, msg) { return new PyError(type, msg, this.line); }
    tick() {
      if (++this.steps > this.maxSteps)
        throw this.error('TimeoutError', "trop d'étapes exécutées (" + this.maxSteps + ") : boucle infinie probable (condition d'arrêt jamais atteinte ?)");
    }
    lookup(name, frame) {
      if (!frame.isGlobal && name in frame.vars) return frame.vars[name];
      if (name in this.globals) return this.globals[name];
      if (name in this.builtins) return this.builtins[name];
      if (!frame.isGlobal && frame.declared && frame.declared.has(name))
        throw this.error('UnboundLocalError', "la variable locale « " + name + " » est utilisée avant d'avoir reçu une valeur");
      throw this.error('NameError', "le nom « " + name + " » n'est pas défini" + hintFor(name, this.mode));
    }
    setVar(name, v, frame) {
      if (frame.isGlobal || (frame.globalsDecl && frame.globalsDecl.has(name))) this.globals[name] = v;
      else frame.vars[name] = v;
    }

    *run(src) {
      const ast = parse(src);
      const sig = yield* this.execBlock(ast, this.globalFrame);
      if (sig && sig.k === 'return') throw new PyError('SyntaxError', "« return » en dehors d'une fonction", sig.line);
      if (sig && (sig.k === 'break' || sig.k === 'continue')) throw new PyError('SyntaxError', "« " + sig.k + " » en dehors d'une boucle", sig.line);
      yield { type: 'end', line: this.line, frame: this.globalFrame };
    }
    *execBlock(stmts, frame) {
      for (const s of stmts) {
        const sig = yield* this.execStmt(s, frame);
        if (sig) return sig;
      }
      return null;
    }
    *execStmt(s, frame) {
      this.tick(); this.line = s.line; frame.line = s.line;
      switch (s.type) {
        case 'expr': {
          const v = yield* this.eval(s.value, frame);
          yield { type: 'line', line: s.line, frame, info: s.value.type === 'call' && v !== null && v !== undefined ? 'valeur renvoyée (ignorée) : ' + repr(v) : null };
          return null;
        }
        case 'assign': {
          const v = yield* this.eval(s.value, frame);
          for (const tg of s.targets) yield* this.assign(tg, v, frame);
          yield { type: 'line', line: s.line, frame };
          return null;
        }
        case 'augassign': {
          const cur = yield* this.eval(s.target, frame);
          const rhs = yield* this.eval(s.value, frame);
          const v = this.binop(s.op, cur, rhs);
          yield* this.assign(s.target, v, frame);
          yield { type: 'line', line: s.line, frame };
          return null;
        }
        case 'def': {
          const defaults = [];
          for (const pr of s.params) defaults.push(pr.def ? yield* this.eval(pr.def, frame) : undefined);
          const fn = { kind: 'func', name: s.name, params: s.params.map(x => x.name), defaults, body: s.body, line: s.line, doc: s.doc, declared: collectAssigned(s.body, s.params.map(x => x.name)) };
          this.setVar(s.name, fn, frame);
          yield { type: 'line', line: s.line, frame, info: 'définition de la fonction ' + s.name };
          return null;
        }
        case 'return': {
          const v = s.value ? yield* this.eval(s.value, frame) : null;
          yield { type: 'line', line: s.line, frame, info: 'renvoie ' + repr(v) };
          return { k: 'return', v, line: s.line };
        }
        case 'if': {
          const c = truthy(yield* this.eval(s.test, frame));
          yield { type: 'line', line: s.line, frame, info: 'condition ' + (c ? 'vraie (True)' : 'fausse (False)') };
          if (c) return yield* this.execBlock(s.body, frame);
          return yield* this.execBlock(s.orelse, frame);
        }
        case 'while': {
          for (;;) {
            this.tick(); this.line = s.line; frame.line = s.line;
            const c = truthy(yield* this.eval(s.test, frame));
            yield { type: 'line', line: s.line, frame, info: 'condition de boucle ' + (c ? 'vraie : on (re)fait un tour' : 'fausse : on sort de la boucle') };
            if (!c) break;
            const sig = yield* this.execBlock(s.body, frame);
            if (sig) { if (sig.k === 'break') break; if (sig.k === 'continue') continue; return sig; }
          }
          return null;
        }
        case 'for': {
          const it = yield* this.eval(s.iter, frame);
          const seq = this.iterate(it);
          for (const v of seq) {
            this.tick(); this.line = s.line; frame.line = s.line;
            yield* this.assign(s.target, v, frame);
            yield { type: 'line', line: s.line, frame, info: 'nouveau tour de boucle' };
            const sig = yield* this.execBlock(s.body, frame);
            if (sig) { if (sig.k === 'break') break; if (sig.k === 'continue') continue; return sig; }
          }
          this.line = s.line;
          yield { type: 'line', line: s.line, frame, info: 'fin de la boucle for' };
          return null;
        }
        case 'pass': yield { type: 'line', line: s.line, frame }; return null;
        case 'break': return { k: 'break', line: s.line };
        case 'continue': return { k: 'continue', line: s.line };
        case 'global': s.names.forEach(n => frame.globalsDecl.add(n)); return null;
        case 'assert': {
          const c = truthy(yield* this.eval(s.test, frame));
          if (!c) throw this.error('AssertionError', s.msg ? str(yield* this.eval(s.msg, frame)) : 'assertion fausse');
          yield { type: 'line', line: s.line, frame }; return null;
        }
      }
      throw this.error('SyntaxError', 'instruction inconnue');
    }
    *assign(tg, v, frame) {
      if (tg.type === 'name') { this.setVar(tg.id, v, frame); return; }
      if (tg.type === 'index') {
        const obj = yield* this.eval(tg.obj, frame); const idx = yield* this.eval(tg.index, frame);
        if (isTuple(obj)) throw this.error('TypeError', "un tuple ne peut pas être modifié (non mutable)");
        if (obj instanceof PyPile || obj instanceof PyFile) throw this.error('TypeError', "on ne peut pas modifier directement une " + typeName(obj) + " : utilisez les primitives de l'interface");
        if (!Array.isArray(obj)) throw this.error('TypeError', "l'objet de type " + typeName(obj) + " ne supporte pas l'affectation par indice");
        obj[this.normIndex(obj, idx)] = v; return;
      }
      if (tg.type === 'tuple' || tg.type === 'list') {
        const vals = this.iterate(v);
        if (vals.length !== tg.items.length) throw this.error('ValueError', 'nombre de valeurs à dépaqueter incorrect (attendu ' + tg.items.length + ', obtenu ' + vals.length + ')');
        for (let i = 0; i < vals.length; i++) yield* this.assign(tg.items[i], vals[i], frame);
      }
    }
    normIndex(seq, idx) {
      if (typeof idx === 'boolean') idx = idx ? 1 : 0;
      if (typeof idx !== 'number' || !Number.isInteger(idx)) throw this.error('TypeError', 'les indices doivent être des entiers, pas ' + typeName(idx));
      const n = seq.length; const i = idx < 0 ? idx + n : idx;
      if (i < 0 || i >= n) throw this.error('IndexError', "indice " + idx + " hors limites (longueur " + n + ")");
      return i;
    }
    iterate(v) {
      if (Array.isArray(v)) return v.slice();
      if (typeof v === 'string') return Array.from(v);
      if (v instanceof PyRange) {
        const n = rangeLen(v); if (n > 1e6) throw this.error('MemoryError', 'range trop grand pour le simulateur');
        const out = []; for (let k = 0; k < n; k++) out.push(v.start + k * v.step); return out;
      }
      if (v instanceof PyPile || v instanceof PyFile) throw this.error('TypeError', "on ne peut pas parcourir une " + typeName(v) + " avec for : seules les primitives de l'interface sont autorisées");
      throw this.error('TypeError', "l'objet de type " + typeName(v) + " n'est pas itérable");
    }
    binop(op, a, b) {
      const num = x => typeof x === 'number' || typeof x === 'boolean';
      const bad = () => this.error('TypeError', "opération « " + op + " » impossible entre " + typeName(a) + " et " + typeName(b));
      switch (op) {
        case '+':
          if (num(a) && num(b)) return a + b;
          if (typeof a === 'string' && typeof b === 'string') return a + b;
          if (Array.isArray(a) && Array.isArray(b) && isTuple(a) === isTuple(b)) { const r = a.concat(b); return isTuple(a) ? tuple(r) : r; }
          throw bad();
        case '-': if (num(a) && num(b)) return a - b; throw bad();
        case '*':
          if (num(a) && num(b)) return a * b;
          if (typeof a === 'string' && Number.isInteger(b)) return b > 0 ? a.repeat(b) : '';
          if (typeof b === 'string' && Number.isInteger(a)) return a > 0 ? b.repeat(a) : '';
          if (Array.isArray(a) && Number.isInteger(b)) { let r = []; for (let k = 0; k < b; k++) r = r.concat(a); return r; }
          throw bad();
        case '/': if (num(a) && num(b)) { if (+b === 0) throw this.error('ZeroDivisionError', 'division par zéro'); return a / b; } throw bad();
        case '//': if (num(a) && num(b)) { if (+b === 0) throw this.error('ZeroDivisionError', 'division entière par zéro'); return Math.floor(a / b); } throw bad();
        case '%':
          if (num(a) && num(b)) { if (+b === 0) throw this.error('ZeroDivisionError', 'modulo par zéro'); return ((a % b) + b) % b; }
          throw bad();
        case '**': if (num(a) && num(b)) return Math.pow(a, b); throw bad();
      }
      throw bad();
    }
    compare(op, a, b) {
      switch (op) {
        case '==': return eq(a, b);
        case '!=': return !eq(a, b);
        case 'is': return a === b || (a === null && b === null);
        case 'is not': return !(a === b || (a === null && b === null));
        case 'in': case 'not in': {
          let r;
          if (typeof b === 'string') { if (typeof a !== 'string') throw this.error('TypeError', "« in » sur une chaîne attend une chaîne"); r = b.includes(a); }
          else r = this.iterate(b).some(x => eq(x, a));
          return op === 'in' ? r : !r;
        }
      }
      const okNum = x => typeof x === 'number' || typeof x === 'boolean';
      if (!((okNum(a) && okNum(b)) || (typeof a === 'string' && typeof b === 'string')))
        throw this.error('TypeError', "comparaison « " + op + " » impossible entre " + typeName(a) + " et " + typeName(b));
      switch (op) { case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; }
    }
    *eval(e, frame) {
      switch (e.type) {
        case 'num': return e.value;
        case 'str': return e.value;
        case 'const': return e.value;
        case 'name': return this.lookup(e.id, frame);
        case 'tuple': { const r = []; for (const x of e.items) r.push(yield* this.eval(x, frame)); return tuple(r); }
        case 'list': { const r = []; for (const x of e.items) r.push(yield* this.eval(x, frame)); return r; }
        case 'listcomp': {
          const seq = this.iterate(yield* this.eval(e.iter, frame)); const r = [];
          for (const v of seq) {
            yield* this.assign(e.target, v, frame);
            if (e.cond && !truthy(yield* this.eval(e.cond, frame))) continue;
            r.push(yield* this.eval(e.elt, frame));
          }
          return r;
        }
        case 'bool': {
          const l = yield* this.eval(e.left, frame);
          if (e.op === 'and') return truthy(l) ? yield* this.eval(e.right, frame) : l;
          return truthy(l) ? l : yield* this.eval(e.right, frame);
        }
        case 'not': return !truthy(yield* this.eval(e.operand, frame));
        case 'ifexp': return truthy(yield* this.eval(e.test, frame)) ? yield* this.eval(e.body, frame) : yield* this.eval(e.orelse, frame);
        case 'compare': {
          let left = yield* this.eval(e.first, frame);
          for (let k = 0; k < e.ops.length; k++) {
            const right = yield* this.eval(e.rest[k], frame);
            if (!this.compare(e.ops[k], left, right)) return false;
            left = right;
          }
          return true;
        }
        case 'bin': {
          const a = yield* this.eval(e.left, frame); const b = yield* this.eval(e.right, frame);
          this.line = e.line || this.line;
          return this.binop(e.op, a, b);
        }
        case 'unary': {
          const v = yield* this.eval(e.operand, frame);
          if (typeof v !== 'number' && typeof v !== 'boolean') throw this.error('TypeError', "opérateur unaire « " + e.op + " » impossible sur " + typeName(v));
          return e.op === '-' ? -v : +v;
        }
        case 'index': {
          const obj = yield* this.eval(e.obj, frame); const idx = yield* this.eval(e.index, frame);
          if (Array.isArray(obj) || typeof obj === 'string') return obj[this.normIndex(obj, idx)];
          if (obj instanceof PyPile || obj instanceof PyFile)
            throw this.error('TypeError', "on ne peut pas accéder à un élément d'une " + typeName(obj) + " par son indice : interface abstraite (utilisez depiler / defiler)");
          throw this.error('TypeError', "l'objet de type " + typeName(obj) + " n'est pas indiçable");
        }
        case 'slice': {
          const obj = yield* this.eval(e.obj, frame);
          if (!(Array.isArray(obj) || typeof obj === 'string')) throw this.error('TypeError', "tranche impossible sur " + typeName(obj));
          const n = obj.length;
          const norm = (x, d) => { if (x === null) return d; x = x < 0 ? x + n : x; return Math.min(Math.max(x, 0), n); };
          const lo = norm(e.lo ? yield* this.eval(e.lo, frame) : null, 0);
          const hi = norm(e.hi ? yield* this.eval(e.hi, frame) : null, n);
          const r = obj.slice(lo, Math.max(lo, hi));
          return isTuple(obj) ? tuple(r) : r;
        }
        case 'attr': {
          const obj = yield* this.eval(e.obj, frame);
          return this.getAttr(obj, e.name);
        }
        case 'call': {
          const fn = yield* this.eval(e.func, frame);
          const args = []; for (const a of e.args) args.push(yield* this.eval(a, frame));
          const kwargs = {}; for (const k of e.kwargs) kwargs[k.name] = yield* this.eval(k.value, frame);
          this.line = e.line;
          return yield* this.call(fn, args, kwargs, e);
        }
      }
      throw this.error('SyntaxError', 'expression non prise en charge');
    }
    getAttr(obj, name) {
      const self = this;
      const m = (fname, f) => ({ kind: 'method', name: fname, fn: f });
      if (Array.isArray(obj) && !isTuple(obj)) {
        const methods = {
          append: x => { obj.push(x); return null; },
          pop: (i) => { if (!obj.length) throw self.error('IndexError', 'pop sur une liste vide'); if (i === undefined) return obj.pop(); return obj.splice(self.normIndex(obj, i), 1)[0]; },
          insert: (i, x) => { let k = i < 0 ? Math.max(0, obj.length + i) : Math.min(i, obj.length); obj.splice(k, 0, x); return null; },
          remove: x => { const k = obj.findIndex(y => eq(y, x)); if (k < 0) throw self.error('ValueError', 'list.remove(x) : x absent de la liste'); obj.splice(k, 1); return null; },
          index: x => { const k = obj.findIndex(y => eq(y, x)); if (k < 0) throw self.error('ValueError', repr(x) + " n'est pas dans la liste"); return k; },
          count: x => obj.filter(y => eq(y, x)).length,
          reverse: () => { obj.reverse(); return null; },
          extend: it => { obj.push(...self.iterate(it)); return null; },
          copy: () => obj.slice(),
          sort: () => { obj.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)); return null; },
          clear: () => { obj.length = 0; return null; },
        };
        if (name in methods) return m(name, methods[name]);
      }
      if (typeof obj === 'string') {
        const methods = {
          upper: () => obj.toUpperCase(), lower: () => obj.toLowerCase(), strip: () => obj.trim(),
          split: (sep) => (sep === undefined || sep === null ? obj.trim().split(/\s+/).filter(Boolean) : obj.split(sep)),
          join: (it) => self.iterate(it).map(str).join(obj),
          replace: (a, b) => obj.split(a).join(b),
          count: (x) => obj.split(x).length - 1,
          startswith: (x) => obj.startsWith(x), endswith: (x) => obj.endsWith(x),
        };
        if (name in methods) return m(name, methods[name]);
      }
      if (obj instanceof PyPile || obj instanceof PyFile)
        throw this.error('AttributeError', "une " + typeName(obj) + " n'a pas d'attribut « " + name + " » : c'est une structure abstraite, on ne la manipule qu'avec les primitives de l'interface");
      throw this.error('AttributeError', "l'objet de type " + typeName(obj) + " n'a pas d'attribut « " + name + " »");
    }
    *call(fn, args, kwargs, node) {
      if (!fn || typeof fn !== 'object') throw this.error('TypeError', "l'objet de type " + typeName(fn) + " n'est pas appelable");
      if (fn.kind === 'builtin' || fn.kind === 'method') {
        if (Object.keys(kwargs).length && !fn.kw) throw this.error('TypeError', fn.name + '() ne prend pas d\'argument nommé');
        const r = fn.kw ? fn.fn(args, kwargs) : fn.fn(...args);
        return r === undefined ? null : r;
      }
      if (fn.kind !== 'func') throw this.error('TypeError', "l'objet n'est pas appelable");
      const vars = Object.create(null);
      const np = fn.params.length;
      if (args.length > np) throw this.error('TypeError', fn.name + '() prend ' + np + ' argument(s) mais ' + args.length + ' ont été donnés');
      for (let k = 0; k < np; k++) {
        const pn = fn.params[k];
        if (k < args.length) { if (pn in kwargs) throw this.error('TypeError', fn.name + "() a reçu plusieurs valeurs pour l'argument « " + pn + " »"); vars[pn] = args[k]; }
        else if (pn in kwargs) vars[pn] = kwargs[pn];
        else if (fn.defaults[k] !== undefined) vars[pn] = fn.defaults[k];
        else throw this.error('TypeError', fn.name + "() : il manque l'argument « " + pn + " »");
      }
      for (const k in kwargs) if (!fn.params.includes(k)) throw this.error('TypeError', fn.name + "() a reçu un argument inattendu « " + k + " »");
      if (++this.depth > 150) throw this.error('RecursionError', 'trop d\'appels imbriqués (récursion infinie ?)');
      const frame = { name: fn.name, vars, line: fn.line, isGlobal: false, globalsDecl: new Set(), declared: fn.declared, callLine: this.line };
      this.callStack.push(frame);
      const callerLine = this.line;
      yield { type: 'call', line: fn.line, frame, info: 'appel de ' + fn.name + '(' + args.map(a => repr(a)).join(', ') + ')' };
      let sig;
      try { sig = yield* this.execBlock(fn.body, frame); }
      finally { this.callStack.pop(); this.depth--; }
      if (sig && (sig.k === 'break' || sig.k === 'continue')) throw new PyError('SyntaxError', "« " + sig.k + " » en dehors d'une boucle", sig.line);
      const v = sig && sig.k === 'return' ? sig.v : null;
      this.line = callerLine;
      yield { type: 'return', line: callerLine, frame: this.callStack[this.callStack.length - 1], info: fn.name + ' renvoie ' + repr(v) };
      return v;
    }
  }

  function collectAssigned(body, params) {
    const s = new Set(params);
    const walkT = t => { if (t.type === 'name') s.add(t.id); else if (t.type === 'tuple' || t.type === 'list') t.items.forEach(walkT); };
    const walk = st => {
      for (const x of st) {
        if (x.type === 'assign') x.targets.forEach(walkT);
        else if (x.type === 'augassign') walkT(x.target);
        else if (x.type === 'for') { walkT(x.target); walk(x.body); }
        else if (x.type === 'while') walk(x.body);
        else if (x.type === 'if') { walk(x.body); walk(x.orelse); }
        else if (x.type === 'def') s.add(x.name);
      }
    };
    walk(body); return s;
  }

  function hintFor(name, mode) {
    const where = { creer_pile_vide: ['ex2', 'ex4'], creer_file_vide: ['ex2'], enfiler: ['ex2'], defiler: ['ex2'], pile_vide: ['ex1', 'ex3'], est_vide: ['ex2', 'ex3', 'ex4'] };
    if (where[name]) return " dans l'interface de cet exercice (primitive des exercices " + where[name].map(m => m.slice(2)).join(', ') + ')';
    return '';
  }

  /* ----------------------- Primitives et built-ins ----------------------- */
  function makeBuiltins(I) {
    const B = Object.create(null);
    const def = (name, fn, kw) => { B[name] = { kind: 'builtin', name, fn, kw: !!kw }; };
    const needPile = (p, f) => { if (!(p instanceof PyPile)) throw I.error('TypeError', f + '() attend une Pile, reçu ' + typeName(p)); };
    const needFile = (p, f) => { if (!(p instanceof PyFile)) throw I.error('TypeError', f + '() attend une File, reçu ' + typeName(p)); };
    const arity = (f, args, n) => { if (args.length !== n) throw I.error('TypeError', f + '() prend ' + n + ' argument(s), ' + args.length + ' donné(s)'); };
    let ITEM = 0;
    const entryFor = v => {
      const lp = I.lastPopped;
      if (lp && lp.v === v && !lp.used) { lp.used = true; return { v, id: lp.id }; }
      return { v, id: 'e' + (++ITEM) };
    };
    const P = {
      creer_pile_vide: (...a) => { arity('creer_pile_vide', a, 0); const p = new PyPile(); I.onOp('creer_pile_vide()', p); return p; },
      empiler: (...a) => { arity('empiler', a, 2); needPile(a[0], 'empiler'); a[0].items.push(entryFor(a[1])); I.onOp('empiler(' + repr(a[1]) + ')', a[0]); return null; },
      depiler: (...a) => {
        arity('depiler', a, 1); needPile(a[0], 'depiler');
        if (!a[0].items.length) throw I.error('IndexError', 'depiler sur une pile vide (il faut tester la vacuité avant de dépiler)');
        const e = a[0].items.pop(); I.lastPopped = { v: e.v, id: e.id, used: false }; I.onOp('depiler → ' + repr(e.v), a[0]); return e.v;
      },
      est_vide: (...a) => {
        arity('est_vide', a, 1);
        if (!(a[0] instanceof PyPile || a[0] instanceof PyFile)) throw I.error('TypeError', 'est_vide() attend une Pile ou une File, reçu ' + typeName(a[0]));
        return a[0].items.length === 0;
      },
      creer_file_vide: (...a) => { arity('creer_file_vide', a, 0); return new PyFile(); },
      enfiler: (...a) => { arity('enfiler', a, 2); needFile(a[0], 'enfiler'); a[0].items.push(entryFor(a[1])); I.onOp('enfiler(' + repr(a[1]) + ')', a[0]); return null; },
      defiler: (...a) => {
        arity('defiler', a, 1); needFile(a[0], 'defiler');
        if (!a[0].items.length) throw I.error('IndexError', 'defiler sur une file vide');
        const e = a[0].items.shift(); I.lastPopped = { v: e.v, id: e.id, used: false }; I.onOp('defiler → ' + repr(e.v), a[0]); return e.v;
      },
    };
    const mode = I.mode;
    const use = names => names.forEach(n => def(n, P[n]));
    if (mode === 'ex1') {
      use(['empiler', 'depiler']);
      def('pile_vide', (...a) => { arity('pile_vide', a, 1); needPile(a[0], 'pile_vide'); return a[0].items.length === 0; });
    } else if (mode === 'ex3') {
      use(['empiler', 'depiler', 'est_vide']);
      def('pile_vide', (...a) => { arity('pile_vide', a, 0); return new PyPile(); });
      def('multiplication', (...a) => {
        arity('multiplication', a, 1); needPile(a[0], 'multiplication');
        const x = P.depiler(a[0]); const y = P.depiler(a[0]); I.lastPopped = null; P.empiler(a[0], I.binop('*', y, x)); return null;
      });
    } else if (mode === 'ex2') {
      use(['creer_pile_vide', 'est_vide', 'empiler', 'depiler', 'creer_file_vide', 'enfiler', 'defiler']);
    } else {
      use(['creer_pile_vide', 'est_vide', 'empiler', 'depiler']);
    }
    // ---- outils de test de la plateforme (pas des primitives du sujet) ----
    def('pile_depuis_liste', (...a) => { arity('pile_depuis_liste', a, 1); const p = new PyPile(); I.iterate(a[0]).forEach(v => p.items.push({ v, id: 'e' + (++ITEM) })); return p; });
    def('etat_pile', (...a) => { needPile(a[0], 'etat_pile'); return a[0].items.map(e => e.v); });
    if (mode === 'ex2') {
      def('file_depuis_liste', (...a) => { arity('file_depuis_liste', a, 1); const f = new PyFile(); I.iterate(a[0]).forEach(v => f.items.push({ v, id: 'e' + (++ITEM) })); return f; });
      def('etat_file', (...a) => { needFile(a[0], 'etat_file'); return a[0].items.map(e => e.v); });
    }
    // ---- fonctions Python usuelles ----
    def('print', (args, kw) => { const sep = 'sep' in kw ? str(kw.sep) : ' '; const end = 'end' in kw ? str(kw.end) : '\n'; I.out(args.map(str).join(sep) + end); return null; }, true);
    def('len', x => {
      if (x instanceof PyPile || x instanceof PyFile) throw I.error('TypeError', "len() n'est pas autorisé sur une " + typeName(x) + " (interface abstraite) : comptez les éléments avec les primitives");
      if (Array.isArray(x) || typeof x === 'string') return x.length;
      if (x instanceof PyRange) return rangeLen(x);
      throw I.error('TypeError', "len() impossible sur " + typeName(x));
    });
    def('range', (...a) => {
      a.forEach(x => { if (!Number.isInteger(x)) throw I.error('TypeError', 'range() attend des entiers'); });
      if (a.length === 1) return new PyRange(0, a[0], 1);
      if (a.length === 2) return new PyRange(a[0], a[1], 1);
      if (a.length === 3) { if (a[2] === 0) throw I.error('ValueError', 'le pas de range() ne peut pas être 0'); return new PyRange(a[0], a[1], a[2]); }
      throw I.error('TypeError', 'range() attend 1 à 3 arguments');
    });
    def('int', (x) => { if (typeof x === 'string') { const v = parseInt(x, 10); if (Number.isNaN(v) || !/^\s*[-+]?\d+\s*$/.test(x)) throw I.error('ValueError', 'conversion en entier impossible : ' + repr(x)); return v; } return Math.trunc(+x); });
    def('float', x => +x);
    def('str', x => (x === undefined ? '' : str(x)));
    def('bool', x => truthy(x));
    def('abs', x => Math.abs(x));
    def('round', (x, n) => (n === undefined ? Math.round(x) : Math.round(x * 10 ** n) / 10 ** n));
    def('list', x => (x === undefined ? [] : I.iterate(x)));
    def('sum', x => I.iterate(x).reduce((s, v) => s + v, 0));
    def('max', (...a) => { const s = a.length === 1 ? I.iterate(a[0]) : a; if (!s.length) throw I.error('ValueError', 'max() sur une séquence vide'); return s.reduce((m, v) => (I.compare('>', v, m) ? v : m)); });
    def('min', (...a) => { const s = a.length === 1 ? I.iterate(a[0]) : a; if (!s.length) throw I.error('ValueError', 'min() sur une séquence vide'); return s.reduce((m, v) => (I.compare('<', v, m) ? v : m)); });
    def('sorted', x => I.iterate(x).sort((a, b) => (I.compare('<', a, b) ? -1 : I.compare('>', a, b) ? 1 : 0)));
    def('type', x => '<class \'' + typeName(x) + '\'>');
    return B;
  }

  /* -------------------------- API publique -------------------------- */
  /** Crée une exécution pas à pas. step() renvoie {event, done, error}. */
  function createRun(src, opts) {
    const output = [];
    const ops = [];
    const I = new Interpreter(Object.assign({}, opts, {
      onPrint: s => { output.push(s); if (opts && opts.onPrint) opts.onPrint(s); },
      onOp: (desc, target) => ops.push({ desc, target, line: I.line, step: I.steps }),
    }));
    let gen = null; let done = false; let error = null; let last = null;
    try { parse(src); gen = I.run(src); } catch (e) { error = normalizeError(e, I); done = true; }
    return {
      interp: I, output, ops,
      get done() { return done; }, get error() { return error; }, get last() { return last; },
      step() {
        if (done) return { done: true, error, event: last };
        try {
          const r = gen.next();
          if (r.done) { done = true; return { done: true, event: last }; }
          last = r.value;
          if (r.value.type === 'end') done = true;
          return { done, event: r.value };
        } catch (e) { error = normalizeError(e, I); done = true; return { done: true, error, event: last }; }
      },
    };
  }
  function normalizeError(e, I) {
    if (e instanceof PyError) { if (!e.line) e.line = I.line; return e; }
    if (e instanceof RangeError) return new PyError('RecursionError', 'pile d\'appels JavaScript dépassée (récursion trop profonde)', I.line);
    return new PyError('InternalError', String(e && e.message || e), I.line);
  }
  function runAll(src, opts) {
    const r = createRun(src, opts);
    let guard = 0;
    while (!r.done && guard++ < 5e6) r.step();
    return { output: r.output.join(''), error: r.error, interp: r.interp, ops: r.ops };
  }
  /** Évalue une expression dans le contexte global d'une exécution terminée. */
  function evalIn(interp, exprSrc) {
    const ast = parse(exprSrc);
    if (ast.length !== 1 || ast[0].type !== 'expr') throw new PyError('SyntaxError', 'expression attendue');
    const g = interp.eval(ast[0].value, interp.globalFrame);
    let r; do { r = g.next(); } while (!r.done);
    return r.value;
  }

  NSI.Py = { tokenize, parse, createRun, runAll, evalIn, repr, str, typeName, PyError, PyPile, PyFile, isTuple };
  if (typeof module !== 'undefined' && module.exports) module.exports = NSI.Py;
})(typeof window !== 'undefined' ? window : globalThis);
