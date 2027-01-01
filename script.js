// ============ State ============
const STORAGE_KEY = 'mathwriter.doc.v1';
const THEME_KEY = 'mathwriter.theme';
const $ = (id) => document.getElementById(id);

let counter = 0;
let saveTimer = null;
let dragged = null;

// ---- Undo / redo history ----
const docHistory = { stack: [], index: -1, limit: 100 };
let historyTimer = null;
let restoring = false;

// Symbol palette: grouped by tab.
// Each entry is [latex, label]
const SYMBOLS = {
  basics: [
    ['\\frac{}{}', 'a/b'], ['\\sqrt{}', '√'], ['\\sqrt[3]{}', '∛'], ['\\sqrt[n]{}', 'ⁿ√'],
    ['^{}', 'xⁿ'], ['_{}', 'xₙ'], ['\\cdot', '·'], ['\\times', '×'],
    ['\\div', '÷'], ['\\pm', '±'], ['=', '='], ['\\neq', '≠'],
    ['\\approx', '≈'], ['\\le', '≤'], ['\\ge', '≥'], ['\\infty', '∞'],
    ['\\%', '%'], ['\\angle', '∠'], ['\\degree', '°']
  ],
  greek: [
    ['\\alpha', 'α'], ['\\beta', 'β'], ['\\gamma', 'γ'], ['\\delta', 'δ'],
    ['\\epsilon', 'ε'], ['\\zeta', 'ζ'], ['\\eta', 'η'], ['\\theta', 'θ'],
    ['\\lambda', 'λ'], ['\\mu', 'μ'], ['\\nu', 'ν'], ['\\xi', 'ξ'],
    ['\\pi', 'π'], ['\\rho', 'ρ'], ['\\sigma', 'σ'], ['\\tau', 'τ'],
    ['\\phi', 'φ'], ['\\chi', 'χ'], ['\\psi', 'ψ'], ['\\omega', 'ω'],
    ['\\Gamma', 'Γ'], ['\\Delta', 'Δ'], ['\\Theta', 'Θ'], ['\\Lambda', 'Λ'],
    ['\\Pi', 'Π'], ['\\Sigma', 'Σ'], ['\\Phi', 'Φ'], ['\\Omega', 'Ω']
  ],
  calculus: [
    ['\\int_{}^{}', '∫'], ['\\iint', '∬'], ['\\oint', '∮'],
    ['\\sum_{}^{}', 'Σ'], ['\\prod_{}^{}', 'Π'],
    ['\\lim_{x \\to }', 'lim'], ['\\frac{d}{dx}', 'd/dx'],
    ['\\frac{\\partial}{\\partial x}', '∂/∂x'],
    ['\\nabla', '∇'], ['\\Delta', 'Δ'], ['\\infty', '∞'],
    ['\\to', '→'], ['\\partial', '∂'],
    ['\\int_{a}^{b}', '∫ᵃᵇ'], ['\\lim_{n \\to \\infty}', 'lim∞']
  ],
  sets: [
    ['\\in', '∈'], ['\\notin', '∉'], ['\\subset', '⊂'], ['\\subseteq', '⊆'],
    ['\\supset', '⊃'], ['\\supseteq', '⊇'], ['\\cup', '∪'], ['\\cap', '∩'],
    ['\\emptyset', '∅'], ['\\mathbb{R}', 'ℝ'], ['\\mathbb{N}', 'ℕ'],
    ['\\mathbb{Z}', 'ℤ'], ['\\mathbb{Q}', 'ℚ'], ['\\mathbb{C}', 'ℂ'],
    ['\\forall', '∀'], ['\\exists', '∃'], ['\\neg', '¬'], ['\\land', '∧'],
    ['\\lor', '∨'], ['\\Rightarrow', '⇒'], ['\\Leftrightarrow', '⇔']
  ],
  matrices: [
    ['\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}', '(2×2)'],
    ['\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}', '(3×3)'],
    ['\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}', '[2×2]'],
    ['\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}', '|2×2|'],
    ['\\begin{pmatrix} \\end{pmatrix}', '( )'],
    ['\\begin{bmatrix} \\end{bmatrix}', '[ ]'],
    ['\\det', 'det'], ['\\vec{v}', 'v⃗'],
    ['A^{T}', 'Aᵀ'], ['A^{-1}', 'A⁻¹']
  ],
  geometry: [
    ['\\angle', '∠'], ['\\triangle', '△'], ['\\square', '□'],
    ['\\overline{AB}', 'AB̄'], ['\\vec{AB}', 'AB⃗'],
    ['\\perp', '⊥'], ['\\parallel', '∥'], ['\\cong', '≅'],
    ['\\sim', '∼'], ['\\degree', '°'], ['\\pi', 'π'],
    ['\\sin', 'sin'], ['\\cos', 'cos'], ['\\tan', 'tan'],
    ['\\arcsin', 'sin⁻¹'], ['\\arccos', 'cos⁻¹'], ['\\arctan', 'tan⁻¹'],
    ['\\theta', 'θ'], ['\\circ', '∘']
  ]
};

const PALETTE_TABS = [
  ['basics', 'Basic'], ['greek', 'Greek'], ['calculus', 'Calculus'],
  ['sets', 'Sets'], ['matrices', 'Matrices'], ['geometry', 'Geometry']
];

const IS_MAC = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '');
const MOD = IS_MAC ? '⌘' : 'Ctrl';
const ALT = IS_MAC ? '⌥' : 'Alt';

const getLatex = (mf) => (typeof mf.getValue === 'function' ? mf.getValue('latex') : (mf.value || ''));

// ============ Init ============
window.addEventListener('DOMContentLoaded', () => {
  setLang(detectLang());           // before any block is built, so labels start in the right language
  buildLangSelect();
  refreshDynamicLabels();
  initTheme();
  if (!loadFromStorage()) addQuestion();

  // toolbar
  $('numberingMode').addEventListener('change', () => { renumberAll(); scheduleSave(); });
  document.querySelectorAll('[data-add]').forEach((btn) =>
    btn.addEventListener('click', () => userAdd(btn.dataset.add)));
  $('btnExport').addEventListener('click', exportJSON);
  $('btnImport').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', importJSON);
  $('btnTheme').addEventListener('click', toggleTheme);
  $('btnClear').addEventListener('click', clearAll);
  $('btnPrint').addEventListener('click', printDocument);
  $('btnPreview').addEventListener('click', openPreview);
  $('printMode').addEventListener('change', applyPrintMode);
  $('btnUndo').addEventListener('click', undo);
  $('btnRedo').addEventListener('click', redo);
  $('langSelect').addEventListener('change', (e) => changeLanguage(e.target.value));
  $('btnShortcuts').addEventListener('click', openShortcuts);
  $('scClose').addEventListener('click', closeShortcuts);
  $('shortcutsModal').addEventListener('click', (e) => { if (e.target === $('shortcutsModal')) closeShortcuts(); });

  ['docTitle', 'docSubtitle'].forEach(id => $(id).addEventListener('input', scheduleSave));

  bindBlockEvents();
  bindDragAndDrop();
  bindPlotInteraction();
  bindKeyboardShortcuts();
  bindPreview();

  // Build the answer key whenever the page is about to print (also covers Ctrl+P)
  applyPrintMode();
  window.addEventListener('beforeprint', () => { setPrintTitle(); preparePrint(); });
  window.addEventListener('afterprint', restoreTitle);
  // Fallback for browsers that skip afterprint: restore on the next interaction
  ['pointerdown', 'keydown'].forEach((type) => window.addEventListener(type, restoreTitle, true));

  renumberAll();
  updateTotalMarks();
  pushHistory(true);
});

// Add a block because the person clicked a button: scroll to it and start typing
function userAdd(kind, afterEl = null) {
  const block = kind === 'mcq' ? addMCQ(null, afterEl) : kind === 'note' ? addNote(null, afterEl) : kind === 'section' ? createBlock('section', null, afterEl) : addQuestion(null, afterEl);
  block.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const ta = block.querySelector('.part-text textarea');
  if (ta && !window.matchMedia('(pointer: coarse)').matches) setTimeout(() => ta.focus({ preventScroll: true }), 60);
  return block;
}

// ============ Printing ============
// The browser prints the page <title> in the corner of every page (when "Headers and footers"
// is on), so while printing we swap it for the document's own title instead of the app name.
let titleBackup = null;
function setPrintTitle() {
  if (titleBackup === null) titleBackup = document.title;
  document.title = $('docTitle').value.trim() || '\u00A0';
}
function restoreTitle() {
  if (titleBackup !== null) { document.title = titleBackup; titleBackup = null; }
}
function printDocument() {
  closePreview();
  setPrintTitle();
  preparePrint();
  window.print();
}

// ============ Theme (dark mode) ============
function initTheme() {
  let dark = false;
  try { dark = localStorage.getItem(THEME_KEY) === 'dark'; } catch (e) {}
  setTheme(dark);
}
function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  // MathLive's on-screen keyboard reads this attribute, not our class
  document.body.setAttribute('theme', dark ? 'dark' : 'light');
  $('btnTheme').textContent = dark ? '☀️' : '🌙';
}
function toggleTheme() {
  const dark = !document.body.classList.contains('dark');
  setTheme(dark);
  try { localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); } catch (e) {}
}

// ============ Print modes + Answer key ============
function applyPrintMode() {
  document.body.dataset.print = $('printMode').value;
}

const escHTML = (x) => String(x).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tt = (key, params) => escHTML(t(key, params));      // translated + safe inside HTML

