// ============ In-app help (the user guide, English) ============
const HELP = [
  ['Getting started', ['Changes save automatically in this browser.',
    'Give the document a title and optional subtitle. If questions have marks, the total is added up for you.',
    'Choose numbering (1. / i. / a) / none), language and light or dark mode from the top bars.',
    'Reorder by dragging the ⠿ handle, or use ↑ ↓ (best on touch screens).']],
  ['Blocks', ['Question: numbered, optional marks, with text, equations, images and graphs.',
    'MCQ: options A–D. Click ★ to mark a correct answer.',
    'Notes: free writing with no number or marks. Long notes run across pages.',
    'Block buttons move (↑ ↓), duplicate (⧉) or delete (🗑).']],
  ['Text', ['Pick Paragraph, Heading, Subheading or Remark, and an alignment.',
    'Inline math: $x^2 + 1$. Display math: $$\\int_0^1 x\\,dx$$',
    'Select words, then use the buttons: bold, italic, underline, strikethrough, highlight, superscript, subscript, lists and colour.',
    '__underline__, ~~strike~~, ==highlight==, x^2^, H~2~O, [red:word], and start a line with - for a bullet.',
    '**bold**, *italic*, and \\$ for a real dollar sign.']],
  ['Equations', ['Enter adds a line (inside a matrix it works as usual). Backspace on an empty line removes it.',
    'Layout: Align at =, Centered or Left-aligned.',
    'Type a name and ( for a template: vec( abs( norm( sqrt( cbrt( hat( bar( floor( ceil(. Type ) to step out.',
    'Open Σ Math symbols for Basic, Greek, Calculus, Sets, Matrices and Geometry.']],
  ['Images', ['Click Image to upload. Wide photos are scaled to 1400px. Add a caption or remove the image.']],
  ['Graphs', ['Click Graph, then set axis ranges, grid, 1:1 scale and size.',
    'Drag to pan, pinch to zoom, or use 🔍+ 🔍− and Reset. One item per line:',
    'y = sin(x) — curve (sqrt, cbrt, abs, ln, log, exp, floor, ceil, sign, trig, pi, e)',
    'x = 2 — vertical line', 'point (1, 2) A — labelled point',
    'vec (0,0) (3,2) v — vector (one point starts at the origin)',
    'line (0,0) (3,4) — segment; 3+ points make a polyline',
    'poly (0,0) (4,0) (0,3) — polygon; add | labels for A, B, C',
    'circle (0,0) 3 — center and radius', 'shade x^2/4, 0, 3 — area under a curve',
    'text (1,1) your words — text label', '(3cos(t), 2sin(t)) — ellipse, t from 0 to 2pi', 'r = 2cos(theta) — polar curve', 'shade between x, x^2, 0, 1 — area between curves', 'y > x + 1 — region above or below', 'tangent x^2/4, 2 — tangent line at x = 2', 'intercepts x^2 - 4 | labels — axis crossings', 'xlabel Time (s) — also ylabel', '# or // — comment',
    'Style after a |, e.g. y = cos(x) | red dashed']],
  ['Printing and PDF', ['Question paper hides answers; With answers marked shows them; Answer key only lists them.',
    'Preview (Alt+V) shows estimated A4 page breaks.',
    'In the print dialog choose “Save as PDF” and turn off “Headers and footers”.']],
  ['Saving and history', ['Export (Ctrl+S) downloads a .json file with everything; Import loads it again.',
    'Undo and redo keep up to 100 steps. Clear can be undone.',
    'All keyboard shortcuts: press ? or Alt+/ (close this help first).']]
];

let helpOpener = null;

function openHelp() {
  if (!$('previewModal').hidden || !$('shortcutsModal').hidden || !$('helpModal').hidden) return;
  helpOpener = document.activeElement;
  $('helpBody').innerHTML = HELP.map(([title, lines], i) =>
    `<details${i ? '' : ' open'}><summary>${escHTML(title)}</summary><ul>${lines.map((l) =>
      `<li>${escHTML(l.replace(/Ctrl/g, MOD).replace(/Alt/g, ALT))}</li>`).join('')}</ul></details>`).join('');
  document.querySelectorAll(PV_BEHIND).forEach((el) => { el.inert = true; });
  $('helpModal').hidden = false;
  document.body.classList.add('modal-open');
  $('helpClose').focus();
}

function closeHelp() {
  if ($('helpModal').hidden) return;
  $('helpModal').hidden = true;
  document.querySelectorAll(PV_BEHIND).forEach((el) => { el.inert = false; });
  document.body.classList.remove('modal-open');
  if (helpOpener && helpOpener.isConnected) helpOpener.focus();
  helpOpener = null;
}

window.addEventListener('DOMContentLoaded', () => {
  $('btnHelp').addEventListener('click', openHelp);
  $('helpClose').addEventListener('click', closeHelp);
  $('helpModal').addEventListener('click', (e) => { if (e.target === $('helpModal')) closeHelp(); });
});
