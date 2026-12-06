/* =====================================================================
   Simulateur du tri de crêpes (Exercice 4, question 4)
   Pile verticale, diamètres proportionnels, spatule animée, retournements,
   zones « partie triée » / « partie non triée », historique, résumé au
   format du sujet (crêpes retournées en gras).
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U;

  /** Calcule toutes les étapes de tri_crepes(P) (P donné du sommet vers la base). */
  function planSteps(initial) {
    const P = initial.slice(); const n = P.length; const st = [];
    const push = (o) => st.push(Object.assign({ arr: P.slice(), sorted: o.sorted !== undefined ? o.sorted : 0 }, o));
    push({ kind: 'start', title: 'État initial', text: 'Pile de ' + n + ' crêpes (la valeur = le diamètre). On appelle <code>tri_crepes(P)</code> : <code>n = hauteur_pile(P)</code> vaut ' + n + '.', line: 'n = hauteur_pile', vars: { n } });
    let sorted = 0;
    for (let i = n; i >= 2; i--) {
      // recherche du maximum parmi les i premières crêpes
      let j = 1, m = P[0];
      for (let k = 2; k <= i; k++) if (P[k - 1] > m) { m = P[k - 1]; j = k; }
      push({ kind: 'scan', i, sorted, title: 'Partie non triée : les ' + i + ' crêpes du haut', text: 'Nouveau tour de boucle avec <code>i = ' + i + '</code>. Les ' + sorted + ' crêpe(s) du bas sont déjà à leur place ; on ne regarde que les <b>' + i + '</b> crêpes du haut (positions 1 à ' + i + ').', line: 'for i in range', vars: { n, i } });
      push({ kind: 'found', i, j, sorted, title: 'max_pile(P, ' + i + ') = ' + j, text: 'La plus grande crêpe de la partie non triée a le diamètre <b>' + m + '</b> et se trouve en <b>position ' + j + '</b> (la position du sommet est 1).', why: '<code>max_pile</code> parcourt les ' + i + ' crêpes du haut et mémorise la position du plus grand diamètre, puis remet la pile dans son état d\'origine.', line: 'j = max_pile', vars: { n, i, j }, max: j });
      if (j === i) {
        push({ kind: 'skip', i, j, sorted, title: 'Déjà à sa place : aucun retournement', text: 'La plus grande crêpe est déjà tout en bas de la partie non triée (j = i = ' + i + '). Le test <code>j != i</code> est faux : on ne retourne rien.', why: 'Retourner j puis i crêpes avec j = i ramènerait exactement la même pile : deux retournements inutiles.', line: 'if j != i', vars: { n, i, j }, max: j });
      } else {
        push({ kind: 'spat', i, j, sorted, at: j, title: 'Spatule sous la crêpe en position ' + j, text: 'On glisse la spatule sous la crêpe ' + m + ' : on va retourner les <b>' + j + '</b> crêpes du dessus (<code>retourner(P, ' + j + ')</code>).' + (j === 1 ? ' Ici j = 1 : retourner une seule crêpe ne change pas la pile.' : ''), line: 'retourner(P, j)', vars: { n, i, j }, max: j, bold: j });
        const a = P.slice(0, j).reverse(); for (let k = 0; k < j; k++) P[k] = a[k];
        push({ kind: 'flip', i, j, k: j, sorted, at: j, title: 'retourner(P, ' + j + ') : la plus grande crêpe monte au sommet', text: 'Les ' + j + ' crêpes du dessus sont retournées d\'un bloc : leur ordre est inversé, la crêpe ' + m + ' se retrouve <b>au sommet</b>.', line: 'retourner(P, j)', vars: { n, i, j }, max: 1 });
        push({ kind: 'spat', i, j, sorted, at: i, title: 'Spatule sous la crêpe en position ' + i, text: 'On glisse maintenant la spatule sous toute la partie non triée (' + i + ' crêpes) : <code>retourner(P, ' + i + ')</code>.', line: 'retourner(P, i)', vars: { n, i, j }, max: 1, bold: i });
        const b = P.slice(0, i).reverse(); for (let k = 0; k < i; k++) P[k] = b[k];
        push({ kind: 'flip', i, j, k: i, sorted, at: i, title: 'retourner(P, ' + i + ') : elle descend à sa place', text: 'Toute la partie non triée est retournée : la crêpe ' + m + ', qui était au sommet, se retrouve <b>en bas de la partie non triée</b>, juste au-dessus des crêpes déjà triées.', line: 'retourner(P, i)', vars: { n, i, j }, max: i });
      }
      sorted++;
      push({ kind: 'placed', i, sorted, title: 'Crêpe ' + m + ' placée définitivement', text: 'La partie triée compte maintenant ' + sorted + ' crêpe(s). Il reste ' + (n - sorted) + ' crêpe(s) à trier : on recommence avec <code>i = ' + (i - 1) + '</code>.', line: 'for i in range', vars: { n, i, j } });
    }
    sorted = n;
    push({ kind: 'end', sorted, title: 'Fin : la pile est triée', text: 'Quand il ne reste qu\'une seule crêpe non triée, elle est forcément la plus petite : elle est déjà à sa place (c\'est pourquoi la boucle s\'arrête à <code>i = 2</code>). Résultat (du sommet vers la base) : <b>' + P.join(', ') + '</b>.', line: null, vars: { n } });
    return st;
  }

  class Pancakes {
    constructor(host, cfg) {
      this.host = host; this.cfg = cfg || {};
      this.examples = this.cfg.examples || [{ label: 'Exemple 1 du sujet', arr: [6, 3, 9, 5] }, { label: 'Exemple 2 du sujet', arr: [7, 14, 12, 5, 8] }];
      this.cur = 0; this.k = 0; this.timer = null; this.busy = false; this.speed = 1;
      this.code = NSI.CODES ? NSI.CODES.ex4_q4 : '';
      (NSI.active = NSI.active || []).push(this);
      this.mount(); this.load(this.examples[0].arr);
    }
    mount() {
      const ex = this.examples.map((e, k) => '<button type="button" data-ex="' + k + '">' + e.label + ' <span class="mono" style="opacity:.7">[' + e.arr.join(', ') + ']</span></button>').join('');
      this.root = U.h(
        '<div class="pk">' +
        '<div class="stp-bar">' +
        '<button class="btn dark" data-a="reset">' + U.icon('reset') + 'Recommencer</button>' +
        '<button class="btn dark" data-a="prev">' + U.icon('prev') + 'Précédent</button>' +
        '<button class="btn orange" data-a="next">Étape suivante' + U.icon('next') + '</button>' +
        '<button class="btn dark" data-a="play">' + U.icon('ff') + '<span>Animation complète</span></button>' +
        '<span class="stp-speed">Vitesse <input type="range" min="0.5" max="3" step="0.25" value="1"></span>' +
        '<span class="stp-count">Étape <b data-k>1</b> / <b data-n>1</b><span class="bar"><i></i></span></span>' +
        '</div>' +
        '<div class="stp-opts"><b style="font-size:12.5px;color:#4a5568">Pile de départ</b><span class="seg">' + ex + '</span>' +
        '<span style="display:flex;gap:6px;align-items:center"><input class="inp" style="width:170px;height:32px" data-custom placeholder="ex : 3, 8, 1, 6, 4" aria-label="Pile personnalisée (du sommet vers la base)"><button class="btn sm" data-a="custom">Tester</button><button class="btn sm" data-a="rand">Aléatoire</button></span>' +
        '<small style="color:#8a94a6">valeurs du sommet vers la base</small></div>' +
        '<div class="pk-main">' +
        '<div class="pk-stage"><div class="pk-tower"><div class="pk-zone uns"><span>Partie non triée</span></div><div class="pk-zone sor"><span>Partie triée</span></div><div class="pk-group" data-group></div><div class="pk-plate"></div>' +
        '<div class="pk-spatula"><svg viewBox="0 0 200 30"><rect x="0" y="10" width="120" height="6" rx="3" fill="#7d8a9e"/><rect x="0" y="9" width="120" height="2" rx="1" fill="#c3ccd8"/><rect x="118" y="8" width="82" height="10" rx="5" fill="#5b3a1e"/></svg></div>' +
        '</div></div>' +
        '<div class="pk-side">' +
        '<div class="stp-expl" style="border:1px solid var(--bord);border-radius:12px;padding:12px 14px" data-expl></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap" data-vars></div>' +
        '<div data-code></div>' +
        '</div></div>' +
        '<div class="stp-hist" style="max-height:none"><div class="stp-hist-title">Résumé au format du sujet (en gras : crêpes qui vont être retournées)</div><div class="pk-states" data-states></div></div>' +
        '<div class="stp-hist"><div class="stp-hist-title">Historique des étapes</div><ol data-hist></ol></div>' +
        '</div>');
      this.host.innerHTML = ''; this.host.appendChild(this.root);
      U.$('[data-code]', this.root).innerHTML = U.codeBlock(this.code);
      this.pre = U.$('[data-code] pre', this.root);
      this.root.addEventListener('click', e => {
        const b = e.target.closest('[data-a]');
        if (b) {
          const a = b.dataset.a;
          if (a === 'next') { this.stop(); this.next(); }
          else if (a === 'prev') { this.stop(); this.go(this.k - 1, false); }
          else if (a === 'reset') { this.stop(); this.go(0, false); }
          else if (a === 'play') this.toggle();
          else if (a === 'custom') this.custom();
          else if (a === 'rand') { const n = 4 + Math.floor(Math.random() * 3); const s = new Set(); while (s.size < n) s.add(1 + Math.floor(Math.random() * 15)); const arr = Array.from(s); U.$('[data-custom]', this.root).value = arr.join(', '); this.stop(); this.cur = -1; this.load(arr); }
          return;
        }
        const exb = e.target.closest('[data-ex]');
        if (exb) { this.stop(); this.cur = +exb.dataset.ex; this.load(this.examples[this.cur].arr); return; }
        const li = e.target.closest('[data-hist] li');
        if (li) { this.stop(); this.go(+li.dataset.k, false); }
      });
      U.$('[data-custom]', this.root).addEventListener('keydown', e => { if (e.key === 'Enter') this.custom(); });
      U.$('.stp-speed input', this.root).addEventListener('input', e => { this.speed = +e.target.value; });
      this._onResize = () => this.layoutDecor();
      global.addEventListener('resize', this._onResize);
    }
    custom() {
      const raw = U.$('[data-custom]', this.root).value;
      const arr = raw.split(/[ ,;]+/).filter(Boolean).map(Number);
      if (arr.length < 2 || arr.length > 9 || arr.some(x => !Number.isInteger(x) || x < 1 || x > 30)) {
        U.toast('Saisir entre 2 et 9 entiers entre 1 et 30, séparés par des virgules.'); return;
      }
      this.stop(); this.cur = -1; this.load(arr);
    }
    load(arr) {
      U.$$('[data-ex]', this.root).forEach(b => b.classList.toggle('on', +b.dataset.ex === this.cur));
      this.initial = arr.slice(); this.maxV = Math.max(...arr);
      this.steps = planSteps(arr);
      U.$('[data-n]', this.root).textContent = this.steps.length;
      U.$('[data-hist]', this.root).innerHTML = this.steps.map((s, k) => '<li data-k="' + k + '">' + s.title + '</li>').join('');
      this.renderStates();
      this.k = 0; this.render();
    }
    renderStates() {
      // états "à la manière du sujet" : on affiche chaque pile avant un retournement, les crêpes retournées en gras
      const snaps = [];
      this.steps.forEach(s => { if (s.kind === 'spat') snaps.push({ arr: s.arr, bold: s.bold }); });
      const last = this.steps[this.steps.length - 1].arr;
      const mini = (arr, bold) => '<span class="mini-stack">' + arr.map((v, k) => '<span class="' + (k < bold ? 'b' : '') + '">' + v + '</span>').join('') + '</span>';
      const parts = snaps.map(s => mini(s.arr, s.bold));
      parts.push(mini(last, 0) + ' <b style="align-self:center;margin-left:4px">fin</b>');
      U.$('[data-states]', this.root).innerHTML = parts.join('<span class="mini-arrow">⟹</span>');
    }
    crepeHtml(v, k, s) {
      const w = 22 + 74 * (v / this.maxV);
      let cls = 'pk-crepe';
      const n = s.arr.length; const sortedFrom = n - s.sorted;
      if (k >= sortedFrom) cls += ' sorted';
      else if (s.max && k === s.max - 1 && ['found', 'skip', 'spat', 'flip'].includes(s.kind)) cls += ' max';
      if (s.kind === 'scan' && k < s.i) cls += ' scan';
      return '<div class="' + cls + '" style="width:' + w + '%"><span class="pos">' + (k + 1) + '</span>' + v + '</div>';
    }
    render() {
      const s = this.steps[this.k];
      const g = U.$('[data-group]', this.root);
      g.innerHTML = s.arr.map((v, k) => this.crepeHtml(v, k, s)).join('');
      U.$('[data-k]', this.root).textContent = this.k + 1;
      U.$('.stp-count .bar i', this.root).style.width = ((this.k + 1) / this.steps.length * 100) + '%';
      U.$('[data-expl]', this.root).innerHTML = '<h4>' + s.title + '</h4><p>' + s.text + '</p>' + (s.why ? '<div class="why"><b>Pourquoi ?</b> ' + s.why + '</div>' : '');
      const vars = s.vars || {};
      U.$('[data-vars]', this.root).innerHTML = ['n', 'i', 'j'].map(v => '<div class="st st-var' + (v in vars ? '' : '') + '"><div class="st-body" style="min-width:64px;min-height:40px">' + (v in vars ? vars[v] : '—') + '</div><div class="st-label">' + v + '</div></div>').join('');
      const lines = this.code.split('\n');
      const ln = s.line ? lines.findIndex(l => l.includes(s.line)) + 1 : 0;
      U.highlightLines(this.pre, ln ? [ln] : []);
      U.$$('[data-hist] li', this.root).forEach((li, k) => { li.classList.toggle('cur', k === this.k); li.classList.toggle('future', k > this.k); });
      const cur = U.$('[data-hist] li.cur', this.root);
      if (cur) { const h = cur.closest('.stp-hist'); h.scrollTo({ top: Math.max(0, cur.offsetTop - h.clientHeight / 2) }); }
      U.$('[data-a="prev"]', this.root).disabled = this.k === 0;
      U.$('[data-a="next"]', this.root).disabled = this.k === this.steps.length - 1;
      this.layoutDecor();
    }
    layoutDecor() {
      const s = this.steps && this.steps[this.k]; if (!s) return;
      const tower = U.$('.pk-tower', this.root); const cs = U.$$('.pk-crepe', this.root);
      if (!cs.length) return;
      const tr = tower.getBoundingClientRect();
      const rel = el => { const r = el.getBoundingClientRect(); return { top: r.top - tr.top, bottom: r.bottom - tr.top }; };
      const n = cs.length; const sortedFrom = n - s.sorted;
      const zu = U.$('.pk-zone.uns', this.root); const zs = U.$('.pk-zone.sor', this.root);
      if (sortedFrom > 0) { const a = rel(cs[0]), b = rel(cs[sortedFrom - 1]); zu.style.top = (a.top - 26) + 'px'; zu.style.height = (b.bottom - a.top + 32) + 'px'; zu.style.opacity = 1; }
      else zu.style.opacity = 0;
      if (s.sorted > 0) { const a = rel(cs[sortedFrom]), b = rel(cs[n - 1]); zs.style.top = (a.top - 24) + 'px'; zs.style.height = (b.bottom - a.top + 30) + 'px'; zs.style.opacity = 1; }
      else { zs.style.opacity = 0; zs.style.height = '0px'; }
      const sp = U.$('.pk-spatula', this.root);
      if (s.kind === 'spat' && s.at) { const r = rel(cs[s.at - 1]); sp.style.top = (r.bottom - 2) + 'px'; sp.classList.add('show'); }
      else if (s.kind === 'flip') { sp.classList.add('show'); }
      else sp.classList.remove('show');
    }
    async animateFlip(k) {
      // rotation de 180° du bloc des k crêpes du dessus autour de son centre
      const cs = U.$$('.pk-crepe', this.root).slice(0, k);
      if (k <= 1 || !cs.length) { await U.sleep(250 / this.speed); return; }
      const top = cs[0].getBoundingClientRect().top; const bot = cs[k - 1].getBoundingClientRect().bottom;
      const yc = (top + bot) / 2;
      const d = 900 / this.speed;
      const anims = cs.map(c => {
        const r = c.getBoundingClientRect();
        c.style.transformOrigin = '50% ' + (yc - r.top) + 'px'; c.style.zIndex = 4;
        return c.animate([
          { transform: 'translateY(0) rotate(0deg)' },
          { transform: 'translateY(-46px) rotate(90deg)', offset: 0.5 },
          { transform: 'translateY(0) rotate(180deg)' }], { duration: d, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
      });
      const sp = U.$('.pk-spatula svg', this.root);
      sp.animate([{ transform: 'translateY(-8px) rotate(0)' }, { transform: 'translateY(-50px) rotate(-12deg)' }, { transform: 'translateY(-8px) rotate(0)' }], { duration: d, easing: 'ease-in-out' });
      await Promise.all(anims.map(a => a.finished.catch(() => {})));
    }
    async go(k, animate) {
      if (this.busy) return;
      k = Math.max(0, Math.min(this.steps.length - 1, k));
      const target = this.steps[k];
      if (animate && target.kind === 'flip' && k === this.k + 1) {
        this.busy = true;
        try { await this.animateFlip(target.k); } finally { this.busy = false; }
      }
      this.k = k; this.render();
      if (animate) U.$$('.pk-crepe', this.root).forEach((c, idx) => { if (target.kind === 'placed' && idx === target.arr.length - target.sorted) c.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 500 }); });
    }
    next() { return this.go(this.k + 1, true); }
    toggle() { if (this.timer) this.stop(); else this.play(); }
    play() {
      if (this.k >= this.steps.length - 1) this.go(0, false);
      const b = U.$('[data-a="play"]', this.root); b.innerHTML = U.icon('pause') + '<span>Pause</span>';
      const tick = async () => {
        if (!this.timer) return;
        if (this.k >= this.steps.length - 1) { this.stop(); return; }
        await this.next();
        if (this.timer) this.timer = setTimeout(tick, 1300 / this.speed);
      };
      this.timer = setTimeout(tick, 300);
    }
    stop() {
      clearTimeout(this.timer); this.timer = null;
      const b = U.$('[data-a="play"]', this.root); if (b) b.innerHTML = U.icon('ff') + '<span>Animation complète</span>';
    }
    destroy() { this.stop(); global.removeEventListener('resize', this._onResize); }
  }
  NSI.Pancakes = Pancakes; NSI.planPancakeSteps = planSteps;
})(window);