function buildAnswerKey() {
  const items = [];
  let qNum = 0;
  document.querySelectorAll('#questions .block').forEach((b) => {
    if (!['note', 'section'].includes(b.dataset.type)) qNum++;
    const sol = b.querySelector('.solution-src');
    if (!sol) return;
    const isMCQ = b.dataset.type === 'mcq';
    if (!isMCQ && !sol.value.trim()) return;
    const letters = [...b.querySelectorAll('.correct-toggle')]
      .map((t, j) => (t.classList.contains('on') ? 'ABCD'[j] : null))
      .filter(Boolean);
    const label = b.querySelector('.label').textContent || `${localNum(qNum)}.`;
    items.push(`<div class="key-item">${escHTML(label)} ${isMCQ ? `<b>${letters.join(', ') || '—'}</b> ` : ''}${richTextHTML(sol.value)}</div>`);
  });
  const title = $('docTitle').value.trim();
  $('answerKey').innerHTML =
    `<h2>${tt('key.title')}${title ? ' — ' + escHTML(title) : ''}</h2>` +
    (items.length
      ? `<div class="key-grid">${items.join('')}</div>`
      : `<p style="text-align:center">${tt('key.none')}</p>`);
}

// Copies every editable <input>/<textarea> value into a plain-text mirror,
// so long text never gets clipped and placeholders never reach the PDF.
function preparePrint() {
  applyPrintMode();
  const title = $('docTitle').value.trim();
  const sub = $('docSubtitle').value.trim();
  $('titlePrint').textContent = title;
  $('subtitlePrint').textContent = sub;
  document.querySelector('.doc-header').classList.toggle('print-empty', !title && !sub);

  document.querySelectorAll('#questions .block').forEach((b) => {
    syncTextPrint(b);
    syncMarksPrint(b);
    syncExtras(b);
    const wrap = b.querySelector('.mcq-options');
    if (wrap) {
      let long = false;
      wrap.querySelectorAll('.mcq-option').forEach((o) => {
        const t = o.querySelector('input[data-opt]').value;
        o.querySelector('.opt-print').textContent = t;
        if (t.length > 26) long = true;
      });
      wrap.dataset.long = long ? '1' : '';
    }
    b.querySelector('.caption-print').textContent = b.querySelector('input.caption').value;
    b.querySelector('.plot-caption-print').textContent = b.querySelector('.plot-caption').value;
  });
  buildAnswerKey();
}

// ============ Block creation ============
function addQuestion(data = null, afterEl = null) { return createBlock('q', data, afterEl); }
function addMCQ(data = null, afterEl = null) { return createBlock('mcq', data, afterEl); }
function addNote(data = null, afterEl = null) { return createBlock('note', data, afterEl); }

function paletteHTML() {
  const tabs = PALETTE_TABS
    .map(([key], i) =>
      `<button type="button" data-tab="${key}"${i === 0 ? ' class="active"' : ''}>${tt('pal.' + key)}</button>`)
    .join('');
  const panels = PALETTE_TABS
    .map(([key], i) => {
      const buttons = SYMBOLS[key]
        .map(([latex, label]) =>
          `<button type="button" data-latex="${latex.replace(/"/g, '&quot;')}">${label}</button>`)
        .join('');
      return `<div class="palette-panel${i === 0 ? ' active' : ''}" data-panel="${key}">${buttons}</div>`;
    })
    .join('');
  return `<div class="palette no-print">
      <div class="palette-tabs">${tabs}</div>
      ${panels}
    </div>`;
}

const DEFAULT_PARTS = (type) => (type === 'section'
  ? [{ type: 'text', value: 'Section A', style: 'h2', align: 'center' }, { type: 'text', value: '', style: 'remark' }]
  : type === 'note'
  ? [{ type: 'text', value: '' }]
  : [{ type: 'text', value: '' }, { type: 'math', lines: [''], layout: 'align' }]);

// Old documents stored one text box and one equation per block.
function normalizeParts(data, type) {
  if (!data) return DEFAULT_PARTS(type);
  if (Array.isArray(data.parts)) return data.parts;
  const out = [];
  if (data.text) out.push({ type: 'text', value: data.text });
  if (data.latex) out.push({ type: 'math', lines: [data.latex], layout: 'align' });
  return out.length ? out : DEFAULT_PARTS(type);
}

function createBlock(type, data = null, afterEl = null) {
  counter++;
  const isMCQ = type === 'mcq';
  const block = document.createElement('div');
  block.className = 'block';
  block.id = 'q' + counter;
  block.dataset.type = type;
  block.draggable = false; // only turned on while the drag handle is held

  const optionsHTML = isMCQ
    ? `<div class="mcq-options">` +
      ['A', 'B', 'C', 'D'].map((L, i) => `
        <label class="mcq-option">
          <span class="letter">${L}.</span>
          <input type="text" enterkeyhint="next" data-opt="${i}" placeholder="${tt('mcq.opt', { L })}" />
          <span class="opt-print"></span>
          <span class="correct-toggle" data-correct="${i}" title="${tt('mcq.correct')}">★</span>
        </label>`).join('') +
      `</div>`
    : '';

  block.innerHTML = `
    <div class="block-header">
      <span class="drag-handle" title="${tt('blk.drag')}">⠿</span>
      <span class="label"></span>
      <span class="type-tag no-print">${tt(isMCQ ? 'add.mcq' : type === 'note' ? 'add.notes' : 'add.question')}</span>
      <span class="spacer"></span>
      <label class="marks-wrap">${tt('blk.marks')}
        <input type="number" class="marks" inputmode="decimal" min="0" step="0.5" placeholder="0" />
      </label>
      <span class="marks-print"></span>
      <span class="header-btns no-print">
        <button type="button" data-action="up" title="${tt('blk.up')} (${ALT}+↑)" aria-label="${tt('blk.up')}">↑</button>
        <button type="button" data-action="down" title="${tt('blk.down')} (${ALT}+↓)" aria-label="${tt('blk.down')}">↓</button>
        <button type="button" data-action="duplicate" title="${tt('blk.dup')} (${MOD}+D)" aria-label="${tt('blk.dup')}">⧉</button>
        <button type="button" data-action="delete" class="danger" title="${tt('blk.del')} (${ALT}+Del)" aria-label="${tt('blk.del')}">🗑</button>
      </span>
    </div>

    <details class="palette-wrap no-print">
      <summary>Σ ${tt('sym')}</summary>
      ${paletteHTML()}
    </details>

    <div class="parts"></div>
    ${optionsHTML}

    <div class="block-tools no-print">
      <button type="button" class="chip" data-add-part="text" title="${tt('chip.text.tip')} (${ALT}+T)">＋ ${tt('part.text')}</button>
      <button type="button" class="chip" data-add-part="math" title="${tt('chip.math.tip')} (${ALT}+E)">＋ ${tt('part.math')}</button>
      <label class="chip" title="${tt('chip.image.tip')}">
        🖼️ ${tt('chip.image')}
        <input type="file" accept="image/*" data-image-input />
      </label>
      <button type="button" class="chip" data-plot-action="add" title="${tt('chip.graph.tip')}">📈 ${tt('chip.graph')}</button>
    </div>

    <figure class="image-figure">
      <img alt="${tt('img.alt')}" />
      <input type="text" class="caption no-print" placeholder="${tt('img.caption')}" />
      <figcaption class="caption-print"></figcaption>
      <button type="button" class="remove-image no-print">${tt('part.remove')}</button>
    </figure>

    ${plotEditorHTML()}
  `;

  const container = $('questions');
  if (afterEl && afterEl.parentNode === container) afterEl.after(block);
  else container.appendChild(block);

  // Fill from data
  if (data) {
    if (data.marks) block.querySelector('.marks').value = data.marks;
    if (isMCQ) {
      const opts = block.querySelectorAll('input[data-opt]');
      (data.options || []).forEach((v, i) => { if (opts[i]) opts[i].value = v; });
      const toggles = block.querySelectorAll('.correct-toggle');
      (data.correct || []).forEach(i => {
        if (toggles[i]) {
          toggles[i].classList.add('on');
          toggles[i].closest('.mcq-option').classList.add('is-correct');
        }
      });
    }
    if (data.image) setBlockImage(block, data.image.src, data.image.caption);
    if (data.plot) setBlockPlot(block, data.plot);
  }
  normalizeParts(data, type).forEach(p => addPart(block, p));
  extendBlock(block, data);
  syncTextPrint(block);
  syncMarksPrint(block);

  renumberAll();
  updateTotalMarks();
  scheduleSave();
  return block;
}

// ============ Content parts: text and (multi-line) equations ============
const partBtns = () => `
  <span class="part-btns">
    <button type="button" data-part-action="up" title="${tt('blk.up')}" aria-label="${tt('blk.up')}">↑</button>
    <button type="button" data-part-action="down" title="${tt('blk.down')}" aria-label="${tt('blk.down')}">↓</button>
    <button type="button" data-part-action="delete" class="danger" title="${tt('part.remove')}" aria-label="${tt('part.remove')}">✕</button>
  </span>`;

function autoGrow(ta) {
  ta.style.height = 'auto';
  ta.style.height = Math.max(ta.scrollHeight + 2, 52) + 'px';
}

