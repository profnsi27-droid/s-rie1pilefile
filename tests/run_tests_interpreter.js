// Exécute les MÊMES tests (python/tests_spec.json) avec le mini-interpréteur JavaScript du site
// et vérifie qu'il produit exactement les mêmes résultats que CPython.
const fs = require('fs'); const path = require('path');
const Py = require('../js/python/interpreter.js');
const PY = path.join(__dirname, '..', 'python');
const spec = JSON.parse(fs.readFileSync(path.join(PY, 'tests_spec.json'), 'utf8'));
const read = f => fs.readFileSync(path.join(PY, f), 'utf8');
let ok = 0, ko = 0;
for (const t of spec) {
  let src = t.files.map(read).join('\n') + '\n' +
    t.setup.replace(/exec_fichier\('([^']+)'\)/g, (_, f) => read(f));
  const r = Py.runAll(src, { mode: t.mode });
  let good = !r.error; const msgs = [];
  if (r.error) msgs.push('ERREUR ' + r.error.toString());
  else {
    for (const [expr, exp] of t.checks) {
      let got;
      try { got = Py.repr(Py.evalIn(r.interp, expr)); } catch (e) { got = 'EXC ' + e; }
      if (got !== exp) { good = false; msgs.push(`${expr} -> ${got} (attendu ${exp})`); }
    }
    if (t.stdout !== undefined && r.output !== t.stdout) { good = false; msgs.push('stdout ' + JSON.stringify(r.output)); }
  }
  good ? ok++ : ko++;
  console.log((good ? 'OK    ' : 'ÉCHEC ') + t.id + (msgs.length ? '\n      ' + msgs.join('\n      ') : ''));
}
// Tests d'erreurs pédagogiques
const errs = [
  ['ex4', 'P = creer_pile_vide()\ndepiler(P)', 'IndexError'],
  ['ex4', 'P = creer_pile_vide()\nP.append(3)', 'AttributeError'],
  ['ex4', 'P = creer_pile_vide()\nlen(P)', 'TypeError'],
  ['ex4', 'x = 1\nwhile x > 0:\n    x = x + 1', 'TimeoutError'],
  ['ex4', 'def f(:\n  pass', 'SyntaxError'],
  ['ex4', 'if True:\nprint(1)', 'IndentationError'],
  ['ex4', 'print(y)', 'NameError'],
  ['ex1', 'p = creer_pile_vide()', 'NameError'],
  ['ex4', 'P = creer_pile_vide()\nP[0]', 'TypeError'],
];
for (const [mode, src, type] of errs) {
  const r = Py.runAll(src, { mode, maxSteps: 5000 });
  const good = r.error && r.error.pyType === type;
  good ? ok++ : ko++;
  console.log((good ? 'OK    ' : 'ÉCHEC ') + 'erreur attendue ' + type + ' : ' + (r.error ? r.error.toString() : 'aucune'));
}
// divers
const misc = Py.runAll('a, b = 1, 2\nl = [x * 2 for x in range(4) if x != 2]\nprint(a + b, l, (1,), "it\'s", 7 // 2, -7 % 3, 2 ** 3)\nt = (3, 4)\nprint(t[0], t[-1], l[1:3], max(3, 9, 2), "ab" in "cab")', { mode: 'ex4' });
const expMisc = "3 [0, 2, 6] (1,) it's 3 2 8\n3 4 [2, 6] 9 True\n";
(misc.output === expMisc && !misc.error) ? ok++ : ko++;
console.log((misc.output === expMisc ? 'OK    ' : 'ÉCHEC ') + 'divers : ' + JSON.stringify(misc.output) + (misc.error ? misc.error : ''));
console.log(`\n${ok} test(s) réussis, ${ko} échec(s) — mini-interpréteur JS`);
process.exit(ko ? 1 : 0);
