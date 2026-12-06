/* =====================================================================
   Application : routage, navigation latérale, progression, historique,
   rendu des pages (accueil, exercice, question, simulateurs, animations,
   notes de fidélité), plein écran, affichage / masquage des solutions.
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U;
  const EXOS = NSI.EXOS;
  const QUESTIONS = []; EXOS.forEach(ex => ex.questions.forEach(q => { q.ex = ex; QUESTIONS.push(q); }));
  const QMAP = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
  // ordre linéaire de navigation : intro d'exercice puis ses questions
  const ORDER = []; EXOS.forEach(ex => { ORDER.push('ex/' + ex.id); ex.questions.forEach(q => ORDER.push('q/' + q.id)); });

  /* ------------------------------ État ------------------------------ */
  const S = {
    seen: U.store.get('seen', {}), done: U.store.get('done', {}), history: U.store.get('history', []),
    showAll: U.store.get('showAll', false), openEx: U.store.get('openEx', { ex1: true }),
  };
  const save = () => { U.store.set('seen', S.seen); U.store.set('done', S.done); U.store.set('history', S.history); U.store.set('showAll', S.showAll); U.store.set('openEx', S.openEx); };
  const nbDone = () => QUESTIONS.filter(q => S.done[q.id]).length;

  /* ------------------------------ Squelette ------------------------------ */
  const app = U.$('#app');
  app.innerHTML =
    '<header class="topbar">' +
    '<button class="tbtn menu-btn" data-act="menu" aria-label="Menu">' + U.icon('menu') + '</button>' +
    '<div class="brand" data-go="#/" title="Accueil"><div class="brand-logo">NSI</div><div class="brand-text"><div class="brand-kicker">NSI – Spécialité Numérique et Sciences Informatiques</div><div class="brand-title">CORRECTION INTERACTIVE – PILES ET FILES</div><div class="brand-sub">Préparation à l\'épreuve écrite du baccalauréat</div></div></div>' +
    '<div class="top-spacer"></div>' +
    '<div class="top-progress" title="Questions corrigées"><div class="top-progress-label"><span>Progression</span><span><b data-pc>0</b> / ' + QUESTIONS.length + ' corrigées</span></div><div class="bar"><i data-pbar></i></div></div>' +
    '<div class="top-actions"><button class="tbtn" data-act="sol" title="Afficher ou masquer toutes les solutions">' + U.icon('eye') + '<span>Solutions</span></button><button class="tbtn" data-act="full" title="Plein écran">' + U.icon('full') + '<span>Plein écran</span></button></div>' +
    '</header>' +
    '<div class="layout"><nav class="sidebar" data-side aria-label="Navigation"></nav><main class="main"><div class="main-inner" data-main></div></main></div>' +
    '<div class="qnav" data-qnav></div>';
  const MAIN = U.$('[data-main]'); const SIDE = U.$('[data-side]'); const QNAV = U.$('[data-qnav]');

  function updateTop() {
    const n = nbDone();
    U.$('[data-pc]').textContent = n;
    U.$('[data-pbar]').style.width = (n / QUESTIONS.length * 100) + '%';
    const b = U.$('[data-act="sol"]');
    b.classList.toggle('on', S.showAll);
    b.innerHTML = U.icon(S.showAll ? 'eye' : 'eyeoff') + '<span>' + (S.showAll ? 'Solutions affichées' : 'Solutions masquées') + '</span>';
  }

  /* ------------------------------ Barre latérale ------------------------------ */
  function renderSide(route) {
    const dot = id => '<span class="st-dot ' + (S.done[id] ? 'done' : S.seen[id] ? 'seen' : '') + '"></span>';
    let h = '<div class="nav-group"><button class="nav-item ' + (route === '' ? 'active' : '') + '" data-go="#/"><span class="nav-ico">' + U.icon('home').replace('<svg', '<svg width="15" height="15"') + '</span>Accueil</button></div>';
    h += '<div class="nav-title">Les 4 exercices du sujet</div>';
    EXOS.forEach(ex => {
      const d = ex.questions.filter(q => S.done[q.id]).length; const open = S.openEx[ex.id] || route.includes(ex.id);
      h += '<div class="nav-ex ' + (open ? 'open' : '') + '" data-ex="' + ex.id + '"><button class="nav-ex-head" data-toggle="' + ex.id + '"><span class="nav-ex-num">' + ex.num + '</span><span class="nav-ex-t"><b>' + ex.short + '</b><small>' + ex.questions.length + ' questions</small></span><span class="nav-ex-prog ' + (d === ex.questions.length ? 'done' : '') + '">' + d + '/' + ex.questions.length + '</span></button>' +
        '<div class="nav-qs"><button class="nav-q ' + (route === 'ex/' + ex.id ? 'active' : '') + '" data-go="#/ex/' + ex.id + '"><span class="st-dot" style="border-style:dashed"></span>Présentation et interfaces</button>' +
        ex.questions.map(q => '<button class="nav-q ' + (route === 'q/' + q.id ? 'active' : '') + '" data-go="#/q/' + q.id + '">' + dot(q.id) + '<span><b style="font-weight:700">' + q.label.replace('Question ', 'Q') + '</b> · ' + q.title + '</span></button>').join('') + '</div></div>';
    });
    h += '<div class="nav-title">Outils</div>' +
      '<button class="nav-item ' + (route.startsWith('simulateurs') ? 'active' : '') + '" data-go="#/simulateurs"><span class="nav-ico">' + U.icon('stack').replace('<svg', '<svg width="15" height="15"') + '</span>Simulateurs interactifs</button>' +
      '<button class="nav-item ' + (route === 'animations' ? 'active' : '') + '" data-go="#/animations"><span class="nav-ico">' + U.icon('film').replace('<svg', '<svg width="15" height="15"') + '</span>Revoir toutes les animations</button>' +
      '<button class="nav-item ' + (route === 'notes' ? 'active' : '') + '" data-go="#/notes"><span class="nav-ico">' + U.icon('alert').replace('<svg', '<svg width="15" height="15"') + '</span>Fidélité au PDF et annexe</button>' +
      '<div class="nav-title">Légende</div><div style="font-size:12.5px;color:#4a5568;padding:0 10px;display:grid;gap:5px"><span style="display:flex;gap:8px;align-items:center"><span class="st-dot"></span>non consultée</span><span style="display:flex;gap:8px;align-items:center"><span class="st-dot seen"></span>consultée</span><span style="display:flex;gap:8px;align-items:center"><span class="st-dot done"></span>correction vue</span></div>';
    SIDE.innerHTML = h;
  }

  /* ------------------------------ Navigation basse ------------------------------ */
  function renderQnav(route) {
    const idx = ORDER.indexOf(route);
    if (idx < 0) { QNAV.style.display = 'none'; document.body.style.paddingBottom = '0'; return; }
    QNAV.style.display = '';
    const prev = ORDER[idx - 1], next = ORDER[idx + 1];
    const isQ = route.startsWith('q/'); const q = isQ ? QMAP[route.slice(2)] : null;
    const where = isQ ? 'Exercice ' + q.ex.num + ' · ' + q.label + ' — question ' + (QUESTIONS.indexOf(q) + 1) + ' sur ' + QUESTIONS.length : 'Exercice ' + route.slice(5).replace('ex', '') + ' · présentation';
    QNAV.innerHTML = '<button class="btn" data-go="' + (prev ? '#/' + prev : '#/') + '">' + U.icon('prev') + '<span class="lbl">Précédent</span></button>' +
      '<div class="where">' + where + ' · <kbd>←</kbd> <kbd>→</kbd></div>' +
      '<div class="mid">' + (isQ ? (revealed(q) ? '<button class="btn" data-act="hide">' + U.icon('eyeoff') + '<span class="lbl">Masquer la correction</span></button>' : '<button class="btn orange" data-act="reveal">' + U.icon('eye') + '<span class="lbl">Voir la correction</span></button>') + '<button class="btn" data-act="restart" title="Remettre la question à zéro">' + U.icon('reset') + '<span class="lbl">Recommencer</span></button>' : '') + '</div>' +
      (next ? '<button class="btn primary" data-go="#/' + next + '"><span class="lbl">Suivant</span>' + U.icon('next') + '</button>' : '<button class="btn primary" data-go="#/animations"><span class="lbl">Animations</span>' + U.icon('next') + '</button>');
  }
  const revealed = q => S.showAll || !!S.done[q.id];

  /* ------------------------------ Pages ------------------------------ */
  function pageHome() {
    const n = nbDone();
    const firstTodo = QUESTIONS.find(q => !S.done[q.id]) || QUESTIONS[0];
    const nbAnim = QUESTIONS.filter(q => q.sim).length;
    let h = '<section class="hero"><div class="kicker">NSI – Spécialité Numérique et Sciences Informatiques</div><h1>Correction interactive – Piles et Files</h1><p>Préparation à l\'épreuve écrite du baccalauréat. Correction intégrale, expliquée pas à pas et animée, des 4 exercices de la « Série PILE &amp; FILE », dans l\'ordre exact du sujet.</p>' +
      '<div class="hero-actions"><button class="btn orange lg" data-go="#/q/' + firstTodo.id + '">' + (n ? 'Reprendre : ' + firstTodo.ex.short + ' · ' + firstTodo.label : 'Commencer par l\'exercice 1') + U.icon('next') + '</button><button class="btn lg" data-go="#/simulateurs" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.3)">Simulateurs</button><button class="btn lg" data-act="pdf" data-pages="1,2,3,4,5,6,7,8,9,10,11" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.3)">' + U.icon('doc') + 'Voir le sujet (PDF)</button></div>' +
      '<div class="hero-stats"><div><b>4</b><span>exercices</span></div><div><b>' + QUESTIONS.length + '</b><span>questions corrigées</span></div><div><b>' + nbAnim + '</b><span>simulations animées</span></div><div><b>3</b><span>simulateurs</span></div><div><b>' + n + '/' + QUESTIONS.length + '</b><span>ma progression</span></div></div></section>';
    h += '<div class="ex-grid">' + EXOS.map(ex => { const d = ex.questions.filter(q => S.done[q.id]).length; return '<div class="ex-card" data-go="#/ex/' + ex.id + '" tabindex="0"><div class="n">' + ex.num + '</div><h3>Exercice ' + ex.num + ' – ' + ex.title + '</h3><p>' + ex.pitch + '</p><small style="color:#8a94a6">' + ex.source + '</small><div class="bar"><i style="width:' + (d / ex.questions.length * 100) + '%"></i></div><small><b>' + d + '/' + ex.questions.length + '</b> questions corrigées</small></div>'; }).join('') + '</div>';
    h += '<div class="two-col"><div class="card"><h2 style="margin-top:0;color:var(--nuit)">Cours express : pile ou file ?</h2><div class="cmp"><div class="lifo"><h4>Pile · LIFO</h4><p style="margin:0">« Dernier entré, premier sorti ». On empile et on dépile au <b>sommet</b>.</p></div><div class="fifo"><h4>File · FIFO</h4><p style="margin:0">« Premier entré, premier sorti ». On enfile en <b>queue</b>, on défile en <b>tête</b>.</p></div></div>' +
      '<ul style="margin-top:12px"><li>Transférer une pile dans une autre <b>inverse</b> l\'ordre.</li><li>Transférer une file dans une file <b>conserve</b> l\'ordre.</li><li>Pour lire une structure sans la détruire : la vider dans une structure auxiliaire, puis la <b>reconstruire</b>.</li><li>On n\'utilise <b>que</b> les primitives de l\'interface donnée par le sujet.</li></ul><div class="btn-row"><button class="btn" data-go="#/simulateurs/pile">Tester une pile</button><button class="btn" data-go="#/simulateurs/file">Tester une file</button><button class="btn" data-go="#/simulateurs/python">Exécuter du Python</button></div></div>' +
      '<div class="card"><h2 style="margin-top:0;color:var(--nuit);display:flex;align-items:center;gap:8px">' + U.icon('clock').replace('<svg', '<svg width="20" height="20"') + 'Historique des questions consultées</h2>' + historyHtml(8) +
      '<div class="btn-row" style="margin-top:12px"><button class="btn sm" data-act="resetprog">' + U.icon('reset') + 'Réinitialiser ma progression</button></div></div></div>';
    h += '<div class="card"><h2 style="margin-top:0;color:var(--nuit)">Le sujet</h2><p><b>Série PILE &amp; FILE</b> — Préparation Épreuve écrite de spécialité. Durée de l\'épreuve : 3 heures 30. L\'usage de la calculatrice n\'est pas autorisé. Le candidat traite les 4 exercice(s) proposés. La qualité de la rédaction, la clarté et la précision des raisonnements entreront pour une part importante dans l\'appréciation des copies.</p><table class="grid"><tr><th>Exercice</th><th class="l">Origine (page de garde du PDF)</th></tr>' + EXOS.map(ex => '<tr><td>' + ex.num + '</td><td class="l">' + ex.source + (ex.points.includes('point') && !ex.points.includes('non') ? ' · ' + ex.points : '') + '</td></tr>').join('') + '</table><p class="src-note">« Les énoncés ont été renumérotés, sauf 1 exercice(s) qui conservent la numérotation du sujet dont ils sont extraits » : c\'est l\'exercice 2, intitulé « Exercice 5 » dans le PDF. Voir aussi la page <a href="#/notes">Fidélité au PDF et annexe</a>.</p><div class="btn-row"><button class="btn sm" data-act="pdf" data-pages="1">' + U.icon('doc') + 'Page de garde</button></div></div>';
    MAIN.innerHTML = h;
  }
  function historyHtml(max) {
    if (!S.history.length) return '<p class="empty-note">Aucune question consultée pour l\'instant.</p>';
    return '<ul class="hist-list">' + S.history.slice(0, max).map(hh => { const q = QMAP[hh.id]; if (!q) return ''; return '<li data-go="#/q/' + q.id + '"><span class="st-dot ' + (S.done[q.id] ? 'done' : 'seen') + '"></span><span><b>Ex. ' + q.ex.num + ' · ' + q.label + '</b> — ' + q.title + '</span><time>' + new Date(hh.t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '</time></li>'; }).join('') + '</ul>';
  }
  function pageEx(ex) {
    let h = '<div class="crumbs"><a href="#/">Accueil</a><span class="sep">›</span><b>Exercice ' + ex.num + '</b></div>';
    h += '<div class="card q-hero"><div class="btn-row"><span class="pill orange">Exercice ' + ex.num + '</span><span class="pill">' + ex.source + '</span><span class="pill">' + ex.points + '</span>' + (ex.pdfNum ? '<span class="pill">intitulé « ' + ex.pdfNum + ' » dans le PDF</span>' : '') + '</div><h1>' + ex.title + '</h1><p>' + ex.pitch + '</p><div class="q-hero-actions"><button class="btn orange" data-go="#/q/' + ex.questions[0].id + '">Commencer la ' + ex.questions[0].label.toLowerCase() + U.icon('next') + '</button><button class="btn" data-act="pdf" data-pages="' + ex.pages.join(',') + '">' + U.icon('doc') + 'Pages du PDF</button></div></div>';
    h += '<div class="card sec enonce"><div class="sec-head"><span class="sec-num">§</span><h2>Texte d\'introduction du sujet</h2><span class="pill nuit sec-tag">énoncé original</span></div><div class="enonce-text">' + ex.intro + '</div></div>';
    h += '<div class="card"><h2 style="margin-top:0;color:var(--nuit)">Questions de l\'exercice</h2><ul class="hist-list">' + ex.questions.map(q => '<li data-go="#/q/' + q.id + '"><span class="st-dot ' + (S.done[q.id] ? 'done' : S.seen[q.id] ? 'seen' : '') + '"></span><span><b>' + q.label + '</b> — ' + q.title + '</span><time>' + (S.done[q.id] ? 'corrigée' : S.seen[q.id] ? 'consultée' : '') + '</time></li>').join('') + '</ul></div>';
    MAIN.innerHTML = h;
  }
  const sec = (n, cls, title, body, tag) => '<section class="card sec ' + cls + '"><div class="sec-head"><span class="sec-num">' + n + '</span><h2>' + title + '</h2>' + (tag ? '<span class="sec-tag">' + tag + '</span>' : '') + '</div>' + body + '</section>';
  function pageQ(q) {
    const ex = q.ex; const iq = QUESTIONS.indexOf(q);
    S.seen[q.id] = S.seen[q.id] || Date.now();
    if (!S.history.length || S.history[0].id !== q.id) S.history.unshift({ id: q.id, t: Date.now() });
    S.history = S.history.slice(0, 40); save();
    let h = '<div class="crumbs"><a href="#/">Accueil</a><span class="sep">›</span><a href="#/ex/' + ex.id + '">Exercice ' + ex.num + ' – ' + ex.short + '</a><span class="sep">›</span><b>' + q.label + '</b><span class="pill">question ' + (iq + 1) + ' / ' + QUESTIONS.length + '</span>' + (S.done[q.id] ? '<span class="pill vert">✓ corrigée</span>' : '') + '</div>';
    h += '<div class="card q-hero"><div class="btn-row"><span class="pill orange">Exercice ' + ex.num + ' · ' + q.label + '</span><span class="pill">' + ex.source + '</span></div><h1>' + q.title + '</h1><p>Exercice ' + ex.num + ' – ' + ex.title + '</p><div class="q-hero-actions"><button class="btn" data-act="pdf" data-pages="' + q.pages.join(',') + '">' + U.icon('doc') + 'Voir la page du PDF</button><button class="btn" data-go="#/ex/' + ex.id + '">Introduction et interfaces de l\'exercice</button></div></div>';
    h += sec(1, 'enonce', 'Énoncé original', '<div class="enonce-text">' + q.enonce + '</div>' + (q.alerte || '') + '<p class="src-note">Texte reproduit à l\'identique du PDF « Série PILE FILE NSI » (pages ' + q.pages.join(', ') + ').</p>', '<span class="pill nuit">fidèle au PDF</span>');
    h += sec(2, 'demande', 'Ce qu\'on nous demande', q.demande);
    h += sec(3, '', 'Rappel du cours nécessaire', q.rappel);
    h += sec(4, '', 'Analyse du problème', q.analyse);
    if (!revealed(q)) {
      h += '<section class="card correction-lock"><div style="font-size:34px">🔒</div><h3>Avez-vous cherché la question ?</h3><p>Prenez quelques minutes avec l\'analyse ci-dessus et votre brouillon. Ensuite, la correction détaillée s\'affiche : raisonnement, simulation animée, code commenté, résultat, erreurs à éviter et méthode.</p><div class="btn-row" style="justify-content:center"><button class="btn orange lg" data-act="reveal">' + U.icon('eye') + 'Voir la correction</button></div></section>';
    } else {
      h += '<div class="correction-body">';
      h += sec(5, '', 'Raisonnement étape par étape', '<ol class="steps-list">' + q.raisonnement.map(s => '<li>' + s + '</li>').join('') + '</ol>');
      h += sec(6, '', 'Simulation graphique animée', (q.simIntro ? '<p>' + q.simIntro + '</p>' : '') + '<div data-sim></div>', '<span class="pill">' + U.icon('film').replace('<svg', '<svg width="13" height="13"') + ' interactive</span>');
      let code = q.codeNote || '';
      if (q.code) {
        code += '<div class="code-wrap"><div class="code-tools"><button class="btn sm" data-act="copy" data-code="' + q.code + '">Copier</button>' + (q.preset ? '<button class="btn sm" data-go="#/simulateurs/python/' + q.preset + '">' + U.icon('play') + 'Exécuter pas à pas</button>' : '') + '</div>' + U.codeBlock(NSI.CODES[q.code]) + '</div>';
        if (q.test) code += '<div class="btn-row" style="margin-top:10px"><button class="btn sm" data-act="test" data-test="' + q.test + '">' + U.icon('test') + 'Lancer les tests sur les exemples du PDF</button><span class="src-note" style="margin:0">Vérifie la correction dans le navigateur.</span></div><div data-testres></div>';
      }
      code += q.extra || '';
      h += sec(7, '', 'Code Python corrigé', code);
      h += sec(8, '', 'Explication ligne par ligne', q.lignes ? '<table class="lbl">' + q.lignes.map(l => '<tr><td class="c"><pre>' + U.esc(l[0]) + '</pre></td><td>' + l[1] + '</td></tr>').join('') + '</table>' : '<p>Sans objet : cette question n\'appelle pas de programme. L\'explication détaillée se trouve dans le raisonnement et la simulation ci-dessus.</p>');
      h += sec(9, 'resultat', 'Résultat final', q.resultat);
      h += sec(10, 'erreurs', 'Les erreurs classiques à éviter', '<ul class="err-list">' + q.erreurs.map(e => '<li><span>' + e + '</span></li>').join('') + '</ul>');
      h += sec(11, 'methode', 'Méthode à retenir pour le baccalauréat', q.methode);
      h += '</div>';
    }
    MAIN.innerHTML = h;
    if (revealed(q) && q.sim) q.sim(U.$('[data-sim]', MAIN));
  }
  function pageSim(sub, preset) {
    sub = sub || 'pile';
    MAIN.innerHTML = '<div class="crumbs"><a href="#/">Accueil</a><span class="sep">›</span><b>Simulateurs interactifs</b></div>' +
      '<div class="card q-hero"><h1>Simulateurs interactifs</h1><p>Trois outils utilisables indépendamment des exercices : manipuler une pile, manipuler une file, et exécuter pas à pas les fonctions Python de la série.</p></div>' +
      '<div class="sim-tabs"><button class="btn ' + (sub === 'pile' ? 'primary' : '') + '" data-go="#/simulateurs/pile">A · Pile (LIFO)</button><button class="btn ' + (sub === 'file' ? 'primary' : '') + '" data-go="#/simulateurs/file">B · File (FIFO)</button><button class="btn ' + (sub === 'python' ? 'primary' : '') + '" data-go="#/simulateurs/python">C · Exécution Python pas à pas</button></div><div data-simhost></div>' +
      (sub === 'python' ? '<div class="card" style="margin-top:16px"><h3 style="margin-top:0">Comment ça marche ?</h3><ul><li>Choisissez un exemple de la série (le code est exactement celui de la correction) et l\'<b>interface</b> de l\'exercice : seules ses primitives sont disponibles — utiliser <code>len</code>, un indice ou <code>.append</code> sur une pile déclenche une erreur explicative.</li><li><b>Pas à pas</b> exécute une instruction à la fois : la ligne exécutée est surlignée, les variables modifiées sont colorées et les piles / files sont dessinées.</li><li><b>Tests du PDF</b> vérifie <i>votre</i> version des fonctions sur les exemples de l\'énoncé : modifiez le code, puis relancez les tests.</li><li>Le code est exécuté par un mini-interpréteur Python intégré à la page (sous-ensemble du langage : fonctions, boucles, conditions, listes, tuples) ; aucune installation ni connexion n\'est nécessaire.</li></ul></div>' : '');
    const host = U.$('[data-simhost]', MAIN);
    if (sub === 'file') NSI.simFile(host); else if (sub === 'python') NSI.simPython(host, preset); else NSI.simPile(host);
  }
  function pageAnims() {
    let h = '<div class="crumbs"><a href="#/">Accueil</a><span class="sep">›</span><b>Revoir toutes les animations</b></div><div class="card q-hero"><h1>Revoir toutes les animations</h1><p>Toutes les simulations de la correction, dans l\'ordre du sujet. Cliquez sur « Lancer » pour charger une animation.</p></div><div class="anim-gallery">';
    EXOS.forEach(ex => {
      h += '<h2 style="margin:10px 0 0;color:var(--nuit)">Exercice ' + ex.num + ' – ' + ex.title + '</h2>';
      ex.questions.forEach(q => { if (!q.sim) return; h += '<div class="card gal-item"><h3><span class="pill orange">' + q.label + '</span>' + q.title + '<span style="margin-left:auto" class="btn-row"><button class="btn sm orange" data-act="mount" data-q="' + q.id + '">' + U.icon('play') + 'Lancer</button><button class="btn sm" data-go="#/q/' + q.id + '">Voir la question</button></span></h3><div data-galsim="' + q.id + '"></div></div>'; });
    });
    MAIN.innerHTML = h + '</div>';
  }
  function pageNotes() {
    const notes = [
      ['Page 4 du PDF : « Annexe A de l\'exercice 3 – Tables de routage du réseau de la figure 2 »', 'Cette page (numérotée « Page 3 / 10 ») ne correspond à <b>aucune question</b> de la série : elle provient du sujet d\'origine de l\'exercice 1 (Métropole J2 2021), dont l\'exercice 3 portait sur les réseaux. Aucune figure 2 ni question de routage ne figure dans la série. Elle est reproduite ci-dessous par fidélité, sans correction (rien n\'est demandé).'],
      ['Exercice 2 intitulé « Exercice 5 »', 'Conformément à la page de garde, cet exercice conserve la numérotation de son sujet d\'origine (Amérique du Nord J1 2021).'],
      ['Exercice 1, question 2 : ajouter et non enfiler', 'Le PDF demande une fonction <code>ajouter(lst, proc)</code>. La consigne de réalisation du site mentionnait <code>enfiler(lst, proc)</code> : le nom du PDF a été conservé.'],
      ['Exercice 2, question 4 : « au plus »', 'Le PDF dit « apparaît <b>au plus</b> nb_rouge fois » (donc <code>&lt;=</code>), alors que la consigne de réalisation indiquait « supérieur ou égal ». La correction suit le PDF.'],
      ['Sens de pile_vide', 'Exercice 1 : <code>pile_vide(p)</code> <b>teste</b> la vacuité. Exercice 3 : <code>pile_vide()</code> <b>crée</b> une pile vide. Chaque correction respecte l\'interface de son exercice ; le simulateur Python propose une interface par exercice.'],
      ['Exercice 1, question 4.c : file vide', 'Le comportement de <code>defiler</code> sur une file vide n\'est pas précisé : on suppose la file non vide (précondition).'],
      ['Exercice 2 : « sommet de la file »', 'Le sujet emploie « sommet » pour la file : il s\'agit de la tête. Sur le schéma, la tête est le "jaune" de droite (côté défilement).'],
      ['Exercice 2, question 2 : conservation de F', 'Le sujet n\'impose pas de conserver F dans <code>former_pile</code> ; la correction vide F (comme les corrigés usuels).'],
      ['Exercice 4 : barème', 'Aucun barème n\'est indiqué pour l\'exercice 4 dans le PDF (ni sur la page de garde, ni dans l\'énoncé).'],
      ['Exercice 4, question 2.2 : égalités', 'Le sujet ne dit pas quelle position renvoyer si le maximum apparaît plusieurs fois : la correction renvoie la plus proche du sommet.'],
      ['Exercice 4, question 3 : « la pile de laquestion 1(a) »', 'Coquille : la question 1 n\'a pas de partie (a). Il s\'agit de la pile P de la question 1.'],
      ['Exercice 4, question 4 : fin de l\'exemple', 'L\'exemple s\'arrête dès que la pile est triée ; le test <code>if j != i</code> de la correction reproduit exactement ces étapes.'],
      ['Exercice 1, question 3 : noms ps1…ps7', 'Le sujet écrit <code>enfiler(file,ps6)</code> sans guillemets ; dans le programme de vérification, les processus sont représentés par des chaînes ("ps6").'],
    ];
    const tab = (name, rows) => '<p style="margin:10px 0 4px"><b>' + name + ' :</b></p><table class="grid"><tr><th>IP réseau de destination</th><th>Passerelle suivante</th><th>Interface</th></tr>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table>';
    const E = ['&nbsp;', '&nbsp;', '&nbsp;'];
    MAIN.innerHTML = '<div class="crumbs"><a href="#/">Accueil</a><span class="sep">›</span><b>Fidélité au PDF et annexe</b></div><div class="card q-hero"><h1>Fidélité au PDF : points signalés</h1><p>Règle suivie : aucune question supprimée, aucun énoncé modifié, aucun exercice inventé. Lorsque le PDF est ambigu, incomplet ou diffère de la consigne de réalisation, c\'est signalé ici et dans la question concernée.</p></div>' +
      '<div class="card"><ol class="steps-list">' + notes.map(n => '<li><b>' + n[0] + '</b><br>' + n[1] + '</li>').join('') + '</ol></div>' +
      '<div class="card"><h2 style="margin-top:0;color:var(--nuit)">Annexe A de l\'exercice 3 (page 4 du PDF), reproduite telle quelle</h2><p class="src-note">Tables de routage du réseau de la figure 2 — page sans question associée dans cette série.</p>' +
      tab('R1', [['192.168.1.0/24', '192.168.1.1', 'Interface 2'], ['10.1.1.0/24', '10.1.1.2', 'Interface 1'], ['0.0.0.0/0', '10.1.1.1', 'Interface 1']]) +
      tab('R2', [['10.1.1.0/24', '10.1.1.1', 'Interface 1'], ['10.1.2.0/24', '10.1.2.1', 'Interface 2'], ['10.1.3.0/24', '10.1.3.1', 'Interface 3'], ['192.168.1.0/24', '10.1.1.2', 'Interface 2'], ['172.16.0.0/16', '10.1.3.2', 'Interface 3']]) +
      tab('R5', [['10.1.3.0/24', '10.1.3.2', 'Interface 1'], ['10.1.4.0/24', '10.1.4.2', 'Interface 2'], ['10.1.6.0/24', '10.1.6.2', 'Interface 3'], ['10.1.7.0/24', '10.1.7.1', 'Interface 4'], E, E]) +
      tab('R6', [['172.16.0.0/16', '172.16.0.1', 'Interface 1'], E, E]) +
      '<div class="btn-row"><button class="btn sm" data-act="pdf" data-pages="4">' + U.icon('doc') + 'Voir la page 4 du PDF</button></div></div>' +
      '<div class="card"><h2 style="margin-top:0;color:var(--nuit)">Validation des corrections</h2><ul><li>Chaque code Python affiché provient d\'un fichier unique (dossier <code>python/</code>) testé avec <b>CPython</b> sur les exemples du PDF (<code>tests/run_tests_cpython.py</code>) ; une analyse syntaxique vérifie qu\'aucune fonction hors interface n\'est appelée (<code>tests/check_primitives.py</code>).</li><li>Les mêmes tests sont rejoués dans le navigateur par le mini-interpréteur : <button class="btn sm" data-act="alltests">' + U.icon('test') + 'Lancer les ' + NSI.TESTS.length + ' tests maintenant</button></li></ul><div data-alltests></div>' +
      '<p>Corrections recoupées avec les ressources de référence : <a href="https://kxs.fr/sujets/terminale-ecrit" target="_blank" rel="noopener">kxs.fr</a>, <a href="https://fabricenativel.github.io/Terminale/Annales/2022/EE/" target="_blank" rel="noopener">fabricenativel.github.io</a>, <a href="https://www.math93.com/index.php?option=com_content&amp;view=article&amp;id=1202&amp;Itemid=1631" target="_blank" rel="noopener">math93.com</a>, <a href="https://eduscol.education.gouv.fr/5199/annales-des-epreuves-du-baccalaureat-des-voies-generale-et-technologique?menu_id=3796" target="_blank" rel="noopener">eduscol (annales)</a>, ainsi que des corrigés publiés du sujet Amérique du Nord 2021 (<a href="https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.1_Listes_Piles_Files/exercices/" target="_blank" rel="noopener">glassus.github.io</a>).</p></div>';
  }

  /* ------------------------------ Routeur ------------------------------ */
  function route() {
    (NSI.active || []).forEach(c => { try { c.destroy && c.destroy(); } catch (e) { /* ignore */ } });
    NSI.active = [];
    document.body.classList.remove('menu-open');
    const r = (location.hash || '#/').replace(/^#\/?/, '');
    const parts = r.split('/');
    if (parts[0] === 'q' && QMAP[parts[1]]) pageQ(QMAP[parts[1]]);
    else if (parts[0] === 'ex' && EXOS.find(e => e.id === parts[1])) pageEx(EXOS.find(e => e.id === parts[1]));
    else if (parts[0] === 'simulateurs') pageSim(parts[1], parts[2]);
    else if (parts[0] === 'animations') pageAnims();
    else if (parts[0] === 'notes') pageNotes();
    else pageHome();
    const key = parts[0] === 'q' || parts[0] === 'ex' ? parts[0] + '/' + parts[1] : parts[0] === 'simulateurs' || parts[0] === 'animations' || parts[0] === 'notes' ? parts[0] : '';
    renderSide(key); renderQnav(key); updateTop();
    global.scrollTo({ top: 0 });
    const a = U.$('.nav-q.active', SIDE); if (a) a.scrollIntoView({ block: 'nearest' });
  }
  global.addEventListener('hashchange', route);

  /* ------------------------------ Actions ------------------------------ */
  function curQ() { const m = /^#\/q\/([^/]+)/.exec(location.hash); return m ? QMAP[m[1]] : null; }
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); if (location.hash === go.dataset.go) route(); else location.hash = go.dataset.go; return; }
    const tg = e.target.closest('[data-toggle]');
    if (tg) { const id = tg.dataset.toggle; S.openEx[id] = !tg.parentElement.classList.contains('open'); tg.parentElement.classList.toggle('open'); save(); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act; const q = curQ();
    if (act === 'menu') document.body.classList.toggle('menu-open');
    else if (act === 'sol') { S.showAll = !S.showAll; save(); U.toast(S.showAll ? 'Toutes les solutions sont affichées.' : 'Solutions masquées : cliquez sur « Voir la correction » dans chaque question.'); route(); }
    else if (act === 'full') toggleFull();
    else if (act === 'reveal' && q) { S.done[q.id] = Date.now(); save(); route(); setTimeout(() => { const c = U.$('.correction-body'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); }
    else if (act === 'hide' && q) { delete S.done[q.id]; if (S.showAll) { S.showAll = false; } save(); route(); }
    else if (act === 'restart' && q) { delete S.done[q.id]; S.showAll = false; save(); route(); U.toast('Question remise à zéro : à vous de jouer !'); }
    else if (act === 'pdf') U.showPdfPages(b.dataset.pages.split(',').map(Number), 'Énoncé original — PDF « Série PILE FILE NSI »');
    else if (act === 'copy') { const code = NSI.CODES[b.dataset.code]; (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => U.toast('Code copié.'), () => { const ta = document.createElement('textarea'); ta.value = code; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); U.toast('Code copié.'); } catch (er) { U.toast('Copie impossible dans cet aperçu.'); } ta.remove(); }); }
    else if (act === 'test') { const t = NSI.TESTS.find(x => x.id === b.dataset.test); const res = NSI.runTest(t); U.$('[data-testres]', MAIN).innerHTML = NSI.testReportHtml(res, t); }
    else if (act === 'alltests') { let ok = 0; const rows = NSI.TESTS.map(t => { const r = NSI.runTest(t); ok += r.ok; return '<tr><td class="l"><code>' + t.id + '</code></td><td class="' + (r.ok ? 'bool-T' : 'bool-F') + '">' + (r.ok ? '✔ réussi' : '✘ échec') + '</td><td class="l" style="font-size:13px">' + (r.error ? U.esc(r.error.toString()) : r.details.map(d => U.esc(d.expr) + ' → ' + U.esc(d.got)).join('<br>')) + '</td></tr>'; }).join(''); U.$('[data-alltests]', MAIN).innerHTML = '<p><b>' + ok + ' / ' + NSI.TESTS.length + '</b> tests réussis.</p><table class="grid"><tr><th>Test</th><th>Résultat</th><th class="l">Vérifications</th></tr>' + rows + '</table>'; }
    else if (act === 'mount') { const qq = QMAP[b.dataset.q]; const host = U.$('[data-galsim="' + qq.id + '"]', MAIN); if (host.childElementCount) { host.innerHTML = ''; b.innerHTML = U.icon('play') + 'Lancer'; return; } qq.sim(host); b.innerHTML = 'Fermer'; }
    else if (act === 'resetprog') { if (global.confirm('Effacer la progression et l\'historique ?')) { S.seen = {}; S.done = {}; S.history = []; save(); route(); } }
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select') || e.altKey || e.ctrlKey || e.metaKey) return;
    const r = (location.hash || '#/').replace(/^#\/?/, ''); const idx = ORDER.indexOf(r.split('/').slice(0, 2).join('/'));
    if (idx < 0) return;
    if (e.key === 'ArrowRight' && ORDER[idx + 1]) location.hash = '#/' + ORDER[idx + 1];
    if (e.key === 'ArrowLeft') location.hash = idx > 0 ? '#/' + ORDER[idx - 1] : '#/';
  });
  function toggleFull() {
    const on = document.body.classList.toggle('focus');
    const d = document; const el = d.documentElement;
    try {
      if (on && el.requestFullscreen && !d.fullscreenElement) el.requestFullscreen().catch(() => U.toast('Plein écran bloqué par l\'aperçu : mode concentration activé (menu masqué).'));
      else if (!on && d.fullscreenElement && d.exitFullscreen) d.exitFullscreen();
    } catch (er) { U.toast('Mode concentration activé.'); }
    U.$('[data-act="full"]').classList.toggle('on', on);
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('focus')) { document.body.classList.remove('focus'); U.$('[data-act="full"]').classList.remove('on'); } });

  route();
})(window);