function addPart(block, spec, afterPart = null) {
  const wrap = block.querySelector('.parts');
  const el = document.createElement('div');
  el.dataset.part = spec.type === 'math' ? 'math' : 'text';

  if (spec.type === 'math') {
    el.className = 'part part-math';
    el.innerHTML = `
      <div class="part-bar no-print">
        <span class="part-tag">${tt('part.math')}</span>
        <select class="layout-select" data-layout title="${tt('lay.title')}">
          <option value="align">${tt('lay.align')}</option>
          <option value="center">${tt('al.center')}</option>
          <option value="left">${tt('lay.left')}</option>
        </select>
        ${partBtns()}
      </div>
      <div class="eq-lines"></div>
      <div class="eq-foot no-print">
        <button type="button" data-part-action="add-line">＋ ${tt('eq.addline')}</button>
        <span class="hint">${tt('eq.hint')}</span>
      </div>
      <div class="preview"></div>`;
  } else {
    el.className = 'part part-text';
    el.innerHTML = `
      <div class="part-bar no-print">
        <span class="part-tag">${tt('part.text')}</span>
        <select class="layout-select" data-tstyle title="${tt('ts.title')}">
          <option value="p">${tt('ts.p')}</option>
          <option value="h1">${tt('ts.h1')}</option>
          <option value="h2">${tt('ts.h2')}</option>
          <option value="remark">${tt('ts.remark')}</option>
          <option value="sub">Sub-part (a), (b)</option>
        </select>
        <select class="layout-select" data-talign title="${tt('al.title')}">
          <option value="left">${tt('al.left')}</option>
          <option value="center">${tt('al.center')}</option>
          <option value="right">${tt('al.right')}</option>
          <option value="justify">${tt('al.justify')}</option>
        </select>
        ${partBtns()}
      </div>
      ${formatBarHTML()}
      <textarea rows="2" placeholder="${tt('text.ph')}"></textarea>
      <div class="text-preview no-print" hidden></div>
      <div class="text-print"></div>`;
  }

  if (afterPart && afterPart.parentNode === wrap) afterPart.after(el); else wrap.appendChild(el);

  if (spec.type === 'math') {
    el.querySelector('[data-layout]').value = ['align', 'center', 'left'].includes(spec.layout) ? spec.layout : 'align';
    const lines = Array.isArray(spec.lines) && spec.lines.length ? spec.lines : [''];
    lines.forEach(l => addEqLine(el, l));
    renderMathPart(el);
  } else {
    const ta = el.querySelector('textarea');
    ta.value = spec.value || '';
    setTextFormat(el, spec.style, spec.align);
    renderTextPart(el);
    autoGrow(ta);
  }
  return el;
}

function addEqLine(part, latex = '', afterLine = null) {
  const box = part.querySelector('.eq-lines');
  const row = document.createElement('div');
  row.className = 'eq-line';
  row.innerHTML = `<math-field></math-field>
    <button type="button" class="eq-del no-print" data-part-action="del-line" title="${tt('eq.delline')}" aria-label="${tt('eq.delline')}">✕</button>`;
  if (afterLine && afterLine.parentNode === box) afterLine.after(row); else box.appendChild(row);

  const mf = row.querySelector('math-field');
  mf.value = latex || '';
  setupMathKeys(mf);
  mf.addEventListener('input', () => { renderMathPart(part); scheduleSave(); });
  mf.addEventListener('keydown', (e) => onEqKeydown(e, part, row, mf), true);
  // the ↵ key of the on-screen keyboard sends no keydown, only this
  mf.addEventListener('beforeinput', (e) => {
    if (e.inputType !== 'insertLineBreak' || getLatex(mf).includes('\\begin')) return;
    e.preventDefault();
    focusLater(addEqLine(part, '', row));
    renderMathPart(part);
    scheduleSave();
  });
  // arrow up / down at the edge of a line moves to the neighbouring line
  mf.addEventListener('move-out', (ev) => {
    const dir = ev.detail && ev.detail.direction;
    if (dir !== 'upward' && dir !== 'downward') return;
    const d = dir === 'upward' ? -1 : 1;
    const sib = d < 0 ? row.previousElementSibling : row.nextElementSibling;
    const target = sib ? sib.querySelector('math-field') : neighborField(mf, d);   // next part / block if this was the last line
    if (target) { ev.preventDefault(); focusField(target, d); }
  });
  return mf;
}

function focusLater(mf, atEnd = false) {
  setTimeout(() => {
    mf.focus();
    if (atEnd && typeof mf.executeCommand === 'function') {
      try { mf.executeCommand('moveToMathfieldEnd'); } catch (e) {}
    }
  }, 0);
}

function onEqKeydown(e, part, row, mf) {
  if (e.isComposing) return;
  const latex = getLatex(mf);
  const plainEnter = e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey;
  if (plainEnter && !latex.includes('\\begin')) {        // inside a matrix Enter keeps its normal job
    e.preventDefault();
    e.stopPropagation();
    focusLater(addEqLine(part, '', row));
    renderMathPart(part);
    scheduleSave();
  } else if (e.key === 'Backspace' && latex === '' && part.querySelectorAll('.eq-line').length > 1) {
    e.preventDefault();
    e.stopPropagation();
    const prev = row.previousElementSibling;
    const target = prev || row.nextElementSibling;
    row.remove();
    focusLater(target.querySelector('math-field'), !!prev);
    renderMathPart(part);
    scheduleSave();
  }
}

// ---- turning the lines of an equation into one piece of LaTeX ----
const hasAmp = (l) => /(^|[^\\])&/.test(l);

// Put an alignment mark (&) in front of the first top-level "=" of a line
function alignLine(l) {
  if (hasAmp(l) || l.includes('\\begin')) return l;      // already aligned by hand, or a matrix / cases
  let depth = 0;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (c === '\\') { i++; continue; }
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '=' && depth === 0) return l.slice(0, i) + '&' + l.slice(i);
  }
  return '&' + l;
}

function buildMathLatex(lines, layout) {
  lines = lines.map(l => (l || '').trim()).filter(Boolean);
  if (!lines.length) return '';
  if (lines.length === 1 && !hasAmp(lines[0])) return lines[0];
  const env = layout === 'center' ? 'gathered' : 'aligned';
  const rows = lines.map(l =>
    layout === 'center' ? l : layout === 'left' ? (hasAmp(l) ? l : '&' + l) : alignLine(l));
  return `\\begin{${env}}${rows.join(' \\\\[6pt] ')}\\end{${env}}`;
}

function renderMathPart(part) {
  const lines = [...part.querySelectorAll('math-field')].map(getLatex);
  const layout = part.querySelector('[data-layout]').value;
  const latex = buildMathLatex(lines, layout);
  const prev = part.querySelector('.preview');
  prev.classList.toggle('empty', !latex);
  prev.classList.toggle('align-left', layout === 'left');
  prev.innerHTML = latex
    ? (window.katex ? katex.renderToString(latex, { displayMode: true, throwOnError: false }) : escHTML(latex))
    : '<span class="placeholder">— equation preview —</span>';
}

function setTextFormat(part, style, align) {
  part.dataset.style = ['p', 'h1', 'h2', 'remark', 'sub'].includes(style) ? style : 'p';
  part.dataset.align = ['left', 'center', 'right', 'justify'].includes(align) ? align : 'left';
  part.querySelector('[data-tstyle]').value = part.dataset.style;
  part.querySelector('[data-talign]').value = part.dataset.align;
}

function renderTextPart(part) {
  const v = part.querySelector('textarea').value;
  const html = richTextHTML(v);
  part.querySelector('.text-print').innerHTML = html;
  const pr = part.querySelector('.text-preview');
  const rich = html !== escHTML(v);
  pr.hidden = !rich;
  pr.innerHTML = rich ? html : '';
}

function syncTextPrint(block) {
  block.querySelectorAll('.part-text').forEach(renderTextPart);
}

function syncMarksPrint(block) {
  const v = parseFloat(block.querySelector('.marks').value);
  block.querySelector('.marks-print').textContent =
    v > 0 ? t(v === 1 ? 'marks.one' : 'marks.other', { n: localNum(v) }) : '';
}

// ============ Images ============
function setBlockImage(block, src, caption) {
  const fig = block.querySelector('.image-figure');
  fig.querySelector('img').src = src;
  fig.querySelector('input.caption').value = caption || '';
  fig.querySelector('.caption-print').textContent = caption || '';
  fig.classList.add('has-image');
  block.dataset.imageSrc = src;
}

function clearBlockImage(block) {
  const fig = block.querySelector('.image-figure');
  fig.querySelector('img').removeAttribute('src');
  fig.querySelector('input.caption').value = '';
  fig.querySelector('.caption-print').textContent = '';
  fig.classList.remove('has-image');
  delete block.dataset.imageSrc;
}

// Downscale big photos (max 1400px wide) so the PDF and saved document stay small.
function shrinkImage(dataUrl, type, done) {
  if (!/^image\/(png|jpe?g|webp)$/.test(type)) return done(dataUrl);
  const img = new Image();
  img.onload = () => {
    const MAX = 1400;
    if (img.width <= MAX) return done(dataUrl);
    const c = document.createElement('canvas');
    c.width = MAX;
    c.height = Math.round(img.height * MAX / img.width);
    const ctx = c.getContext('2d');
    if (type !== 'image/png') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(img, 0, 0, c.width, c.height);
    done(type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9));
  };
  img.onerror = () => done(dataUrl);
  img.src = dataUrl;
}

