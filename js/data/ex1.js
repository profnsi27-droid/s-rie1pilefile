/* =====================================================================
   EXERCICE 1 — Structures de données linéaires (Piles, Files)
   Bac 2021 · Métropole J2 · exercice 5 d'origine · 4 points (pages 1-2 du sujet)
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U; const F = NSI.F;
  const C = k => NSI.CODES[k];
  NSI.EXOS = NSI.EXOS || [];

  /* ---------- outil : vue "logique" de la file représentée par (p1, p2) ---------- */
  function vueFile(t) {
    const p1 = t.items('p1'), p2 = t.items('p2');
    // Ordre réel de la file = ordre d'arrivée (le plus ancien en tête).
    // Hors transvasement, il vaut « p2 du sommet vers la base, puis p1 de la base vers le sommet » ;
    // pendant un transvasement cette formule est fausse : on trie donc par rang d'arrivée
    // (numéro de « psN » dans le sujet, sinon ordre de création des éléments).
    const all = p2.slice().reverse().concat(p1);
    const rang = it => { const m = /^ps(\d+)$/.exec(String(it.v)); return m ? +m[1] : +String(it.id).split('_').pop(); };
    all.sort((a, b) => rang(a) - rang(b));
    t.get('vue').items = all.map(it => ({ id: 'L' + it.id, v: it.v, txt: it.txt }));
  }
  const layoutFile = (p1, p2, extra) => [
    { id: 'p1', type: 'stack', label: 'p1 = file[0]', sub: 'on y empile les arrivées', items: p1, opts: { cap: 5 } },
    { id: 'p2', type: 'stack', label: 'p2 = file[1]', sub: 'on y dépile les sorties', items: p2, opts: { cap: 5 } },
  ].concat(extra || []).concat(['break', { id: 'vue', type: 'queue', label: 'Vue logique de la file', sub: 'ordre réel de sortie (FIFO)', items: [], opts: { minW: 300, inLabel: 'entrée<b>→</b>', outLabel: 'sortie<b>→</b>' } }]);

  /* =================== Q1 : simulation FIFO / LIFO =================== */
  function simQ1(host) {
    return new NSI.Stepper(host, {
      delay: 1500,
      build() {
        const procs = ['P1', 'P2', 'P3', 'P4'];
        const t = new NSI.Tracer([
          { id: 'arr', type: 'out', label: 'Processus en attente d\'arrivée', items: procs },
          'break',
          { id: 'f', type: 'queue', label: 'Une FILE', sub: 'premier entré, premier sorti', items: [], opts: { minW: 270 } },
          { id: 'p', type: 'stack', label: 'Une PILE', sub: 'dernier entré, premier sorti', items: [], opts: { cap: 4 } },
          'break',
          { id: 'of', type: 'out', label: 'Ordre d\'exécution avec la file', items: [] },
          { id: 'op', type: 'out', label: 'Ordre d\'exécution avec la pile', items: [] },
        ]);
        t.snap({ title: 'Situation de départ', text: 'Quatre processus vont arriver dans l\'ordre <b>P1, P2, P3, P4</b>. On va les ranger, en parallèle, dans une file et dans une pile, puis observer dans quel ordre ils ressortent.', log: 'Départ' });
        procs.forEach((p, k) => {
          const it = t.shift('arr'); t.push('f', it); t.push('p', t.mk(p, { cls: 'new' }));
          t.hl(['f', 'p']);
          t.snap({ tag: 'Arrivée ' + (k + 1), title: p + ' arrive', text: 'Dans la file, ' + p + ' se place <b>en queue</b> (derrière les précédents). Dans la pile, ' + p + ' se place <b>au sommet</b> (au-dessus des précédents).', log: p + ' arrive' });
          t.clearMarks();
        });
        for (let k = 0; k < 4; k++) {
          const a = t.shift('f'); t.push('of', a);
          const b = t.pop('p'); t.push('op', b);
          t.hl(['of', 'op']);
          t.snap({ tag: 'Sortie ' + (k + 1), title: 'On exécute le processus suivant', text: 'La file libère <b>' + a.v + '</b> (celui qui est <b>en tête</b>, arrivé le plus tôt). La pile libère <b>' + b.v + '</b> (celui qui est <b>au sommet</b>, arrivé le plus tard).', log: 'File → ' + a.v + ' | Pile → ' + b.v });
        }
        t.hl(['of']);
        t.snap({ title: 'Conclusion : seule la file respecte l\'ordre d\'arrivée', text: 'Avec la file, les processus sont exécutés dans l\'ordre <b>P1, P2, P3, P4</b> : c\'est exactement l\'ordre d\'arrivée → <b>FIFO</b>. Avec la pile, l\'ordre est inversé (P4, P3, P2, P1) → c\'est le mode <b>LIFO</b>.', why: 'Une file ajoute à une extrémité (la queue) et retire à l\'autre (la tête). Une pile ajoute et retire du même côté (le sommet).', log: 'Conclusion' });
        return t.steps;
      },
    });
  }

  /* =================== Q2 : simulateur interactif liste + deux piles =================== */
  function simQ2(host) {
    host.innerHTML =
      '<div class="seg" style="margin-bottom:10px" data-tabs><button class="on" data-tab="A">Partie A · La liste Python lst</button><button data-tab="B">Partie B · La file représentée par deux piles</button></div>' +
      '<div data-pane="A"></div><div data-pane="B" style="display:none"></div>';
    U.$('[data-tabs]', host).addEventListener('click', e => {
      const b = e.target.closest('[data-tab]'); if (!b) return;
      U.$$('[data-tab]', host).forEach(x => x.classList.toggle('on', x === b));
      U.$$('[data-pane]', host).forEach(p => { p.style.display = p.dataset.pane === b.dataset.tab ? '' : 'none'; });
    });
    paneListe(U.$('[data-pane="A"]', host));
    paneDeuxPiles(U.$('[data-pane="B"]', host));
  }
  function paneListe(host) {
    host.innerHTML = '<div class="sim-panel"><div class="sim-stage"><div data-scene style="flex:1"></div><div class="sim-msg" data-msg></div></div>' +
      '<div class="sim-ctrl"><div class="btn-row"><button class="btn orange" data-a="aj">ajouter(lst, proc)</button><button class="btn primary" data-a="re">retirer(lst)</button><button class="btn" data-a="raz">' + U.icon('reset') + 'Recommencer</button></div>' +
      '<div data-code></div><label>Journal des appels</label><div class="sim-log" data-log></div></div></div>';
    let t, n, busy = false;
    const sc = new NSI.Scene(U.$('[data-scene]', host));
    const msg = (h, c) => { const m = U.$('[data-msg]', host); m.className = 'sim-msg ' + (c || ''); m.innerHTML = h; };
    const log = (h, c) => { const l = U.$('[data-log]', host); l.insertAdjacentHTML('beforeend', '<div class="' + (c || '') + '">' + h + '</div>'); l.scrollTop = l.scrollHeight; };
    const codeA = 'def ajouter(lst, proc):\n    lst.append(proc)      # ajout en FIN de liste (queue)\n\ndef retirer(lst):        # fournie par le sujet\n    ...                   # renvoie lst[0] puis le supprime (tête)';
    U.$('[data-code]', host).innerHTML = U.codeBlock(codeA);
    const pre = U.$('[data-code] pre', host);
    function reset() {
      n = 3;
      t = new NSI.Tracer([{ id: 'lst', type: 'list', label: 'lst', sub: 'indice 0 = tête de la file · dernier indice = queue', items: ['ps1', 'ps2', 'ps3'] }, 'break', { id: 'out', type: 'out', label: 'Processus retirés (exécutés)', items: [] }]);
      sc.render(t.snapshot(), false); U.$('[data-log]', host).innerHTML = '';
      msg('La liste <code>lst</code> contient trois processus en attente. Cliquez sur <b>ajouter</b> pour faire arriver un nouveau processus, ou sur <b>retirer</b> pour exécuter le premier.');
      U.highlightLines(pre, []);
    }
    host.addEventListener('click', async e => {
      const b = e.target.closest('[data-a]'); if (!b || busy) return;
      if (b.dataset.a === 'raz') return reset();
      if (b.dataset.a === 'aj') {
        if (t.items('lst').length >= 7) return msg('La démonstration est limitée à 7 éléments : retirez-en un d\'abord.', 'ko');
        n++; const p = 'ps' + n; const it = t.push('lst', t.mk(p, { cls: 'new' }));
        sc.render(t.snapshot()); it.cls = '';
        U.highlightLines(pre, [2]);
        msg('<code>ajouter(lst, "' + p + '")</code> exécute <code>lst.append("' + p + '")</code> : « ' + p + ' » est placé <b>à la fin</b> de la liste, à l\'indice ' + (t.items('lst').length - 1) + '. Les autres éléments ne bougent pas.', 'ok');
        log('ajouter(lst, "' + p + '")  →  lst = [' + t.items('lst').map(x => "'" + x.v + "'").join(', ') + ']', 'ok');
      } else {
        U.highlightLines(pre, [4, 5]);
        if (!t.items('lst').length) { msg('La liste est vide : <code>lst[0]</code> provoquerait une erreur <code>IndexError</code>. Il faut vérifier qu\'il reste un processus avant d\'appeler <code>retirer</code>.', 'ko'); log('retirer(lst)  →  IndexError (liste vide)', 'ko'); return; }
        busy = true;
        t.mark('lst', 0, 'mark'); sc.render(t.snapshot()); await U.sleep(450);
        const it = t.shift('lst'); it.cls = ''; t.push('out', it); sc.render(t.snapshot());
        msg('<code>retirer(lst)</code> renvoie <code>lst[0]</code> = « ' + it.v + ' » (le plus ancien) puis le supprime : tous les autres éléments <b>avancent d\'un rang</b> (leurs indices diminuent de 1).', 'ok');
        log('retirer(lst)  →  renvoie \'' + it.v + '\'', 'info');
        busy = false;
      }
    });
    reset();
  }
  function paneDeuxPiles(host) {
    host.innerHTML = '<div class="sim-panel"><div class="sim-stage"><div data-scene style="flex:1"></div><div class="sim-msg" data-msg></div></div>' +
      '<div class="sim-ctrl"><div class="btn-row"><button class="btn orange" data-a="enf">enfiler(file, elt)</button><button class="btn primary" data-a="def">defiler(file)</button><button class="btn" data-a="raz">' + U.icon('reset') + 'Recommencer</button></div>' +
      '<div class="callout" style="margin:0;font-size:13.5px"><b>Règles du sujet</b>enfiler → on empile dans <code>p1</code>.<br>defiler → si <code>p2</code> n\'est pas vide, on dépile <code>p2</code> ; sinon on transvase <code>p1</code> dans <code>p2</code> puis on dépile <code>p2</code>.</div>' +
      '<label>Journal</label><div class="sim-log" data-log></div></div></div>';
    let t, n, busy = false;
    const sc = new NSI.Scene(U.$('[data-scene]', host));
    const msg = (h, c) => { const m = U.$('[data-msg]', host); m.className = 'sim-msg ' + (c || ''); m.innerHTML = h; };
    const log = (h, c) => { const l = U.$('[data-log]', host); l.insertAdjacentHTML('beforeend', '<div class="' + (c || '') + '">' + h + '</div>'); l.scrollTop = l.scrollHeight; };
    const draw = (anim) => { vueFile(t); sc.render(t.snapshot(), anim); };
    function reset() {
      n = 0;
      t = new NSI.Tracer(layoutFile([], [], [{ id: 'out', type: 'out', label: 'Éléments défilés', items: [] }]));
      draw(false); U.$('[data-log]', host).innerHTML = '';
      msg('La file est vide (p1 et p2 sont vides). Enfilez quelques éléments (A, B, C…), puis défilez pour observer le transvasement de p1 vers p2.');
    }
    host.addEventListener('click', async e => {
      const b = e.target.closest('[data-a]'); if (!b || busy) return;
      if (b.dataset.a === 'raz') return reset();
      busy = true;
      try {
        if (b.dataset.a === 'enf') {
          if (t.items('p1').length >= 5) { msg('Démonstration limitée à 5 éléments dans p1.', 'ko'); return; }
          const v = String.fromCharCode(65 + (n++ % 26));
          const it = t.push('p1', t.mk(v, { cls: 'new' })); t.hl(['p1']); draw(); it.cls = '';
          msg('<code>enfiler(file, "' + v + '")</code> : « ' + v + ' » est <b>empilé dans p1</b>. Dans la vue logique, il arrive en <b>queue</b> de file.', 'ok');
          log('enfiler(file, "' + v + '")', 'ok');
        } else {
          if (!t.items('p1').length && !t.items('p2').length) { msg('La file est vide : il n\'y a rien à défiler (p1 et p2 sont vides).', 'ko'); log('defiler(file) → file vide !', 'ko'); return; }
          if (!t.items('p2').length) {
            t.hl(['p1', 'p2']); msg('<b>p2 est vide</b> : on transvase tous les éléments de p1 dans p2, un par un…'); draw(); await U.sleep(700);
            while (t.items('p1').length) { const it = t.move('p1', 'p2'); draw(); log('  transfert : depiler(p1) → empiler(p2, ' + it.v + ')', 'info'); await U.sleep(650); }
            msg('Transvasement terminé : l\'ordre est <b>inversé</b>, l\'élément le plus ancien est maintenant <b>au sommet de p2</b>.'); await U.sleep(900);
          }
          t.hl(['p2']); t.mark('p2', t.items('p2').length - 1, 'mark'); draw(); await U.sleep(500);
          const it = t.pop('p2'); it.cls = ''; t.push('out', it); draw();
          msg('<code>defiler(file)</code> dépile p2 et renvoie « ' + it.v + ' » : c\'est bien le <b>premier arrivé</b> parmi les éléments présents → FIFO respecté.', 'ok');
          log('defiler(file) → \'' + it.v + '\'', 'ok');
        }
      } finally { busy = false; }
    });
    reset();
  }

  /* =================== Q3 : simulation de la séquence du sujet =================== */
  function simQ3(host) {
    const seq = 'enfiler(file,ps6)\ndefiler(file)\ndefiler(file)\ndefiler(file)\nenfiler(file,ps7)';
    return new NSI.Stepper(host, {
      code: seq, codeTitle: 'Séquence d\'instructions du sujet', delay: 1500,
      build() {
        const t = new NSI.Tracer(layoutFile(['ps3', 'ps4', 'ps5'], ['ps2', 'ps1'], [{ id: 'out', type: 'out', label: 'Valeurs renvoyées par defiler', items: [] }]));
        const S = o => { vueFile(t); t.snap(o); t.clearMarks(); };
        S({ title: 'Situation initiale (schéma du sujet)', text: '<b>p1</b> contient ps3, ps4, ps5 (ps5 au sommet) et <b>p2</b> contient ps2, ps1 (ps1 au sommet). La tête de la file est ps1 (sommet de p2) ; la queue est ps5 (sommet de p1).', why: 'Pour lire la file dans l\'ordre de sortie : on lit p2 du sommet vers la base, puis p1 de la base vers le sommet → ps1, ps2, ps3, ps4, ps5.', log: 'État initial' });
        const a = t.push('p1', t.mk('ps6', { cls: 'new' })); t.hl(['p1']);
        S({ tag: 'Instruction 1', line: 1, title: 'enfiler(file, ps6)', text: 'On enfile toujours en <b>empilant dans p1</b> : ps6 se pose au sommet de p1. p2 n\'est pas modifiée.', log: 'enfiler ps6 → p1' }); a.cls = '';
        t.hl(['p2']); t.mark('p2', 1, 'mark');
        S({ tag: 'Instruction 2', line: 2, title: 'defiler(file) : p2 n\'est pas vide', text: 'p2 contient des éléments : on <b>dépile directement p2</b>. Son sommet est ps1.', log: 'defiler : p2 non vide' });
        let it = t.pop('p2'); t.push('out', it); t.hl(['out']);
        S({ tag: 'Instruction 2', line: 2, title: 'defiler(file) renvoie ps1', text: 'ps1 sort de la file. C\'était bien l\'élément le plus ancien.', log: '→ renvoie ps1' });
        t.hl(['p2']); t.mark('p2', 0, 'mark');
        S({ tag: 'Instruction 3', line: 3, title: 'defiler(file) : p2 n\'est toujours pas vide', text: 'Il reste ps2 dans p2 : on dépile p2.', log: 'defiler : p2 non vide' });
        it = t.pop('p2'); t.push('out', it); t.hl(['out']);
        S({ tag: 'Instruction 3', line: 3, title: 'defiler(file) renvoie ps2', text: 'p2 est maintenant <b>vide</b>.', log: '→ renvoie ps2' });
        t.hl(['p1', 'p2']);
        S({ tag: 'Instruction 4', line: 4, title: 'defiler(file) : cette fois p2 est vide', text: 'Second cas de l\'énoncé : on dépile les éléments de p1 en les empilant dans p2 <b>jusqu\'à ce que p1 soit vide</b>, puis on dépile p2.', log: 'defiler : p2 vide → transvasement' });
        ['ps6', 'ps5', 'ps4', 'ps3'].forEach((v, k) => {
          t.move('p1', 'p2'); t.hl(['p1', 'p2']);
          S({ tag: 'Transfert ' + (k + 1) + '/4', line: 4, title: 'depiler(p1) = ' + v + ' → empiler(p2, ' + v + ')', text: k === 0 ? 'Le sommet de p1 (ps6, le plus récent) part en premier et se retrouve donc <b>au fond</b> de p2.' : k === 3 ? 'Le dernier élément de p1 est ps3 (le plus ancien) : il arrive <b>au sommet</b> de p2. p1 est vide, le transvasement est terminé.' : v + ' passe de p1 à p2.', log: 'transfert ' + v });
        });
        t.mark('p2', 3, 'mark'); t.hl(['p2']);
        S({ tag: 'Instruction 4', line: 4, title: 'On dépile p2', text: 'Le transvasement a <b>inversé l\'ordre</b> : l\'élément le plus ancien (ps3) est au sommet de p2.', why: 'Dépiler p1 en entier fait sortir les éléments du plus récent au plus ancien ; les empiler dans p2 dans cet ordre place le plus ancien en dernier, donc au sommet.', log: 'dépiler p2' });
        it = t.pop('p2'); t.push('out', it); t.hl(['out']);
        S({ tag: 'Instruction 4', line: 4, title: 'defiler(file) renvoie ps3', text: 'p1 est vide ; p2 contient ps6, ps5, ps4 (ps4 au sommet).', log: '→ renvoie ps3' });
        const b = t.push('p1', t.mk('ps7', { cls: 'new' })); t.hl(['p1']);
        S({ tag: 'Instruction 5', line: 5, title: 'enfiler(file, ps7)', text: 'On empile ps7 dans p1 (p1 était vide). p2 n\'est pas touchée.', log: 'enfiler ps7 → p1' }); b.cls = '';
        t.hl(['p1', 'p2']);
        S({ title: 'Contenu final des deux piles', text: '<b>p1</b> : ps7 (seul élément). <b>p2</b> : ps6 à la base, ps5, puis <b>ps4 au sommet</b>. Les éléments défilés ont été, dans l\'ordre, ps1, ps2, ps3.', why: 'Vérification FIFO : les éléments sont arrivés dans l\'ordre ps1… ps7 et sont sortis ps1, ps2, ps3 ; la prochaine sortie sera ps4 (sommet de p2).', log: 'État final' });
        return t.steps;
      },
    });
  }

  /* =================== Q4a : est_vide =================== */
  function simQ4a(host) {
    const code = C('ex1_q4a'); const L = F.line('ex1_q4a', 'return');
    const cases = {
      A: { p1: [], p2: [], lab: 'les deux piles vides' },
      B: { p1: [], p2: ['ps2', 'ps1'], lab: 'p1 vide, p2 non vide' },
      C: { p1: ['ps3', 'ps4', 'ps5'], p2: ['ps2', 'ps1'], lab: 'situation de la question 3' },
      D: { p1: ['ps7'], p2: [], lab: 'p1 non vide, p2 vide' },
    };
    return new NSI.Stepper(host, {
      code, params: { cas: 'C' }, controls: [{ key: 'cas', label: 'Cas testé', choices: Object.keys(cases).map(k => [k, cases[k].lab]) }],
      build(pr) {
        const c = cases[pr.cas];
        const t = new NSI.Tracer([
          { id: 'p1', type: 'stack', label: 'f[0] (p1)', items: c.p1, opts: { cap: 3 } },
          { id: 'p2', type: 'stack', label: 'f[1] (p2)', items: c.p2, opts: { cap: 3 } },
          'break',
          { id: 'a', type: 'var', label: 'pile_vide(f[0])' }, { id: 'b', type: 'var', label: 'pile_vide(f[1])' }, { id: 'r', type: 'var', label: 'valeur renvoyée' },
        ]);
        const v1 = c.p1.length === 0, v2 = c.p2.length === 0;
        t.snap({ title: 'Appel est_vide(f) — ' + c.lab, text: 'On veut savoir si la file représentée par le couple <code>f = (p1, p2)</code> contient au moins un élément.', log: 'Appel' });
        t.setVar('a', v1 ? 'True' : 'False'); t.hl(['p1', 'a']);
        t.snap({ line: L, title: 'pile_vide(f[0]) vaut ' + (v1 ? 'True' : 'False'), text: 'p1 ' + (v1 ? 'est vide.' : 'contient ' + c.p1.length + ' élément(s).'), log: 'pile_vide(p1) = ' + (v1 ? 'True' : 'False') });
        if (v1) { t.setVar('b', v2 ? 'True' : 'False'); t.hl(['p2', 'b']); }
        else t.setVar('b', '(non évalué)');
        t.snap({ line: L, title: v1 ? 'pile_vide(f[1]) vaut ' + (v2 ? 'True' : 'False') : 'Évaluation paresseuse du and', text: v1 ? 'p2 ' + (v2 ? 'est vide aussi.' : 'contient ' + c.p2.length + ' élément(s).') : 'Le premier opérande est <code>False</code> : <code>False and …</code> vaut forcément <code>False</code>, Python n\'évalue même pas <code>pile_vide(f[1])</code>.', log: v1 ? 'pile_vide(p2) = ' + (v2 ? 'True' : 'False') : 'and court-circuité' });
        const r = v1 && v2; t.setVar('r', r ? 'True' : 'False'); t.hl(['r']);
        t.snap({ line: L, title: 'est_vide(f) renvoie ' + (r ? 'True' : 'False'), text: r ? 'Les deux piles sont vides : la file ne contient aucun élément.' : 'Au moins une des deux piles contient un élément : la file n\'est <b>pas</b> vide.', why: 'Les éléments de la file sont répartis entre p1 et p2 : la file est vide seulement si p1 ET p2 sont vides.', log: 'renvoie ' + (r ? 'True' : 'False') });
        return t.steps;
      },
    });
  }
  /* =================== Q4b : enfiler =================== */
  function simQ4b(host) {
    const code = C('ex1_q4b'); const L = F.line('ex1_q4b', 'empiler');
    return new NSI.Stepper(host, {
      code, params: { e: 'ps6' }, controls: [{ key: 'e', label: 'Élément enfilé', choices: [['ps6', 'ps6 (question 3)'], ['ps7', 'ps7']] }],
      build(pr) {
        const t = new NSI.Tracer(layoutFile(['ps3', 'ps4', 'ps5'], ['ps2', 'ps1'], [{ id: 'elt', type: 'var', label: 'elt', items: [] }]));
        const S = o => { vueFile(t); t.snap(o); };
        const it = t.mk(pr.e, { cls: 'new' }); t.setVar('elt', it); t.hl(['elt']);
        S({ title: 'Appel enfiler(f, "' + pr.e + '")', text: 'f est le couple (p1, p2) de la question 3 ; elt vaut « ' + pr.e + ' ».', log: 'Appel' });
        t.get('elt').item = null; t.setVar('elt', pr.e); t.push('p1', it); t.hl(['p1']);
        S({ line: L, title: 'empiler(f[0], elt)', text: 'elt est empilé au sommet de <b>p1 = f[0]</b>. C\'est tout : la fonction ne renvoie rien.', why: 'p1 joue le rôle de « queue » de la file : le dernier arrivé est au sommet de p1. Dans la vue logique, ' + pr.e + ' est bien en dernière position.', log: 'empiler(p1, ' + pr.e + ')' });
        return t.steps;
      },
    });
  }
  /* =================== Q4c : defiler =================== */
  function simQ4c(host) {
    const k = 'ex1_q4c';
    const L = { p1: F.line(k, 'p1 = f[0]'), p2: F.line(k, 'p2 = f[1]'), si: F.line(k, 'if pile_vide'), wh: F.line(k, 'while'), em: F.line(k, 'empiler(p2'), ret: F.line(k, 'return') };
    return new NSI.Stepper(host, {
      code: C(k), params: { cas: 'nv' }, delay: 1400,
      controls: [{ key: 'cas', label: 'Cas', choices: [['nv', 'p2 non vide'], ['v', 'p2 vide (transvasement)']] }],
      build(pr) {
        const vide = pr.cas === 'v';
        const t = new NSI.Tracer(layoutFile(['ps3', 'ps4', 'ps5', 'ps6'], vide ? [] : ['ps2', 'ps1'], [{ id: 'out', type: 'out', label: 'valeur renvoyée', items: [] }]));
        const S = o => { vueFile(t); t.snap(o); t.clearMarks(); };
        S({ title: 'Appel defiler(f)', text: vide ? 'p2 est vide : les éléments sont tous dans p1, le plus ancien (ps3) étant au fond.' : 'p2 contient ps2 et ps1 : la tête de la file (ps1) est au sommet de p2.', log: 'Appel' });
        t.hl(['p1', 'p2']);
        S({ line: [L.p1, L.p2], title: 'p1 = f[0] et p2 = f[1]', text: 'On donne des noms lisibles aux deux piles du couple (ce ne sont pas des copies : p1 et f[0] désignent la même pile).', log: 'noms p1, p2' });
        t.hl(['p2']);
        S({ line: L.si, title: 'Test : pile_vide(p2) vaut ' + (vide ? 'True' : 'False'), text: vide ? 'p2 est vide : il faut d\'abord la remplir avec le contenu de p1.' : 'p2 n\'est pas vide : on saute le bloc du if, on va directement dépiler p2.', log: 'pile_vide(p2) = ' + (vide ? 'True' : 'False') });
        if (vide) {
          while (t.items('p1').length) {
            t.hl(['p1']);
            S({ line: L.wh, title: 'while not pile_vide(p1) : condition vraie', text: 'p1 contient encore ' + t.items('p1').length + ' élément(s), on fait un tour de boucle.', log: 'test boucle : vrai' });
            const it = t.move('p1', 'p2'); t.hl(['p1', 'p2']);
            S({ line: L.em, title: 'empiler(p2, depiler(p1)) : ' + it.v, text: 'Le sommet de p1 (' + it.v + ') passe au sommet de p2.', log: 'transfert ' + it.v });
          }
          t.hl(['p1']);
          S({ line: L.wh, title: 'while not pile_vide(p1) : condition fausse', text: 'p1 est vide : on sort de la boucle. Dans p2, l\'ordre est inversé : ps3, le plus ancien, est au sommet.', log: 'fin de boucle' });
        }
        t.mark('p2', t.items('p2').length - 1, 'mark'); t.hl(['p2']);
        S({ line: L.ret, title: 'return depiler(p2)', text: 'Le sommet de p2 est la tête de la file.', log: 'depiler(p2)' });
        const it = t.pop('p2'); t.push('out', it); t.hl(['out']);
        S({ line: L.ret, title: 'defiler(f) renvoie ' + it.v, text: it.v + ' est retiré de la file et renvoyé. ' + (vide ? 'Les prochains appels dépileront directement p2 (ps4, puis ps5, ps6) sans nouveau transvasement.' : 'p1 n\'a pas été modifiée.'), log: 'renvoie ' + it.v });
        return t.steps;
      },
    });
  }

  /* ============================== DONNÉES ============================== */
  const ctxDeuxPiles =
    '<p>On choisit maintenant d\'implémenter une file <code>file</code> à l\'aide d\'un couple <code>(p1,p2)</code> où <code>p1</code> et <code>p2</code> sont des piles. Ainsi <code>file[0]</code> et <code>file[1]</code> sont respectivement les piles <code>p1</code> et <code>p2</code>.<br>' +
    'Pour enfiler un nouvel élément <code>elt</code> dans <code>file</code>, on l\'empile dans <code>p1</code>.<br>Pour défiler <code>file</code>, deux cas se présentent.</p>' +
    '<ul><li>La pile <code>p2</code> n\'est pas vide : on dépile <code>p2</code>.</li><li>La pile <code>p2</code> est vide : on dépile les éléments de <code>p1</code> en les empilant dans <code>p2</code> jusqu\'à ce que <code>p1</code> soit vide, puis on dépile <code>p2</code>.</li></ul>' + F.ex1Table();
  const primitivesQ4 = '<p>On dispose des fonctions :</p><ul><li><code>empiler(p,elt)</code> qui empile l\'élément <code>elt</code> dans la pile <code>p</code>,</li><li><code>depiler(p)</code> qui renvoie le sommet de la pile <code>p</code> si <code>p</code> n\'est pas vide et le supprime,</li><li><code>pile_vide(p)</code> qui renvoie <code>True</code> si la pile <code>p</code> est vide, <code>False</code> si la pile <code>p</code> n\'est pas vide.</li></ul>';

  NSI.EXOS.push({
    id: 'ex1', num: 1, title: 'Structures de données linéaires : piles et files', short: 'Piles et files',
    points: '4 points', source: 'Bac 2021 · Métropole J2 · exercice 5 d\'origine', pages: [2, 3],
    pitch: 'FIFO, file implémentée par une liste Python puis par deux piles, simulation et programmation.',
    intro: '<p><i>Cet exercice porte sur les structures de données linéaires.</i></p><p>Une méthode simple pour gérer l\'ordonnancement des processus est d\'exécuter les processus en une seule fois et dans leur ordre d\'arrivée.</p>',
    questions: [
      /* ------------------------------ Q1 ------------------------------ */
      {
        id: 'ex1-q1', label: 'Question 1', title: 'Comprendre FIFO', pages: [2],
        enonce: '<p>Une méthode simple pour gérer l\'ordonnancement des processus est d\'exécuter les processus en une seule fois et dans leur ordre d\'arrivée.</p><p><b>1.</b> Parmi les propositions suivantes, quelle est la structure de données la plus appropriée pour mettre en œuvre le mode FIFO (First In First Out) ?</p><ol type="a"><li>liste</li><li>dictionnaire</li><li>pile</li><li>file</li></ol>',
        demande: '<p>Choisir <b>une</b> des quatre propositions et <b>justifier</b> : quelle structure fait sortir les éléments exactement dans leur ordre d\'arrivée ?</p>',
        rappel: '<div class="cmp"><div class="lifo"><h4>Pile — LIFO</h4><p><b>L</b>ast <b>I</b>n, <b>F</b>irst <b>O</b>ut : « dernier entré, premier sorti ». On ajoute et on retire <b>au même endroit</b> : le sommet. Image : une pile d\'assiettes.</p></div><div class="fifo"><h4>File — FIFO</h4><p><b>F</b>irst <b>I</b>n, <b>F</b>irst <b>O</b>ut : « premier entré, premier sorti ». On ajoute en <b>queue</b> et on retire en <b>tête</b>. Image : la file d\'attente à la cantine.</p></div></div><p style="margin-top:10px">Une <b>liste</b> (tableau Python) et un <b>dictionnaire</b> (associations clé → valeur) sont des structures plus générales : elles n\'imposent pas d\'ordre de sortie.</p>',
        analyse: '<p>Les processus doivent être exécutés « dans leur ordre d\'arrivée » : le premier arrivé doit être le premier exécuté. C\'est la définition même de FIFO. Il faut donc trouver la structure dont le <b>principe de fonctionnement</b> est FIFO, pas seulement une structure avec laquelle on <i>pourrait</i> programmer FIFO.</p>',
        raisonnement: [
          'On traduit FIFO : <i>First In, First Out</i> = le premier élément entré est le premier sorti.',
          'La <b>pile</b> fait sortir le dernier élément entré (LIFO) : elle inverse l\'ordre d\'arrivée → à éliminer.',
          'Le <b>dictionnaire</b> associe des valeurs à des clés ; il n\'a ni tête ni queue → à éliminer.',
          'La <b>liste</b> peut servir à <i>programmer</i> une file (c\'est d\'ailleurs ce que fait la question 2), mais ce n\'est pas, en soi, une structure FIFO : on peut y insérer ou retirer à n\'importe quel indice.',
          'La <b>file</b> ajoute en queue et retire en tête : l\'ordre de sortie est exactement l\'ordre d\'arrivée → c\'est la structure FIFO.',
        ],
        simIntro: 'Les mêmes processus entrent dans une file et dans une pile. Avancez étape par étape et comparez l\'ordre de sortie.',
        sim: simQ1,
        codeNote: '<p>Aucun code n\'est demandé dans cette question (question à choix multiple avec justification).</p>',
        resultat: '<p><b>Réponse d) : la file.</b></p><p>Justification : dans une file, les éléments sont ajoutés en queue et retirés en tête ; le premier processus arrivé est donc le premier à être exécuté. C\'est exactement le mode FIFO (« premier entré, premier sorti »). Une pile fonctionnerait en LIFO et inverserait l\'ordre d\'arrivée.</p>',
        erreurs: ['Répondre « pile » en confondant FIFO et LIFO.', 'Répondre « liste » parce qu\'on peut programmer une file avec une liste : la question demande la structure <b>la plus appropriée</b>, c\'est-à-dire celle dont le principe est FIFO.', 'Donner la lettre sans justification : au bac, une phrase d\'explication est attendue.'],
        methode: '<p>Retenir les deux images : <b>pile d\'assiettes = LIFO</b> (on prend celle du dessus, la dernière posée), <b>file d\'attente = FIFO</b> (on sert le premier arrivé). Pour toute question « dans l\'ordre d\'arrivée » → file ; « on annule la dernière action », « on revient en arrière » → pile.</p>',
      },
      /* ------------------------------ Q2 ------------------------------ */
      {
        id: 'ex1-q2', label: 'Question 2', title: 'File et liste Python, puis file avec deux piles', pages: [2], test: 'ex1-q2', preset: 'ex1-q2',
        enonce: '<p><b>2.</b> On choisit de stocker les données des processus en attente à l\'aide d\'une liste Python <code>lst</code>. On dispose déjà d\'une fonction <code>retirer(lst)</code> qui renvoie l\'élément <code>lst[0]</code> puis le supprime de la liste <code>lst</code>. Écrire en Python le code d\'une fonction <code>ajouter(lst, proc)</code> qui ajoute à la fin de la liste <code>lst</code> le nouveau processus en attente <code>proc</code>.</p>' +
          '<div class="callout" style="margin-top:14px"><b>Texte du sujet placé juste après la question 2</b> (il sert de contexte aux questions 3 et 4)</div>' + ctxDeuxPiles,
        alerte: F.alerte('Nom de la fonction', '<p>La consigne de réalisation de ce site nommait cette fonction <code>enfiler(lst, proc)</code>, mais <b>le sujet demande <code>ajouter(lst, proc)</code></b>. Par fidélité au PDF, la correction utilise le nom <code>ajouter</code> (le nom <code>enfiler</code> est réservé, dans le sujet, à la file représentée par deux piles des questions 3 et 4).</p>'),
        demande: '<p>Écrire une fonction <code>ajouter(lst, proc)</code> qui place <code>proc</code> <b>à la fin</b> de la liste <code>lst</code>. Elle modifie la liste et ne renvoie rien.</p><p>Le texte qui suit présente ensuite une autre implémentation d\'une file, à l\'aide de deux piles : il faut la comprendre pour les questions 3 et 4.</p>',
        rappel: '<ul><li><code>lst.append(x)</code> ajoute <code>x</code> à la fin de la liste (la liste est modifiée « en place »).</li><li><code>lst.pop(0)</code> supprime et renvoie le premier élément ; tous les autres sont décalés d\'un rang.</li><li>Une liste est <b>mutable</b> : si une fonction modifie la liste reçue en paramètre, la modification est visible à l\'extérieur de la fonction. Il n\'y a donc rien à renvoyer.</li></ul>',
        analyse: '<p>Avec la liste <code>lst</code>, <code>retirer</code> prend l\'élément d\'indice 0 : le <b>début</b> de la liste est donc la <b>tête</b> de la file. Pour respecter FIFO, un nouveau processus doit se placer derrière tous les autres, c\'est-à-dire à la <b>fin</b> de la liste (la queue). C\'est exactement ce que fait <code>append</code>.</p><p>Dans l\'implémentation à deux piles, <code>p1</code> reçoit les arrivées et <code>p2</code> fournit les sorties ; le transvasement de <code>p1</code> dans <code>p2</code> inverse l\'ordre, ce qui remet le plus ancien au sommet de <code>p2</code>.</p>',
        raisonnement: [
          'Repérer où se trouve la tête : <code>retirer</code> utilise <code>lst[0]</code> → la tête est au début de la liste.',
          'En déduire où se trouve la queue : à la fin de la liste.',
          'Ajouter à la fin d\'une liste Python : <code>lst.append(proc)</code>.',
          'La fonction modifie <code>lst</code> en place : pas de <code>return</code> nécessaire.',
          'Pour la file à deux piles : enfiler = empiler dans <code>p1</code> ; défiler = dépiler <code>p2</code>, après avoir transvasé <code>p1</code> dans <code>p2</code> si <code>p2</code> est vide. Le double renversement (une pile inverse l\'ordre, deux piles le rétablissent) garantit le FIFO.',
        ],
        simIntro: 'Partie A : manipulez la liste <code>lst</code> avec <code>ajouter</code> et <code>retirer</code>. Partie B : enfilez puis défilez dans la file à deux piles et observez le transvasement de p1 vers p2.',
        sim: simQ2,
        code: 'ex1_q2',
        lignes: [
          ['def ajouter(lst, proc):', 'En-tête : la fonction reçoit la liste des processus en attente et le nouveau processus.'],
          ['"""Ajoute le processus …"""', 'Docstring : décrit le rôle de la fonction (bonne pratique, non obligatoire).'],
          ['lst.append(proc)', 'Ajoute <code>proc</code> à la fin de la liste, donc en queue de file. La liste est modifiée directement : aucune valeur n\'est renvoyée.'],
        ],
        extra: '<h3 style="margin:18px 0 6px;color:var(--nuit)">Pour comprendre : append contre suppression du premier élément</h3><table class="grid"><tr><th>Opération</th><th>Effet sur <code>[\'ps1\', \'ps2\', \'ps3\']</code></th><th>Rôle dans la file</th></tr><tr><td><code>lst.append(\'ps4\')</code></td><td><code>[\'ps1\', \'ps2\', \'ps3\', \'ps4\']</code></td><td>ajout en <b>queue</b></td></tr><tr><td><code>retirer(lst)</code> (équivaut à <code>lst.pop(0)</code>)</td><td>renvoie <code>\'ps1\'</code>, la liste devient <code>[\'ps2\', \'ps3\', \'ps4\']</code></td><td>retrait en <b>tête</b></td></tr></table><p class="src-note">Remarque : supprimer le premier élément d\'une liste Python oblige à décaler tous les autres (coût proportionnel à la longueur). C\'est une des raisons qui motivent l\'implémentation avec deux piles présentée ensuite.</p>',
        resultat: '<pre class="code nonum"><span class="ln"><span class="tk-kw">def</span> <span class="tk-fn">ajouter</span>(lst, proc):</span><span class="ln">    lst.append(proc)</span></pre><p style="margin-top:10px">Exemple : avec <code>lst = [\'ps1\', \'ps2\']</code>, après <code>ajouter(lst, \'ps3\')</code>, <code>lst</code> vaut <code>[\'ps1\', \'ps2\', \'ps3\']</code> (vérifié automatiquement).</p>',
        erreurs: ['Écrire <code>lst = lst + [proc]</code> : cela crée une <b>nouvelle</b> liste locale ; la liste de l\'appelant n\'est pas modifiée.', 'Écrire <code>lst.insert(0, proc)</code> : on ajouterait en tête, et <code>retirer</code> ferait sortir le dernier arrivé (comportement LIFO).', 'Écrire <code>return lst.append(proc)</code> : <code>append</code> renvoie <code>None</code>, ce <code>return</code> est inutile et trompeur.', 'Oublier les deux-points ou l\'indentation après <code>def</code>.'],
        methode: '<p>Avant d\'écrire une fonction de file, <b>repérez où sont la tête et la queue</b> dans la représentation choisie. Ici la tête est à l\'indice 0 (car <code>retirer</code> prend <code>lst[0]</code>) ; on ajoute donc de l\'autre côté, avec <code>append</code>.</p>',
      },
      /* ------------------------------ Q3 ------------------------------ */
      {
        id: 'ex1-q3', label: 'Question 3', title: 'Simulation des opérations sur les deux piles', pages: [2, 3], test: 'ex1-q3', preset: 'ex1-q3',
        enonce: ctxDeuxPiles + '<p><b>3.</b> On considère la situation représentée ci-dessous.</p><p style="text-align:center">' + F.stack(['ps3', 'ps4', 'ps5'], 'p1', { w: 80 }) + F.stack(['ps2', 'ps1'], 'p2', { w: 80 }) + '</p><p>On exécute la séquence d\'instructions suivante :</p>' + U.codeBlock('enfiler(file,ps6)\ndefiler(file)\ndefiler(file)\ndefiler(file)\nenfiler(file,ps7)', { nonum: true }) + '<p>Représenter le contenu final des deux piles à la suite de ces instructions.</p>',
        demande: '<p>Dessiner <b>p1</b> et <b>p2</b> après les cinq instructions, en appliquant à la lettre les règles d\'enfilement et de défilement données par le texte (et en respectant sommet et base).</p>',
        rappel: '<ul><li><b>enfiler</b> : on empile dans <code>p1</code>.</li><li><b>defiler</b>, cas 1 (<code>p2</code> non vide) : on dépile <code>p2</code>.</li><li><b>defiler</b>, cas 2 (<code>p2</code> vide) : on dépile tous les éléments de <code>p1</code> en les empilant un à un dans <code>p2</code>, puis on dépile <code>p2</code>.</li><li>Transférer une pile dans une autre <b>inverse l\'ordre</b> des éléments.</li></ul>',
        analyse: '<p>On lit le schéma : dans <code>p1</code>, ps3 est à la base et ps5 au sommet ; dans <code>p2</code>, ps2 est à la base et ps1 au sommet. Il faut simuler les instructions une par une en dessinant l\'état des piles à chaque fois ; le seul moment délicat est le défilement avec <code>p2</code> vide (4<sup>e</sup> instruction), qui provoque le transvasement.</p>',
        raisonnement: [
          '<code>enfiler(file,ps6)</code> : ps6 est empilé dans p1 → p1 = ps3, ps4, ps5, <b>ps6</b> (sommet) ; p2 = ps2, ps1.',
          '<code>defiler(file)</code> : p2 n\'est pas vide → on dépile p2, qui renvoie <b>ps1</b>. p2 = ps2.',
          '<code>defiler(file)</code> : p2 n\'est pas vide → on dépile p2, qui renvoie <b>ps2</b>. p2 est vide.',
          '<code>defiler(file)</code> : p2 est vide → transvasement : on dépile ps6, ps5, ps4, ps3 de p1 et on les empile dans p2 dans cet ordre → p2 = ps6, ps5, ps4, <b>ps3</b> (sommet), p1 vide. Puis on dépile p2, qui renvoie <b>ps3</b> → p2 = ps6, ps5, ps4.',
          '<code>enfiler(file,ps7)</code> : ps7 est empilé dans p1 → p1 = ps7.',
        ],
        simIntro: 'Cliquez sur « Étape suivante » pour exécuter les instructions du sujet. La ligne exécutée est surlignée à droite ; la « vue logique » montre la file correspondante.',
        sim: simQ3,
        code: 'ex1_q3_verif',
        codeNote: '<p>Aucun code n\'est demandé ici : la réponse attendue est un <b>dessin</b>. Le programme ci-dessous, <b>non demandé</b>, sert à <b>vérifier</b> la simulation avec les fonctions écrites à la question 4. La fonction <code>pile_depuis_liste</code> est un <b>outil de la plateforme</b> (elle n\'appartient pas au sujet) qui sert uniquement à construire l\'état initial.</p>',
        lignes: [
          ['p1 = pile_depuis_liste(["ps3", "ps4", "ps5"])', 'Construit p1 en empilant ps3, ps4 puis ps5 : ps5 est au sommet (comme sur le schéma).'],
          ['p2 = pile_depuis_liste(["ps2", "ps1"])', 'Construit p2 : ps1 au sommet.'],
          ['file = (p1, p2)', 'Le couple de piles qui représente la file.'],
          ['enfiler(file, "ps6") … enfiler(file, "ps7")', 'La séquence exacte du sujet (les noms de processus sont écrits comme des chaînes).'],
          ['print(defiler(file))', 'Affiche la valeur renvoyée : ps1, puis ps2, puis ps3.'],
          ['print(p1) / print(p2)', 'Affiche le contenu final : <code>Pile([\'ps7\'] ← sommet)</code> et <code>Pile([\'ps6\', \'ps5\', \'ps4\'] ← sommet)</code>.'],
        ],
        resultat: '<p>Contenu final :</p><p style="text-align:center">' + F.stack(['ps7'], 'p1', { w: 80 }) + F.stack(['ps6', 'ps5', 'ps4'], 'p2', { w: 80 }) + '</p><ul><li><b>p1</b> contient uniquement <b>ps7</b>.</li><li><b>p2</b> contient, de la base vers le sommet : <b>ps6, ps5, ps4</b> (ps4 au sommet).</li></ul><p>Les trois défilements ont renvoyé ps1, ps2 puis ps3 : l\'ordre d\'arrivée est respecté.</p>',
        erreurs: ['Oublier que le transvasement <b>inverse</b> l\'ordre et dessiner p2 = ps3, ps4, ps5, ps6 avec ps6 au sommet.', 'Transvaser p1 dans p2 alors que p2 n\'est pas encore vide (2<sup>e</sup> et 3<sup>e</sup> instructions).', 'Placer ps7 dans p2 : on enfile <b>toujours</b> dans p1.', 'Oublier de retirer ps3 après le transvasement (le défilement se termine par un dépilement de p2).', 'Ne pas indiquer clairement où sont les sommets sur le dessin.'],
        methode: '<p>Pour une simulation : <b>une ligne d\'instruction = un dessin</b>. Écrivez les états intermédiaires sur le brouillon, en marquant le sommet de chaque pile. Contrôle final : les éléments sortis doivent l\'être dans l\'ordre d\'arrivée (FIFO).</p>',
      },
      /* ------------------------------ Q4a ------------------------------ */
      {
        id: 'ex1-q4a', label: 'Question 4.a', title: 'Programmer est_vide(f)', pages: [3], test: 'ex1-q4a', preset: 'ex1-q4',
        enonce: '<p><b>4.</b></p>' + primitivesQ4 + '<p><b>a.</b> Écrire en Python une fonction <code>est_vide(f)</code> qui prend en argument un couple de piles <code>f</code> et qui renvoie <code>True</code> si la file représentée par <code>f</code> est vide, <code>False</code> sinon.</p>',
        alerte: F.alerte('Attention au vocabulaire de cet exercice', '<p>Ici, <code>pile_vide(p)</code> <b>teste</b> si une pile est vide. Dans l\'exercice 3, <code>pile_vide()</code> désigne au contraire la fonction qui <b>crée</b> une pile vide. Il faut toujours relire l\'interface fournie par chaque sujet.</p>'),
        demande: '<p>Écrire <code>est_vide(f)</code> en utilisant uniquement les primitives <code>empiler</code>, <code>depiler</code> et <code>pile_vide</code>, où <code>f</code> est le couple <code>(p1, p2)</code>.</p>',
        rappel: '<ul><li><code>f[0]</code> est la pile p1, <code>f[1]</code> la pile p2.</li><li><code>A and B</code> vaut <code>True</code> seulement si A et B valent <code>True</code>.</li><li>Une expression booléenne peut être renvoyée directement : <code>return condition</code>.</li></ul>',
        analyse: '<p>Les éléments de la file sont répartis entre p1 (derniers arrivés) et p2 (prochains à sortir). La file est vide si et seulement si <b>aucune</b> des deux piles ne contient d\'élément.</p>',
        raisonnement: ['Si p1 contient un élément, la file n\'est pas vide (même si p2 est vide).', 'Si p2 contient un élément, la file n\'est pas vide.', 'Donc : file vide ⇔ p1 vide <b>et</b> p2 vide.', 'Traduction : <code>pile_vide(f[0]) and pile_vide(f[1])</code>, que l\'on renvoie.'],
        simIntro: 'Choisissez un cas et observez l\'évaluation de l\'expression booléenne.',
        sim: simQ4a,
        code: 'ex1_q4a',
        lignes: [
          ['def est_vide(f):', 'f est le couple (p1, p2).'],
          ['"""…"""', 'Docstring explicative.'],
          ['return pile_vide(f[0]) and pile_vide(f[1])', 'Renvoie <code>True</code> si p1 est vide <b>et</b> p2 est vide, <code>False</code> dans tous les autres cas. Si p1 n\'est pas vide, Python n\'évalue même pas la seconde partie (évaluation paresseuse).'],
        ],
        resultat: '<pre class="code nonum"><span class="ln"><span class="tk-kw">def</span> <span class="tk-fn">est_vide</span>(f):</span><span class="ln">    <span class="tk-kw">return</span> <span class="tk-prim">pile_vide</span>(f[0]) <span class="tk-kw">and</span> <span class="tk-prim">pile_vide</span>(f[1])</span></pre>',
        erreurs: ['Utiliser <code>or</code> : la file serait déclarée vide dès qu\'<b>une</b> des piles est vide (faux dans la situation de la question 3 après les deux premiers défilements).', 'Tester seulement p2 (ou seulement p1).', 'Écrire <code>len(f) == 0</code> : f est un couple, sa longueur vaut toujours 2 ; et <code>len</code> n\'est pas une primitive de pile.', 'Écrire <code>if … : return True else: return False</code> : correct mais inutilement long.'],
        methode: '<p>Quand une structure est représentée par plusieurs morceaux, demandez-vous : « où peuvent se trouver les éléments ? ». La structure est vide si <b>tous</b> les morceaux sont vides → <code>and</code>.</p>',
      },
      /* ------------------------------ Q4b ------------------------------ */
      {
        id: 'ex1-q4b', label: 'Question 4.b', title: 'Programmer enfiler(f, elt)', pages: [3], test: 'ex1-q4b', preset: 'ex1-q4',
        enonce: primitivesQ4 + '<p><b>b.</b> Écrire en Python une fonction <code>enfiler(f,elt)</code> qui prend en arguments un couple de piles <code>f</code> et un élément <code>elt</code> et qui ajoute <code>elt</code> en queue de la file représentée par <code>f</code>.</p>',
        demande: '<p>Traduire en Python la règle du texte : « Pour enfiler un nouvel élément <code>elt</code> dans <code>file</code>, on l\'empile dans <code>p1</code> ».</p>',
        rappel: '<ul><li><code>empiler(p, elt)</code> place <code>elt</code> au sommet de la pile <code>p</code> et ne renvoie rien.</li><li><code>f[0]</code> est p1.</li></ul>',
        analyse: '<p>La queue de la file correspond au sommet de p1 : le dernier élément arrivé doit se retrouver là. Il suffit donc d\'un seul appel à <code>empiler</code>. On ne touche jamais à p2 lors d\'un enfilement.</p>',
        raisonnement: ['Identifier la pile qui reçoit les arrivées : p1 = <code>f[0]</code>.', 'Empiler <code>elt</code> dans cette pile : <code>empiler(f[0], elt)</code>.', 'La pile est modifiée en place : rien à renvoyer.'],
        simIntro: 'Observez l\'effet de <code>enfiler</code> sur la situation de la question 3.',
        sim: simQ4b,
        code: 'ex1_q4b',
        lignes: [
          ['def enfiler(f, elt):', 'f : couple (p1, p2) ; elt : l\'élément à ajouter en queue.'],
          ['"""…"""', 'Docstring.'],
          ['empiler(f[0], elt)', 'Empile elt dans p1. C\'est la seule instruction nécessaire ; la fonction ne renvoie rien.'],
        ],
        resultat: '<pre class="code nonum"><span class="ln"><span class="tk-kw">def</span> <span class="tk-fn">enfiler</span>(f, elt):</span><span class="ln">    <span class="tk-prim">empiler</span>(f[0], elt)</span></pre>',
        erreurs: ['Empiler dans <code>f[1]</code> (p2) : on mélangerait arrivées et sorties, l\'ordre FIFO serait cassé.', 'Écrire <code>f[0].append(elt)</code> : la pile est un type abstrait, seule la primitive <code>empiler</code> est autorisée.', 'Écrire <code>empiler(f, elt)</code> : f est un couple, pas une pile.', 'Transvaser p2 dans p1 avant d\'empiler : inutile et faux.'],
        methode: '<p>Quand l\'énoncé décrit une règle en français (« on l\'empile dans p1 »), la fonction en est la <b>traduction directe</b>. Relisez le texte et identifiez chaque verbe à une primitive.</p>',
      },
      /* ------------------------------ Q4c ------------------------------ */
      {
        id: 'ex1-q4c', label: 'Question 4.c', title: 'Programmer defiler(f)', pages: [3], test: 'ex1-q4c', preset: 'ex1-q4',
        enonce: primitivesQ4 + '<p><b>c.</b> Écrire en Python une fonction <code>defiler(f)</code> qui prend en argument un couple de piles <code>f</code> et qui renvoie l\'élément en tête de la file représentée par <code>f</code> en le retirant.</p>',
        alerte: F.alerte('Cas non précisé par le sujet', '<p>Le sujet ne dit pas ce qui doit se passer si la file est entièrement vide. Comme pour <code>depiler</code> (qui n\'est définie que si la pile n\'est pas vide), on considère que <b>la file n\'est pas vide</b> (précondition). Sinon, l\'appel final <code>depiler(p2)</code> échouerait.</p>'),
        demande: '<p>Programmer les deux cas décrits par le texte : <code>p2</code> non vide → on dépile p2 ; <code>p2</code> vide → on transvase p1 dans p2, puis on dépile p2. La fonction doit <b>renvoyer</b> l\'élément retiré.</p>',
        rappel: '<ul><li><code>depiler(p)</code> renvoie le sommet et le retire.</li><li>Transvaser une pile : <code>while not pile_vide(p1): empiler(p2, depiler(p1))</code>.</li><li>Une boucle <code>while</code> s\'arrête quand sa condition devient fausse.</li></ul>',
        analyse: '<p>Dans les deux cas, la dernière action est la même : <b>dépiler p2</b>. La seule différence est qu\'il faut, si p2 est vide, la remplir d\'abord avec tout le contenu de p1. D\'où la structure : un <code>if</code> (sans <code>else</code>) suivi d\'un <code>return depiler(p2)</code> commun.</p>',
        raisonnement: ['Nommer les piles : <code>p1 = f[0]</code>, <code>p2 = f[1]</code>.', 'Tester <code>pile_vide(p2)</code>.', 'Si p2 est vide : tant que p1 n\'est pas vide, dépiler p1 et empiler la valeur dans p2.', 'Dans tous les cas : renvoyer <code>depiler(p2)</code>, qui est la tête de la file.'],
        simIntro: 'Choisissez le cas « p2 non vide » ou « p2 vide » et suivez l\'exécution ligne par ligne.',
        sim: simQ4c,
        code: 'ex1_q4c',
        lignes: [
          ['def defiler(f):', 'f est le couple (p1, p2).'],
          ['"""… Précondition : la file n\'est pas vide."""', 'On documente l\'hypothèse nécessaire.'],
          ['p1 = f[0]', 'p1 désigne la pile d\'arrivée (même objet que f[0], pas une copie).'],
          ['p2 = f[1]', 'p2 désigne la pile de sortie.'],
          ['if pile_vide(p2):', 'Cas 2 de l\'énoncé : p2 est vide, il faut la remplir.'],
          ['while not pile_vide(p1):', 'Tant qu\'il reste des éléments dans p1…'],
          ['empiler(p2, depiler(p1))', '… on prend le sommet de p1 et on le pose sur p2. L\'ordre s\'inverse : le plus ancien finit au sommet de p2.'],
          ['return depiler(p2)', 'Dans les deux cas : on retire et on renvoie le sommet de p2, qui est la tête de la file.'],
        ],
        resultat: '<pre class="code nonum"><span class="ln"><span class="tk-kw">def</span> <span class="tk-fn">defiler</span>(f):</span><span class="ln">    p1 = f[0]</span><span class="ln">    p2 = f[1]</span><span class="ln">    <span class="tk-kw">if</span> <span class="tk-prim">pile_vide</span>(p2):</span><span class="ln">        <span class="tk-kw">while not</span> <span class="tk-prim">pile_vide</span>(p1):</span><span class="ln">            <span class="tk-prim">empiler</span>(p2, <span class="tk-prim">depiler</span>(p1))</span><span class="ln">    <span class="tk-kw">return</span> <span class="tk-prim">depiler</span>(p2)</span></pre><p style="margin-top:10px">Vérifié sur la situation du sujet : trois appels successifs renvoient ps1, ps2 puis ps3.</p>',
        erreurs: ['Transvaser <b>à chaque</b> défilement, même quand p2 n\'est pas vide : l\'ordre FIFO est alors détruit.', 'Transvaser un seul élément au lieu de vider entièrement p1 (utiliser <code>if</code> au lieu de <code>while</code>).', 'Mettre le <code>return depiler(p2)</code> dans un <code>else</code> uniquement : dans le cas « p2 vide », la fonction ne renverrait rien.', 'Écrire <code>depiler(p2)</code> sans <code>return</code> : l\'élément est retiré mais pas renvoyé.', 'Oublier les parenthèses : <code>not pile_vide(p1)</code> et non <code>not pile_vide</code>.'],
        methode: '<p>Repérez ce qui est <b>commun</b> aux différents cas (ici, dépiler p2) et ce qui est <b>spécifique</b> (le transvasement). Le spécifique va dans un <code>if</code>, le commun après. Testez toujours mentalement les deux cas sur l\'exemple du sujet.</p>',
      },
    ],
  });
})(window);
