/* שכבת התצוגה המתמטית: ממירה את כתיב הנוסחאות הקיים (יוניקוד/HTML פשוט) ל־LaTeX ומציגה ב־KaTeX (מקומי, עובד גם בלי רשת).
   כתיב חדש מועדף: Lab.M.tex('\\frac{a}{b}') . הנוסחאות תמיד LTR בתוך טקסט עברי RTL. כשההמרה נכשלת חוזרים לתצוגה הישנה (ונרשם ב־Lab.M.fails). */
(function () {
  'use strict';
  const K = window.katex;
  const fails = [];
  const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₙ': 'n', 'ₘ': 'm', 'ₜ': 't', 'ₖ': 'k', 'ₗ': 'l', 'ₚ': 'p', 'ₛ': 's', 'ᵢ': 'i', 'ⱼ': 'j', 'ᵣ': 'r', 'ᵤ': 'u', 'ᵥ': 'v', '₊': '+', '₋': '-' };
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', 'ⁿ': 'n', 'ⁱ': 'i', '⁻': '-', '⁺': '+' };
  const SYM = { 'Δ': '\\Delta ', 'δ': '\\delta ', 'θ': '\\theta ', 'φ': '\\varphi ', 'ϕ': '\\varphi ', 'α': '\\alpha ', 'β': '\\beta ', 'γ': '\\gamma ', 'ω': '\\omega ', 'Ω': '\\Omega ', 'τ': '\\tau ', 'μ': '\\mu ', 'π': '\\pi ', 'λ': '\\lambda ', 'ρ': '\\rho ', 'σ': '\\sigma ', 'ε': '\\varepsilon ', 'η': '\\eta ', 'κ': '\\kappa ', 'ν': '\\nu ', 'ψ': '\\psi ', 'Σ': '\\sum ', 'Φ': '\\Phi ', '×': '\\times ', '·': '\\cdot ', '≈': '\\approx ', '≠': '\\neq ', '≤': '\\le ', '≥': '\\ge ', '→': '\\to ', '⇒': '\\Rightarrow ', '⇔': '\\Leftrightarrow ', '⟹': '\\Rightarrow ', '∞': '\\infty ', '∫': '\\int ', '±': '\\pm ', '°': '^{\\circ}', '∥': '\\parallel ', '⊥': '\\perp ', '∝': '\\propto ', '∈': '\\in ', '∑': '\\sum ', '−': '-', '–': '-', '…': '\\ldots ', '≪': '\\ll ', '≫': '\\gg ', '∂': '\\partial ', '∇': '\\nabla ' };
  const FN = ['arctan', 'arcsin', 'arccos', 'atan2', 'sin', 'cos', 'tan', 'lim', 'max', 'min', 'ln', 'log', 'exp'];
  const UN = '(?:km|cm|mm|kg|ms|μs|μm|m|s|h|N|J|W|Hz|rad|Pa|g|C)';
  const UNCH = `${UN}[²³]?(?:[·/]${UN}[²³]?)*`;

  const store = [];
  const hold = t => { store.push(t); return `\u0001${store.length - 1}\u0002`; };
  const unhold = s => s.replace(/\u0001(\d+)\u0002/g, (m, i) => store[+i]);
  const unitTex = u => '\\mathrm{' + u.replace(/²/g, '^{2}').replace(/³/g, '^{3}').replace(/·/g, '\\cdot ').replace(/μ/g, '\\mu ') + '}';

  function toTex(src) {
    let s = String(src);
    store.length = 0;
    s = s.replace(/<!--s:(.*?)-->[\s\S]*?<!--e-->/g, (m, e) => decodeURIComponent(e));
    s = s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[\u200e\u200f\u202a\u202c]/g, '');
    s = s.replace(/<sub>(.*?)<\/sub>/g, '_{$1}').replace(/<sup>(.*?)<\/sup>/g, '^{$1}').replace(/<\/?(?:b|i|em|span[^>]*)>/g, '');
    if (/<[a-z\/]/i.test(s)) return null;
    s = s.replace(new RegExp(`(\\d)\\s*(${UNCH})(?![A-Za-z\\u0590-\\u05FF])`, 'g'), (m, d, u) => d + hold('\\,' + unitTex(u)));
    s = s.replace(new RegExp(`([(\\[])(${UNCH})([)\\]])`, 'g'), (m, a, u, b) => /[\/·]/.test(u) ? a + hold(unitTex(u)) + b : m);
    s = s.replace(/[\u0590-\u05FF][\u0590-\u05FF\s'"״׳־\-.,:]*[\u0590-\u05FF]|[\u0590-\u05FF]/g, (m, off, all) => { const sb = all[off - 1] === '_'; return hold((sb ? '{\\text{' : '\\text{') + m.replace(/["״]/g, "''") + (sb ? '}}' : '}')); });
    s = s.replace(/([A-Za-z])\u0302/g, '\\hat{$1}').replace(/([A-Za-zα-ω])\u0304/g, '\\bar{$1}').replace(/([A-Za-z])\u20D7/g, '\\vec{$1}');
    s = s.replace(/[₀-₉ₐₑₒₓₙₘₜₖₗₚₛᵢⱼᵣᵤᵥ₊₋]+/g, m => '_{' + [...m].map(c => SUB[c]).join('') + '}');
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿⁱ⁻⁺]+/g, m => '^{' + [...m].map(c => SUP[c]).join('') + '}');
    s = s.replace(/_([A-Za-z0-9])(?=[A-Za-z]_)/g, '_{$1}');
    s = s.replace(/î/g, '\\hat{\\imath}').replace(/ĵ/g, '\\hat{\\jmath}');
    s = s.replace(/_([A-Za-z0-9]+)/g, '_{$1}').replace(/_\{\{([^}]*)\}\}/g, '_{$1}');
    s = s.replace(/√\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, '\\sqrt{$1}').replace(/√([A-Za-z0-9.]+(?:_\{[^}]*\})?(?:\^\{[^}]*\})?)/g, '\\sqrt{$1}');
    s = s.replace(/½/g, '\\tfrac{1}{2}').replace(/¼/g, '\\tfrac{1}{4}').replace(/⅓/g, '\\tfrac{1}{3}');
    s = s.replace(/\bd(\^\{2\})?([A-Za-zα-ω])(?:\^\{2\})?\s*\/\s*d([A-Za-z])(\^\{2\})?/g, (m, p, f, t, q) => `\\frac{\\mathrm{d}${p ? '^{2}' : ''}${f}}{\\mathrm{d}${t}${q || ''}}`);
    s = s.replace(/\bd\(([^()]*)\)\s*\/\s*d([A-Za-z])/g, '\\frac{\\mathrm{d}($1)}{\\mathrm{d}$2}');
    s = s.replace(/Δ([A-Za-z](?:_\{[^}]*\})?|[θφωαβγ])/g, (m, x) => hold('\\Delta ' + (SYM[x] || x)));
    s = s.replace(/[Δδθφϕαβγωωτμπλρσεηκνψ×·≈≠≤≥→⇒⇔⟹∞∫±°∥⊥∝∈∑−–…≪≫∂∇ΣΦΩ]/g, c => SYM[c] || c);
    FN.forEach(f => { s = s.replace(new RegExp(`\\b${f}(?![A-Za-z])`, 'g'), f === 'atan2' ? '\\operatorname{atan2}' : '\\' + f); });
    s = s.replace(/[′]/g, "'").replace(/([A-Za-z]'(?:_\{[^}]*\})?)\^\{/g, '{$1}^{');
    s = (src => { /* ערך מוחלט: פתיחה/סגירה לפי הרצף (גם מקונן) */
      let o = '', prevOp = false, depth = 0;
      for (let i = 0; i < src.length; i++) {
        const c = src[i];
        if (c === '|' && src[i - 1] !== '\\') {
          if (prevOp && depth > 0) { o += '\\right|'; depth--; prevOp = true; } else { o += '\\left|'; depth++; prevOp = false; }
        } else {
          o += c;
          if (!/\s/.test(c)) prevOp = /[A-Za-z0-9)}'\]]/.test(c) && !/\\[A-Za-z]+\s*$/.test(o.slice(0, -1) + c) ? true : /[)}'\]]/.test(c);
        }
      }
      return o + '\\right|'.repeat(depth);
    })(s);
    const OP = '(?:\\([^()]*\\)[A-Za-z]+(?:_\\{[^}]*\\})?(?:\\^\\{[^}]*\\})?|\\([^()]*\\)|\\\\sqrt\\{[^}]*\\}|\\\\[A-Za-z]+(?:_\\{[^}]*\\})?(?:\\^\\{[^}]*\\})?|\\\\tfrac\\{[^}]*\\}\\{[^}]*\\}|[A-Za-z]+(?:_\\{[^}]*\\})?(?:\\^\\{[^}]*\\})?|\\d+(?:\\.\\d+)?(?:\\^\\{[^}]*\\})?(?:[A-Za-z]+(?:_\\{[^}]*\\})?(?:\\^\\{[^}]*\\})?)?|\\u0001\\d+\\u0002(?:\\^\\{[^}]*\\})?)';
    const re = new RegExp(`(${OP})\\s*\\/\\s*(${OP})`);
    const strip = x => (/^\([^()]*\)$/.test(x) ? x.slice(1, -1) : x);
    for (let i = 0; i < 6 && re.test(s); i++) s = s.replace(re, (m, a, b) => `\\frac{${strip(a)}}{${strip(b)}}`);
    s = unhold(s).replace(/[\u0001\u0002]/g, '');
    return s.trim();
  }

  const BASE = { throwOnError: false, strict: false, trust: false, output: 'htmlAndMathml',
    macros: { '\\chg': '\\textcolor{d97706}{#1}', '\\sbs': '\\textcolor{2563eb}{#1}', '\\cnl': '\\textcolor{7c3aed}{\\cancel{#1}}', '\\R': '\\mathbb{R}' } };
  function render(t, disp) {
    if (!K) return null;
    try { return K.renderToString(t, Object.assign({ displayMode: !!disp }, BASE)); } catch (e) { return null; }
  }
  /* תחביר מפורש: מחרוזת שמתחילה ב־"@tex " עוברת כמו שהיא ל־KaTeX, בלי היוריסטיקות ההמרה */
  const explicit = s => (typeof s === "string" && s.startsWith("@tex ") ? s.slice(5) : toTex(s));
  const old = t => `<span class="ltr">${t}</span>`;
  function inline(src) {
    const t = explicit(src), out = t == null ? null : render(t, false);
    if (out == null || /katex-error/.test(out)) { fails.push(String(src).slice(0, 80)); return old(src); }
    return `<!--s:${encodeURIComponent(src)}--><span class="mx${t.length > 36 ? ' long' : ''}">${out}</span><!--e-->`;
  }
  function display(src, cls) {
    const t = explicit(src), out = t == null ? null : render(t, true);
    if (out == null || /katex-error/.test(out)) { fails.push(String(src).slice(0, 80)); return `<div class="mxd old">${src}</div>`; }
    return `<div class="mxd ${cls || ''}">${out}</div>`;
  }
  const tex = (t, d) => { const o = render(t, d); if (o == null) { fails.push('TEX:' + t.slice(0, 60)); return old(t); } return d ? `<div class="mxd">${o}</div>` : `<span class="mx${t.length > 36 ? ' long' : ''}">${o}</span>`; };
  const boxed = t => `<div class="mxd boxed">${render('\\boxed{' + t + '}', true) || t}</div>`;

  /* רשת ביטחון: סורק טקסט רגיל ומחליף רצפי נוסחה (עם סימן מתמטי) ב־KaTeX. עבריות מפרידה בין רצפים. */
  const MCH = 'A-Za-z0-9α-ωΑ-Ω₀-₉ₐ-ₜᵢⱼᵣᵤᵥ⁰-⁹ⁿ⁻⁺²³·×÷≈≠≤≥→⇒⇔∞∫±°√½¼⅓Δ∂∇′″\\u0302\\u0304\\u20D7îĵ';
  const RUN = new RegExp(`[${MCH}(\\[|](?:[${MCH}.,'()\\[\\]|+\\-−–*/=<>^ {}]|_[\\u0590-\\u05FF]+|_(?=[${MCH}{]))*`, 'g');
  const MARK = /\(-?[\d.]+,\s*-?[\d.]+(?:,\s*-?[\d.]+)?\)|[A-Za-z′]_[A-Za-z0-9{]|[₀-₉ₐ-ₜᵢⱼᵣᵤᵥ⁰-⁹²³ⁿ√∫≈≠≤≥×→⇒⇔∞±½¼⅓Δ∂∇α-ωΑ-Ω^]|\s=\s|\w=\w|[A-Za-z0-9)]\s*=\s*[-−(A-Za-z0-9]|[a-zA-Z]\([a-z]\)/;
  const SKIP = 'script,style,svg,textarea,input,select,option,button,code,pre,.katex,.mx,.mxd,.ltr,.no-math,[contenteditable],math,.fld,.plot,.plt';
  /* מחזיר [{from,to,html}] לכל רצף נוסחה בטקסט רגיל */
  function runs(t) {
    const res = [];
    t.replace(RUN, (m, off) => {
      let run = m.replace(/[\s.,:;'\-–]+$/, '').replace(/^[\s]+/, '');
      let open = 0; for (const c of run) { if (c === '(') open++; else if (c === ')') open--; }
      while (open < 0 && run.endsWith(')')) { run = run.slice(0, -1); open++; }
      while (open > 0 && run.startsWith('(')) { run = run.slice(1); open--; }
      if (run.length < 2 || !MARK.test(run) || /^[A-Za-z]{2,}$/.test(run) || /^\d+[.,]?\d*$/.test(run)) return m;
      const html = inline(run);
      if (/class="ltr"/.test(html)) return m;
      const from = off + m.indexOf(run);
      res.push({ from, to: from + run.length, html });
      return m;
    });
    return res;
  }
  /* מחרוזת HTML: מחליף רצפי נוסחה בטקסט שבין התגיות */
  function auto(str, wrap) {
    if (!K) return str;
    wrap = wrap || (x => x);
    const prot = String(str).split(/(<!--s:[\s\S]*?<!--e-->|<div class="mxd[\s\S]*?<\/div>|<span class="katex[\s\S]*?<\/span><\/span><\/span>)/);
    return prot.map((seg, k) => {
      if (k % 2) return seg;
      return seg.split(/(<[^>]*>|&[a-z#0-9]+;)/i).map((p, i) => {
        if (i % 2 || !MARK.test(p)) return p;
        let o = '', last = 0;
        runs(p).forEach(r => { o += p.slice(last, r.from) + wrap(r.html); last = r.to; });
        return o + p.slice(last);
      }).join('');
    }).join('');
  }
  function wrapText(node) {
    const t = node.nodeValue;
    if (!t || t.length < 2 || !MARK.test(t)) return;
    const rs = runs(t); if (!rs.length) return;
    const out = document.createDocumentFragment(); let last = 0;
    rs.forEach(r => {
      out.appendChild(document.createTextNode(t.slice(last, r.from)));
      const sp = document.createElement('span'); sp.innerHTML = r.html; while (sp.firstChild) out.appendChild(sp.firstChild);
      last = r.to;
    });
    out.appendChild(document.createTextNode(t.slice(last)));
    node.parentNode.replaceChild(out, node);
  }
  function scan(root) {
    if (!K || !root || root.nodeType === 8) return;
    if (root.nodeType === 3) { if (root.parentElement && !root.parentElement.closest(SKIP)) wrapText(root); return; }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement && n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(wrapText);
  }
  let pend = new Set(), tick = 0;
  function watch() {
    if (!K || !window.MutationObserver) return;
    new MutationObserver(ms => {
      ms.forEach(m => { m.addedNodes.forEach(n => pend.add(n)); if (m.type === 'characterData') pend.add(m.target); });
      if (!tick) tick = requestAnimationFrame(() => { tick = 0; const b = [...pend]; pend = new Set(); b.forEach(n => { if (n.isConnected) scan(n); }); });
    }).observe(document.body, { childList: true, subtree: true });
    scan(document.body);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

  window.Lab = window.Lab || {};
  Lab.M = { toTex, inline, display, tex, boxed, scan, auto, fails, ok: !!K };
})();
