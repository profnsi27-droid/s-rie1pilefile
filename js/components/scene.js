/* =====================================================================
   Scene : rendu des structures (piles, files, listes, variables…) avec
   animations FLIP : un élément qui garde le même identifiant d'un état à
   l'autre "glisse" visuellement de son ancienne position à la nouvelle
   (ex. : un élément dépilé de p1 puis empilé dans p2 traverse l'écran).
   ===================================================================== */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U;

  const COLORS = { rouge: 'c-rouge', vert: 'c-vert', jaune: 'c-jaune' };
  function itemHtml(it, opts, extra) {
    opts = opts || {};
    const v = it.v;
    let cls = 'it';
    if (typeof v === 'string' && COLORS[v]) cls += ' ' + COLORS[v];
    if (opts.disk && typeof v === 'number') cls += ' disk';
    if (it.cls) cls += ' ' + it.cls;
    if (extra) cls += ' ' + extra;
    let style = '';
    if (opts.disk && typeof v === 'number') style = 'width:' + Math.round(34 + v * (opts.diskScale || 11)) + 'px';
    const txt = it.txt !== undefined ? it.txt : (typeof v === 'string' && COLORS[v] ? '"' + v + '"' : String(v));
    const pos = it.pos !== undefined ? '<span class="pos">' + it.pos + '</span>' : '';
    return '<div class="' + cls + '" data-key="' + U.esc(it.id) + '" style="' + style + '">' + U.esc(txt) + pos + '</div>';
  }

  function structHtml(s) {
    const o = s.opts || {};
    const hl = s.hl ? ' hl' : '';
    const label = s.label !== undefined ? '<div class="st-label">' + s.label + '</div>' : '';
    const sub = s.sub ? '<div class="st-sub">' + s.sub + '</div>' : '';
    switch (s.type) {
      case 'break': return '<div class="scene-row-break"></div>';
      case 'group':
        return '<div class="group">' + s.children.map(structHtml).join('') + '</div>';
      case 'stack': {
        const n = s.items.length;
        const items = s.items.map((it, k) => itemHtml(it, o, k === n - 1 ? 'top' : '')).join('');
        const minH = o.cap ? 'min-height:' + (o.cap * 38 + 14) + 'px;' : '';
        const minW = o.minW ? 'min-width:' + o.minW + 'px;' : '';
        return '<div class="st st-stack' + hl + (o.notop ? ' notop' : '') + (o.topLeft ? ' top-left' : '') + '" data-sid="' + s.id + '"><div class="st-body" style="' + minH + minW + '">' + items + '</div>' + label + sub + '</div>';
      }
      case 'queue': {
        const items = s.items.map(it => itemHtml(it, o)).join('');
        const inL = o.inLabel || 'enfilement<b>→</b>'; const outL = o.outLabel || 'défilement<b>→</b>';
        const minW = o.minW ? 'min-width:' + o.minW + 'px' : '';
        return '<div class="st st-queue' + hl + '" data-sid="' + s.id + '"><div class="q-row"><div class="q-end">' + inL + '<small style="display:block;color:#8a94a6">queue</small></div><div class="st-body" style="' + minW + '">' + items + '</div><div class="q-end">' + outL + '<small style="display:block;color:#8a94a6">tête</small></div></div>' + label + sub + '</div>';
      }
      case 'list': {
        const items = s.items.length ? s.items.map((it, k) => '<div class="cell">' + itemHtml(it, o) + '<div class="idx">' + k + '</div></div>').join('') : '<div class="empty">[ ]</div>';
        return '<div class="st st-list' + hl + '" data-sid="' + s.id + '"><div class="st-body">' + items + '</div>' + label + sub + '</div>';
      }
      case 'out': {
        const items = s.items.map(it => itemHtml(it, o)).join('');
        return '<div class="st st-out' + hl + '" data-sid="' + s.id + '"><div class="st-body">' + (items || '<span class="empty-note" style="font-size:12px">(vide)</span>') + '</div>' + label + sub + '</div>';
      }
      case 'tokens': {
        const items = s.items.map((it, k) => itemHtml(it, o, (k === s.cur ? 'cur' : '') + (k < s.cur ? ' used' : ''))).join('');
        return '<div class="st st-tokens' + hl + '" data-sid="' + s.id + '"><div class="st-body">' + items + '</div>' + label + sub + '</div>';
      }
      case 'var': {
        let inner;
        if (s.item) inner = itemHtml(s.item, o);
        else inner = s.value === undefined ? '<span style="color:#8a94a6">—</span>' : U.esc(s.value);
        return '<div class="st st-var' + hl + '" data-sid="' + s.id + '"><div class="st-body">' + inner + '</div>' + label + sub + '</div>';
      }
      case 'calc': {
        const parts = (s.parts || []).map(p => (typeof p === 'string' ? '<span class="op">' + U.esc(p) + '</span>' : itemHtml(p, o))).join('');
        return '<div class="st st-calc' + hl + '" data-sid="' + s.id + '"><div class="st-body">' + (parts || '<span style="color:#b98b5a;font-weight:600;font-family:var(--police)">aucun calcul</span>') + '</div>' + label + sub + '</div>';
      }
      case 'html':
        return '<div class="st" data-sid="' + s.id + '">' + s.html + '</div>';
    }
    return '';
  }

  class Scene {
    constructor(el, opts) {
      this.el = el; this.opts = opts || {};
      el.classList.add('scene');
      this.duration = this.opts.duration || 650;
    }
    render(state, animate) {
      const el = this.el;
      const reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      animate = animate !== false && !reduce;
      const base = el.getBoundingClientRect();
      const old = new Map();
      if (animate) U.$$('[data-key]', el).forEach(n => old.set(n.dataset.key, { r: n.getBoundingClientRect(), html: n.outerHTML }));
      el.innerHTML = (state.structs || []).map(structHtml).join('');
      if (!animate) return;
      const seen = new Set();
      const d = this.duration;
      U.$$('[data-key]', el).forEach(n => {
        const k = n.dataset.key; seen.add(k);
        const o = old.get(k); const r = n.getBoundingClientRect();
        if (o) {
          const dx = o.r.left - r.left, dy = o.r.top - r.top;
          const sx = o.r.width / (r.width || 1);
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || Math.abs(sx - 1) > 0.02) {
            n.style.zIndex = 5;
            const a = n.animate([
              { transform: 'translate(' + dx + 'px,' + dy + 'px) scaleX(' + sx + ')' },
              { transform: 'translate(' + (dx * 0.5) + 'px,' + (dy * 0.5 - 26) + 'px) scaleX(' + ((sx + 1) / 2) + ')', offset: 0.5 },
              { transform: 'none' }], { duration: d, easing: 'cubic-bezier(.3,.7,.25,1)' });
            a.onfinish = () => { n.style.zIndex = ''; };
          }
        } else {
          n.animate([{ opacity: 0, transform: 'translateY(-16px) scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: d * 0.8, easing: 'cubic-bezier(.2,.8,.2,1)' });
        }
      });
      // éléments disparus : fantôme qui s'efface depuis l'ancienne position
      const nb = el.getBoundingClientRect();
      old.forEach((o, k) => {
        if (seen.has(k)) return;
        const g = U.h(o.html); g.classList.add('ghost-fade');
        g.style.position = 'absolute'; g.style.margin = '0';
        g.style.left = (o.r.left - nb.left) + 'px'; g.style.top = (o.r.top - nb.top) + 'px';
        g.style.width = o.r.width + 'px'; g.classList.remove('top');
        el.appendChild(g);
        const a = g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-30px) scale(.8)' }], { duration: d * 0.9, easing: 'ease-in' });
        a.onfinish = () => g.remove();
      });
      void base;
    }
  }

  /* =====================================================================
     Tracer : construit une suite d'étapes (états successifs) en appliquant
     réellement les opérations de pile / file. Chaque élément garde un
     identifiant stable → animations cohérentes.
     ===================================================================== */
  let TID = 0;
  class Tracer {
    constructor(layout) {
      // layout : liste ordonnée de structures (ou 'break'), avec items = valeurs
      this.prefix = 't' + (++TID) + '_';
      this.n = 0;
      this.S = {}; this.order = [];
      layout.forEach(s => this.add(s));
      this.steps = [];
    }
    mk(v, extra) { return Object.assign({ id: this.prefix + (++this.n), v }, extra || {}); }
    add(s) {
      if (s === 'break' || s.type === 'break') { this.order.push({ type: 'break' }); return; }
      const st = Object.assign({}, s);
      st.items = (s.items || []).map(v => (v && typeof v === 'object' && 'v' in v ? this.mk(v.v, v) : this.mk(v)));
      if (st.type === 'var' && s.value !== undefined) st.value = s.value;
      this.S[s.id] = st; this.order.push(st);
      return st;
    }
    get(id) { return this.S[id]; }
    items(id) { return this.S[id].items; }
    push(id, item) { if (!item || typeof item !== 'object' || !('id' in item)) item = this.mk(item); this.S[id].items.push(item); return item; }
    pop(id) { const it = this.S[id].items.pop(); if (!it) throw new Error('pop sur structure vide : ' + id); return it; }
    shift(id) { const it = this.S[id].items.shift(); if (!it) throw new Error('shift sur structure vide : ' + id); return it; }
    move(from, to) { const it = this.pop(from); it.cls = ''; this.push(to, it); return it; }
    setVar(id, valOrItem) {
      const s = this.S[id];
      if (valOrItem && typeof valOrItem === 'object' && 'id' in valOrItem) { s.item = valOrItem; s.value = undefined; }
      else { s.item = null; s.value = valOrItem === undefined ? undefined : String(valOrItem); }
    }
    takeVar(id) { const s = this.S[id]; const it = s.item; if (it) { s.item = null; s.value = it.txt !== undefined ? it.txt : (typeof it.v === 'string' && ['rouge', 'vert', 'jaune'].includes(it.v) ? '"' + it.v + '"' : String(it.v)); } return it; }
    hl(ids) { Object.values(this.S).forEach(s => { s.hl = ids.includes(s.id); }); }
    mark(id, idx, cls) { const it = this.S[id].items[idx]; if (it) it.cls = cls; }
    clearMarks() { Object.values(this.S).forEach(s => { (s.items || []).forEach(it => { it.cls = ''; }); if (s.item) s.item.cls = ''; }); }
    snapshot() { return { structs: U.clone(this.order) }; }
    /** Enregistre une étape. o = {title, text, line, why, log, tag} */
    snap(o) {
      this.steps.push(Object.assign({ state: this.snapshot() }, o));
      return this;
    }
  }

  NSI.Scene = Scene; NSI.Tracer = Tracer; NSI.itemHtml = itemHtml;
})(window);
