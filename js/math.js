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
    s = s.replace(/[\u0590-\u05FF][\u0590-\u05FF\s'"״׳־\-.,:]*[\u0590-\u05FF]|[\u0590-\u05FF]/g, m => hold('\\text{' + m.replace(/["״]/g, "''") + '}'));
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
    s = s.replace(/\|([^|]+)\|/g, '\\left|$1\\right|');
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
  const old = t => `<span class="ltr">${t}</span>`;
  function inline(src) {
    const t = toTex(src), out = t == null ? null : render(t, false);
    if (out == null || /katex-error/.test(out)) { fails.push(String(src).slice(0, 80)); return old(src); }
    return `<!--s:${encodeURIComponent(src)}--><span class="mx">${out}</span><!--e-->`;
  }
  function display(src, cls) {
    const t = toTex(src), out = t == null ? null : render(t, true);
    if (out == null || /katex-error/.test(out)) { fails.push(String(src).slice(0, 80)); return `<div class="mxd old">${src}</div>`; }
    return `<div class="mxd ${cls || ''}">${out}</div>`;
  }
  const tex = (t, d) => { const o = render(t, d); if (o == null) { fails.push('TEX:' + t.slice(0, 60)); return old(t); } return d ? `<div class="mxd">${o}</div>` : `<span class="mx">${o}</span>`; };
  const boxed = t => `<div class="mxd boxed">${render('\\boxed{' + t + '}', true) || t}</div>`;

  window.Lab = window.Lab || {};
  Lab.M = { toTex, inline, display, tex, boxed, fails, ok: !!K };
})();
