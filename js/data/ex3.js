/* =====================================================================
   EXERCICE 3 — Notation polonaise inverse (NPI) et piles
   Bac 2022 · La Réunion J2 · exercice 1 d'origine · 4 points (pages 6-7 du sujet)
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U; const F = NSI.F;
  const C = k => NSI.CODES[k];

  const primitives3 = '<table class="grid"><tr><th class="l">Fonction</th><th class="l">Description</th></tr><tr><td class="l"><code>pile_vide()</code></td><td class="l">Créé et renvoie une nouvelle pile vide</td></tr><tr><td class="l"><code>empiler(p, e)</code></td><td class="l">Place l\'élément <code>e</code> au sommet de la pile <code>p</code>.</td></tr><tr><td class="l"><code>depiler(p)</code></td><td class="l">Supprime et renvoie l\'élément se trouvant au sommet de <code>p</code>.</td></tr><tr><td class="l"><code>est_vide(p)</code></td><td class="l">Renvoie un booléen indiquant si <code>p</code> est vide ou non.</td></tr></table>';
  const introNPI =
    '<p><i>Cet exercice porte sur les structures de données (pile).</i></p>' +
    '<p>La notation polonaise inverse (NPI) permet d\'écrire des expressions de calculs numériques sans utiliser de parenthèse. Cette manière de présenter les calculs a été utilisée dans des calculatrices de bureau dès la fin des années 1960. La NPI est une forme d\'écriture d\'expressions algébriques qui se distingue par la position relative que prennent les nombres et leurs opérations.</p>' +
    '<p>Par exemple :</p><table class="grid" style="max-width:420px"><tr><th>Notation classique</th><th>Notation NPI</th></tr><tr><td>3+9</td><td><code>3 9 +</code></td></tr><tr><td>8×(3+5)</td><td><code>8 3 5 + ×</code></td></tr><tr><td>(17+5)×4</td><td><code>17 5 + 4 ×</code></td></tr></table>' +
    '<p>L\'expression est lue et évaluée de la gauche vers la droite en mettant à jour une pile.</p><ul><li>Les nombres sont empilés dans l\'ordre de la lecture.</li><li>Dès la lecture d\'un opérateur (+, -, ×, /), les deux nombres au sommet de la pile sont dépilés et remplacés par le résultat de l\'opération effectuée avec ces deux nombres. Ce résultat est ensuite empilé au sommet de la pile.</li></ul><p>A la fin de la lecture, la valeur au sommet est renvoyée.</p>' +
    '<p>Exemple : l\'expression <code>7 3 25 + ×</code> qui correspond au calcul <b>7×(3+25)</b> s\'évalue à 196 comme le montrent les états successifs de la pile créée, nommée <b>p</b> :</p><ul><li>On empile la valeur 7.</li><li>On empile la valeur 3.</li><li>On empile la valeur 25.</li><li>On remplace les deux nombres du sommet de la pile (25 et 3) par leur somme 28.</li><li>On remplace les deux nombres du sommet de la pile (28 et 7) par leur produit 196.</li></ul>' +
    '<p style="text-align:center;margin-bottom:0"><i>Schéma descriptif des différentes étapes d\'exécution.</i></p>' + F.frise([[], [7], [7, 3], [7, 3, 25], [7, 28], [196]], ['7', '3', '25', '+', '×']);

  /* ---------------- Q1 : évaluation NPI animée ---------------- */
  function npiSteps(tokens) {
    const t = new NSI.Tracer([
      { id: 'tk', type: 'tokens', label: 'Expression lue de gauche à droite', items: tokens.map(x => ({ v: x, txt: x })), cur: -1 },
      'break',
      { id: 'p', type: 'stack', label: 'p', items: [], opts: { cap: 4, minW: 120 } },
      { id: 'calc', type: 'calc', label: 'Calcul en cours', parts: [] },
    ]);
    const tk = t.get('tk'); const calc = t.get('calc');
    t.snap({ title: 'Départ : la pile p est vide', text: 'On lit l\'expression <code>' + tokens.join(' ') + '</code> de gauche à droite, un élément à la fois.', log: 'Départ' });
    tokens.forEach((x, k) => {
      tk.cur = k;
      if (/^\d+$/.test(x)) {
        const it = tk.items[k]; tk.items[k] = t.mk(x, { txt: x, cls: 'used' });
        t.push('p', Object.assign(it, { v: +x, txt: x, cls: 'new' })); t.hl(['p']);
        t.snap({ tag: 'Lecture de « ' + x + ' »', title: x + ' est un nombre : on l\'empile', text: 'Pile (de la base au sommet) : ' + t.items('p').map(i => i.v).join(', ') + '.', log: 'empiler ' + x });
        it.cls = '';
      } else {
        const op = x; const fn = { '+': (a, b) => a + b, '-': (a, b) => a - b, '×': (a, b) => a * b, '/': (a, b) => a / b }[op];
        t.hl(['p']); t.mark('p', t.items('p').length - 1, 'mark'); t.mark('p', t.items('p').length - 2, 'mark');
        t.snap({ tag: 'Lecture de « ' + op + ' »', title: op + ' est un opérateur : on va dépiler les deux nombres du sommet', text: 'Les deux nombres concernés sont ' + t.items('p')[t.items('p').length - 2].v + ' et ' + t.items('p')[t.items('p').length - 1].v + '.', log: 'opérateur ' + op });
        const b = t.pop('p'); const a = t.pop('p'); a.cls = ''; b.cls = '';
        calc.parts = [a, op, b]; t.hl(['calc']);
        t.snap({ tag: 'Lecture de « ' + op + ' »', title: 'Dépiler ' + b.v + ' puis ' + a.v, text: 'Le premier nombre dépilé (' + b.v + ', le sommet) est l\'opérande de <b>droite</b> ; le second (' + a.v + ') est l\'opérande de <b>gauche</b> : on calcule ' + a.v + ' ' + op + ' ' + b.v + '.', why: 'Ici l\'opération est commutative, mais pour − ou / l\'ordre compte : « 8 2 − » vaut 8 − 2 = 6.', log: 'dépiler ' + b.v + ' et ' + a.v });
        const r = t.mk(fn(a.v, b.v), { cls: 'res' });
        calc.parts = [a, op, b, '=', r];
        t.snap({ tag: 'Lecture de « ' + op + ' »', title: 'Calcul : ' + a.v + ' ' + op + ' ' + b.v + ' = ' + r.v, text: 'On effectue l\'opération.', log: a.v + ' ' + op + ' ' + b.v + ' = ' + r.v });
        calc.parts = []; t.push('p', r); t.hl(['p']);
        t.snap({ tag: 'Lecture de « ' + op + ' »', title: 'On empile le résultat ' + r.v, text: 'Pile (de la base au sommet) : ' + t.items('p').map(i => i.v).join(', ') + '.', log: 'empiler ' + r.v });
        r.cls = '';
      }
    });
    tk.cur = tokens.length; t.hl(['p']); t.mark('p', t.items('p').length - 1, 'res');
    t.snap({ title: 'Fin de la lecture : résultat = ' + t.items('p')[t.items('p').length - 1].v, text: 'Il n\'y a plus rien à lire ; la valeur au sommet de la pile est le résultat de l\'expression.', log: 'Résultat ' + t.items('p')[t.items('p').length - 1].v });
    return t.steps;
  }
  function simQ1(host) {
    return new NSI.Stepper(host, { delay: 1500, build: () => npiSteps(['12', '4', '5', '×', '+']) });
  }
  /* ---------------- Q2 : top(p) ---------------- */
  function simQ2(host) {
    const code = C('ex3_q2') + '\n\ntemp = top(p1)';
    const ln = f => code.split('\n').findIndex(l => l.includes(f)) + 1;
    return new NSI.Stepper(host, {
      code, codeTitle: 'Fonction top et appel du sujet',
      build() {
        const t = new NSI.Tracer([{ id: 'p1', type: 'stack', label: 'p1 (p dans la fonction)', items: [7, 3, 25], opts: { cap: 3 } }, { id: 'x', type: 'var', label: 'x (variable locale)' }, { id: 'temp', type: 'var', label: 'temp' }]);
        t.snap({ title: 'Pile p1 du sujet', text: '25 est au sommet, 7 à la base.', log: 'État initial' });
        t.hl(['p1']);
        t.snap({ line: ln('temp = top'), title: 'Appel top(p1)', text: 'Dans la fonction, le paramètre <code>p</code> désigne la <b>même</b> pile que p1 (pas une copie) : toute modification de p modifie p1.', log: 'appel top(p1)' });
        const it = t.pop('p1'); t.setVar('x', it); t.hl(['p1', 'x']);
        t.snap({ line: ln('x = depiler'), title: 'x = depiler(p) → x = 25', text: 'Le sommet est retiré de la pile et rangé dans x. À cet instant, p1 ne contient plus que 3 et 7.', log: 'x = 25' });
        t.takeVar('x'); t.push('p1', it); t.hl(['p1']);
        t.snap({ line: ln('empiler(p, x)'), title: 'empiler(p, x) → 25 revient au sommet', text: 'On remet la même valeur au même endroit : la pile retrouve exactement son état initial.', log: 'empiler 25' });
        t.setVar('temp', '25'); t.hl(['temp']);
        t.snap({ line: [ln('return x'), ln('temp = top')], title: 'return x → temp = 25', text: 'La fonction renvoie 25, affecté à temp. <b>temp = 25</b> et <b>p1 est inchangée</b> : 25, 3, 7 (25 au sommet).', why: 'top permet de « regarder » le sommet sans le retirer : elle dépile pour lire la valeur, puis la rempile aussitôt.', log: 'temp = 25' });
        return t.steps;
      },
    });
  }
  /* ---------------- Q3 : addition(p) ---------------- */
  function simQ3(host) {
    const k = 'ex3_q3';
    const L = { a: F.line(k, 'a = depiler'), b: F.line(k, 'b = depiler'), e: F.line(k, 'empiler(p, b + a)') };
    return new NSI.Stepper(host, {
      code: C(k),
      build() {
        const t = new NSI.Tracer([{ id: 'p', type: 'stack', label: 'p', items: [7, 3, 25], opts: { cap: 3 } }, { id: 'a', type: 'var', label: 'a' }, { id: 'b', type: 'var', label: 'b' }, { id: 'calc', type: 'calc', label: 'calcul', parts: [] }]);
        t.snap({ title: 'Exemple : addition(p) avec p = 7, 3, 25 (25 au sommet)', text: 'C\'est la situation de l\'exemple du sujet juste avant la lecture de « + » : on doit remplacer 25 et 3 par 28.', log: 'État initial' });
        const ia = t.pop('p'); t.setVar('a', ia); t.hl(['a', 'p']);
        t.snap({ line: L.a, title: 'a = depiler(p) → 25', text: 'On retire le nombre du sommet et on le garde dans a.', log: 'a = 25' });
        const ib = t.pop('p'); t.setVar('b', ib); t.hl(['b', 'p']);
        t.snap({ line: L.b, title: 'b = depiler(p) → 3', text: 'On retire le nombre suivant et on le garde dans b.', log: 'b = 3' });
        t.takeVar('a'); t.takeVar('b');
        const r = t.mk(28, { cls: 'res' }); t.get('calc').parts = [ib, '+', ia, '=', r]; t.hl(['calc']);
        t.snap({ line: L.e, title: 'Calcul de b + a = 3 + 25 = 28', text: 'On additionne les deux valeurs mémorisées.', log: '3 + 25 = 28' });
        t.get('calc').parts = []; t.push('p', r); t.hl(['p']);
        t.snap({ line: L.e, title: 'empiler(p, 28)', text: 'La pile contient maintenant 7 et 28 (28 au sommet). La fonction se termine sans <code>return</code> : elle renvoie None, mais <b>p a été modifiée</b>.', log: 'empiler 28' });
        return t.steps;
      },
    });
  }
  /* ---------------- Q4 : séquence 3 5 + 7 × ---------------- */
  function simQ4(host) {
    const k = 'ex3_q4'; const ln = f => F.line(k, f);
    return new NSI.Stepper(host, {
      code: C(k), codeTitle: 'Suite d\'instructions complétée',
      build() {
        const t = new NSI.Tracer([
          { id: 'tk', type: 'tokens', label: 'Expression NPI', items: ['3', '5', '+', '7', '×'].map(x => ({ v: x, txt: x })), cur: -1 },
          'break', { id: 'p', type: 'stack', label: 'p', items: [], opts: { cap: 3 } }, { id: 'calc', type: 'calc', label: 'calcul', parts: [] }]);
        const tk = t.get('tk'); const calc = t.get('calc');
        t.get('p').label = 'p (pas encore créée)';
        t.snap({ title: 'Objectif : calculer (3+5)×7, écrit 3 5 + 7 × en NPI', text: 'Chaque élément lu correspond à <b>une</b> instruction : un nombre → <code>empiler</code>, « + » → <code>addition</code>, « × » → <code>multiplication</code>.', log: 'Objectif' });
        t.get('p').label = 'p'; t.hl(['p']);
        t.snap({ line: ln('pile_vide'), title: 'p = pile_vide()', text: 'Création de la pile (dans cet exercice, <code>pile_vide()</code> crée une pile).', log: 'p = pile_vide()' });
        const num = (k, v, l) => { tk.cur = k; const it = tk.items[k]; tk.items[k] = t.mk(String(v), { txt: String(v), cls: 'used' }); Object.assign(it, { v, txt: String(v) }); t.push('p', it); t.hl(['p']); t.snap({ tag: 'Lecture de « ' + v + ' »', line: ln(l), title: 'empiler(p, ' + v + ')', text: 'Pile : ' + t.items('p').map(i => i.v).join(', ') + ' (sommet à droite).', log: 'empiler ' + v }); };
        const op = (k, sym, name, f) => {
          tk.cur = k; const b = t.pop('p'); const a = t.pop('p'); const r = t.mk(f(a.v, b.v), { cls: 'res' });
          calc.parts = [a, sym, b, '=', r]; t.hl(['calc']);
          t.snap({ tag: 'Lecture de « ' + sym + ' »', line: ln(name + '(p)'), title: name + '(p) : ' + a.v + ' ' + sym + ' ' + b.v + ' = ' + r.v, text: 'Les deux nombres du sommet sont dépilés et combinés.', log: a.v + ' ' + sym + ' ' + b.v + ' = ' + r.v });
          calc.parts = []; t.push('p', r); t.hl(['p']);
          t.snap({ tag: 'Lecture de « ' + sym + ' »', line: ln(name + '(p)'), title: 'Le résultat ' + r.v + ' est empilé', text: 'Pile : ' + t.items('p').map(i => i.v).join(', ') + '.', log: 'empiler ' + r.v });
          r.cls = '';
        };
        num(0, 3, 'empiler(p, 3)'); num(1, 5, 'empiler(p, 5)');
        op(2, '+', 'addition', (a, b) => a + b);
        num(3, 7, 'empiler(p, 7)');
        op(4, '×', 'multiplication', (a, b) => a * b);
        tk.cur = 5; t.mark('p', 0, 'res');
        t.snap({ title: 'Résultat : 56 au sommet de la pile', text: 'On a bien calculé (3 + 5) × 7 = 8 × 7 = 56. L\'addition a été faite <b>avant</b> la multiplication car « + » est lu avant « × » : c\'est ce qui remplace les parenthèses.', log: 'Résultat 56' });
        return t.steps;
      },
    });
  }

  NSI.EXOS.push({
    id: 'ex3', num: 3, title: 'Notation polonaise inverse (NPI)', short: 'Notation polonaise inverse',
    points: '4 points', source: 'Bac 2022 · La Réunion J2 · exercice 1 d\'origine', pages: [7, 8],
    pitch: 'Évaluer une expression NPI avec une pile, fonctions top, addition et calcul de (3+5)×7.',
    intro: introNPI,
    questions: [
      {
        id: 'ex3-q1', label: 'Question 1', title: 'Évaluation de 12 4 5 × +', pages: [7], test: 'ex3-q1', preset: 'ex3-q1',
        enonce: '<p><b>1.</b> En vous inspirant de l\'exemple ci-dessus, dessiner le schéma descriptif de ce que donne l\'évaluation par la NPI de l\'expression <code>12 4 5 × +</code>.</p><details style="margin-top:8px"><summary style="cursor:pointer;color:var(--bleu);font-weight:600">Revoir l\'introduction et l\'exemple du sujet</summary>' + introNPI + '</details>',
        demande: '<p>Dessiner, comme dans l\'exemple, la suite des états de la pile <b>p</b> pendant la lecture de <code>12 4 5 × +</code>, avec au-dessus de chaque flèche l\'élément lu.</p>',
        rappel: '<ul><li>Nombre lu → on l\'<b>empile</b>.</li><li>Opérateur lu → on <b>dépile deux nombres</b>, on calcule, on <b>empile le résultat</b>.</li><li>À la fin, le résultat est au <b>sommet</b>.</li></ul>',
        analyse: '<p>L\'expression contient 5 éléments : trois nombres (12, 4, 5) puis deux opérateurs (×, +). Il y aura donc 5 flèches et 6 états de pile (en comptant la pile vide de départ). Le « × » porte sur les deux nombres du sommet au moment où on le lit : 4 et 5 (et non 12 et 4).</p>',
        raisonnement: ['Lecture de 12 : on empile → p = [12].', 'Lecture de 4 : on empile → p = [12, 4].', 'Lecture de 5 : on empile → p = [12, 4, 5].', 'Lecture de × : on dépile 5 puis 4, on calcule 4 × 5 = 20, on empile 20 → p = [12, 20].', 'Lecture de + : on dépile 20 puis 12, on calcule 12 + 20 = 32, on empile 32 → p = [32].', 'Fin de la lecture : le résultat est <b>32</b>, ce qui correspond au calcul classique 12 + 4 × 5.'],
        simIntro: 'Une pile verticale, la bande de lecture et le calcul en cours : suivez chaque élément lu.',
        sim: simQ1,
        code: 'ex3_q1_verif',
        codeNote: '<p>Aucun code n\'est demandé (la réponse est un schéma). Ce programme <b>non demandé</b> vérifie le résultat en utilisant uniquement les primitives du sujet.</p>',
        lignes: [['p = pile_vide()', 'Pile vide (dans cet exercice, <code>pile_vide()</code> <b>crée</b> une pile).'], ['empiler(p, 12) … empiler(p, 5)', 'Les trois nombres sont empilés dans l\'ordre de lecture.'], ['b = depiler(p)', 'Lecture de × : b reçoit le sommet (5)…'], ['a = depiler(p)', '… et a le nombre suivant (4).'], ['empiler(p, a * b)', 'On empile 4 × 5 = 20.'], ['… empiler(p, a + b)', 'Lecture de + : on dépile 20 et 12, on empile 12 + 20 = 32.'], ['print(depiler(p))', 'Affiche 32.']],
        resultat: '<p>Schéma descriptif de l\'évaluation de <code>12 4 5 × +</code> :</p>' + F.frise([[], [12], [12, 4], [12, 4, 5], [12, 20], [32]], ['12', '4', '5', '×', '+']) + '<p>Le résultat renvoyé est <b>32</b> (= 12 + 4 × 5).</p>',
        erreurs: ['Appliquer × à 12 et 4 (les deux premiers nombres lus) au lieu des deux nombres du <b>sommet</b> (4 et 5).', 'Laisser 4 et 5 dans la pile après le calcul : ils doivent être <b>remplacés</b> par 20.', 'Oublier l\'état initial (pile vide) ou les étiquettes des flèches.', 'Dessiner la pile à l\'envers (sommet en bas).'],
        methode: '<p>En NPI, chaque opérateur agit sur <b>les deux valeurs du sommet</b>. Contrôle rapide : le nombre de valeurs dans la pile augmente de 1 pour un nombre, diminue de 1 pour un opérateur, et vaut exactement 1 à la fin.</p>',
      },
      {
        id: 'ex3-q2', label: 'Question 2', title: 'La fonction top(p)', pages: [8], test: 'ex3-q2', preset: 'ex3-q2',
        enonce: '<p><b>2.</b> On dispose de la pile suivante nommée <code>p1</code> : ' + F.boxStack(['25', '3', '7'], 'p1') + '</p><p>On rappelle ci-dessous les primitives de la structure de pile (LIFO : Last In First out) :</p>' + primitives3 + '<p>On dispose aussi de la fonction suivante, qui prend en paramètre une pile <code>p</code> :</p>' + U.codeBlock(C('ex3_q2'), { nonum: true }) + '<p>On exécute la ligne suivante <code>temp = top(p1)</code> :</p><ol type="a"><li>Quelle valeur contient la variable <code>temp</code> après cette exécution ?</li><li>Représenter la pile <code>p1</code> après cette exécution.</li></ol>',
        alerte: F.alerte('Primitives différentes de l\'exercice 1', '<p>Dans cet exercice, <code>pile_vide()</code> <b>crée</b> une pile vide et c\'est <code>est_vide(p)</code> qui teste la vacuité (dans l\'exercice 1, <code>pile_vide(p)</code> était le test).</p>'),
        demande: '<p>a. Donner la valeur de <code>temp</code>. b. Dessiner p1 après l\'appel.</p>',
        rappel: '<ul><li><code>depiler</code> retire <b>et</b> renvoie le sommet.</li><li>Une pile passée en paramètre n\'est pas copiée : la fonction modifie la pile de l\'appelant.</li></ul>',
        analyse: '<p>La fonction fait deux opérations sur la pile : elle retire le sommet, puis le remet. L\'effet net sur la pile est donc nul ; seule compte la valeur renvoyée, qui est l\'ancien sommet.</p>',
        raisonnement: ['<code>x = depiler(p)</code> : x reçoit 25 ; la pile devient 3, 7 (3 au sommet).', '<code>empiler(p, x)</code> : 25 est remis au sommet ; la pile redevient 25, 3, 7.', '<code>return x</code> : la fonction renvoie 25, donc temp = 25.'],
        simIntro: 'Suivez la valeur 25 : elle quitte la pile, passe par x, puis revient.',
        sim: simQ2,
        code: 'ex3_q2',
        codeNote: '<p>La fonction est fournie par le sujet ; explication ligne par ligne :</p>',
        lignes: [['def top(p) :', 'Reçoit une pile p.'], ['x = depiler(p)', 'Retire le sommet (25) et le mémorise dans x.'], ['empiler(p, x)', 'Remet x au sommet : la pile retrouve son état initial.'], ['return x', 'Renvoie la valeur du sommet.']],
        resultat: '<p><b>a.</b> <code>temp</code> contient <b>25</b>.</p><p><b>b.</b> p1 est inchangée : ' + F.boxStack(['25', '3', '7'], 'p1') + ' (25 au sommet, puis 3, puis 7 à la base).</p>',
        erreurs: ['Penser que 25 a disparu de p1 (oubli de <code>empiler(p, x)</code>).', 'Penser que p1 n\'est pas modifiée « parce que c\'est une copie » : elle est bien modifiée pendant l\'appel, puis restaurée.', 'Répondre 7 (confusion sommet / base).'],
        methode: '<p>Pour une fonction sur une pile, distinguez toujours <b>ce qu\'elle renvoie</b> et <b>l\'état de la pile après l\'appel</b> : ce sont deux réponses différentes.</p>',
      },
      {
        id: 'ex3-q3', label: 'Question 3', title: 'Écrire addition(p)', pages: [8], test: 'ex3-q3', preset: 'ex3-q3',
        enonce: '<p><b>3.</b> En utilisant uniquement les 4 primitives d\'une pile, écrire en langage Python la fonction <code>addition(p)</code> qui prend en paramètre une pile p d\'au moins deux éléments et qui remplace les deux nombres du sommet d\'une pile p par leur somme.<br>Remarque : cette fonction ne renvoie rien, mais la pile p est modifiée.</p>',
        demande: '<p>Écrire <code>addition(p)</code> : retirer les deux nombres du sommet, empiler leur somme, ne rien renvoyer.</p>',
        rappel: '<ul><li>Seules primitives : <code>pile_vide</code>, <code>empiler</code>, <code>depiler</code>, <code>est_vide</code>.</li><li>Chaque appel à <code>depiler</code> retire un élément : il faut mémoriser les valeurs dans des variables.</li></ul>',
        analyse: '<p>C\'est exactement ce que fait l\'évaluation NPI quand elle lit « + ». Il faut deux <code>depiler</code> (en mémorisant les valeurs), puis un <code>empiler</code> de la somme. La pile ayant au moins deux éléments (précondition), aucun test n\'est nécessaire.</p>',
        raisonnement: ['Dépiler le sommet dans une variable a.', 'Dépiler le nouvel élément du sommet dans une variable b.', 'Empiler b + a.', 'Ne pas écrire de <code>return</code> (la pile est modifiée en place).'],
        simIntro: 'Exemple avec la pile 7, 3, 25 (25 au sommet) : on doit obtenir 7, 28.',
        sim: simQ3,
        code: 'ex3_q3',
        lignes: [['def addition(p):', 'p : pile d\'au moins deux nombres.'], ['"""…"""', 'Docstring : rôle, précondition, absence de valeur renvoyée.'], ['a = depiler(p)', 'a : nombre du sommet (retiré).'], ['b = depiler(p)', 'b : nombre situé juste en dessous (retiré).'], ['empiler(p, b + a)', 'On empile la somme. On écrit b + a (opérande gauche puis droite) par cohérence avec la NPI : pour une soustraction, il faudrait b − a.']],
        resultat: '<pre class="code nonum"><span class="ln"><span class="tk-kw">def</span> <span class="tk-fn">addition</span>(p):</span><span class="ln">    a = <span class="tk-prim">depiler</span>(p)</span><span class="ln">    b = <span class="tk-prim">depiler</span>(p)</span><span class="ln">    <span class="tk-prim">empiler</span>(p, b + a)</span></pre><p style="margin-top:8px">Exemple : p = 7, 3, 25 (25 au sommet) devient 7, 28 (vérifié automatiquement ; la fonction renvoie None).</p>',
        erreurs: ['Écrire <code>empiler(p, depiler(p) + depiler(p))</code> : ça marche pour + mais masque l\'ordre des opérandes (faux pour − et /) et est peu lisible.', 'Utiliser <code>p[-1]</code> ou <code>p.pop()</code> : interdit (uniquement les 4 primitives).', 'Ajouter <code>return b + a</code> sans empiler : la pile ne contiendrait plus le résultat.', 'Ne dépiler qu\'un seul nombre.'],
        methode: '<p>« Remplacer les deux éléments du sommet par… » = <b>deux depiler mémorisés + un empiler</b>. Notez au brouillon quelle variable contient le sommet.</p>',
      },
      {
        id: 'ex3-q4', label: 'Question 4', title: 'Calcul de (3+5)×7 avec addition et multiplication', pages: [8], test: 'ex3-q4', preset: 'ex3-q4',
        enonce: '<p><b>4.</b> On considère que l\'on dispose également d\'une fonction <code>multiplication(p)</code> qui remplace les deux nombres du sommet d\'une pile p par leur produit (on ne demande pas d\'écrire cette fonction). Recopier et compléter, en n\'utilisant que les primitives d\'une pile et les deux fonctions <code>addition</code> et <code>multiplication</code>, la suite d\'instructions (ci-dessous) qui réalise le calcul (3+5)×7 dont l\'écriture en NPI est : <code>3 5 + 7 ×</code></p>' + U.codeBlock('p=pile_vide()\nempiler(p,3)', { nonum: true }),
        alerte: F.alerte('Portée de la question', '<p>Le sujet précise qu\'on <b>ne demande pas</b> d\'écrire <code>multiplication</code> : elle est considérée comme fournie. Une écriture possible est donnée plus bas à titre d\'information seulement (elle est construite comme <code>addition</code>).</p>'),
        demande: '<p>Compléter la suite d\'instructions pour que la pile contienne, à la fin, le résultat de (3+5)×7.</p>',
        rappel: '<ul><li>Nombre lu → <code>empiler(p, nombre)</code>.</li><li>« + » lu → <code>addition(p)</code> ; « × » lu → <code>multiplication(p)</code>.</li></ul>',
        analyse: '<p>Il suffit de <b>lire l\'expression NPI de gauche à droite</b> et de traduire chaque élément par une instruction. Les deux premières instructions sont déjà données (création de p et lecture de 3).</p>',
        raisonnement: ['« 3 » : déjà écrit, <code>empiler(p,3)</code>.', '« 5 » : <code>empiler(p,5)</code> → pile 3, 5.', '« + » : <code>addition(p)</code> → pile 8.', '« 7 » : <code>empiler(p,7)</code> → pile 8, 7.', '« × » : <code>multiplication(p)</code> → pile 56. Le résultat (3+5)×7 = 56 est au sommet.'],
        simIntro: 'Chaque élément lu déclenche une instruction ; observez l\'évolution de la pile.',
        sim: simQ4,
        code: 'ex3_q4',
        lignes: [['p = pile_vide()', 'Donné : création de la pile.'], ['empiler(p, 3)', 'Donné : lecture de 3.'], ['empiler(p, 5)', 'Lecture de 5.'], ['addition(p)', 'Lecture de + : 3 et 5 sont remplacés par 8.'], ['empiler(p, 7)', 'Lecture de 7.'], ['multiplication(p)', 'Lecture de × : 8 et 7 sont remplacés par 56.']],
        extra: '<details><summary style="cursor:pointer;color:var(--bleu);font-weight:600">Pour information (non demandé) : une écriture possible de multiplication(p)</summary>' + U.codeBlock('def multiplication(p):\n    a = depiler(p)\n    b = depiler(p)\n    empiler(p, b * a)') + '</details>',
        resultat: U.codeBlock(C('ex3_q4'), { nonum: true }) + '<p style="margin-top:10px">Évolution de la pile :</p>' + F.frise([[3], [3, 5], [8], [8, 7], [56]], ['5', '+', '7', '×']) + '<p>La pile contient <b>56</b> = (3 + 5) × 7 (vérifié automatiquement).</p>',
        erreurs: ['Empiler 7 avant d\'appeler addition : addition porterait alors sur 5 et 7 (5 + 7 = 12), puis multiplication donnerait 3 × 12 = 36 au lieu de 56.', 'Écrire <code>addition(3, 5)</code> : addition prend une <b>pile</b> en paramètre.', 'Écrire <code>p = addition(p)</code> : addition ne renvoie rien (None) ; p serait écrasée.', 'Réécrire multiplication alors que ce n\'est pas demandé (perte de temps).'],
        methode: '<p>Traduire une expression NPI en instructions = <b>un élément lu, une instruction</b>, dans l\'ordre de lecture. Vérifiez en dessinant la pile après chaque instruction.</p>',
      },
    ],
  });
})(window);
