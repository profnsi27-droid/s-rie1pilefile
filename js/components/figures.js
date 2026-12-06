/* Figures statiques : petites piles dessinées (reproduction des schémas du PDF),
   frise des états successifs d'une pile (NPI), tableau d'illustration. */
(function (global) {
  'use strict';
  const NSI = global.NSI; const U = NSI.U;
  const F = (NSI.F = {});

  /** Ligne du code (1-based) contenant un fragment donné. */
  F.line = function (codeKey, frag, nth) {
    const lines = (NSI.CODES[codeKey] || '').split('\n'); let c = 0;
    for (let k = 0; k < lines.length; k++) if (lines[k].includes(frag)) { if (++c === (nth || 1)) return k + 1; }
    console.warn('Fragment introuvable', codeKey, frag); return 0;
  };

  /** Petite pile statique. items de la base vers le sommet ; '■' = élément quelconque (noir). */
  F.stack = function (items, label, opts) {
    opts = opts || {};
    const h = opts.h || 4;
    const cells = items.map(v => v === '■'
      ? '<span style="display:block;height:20px;background:#111;border-top:1px solid #777;margin:0"></span>'
      : '<span style="display:block;height:20px;line-height:18px;background:' + (opts.dark ? '#111;color:#fff' : '#fff;color:#111') + ';border:1px solid #333;font-family:var(--mono);font-size:12px;text-align:center;font-weight:700">' + U.esc(v) + '</span>').join('');
    return '<span style="display:inline-flex;flex-direction:column;align-items:center;margin:0 8px;vertical-align:bottom">' +
      '<span style="display:flex;flex-direction:column-reverse;width:' + (opts.w || 40) + 'px;min-height:' + (h * 21 + 4) + 'px;border:2px solid #222;border-top:0;padding:1px">' + cells + '</span>' +
      '<span style="font-family:var(--mono);font-size:12px">' + U.esc(label) + '</span></span>';
  };

  /** Pile verticale "comme dans l'énoncé" : valeurs du sommet vers la base. */
  F.boxStack = function (topToBottom, label, bold) {
    bold = bold || 0;
    const cells = topToBottom.map((v, k) => '<span style="display:block;border:1px solid #333;padding:1px 10px;min-width:40px;text-align:center;font-family:var(--mono);background:#fff;' + (k < bold ? 'font-weight:900' : '') + '">' + U.esc(v) + '</span>').join('');
    return '<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 6px"><span style="display:flex;flex-direction:column;border-left:2px solid #333;border-right:2px solid #333;padding:14px 2px 0">' + cells + '</span>' + (label ? '<span style="font-family:var(--mono);font-size:13px;font-weight:700">' + label + '</span>' : '') + '</span>';
  };

  /** Frise des états successifs d'une pile, au format du sujet (exercice 3). */
  F.frise = function (states, labels, name) {
    const arrow = '<svg viewBox="0 0 50 22"><path d="M2 18 C 15 0, 35 0, 46 16" fill="none" stroke="#1d3a6b" stroke-width="3"/><path d="M40 10 L47 17 L38 19" fill="none" stroke="#1d3a6b" stroke-width="3"/></svg>';
    const cap = Math.max(3, ...states.map(s => s.length));
    let out = '<div class="frise">';
    states.forEach((st, k) => {
      if (k > 0) out += '<div class="f-arrow"><b>' + U.esc(labels[k - 1]) + '</b>' + arrow + '</div>';
      const cells = st.map(v => '<span>' + U.esc(v) + '</span>').join('');
      out += '<div class="f-col"><div class="f-stack" style="min-height:' + (cap * 28 + 6) + 'px">' + cells + '</div><div class="f-name">' + (name || 'p') + '</div></div>';
    });
    return out + '</div>';
  };

  /** Tableau d'illustration de l'exercice 1 (enfiler / défiler avec deux piles). */
  F.ex1Table = function () {
    const S = F.stack;
    const row = (lab, av, ap) => '<tr><td class="l"><code>' + lab[0] + '</code>' + (lab[1] ? '<br><small>' + lab[1] + '</small>' : '') + '</td><td>' + av + '</td><td>' + ap + '</td></tr>';
    return '<table class="grid" style="max-width:640px;margin:10px auto"><tr><th></th><th>État de la file avant</th><th>État de la file après</th></tr>' +
      row(['enfiler(file,elt)'], S(['■'], 'p1') + S(['■', '■'], 'p2'), S(['■', 'elt'], 'p1') + S(['■', '■'], 'p2')) +
      row(['defiler(file)', 'cas où p2 n\'est pas vide'], S(['■', '■', '■'], 'p1') + S(['■', 'x'], 'p2', { dark: true }), S(['■', '■', '■'], 'p1') + S(['■'], 'p2')) +
      row(['defiler(file)', 'cas où p2 est vide'], S(['x', '■', '■'], 'p1', { dark: true }) + S([], 'p2'), S([], 'p1') + S(['■', '■'], 'p2')) +
      '</table><div class="src-note" style="text-align:center">Illustration du fonctionnement des fonctions <code>enfiler</code> et <code>défiler</code> (reproduction du schéma du sujet).</div>';
  };

  /** Encadré de signalement (information absente / ambiguë / différence avec la consigne). */
  F.alerte = (titre, html) => '<div class="callout alerte"><b>⚠ ' + titre + '</b>' + html + '</div>';
})(window);
