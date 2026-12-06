/* Outils communs : DOM, coloration Python, stockage, modale, icônes */
(function (global) {
  'use strict';
  const NSI = (global.NSI = global.NSI || {});
  const U = (NSI.U = {});

  U.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  U.$ = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  U.sleep = ms => new Promise(r => setTimeout(r, ms));
  U.clone = o => JSON.parse(JSON.stringify(o));

  /* ---------- Stockage local (tolérant : iframe sandbox, mode privé…) ---------- */
  const mem = {};
  U.store = {
    get(k, d) { try { const v = localStorage.getItem('nsi-pf-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem('nsi-pf-' + k, JSON.stringify(v)); } catch (e) { /* mémoire seule */ } },
  };

  /* ---------- Coloration syntaxique Python ---------- */
  const KW = new Set(['def', 'return', 'if', 'elif', 'else', 'while', 'for', 'in', 'not', 'and', 'or', 'True', 'False', 'None', 'break', 'continue', 'pass', 'is', 'assert', 'global']);
  const PRIM = new Set(['empiler', 'depiler', 'pile_vide', 'est_vide', 'creer_pile_vide', 'creer_file_vide', 'enfiler', 'defiler', 'retirer', 'ajouter']);
  const BI = new Set(['print', 'len', 'range', 'int', 'str', 'max', 'min', 'abs', 'list', 'append', 'pop']);
  U.hlLine = function (line) {
    let out = ''; let i = 0; const n = line.length;
    while (i < n) {
      const c = line[i];
      if (c === '#') { out += '<span class="tk-com">' + U.esc(line.slice(i)) + '</span>'; break; }
      if (c === '"' || c === "'") {
        const triple = line.substr(i, 3) === c + c + c;
        let j = i + (triple ? 3 : 1);
        while (j < n) {
          if (line[j] === '\\') { j += 2; continue; }
          if (triple ? line.substr(j, 3) === c + c + c : line[j] === c) { j += triple ? 3 : 1; break; }
          j++;
        }
        out += '<span class="tk-str">' + U.esc(line.slice(i, j)) + '</span>'; i = j; continue;
      }
      if (line.substr(i, 3) === '???') { out += '<span class="tk-q">???</span>'; i += 3; continue; }
      if (/[0-9]/.test(c) && !/[A-Za-z_]/.test(line[i - 1] || '')) {
        const m = /^\d+(\.\d+)?/.exec(line.slice(i)); out += '<span class="tk-num">' + m[0] + '</span>'; i += m[0].length; continue;
      }
      if (/[A-Za-z_À-ÿ]/.test(c)) {
        const m = /^[A-Za-z_À-ÿ][A-Za-z0-9_À-ÿ]*/.exec(line.slice(i)); const w = m[0];
        const after = line.slice(i + w.length);
        let cls = null;
        if (KW.has(w)) cls = 'tk-kw';
        else if (PRIM.has(w)) cls = 'tk-prim';
        else if (BI.has(w) && /^\s*\(/.test(after)) cls = 'tk-bi';
        else if (/^\s*\(/.test(after) || /def\s+$/.test(line.slice(0, i))) cls = 'tk-fn';
        out += cls ? '<span class="' + cls + '">' + w + '</span>' : w; i += w.length; continue;
      }
      out += U.esc(c); i++;
    }
    return out;
  };
  /** Bloc de code numéroté. opts : {nonum, hl:[lignes]} */
  U.codeBlock = function (code, opts) {
    opts = opts || {};
    const lines = code.replace(/\s+$/, '').split('\n');
    // gestion des docstrings multi-lignes : coloration simple en "chaîne"
    let inDoc = false;
    const body = lines.map((l, k) => {
      let html;
      const tq = (l.match(/"""/g) || []).length;
      if (inDoc) { html = '<span class="tk-str">' + U.esc(l) + '</span>'; if (tq % 2 === 1) inDoc = false; }
      else if (tq % 2 === 1) { const idx = l.indexOf('"""'); html = U.hlLine(l.slice(0, idx)) + '<span class="tk-str">' + U.esc(l.slice(idx)) + '</span>'; inDoc = true; }
      else html = U.hlLine(l);
      const cls = (opts.hl || []).includes(k + 1) ? ' hl' : '';
      return '<span class="ln' + cls + '" data-ln="' + (k + 1) + '">' + (html || ' ') + '</span>';
    }).join('');
    return '<pre class="code' + (opts.nonum ? ' nonum' : '') + '">' + body + '</pre>';
  };
  U.highlightLines = function (pre, lines, cls) {
    cls = cls || 'hl';
    U.$$('.ln', pre).forEach(l => l.classList.toggle(cls, lines.includes(+l.dataset.ln)));
    const first = U.$('.ln.' + cls, pre);
    if (first && pre.scrollHeight > pre.clientHeight + 4) {
      const top = first.offsetTop - pre.clientHeight / 2;
      pre.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  /* ---------- Icônes SVG inline ---------- */
  const I = {
    prev: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>',
    play: '<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>', pause: '<path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>', eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c7 0 11 7 11 7a18 18 0 0 1-3.2 4.1M6.6 6.6C3.4 8.6 1 12 1 12s4 7 11 7c1.8 0 3.4-.4 4.8-1.1"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>', doc: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>',
    code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>', check: '<path d="M4 12l5 5L20 6"/>', stack: '<rect x="5" y="4" width="14" height="4" rx="1"/><rect x="5" y="10" width="14" height="4" rx="1"/><rect x="5" y="16" width="14" height="4" rx="1"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>', alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', ff: '<path d="M4 5l8 7-8 7zM12 5l8 7-8 7z" fill="currentColor" stroke="none"/>',
    step: '<path d="M6 5l10 7-10 7z" fill="currentColor" stroke="none"/><path d="M19 5v14"/>', test: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  };
  U.icon = (name) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[name] || '') + '</svg>';

  /* ---------- Modale & toast ---------- */
  U.modal = function (title, bodyHtml) {
    const bg = U.h('<div class="modal-bg" role="dialog" aria-modal="true"><div class="modal"><div class="modal-h"><h3>' + title + '</h3><button class="btn sm" data-close>Fermer ✕</button></div><div class="modal-b">' + bodyHtml + '</div></div></div>');
    const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    bg.addEventListener('click', e => { if (e.target === bg || e.target.hasAttribute('data-close')) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(bg);
    return bg;
  };
  U.toast = function (msg, ms) {
    const t = U.h('<div class="toast">' + msg + '</div>'); document.body.appendChild(t);
    setTimeout(() => t.remove(), ms || 2200);
  };
  U.pdfImg = n => (NSI.ASSETS && NSI.ASSETS['page' + String(n).padStart(2, '0')]) || ('assets/pdf/page' + String(n).padStart(2, '0') + '.jpg');
  U.showPdfPages = function (pages, title) {
    const imgs = pages.map(p => '<div style="margin-bottom:14px"><img alt="Page ' + p + ' du PDF" src="' + U.pdfImg(p) + '"><div class="src-note">Page ' + p + ' du fichier PDF « Série PILE FILE NSI »</div></div>').join('');
    U.modal(title || 'Énoncé original (PDF)', imgs);
  };
})(window);