// ============ Graph / function plotter ============
// The syntax reference: code on the left (never translated), explanation on the right
function plotHelpText() {
  const rows = [
    ['y = sin(x)', 'help.fn'], ['x = 2', 'help.vline'], ['point (1, 2) A', 'help.point'],
    ['vec (0,0) (3,2) v', 'help.vec'], ['line (0,0) (3,4)', 'help.line'],
    ['poly (0,0) (4,0) (0,3)', 'help.poly'], ['circle (0,0) 3', 'help.circle'],
    ['shade x^2/4, 0, 3', 'help.shade'], ['text (1,1) your words', 'help.text'], ['# comment', 'help.comment']
  ];
  const more = [['(3cos(t), 2sin(t))', 'ellipse, t from 0 to 2pi'], ['r = 2cos(theta)', 'polar curve'], ['shade between x, x^2, 0, 1', 'area between curves'], ['y > x + 1', 'region above or below'], ['tangent x^2/4, 2', 'tangent line at x = 2'], ['intercepts x^2 - 4 | labels', 'axis crossings'], ['xlabel Time (s)', 'also ylabel']];
  return rows.map(([code, key]) => escHTML(code.padEnd(26)) + tt(key)).join('\n') + '\n' +
    more.map(([code, text]) => escHTML(code.padEnd(30) + text)).join('\n') +
    '\n\n' + tt('help.tip') + '\n\n' +
    tt('help.opts') + '  red   #2563eb   dashed   labels (' + tt('help.labels') + ')\n' +
    tt('help.example') + ':  y = cos(x) | red dashed';
}

function plotEditorHTML() {
  const insertBtns = PLOT_TEMPLATES
    .map(([label, line, plain]) =>
      `<button type="button" data-plot-insert="${line.replace(/"/g, '&quot;')}">${label === 'f(x)' || plain ? label : tt('tpl.' + label)}</button>`)
    .join('');

  return `
    <div class="plot-editor no-print">
      <div class="plot-head">
        <strong>📈 ${tt('plot.head')}</strong>
        <span>
          <button type="button" data-plot-action="zoom-in" title="${tt('plot.zin')}">🔍+</button>
          <button type="button" data-plot-action="zoom-out" title="${tt('plot.zout')}">🔍−</button>
          <button type="button" data-plot-action="zoom-reset" title="${tt('plot.reset.tip')}">${tt('plot.reset')}</button>
          <button type="button" data-plot-action="toggle" data-plot-toggle>${tt('plot.hide')}</button>
          <button type="button" data-plot-action="remove" class="danger">${tt('plot.remove')}</button>
        </span>
      </div>

      <div class="plot-ranges">
        <label>x
          <input type="number" step="any" data-plot="xmin" /> ${tt('plot.to')}
          <input type="number" step="any" data-plot="xmax" />
        </label>
        <label>y
          <input type="number" step="any" data-plot="ymin" /> ${tt('plot.to')}
          <input type="number" step="any" data-plot="ymax" />
        </label>
        <label><input type="checkbox" data-plot="grid" /> ${tt('plot.grid')}</label>
        <label title="${tt('plot.equal.tip')}"><input type="checkbox" data-plot="equal" /> ${tt('plot.equal')}</label>
        <label>${tt('plot.size')}
          <select data-plot="size">
            <option value="320">${tt('plot.small')}</option>
            <option value="480">${tt('plot.medium')}</option>
            <option value="640">${tt('plot.large')}</option>
          </select>
        </label>
      </div>

      <div class="plot-insert">${tt('plot.add')} ${insertBtns}</div>

      <textarea class="plot-src" data-plot="src" rows="5" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off"
        placeholder="${tt('plot.ph')}"></textarea>
      <div class="plot-errors"></div>

      <details class="plot-help">
        <summary>${tt('plot.help')}</summary>
<pre>${plotHelpText()}</pre>
      </details>
    </div>

    <figure class="plot-figure">
      <div class="plot-svg"></div>
      <input type="text" class="plot-caption no-print" placeholder="${tt('img.caption')}" />
      <figcaption class="plot-caption-print"></figcaption>
    </figure>
  `;
}

function plotCtl(block, key) {
  return block.querySelector(`.plot-editor [data-plot="${key}"]`);
}

function fillPlotEditor(block, cfg) {
  ['xmin', 'xmax', 'ymin', 'ymax'].forEach(k => { plotCtl(block, k).value = cfg[k]; });
  plotCtl(block, 'grid').checked = !!cfg.grid;
  plotCtl(block, 'equal').checked = !!cfg.equal;
  const size = parseInt(cfg.size, 10) || 480;
  plotCtl(block, 'size').value = String(
    [320, 480, 640].reduce((a, b) => (Math.abs(b - size) < Math.abs(a - size) ? b : a))
  );
  plotCtl(block, 'src').value = cfg.src || '';
  block.querySelector('.plot-caption').value = cfg.caption || '';
  block.querySelector('.plot-caption-print').textContent = cfg.caption || '';
}

function readPlotConfig(block) {
  const num = (k) => {
    const n = parseFloat(plotCtl(block, k).value);
    return Number.isFinite(n) ? n : '';
  };
  return {
    xmin: num('xmin'), xmax: num('xmax'), ymin: num('ymin'), ymax: num('ymax'),
    grid: plotCtl(block, 'grid').checked,
    equal: plotCtl(block, 'equal').checked,
    size: parseInt(plotCtl(block, 'size').value, 10) || 480,
    src: plotCtl(block, 'src').value,
    caption: block.querySelector('.plot-caption').value,
    collapsed: block.classList.contains('plot-collapsed')
  };
}

function refreshPlot(block) {
  const res = renderPlot(readPlotConfig(block));
  if (res.svg) {
    const wrap = block.querySelector('.plot-svg');
    wrap.innerHTML = res.svg;
    wrap._view = res.view;
  }
  block.querySelector('.plot-errors').textContent = res.errors.join('\n');
}

function updatePlotToggle(block) {
  const btn = block.querySelector('[data-plot-toggle]');
  if (btn) btn.textContent = t(block.classList.contains('plot-collapsed') ? 'plot.show' : 'plot.hide');
}

function setBlockPlot(block, cfg) {
  const c = Object.assign({}, DEFAULT_PLOT, cfg);
  fillPlotEditor(block, c);
  block.classList.add('has-plot');
  block.classList.toggle('plot-collapsed', !!c.collapsed);
  updatePlotToggle(block);
  refreshPlot(block);
}

function clearBlockPlot(block) {
  block.classList.remove('has-plot', 'plot-collapsed');
  block.querySelector('.plot-svg').innerHTML = '';
  block.querySelector('.plot-errors').textContent = '';
  fillPlotEditor(block, DEFAULT_PLOT);
  updatePlotToggle(block);
}

// Current visible range (what is actually drawn, incl. the 1:1 adjustment)
function getPlotView(block) {
  const wrap = block.querySelector('.plot-svg');
  if (wrap && wrap._view) return { ...wrap._view };
  const val = (k, d) => { const n = parseFloat(plotCtl(block, k).value); return Number.isFinite(n) ? n : d; };
  const v = {
    xmin: val('xmin', DEFAULT_PLOT.xmin), xmax: val('xmax', DEFAULT_PLOT.xmax),
    ymin: val('ymin', DEFAULT_PLOT.ymin), ymax: val('ymax', DEFAULT_PLOT.ymax)
  };
  if (v.xmin >= v.xmax || v.ymin >= v.ymax) return {
    xmin: DEFAULT_PLOT.xmin, xmax: DEFAULT_PLOT.xmax, ymin: DEFAULT_PLOT.ymin, ymax: DEFAULT_PLOT.ymax
  };
  return v;
}

function setPlotView(block, v) {
  const r = (n) => parseFloat(n.toPrecision(7));
  plotCtl(block, 'xmin').value = r(v.xmin);
  plotCtl(block, 'xmax').value = r(v.xmax);
  plotCtl(block, 'ymin').value = r(v.ymin);
  plotCtl(block, 'ymax').value = r(v.ymax);
  refreshPlot(block);
}

// factor < 1 zooms in, > 1 zooms out. The point (centerX, centerY) stays put on screen.
function zoomPlot(block, factor, centerX = null, centerY = null) {
  const v = getPlotView(block);
  const cx = centerX !== null ? centerX : (v.xmin + v.xmax) / 2;
  const cy = centerY !== null ? centerY : (v.ymin + v.ymax) / 2;
  const nx = (v.xmax - v.xmin) * factor, ny = (v.ymax - v.ymin) * factor;
  if (nx < 1e-6 || ny < 1e-6 || nx > 1e6 || ny > 1e6) return;
  const fx = (cx - v.xmin) / (v.xmax - v.xmin), fy = (v.ymax - cy) / (v.ymax - v.ymin);
  setPlotView(block, {
    xmin: cx - fx * nx, xmax: cx - fx * nx + nx,
    ymax: cy + fy * ny, ymin: cy + fy * ny - ny
  });
  scheduleSave();
}

function resetPlotZoom(block) {
  plotCtl(block, 'xmin').value = DEFAULT_PLOT.xmin;
  plotCtl(block, 'xmax').value = DEFAULT_PLOT.xmax;
  plotCtl(block, 'ymin').value = DEFAULT_PLOT.ymin;
  plotCtl(block, 'ymax').value = DEFAULT_PLOT.ymax;
  refreshPlot(block);
  scheduleSave();
}

function handlePlotAction(block, action) {
  if (action === 'add') {
    if (!block.classList.contains('has-plot')) setBlockPlot(block, DEFAULT_PLOT);
    else { block.classList.remove('plot-collapsed'); updatePlotToggle(block); }
    plotCtl(block, 'src').focus();
  } else if (action === 'toggle') {
    block.classList.toggle('plot-collapsed');
    updatePlotToggle(block);
  } else if (action === 'remove') {
    clearBlockPlot(block);
  } else if (action === 'zoom-in') {
    zoomPlot(block, 0.75);
  } else if (action === 'zoom-out') {
    zoomPlot(block, 1.3333);
  } else if (action === 'zoom-reset') {
    resetPlotZoom(block);
  }
  scheduleSave();
}

