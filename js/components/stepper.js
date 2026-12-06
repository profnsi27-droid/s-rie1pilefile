/* =====================================================================
   Stepper : lecteur d'animation pas à pas
   (Recommencer, Précédent, Étape suivante, Lecture automatique, vitesse,
   code synchronisé avec la ligne exécutée, explication, historique).
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U;

  class Stepper {
    /**
     * cfg = {
     *   build(params) -> steps   (étapes produites par un Tracer)
     *   params : valeurs initiales des options, controls : [{key,label,choices:[[v,label],…]}]
     *   code : code Python affiché à droite (lignes surlignées selon step.line)
     *   codeTitle, delay (ms entre deux étapes en lecture auto)
     * }
     */
    constructor(host, cfg) {
      this.host = host; this.cfg = cfg; this.k = 0; this.timer = null;
      this.params = Object.assign({}, cfg.params || {});
      this.speed = 1;
      (NSI.active = NSI.active || []).push(this);
      this.mount();
      this.rebuild();
    }
    mount() {
      const c = this.cfg;
      const controls = (c.controls || []).map(ct =>
        '<span><b style="font-size:12.5px;color:#4a5568">' + ct.label + '</b> <span class="seg" data-key="' + ct.key + '">' +
        ct.choices.map(ch => '<button type="button" data-v="' + U.esc(String(ch[0])) + '">' + ch[1] + '</button>').join('') + '</span></span>').join('');
      this.root = U.h(
        '<div class="stepper">' +
        '<div class="stp-bar">' +
        '<button class="btn dark" data-a="reset" title="Revenir à l\'état initial">' + U.icon('reset') + 'Recommencer</button>' +
        '<button class="btn dark" data-a="prev" title="Étape précédente">' + U.icon('prev') + 'Précédent</button>' +
        '<button class="btn orange" data-a="next" title="Étape suivante">Étape suivante' + U.icon('next') + '</button>' +
        '<button class="btn dark" data-a="play" title="Lecture automatique">' + U.icon('play') + '<span>Lecture auto</span></button>' +
        '<span class="stp-speed">Vitesse <input type="range" min="0.5" max="3" step="0.25" value="1" aria-label="Vitesse"></span>' +
        '<span class="stp-count">Étape <b data-k>1</b> / <b data-n>1</b><span class="bar"><i></i></span></span>' +
        '</div>' +
        (controls ? '<div class="stp-opts">' + controls + '</div>' : '') +
        '<div class="stp-grid' + (c.code ? '' : ' nocode') + '"><div class="stp-stage"><div data-scene></div></div>' +
        (c.code ? '<div class="stp-side"><div style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#8a94a6;font-weight:700">' + (c.codeTitle || 'Code exécuté') + '</div><div data-code>' + U.codeBlock(c.code) + '</div></div>' : '') +
        '</div>' +
        '<div class="stp-expl" aria-live="polite"></div>' +
        '<div class="stp-hist"><div class="stp-hist-title">Historique des étapes (cliquer pour revenir)</div><ol></ol></div>' +
        '</div>');
      this.host.innerHTML = ''; this.host.appendChild(this.root);
      this.scene = new NSI.Scene(U.$('[data-scene]', this.root));
      this.pre = U.$('[data-code] pre', this.root);
      this.root.addEventListener('click', e => {
        const b = e.target.closest('[data-a]');
        if (b) { const a = b.dataset.a; if (a === 'next') { this.stop(); this.next(); } else if (a === 'prev') { this.stop(); this.prev(); } else if (a === 'reset') { this.stop(); this.go(0); } else if (a === 'play') this.toggle(); return; }
        const opt = e.target.closest('.seg button');
        if (opt) { const key = opt.parentElement.dataset.key; let v = opt.dataset.v; if (/^-?\d+$/.test(v)) v = +v; this.params[key] = v; this.stop(); this.rebuild(); return; }
        const li = e.target.closest('.stp-hist li');
        if (li) { this.stop(); this.go(+li.dataset.k); }
      });
      U.$('.stp-speed input', this.root).addEventListener('input', e => { this.speed = +e.target.value; this.scene.duration = 650 / Math.sqrt(this.speed); });
    }
    rebuild() {
      U.$$('.seg', this.root).forEach(seg => U.$$('button', seg).forEach(b => b.classList.toggle('on', String(this.params[seg.dataset.key]) === b.dataset.v)));
      this.steps = this.cfg.build(this.params);
      U.$('[data-n]', this.root).textContent = this.steps.length;
      U.$('.stp-hist ol', this.root).innerHTML = this.steps.map((s, k) => '<li data-k="' + k + '">' + (s.log || s.title) + '</li>').join('');
      this.k = 0; this.show(false);
    }
    show(animate) {
      const s = this.steps[this.k];
      this.scene.render(s.state, animate);
      U.$('[data-k]', this.root).textContent = this.k + 1;
      U.$('.stp-count .bar i', this.root).style.width = ((this.k + 1) / this.steps.length * 100) + '%';
      const tag = s.tag ? '<span class="pill orange">' + s.tag + '</span>' : '';
      U.$('.stp-expl', this.root).innerHTML = '<h4>' + tag + s.title + '</h4>' + (s.text ? '<p>' + s.text + '</p>' : '') + (s.why ? '<div class="why"><b>Pourquoi ?</b> ' + s.why + '</div>' : '');
      if (this.pre) U.highlightLines(this.pre, s.line === undefined ? [] : [].concat(s.line));
      U.$$('.stp-hist li', this.root).forEach((li, k) => { li.classList.toggle('cur', k === this.k); li.classList.toggle('future', k > this.k); });
      const cur = U.$('.stp-hist li.cur', this.root);
      if (cur) { const h = cur.parentElement.parentElement; const top = cur.offsetTop - h.clientHeight / 2; h.scrollTo({ top: Math.max(0, top) }); }
      U.$('[data-a="prev"]', this.root).disabled = this.k === 0;
      U.$('[data-a="next"]', this.root).disabled = this.k === this.steps.length - 1;
    }
    go(k) { this.k = Math.max(0, Math.min(this.steps.length - 1, k)); this.show(true); }
    next() { if (this.k < this.steps.length - 1) this.go(this.k + 1); }
    prev() { if (this.k > 0) this.go(this.k - 1); }
    toggle() { if (this.timer) this.stop(); else this.play(); }
    play() {
      if (this.k >= this.steps.length - 1) this.go(0);
      const b = U.$('[data-a="play"]', this.root); b.innerHTML = U.icon('pause') + '<span>Pause</span>'; b.classList.add('on');
      const tick = () => {
        if (this.k >= this.steps.length - 1) { this.stop(); return; }
        this.next();
        this.timer = setTimeout(tick, (this.cfg.delay || 1700) / this.speed);
      };
      this.timer = setTimeout(tick, 500);
    }
    stop() {
      clearTimeout(this.timer); this.timer = null;
      const b = U.$('[data-a="play"]', this.root); if (b) { b.innerHTML = U.icon('play') + '<span>Lecture auto</span>'; b.classList.remove('on'); }
    }
    destroy() { this.stop(); }
  }
  NSI.Stepper = Stepper;
})(window);
