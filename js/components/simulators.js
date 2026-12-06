/* =====================================================================
   Simulateurs indépendants :
   A. Pile LIFO   B. File FIFO   C. Exécution Python pas à pas
   + exécution des tests du PDF (NSI.runTest)
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U; const Py = NSI.Py;

  /* --------------------------- Tests du PDF --------------------------- */
  NSI.runTest = function (test, userCode) {
    const read = f => NSI.CODES[f.replace(/\.py$/, '')] || '';
    const base = userCode !== undefined ? userCode : test.files.map(read).join('\n');
    const src = base + '\n' + test.setup.replace(/exec_fichier\('([^']+)'\)/g, (_, f) => read(f));
    const r = Py.runAll(src, { mode: test.mode, maxSteps: 400000 });
    const details = [];
    if (!r.error) {
      test.checks.forEach(([expr, exp]) => {
        let got; try { got = Py.repr(Py.evalIn(r.interp, expr)); } catch (e) { got = 'Erreur : ' + e.toString(); }
        details.push({ expr, exp, got, ok: got === exp });
      });
      if (test.stdout !== undefined && userCode === undefined) details.push({ expr: 'affichage (print)', exp: JSON.stringify(test.stdout), got: JSON.stringify(r.output), ok: r.output === test.stdout });
    }
    return { ok: !r.error && details.every(d => d.ok), details, error: r.error, output: r.output };
  };
  NSI.testReportHtml = function (res, test) {
    let h = '<div class="callout ' + (res.ok ? 'vert' : 'rouge') + '" style="margin-top:10px"><b>' + (res.ok ? '✔ Tous les tests passent' : '✘ Échec des tests') + '</b>';
    if (res.error) h += '<p class="mono" style="color:#8d1f1f">' + U.esc(res.error.toString()) + '</p>';
    if (test && test.setup) h += '<p style="font-size:13px;margin:4px 0">Situation testée (exemple du PDF) :</p>' + U.codeBlock(test.setup, { nonum: true });
    h += '<ul class="err-list" style="margin-top:6px">' + res.details.map(d => '<li class="' + (d.ok ? 'ok' : '') + '"><span><code>' + U.esc(d.expr) + '</code> → <code>' + U.esc(d.got) + '</code>' + (d.ok ? '' : ' (attendu <code>' + U.esc(d.exp) + '</code>)') + '</span></li>').join('') + '</ul>';
    return h + '<p class="src-note">Exécuté dans le navigateur par le mini-interpréteur Python de la plateforme. Ces mêmes tests sont validés avec CPython (dossier <code>tests/</code>).</p></div>';
  };

  /* ---------------------- A. Simulateur de pile ---------------------- */
  NSI.simPile = function (host) {
    host.innerHTML = '<div class="sim-panel"><div class="sim-stage"><div data-scene style="flex:1"></div><div class="sim-msg" data-msg></div></div>' +
      '<div class="sim-ctrl"><label for="spv">Valeur à empiler</label><div style="display:flex;gap:8px"><input id="spv" class="inp" data-v value="A" maxlength="8"><button class="btn orange" data-a="push">empiler(p, v)</button></div>' +
      '<div class="btn-row"><button class="btn primary" data-a="pop">depiler(p)</button><button class="btn" data-a="top">Observer le sommet</button><button class="btn" data-a="empty">est_vide(p)</button><button class="btn" data-a="reset">' + U.icon('reset') + 'Recommencer</button></div>' +
      '<label>Journal des opérations</label><div class="sim-log" data-log></div>' +
      '<div class="callout" style="margin:0;font-size:13.5px"><b>LIFO</b>Le dernier élément empilé est toujours le premier dépilé. Observez l\'ordre dans « Éléments dépilés ».</div></div></div>';
    const sc = new NSI.Scene(U.$('[data-scene]', host)); let t; let auto = 0;
    const msg = (h, c) => { const m = U.$('[data-msg]', host); m.className = 'sim-msg ' + (c || ''); m.innerHTML = h; };
    const log = (h, c) => { const l = U.$('[data-log]', host); l.insertAdjacentHTML('beforeend', '<div class="' + (c || '') + '">' + U.esc(h) + '</div>'); l.scrollTop = l.scrollHeight; };
    const draw = a => sc.render(t.snapshot(), a);
    const nextVal = () => { auto++; U.$('[data-v]', host).value = String.fromCharCode(65 + auto % 26); };
    function reset() { t = new NSI.Tracer([{ id: 'p', type: 'stack', label: 'p', items: [], opts: { cap: 7, minW: 140 } }, { id: 'out', type: 'out', label: 'Éléments dépilés (ordre de sortie)', items: [] }]); auto = 0; U.$('[data-v]', host).value = 'A'; draw(false); U.$('[data-log]', host).innerHTML = ''; msg('Pile vide. Saisissez une valeur et cliquez sur <b>empiler</b>.'); }
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; t.clearMarks(); t.hl([]);
      if (a === 'reset') return reset();
      if (a === 'push') {
        const v = U.$('[data-v]', host).value.trim(); if (!v) return msg('Saisissez une valeur.', 'ko');
        if (t.items('p').length >= 7) return msg('Démonstration limitée à 7 éléments.', 'ko');
        const it = t.push('p', t.mk(v, { cls: 'new' })); draw(); it.cls = ''; msg('<code>empiler(p, ' + U.esc(v) + ')</code> : « ' + U.esc(v) + ' » est placé <b>au sommet</b>.', 'ok'); log('empiler(p, ' + v + ')', 'ok'); nextVal();
      } else if (a === 'pop') {
        if (!t.items('p').length) { msg('<b>Erreur</b> : on ne peut pas dépiler une pile vide. Il faut tester <code>est_vide(p)</code> avant.', 'ko'); log('depiler(p) → ERREUR : pile vide', 'ko'); return; }
        const it = t.pop('p'); t.push('out', it); draw(); msg('<code>depiler(p)</code> renvoie « ' + U.esc(it.v) + ' », le dernier élément empilé, et le retire.', 'ok'); log('depiler(p) → ' + it.v, 'info');
      } else if (a === 'top') {
        const n = t.items('p').length; if (!n) { msg('La pile est vide : pas de sommet.', 'ko'); return; }
        t.mark('p', n - 1, 'mark'); t.hl(['p']); draw(); msg('Le sommet est « ' + U.esc(t.items('p')[n - 1].v) + ' ». Observer le sommet ne modifie pas la pile (comme la fonction <code>top</code> de l\'exercice 3).'); log('sommet = ' + t.items('p')[n - 1].v);
      } else if (a === 'empty') {
        const v = t.items('p').length === 0; msg('<code>est_vide(p)</code> renvoie <b>' + (v ? 'True' : 'False') + '</b>.'); log('est_vide(p) → ' + (v ? 'True' : 'False'));
      }
    });
    U.$('[data-v]', host).addEventListener('keydown', e => { if (e.key === 'Enter') U.$('[data-a="push"]', host).click(); });
    reset();
  };

  /* ---------------------- B. Simulateur de file ---------------------- */
  NSI.simFile = function (host) {
    host.innerHTML = '<div class="sim-panel"><div class="sim-stage"><div data-scene style="flex:1"></div><div class="sim-msg" data-msg></div></div>' +
      '<div class="sim-ctrl"><label for="sfv">Valeur à enfiler</label><div style="display:flex;gap:8px"><input id="sfv" class="inp" data-v value="A" maxlength="8"><button class="btn orange" data-a="push">enfiler(f, v)</button></div>' +
      '<div class="btn-row"><button class="btn primary" data-a="pop">defiler(f)</button><button class="btn" data-a="head">Voir tête et queue</button><button class="btn" data-a="empty">est_vide(f)</button><button class="btn" data-a="reset">' + U.icon('reset') + 'Recommencer</button></div>' +
      '<label>Journal des opérations</label><div class="sim-log" data-log></div>' +
      '<div class="callout" style="margin:0;font-size:13.5px"><b>FIFO</b>On enfile en queue (à gauche) et on défile en tête (à droite) : l\'ordre de sortie est l\'ordre d\'arrivée.</div></div></div>';
    const sc = new NSI.Scene(U.$('[data-scene]', host)); let t; let auto = 0;
    const msg = (h, c) => { const m = U.$('[data-msg]', host); m.className = 'sim-msg ' + (c || ''); m.innerHTML = h; };
    const log = (h, c) => { const l = U.$('[data-log]', host); l.insertAdjacentHTML('beforeend', '<div class="' + (c || '') + '">' + U.esc(h) + '</div>'); l.scrollTop = l.scrollHeight; };
    const draw = a => sc.render(t.snapshot(), a);
    function reset() { t = new NSI.Tracer([{ id: 'f', type: 'queue', label: 'f', items: [], opts: { minW: 320 } }, 'break', { id: 'in', type: 'out', label: 'Ordre d\'arrivée', items: [] }, { id: 'out', type: 'out', label: 'Ordre de sortie', items: [] }]); auto = 0; U.$('[data-v]', host).value = 'A'; draw(false); U.$('[data-log]', host).innerHTML = ''; msg('File vide. Enfilez des valeurs, puis défilez-les.'); }
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; t.clearMarks(); t.hl([]);
      if (a === 'reset') return reset();
      const q = t.items('f');
      if (a === 'push') {
        const v = U.$('[data-v]', host).value.trim(); if (!v) return msg('Saisissez une valeur.', 'ko');
        if (q.length >= 7) return msg('Démonstration limitée à 7 éléments.', 'ko');
        const it = t.push('f', t.mk(v, { cls: 'new' })); t.push('in', t.mk(v)); draw(); it.cls = '';
        msg('<code>enfiler(f, ' + U.esc(v) + ')</code> : « ' + U.esc(v) + ' » se place <b>en queue</b>, derrière les éléments déjà présents.', 'ok'); log('enfiler(f, ' + v + ')', 'ok');
        auto++; U.$('[data-v]', host).value = String.fromCharCode(65 + auto % 26);
      } else if (a === 'pop') {
        if (!q.length) { msg('<b>Erreur</b> : on ne peut pas défiler une file vide.', 'ko'); log('defiler(f) → ERREUR : file vide', 'ko'); return; }
        const it = t.shift('f'); t.push('out', it); draw(); msg('<code>defiler(f)</code> renvoie « ' + U.esc(it.v) + ' », l\'élément <b>en tête</b> (le plus ancien), et le retire.', 'ok'); log('defiler(f) → ' + it.v, 'info');
      } else if (a === 'head') {
        if (!q.length) { msg('La file est vide : ni tête ni queue.', 'ko'); return; }
        t.mark('f', 0, 'mark'); if (q.length > 1) t.mark('f', q.length - 1, 'ok'); draw(); msg('Tête (prochaine sortie, encadrée en orange) : « ' + U.esc(q[0].v) + ' ». Queue (dernière arrivée, encadrée en vert) : « ' + U.esc(q[q.length - 1].v) + ' ».'); log('tête = ' + q[0].v + ', queue = ' + q[q.length - 1].v);
      } else if (a === 'empty') {
        const v = !q.length; msg('<code>est_vide(f)</code> renvoie <b>' + (v ? 'True' : 'False') + '</b>.'); log('est_vide(f) → ' + (v ? 'True' : 'False'));
      }
    });
    U.$('[data-v]', host).addEventListener('keydown', e => { if (e.key === 'Enter') U.$('[data-a="push"]', host).click(); });
    reset();
  };

  /* ------------------ C. Simulateur d'exécution Python ------------------ */
  function presets() {
    const C = NSI.CODES;
    const F2 = '# Schéma du sujet : enfilement → "rouge" "vert" "jaune" "rouge" "jaune" → défilement\n# Le premier enfilé (la tête) est le "jaune" de droite :\nF = file_depuis_liste(["jaune", "rouge", "jaune", "vert", "rouge"])\n';
    const P4 = '# Pile du sujet : 4 au sommet, 8 à la base (on empile 8, 5, 2 puis 4)\nP = pile_depuis_liste([8, 5, 2, 4])\n';
    const ex1 = C.ex1_q4a + '\n\n' + C.ex1_q4b + '\n\n' + C.ex1_q4c;
    return [
      { g: 'Exercice 1', id: 'ex1-q2', label: 'Q2 · ajouter(lst, proc)', mode: 'ex1', tests: ['ex1-q2'], code: C.ex1_q2 + '\n\n\nlst = ["ps1", "ps2"]\najouter(lst, "ps3")\nprint(lst)' },
      { g: 'Exercice 1', id: 'ex1-q3', label: 'Q3 · séquence du sujet (vérification)', mode: 'ex1', tests: ['ex1-q3'], code: ex1 + '\n\n\n' + C.ex1_q3_verif },
      { g: 'Exercice 1', id: 'ex1-q4', label: 'Q4 · est_vide, enfiler, defiler', mode: 'ex1', tests: ['ex1-q4a', 'ex1-q4b', 'ex1-q4c'], code: ex1 + '\n\n\nfile = (pile_depuis_liste([]), pile_depuis_liste([]))\nprint(est_vide(file))\nenfiler(file, "A")\nenfiler(file, "B")\nenfiler(file, "C")\nprint(defiler(file))\nenfiler(file, "D")\nprint(defiler(file))\nprint(est_vide(file))' },
      { g: 'Exercice 2', id: 'ex2-q1a', label: 'Q1a · transfert file → pile', mode: 'ex2', tests: ['ex2-q1a'], code: F2 + '\n' + C.ex2_q1a + '\n\nprint(P)\nprint(F)' },
      { g: 'Exercice 2', id: 'ex2-q1b', label: 'Q1b · taille_file(F)', mode: 'ex2', tests: ['ex2-q1b'], code: C.ex2_q1b + '\n\n\n' + F2 + 'print(taille_file(F))\nprint(F)' },
      { g: 'Exercice 2', id: 'ex2-q2', label: 'Q2 · former_pile(F)', mode: 'ex2', tests: ['ex2-q2'], code: C.ex2_q2 + '\n\n\n' + F2 + 'P = former_pile(F)\nprint(P)' },
      { g: 'Exercice 2', id: 'ex2-q3', label: 'Q3 · nb_elements(F, elt)', mode: 'ex2', tests: ['ex2-q3'], code: C.ex2_q3 + '\n\n\n' + F2 + 'print(nb_elements(F, "rouge"))\nprint(nb_elements(F, "vert"))\nprint(F)' },
      { g: 'Exercice 2', id: 'ex2-q4', label: 'Q4 · verifier_contenu', mode: 'ex2', tests: ['ex2-q4'], code: C.ex2_q3 + '\n\n\n' + C.ex2_q4 + '\n\n\n' + F2 + 'print(verifier_contenu(F, 2, 1, 2))\nprint(verifier_contenu(F, 1, 2, 2))' },
      { g: 'Exercice 3', id: 'ex3-q1', label: 'Q1 · évaluation de 12 4 5 × +', mode: 'ex3', tests: ['ex3-q1'], code: C.ex3_q1_verif },
      { g: 'Exercice 3', id: 'ex3-q2', label: 'Q2 · top(p1)', mode: 'ex3', tests: ['ex3-q2'], code: C.ex3_q2 + '\n\n\n# p1 du sujet : 25 au sommet, puis 3, puis 7\np1 = pile_vide()\nempiler(p1, 7)\nempiler(p1, 3)\nempiler(p1, 25)\ntemp = top(p1)\nprint(temp)\nprint(p1)' },
      { g: 'Exercice 3', id: 'ex3-q3', label: 'Q3 · addition(p)', mode: 'ex3', tests: ['ex3-q3'], code: C.ex3_q3 + '\n\n\np = pile_vide()\nempiler(p, 7)\nempiler(p, 3)\nempiler(p, 25)\naddition(p)\nprint(p)' },
      { g: 'Exercice 3', id: 'ex3-q4', label: 'Q4 · calcul de (3+5)×7', mode: 'ex3', tests: ['ex3-q4'], code: C.ex3_q3 + '\n\n\n# multiplication(p) est fournie par le sujet (déjà disponible)\n' + C.ex3_q4 + '\nprint(p)' },
      { g: 'Exercice 4', id: 'ex4-q1', label: 'Q1 · transfert P → Q', mode: 'ex4', tests: ['ex4-q1'], code: P4 + '\n' + C.ex4_q1 + '\n\nprint(Q)\nprint(P)' },
      { g: 'Exercice 4', id: 'ex4-q21', label: 'Q2.1 · hauteur_pile(P)', mode: 'ex4', tests: ['ex4-q21'], code: C.ex4_q21 + '\n\n\n' + P4 + 'print(hauteur_pile(P))\nprint(P)' },
      { g: 'Exercice 4', id: 'ex4-q22', label: 'Q2.2 · max_pile(P, i)', mode: 'ex4', tests: ['ex4-q22'], code: C.ex4_q22 + '\n\n\n' + P4 + 'print(max_pile(P, 2))\nprint(max_pile(P, 4))\nprint(P)' },
      { g: 'Exercice 4', id: 'ex4-q3', label: 'Q3 · retourner(P, j)', mode: 'ex4', tests: ['ex4-q3'], code: C.ex4_q3 + '\n\n\n' + P4 + 'retourner(P, 3)\nprint(P)' },
      { g: 'Exercice 4', id: 'ex4-q4', label: 'Q4 · tri_crepes(P)', mode: 'ex4', tests: ['ex4-q4'], code: C.ex4_q21 + '\n\n\n' + C.ex4_q22 + '\n\n\n' + C.ex4_q3 + '\n\n\n' + C.ex4_q4 + '\n\n\n# Exemple 1 du sujet : 6 au sommet, puis 3, 9, 5\nP = pile_depuis_liste([5, 9, 3, 6])\ntri_crepes(P)\nprint(P)' },
      { g: 'Erreurs classiques', id: 'err-vide', label: 'Dépiler une pile vide', mode: 'ex4', tests: [], code: 'P = creer_pile_vide()\nempiler(P, 1)\nx = depiler(P)\ny = depiler(P)   # erreur : la pile est vide' },
      { g: 'Erreurs classiques', id: 'err-len', label: 'Utiliser len() sur une pile (interdit)', mode: 'ex4', tests: [], code: 'P = pile_depuis_liste([8, 5, 2, 4])\nprint(len(P))   # interdit par l\'interface abstraite' },
      { g: 'Erreurs classiques', id: 'err-boucle', label: 'Boucle infinie (oubli de x = depiler(Q))', mode: 'ex4', tests: [], code: 'def hauteur_pile(P):\n    Q = creer_pile_vide()\n    n = 0\n    while not(est_vide(P)):\n        n = n + 1\n        x = depiler(P)\n        empiler(Q, x)\n    while not(est_vide(Q)):\n        empiler(P, x)      # oubli de x = depiler(Q) : Q ne se vide jamais\n    return n\n\nP = pile_depuis_liste([8, 5, 2, 4])\nprint(hauteur_pile(P))' },
    ];
  }
  NSI.pyPresets = presets;

  NSI.simPython = function (host, presetId) {
    const PR = presets();
    const groups = [...new Set(PR.map(p => p.g))];
    const opts = groups.map(g => '<optgroup label="' + g + '">' + PR.filter(p => p.g === g).map(p => '<option value="' + p.id + '">' + p.label + '</option>').join('') + '</optgroup>').join('');
    host.innerHTML = '<div class="py-ide"><div class="py-left">' +
      '<div class="py-toolbar"><select class="inp" data-preset aria-label="Exemple">' + opts + '</select>' +
      '<select class="inp" data-mode style="max-width:200px" aria-label="Interface"><option value="ex1">Interface exercice 1</option><option value="ex2">Interface exercice 2</option><option value="ex3">Interface exercice 3</option><option value="ex4">Interface exercice 4</option></select></div>' +
      '<div class="py-toolbar" style="padding-top:0"><button class="btn orange" data-a="run">' + U.icon('play') + 'Exécuter tout</button><button class="btn dark" data-a="step">' + U.icon('step') + 'Pas à pas</button><button class="btn dark" data-a="anim">' + U.icon('ff') + '<span>Animer</span></button><button class="btn dark" data-a="reset">' + U.icon('reset') + 'Réinitialiser</button><button class="btn dark" data-a="tests">' + U.icon('test') + 'Tests du PDF</button></div>' +
      '<div class="py-editor"><div class="gutter" data-gutter></div><textarea spellcheck="false" data-ed aria-label="Code Python"></textarea><div data-view style="display:none"></div></div>' +
      '<div class="py-status" data-prims></div>' +
      '</div><div class="py-right"><div class="py-status" data-status>Prêt.</div>' +
      '<h4>Piles et files en mémoire</h4><div class="py-viz"><div data-scene></div></div>' +
      '<h4>Variables</h4><div class="py-vars" data-vars><span class="empty-note">Aucune variable pour l\'instant.</span></div>' +
      '<h4>Sortie (print, résultats, erreurs)</h4><div class="py-out" data-out></div></div></div>';
    const ed = U.$('[data-ed]', host), gut = U.$('[data-gutter]', host), view = U.$('[data-view]', host);
    const sc = new NSI.Scene(U.$('[data-scene]', host), { duration: 500 });
    let run = null, timer = null, prevVals = {};
    const PRIMS = { ex1: 'empiler(p, e) · depiler(p) · pile_vide(p) [teste la vacuité]', ex2: 'creer_pile_vide() · creer_file_vide() · est_vide(s) · empiler · depiler · enfiler · defiler', ex3: 'pile_vide() [crée une pile] · empiler · depiler · est_vide · multiplication (fournie)', ex4: 'creer_pile_vide() · est_vide(P) · empiler(P, e) · depiler(P)' };
    const out = (h, c) => { const o = U.$('[data-out]', host); o.insertAdjacentHTML('beforeend', c ? '<span class="' + c + '">' + h + '</span>' : h); o.scrollTop = o.scrollHeight; };
    const status = h => { U.$('[data-status]', host).innerHTML = h; };
    function syncGutter() { const n = ed.value.split('\n').length; gut.innerHTML = Array.from({ length: n }, (_, k) => '<div>' + (k + 1) + '</div>').join(''); gut.scrollTop = ed.scrollTop; }
    ed.addEventListener('input', () => { syncGutter(); stopRun(); });
    ed.addEventListener('scroll', () => { gut.scrollTop = ed.scrollTop; });
    ed.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ed.selectionStart; ed.setRangeText('    ', s, ed.selectionEnd, 'end'); syncGutter(); }
      if (e.key === 'Enter') { const s = ed.selectionStart; const line = ed.value.slice(0, s).split('\n').pop(); let ind = (line.match(/^ */) || [''])[0]; if (/:\s*$/.test(line)) ind += '    '; e.preventDefault(); ed.setRangeText('\n' + ind, s, ed.selectionEnd, 'end'); syncGutter(); }
    });
    function load(id) {
      const p = PR.find(x => x.id === id) || PR[0];
      U.$('[data-preset]', host).value = p.id; U.$('[data-mode]', host).value = p.mode;
      ed.value = p.code; syncGutter(); stopRun(); resetOutput();
      U.$('[data-prims]', host).innerHTML = '<b>Primitives disponibles :</b> ' + PRIMS[p.mode] + ' <span style="color:#8a94a6">· outils de test : pile_depuis_liste, file_depuis_liste</span>';
      U.$('[data-a="tests"]', host).disabled = !p.tests.length;
    }
    function resetOutput() { U.$('[data-out]', host).innerHTML = ''; U.$('[data-vars]', host).innerHTML = '<span class="empty-note">Aucune variable pour l\'instant.</span>'; sc.render({ structs: [] }, false); status('Prêt. Choisissez « Exécuter tout », « Pas à pas » ou « Animer ».'); prevVals = {}; }
    function stopRun() { clearTimeout(timer); timer = null; run = null; view.style.display = 'none'; ed.style.display = ''; gut.style.display = ''; const b = U.$('[data-a="anim"]', host); b.innerHTML = U.icon('ff') + '<span>Animer</span>'; }
    function start() {
      resetOutput();
      const mode = U.$('[data-mode]', host).value;
      run = Py.createRun(ed.value, { mode, maxSteps: 200000, onPrint: s => out(U.esc(s)) });
      view.innerHTML = U.codeBlock(ed.value); view.style.display = ''; ed.style.display = 'none'; gut.style.display = 'none';
      const pre = U.$('pre', view); pre.style.position = 'absolute'; pre.style.inset = '0';
      if (run.error) finish();
    }
    function collect(I) {
      const structs = []; const byUid = new Map();
      const addS = (obj, name) => {
        if (byUid.has(obj.uid)) { const s = byUid.get(obj.uid); if (!s.names.includes(name)) s.names.push(name); return; }
        const s = { obj, names: [name] }; byUid.set(obj.uid, s); structs.push(s);
      };
      const scan = (v, name) => {
        if (v instanceof Py.PyPile || v instanceof Py.PyFile) addS(v, name);
        else if (Py.isTuple(v)) v.forEach((x, k) => { if (x instanceof Py.PyPile || x instanceof Py.PyFile) addS(x, name + '[' + k + ']'); });
      };
      I.callStack.forEach((fr, d) => { Object.keys(fr.vars).forEach(n => { const v = fr.vars[n]; if (v && v.kind) return; scan(v, d === 0 ? n : n + ' (' + fr.name + ')'); }); });
      const lists = [];
      Object.keys(I.globals).forEach(n => { const v = I.globals[n]; if (Array.isArray(v) && !Py.isTuple(v) && v.length <= 10 && v.every(x => typeof x !== 'object' || x === null)) lists.push({ n, v }); });
      const S = structs.map(s => {
        const isP = s.obj instanceof Py.PyPile;
        const items = s.obj.items.map(e => ({ id: 'py' + e.id, v: e.v, txt: typeof e.v === 'string' ? (['rouge', 'vert', 'jaune'].includes(e.v) ? undefined : e.v) : Py.repr(e.v) }));
        const disk = isP && items.length && items.every(i => typeof i.v === 'number' && i.v > 0 && i.v <= 30);
        return isP ? { id: 's' + s.obj.uid, type: 'stack', label: s.names.join(' = '), items, opts: disk ? { disk: true, diskScale: 7, cap: 3 } : { cap: 3 } }
          : { id: 's' + s.obj.uid, type: 'queue', label: s.names.join(' = '), items, opts: { minW: 200 } };
      });
      lists.forEach(l => S.push({ id: 'l' + l.n, type: 'list', label: l.n + ' (liste Python)', items: l.v.map((x, k) => ({ id: 'l' + l.n + k + '_' + Py.repr(x), v: x, txt: Py.repr(x) })) }));
      return S;
    }
    function renderState(ev) {
      const I = run.interp;
      sc.render({ structs: collect(I) });
      // variables
      let h = '<table>'; const now = {};
      I.callStack.forEach((fr, d) => {
        const names = Object.keys(fr.vars).filter(n => !(fr.vars[n] && fr.vars[n].kind === 'func') || d > 0);
        h += '<tr class="frame-h"><td colspan="2">' + (d === 0 ? 'Variables globales' : 'Appel de ' + fr.name + '() — variables locales') + '</td></tr>';
        if (!names.length) h += '<tr><td colspan="2" style="color:#8a94a6;font-family:var(--police)">(aucune)</td></tr>';
        names.forEach(n => {
          const v = fr.vars[n]; let r = v && v.kind === 'func' ? 'fonction ' + n + '()' : Py.repr(v);
          if (r.length > 90) r = r.slice(0, 87) + '…';
          const key = d + ':' + fr.name + ':' + n; now[key] = r;
          h += '<tr class="' + (prevVals[key] !== undefined && prevVals[key] !== r || (prevVals[key] === undefined && Object.keys(prevVals).length) ? 'changed' : '') + '"><td>' + U.esc(n) + '</td><td>' + U.esc(r) + '</td></tr>';
        });
      });
      const fns = Object.keys(I.globals).filter(n => I.globals[n] && I.globals[n].kind === 'func');
      if (fns.length) h += '<tr><td style="font-family:var(--police);color:#8a94a6">fonctions</td><td style="color:#8a94a6">' + fns.map(f => f + '()').join(', ') + '</td></tr>';
      h += '</table>'; prevVals = now;
      const vb = U.$('[data-vars]', host); vb.innerHTML = h;
      // la frame en cours d'exécution (la plus profonde) est rendue visible
      const fh = U.$$('tr.frame-h', vb); const last = fh[fh.length - 1];
      if (last && fh.length > 1) { last.classList.add('cur'); vb.scrollTop = Math.max(0, last.offsetTop - 4); }
      if (ev && ev.line) {
        const pre = U.$('pre', view);
        if (pre) U.highlightLines(pre, [ev.line], 'hl');
        status('Ligne <b>' + ev.line + '</b>' + (ev.info ? ' — ' + U.esc(ev.info) : '') + ' · étape ' + I.steps);
      }
    }
    function finish() {
      if (run.error) {
        const e = run.error;
        out('\n' + U.esc(e.toString()) + '\n', 'err');
        status('<span style="color:#d64545;font-weight:700">Erreur ligne ' + (e.line || '?') + '</span> : ' + U.esc(e.pyType));
        const pre = U.$('pre', view); if (pre && e.line) U.highlightLines(pre, [e.line], 'err');
        if (run.interp) renderState(null);
      } else { renderState(run.last); out('\n✔ Exécution terminée (' + run.interp.steps + ' étapes).\n', 'ok'); status('Exécution terminée. Cliquez sur « Réinitialiser » pour modifier le code.'); U.highlightLines(U.$('pre', view), []); }
      clearTimeout(timer); timer = null; U.$('[data-a="anim"]', host).innerHTML = U.icon('ff') + '<span>Animer</span>';
    }
    function stepOnce() {
      if (!run) start(); if (!run || run.done) { if (run) finish(); return false; }
      const r = run.step();
      if (r.done) { finish(); return false; }
      renderState(r.event); return true;
    }
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'reset') { stopRun(); resetOutput(); return; }
      if (a === 'run') { stopRun(); start(); if (run.error) return; let g = 0; while (!run.done && g++ < 1e6) run.step(); finish(); return; }
      if (a === 'step') { clearTimeout(timer); timer = null; stepOnce(); return; }
      if (a === 'anim') {
        if (timer) { clearTimeout(timer); timer = null; b.innerHTML = U.icon('ff') + '<span>Animer</span>'; return; }
        if (run && run.done) start();
        b.innerHTML = U.icon('pause') + '<span>Pause</span>';
        const tick = () => { if (stepOnce()) timer = setTimeout(tick, 650); else { timer = null; b.innerHTML = U.icon('ff') + '<span>Animer</span>'; } };
        tick(); return;
      }
      if (a === 'tests') {
        const p = PR.find(x => x.id === U.$('[data-preset]', host).value);
        stopRun(); resetOutput();
        out('Tests du PDF sur VOTRE code (les fonctions de l\'éditeur sont utilisées) :\n', 'info');
        (p.tests || []).forEach(tid => {
          const test = NSI.TESTS.find(t => t.id === tid);
          const usesFile = /exec_fichier/.test(test.setup);
          const res = NSI.runTest(test, usesFile ? undefined : ed.value);
          out('\n— ' + tid + ' : ' + (res.ok ? '✔ réussi' : '✘ échec') + '\n', res.ok ? 'ok' : 'err');
          if (res.error) out('  ' + U.esc(res.error.toString()) + '\n', 'err');
          res.details.forEach(d => out('  ' + U.esc(d.expr) + ' → ' + U.esc(d.got) + (d.ok ? '  ✔' : '  ✘ attendu ' + U.esc(d.exp)) + '\n', d.ok ? '' : 'err'));
        });
        status('Tests terminés.');
      }
    });
    U.$('[data-preset]', host).addEventListener('change', e => load(e.target.value));
    U.$('[data-mode]', host).addEventListener('change', e => { stopRun(); U.$('[data-prims]', host).innerHTML = '<b>Primitives disponibles :</b> ' + PRIMS[e.target.value]; });
    load(presetId || 'ex4-q4');
    const api = { destroy() { clearTimeout(timer); }, load };
    (NSI.active = NSI.active || []).push(api);
    return api;
  };
})(window);