function insertPlotLine(block, line) {
  const ta = plotCtl(block, 'src');
  const current = ta.value.replace(/\s+$/, '');
  ta.value = (current ? current + '\n' : '') + line;
  refreshPlot(block);
  scheduleSave();
}

// ============ Delegated events (buttons, inputs inside blocks) ============
function bindBlockEvents() {
  const container = $('questions');

  container.addEventListener('click', (e) => {
    const block = e.target.closest('.block');
    if (!block) return;

    // palette tab switch
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      e.preventDefault();
      const palette = tabBtn.closest('.palette');
      palette.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b === tabBtn));
      palette.querySelectorAll('[data-panel]').forEach(p =>
        p.classList.toggle('active', p.dataset.panel === tabBtn.dataset.tab));
      return;
    }

    // symbol button
    const symBtn = e.target.closest('[data-latex]');
    if (symBtn) {
      // goes into the equation line you were last in (or the first one, or a new equation)
      let mf = block._mf && block._mf.isConnected ? block._mf : block.querySelector('.part-math math-field');
      if (!mf) mf = addPart(block, { type: 'math', lines: [''], layout: 'align' }).querySelector('math-field');
      block._mf = mf;
      mf.focus();
      if (typeof mf.insert === 'function') mf.insert(symBtn.dataset.latex);
      mf.dispatchEvent(new Event('input'));
      return;
    }

    // part controls (move / remove / add or remove an equation line)
    const partBtn = e.target.closest('[data-part-action]');
    if (partBtn) {
      e.preventDefault();
      const part = partBtn.closest('.part');
      const act = partBtn.dataset.partAction;
      if (act === 'up' && part.previousElementSibling) part.parentNode.insertBefore(part, part.previousElementSibling);
      else if (act === 'down' && part.nextElementSibling) part.parentNode.insertBefore(part.nextElementSibling, part);
      else if (act === 'delete') part.remove();
      else if (act === 'add-line') {
        const rows = part.querySelectorAll('.eq-line');
        focusLater(addEqLine(part, '', rows[rows.length - 1]));
        renderMathPart(part);
      } else if (act === 'del-line') {
        const row = partBtn.closest('.eq-line');
        if (part.querySelectorAll('.eq-line').length > 1) row.remove();
        else row.querySelector('math-field').value = '';
        renderMathPart(part);
      }
      scheduleSave();
      return;
    }

    // add a text / equation part
    const addBtn = e.target.closest('[data-add-part]');
    if (addBtn) {
      const kind = addBtn.dataset.addPart;
      const part = addPart(block, kind === 'math' ? { type: 'math', lines: [''], layout: 'align' } : { type: 'text', value: '' });
      if (kind === 'math') focusLater(part.querySelector('math-field'));
      else part.querySelector('textarea').focus();
      scheduleSave();
      return;
    }

    // correct-answer star
    const star = e.target.closest('.correct-toggle');
    if (star) {
      e.preventDefault();
      star.classList.toggle('on');
      star.closest('.mcq-option').classList.toggle('is-correct', star.classList.contains('on'));
      scheduleSave();
      return;
    }

    // graph / plotter actions
    const plotBtn = e.target.closest('[data-plot-action]');
    if (plotBtn) {
      e.preventDefault();
      handlePlotAction(block, plotBtn.dataset.plotAction);
      return;
    }
    const plotIns = e.target.closest('[data-plot-insert]');
    if (plotIns) {
      insertPlotLine(block, plotIns.dataset.plotInsert);
      return;
    }

    // remove image
    const rmImg = e.target.closest('.remove-image');
    if (rmImg) {
      clearBlockImage(block);
      scheduleSave();
      return;
    }

    // block action buttons
    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      const action = actionBtn.dataset.action;
      if (action === 'up' && block.previousElementSibling) {
        block.parentNode.insertBefore(block, block.previousElementSibling);
        renumberAll();
        scheduleSave();
      } else if (action === 'down' && block.nextElementSibling) {
        block.parentNode.insertBefore(block.nextElementSibling, block);
        renumberAll();
        scheduleSave();
      } else if (action === 'duplicate') {
        const data = serializeBlock(block);
        createBlock(block.dataset.type, data, block);
      } else if (action === 'delete') {
        block.remove();
        renumberAll();
        updateTotalMarks();
        scheduleSave();
      }
    }
  });

  container.addEventListener('input', (e) => {
    const block = e.target.closest('.block');
    if (!block) return;

    if (e.target.classList.contains('plot-caption')) {
      block.querySelector('.plot-caption-print').textContent = e.target.value;
      scheduleSave();
      return;
    }
    if (e.target.closest('.plot-editor')) {
      refreshPlot(block);
      scheduleSave();
      return;
    }

    if (e.target.tagName === 'TEXTAREA') {
      const part = e.target.closest('.part-text');
      if (part) {
        renderTextPart(part);
        autoGrow(e.target);
      }
      scheduleSave();
    } else if (e.target.matches && e.target.matches('[data-tstyle], [data-talign]')) {
      const part = e.target.closest('.part-text');
      setTextFormat(part, part.querySelector('[data-tstyle]').value, part.querySelector('[data-talign]').value);
      scheduleSave();
    } else if (e.target.matches && e.target.matches('[data-layout]')) {
      renderMathPart(e.target.closest('.part-math'));
      scheduleSave();
    } else if (e.target.classList.contains('marks')) {
      syncMarksPrint(block);
      updateTotalMarks();
      scheduleSave();
    } else if (e.target.classList.contains('caption')) {
      block.querySelector('.caption-print').textContent = e.target.value;
      scheduleSave();
    } else if (e.target.matches('input[data-opt]')) {
      scheduleSave();
    }
  });

  // remember which equation line was used last, so palette buttons know where to insert
  container.addEventListener('focusin', (e) => {
    const mf = e.target.closest && e.target.closest('math-field');
    const block = mf && mf.closest('.block');
    if (block) block._mf = mf;
  });

  container.addEventListener('change', (e) => {
    const block = e.target.closest('.block');
    if (!block) return;

    if (e.target.matches('[data-image-input]') && e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      e.target.value = '';
      const reader = new FileReader();
      reader.onload = (evt) => {
        shrinkImage(evt.target.result, file.type, (src) => {
          setBlockImage(block, src, '');
          scheduleSave();
        });
      };
      reader.readAsDataURL(file);
    }
  });
}


// ============ Graph interaction: drag to pan, two-finger pinch to zoom ============
// Uses Pointer Events, so one code path covers mouse, touch and pen.
function bindPlotInteraction() {
  const container = $('questions');
  const pointers = new Map();   // pointerId -> {x, y}
  let g = null;                 // active gesture
  let raf = 0, moved = false;

  const centroid = () => {
    const ps = [...pointers.values()];
    return {
      x: ps.reduce((s, p) => s + p.x, 0) / ps.length,
      y: ps.reduce((s, p) => s + p.y, 0) / ps.length,
      d: ps.length > 1 ? Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) : 0
    };
  };

  // (Re)start measuring from the current state: called when a finger is added or lifted
  const rebase = () => {
    const svg = g.wrap.querySelector('svg');
    if (!svg) { g = null; return; }
    const c = centroid();
    g.rect = svg.getBoundingClientRect();
    g.view = getPlotView(g.block);
    g.start = c;
  };

  const apply = () => {
    raf = 0;
    if (!g) return;
    const { rect, view: v, start } = g;
    if (!rect.width || !rect.height) return;
    const c = centroid();

    let s = 1;
    if (pointers.size > 1 && start.d > 0 && c.d > 0) s = start.d / c.d;

    const spanX = (v.xmax - v.xmin) * s, spanY = (v.ymax - v.ymin) * s;
    if (spanX < 1e-6 || spanY < 1e-6 || spanX > 1e6 || spanY > 1e6) return;

    // graph point that was under the gesture's start position...
    const f0x = (start.x - rect.left) / rect.width, f0y = (start.y - rect.top) / rect.height;
    const px = v.xmin + f0x * (v.xmax - v.xmin);
    const py = v.ymax - f0y * (v.ymax - v.ymin);
    // ...must now sit under the current position
    const fx = (c.x - rect.left) / rect.width, fy = (c.y - rect.top) / rect.height;
    const xmin = px - fx * spanX, ymax = py + fy * spanY;
    setPlotView(g.block, { xmin, xmax: xmin + spanX, ymax, ymin: ymax - spanY });
    moved = true;
  };

  container.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const wrap = e.target.closest && e.target.closest('.plot-svg');
    if (!wrap || !e.target.closest('svg')) return;
    if (g && g.wrap !== wrap) return;
    if (pointers.size >= 2) return;

    e.preventDefault();
    try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!g) {
      g = { wrap, block: wrap.closest('.block') };
      wrap.classList.add('dragging');
      moved = false;
    }
    rebase();
  });

  container.addEventListener('pointermove', (e) => {
    if (!g || !pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!raf) raf = requestAnimationFrame(apply);
  });

  const release = (e) => {
    if (!g || !pointers.has(e.pointerId)) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; apply(); }
    pointers.delete(e.pointerId);
    if (pointers.size) { rebase(); return; }   // one finger left: keep panning with it
    g.wrap.classList.remove('dragging');
    g = null;
    if (moved) scheduleSave();
  };
  container.addEventListener('pointerup', release);
  container.addEventListener('pointercancel', release);

  // stop the browser's native image/SVG drag ghost from starting
  container.addEventListener('dragstart', (e) => {
    if (e.target.closest && e.target.closest('.plot-svg')) e.preventDefault();
  });
}

