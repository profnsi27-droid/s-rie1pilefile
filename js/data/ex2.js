/* =====================================================================
   EXERCICE 2 — Pile et file en Python (numéroté « Exercice 5 » dans le PDF)
   Bac 2021 · Amérique du Nord J1 · exercice 5 d'origine (pages 4-5 du sujet)
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U; const F = NSI.F;
  const C = k => NSI.CODES[k];
  // File du sujet. Schéma : enfilement → "rouge" "vert" "jaune" "rouge" "jaune" → défilement
  // La tête (prochain élément à sortir) est le "jaune" de DROITE. items[0] = tête.
  const SCHEMA = ['rouge', 'vert', 'jaune', 'rouge', 'jaune'];
  const TETE_D_ABORD = SCHEMA.slice().reverse();
  const q = s => '"' + s + '"';
  const fileF = (id, label, items, sub) => ({ id, type: 'queue', label, sub, items, opts: { minW: 330 } });

  const interfaces =
    '<p>Les interfaces des structures de données abstraites <code>Pile</code> et <code>File</code> sont proposées ci-dessous. On utilisera uniquement les fonctions ci-dessous :</p>' +
    '<table class="grid"><tr><th class="l" colspan="2">Structure de données abstraite : Pile — Utilise : Élément, Booléen</th></tr>' +
    '<tr><td class="l"><code>creer_pile_vide : ∅ → Pile</code></td><td class="l"><code>creer_pile_vide()</code> renvoie une pile vide</td></tr>' +
    '<tr><td class="l"><code>est_vide : Pile → Booléen</code></td><td class="l"><code>est_vide(pile)</code> renvoie True si <code>pile</code> est vide, False sinon</td></tr>' +
    '<tr><td class="l"><code>empiler : Pile, Élément → ∅</code></td><td class="l"><code>empiler(pile, element)</code> ajoute <code>element</code> à la pile <code>pile</code></td></tr>' +
    '<tr><td class="l"><code>depiler : Pile → Élément</code></td><td class="l"><code>depiler(pile)</code> renvoie l\'élément au sommet de la <code>pile</code> en le retirant de la <code>pile</code></td></tr></table>' +
    '<table class="grid"><tr><th class="l" colspan="2">Structure de données abstraite : File — Utilise : Élément, Booléen</th></tr>' +
    '<tr><td class="l"><code>creer_file_vide : ∅ → File</code></td><td class="l"><code>creer_file_vide()</code> renvoie une file vide</td></tr>' +
    '<tr><td class="l"><code>est_vide : File → Booléen</code></td><td class="l"><code>est_vide(file)</code> renvoie True si <code>file</code> est vide, False sinon</td></tr>' +
    '<tr><td class="l"><code>enfiler : File, Élément → ∅</code></td><td class="l"><code>enfiler(file, element)</code> ajoute <code>element</code> dans la file <code>file</code></td></tr>' +
    '<tr><td class="l"><code>defiler : File → Élément</code></td><td class="l"><code>defiler(file)</code> renvoie l\'élément au sommet de la file <code>file</code> en le retirant de la file <code>file</code></td></tr></table>';
  const schemaF = '<div style="display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin:10px 0;font-size:15px">enfilement ⟶ <span style="border-top:1px solid #333;border-bottom:1px solid #333;padding:6px 12px;font-family:var(--mono)">' + SCHEMA.map(q).join(' ') + '</span> ⟶ défilement</div>';
  const notesInterface = F.alerte('Remarques de lecture du sujet', '<ul><li>Cet exercice porte le numéro <b>« Exercice 5 »</b> dans le PDF (il conserve la numérotation de son sujet d\'origine, comme l\'annonce la page de garde) ; il s\'agit du 2<sup>e</sup> exercice de la série.</li><li>La même fonction <code>est_vide</code> figure dans les deux interfaces : on l\'utilise donc aussi bien sur une pile que sur une file.</li><li>Pour une file, le sujet écrit « l\'élément au <i>sommet</i> de la file » : il s\'agit de la <b>tête</b> de la file (l\'élément qui sort en premier).</li><li>Sur le schéma, les éléments entrent par la gauche et sortent par la droite : la <b>tête est le "jaune" de droite</b>.</li></ul>');

  /* ---------------- Q1a ---------------- */
  function simQ1a(host) {
    const k = 'ex2_q1a'; const L1 = F.line(k, 'creer_pile_vide'), L2 = F.line(k, 'while'), L3 = F.line(k, 'empiler');
    return new NSI.Stepper(host, {
      code: C(k), delay: 1400,
      build() {
        const t = new NSI.Tracer([fileF('F', 'F', TETE_D_ABORD), 'break', { id: 'x', type: 'var', label: 'defiler(F)' }, { id: 'P', type: 'stack', label: 'P', items: [], opts: { cap: 5, minW: 130 } }]);
        t.get('P').label = 'P (pas encore créée)';
        t.snap({ title: 'État initial', text: 'La file F contient 5 éléments. La <b>tête</b> (prochain à sortir) est à droite : c\'est le "jaune" le plus à droite du schéma.', log: 'État initial' });
        t.get('P').label = 'P'; t.hl(['P']);
        t.snap({ line: L1, title: 'P = creer_pile_vide()', text: 'On crée une pile vide P.', log: 'P vide' });
        let tour = 0;
        while (t.items('F').length) {
          tour++;
          const it = t.shift('F'); t.setVar('x', it); t.hl(['F', 'x']);
          t.snap({ tag: 'Tour ' + tour, line: [L2, L3], title: 'est_vide(F) est faux → defiler(F) renvoie ' + q(it.v), text: 'F n\'est pas vide, on entre dans la boucle. <code>defiler(F)</code> retire la tête de F : ' + q(it.v) + '.', log: 'tour ' + tour + ' : defiler → ' + it.v });
          t.takeVar('x'); t.push('P', it); t.hl(['P']);
          t.snap({ tag: 'Tour ' + tour, line: L3, title: 'empiler(P, ' + q(it.v) + ')', text: q(it.v) + ' est posé au <b>sommet</b> de P' + (tour === 1 ? ' (il sera donc au fond de la pile à la fin).' : ', au-dessus des éléments déjà sortis.'), log: 'empiler ' + it.v });
        }
        t.setVar('x', undefined); t.hl(['F', 'P']);
        t.snap({ line: L2, title: 'est_vide(F) est vrai → fin de la boucle', text: '<b>F est vide</b> et P contient, du sommet vers la base : "rouge", "vert", "jaune", "rouge", "jaune".', why: 'Le premier élément sorti de F (le "jaune" de droite) a été empilé en premier : il est au fond. Le dernier sorti (le "rouge" de gauche) est au sommet. Une pile inverse l\'ordre de sortie.', log: 'Fin' });
        return t.steps;
      },
    });
  }
  /* ---------------- Q1b ---------------- */
  function simQ1b(host) {
    const k = 'ex2_q1b';
    const L = { ft: F.line(k, 'F_temp = creer'), n0: F.line(k, 'n = 0'), w1: F.line(k, 'while not est_vide(F)'), e1: F.line(k, 'enfiler(F_temp'), n1: F.line(k, 'n = n + 1'), w2: F.line(k, 'while not est_vide(F_temp)'), e2: F.line(k, 'enfiler(F, defiler'), r: F.line(k, 'return') };
    return new NSI.Stepper(host, {
      code: C(k), delay: 1300,
      build() {
        const t = new NSI.Tracer([fileF('F', 'F', TETE_D_ABORD, 'file à mesurer'), 'break', fileF('T', 'F_temp', [], 'file auxiliaire (sauvegarde)'), { id: 'n', type: 'var', label: 'n', value: '—' }]);
        t.snap({ title: 'Appel taille_file(F)', text: 'On ne dispose d\'aucune fonction « longueur » : la seule façon de compter est de <b>défiler</b> les éléments un par un. Mais défiler détruit la file… il faudra la reconstruire.', log: 'Appel' });
        t.setVar('n', 0); t.hl(['T', 'n']);
        t.snap({ line: [L.ft, L.n0], title: 'Initialisation : F_temp vide, n = 0', text: 'F_temp servira à garder les éléments <b>dans le même ordre</b> ; n compte les éléments.', log: 'F_temp vide, n = 0' });
        let n = 0;
        while (t.items('F').length) {
          const it = t.shift('F'); t.push('T', it); n++; t.setVar('n', n); t.hl(['F', 'T', 'n']);
          t.snap({ tag: 'Boucle 1', line: [L.w1, L.e1, L.n1], title: 'enfiler(F_temp, defiler(F)) ; n = ' + n, text: q(it.v) + ' passe de la tête de F à la queue de F_temp, et on le compte.', log: 'déplacé ' + it.v + ', n = ' + n });
        }
        t.hl(['F']);
        t.snap({ line: L.w1, title: 'F est vide : n = 5… mais F a été vidée !', text: 'Le comptage est terminé. Si on renvoyait n maintenant, l\'appelant récupérerait une file <b>vide</b> : l\'énoncé exige que F retrouve son état d\'origine.', log: 'fin boucle 1' });
        while (t.items('T').length) {
          const it = t.shift('T'); t.push('F', it); t.hl(['F', 'T']);
          t.snap({ tag: 'Boucle 2', line: [L.w2, L.e2], title: 'enfiler(F, defiler(F_temp)) : ' + q(it.v), text: 'On remet ' + q(it.v) + ' dans F. Comme F_temp est une <b>file</b>, les éléments reviennent dans le même ordre.', log: 'restauré ' + it.v });
        }
        t.hl(['F', 'n']);
        t.snap({ line: L.r, title: 'return n → 5', text: 'F est exactement dans son état initial (même contenu, même ordre) et la fonction renvoie <b>5</b>.', why: 'Une file auxiliaire conserve l\'ordre (FIFO puis FIFO). Une pile auxiliaire l\'aurait inversé.', log: 'renvoie 5' });
        return t.steps;
      },
    });
  }
  /* ---------------- Q2 ---------------- */
  function simQ2(host) {
    const k = 'ex2_q2';
    const L = { pt: F.line(k, 'P_temp = creer'), p: F.line(k, 'P = creer'), w1: F.line(k, 'while not est_vide(F)'), e1: F.line(k, 'empiler(P_temp'), w2: F.line(k, 'while not est_vide(P_temp)'), e2: F.line(k, 'empiler(P, depiler'), r: F.line(k, 'return') };
    return new NSI.Stepper(host, {
      code: C(k), delay: 1300,
      build() {
        const t = new NSI.Tracer([fileF('F', 'F', TETE_D_ABORD), 'break', { id: 'T', type: 'stack', label: 'P_temp', sub: 'pile intermédiaire', items: [], opts: { cap: 5 } }, { id: 'P', type: 'stack', label: 'P', sub: 'pile renvoyée', items: [], opts: { cap: 5 } }]);
        const order = [];
        t.snap({ title: 'Appel former_pile(F)', text: 'Objectif : le <b>1er</b> élément sorti de F doit être au <b>sommet</b> de P, le 2e juste en dessous, etc.', log: 'Appel' });
        t.hl(['T', 'P']);
        t.snap({ line: [L.pt, L.p], title: 'Création de deux piles vides', text: 'Un seul transfert F → pile mettrait le 1er sorti au fond (question 1a). On utilise donc une pile intermédiaire pour <b>inverser une seconde fois</b>.', log: 'P_temp, P vides' });
        while (t.items('F').length) {
          const it = t.shift('F'); order.push(it.v); t.push('T', it); t.hl(['F', 'T']);
          t.snap({ tag: 'Transfert 1', line: [L.w1, L.e1], title: 'empiler(P_temp, defiler(F)) : ' + q(it.v), text: 'Sortie n°' + order.length + ' de F.', log: 'F → P_temp : ' + it.v });
        }
        t.snap({ line: L.w1, title: 'F est vide', text: 'Dans P_temp, le 1er sorti ("jaune") est au <b>fond</b> : c\'est l\'inverse de ce qu\'on veut.', log: 'fin transfert 1' });
        while (t.items('T').length) {
          const it = t.move('T', 'P'); t.hl(['T', 'P']);
          t.snap({ tag: 'Transfert 2', line: [L.w2, L.e2], title: 'empiler(P, depiler(P_temp)) : ' + q(it.v), text: 'Le sommet de P_temp passe sur P.', log: 'P_temp → P : ' + it.v });
        }
        t.hl(['P']);
        t.snap({ line: L.r, title: 'return P', text: 'P contient, du sommet vers la base : <b>"jaune", "rouge", "jaune", "vert", "rouge"</b>, exactement comme sur le schéma de l\'énoncé.', why: 'Deux renversements successifs se compensent : l\'ordre de sortie de F est rétabli, du sommet vers la base.', log: 'renvoie P' });
        return t.steps;
      },
    });
  }
  /* ---------------- Q3 ---------------- */
  function simQ3(host) {
    const k = 'ex2_q3';
    const L = { init: [F.line(k, 'F_temp = creer'), F.line(k, 'n = 0')], w1: F.line(k, 'while not est_vide(F)'), x: F.line(k, 'x = defiler'), si: F.line(k, 'if x == elt'), inc: F.line(k, 'n = n + 1'), ef: F.line(k, 'enfiler(F_temp, x)'), w2: F.line(k, 'while not est_vide(F_temp)'), e2: F.line(k, 'enfiler(F, defiler'), r: F.line(k, 'return') };
    return new NSI.Stepper(host, {
      code: C(k), delay: 1300, params: { elt: 'rouge' },
      controls: [{ key: 'elt', label: 'elt =', choices: [['rouge', '"rouge"'], ['vert', '"vert"'], ['jaune', '"jaune"']] }],
      build(pr) {
        const elt = pr.elt;
        const t = new NSI.Tracer([fileF('F', 'F', TETE_D_ABORD), 'break', { id: 'x', type: 'var', label: 'x' }, { id: 'n', type: 'var', label: 'n', value: '—' }, { id: 'e', type: 'var', label: 'elt', value: q(elt) }, 'break', fileF('T', 'F_temp', [])]);
        t.snap({ title: 'Appel nb_elements(F, ' + q(elt) + ')', text: 'On va examiner chaque élément de F une fois, compter ceux qui valent ' + q(elt) + ', puis remettre F en état.', log: 'Appel' });
        t.setVar('n', 0); t.hl(['T', 'n']);
        t.snap({ line: L.init, title: 'F_temp vide et n = 0', text: 'Aucune occurrence comptée pour l\'instant.', log: 'n = 0' });
        let n = 0;
        while (t.items('F').length) {
          const it = t.shift('F'); t.setVar('x', it); const ok = it.v === elt; it.cls = ok ? 'ok' : 'ko';
          if (ok) { n++; t.setVar('n', n); }
          t.hl(ok ? ['x', 'n'] : ['x']);
          t.snap({ tag: 'Boucle 1', line: ok ? [L.x, L.si, L.inc] : [L.x, L.si], title: 'x = ' + q(it.v) + ' → x == elt est ' + (ok ? 'vrai : n = ' + n : 'faux'), text: ok ? 'C\'est une occurrence de ' + q(elt) + ' : on incrémente le compteur.' : 'Ce n\'est pas ' + q(elt) + ' : le compteur ne change pas.', log: 'x = ' + it.v + (ok ? ' ✓ n = ' + n : ' ✗') });
          t.takeVar('x'); it.cls = ''; t.push('T', it); t.hl(['T']);
          t.snap({ tag: 'Boucle 1', line: L.ef, title: 'enfiler(F_temp, x)', text: 'Quel que soit le résultat du test, on <b>conserve</b> x dans F_temp (sinon il serait perdu).', log: 'garde ' + it.v });
        }
        t.setVar('x', undefined);
        t.snap({ line: L.w1, title: 'F est vide : ' + n + ' occurrence(s) trouvée(s)', text: 'Il faut maintenant restaurer F.', log: 'fin boucle 1' });
        while (t.items('T').length) { const it = t.shift('T'); t.push('F', it); }
        t.hl(['F']);
        t.snap({ tag: 'Boucle 2', line: [L.w2, L.e2], title: 'Restauration : F_temp est reversée dans F', text: 'Les 5 éléments sont défilés de F_temp et ré-enfilés dans F, <b>dans le même ordre</b> (file → file).', log: 'F restaurée' });
        t.hl(['n']);
        t.snap({ line: L.r, title: 'return n → ' + n, text: 'nb_elements(F, ' + q(elt) + ') renvoie <b>' + n + '</b> et F est identique à son état de départ.', log: 'renvoie ' + n });
        return t.steps;
      },
    });
  }
  /* ---------------- Q4 : évaluateur interactif ---------------- */
  function simQ4(host) {
    const cnt = { rouge: 2, vert: 1, jaune: 2 };
    host.innerHTML = '<div class="card" style="margin:0;box-shadow:none">' +
      '<div data-scene></div>' +
      '<div class="btn-row" style="justify-content:center;margin:8px 0 14px">' +
      ['rouge', 'vert', 'jaune'].map(c => '<label style="display:flex;align-items:center;gap:6px;font-weight:700"><code>nb_' + c + '</code> = <input class="inp" type="number" min="0" max="9" value="' + cnt[c] + '" data-c="' + c + '" style="width:70px"></label>').join('') +
      '</div><div class="btn-row" style="justify-content:center;margin-bottom:10px"><button class="btn sm" data-p="2,1,2">Essayer (2, 1, 2)</button><button class="btn sm" data-p="1,2,2">Essayer (1, 2, 2)</button><button class="btn sm" data-p="5,0,5">Essayer (5, 0, 5)</button></div>' +
      '<div data-rows></div></div>';
    const t = new NSI.Tracer([fileF('F', 'F (inchangée par l\'appel)', TETE_D_ABORD)]);
    new NSI.Scene(U.$('[data-scene]', host)).render(t.snapshot(), false);
    function update() {
      const v = {}; U.$$('[data-c]', host).forEach(i => { v[i.dataset.c] = Math.max(0, parseInt(i.value || '0', 10)); });
      let all = true; let html = '';
      ['rouge', 'vert', 'jaune'].forEach(c => {
        const ok = cnt[c] <= v[c]; all = all && ok;
        html += '<div class="cond-row ' + (ok ? 'T' : 'F') + '"><code>nb_elements(F, "' + c + '") &lt;= nb_' + c + '</code><span>→ <b>' + cnt[c] + '</b> &lt;= <b>' + v[c] + '</b></span><span class="badge ' + (ok ? 'bool-T' : 'bool-F') + '">' + (ok ? 'True' : 'False') + '</span></div>';
      });
      html += '<div class="cond-row ' + (all ? 'T' : 'F') + '" style="border-width:2px"><b>verifier_contenu(F, ' + v.rouge + ', ' + v.vert + ', ' + v.jaune + ')</b> = condition 1 <code>and</code> condition 2 <code>and</code> condition 3<span class="badge ' + (all ? 'bool-T' : 'bool-F') + '">' + (all ? 'True' : 'False') + '</span></div>' +
        '<p style="font-size:14px;color:#4a5568;margin:6px 2px">' + (all ? 'Les trois conditions sont vraies : chaque couleur apparaît <b>au plus</b> le nombre de fois autorisé.' : 'Il suffit qu\'<b>une seule</b> condition soit fausse pour que le <code>and</code> donne False (et Python n\'évalue pas les conditions suivantes).') + '</p>';
      U.$('[data-rows]', host).innerHTML = html;
    }
    host.addEventListener('input', update);
    host.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; const p = b.dataset.p.split(','); U.$$('[data-c]', host).forEach((i, k) => { i.value = p[k]; }); update(); });
    update();
  }

  NSI.EXOS.push({
    id: 'ex2', num: 2, pdfNum: 'Exercice 5 (4 points)', title: 'Pile et file en Python', short: 'Pile et file en Python',
    points: '4 points', source: 'Bac 2021 · Amérique du Nord J1 · exercice 5 d\'origine', pages: [5, 6],
    pitch: 'Transferts file → pile, taille d\'une file, comptage d\'occurrences avec restauration.',
    intro: '<p><b>Exercice 5</b> (4 points).</p><p><i>Cet exercice porte sur la notion de pile, de file et sur la programmation de base en Python.</i></p>' + interfaces + notesInterface,
    questions: [
      {
        id: 'ex2-q1a', label: 'Question 1.a', title: 'Transférer une file dans une pile', pages: [5], test: 'ex2-q1a', preset: 'ex2-q1a',
        enonce: '<p><b>1. (a)</b> On considère la file <code>F</code> suivante :</p>' + schemaF + '<p>Quel sera le contenu de la pile <code>P</code> et de la file <code>F</code> après l\'exécution du programme Python suivant ?</p>' + U.codeBlock(C('ex2_q1a')),
        demande: '<p>Donner le contenu de <b>P</b> (en précisant le sommet) et celui de <b>F</b> après l\'exécution.</p>',
        rappel: '<ul><li><code>defiler(F)</code> renvoie et retire la <b>tête</b> de F.</li><li><code>empiler(P, x)</code> place x au <b>sommet</b> de P.</li><li><code>while not(est_vide(F))</code> : on répète tant que F contient des éléments.</li></ul>',
        analyse: '<p>Chaque tour de boucle fait sortir la tête de F et la pose sur P. Il faut donc déterminer l\'<b>ordre de sortie</b> de F (en lisant le schéma : on sort par la droite), puis se rappeler qu\'une pile renverse cet ordre.</p>',
        raisonnement: ['Ordre de sortie de F (de droite à gauche sur le schéma) : "jaune", "rouge", "jaune", "vert", "rouge".', 'Ils sont empilés dans cet ordre : "jaune" en premier (au fond), "rouge" en dernier (au sommet).', 'La boucle s\'arrête quand F est vide.', 'P, du sommet vers la base : "rouge", "vert", "jaune", "rouge", "jaune".'],
        simIntro: 'Suivez chaque tour de boucle : un élément quitte la tête de F et se pose au sommet de P.',
        sim: simQ1a,
        code: 'ex2_q1a',
        codeNote: '<p>Le code est fourni par le sujet ; voici son explication détaillée.</p>',
        lignes: [['P = creer_pile_vide()', 'Crée une pile vide P.'], ['while not(est_vide(F)):', 'Répète tant que la file contient au moins un élément.'], ['empiler(P, defiler(F))', 'Python évalue d\'abord <code>defiler(F)</code> (retire la tête de F), puis empile cette valeur sur P.']],
        resultat: '<div style="display:flex;gap:30px;align-items:center;justify-content:center;flex-wrap:wrap">' + F.boxStack(['"rouge"', '"vert"', '"jaune"', '"rouge"', '"jaune"'], 'P') + '<div><p style="margin:0"><b>P</b> contient, du <b>sommet</b> vers la base : "rouge", "vert", "jaune", "rouge", "jaune".</p><p style="margin:6px 0 0"><b>F</b> est <b>vide</b>.</p></div></div>',
        erreurs: ['Prendre le "rouge" de gauche pour la tête de la file : sur le schéma, le défilement se fait à droite.', 'Oublier de dire que F est vide à la fin (la question porte sur P <b>et</b> F).', 'Ne pas indiquer où est le sommet de P.'],
        methode: '<p>Pour un transfert file → pile : <b>le premier sorti finit au fond, le dernier sorti finit au sommet</b>. Lisez toujours les flèches d\'un schéma de file pour savoir où est la tête.</p>',
      },
      {
        id: 'ex2-q1b', label: 'Question 1.b', title: 'Fonction taille_file(F)', pages: [6], test: 'ex2-q1b', preset: 'ex2-q1b',
        enonce: '<p><b>(b)</b> Créer une fonction <i>taille_file</i> qui prend en paramètre une file <code>F</code> et qui renvoie le nombre d\'éléments qu\'elle contient. Après appel de cette fonction la file <code>F</code> doit avoir retrouvé son état d\'origine.</p>' + U.codeBlock('def taille_file(F):\n    """File -> Int"""'),
        demande: '<p>Compter les éléments de F avec les seules primitives, <b>puis restaurer F</b> à l\'identique (même contenu, même ordre), et renvoyer le nombre obtenu.</p>',
        rappel: '<ul><li>Aucune primitive ne donne la longueur : <code>len(F)</code> est interdit.</li><li>Pour lire une file, on la défile : cela la vide.</li><li>Une file auxiliaire conserve l\'ordre des éléments ; une pile auxiliaire l\'inverse.</li></ul>',
        analyse: '<p>Deux contraintes : <b>compter</b> (on défile chaque élément en incrémentant un compteur) et <b>ne rien détruire</b>. Chaque élément défilé doit donc être mis de côté dans une structure qui permettra de reconstruire F dans le même ordre : une seconde file.</p>',
        raisonnement: ['Créer une file auxiliaire <code>F_temp</code> et un compteur <code>n = 0</code>.', 'Tant que F n\'est pas vide : défiler un élément de F, l\'enfiler dans F_temp, ajouter 1 à n.', 'F est vide et F_temp contient tous les éléments dans le même ordre.', 'Tant que F_temp n\'est pas vide : défiler F_temp et enfiler dans F.', 'Renvoyer n.'],
        simIntro: 'Observez le comptage, puis la restauration de F.',
        sim: simQ1b,
        code: 'ex2_q1b',
        lignes: [['def taille_file(F):', 'En-tête imposé par le sujet.'], ['"""File -> Int"""', 'Signature : reçoit une File, renvoie un entier.'], ['F_temp = creer_file_vide()', 'File de sauvegarde.'], ['n = 0', 'Compteur d\'éléments.'], ['while not est_vide(F):', 'Première boucle : on parcourt F en la vidant.'], ['enfiler(F_temp, defiler(F))', 'On déplace la tête de F à la queue de F_temp.'], ['n = n + 1', 'On compte l\'élément déplacé.'], ['while not est_vide(F_temp):', 'Deuxième boucle : restauration.'], ['enfiler(F, defiler(F_temp))', 'Les éléments reviennent dans F, dans le même ordre.'], ['return n', 'On renvoie le nombre d\'éléments (5 pour la file de l\'exemple).']],
        resultat: '<p><code>taille_file(F)</code> renvoie <b>5</b> pour la file de l\'énoncé, et F est intacte après l\'appel (vérifié automatiquement, ainsi que le cas d\'une file vide → 0).</p>',
        erreurs: ['Ne pas restaurer F (consigne explicite de l\'énoncé).', 'Restaurer avec une <b>pile</b> auxiliaire : l\'ordre de F serait inversé.', 'Utiliser <code>len(F)</code> ou parcourir F avec <code>for</code> : interdit par l\'interface.', 'Placer <code>return n</code> à l\'intérieur de la première boucle.'],
        methode: '<p>Schéma type « <b>vider en comptant, puis reconstruire</b> » : file auxiliaire pour une file, pile auxiliaire pour une pile (voir la fonction <code>hauteur_pile</code> de l\'exercice 4, qui suit le même principe).</p>',
      },
      {
        id: 'ex2-q2', label: 'Question 2', title: 'Fonction former_pile(F)', pages: [6], test: 'ex2-q2', preset: 'ex2-q2',
        enonce: '<p><b>2.</b> Écrire une fonction <code>former_pile</code> qui prend en paramètre une file <code>F</code> et qui renvoie une pile <code>P</code> contenant les mêmes éléments que la file.</p><p>Le premier élément sorti de la file devra se trouver au sommet de la pile ; le deuxième élément sorti de la file devra se trouver juste en-dessous du sommet, etc.</p><p><b>Exemple :</b> si F = <span style="border-top:1px solid #333;border-bottom:1px solid #333;padding:2px 8px;font-family:var(--mono)">' + SCHEMA.map(q).join(' ') + '</span> alors l\'appel <code>former_pile(F)</code> va renvoyer la pile P ci-dessous :</p><p style="text-align:center">P = ' + F.boxStack(['"jaune"', '"rouge"', '"jaune"', '"vert"', '"rouge"']) + '</p>',
        alerte: F.alerte('Ce que le sujet ne précise pas', '<p>Le sujet n\'exige pas que F retrouve son état d\'origine dans cette question (contrairement aux questions 1b et 3). La correction proposée, comme les corrigés usuels, <b>vide F</b>. Si l\'on souhaitait la conserver, il faudrait la reconstruire comme dans <code>taille_file</code>.</p>'),
        demande: '<p>Construire et renvoyer une pile dont le <b>sommet</b> est le <b>premier</b> élément sorti de F.</p>',
        rappel: '<ul><li>Transfert direct file → pile (question 1a) : le premier sorti se retrouve <b>au fond</b>.</li><li>Transfert pile → pile : l\'ordre est inversé.</li><li>Deux inversions successives rétablissent l\'ordre.</li></ul>',
        analyse: '<p>Le transfert direct de la question 1a donne exactement l\'ordre inverse de celui demandé. Il faut donc inverser une deuxième fois : on transfère F dans une pile intermédiaire, puis cette pile dans la pile résultat.</p>',
        raisonnement: ['Créer deux piles vides : <code>P_temp</code> et <code>P</code>.', 'Transférer F dans P_temp : le premier sorti ("jaune" de droite) est au fond de P_temp.', 'Transférer P_temp dans P : l\'ordre s\'inverse, le premier sorti de F arrive au sommet de P.', 'Renvoyer P.'],
        simIntro: 'Deux transferts successifs : F → P_temp, puis P_temp → P.',
        sim: simQ2,
        code: 'ex2_q2',
        lignes: [['P_temp = creer_pile_vide()', 'Pile intermédiaire.'], ['P = creer_pile_vide()', 'Pile qui sera renvoyée.'], ['while not est_vide(F):', 'Tant que F contient des éléments…'], ['empiler(P_temp, defiler(F))', '… on les empile dans P_temp (le 1er sorti au fond).'], ['while not est_vide(P_temp):', 'Tant que P_temp n\'est pas vide…'], ['empiler(P, depiler(P_temp))', '… on renverse P_temp dans P (le 1er sorti de F se retrouve au sommet).'], ['return P', 'On renvoie la pile construite.']],
        resultat: '<p>Pour la file de l\'exemple, <code>former_pile(F)</code> renvoie la pile ' + F.boxStack(['"jaune"', '"rouge"', '"jaune"', '"vert"', '"rouge"']) + ' (sommet en haut), conforme au schéma de l\'énoncé (vérifié automatiquement).</p>',
        erreurs: ['Recopier le code de la question 1a : on obtient la pile inversée (sommet "rouge").', 'Oublier <code>return P</code>.', 'Écrire <code>P = F</code> : une file n\'est pas une pile, et ce ne serait pas une nouvelle structure.'],
        methode: '<p>Vérifiez toujours votre fonction sur l\'exemple de l\'énoncé en déroulant les transferts au brouillon : <b>file → pile inverse, pile → pile inverse</b>.</p>',
      },
      {
        id: 'ex2-q3', label: 'Question 3', title: 'Fonction nb_elements(F, elt)', pages: [6], test: 'ex2-q3', preset: 'ex2-q3',
        enonce: '<p><b>3.</b> Écrire une fonction <i>nb_ elements</i> qui prend en paramètres une file <code>F</code> et un élément <code>elt</code> et qui renvoie le nombre de fois où <code>elt</code> est présent dans la file <code>F</code>.</p><p>Après appel de cette fonction la file <code>F</code> doit avoir retrouvé son état d\'origine.</p>',
        demande: '<p>Compter les occurrences de <code>elt</code> dans F et laisser F <b>exactement</b> comme au départ.</p>',
        rappel: '<ul><li>Même principe que <code>taille_file</code> : défiler, mettre de côté dans une file auxiliaire, restaurer.</li><li>On compare avec <code>==</code> (et non <code>=</code>, qui est l\'affectation).</li></ul>',
        analyse: '<p>C\'est <code>taille_file</code> avec un compteur <b>conditionnel</b> : on n\'ajoute 1 que si l\'élément défilé est égal à <code>elt</code>. Attention : il faut garder la valeur défilée dans une variable, car on en a besoin deux fois (pour le test et pour la sauvegarde).</p>',
        raisonnement: ['F_temp vide, n = 0.', 'Tant que F n\'est pas vide : <code>x = defiler(F)</code>.', 'Si <code>x == elt</code>, ajouter 1 à n.', 'Dans tous les cas, enfiler x dans F_temp.', 'Restaurer F à partir de F_temp, puis renvoyer n.'],
        simIntro: 'Choisissez la couleur recherchée : chaque élément est examiné, compté s\'il correspond, puis conservé.',
        sim: simQ3,
        code: 'ex2_q3',
        lignes: [['F_temp = creer_file_vide()', 'File de sauvegarde.'], ['n = 0', 'Nombre d\'occurrences trouvées.'], ['while not est_vide(F):', 'Parcours de F.'], ['x = defiler(F)', 'On mémorise l\'élément défilé dans x (on va l\'utiliser deux fois).'], ['if x == elt:', 'Est-ce une occurrence ?'], ['n = n + 1', 'Oui : on la compte.'], ['enfiler(F_temp, x)', 'Dans tous les cas, on garde x (instruction hors du if !).'], ['while not est_vide(F_temp):', 'Restauration…'], ['enfiler(F, defiler(F_temp))', '… dans le même ordre.'], ['return n', 'Résultat.']],
        resultat: '<p>Sur la file de l\'énoncé : <code>nb_elements(F, "rouge")</code> = <b>2</b>, <code>nb_elements(F, "vert")</code> = <b>1</b>, <code>nb_elements(F, "jaune")</code> = <b>2</b> (et 0 pour une couleur absente). F est inchangée (vérifié automatiquement).</p>',
        erreurs: ['Écrire <code>if defiler(F) == elt:</code> puis <code>enfiler(F_temp, defiler(F))</code> : on défile <b>deux</b> éléments par tour.', 'Placer <code>enfiler(F_temp, x)</code> dans le <code>if</code> : les éléments différents de elt seraient perdus.', 'Oublier la restauration.', 'Confondre <code>=</code> et <code>==</code>.'],
        methode: '<p>Dès qu\'une valeur défilée/dépilée sert plusieurs fois, <b>stockez-la dans une variable</b>. Parcours avec restauration = « défiler → traiter → sauvegarder », puis « tout remettre ».</p>',
      },
      {
        id: 'ex2-q4', label: 'Question 4', title: 'Fonction verifier_contenu', pages: [6], test: 'ex2-q4', preset: 'ex2-q4',
        enonce: '<p><b>4.</b> Écrire une fonction <code>verifier_contenu</code> qui prend en paramètres une file <code>F</code> et trois entiers : <code>nb_rouge</code>, <code>nb_vert</code> et <code>nb_jaune</code>.</p><p>Cette fonction renvoie le booléen <code>True</code> si "rouge" apparaît au plus <code>nb_rouge</code> fois dans la file <code>F</code>, "vert" apparaît au plus <code>nb_vert</code> fois dans la file <code>F</code> et "jaune" apparaît au plus <code>nb_jaune</code> fois dans la file <code>F</code>. Elle renvoie <code>False</code> sinon. On pourra utiliser les fonctions précédentes.</p>',
        alerte: F.alerte('Différence avec la consigne de réalisation du site', '<p>La consigne de réalisation indiquait « nombre de "rouge" <b>supérieur ou égal</b> à nb_rouge ». Or <b>le PDF dit « au plus nb_rouge fois »</b>, c\'est-à-dire un nombre d\'occurrences <b>inférieur ou égal</b> à nb_rouge. La correction respecte le PDF : on utilise <code>&lt;=</code>.</p>'),
        demande: '<p>Renvoyer <code>True</code> si les trois conditions « au plus » sont vraies simultanément, <code>False</code> sinon.</p>',
        rappel: '<ul><li>« au plus k fois » ⇔ nombre d\'occurrences <code>&lt;= k</code>.</li><li><code>A and B and C</code> est vrai si et seulement si A, B et C sont vrais.</li><li>Une comparaison est déjà un booléen : on peut la renvoyer directement.</li><li><code>nb_elements</code> (question 3) laisse F intacte : on peut donc l\'appeler trois fois de suite.</li></ul>',
        analyse: '<p>On réutilise <code>nb_elements</code> pour compter chaque couleur. Comme elle restaure F, les trois appels voient la même file. Il ne reste qu\'à combiner trois comparaisons avec <code>and</code>.</p>',
        raisonnement: ['Traduire « "rouge" apparaît au plus nb_rouge fois » : <code>nb_elements(F, "rouge") &lt;= nb_rouge</code>.', 'Idem pour "vert" et "jaune".', 'Les trois doivent être vraies en même temps : on les relie par <code>and</code>.', 'On renvoie directement le résultat de l\'expression booléenne.'],
        simIntro: 'Modifiez nb_rouge, nb_vert et nb_jaune : chaque condition est évaluée en direct sur la file de l\'énoncé (2 rouges, 1 vert, 2 jaunes).',
        sim: simQ4,
        code: 'ex2_q4',
        lignes: [['def verifier_contenu(F, nb_rouge, nb_vert, nb_jaune):', 'Une file et trois entiers.'], ['"""File, Int, Int, Int -> Bool"""', 'Signature.'], ['return (nb_elements(F, "rouge") <= nb_rouge', 'Première condition : au plus nb_rouge "rouge". Les parenthèses permettent d\'écrire l\'expression sur plusieurs lignes.'], ['and nb_elements(F, "vert") <= nb_vert', 'Deuxième condition, reliée par <code>and</code>.'], ['and nb_elements(F, "jaune") <= nb_jaune)', 'Troisième condition. Si une condition est fausse, les suivantes ne sont pas évaluées (évaluation paresseuse) et le résultat est False.']],
        extra: '<h3 style="margin:18px 0 6px;color:var(--nuit)">Table de vérité du « and »</h3><table class="grid" style="max-width:420px"><tr><th>A</th><th>B</th><th>A and B</th></tr><tr><td class="bool-T">True</td><td class="bool-T">True</td><td class="bool-T">True</td></tr><tr><td class="bool-T">True</td><td class="bool-F">False</td><td class="bool-F">False</td></tr><tr><td class="bool-F">False</td><td class="bool-T">True</td><td class="bool-F">False</td></tr><tr><td class="bool-F">False</td><td class="bool-F">False</td><td class="bool-F">False</td></tr></table>',
        resultat: '<p>Sur la file de l\'énoncé (2 rouges, 1 vert, 2 jaunes) : <code>verifier_contenu(F, 2, 1, 2)</code> → <b>True</b> ; <code>verifier_contenu(F, 1, 2, 2)</code> → <b>False</b> (il y a 2 rouges, plus que 1) ; F reste inchangée (vérifié automatiquement).</p>',
        erreurs: ['Utiliser <code>&gt;=</code> : contresens sur « au plus ».', 'Utiliser <code>&lt;</code> : « au plus 2 » autorise 2.', 'Utiliser <code>or</code> : une seule condition vraie suffirait.', 'Écrire <code>if condition: return True else: return False</code> : correct mais lourd.', 'Recompter « à la main » avec des boucles alors que l\'énoncé invite à réutiliser les fonctions précédentes.'],
        methode: '<p>Traduisez le vocabulaire : « au plus » → <code>&lt;=</code> ; « au moins » → <code>&gt;=</code> ; « et » → <code>and</code>. Réutilisez les fonctions déjà écrites : c\'est attendu et ça rapporte des points.</p>',
      },
    ],
  });
})(window);
