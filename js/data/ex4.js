/* =====================================================================
   EXERCICE 4 — Piles et tri de crêpes
   Bac 2021 · Sujet zéro (v2) · exercice 1 d'origine (pages 8-10 du sujet)
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U; const F = NSI.F;
  const C = k => NSI.CODES[k];
  const DISK = { disk: true, diskScale: 11, cap: 4, minW: 150 };
  const P0 = [8, 5, 2, 4];               // de la base vers le sommet : 4 au sommet (schéma du sujet)
  const pileP = (label, items, sub) => ({ id: 'P', type: 'stack', label: label || 'P', sub, items: items || P0, opts: DISK });
  const pileQ = (id, label, sub) => ({ id, type: 'stack', label, sub, items: [], opts: DISK });

  const prims4 = '<table class="grid"><tr><th class="l" colspan="2">Structure de données abstraite : Pile — Utilise : Éléments, Booléen</th></tr>' +
    '<tr><td class="l"><code>creer_pile_vide : ∅ → Pile</code></td><td class="l"><code>creer_pile_vide()</code> renvoie une pile vide</td></tr>' +
    '<tr><td class="l"><code>est_vide : Pile → Booléen</code></td><td class="l"><code>est_vide(pile)</code> renvoie True si <code>pile</code> est vide, False sinon</td></tr>' +
    '<tr><td class="l"><code>empiler : Pile, Élément → Rien</code></td><td class="l"><code>empiler(pile, element)</code> ajoute <code>element</code> au sommet de la <code>pile</code></td></tr>' +
    '<tr><td class="l"><code>depiler : Pile → Élément</code></td><td class="l"><code>depiler(pile)</code> renvoie l\'élément au sommet de la <code>pile</code> en le retirant de la <code>pile</code></td></tr></table>';
  const intro4 = '<p><i>Cet exercice porte sur la notion de pile et sur la programmation de base en Python.</i></p><p>On rappelle qu\'une pile est une structure de données abstraite fondée sur le principe « dernier arrivé, premier sorti » :</p>' +
    '<div style="display:flex;justify-content:center;margin:8px 0"><svg viewBox="0 0 260 150" width="260" height="150" aria-label="Schéma d\'une pile"><path d="M95 10 v120 h70 v-120" fill="none" stroke="#222" stroke-width="2"/><rect x="108" y="48" width="44" height="12" fill="none" stroke="#222"/><rect x="108" y="70" width="44" height="12" fill="none" stroke="#222"/><rect x="108" y="92" width="44" height="12" fill="none" stroke="#222"/><rect x="108" y="114" width="44" height="12" fill="none" stroke="#222"/><rect x="102" y="42" width="56" height="24" rx="5" fill="none" stroke="#222" stroke-dasharray="4 3"/><path d="M40 12 h80 v24" fill="none" stroke="#222" stroke-width="1.5" marker-end="url(#ar)"/><path d="M140 36 v-24 h70" fill="none" stroke="#222" stroke-width="1.5" marker-end="url(#ar)"/><path d="M160 54 h40" stroke="#222" stroke-dasharray="4 3" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="#222"/></marker></defs><text x="0" y="16" font-size="11">On empile</text><text x="214" y="16" font-size="11">On dépile</text><text x="204" y="58" font-size="10">Sommet</text><text x="105" y="146" font-size="11" font-style="italic">Une pile</text></svg></div>' +
    '<p>On munit la structure de données Pile de quatre fonctions primitives définies dans le tableau ci-dessous. :</p>' + prims4;
  const figP = F.boxStack(['4', '2', '5', '8'], '');

  /* ---------------- Q1 ---------------- */
  function simQ1(host) {
    const k = 'ex4_q1'; const L1 = F.line(k, 'creer_pile_vide'), L2 = F.line(k, 'while'), L3 = F.line(k, 'empiler');
    return new NSI.Stepper(host, {
      code: C(k), delay: 1400,
      build() {
        const t = new NSI.Tracer([pileP(), { id: 'x', type: 'var', label: 'depiler(P)' }, pileQ('Q', 'Q')]);
        t.get('Q').label = 'Q (pas encore créée)';
        t.snap({ title: 'Pile P du sujet', text: 'Du sommet vers la base : 4, 2, 5, 8. (Les éléments sont dessinés comme des disques de largeur proportionnelle à leur valeur, pour préparer la question des crêpes.)', log: 'État initial' });
        t.get('Q').label = 'Q'; t.hl(['Q']);
        t.snap({ line: L1, title: 'Q = creer_pile_vide()', text: 'Q est une pile vide.', log: 'Q vide' });
        let tour = 0;
        while (t.items('P').length) {
          tour++; const it = t.pop('P'); t.setVar('x', it); t.hl(['P', 'x']);
          t.snap({ tag: 'Tour ' + tour, line: [L2, L3], title: 'P n\'est pas vide → depiler(P) renvoie ' + it.v, text: 'On retire le sommet de P.', log: 'depiler(P) → ' + it.v });
          t.takeVar('x'); t.push('Q', it); t.hl(['Q']);
          t.snap({ tag: 'Tour ' + tour, line: L3, title: 'empiler(Q, ' + it.v + ')', text: it.v + ' se pose au sommet de Q' + (tour === 1 ? ' : comme il est sorti en premier, il finira au fond.' : '.'), log: 'empiler(Q, ' + it.v + ')' });
        }
        t.setVar('x', undefined); t.hl(['P', 'Q']);
        t.snap({ line: L2, title: 'P est vide → fin de la boucle', text: 'Q contient, du sommet vers la base : <b>8, 5, 2, 4</b>. P est vide.', why: 'Le sommet de P (4) sort en premier et se retrouve au fond de Q ; la base de P (8) sort en dernier et se retrouve au sommet de Q : un transfert de pile à pile inverse l\'ordre.', log: 'Fin' });
        return t.steps;
      },
    });
  }
  /* ---------------- Q2.1 ---------------- */
  function simQ21(host) {
    const k = 'ex4_q21';
    const L = { q: F.line(k, 'Q = creer'), n0: F.line(k, 'n = 0'), w1: F.line(k, 'while not(est_vide(P))'), n1: F.line(k, 'n = n + 1'), x1: F.line(k, 'x = depiler(P)'), e1: F.line(k, 'empiler(Q, x)'), w2: F.line(k, 'while not(est_vide(Q))'), x2: F.line(k, 'x = depiler(Q)'), e2: F.line(k, 'empiler(P, x)'), r: F.line(k, 'return n') };
    return new NSI.Stepper(host, {
      code: C(k), delay: 1300, codeTitle: 'hauteur_pile complétée',
      build() {
        const t = new NSI.Tracer([pileP(), { id: 'x', type: 'var', label: 'x' }, { id: 'n', type: 'var', label: 'n', value: '—' }, pileQ('Q', 'Q', 'pile auxiliaire')]);
        t.snap({ title: 'Appel hauteur_pile(P)', text: 'On doit compter les éléments de P (4 attendu) et rendre P intacte.', log: 'Appel' });
        t.setVar('n', 0); t.hl(['Q', 'n']);
        t.snap({ line: [L.q, L.n0], title: 'Q vide, n = 0', text: 'Q servira de stockage temporaire ; n compte les éléments.', log: 'Q vide, n = 0' });
        let n = 0;
        while (t.items('P').length) {
          n++; t.setVar('n', n); const it = t.pop('P'); t.setVar('x', it); t.hl(['n', 'x', 'P']);
          t.snap({ tag: 'Boucle 1', line: [L.w1, L.n1, L.x1], title: 'n = ' + n + ' ; x = depiler(P) → ' + it.v, text: 'P n\'est pas vide : on compte un élément de plus et on le retire de P.', log: 'n = ' + n + ', x = ' + it.v });
          t.takeVar('x'); t.push('Q', it); t.hl(['Q']);
          t.snap({ tag: 'Boucle 1', line: L.e1, title: 'empiler(Q, x)', text: 'On range x dans Q pour ne pas le perdre.', log: 'empiler(Q, ' + it.v + ')' });
        }
        t.setVar('x', undefined); t.hl(['P', 'n']);
        t.snap({ line: L.w1, title: 'P est vide : n = ' + n, text: 'Le comptage est fini, mais P a été vidée et Q contient ses éléments <b>dans l\'ordre inverse</b>.', log: 'fin boucle 1' });
        while (t.items('Q').length) {
          const it = t.pop('Q'); t.setVar('x', it); t.hl(['Q', 'x']);
          t.snap({ tag: 'Boucle 2', line: [L.w2, L.x2], title: 'x = depiler(Q) → ' + it.v, text: 'On reprend le sommet de Q.', log: 'x = ' + it.v });
          t.takeVar('x'); t.push('P', it); t.hl(['P']);
          t.snap({ tag: 'Boucle 2', line: L.e2, title: 'empiler(P, x)', text: it.v + ' retourne dans P.', log: 'empiler(P, ' + it.v + ')' });
        }
        t.setVar('x', undefined); t.hl(['P', 'n']);
        t.snap({ line: L.r, title: 'return n → 4', text: 'P est revenue exactement à son état d\'origine (4, 2, 5, 8 du sommet vers la base) et la fonction renvoie <b>4</b>.', why: 'Deux transferts pile → pile successifs inversent deux fois l\'ordre : on retrouve l\'ordre initial.', log: 'renvoie 4' });
        return t.steps;
      },
    });
  }
  /* ---------------- Q2.2 ---------------- */
  function simQ22(host) {
    const k = 'ex4_q22';
    const L = { q: F.line(k, 'Q = creer'), x1: F.line(k, 'x = depiler(P)', 1), e1: F.line(k, 'empiler(Q, x)', 1), m1: F.line(k, 'maxi = x', 1), j1: F.line(k, 'j = 1'), fo: F.line(k, 'for k in range'), x2: F.line(k, 'x = depiler(P)', 2), e2: F.line(k, 'empiler(Q, x)', 2), si: F.line(k, 'if x > maxi'), m2: F.line(k, 'maxi = x', 2), j2: F.line(k, 'j = k'), w: F.line(k, 'while not est_vide(Q)'), r1: F.line(k, 'empiler(P, depiler(Q))'), r: F.line(k, 'return j') };
    return new NSI.Stepper(host, {
      code: C(k), delay: 1400, params: { i: 2 },
      controls: [{ key: 'i', label: 'i =', choices: [[1, '1'], [2, '2 (exemple du sujet)'], [3, '3'], [4, '4']] }],
      build(pr) {
        const i = pr.i;
        const t = new NSI.Tracer([pileP('P', null, 'positions à gauche (1 = sommet)'), { id: 'x', type: 'var', label: 'x' }, { id: 'maxi', type: 'var', label: 'maxi', value: '—' }, { id: 'j', type: 'var', label: 'j', value: '—' }, { id: 'k', type: 'var', label: 'k', value: '—' }, pileQ('Q', 'Q', 'pile auxiliaire')]);
        const items = t.items('P'); items.forEach((it, idx) => { it.pos = items.length - idx; });
        t.snap({ title: 'Appel max_pile(P, ' + i + ')', text: 'On cherche la position du plus grand élément parmi les <b>' + i + '</b> élément(s) du haut de P (les ' + i + ' derniers empilés). Positions : 1 pour le sommet (4), 2 pour 2, 3 pour 5, 4 pour 8.', log: 'Appel, i = ' + i });
        let it = t.pop('P'); t.setVar('x', it); t.hl(['x', 'P', 'Q']);
        t.snap({ line: [L.q, L.x1], title: 'Q vide ; x = depiler(P) → ' + it.v + ' (position 1)', text: 'On commence par le sommet : c\'est le premier candidat.', log: 'x = ' + it.v + ' (pos 1)' });
        t.takeVar('x'); t.push('Q', it); let maxi = it.v, j = 1; t.setVar('maxi', maxi); t.setVar('j', j); t.hl(['Q', 'maxi', 'j']);
        t.snap({ line: [L.e1, L.m1, L.j1], title: 'empiler(Q, x) ; maxi = ' + maxi + ' ; j = 1', text: 'Le sommet est mis de côté dans Q. Pour l\'instant, le maximum est ' + maxi + ', en position 1.', log: 'maxi = ' + maxi + ', j = 1' });
        for (let kk = 2; kk <= i; kk++) {
          it = t.pop('P'); t.setVar('x', it); t.setVar('k', kk); const better = it.v > maxi; t.hl(['x', 'k']);
          t.snap({ tag: 'k = ' + kk, line: [L.fo, L.x2], title: 'x = depiler(P) → ' + it.v + ' (position ' + kk + ')', text: 'On compare x = ' + it.v + ' au maximum actuel maxi = ' + maxi + ' : ' + it.v + ' > ' + maxi + ' est ' + (better ? '<b>vrai</b>.' : '<b>faux</b>.'), log: 'k = ' + kk + ', x = ' + it.v });
          t.takeVar('x'); t.push('Q', it);
          if (better) { maxi = it.v; j = kk; t.setVar('maxi', maxi); t.setVar('j', j); t.hl(['Q', 'maxi', 'j']); }
          else t.hl(['Q']);
          t.snap({ tag: 'k = ' + kk, line: better ? [L.e2, L.si, L.m2, L.j2] : [L.e2, L.si], title: 'empiler(Q, x)' + (better ? ' ; nouveau maximum : maxi = ' + maxi + ', j = ' + j : ' ; maximum inchangé'), text: better ? 'On mémorise la nouvelle valeur maximale et <b>sa position</b> k = ' + kk + '.' : 'maxi et j ne changent pas.', log: better ? 'maxi = ' + maxi + ', j = ' + j : 'inchangé' });
        }
        t.setVar('x', undefined);
        t.snap({ line: L.fo, title: 'Les ' + i + ' élément(s) du haut ont été examinés', text: 'Les éléments situés plus bas dans P ne sont pas concernés. Il faut maintenant restaurer P.', log: 'fin de la recherche' });
        while (t.items('Q').length) {
          const m = t.pop('Q'); t.push('P', m); t.hl(['P', 'Q']);
          t.snap({ tag: 'Restauration', line: [L.w, L.r1], title: 'empiler(P, depiler(Q)) : ' + m.v, text: m.v + ' retourne dans P, à sa position d\'origine.', log: 'restaure ' + m.v });
        }
        t.hl(['P', 'j']);
        t.snap({ line: L.r, title: 'return j → ' + j, text: 'max_pile(P, ' + i + ') renvoie <b>' + j + '</b> et P est intacte.' + (i === 2 ? ' C\'est bien le résultat de l\'exemple du sujet : <code>max_pile(P, 2) = 1</code>.' : ''), log: 'renvoie ' + j });
        return t.steps;
      },
    });
  }
  /* ---------------- Q3 ---------------- */
  function simQ3(host) {
    const k = 'ex4_q3';
    const L = { qr: [F.line(k, 'Q = creer'), F.line(k, 'R = creer')], f: F.line(k, 'for k in range'), e1: F.line(k, 'empiler(Q, depiler(P))'), w2: F.line(k, 'while not est_vide(Q)'), e2: F.line(k, 'empiler(R, depiler(Q))'), w3: F.line(k, 'while not est_vide(R)'), e3: F.line(k, 'empiler(P, depiler(R))') };
    return new NSI.Stepper(host, {
      code: C(k), delay: 1200, params: { j: 3 },
      controls: [{ key: 'j', label: 'j =', choices: [[2, '2'], [3, '3 (exemple du sujet)'], [4, '4']] }],
      build(pr) {
        const j = pr.j;
        const t = new NSI.Tracer([pileP(), pileQ('Q', 'Q', 'auxiliaire 1'), pileQ('R', 'R', 'auxiliaire 2')]);
        const P = t.items('P'); for (let a = 0; a < j; a++) P[P.length - 1 - a].cls = 'mark';
        const mv = (a, b) => { const it = t.pop(a); t.push(b, it); return it; };
        t.snap({ title: 'Appel retourner(P, ' + j + ')', text: 'Les ' + j + ' éléments du haut (encadrés) doivent voir leur ordre inversé ; les autres ne bougent pas.', log: 'Appel, j = ' + j });
        t.hl(['Q', 'R']);
        t.snap({ line: L.qr, title: 'Deux piles auxiliaires Q et R', text: 'Pourquoi deux ? Un transfert inverse l\'ordre. Pour que les éléments reviennent <b>inversés</b> dans P, il faut un nombre <b>impair</b> de transferts : P → Q → R → P (trois transferts).', log: 'Q, R vides' });
        for (let a = 1; a <= j; a++) { const it = mv('P', 'Q'); t.hl(['P', 'Q']); t.snap({ tag: 'Transfert 1', line: [L.f, L.e1], title: 'empiler(Q, depiler(P)) : ' + it.v, text: 'Tour ' + a + ' sur ' + j + ' de la boucle for : on ne déplace que les ' + j + ' éléments du haut.', log: 'P → Q : ' + it.v }); }
        t.snap({ line: L.f, title: 'Fin du transfert 1 : ordre inversé dans Q', text: 'Q contient les ' + j + ' éléments, l\'ordre est inversé (1 inversion).', log: 'fin transfert 1' });
        while (t.items('Q').length) { const it = mv('Q', 'R'); t.hl(['Q', 'R']); t.snap({ tag: 'Transfert 2', line: [L.w2, L.e2], title: 'empiler(R, depiler(Q)) : ' + it.v, text: 'Deuxième transfert : l\'ordre s\'inverse de nouveau (dans R, on retrouve l\'ordre initial).', log: 'Q → R : ' + it.v }); }
        while (t.items('R').length) { const it = mv('R', 'P'); t.hl(['R', 'P']); t.snap({ tag: 'Transfert 3', line: [L.w3, L.e3], title: 'empiler(P, depiler(R)) : ' + it.v, text: 'Troisième transfert : retour dans P, avec une troisième inversion.', log: 'R → P : ' + it.v }); }
        t.hl(['P']);
        const res = t.items('P').slice().reverse().map(x => x.v);
        t.snap({ title: 'Résultat : ' + res.join(', ') + ' (du sommet vers la base)', text: 'Trois inversions = une inversion : les ' + j + ' éléments du haut sont dans l\'ordre inverse, le reste de P est inchangé.' + (j === 3 ? ' C\'est exactement le résultat attendu par le sujet : 5, 2, 4, 8.' : ''), log: 'Résultat' });
        return t.steps;
      },
    });
  }
  /* ---------------- Q4 ---------------- */
  function simQ4(host) { return new NSI.Pancakes(host); }

  const exempleCrepes = '<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px">' +
    F.boxStack(['6', '3', '9', '5'], '', 3) + ' ⟹ ' + F.boxStack(['9', '3', '6', '5'], '', 4) + ' ⟹ ' + F.boxStack(['5', '6', '3', '9'], '', 2) + ' ⟹ ' + F.boxStack(['6', '5', '3', '9'], '', 3) + ' ⟹ ' + F.boxStack(['3', '5', '6', '9'], '', 0) + ' fin</div>';

  NSI.EXOS.push({
    id: 'ex4', num: 4, title: 'Piles et tri de crêpes', short: 'Piles et tri de crêpes',
    points: 'barème non indiqué dans le PDF', source: 'Bac 2021 · Sujet zéro (v2) J0 · exercice 1 d\'origine', pages: [9, 10, 11],
    pitch: 'Transfert, hauteur, maximum, retournement et tri de crêpes avec des piles auxiliaires.',
    intro: intro4,
    questions: [
      {
        id: 'ex4-q1', label: 'Question 1', title: 'Transfert d\'une pile dans une autre', pages: [9], test: 'ex4-q1', preset: 'ex4-q1',
        enonce: '<p><b>Question 1</b> On suppose dans cette question que le contenu de la pile <code>P</code> est le suivant (les éléments étant empilés par le haut) :</p><p style="text-align:center">' + figP + '</p><p>Quel sera le contenu de la pile <code>Q</code> après exécution de la suite d\'instructions suivante ?</p>' + U.codeBlock(C('ex4_q1')),
        demande: '<p>Donner le contenu de Q (du sommet vers la base) après la boucle.</p>',
        rappel: '<ul><li>Le sommet est en haut : ici 4 est au sommet, 8 à la base.</li><li><code>empiler(Q, depiler(P))</code> déplace le sommet de P vers le sommet de Q.</li></ul>',
        analyse: '<p>La boucle déplace les éléments un par un jusqu\'à vider P. Le premier déplacé (le sommet de P) se retrouve au fond de Q : l\'ordre s\'inverse.</p>',
        raisonnement: ['Tour 1 : on dépile 4, on l\'empile dans Q → Q = 4.', 'Tour 2 : on dépile 2 → Q = 2, 4 (2 au sommet).', 'Tour 3 : on dépile 5 → Q = 5, 2, 4.', 'Tour 4 : on dépile 8 → Q = 8, 5, 2, 4. P est vide, la boucle s\'arrête.'],
        simIntro: 'Chaque tour de boucle déplace un disque de P vers Q.',
        sim: simQ1,
        code: 'ex4_q1', codeNote: '<p>Code fourni par le sujet ; explication :</p>',
        lignes: [['Q = creer_pile_vide()', 'Crée la pile Q, vide.'], ['while not est_vide(P):', 'Tant que P contient au moins un élément…'], ['empiler(Q, depiler(P))', '… on retire le sommet de P et on le pose sur Q.']],
        resultat: '<div style="display:flex;gap:26px;align-items:center;justify-content:center;flex-wrap:wrap">' + F.boxStack(['8', '5', '2', '4'], 'Q') + '<p style="margin:0">Q contient, du <b>sommet</b> vers la base : <b>8, 5, 2, 4</b>.<br>(P est vide.)</p></div>',
        erreurs: ['Répondre 4, 2, 5, 8 (on oublie l\'inversion).', 'Croire que P est conservée : elle est vidée.', 'Confondre sommet et base dans la réponse.'],
        methode: '<p>Un transfert complet pile → pile <b>retourne</b> la pile. C\'est la brique de base de toutes les questions suivantes (hauteur, maximum, retournement).</p>',
      },
      {
        id: 'ex4-q21', label: 'Question 2.1', title: 'Compléter hauteur_pile(P)', pages: [10], test: 'ex4-q21', preset: 'ex4-q21',
        enonce: '<p><b>Question 2</b></p><p><b>1.</b> On appelle <i>hauteur</i> d\'une pile le nombre d\'éléments qu\'elle contient. La fonction <code>hauteur_pile</code> prend en paramètre une pile <code>P</code> et renvoie sa hauteur. Après appel de cette fonction, la pile <code>P</code> doit avoir retrouvé son état d\'origine.</p><p><b>Exemple :</b> si P est la pile de la question 1 : <code>hauteur_pile(P) = 4</code>.</p><p>Recopier et compléter sur votre copie le programme Python suivant implémentant la fonction <code>hauteur_pile</code> en remplaçant les <code>???</code> par les bonnes instructions.</p>' + U.codeBlock('def hauteur_pile(P):\n    Q = creer_pile_vide()\n    n = 0\n    while not(est_vide(P)):\n        ???\n        x = depiler(P)\n        empiler(Q,x)\n    while not(est_vide(Q)):\n        ???\n        empiler(P, x)\n    return ???'),
        alerte: F.alerte('Position des ??? respectée', '<p>Dans le PDF, le premier <code>???</code> est à la ligne 5, <b>avant</b> <code>x = depiler(P)</code> : on y place <code>n = n + 1</code> (le résultat serait le même après <code>empiler(Q,x)</code>, mais on respecte la structure imposée).</p>'),
        demande: '<p>Remplacer les trois <code>???</code> (lignes 5, 9 et 11).</p>',
        rappel: '<ul><li>Compter = initialiser un compteur à 0 puis lui ajouter 1 à chaque élément.</li><li>Dans la 2<sup>e</sup> boucle, la variable <code>x</code> doit recevoir une valeur <b>avant</b> <code>empiler(P, x)</code>.</li></ul>',
        analyse: '<p>Le programme suit le schéma « vider en comptant, puis reconstruire ». Rôle des éléments : <b>Q</b> stocke temporairement les éléments ; <b>n</b> compte ; la boucle 1 vide P dans Q en comptant ; la boucle 2 vide Q dans P (double inversion → ordre initial) ; on renvoie n.</p>',
        raisonnement: ['Ligne 5 : chaque tour de la boucle 1 traite un élément → <code>n = n + 1</code>.', 'Ligne 9 : il faut récupérer l\'élément à remettre dans P → <code>x = depiler(Q)</code>.', 'Ligne 11 : on renvoie la hauteur → <code>return n</code>.'],
        simIntro: 'Suivez Q, n et x pendant les deux boucles.',
        sim: simQ21,
        code: 'ex4_q21',
        lignes: [['Q = creer_pile_vide()', '<b>Rôle de Q</b> : pile auxiliaire qui reçoit les éléments de P pour pouvoir les remettre ensuite.'], ['n = 0', '<b>Compteur</b> : aucun élément compté au départ.'], ['while not(est_vide(P)):', '<b>Boucle 1</b> : tant que P n\'est pas vide.'], ['n = n + 1', '<b>??? n°1</b> : on compte l\'élément qui va être retiré.'], ['x = depiler(P)', 'On retire le sommet de P.'], ['empiler(Q, x)', 'On le range dans Q.'], ['while not(est_vide(Q)):', '<b>Boucle 2</b> : restauration de P.'], ['x = depiler(Q)', '<b>??? n°2</b> : on reprend le sommet de Q.'], ['empiler(P, x)', 'On le remet dans P. Après cette boucle, P est dans son état d\'origine (deux inversions).'], ['return n', '<b>??? n°3</b> : la valeur renvoyée est la hauteur (4 pour l\'exemple).']],
        resultat: '<p>Les trois instructions manquantes sont : ligne 5 <code>n = n + 1</code>, ligne 9 <code>x = depiler(Q)</code>, ligne 11 <code>return n</code>.</p>' + U.codeBlock(C('ex4_q21'), { hl: [5, 9, 11] }) + '<p>Vérifié : <code>hauteur_pile(P)</code> renvoie 4 pour la pile de la question 1, et P est restaurée ; pour une pile vide, on obtient 0.</p>',
        erreurs: ['Écrire <code>x = depiler(P)</code> à la ligne 9 : P est vide à ce moment-là → erreur.', 'Oublier la ligne 9 : <code>x</code> garderait la dernière valeur de la boucle 1 et on empilerait 4 fois la même valeur (et la boucle 2 ne s\'arrêterait jamais car Q ne se vide pas).', 'Écrire <code>return Q</code> ou <code>return x</code>.'],
        methode: '<p>Face à un code à trous, décrivez d\'abord <b>le rôle de chaque variable</b> et <b>de chaque boucle</b>, puis demandez-vous ce qui manque pour que chaque rôle soit rempli.</p>',
      },
      {
        id: 'ex4-q22', label: 'Question 2.2', title: 'Fonction max_pile(P, i)', pages: [10], test: 'ex4-q22', preset: 'ex4-q22',
        enonce: '<p><b>2.</b> Créer une fonction <code>max_pile</code> ayant pour paramètres une pile <code>P</code> et un entier <code>i</code>. Cette fonction renvoie la position <code>j</code> de l\'élément maximum parmi les <code>i</code> derniers éléments empilés de la pile <code>P</code>. Après appel de cette fonction, la pile <code>P</code> devra avoir retrouvé son état d\'origine. La position du sommet de la pile est <code>1</code>.</p><p><b>Exemple :</b> si P est la pile de la question 1 : <code>max_pile(P, 2) = 1</code></p>',
        alerte: F.alerte('Points non précisés par le sujet', '<ul><li><b>En cas d\'égalité</b> (deux éléments maximaux), le sujet ne dit pas quelle position renvoyer. La correction renvoie la position <b>la plus proche du sommet</b> (comparaison stricte <code>&gt;</code>). Pour le tri de crêpes, les deux choix conviennent.</li><li>On suppose <code>1 ≤ i ≤ hauteur de P</code> (précondition implicite).</li></ul>'),
        demande: '<p>Parcourir les <code>i</code> éléments du haut, retenir la <b>position</b> du plus grand, restaurer P, renvoyer cette position.</p>',
        rappel: '<ul><li>« Les i derniers éléments empilés » = les i éléments les plus proches du sommet.</li><li>Position : 1 pour le sommet, 2 pour l\'élément juste en dessous, etc.</li><li>Algorithme de recherche du maximum : on garde la meilleure valeur rencontrée (<code>maxi</code>) <b>et</b> sa position (<code>j</code>).</li></ul>',
        analyse: '<p>On combine deux schémas connus : la <b>recherche de maximum</b> et le <b>parcours avec restauration</b> (pile auxiliaire Q). Le compteur de position <code>k</code> vaut 1 pour le premier élément dépilé, 2 pour le deuxième, etc. On ne dépile que <code>i</code> éléments, donc une boucle <code>for</code> suffit.</p>',
        raisonnement: ['Dépiler le sommet (position 1), le ranger dans Q ; il devient le maximum provisoire : maxi = x, j = 1.', 'Pour k de 2 à i : dépiler x, le ranger dans Q ; si x > maxi, alors maxi = x et j = k.', 'Remettre tous les éléments de Q dans P (ordre initial rétabli).', 'Renvoyer j.', 'Vérification sur l\'exemple : P = 4, 2, 5, 8 et i = 2 → on compare 4 (pos 1) et 2 (pos 2) → maximum 4 en position <b>1</b>.'],
        simIntro: 'Choisissez i et observez la recherche (positions affichées à gauche des disques).',
        sim: simQ22,
        code: 'ex4_q22',
        lignes: [['Q = creer_pile_vide()', 'Pile auxiliaire pour conserver les éléments examinés.'], ['x = depiler(P)', 'Élément en position 1 (le sommet).'], ['empiler(Q, x)', 'On le met de côté.'], ['maxi = x', 'C\'est le maximum provisoire…'], ['j = 1', '… situé en position 1.'], ['for k in range(2, i + 1):', 'k prend les valeurs 2, 3, …, i : c\'est la position de l\'élément qu\'on va dépiler.'], ['x = depiler(P)', 'Élément en position k.'], ['empiler(Q, x)', 'On le met de côté.'], ['if x > maxi:', 'Est-il plus grand que le maximum provisoire ?'], ['maxi = x / j = k', 'Si oui, on met à jour la valeur maximale et sa position.'], ['while not est_vide(Q):', 'Restauration de P…'], ['empiler(P, depiler(Q))', '… les i éléments reviennent dans le même ordre (double inversion).'], ['return j', 'Position du maximum.']],
        resultat: '<p>Pour P = 4, 2, 5, 8 (sommet à gauche) : <code>max_pile(P, 2)</code> = <b>1</b> (exemple du sujet), <code>max_pile(P, 3)</code> = 3, <code>max_pile(P, 4)</code> = 4, et P est intacte après chaque appel (vérifié automatiquement).</p>',
        erreurs: ['Renvoyer la <b>valeur</b> maximale (maxi) au lieu de sa <b>position</b> (j).', 'Numéroter à partir de 0 alors que le sommet est en position 1.', 'Parcourir toute la pile au lieu des i premiers éléments.', 'Oublier de restaurer P.', 'Initialiser maxi à 0 : faux si tous les éléments étaient négatifs (ici on part du premier élément, ce qui est toujours correct).'],
        methode: '<p>Recherche de maximum = <b>initialiser avec le premier élément</b>, puis comparer chaque suivant. Si on demande une position, mémoriser la position <b>en même temps</b> que la valeur.</p>',
      },
      {
        id: 'ex4-q3', label: 'Question 3', title: 'Fonction retourner(P, j)', pages: [10], test: 'ex4-q3', preset: 'ex4-q3',
        enonce: '<p><b>Question 3</b> Créer une fonction <code>retourner</code> ayant pour paramètres une pile <code>P</code> et un entier <code>j</code>. Cette fonction inverse l\'ordre des <code>j</code> derniers éléments empilés et ne renvoie rien. On pourra utiliser deux piles auxiliaires.</p><p><b>Exemple :</b> si <code>P</code> est la pile de laquestion 1(a), après l\'appel de <code>retourner(P, 3)</code>, l\'état de la pile <code>P</code> sera :</p><p style="text-align:center">' + F.boxStack(['5', '2', '4', '8'], '', 3) + '</p>',
        alerte: F.alerte('Coquille dans le sujet', '<p>Le sujet parle de « la pile de laquestion 1(a) », mais la question 1 n\'a pas de partie (a) : il s\'agit de la pile <b>P de la question 1</b> (4, 2, 5, 8 du sommet vers la base), ce que confirme le résultat attendu 5, 2, 4, 8.</p>'),
        demande: '<p>Inverser l\'ordre des <code>j</code> éléments du haut de P, sans toucher aux autres, sans rien renvoyer.</p>',
        rappel: '<ul><li>Chaque transfert pile → pile inverse l\'ordre.</li><li>Nombre impair de transferts → ordre inversé ; nombre pair → ordre conservé.</li></ul>',
        analyse: '<p>Si l\'on transfère les j éléments dans Q puis directement de Q dans P, on fait deux inversions : rien ne change ! Il faut <b>trois</b> transferts : P → Q (j éléments), Q → R, R → P. D\'où les deux piles auxiliaires suggérées.</p>',
        raisonnement: ['Exemple j = 3, P = 4, 2, 5, 8.', 'P → Q (3 éléments) : Q = 5, 2, 4 (sommet à gauche) ; P = 8.', 'Q → R : R = 4, 2, 5.', 'R → P : on empile 4, puis 2, puis 5 → P = 5, 2, 4, 8. ✔ (résultat attendu)'],
        simIntro: 'Suivez les trois transferts ; les éléments à retourner sont encadrés.',
        sim: simQ3,
        code: 'ex4_q3',
        lignes: [['Q = creer_pile_vide()', 'Première pile auxiliaire.'], ['R = creer_pile_vide()', 'Seconde pile auxiliaire.'], ['for k in range(j):', 'Exactement j tours : on ne déplace que les j éléments du haut.'], ['empiler(Q, depiler(P))', 'Transfert 1 (inversion n°1).'], ['while not est_vide(Q):', 'Tant que Q n\'est pas vide…'], ['empiler(R, depiler(Q))', '… transfert 2 (inversion n°2).'], ['while not est_vide(R):', 'Tant que R n\'est pas vide…'], ['empiler(P, depiler(R))', '… transfert 3 (inversion n°3) : retour dans P.']],
        resultat: '<p>Après <code>retourner(P, 3)</code> avec P = 4, 2, 5, 8 : P = <b>5, 2, 4, 8</b> (du sommet vers la base), comme dans l\'énoncé (vérifié automatiquement).</p>',
        erreurs: ['N\'utiliser qu\'une pile auxiliaire avec deux transferts : la pile revient à l\'identique.', 'Utiliser <code>while not est_vide(P)</code> pour le premier transfert : on retournerait toute la pile au lieu de j éléments.', 'Renvoyer quelque chose : la fonction modifie P en place.'],
        methode: '<p>Comptez les inversions : <b>impair = retourné, pair = conservé</b>. C\'est la clé de nombreux exercices sur les piles auxiliaires.</p>',
      },
      {
        id: 'ex4-q4', label: 'Question 4', title: 'Le tri de crêpes', pages: [10, 11], test: 'ex4-q4', preset: 'ex4-q4',
        enonce: '<p><b>Question 4</b> L\'objectif de cette question est de trier une pile de crêpes.</p><p>On modélise une pile de crêpes par une pile d\'entiers représentant le diamètre de chaque crêpe. On souhaite réordonner les crêpes de la plus grande (placée en bas de la pile) à la plus petite (placée en haut de la pile).</p><p>On dispose uniquement d\'une spatule que l\'on peut insérer dans la pile de crêpes de façon à retourner l\'ensemble des crêpes qui lui sont au-dessus.</p><p>Le principe est le suivant :</p><ul><li>On recherche la plus grande crêpe.</li><li>On retourne la pile à partir de cette crêpe de façon à mettre cette plus grande crêpe tout en haut de la pile.</li><li>On retourne l\'ensemble de la pile de façon à ce que cette plus grande crêpe se retrouve tout en bas.</li><li>La plus grande crêpe étant à sa place, on recommence le principe avec le reste de la pile.</li></ul><p><b>Exemple :</b></p>' + exempleCrepes + '<p>Créer la fonction <code>tri_crepes</code> ayant pour paramètre une pile <code>P</code>. Cette fonction trie la pile <code>P</code> selon la méthode du tri crêpes et ne renvoie rien. On utilisera les fonctions créées dans les questions précédentes.</p><p><b>Exemple :</b> Si la pile P est ' + F.boxStack(['7', '14', '12', '5', '8']) + ', après l\'appel de <code>tri_crepes(P)</code>, la pile P devient ' + F.boxStack(['5', '7', '8', '12', '14']) + '.</p>',
        alerte: F.alerte('Lecture de l\'exemple et choix de la correction', '<ul><li>Dans le premier exemple, les crêpes en <b>gras</b> sont celles qui vont être retournées à l\'étape suivante.</li><li>L\'exemple s\'arrête dès que la pile est triée (« fin ») : à la dernière étape, la plus grande des deux crêpes restantes (5) est déjà en bas de la partie non triée. La correction ajoute donc le test <code>if j != i</code> qui évite deux retournements inutiles qui s\'annuleraient ; sans ce test la fonction resterait correcte, mais ferait deux mouvements de plus que l\'exemple.</li><li>La correction utilise uniquement <code>hauteur_pile</code>, <code>max_pile</code> et <code>retourner</code> (questions précédentes) : aucune nouvelle primitive.</li></ul>'),
        demande: '<p>Écrire <code>tri_crepes(P)</code> en réutilisant <code>hauteur_pile</code>, <code>max_pile</code> et <code>retourner</code>, pour trier P (plus petite en haut, plus grande en bas).</p>',
        rappel: '<ul><li><code>hauteur_pile(P)</code> : nombre de crêpes (P conservée).</li><li><code>max_pile(P, i)</code> : position (1 = sommet) de la plus grande crêpe parmi les i du haut (P conservée).</li><li><code>retourner(P, j)</code> : retourne les j crêpes du haut (comme un coup de spatule sous la j-ième crêpe).</li><li><code>range(n, 1, -1)</code> donne n, n−1, …, 2.</li></ul>',
        analyse: '<p>On maintient deux zones : en bas, une <b>partie triée</b> qui grandit d\'une crêpe à chaque tour ; en haut, une <b>partie non triée</b> de <code>i</code> crêpes. À chaque tour : trouver la plus grande crêpe de la partie non triée (<code>max_pile(P, i)</code> → position j), la faire monter au sommet (<code>retourner(P, j)</code>), puis la faire descendre tout en bas de la partie non triée (<code>retourner(P, i)</code>). Quand il ne reste qu\'une crêpe non triée, c\'est la plus petite : elle est à sa place.</p>',
        raisonnement: ['n = hauteur_pile(P) : au départ, les n crêpes sont non triées.', 'Pour i allant de n à 2 : j = max_pile(P, i).', 'Si j ≠ i : retourner(P, j) amène la plus grande crêpe au sommet, puis retourner(P, i) l\'envoie en position i (juste au-dessus de la partie triée).', 'La partie non triée a maintenant i − 1 crêpes : on recommence.', 'Vérification sur l\'exemple 6, 3, 9, 5 : i = 4, j = 3 → 9, 3, 6, 5 → 5, 6, 3, 9 ; i = 3, j = 2 → 6, 5, 3, 9 → 3, 5, 6, 9 ; i = 2, j = 2 = i → rien. Fin : 3, 5, 6, 9 ✔.'],
        simIntro: 'Simulation complète : spatule, retournements visibles, zones triée / non triée, historique et résumé au format du sujet. Testez aussi le second exemple ou votre propre pile.',
        sim: simQ4,
        code: 'ex4_q4',
        lignes: [['def tri_crepes(P):', 'P : pile d\'entiers (diamètres).'], ['"""…"""', 'Docstring.'], ['n = hauteur_pile(P)', 'Nombre total de crêpes (P est conservée par hauteur_pile).'], ['for i in range(n, 1, -1):', 'i = taille de la partie non triée : n, n−1, …, 2. On s\'arrête à 2 car une seule crêpe restante est forcément à sa place.'], ['j = max_pile(P, i)', 'Position de la plus grande crêpe parmi les i du haut.'], ['if j != i:', 'Si elle est déjà en position i (en bas de la partie non triée), il n\'y a rien à faire.'], ['retourner(P, j)', 'Coup de spatule sous la crêpe j : elle arrive au sommet.'], ['retourner(P, i)', 'Coup de spatule sous la crêpe i : la plus grande descend en position i, à sa place définitive.']],
        resultat: U.codeBlock(C('ex4_q4')) + '<p style="margin-top:10px">Vérifié automatiquement : 6, 3, 9, 5 → <b>3, 5, 6, 9</b> (avec exactement les étapes de l\'exemple) et 7, 14, 12, 5, 8 → <b>5, 7, 8, 12, 14</b> (du sommet vers la base).</p>',
        erreurs: ['Faire varier i de 1 à n : la partie non triée doit <b>diminuer</b>.', 'Écrire <code>retourner(P, n)</code> au lieu de <code>retourner(P, i)</code> : on détruirait la partie déjà triée.', 'Appeler <code>max_pile(P, n)</code> à chaque tour : on retrouverait toujours la même crêpe (la plus grande, déjà placée).', 'Réécrire les boucles de retournement au lieu d\'utiliser les fonctions des questions précédentes (demandé explicitement).', 'Confondre position (1 = sommet) et indice Python (0).'],
        methode: '<p>Pour un algorithme de tri : identifiez l\'<b>invariant</b> (« les crêpes du bas sont triées et à leur place définitive ») et ce qui fait progresser la boucle (la partie non triée perd une crêpe par tour). Puis écrivez le corps de boucle en réutilisant les fonctions déjà construites.</p>',
      },
    ],
  });
})(window);