// ============ Drag and Drop ============
function bindDragAndDrop() {
  const container = $('questions');

  // Make a block draggable only while its handle is pressed. (Keeping it always
  // draggable breaks text selection in inputs on Firefox, and the old check for
  // the handle in dragstart never matched, so reordering never worked.)
  const armDrag = (e) => {
    const handle = e.target.closest && e.target.closest('.drag-handle');
    const block = handle && handle.closest('.block');
    if (block) block.draggable = true;
  };
  const disarmDrag = () => {
    container.querySelectorAll('.block[draggable="true"]').forEach(b => { b.draggable = false; });
  };
  container.addEventListener('mousedown', armDrag);
  window.addEventListener('mouseup', disarmDrag);

  container.addEventListener('dragstart', (e) => {
    const block = e.target;
    if (!block || !block.classList || !block.classList.contains('block')) {
      e.preventDefault();
      return;
    }
    dragged = block;
    block.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', block.id); } catch (err) {} // Firefox needs data
  });

  container.addEventListener('dragend', (e) => {
    const block = e.target.closest('.block');
    if (block) block.classList.remove('dragging');
    dragged = null;
    disarmDrag();
    renumberAll();
    scheduleSave();
  });

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const targetBlock = e.target.closest('.block');
    if (targetBlock && targetBlock !== dragged && dragged) {
      const rect = targetBlock.getBoundingClientRect();
      const next = (e.clientY - rect.top) / (rect.bottom - rect.top) > 0.5;
      container.insertBefore(dragged, next ? targetBlock.nextSibling : targetBlock);
    }
  });
}

// ============ Numbering & Total Marks ============
function updateEmptyState() {
  $('emptyState').hidden = document.querySelectorAll('#questions .block').length > 0;
}

function renumberAll() {
  const blocks = document.querySelectorAll('#questions .block');
  updateEmptyState();
  const mode = $('numberingMode').value;
  document.body.dataset.numbering = mode;

  let n = 0;
  blocks.forEach((block) => {
    const labelEl = block.querySelector('.label');
    if (['note', 'section'].includes(block.dataset.type)) { labelEl.textContent = ''; return; }   // free writing: no number
    const index = n++;
    if (mode === 'none') {
      labelEl.textContent = '';
      return;
    }
    let numStr = (index + 1).toString();
    if (mode === 'roman') numStr = toRoman(index + 1) + '.';
    else if (mode === 'alpha') numStr = toAlpha(index + 1, ALPHABETS[currentLang]) + ')';
    else numStr = localNum(index + 1) + '.';
    labelEl.textContent = numStr;
  });
  updateSubtotals();
}

function toRoman(num) {
  const lookup = { m: 1000, cm: 900, d: 500, cd: 400, c: 100, xc: 90, l: 50, xl: 40, x: 10, ix: 9, v: 5, iv: 4, i: 1 };
  let roman = '';
  for (let i in lookup) {
    while (num >= lookup[i]) { roman += i; num -= lookup[i]; }
  }
  return roman;
}

function toAlpha(num, letters = 'abcdefghijklmnopqrstuvwxyz') {
  let alpha = '';
  while (num > 0) {
    alpha = letters[(num - 1) % letters.length] + alpha;
    num = Math.floor((num - 1) / letters.length);
  }
  return alpha;
}

function updateTotalMarks() {
  let total = 0;
  document.querySelectorAll('#questions .block:not([data-type="note"]) .marks').forEach(input => {
    const val = parseFloat(input.value);
    if (!isNaN(val)) total += val;
  });
  $('totalMarks').textContent = localNum(total);
  $('totalMarksRow').hidden = total === 0;
  updateSubtotals();
}

// ============ Serialization & Persistence ============
function serializeBlock(block) {
  const isMCQ = block.dataset.type === 'mcq';
  const data = {
    type: block.dataset.type,
    parts: [...block.querySelectorAll('.parts > .part')].map((p) => p.classList.contains('part-math')
      ? { type: 'math', layout: p.querySelector('[data-layout]').value, lines: [...p.querySelectorAll('math-field')].map(getLatex) }
      : { type: 'text', value: p.querySelector('textarea').value, style: p.dataset.style || 'p', align: p.dataset.align || 'left' }),
    marks: block.querySelector('.marks').value
  };

  if (isMCQ) {
    data.options = [...block.querySelectorAll('input[data-opt]')].map(input => input.value);
    data.correct = [...block.querySelectorAll('.correct-toggle')]
      .map((t, idx) => (t.classList.contains('on') ? idx : null))
      .filter(v => v !== null);
  }

  if (block.dataset.imageSrc) {
    data.image = {
      src: block.dataset.imageSrc,
      caption: block.querySelector('input.caption').value
    };
  }
  if (block.classList.contains('has-plot')) data.plot = readPlotConfig(block);
  return extendData(block, data);
}

function serializeDocument() {
  return {
    version: 1,
    title: $('docTitle').value,
    subtitle: $('docSubtitle').value,
    numberingMode: $('numberingMode').value,
    blocks: [...document.querySelectorAll('#questions .block')].map(serializeBlock)
  };
}

function loadDocument(data) {
  restoring = true;
  try {
    $('questions').innerHTML = '';
    $('docTitle').value = data.title || '';
    $('docSubtitle').value = data.subtitle || '';
    if (data.numberingMode) $('numberingMode').value = data.numberingMode;

    if (Array.isArray(data.blocks)) {
      data.blocks.forEach((b) => {
        try { createBlock(b.type || 'q', b); }
        catch (err) { console.error('Skipped a block that could not be loaded:', err); }
      });
    }
    renumberAll();
    updateTotalMarks();
  } finally {
    restoring = false;      // even if something above throws, history keeps working
  }
}

function scheduleSave() {
  const badge = $('savedBadge');
  if (badge) badge.classList.remove('show');

  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const ok = saveToStorage();
    if (badge) {
      badge.dataset.i18n = ok ? 'saved' : 'save.failed';   // survives a language change
      badge.textContent = t(badge.dataset.i18n);
      badge.classList.toggle('error', !ok);
      badge.classList.add('show');
    }
  }, 400);

  if (!restoring) {
    clearTimeout(historyTimer);
    historyTimer = setTimeout(() => pushHistory(), 500);
  }
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeDocument()));
    return true;
  } catch (e) {
    console.error('Storage quota exceeded or error saving:', e);
    return false;
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    loadDocument(data);
    return true;
  } catch (e) {
    console.error('Error loading state:', e);
    return false;
  }
}

function clearAll() {
  if (confirm(t('confirm.clear'))) {
    clearTimeout(historyTimer);
    pushHistory();          // record the latest typing so undo restores it
    $('questions').innerHTML = '';
    $('docTitle').value = '';
    $('docSubtitle').value = '';
    updateEmptyState();
    updateTotalMarks();
    scheduleSave();
    clearTimeout(historyTimer);
    pushHistory(true);      // Clear is undoable on purpose: Ctrl+Z brings the document back
  }
}

// ============ Import / Export ============
function exportJSON() {
  const data = JSON.stringify(serializeDocument(), null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = (($('docTitle').value.trim() || 'math_document').replace(/[\\/:*?"<>|]+/g, '_')) + '.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importJSON(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const data = JSON.parse(evt.target.result);
      if (!data || !Array.isArray(data.blocks)) throw new Error('Not a Math Writer document');
      loadDocument(data);
      pushHistory(true);
      scheduleSave();
    } catch (err) {
      alert(t('err.json'));
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// ============ History (Undo / Redo) ============
function pushHistory(force = false) {
  if (restoring) return;
  const snap = JSON.stringify(serializeDocument());
  if (!force && docHistory.stack[docHistory.index] === snap) return;

  docHistory.stack = docHistory.stack.slice(0, docHistory.index + 1);
  docHistory.stack.push(snap);
  if (docHistory.stack.length > docHistory.limit) docHistory.stack.shift();
  else docHistory.index++;
  updateUndoRedoButtons();
}

// Before stepping through history: record any edit still waiting in the 500 ms debounce
// (otherwise a quick Ctrl+Z would skip it) and let go of the focused field, since every
// block is rebuilt from JSON and the old elements disappear.
function settleBeforeHistory() {
  clearTimeout(historyTimer);
  pushHistory();
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
}

function undo() {
  settleBeforeHistory();
  if (docHistory.index > 0) {
    docHistory.index--;
    loadDocument(JSON.parse(docHistory.stack[docHistory.index]));
    updateUndoRedoButtons();
    scheduleSave();
  }
}

function redo() {
  settleBeforeHistory();
  if (docHistory.index < docHistory.stack.length - 1) {
    docHistory.index++;
    loadDocument(JSON.parse(docHistory.stack[docHistory.index]));
    updateUndoRedoButtons();
    scheduleSave();
  }
}

function updateUndoRedoButtons() {
  $('btnUndo').disabled = docHistory.index <= 0;
  $('btnRedo').disabled = docHistory.index >= docHistory.stack.length - 1;
}

// ============ Keyboard Shortcuts ============
// ============ Language ============
function buildLangSelect() {
  const sel = $('langSelect');
  sel.innerHTML = LANGS.map(([code, name]) => `<option value="${code}">${escHTML(name)}</option>`).join('');
  sel.value = currentLang;
}

// Titles that mention a shortcut (they differ on Mac, so they are filled in here)
function refreshDynamicLabels() {
  $('btnUndo').title = `${t('undo')} (${MOD}+Z)`;
  $('btnRedo').title = `${t('redo')} (${MOD}+Shift+Z)`;
  $('btnTheme').title = `${t('theme')} (${ALT}+D)`;
  $('btnShortcuts').title = `${t('sc.title')} (?)`;
  const sample = (a) => a.join(' ');
  const mode = $('numberingMode').options;
  mode[0].textContent = sample([1, 2, 3].map((n) => localNum(n) + '.'));
  mode[2].textContent = sample([1, 2, 3].map((n) => toAlpha(n, ALPHABETS[currentLang]) + ')'));
}

// Switch language: texts of the page change at once, and every block is rebuilt
// from its own data so the labels inside the blocks change too.
function changeLanguage(code) {
  const snapshot = serializeDocument();
  setLang(code);
  refreshDynamicLabels();
  loadDocument(snapshot);
  $('langSelect').value = currentLang;
}

// ============ Keyboard shortcuts dialog ============
let scOpener = null;

function shortcutsHTML() {
  const kb = (...keys) => keys.map(k => `<kbd>${escHTML(k)}</kbd>`).join('<span class="plus">+</span>');
  const or = (a, b) => `${a}<span class="or">/</span>${b}`;
  const groups = [
    ['sc.g.general', [
      [or(kb(MOD, 'Z'), kb(MOD, 'Shift', 'Z')), `${t('undo')} / ${t('redo')}`],
      [or(kb(ALT, 'Z'), kb(ALT, 'Shift', 'Z')), t('sc.undoany')],
      [kb(MOD, 'S'), `${t('export')} (.json)`],
      [kb(ALT, 'V'), t('sc.preview')],
      [kb(ALT, 'D'), t('sc.dark')],
      [or(kb('?'), kb(ALT, '/')), t('sc.help')],
      [kb('Esc'), t('sc.esc')]
    ]],
    ['sc.g.blocks', [
      [or(kb(MOD, 'Enter'), kb(ALT, 'Q')), t('sc.addq')],
      [kb(ALT, 'M'), t('sc.addmcq')],
      [kb(ALT, 'N'), t('sc.addnote')],
      [kb(MOD, 'D'), t('sc.dup')],
      [kb(ALT, 'Del'), t('sc.del')],
      [or(kb(ALT, '↑'), kb(ALT, '↓')), t('sc.move')]
    ]],
    ['sc.g.writing', [
      [kb(MOD, 'B'), t('fmt.b')],
      [kb(MOD, 'I'), t('fmt.i')],
      [kb(MOD, 'U'), t('fmt.u')],
      [kb(MOD, 'Shift', 'X'), t('fmt.s')],
      [kb(ALT, 'T'), t('sc.addtext')],
      [kb(ALT, 'E'), t('sc.addeq')],
      [kb('Enter'), t('sc.newline')],
      [kb('Backspace'), t('sc.delline')],
      [or(kb('↑'), kb('↓')), t('sc.nav')],
      [kb('Enter'), t('sc.optnext')]
    ]]
  ];
  const note = t('sc.note').replace(/Ctrl|Strg/g, MOD).replace(/Alt/g, ALT);
  return groups.map(([title, rows]) =>
    `<h3>${tt(title)}</h3><table>${rows.map(([keys, label]) =>
      `<tr><td class="keys">${keys}</td><td>${escHTML(label)}</td></tr>`).join('')}</table>`
  ).join('') + `<p class="sc-note">${escHTML(note)}</p>`;
}

function openShortcuts() {
  if (!$('previewModal').hidden || !$('shortcutsModal').hidden || !$('helpModal').hidden) return;
  scOpener = document.activeElement;
  $('scBody').innerHTML = shortcutsHTML();
  document.querySelectorAll(PV_BEHIND).forEach(el => { el.inert = true; });
  $('shortcutsModal').hidden = false;
  document.body.classList.add('modal-open');
  $('scClose').focus();
}

function closeShortcuts() {
  if ($('shortcutsModal').hidden) return;
  $('shortcutsModal').hidden = true;
  document.querySelectorAll(PV_BEHIND).forEach(el => { el.inert = false; });
  document.body.classList.remove('modal-open');
  if (scOpener && scOpener.isConnected && typeof scOpener.focus === 'function') scOpener.focus();
  scOpener = null;
}

// ============ Keyboard ============
let lastBlock = null;

// true when a key press is going into a text box (so the browser's own undo / typing keys must win)
function isTextEntry(el) {
  if (!el || !el.tagName) return false;
  if (el.tagName === 'TEXTAREA' || el.tagName === 'MATH-FIELD' || el.isContentEditable) return true;
  if (el.tagName === 'INPUT') return !['checkbox', 'radio', 'button', 'file', 'range', 'color', 'submit'].includes(el.type);
  return false;
}

function currentBlock() {
  const a = document.activeElement;
  const b = a && a.closest ? a.closest('.block') : null;
  if (b) return b;
  return lastBlock && lastBlock.isConnected ? lastBlock : null;
}

function focusFirstField(block) {
  const el = block && block.querySelector('.part-text textarea, .part-math math-field');
  if (!el) return;
  if (el.tagName === 'MATH-FIELD') focusLater(el); else el.focus({ preventScroll: true });
}

// next / previous writing field in the whole document (text boxes and equation lines)
function neighborField(el, dir) {
  const fields = [...$('questions').querySelectorAll('.part-text textarea, .part-math math-field')];
  const i = fields.indexOf(el);
  return i < 0 ? null : (fields[i + dir] || null);
}

function focusField(f, dir) {
  if (f.tagName === 'MATH-FIELD') { focusLater(f, dir < 0); return; }
  f.focus();
  const p = dir < 0 ? f.value.length : 0;
  try { f.setSelectionRange(p, p); } catch (e) {}
  f.scrollIntoView({ block: 'nearest' });
}

function addPartByKey(kind) {
  const block = currentBlock() || [...document.querySelectorAll('#questions .block')].pop();
  if (!block) return;
  const a = document.activeElement;
  const after = a && a.closest ? a.closest('.part') : null;
  const part = addPart(block, kind === 'math' ? { type: 'math', lines: [''], layout: 'align' } : { type: 'text', value: '' },
    after && block.contains(after) ? after : null);
  if (kind === 'math') focusLater(part.querySelector('math-field')); else part.querySelector('textarea').focus();
  part.scrollIntoView({ block: 'nearest' });
  scheduleSave();
}

function moveBlockByKey(dir) {
  const block = currentBlock();
  if (!block) return;
  const a = document.activeElement;
  const btn = block.querySelector(`[data-action="${dir < 0 ? 'up' : 'down'}"]`);
  if (btn) btn.click();
  if (a && a.isConnected && block.contains(a)) {                  // moving a block can drop focus
    if (a.tagName === 'MATH-FIELD') focusLater(a); else a.focus({ preventScroll: true });
  }
  block.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function deleteBlockByKey() {
  const block = currentBlock();
  if (!block) return;
  const next = block.nextElementSibling || block.previousElementSibling;
  const btn = block.querySelector('[data-action="delete"]');
  if (btn) btn.click();
  lastBlock = null;
  if (next && next.classList.contains('block')) focusFirstField(next);
}

function duplicateBlockByKey() {
  const block = currentBlock();
  if (!block) return false;
  const copy = createBlock(block.dataset.type, serializeBlock(block), block);
  copy.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  focusFirstField(copy);
  return true;
}

function onGlobalKey(e) {
  if (e.isComposing || e.keyCode === 229) return;                 // typing with an IME (Bengali, Hindi ...)
  const code = e.code;                                            // layout independent: works with any keyboard language
  const mod = e.ctrlKey || e.metaKey;

  if (!$('helpModal').hidden) { if (code === 'Escape') { e.preventDefault(); closeHelp(); } return; }
  if (!$('shortcutsModal').hidden) { if (code === 'Escape') { e.preventDefault(); closeShortcuts(); } return; }
  if (!$('previewModal').hidden) {
    if (e.altKey && !mod && code === 'KeyV') { e.preventDefault(); closePreview(); }
    return;                                                       // nothing else may change the page behind the preview
  }
  if (e.ctrlKey && e.altKey) return;                              // AltGr on many keyboards: that is how people type letters

  const typing = isTextEntry(e.target);

  if (mod && !e.altKey) {
    switch (code) {
      case 'KeyZ':
        if (typing) return;                                       // let the field undo its own typing
        e.preventDefault(); if (e.shiftKey) redo(); else undo(); return;
      case 'KeyY':
        if (typing) return;
        e.preventDefault(); redo(); return;
      case 'KeyS':
        e.preventDefault(); exportJSON(); return;
      case 'KeyD':
        if (currentBlock()) { e.preventDefault(); duplicateBlockByKey(); }
        return;
      case 'Enter':
        e.preventDefault(); userAdd('q', currentBlock()); return;
    }
    return;
  }

  if (e.altKey && !mod) {
    switch (code) {
      case 'KeyZ': e.preventDefault(); if (e.shiftKey) redo(); else undo(); return;
      case 'KeyQ': e.preventDefault(); userAdd('q', currentBlock()); return;
      case 'KeyM': e.preventDefault(); userAdd('mcq', currentBlock()); return;
      case 'KeyN': e.preventDefault(); userAdd('note', currentBlock()); return;
      case 'KeyT': e.preventDefault(); addPartByKey('text'); return;
      case 'KeyE': e.preventDefault(); addPartByKey('math'); return;
      case 'ArrowUp': e.preventDefault(); moveBlockByKey(-1); return;
      case 'ArrowDown': e.preventDefault(); moveBlockByKey(1); return;
      case 'Delete': e.preventDefault(); deleteBlockByKey(); return;
      case 'KeyV': e.preventDefault(); openPreview(); return;
      case 'KeyD': e.preventDefault(); toggleTheme(); return;
      case 'Slash': e.preventDefault(); openShortcuts(); return;
    }
    return;
  }

  if (!mod && !e.altKey && !typing && e.key === '?') { e.preventDefault(); openShortcuts(); }
}

function bindKeyboardShortcuts() {
  const container = $('questions');
  container.addEventListener('focusin', (e) => {
    const b = e.target.closest && e.target.closest('.block');
    if (b) lastBlock = b;
  });
  window.addEventListener('keydown', onGlobalKey);

  // arrow keys hop between text boxes and equation lines; Enter walks through MCQ options
  container.addEventListener('keydown', (e) => {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const el = e.target;
    if (el.tagName === 'TEXTAREA' && el.closest('.part-text')) {
      const atStart = el.selectionStart === 0 && el.selectionEnd === 0;
      const atEnd = el.selectionStart === el.value.length && el.selectionEnd === el.value.length;
      const dir = e.key === 'ArrowUp' && atStart ? -1 : e.key === 'ArrowDown' && atEnd ? 1 : 0;
      const f = dir ? neighborField(el, dir) : null;
      if (f) { e.preventDefault(); focusField(f, dir); }
    } else if (el.tagName === 'INPUT' && el.matches('[data-opt]') && e.key === 'Enter') {
      e.preventDefault();
      const opts = [...el.closest('.mcq-options').querySelectorAll('input[data-opt]')];
      const next = opts[opts.indexOf(el) + 1];
      if (next) next.focus();
    }
  });

  // phones: keep the page scrollable above MathLive's on-screen keyboard
  const vk = window.mathVirtualKeyboard;
  if (vk && vk.addEventListener) {
    vk.addEventListener('geometrychange', () => {
      try {
        const h = vk.visible ? vk.boundingRect.height : 0;
        document.body.style.paddingBottom = h ? h + 'px' : '';
        const a = document.activeElement;
        if (h && a && a.tagName === 'MATH-FIELD') a.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } catch (err) {}
    });
  }
}

// ============ PDF preview ============
// A4 at 96 dpi, with the same 16mm / 15mm page margins print.css asks for.
const PV = { W: 794, H: 1123, MX: 56.7, MY: 60.5 };
const pv = { scale: 1, fit: true, height: PV.H };

function bindPreview() {
  $('pvClose').addEventListener('click', closePreview);
  $('pvPrint').addEventListener('click', printDocument);
  $('pvMode').addEventListener('change', () => {
    $('printMode').value = $('pvMode').value;
    renderPreview();
  });
  $('pvZoomIn').addEventListener('click', () => { pv.fit = false; pv.scale = Math.min(2, pv.scale + 0.1); applyPreviewScale(); });
  $('pvZoomOut').addEventListener('click', () => { pv.fit = false; pv.scale = Math.max(0.3, pv.scale - 0.1); applyPreviewScale(); });
  $('pvFit').addEventListener('click', () => { pv.fit = true; applyPreviewScale(); });
  window.addEventListener('resize', () => { if (!$('previewModal').hidden && pv.fit) applyPreviewScale(); });
  window.addEventListener('keydown', (e) => {
    if ($('previewModal').hidden) return;
    if (e.key === 'Escape') closePreview();
    if (e.key === 'Tab') {                                  // keep Tab inside the dialog
      const f = [...$('previewModal').querySelectorAll('button, select')].filter(el => !el.disabled && el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!$('previewModal').contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  });
}

let pvOpener = null;
const PV_BEHIND = '.app-header, .toolbar, main';

function openPreview() {
  const modal = $('previewModal');
  pvOpener = document.activeElement;
  document.querySelectorAll(PV_BEHIND).forEach(el => { el.inert = true; });   // keeps focus inside the dialog
  modal.hidden = false;
  document.body.classList.add('modal-open');
  $('pvMode').value = $('printMode').value;
  pv.fit = true;
  renderPreview();
  $('pvClose').focus();
}

function closePreview() {
  const modal = $('previewModal');
  if (modal.hidden) return;
  modal.hidden = true;
  document.querySelectorAll(PV_BEHIND).forEach(el => { el.inert = false; });
  document.body.classList.remove('modal-open');
  if (pvOpener && pvOpener.isConnected && typeof pvOpener.focus === 'function') pvOpener.focus();
  pvOpener = null;
  $('pvFrame').removeAttribute('srcdoc');
}

function buildPreviewHTML() {
  preparePrint();                                   // fills the print mirrors + answer key
  const clone = $('app').cloneNode(true);
  clone.querySelectorAll('math-field, textarea, .no-print, .modal').forEach(n => n.remove());
  clone.querySelectorAll('[data-image-src]').forEach(n => n.removeAttribute('data-image-src'));
  const gap = getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#d7dbe2';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<base href="${escHTML(document.baseURI)}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="print.css">
<style>
  html, body { margin: 0; background: #fff; overflow: hidden; }
  #paper { position: relative; box-sizing: border-box; width: ${PV.W}px; min-height: ${PV.H}px;
           padding: ${PV.MY}px ${PV.MX}px; background: #fff; }
  .pv-band { position: absolute; left: 0; right: 0; height: 14px; background: ${gap};
             box-shadow: inset 0 1px 0 rgba(0,0,0,.12), inset 0 -1px 0 rgba(0,0,0,.12); }
  .pv-label { position: absolute; left: 0; right: 0; text-align: center; font: 11px system-ui, sans-serif; color: #8a93a5; }
</style></head>
<body data-numbering="${escHTML($('numberingMode').value)}" data-print="${escHTML($('printMode').value)}">
<div id="paper">${clone.outerHTML}</div></body></html>`;
}

let pvToken = 0;
function renderPreview() {
  const frame = $('pvFrame');
  const token = ++pvToken;                       // a newer render makes older ones stop
  $('pvInfo').textContent = t('pv.building');
  frame.onload = async () => {
    const doc = frame.contentDocument;
    if (!doc || !doc.getElementById('paper')) return;
    try { await doc.fonts.ready; } catch (e) {}
    // wait for images, but never hang on a slow or broken one
    await Promise.race([
      Promise.all([...doc.images].map(img => (img.complete ? 0 : new Promise(r => { img.onload = img.onerror = r; })))),
      new Promise(r => setTimeout(r, 5000))
    ]);
    if (token !== pvToken || $('previewModal').hidden) return;
    const pages = paginatePreview(doc);
    $('pvInfo').textContent = t(pages === 1 ? 'pv.pages.one' : 'pv.pages.other', { n: localNum(pages) });
    applyPreviewScale();
  };
  frame.srcdoc = buildPreviewHTML();
}

// Mimics the printer: items never start in the bottom margin, and ones that don't fit
// the rest of a page move to the next page (the real print uses break-inside: avoid).
function paginatePreview(doc) {
  const paper = doc.getElementById('paper');
  paper.querySelectorAll('.pv-band, .pv-label').forEach(n => n.remove());
  const items = [...doc.querySelectorAll([
    '#app > .doc-header',
    '#questions > .block:not([data-type="note"])',
    '#questions > .block[data-type="note"] > .parts > .part',     // notes can run over several pages
    '#questions > .block[data-type="note"] > .image-figure.has-image',
    '#questions > .block[data-type="note"] > .plot-figure',
    '#answerKey'].join(','))];
  items.forEach(el => { el.style.marginTop = ''; });
  paper.style.height = '';

  const room = PV.H - 2 * PV.MY;
  const top = (el) => el.getBoundingClientRect().top - paper.getBoundingClientRect().top;
  let bottom = PV.MY;
  items.forEach((el) => {
    if (!el.getClientRects().length) return;            // not shown in this print mode
    const y = top(el), h = el.offsetHeight;
    const k = Math.floor(y / PV.H);
    if (y + h > k * PV.H + PV.H - PV.MY + 0.5 && h <= room) {
      const target = (k + 1) * PV.H + PV.MY;
      let m = 0;
      for (let i = 0; i < 4; i++) {                     // adjacent margins collapse, so nudge until it lands
        const diff = target - top(el);
        if (Math.abs(diff) < 0.5) break;
        m += diff;
        el.style.marginTop = m + 'px';
      }
    }
    bottom = top(el) + el.offsetHeight;
  });

  const pages = Math.max(1, Math.ceil((bottom + PV.MY) / PV.H));
  paper.style.height = pages * PV.H + 'px';
  for (let k = 1; k <= pages; k++) {
    if (k < pages) {
      const band = doc.createElement('div');
      band.className = 'pv-band';
      band.style.top = (k * PV.H - 7) + 'px';
      paper.appendChild(band);
    }
    const label = doc.createElement('div');
    label.className = 'pv-label';
    label.style.top = (k * PV.H - 34) + 'px';
    label.textContent = t('pv.pagelabel', { k: localNum(k), n: localNum(pages) });
    paper.appendChild(label);
  }
  pv.height = pages * PV.H;
  return pages;
}

function applyPreviewScale() {
  if (pv.fit) pv.scale = Math.min(1, Math.max(0.3, ($('pvScroll').clientWidth - 24) / PV.W));
  $('pvStage').style.width = PV.W * pv.scale + 'px';
  $('pvStage').style.height = pv.height * pv.scale + 'px';
  const frame = $('pvFrame');
  frame.style.height = pv.height + 'px';
  frame.style.transform = `scale(${pv.scale})`;
  $('pvFit').textContent = Math.round(pv.scale * 100) + '%';
}
