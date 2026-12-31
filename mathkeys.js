// ============ Equation typing shortcuts + phone math keyboard ============
// Type a name followed by "(" to get a template, and ")" to step out of it.
const MATH_FUNCS = {
  vec: '\\vec{#?}',
  abs: '\\left|#?\\right|',
  norm: '\\left\\Vert#?\\right\\Vert',
  sqrt: '\\sqrt{#?}',
  cbrt: '\\sqrt[3]{#?}',
  hat: '\\hat{#?}',
  bar: '\\overline{#?}',
  floor: '\\left\\lfloor#?\\right\\rfloor',
  ceil: '\\left\\lceil#?\\right\\rceil'
};

// The name (vec, abs ...) written just before the cursor, if any
function funcBeforeCursor(mf) {
  const end = mf.position;
  return Object.keys(MATH_FUNCS).find((name) =>
    end >= name.length && mf.getValue(end - name.length, end, 'latex') === name);
}

function setupMathKeys(mf) {
  // Keep the names as plain letters until "(" is typed. Without this, MathLive turns
  // "sqrt" into a root too early, and the "or" inside "floor" / "norm" into a symbol.
  try {
    const own = { ...mf.inlineShortcuts };
    Object.keys(MATH_FUNCS).forEach((name) => { own[name] = name; });
    mf.inlineShortcuts = own;
  } catch (e) {}

  // For each template still waiting for its ")": how much of the equation lies after it.
  // That number stays the same while typing inside, so it shows when the cursor is out.
  const open = [];
  const after = () => mf.lastOffset - mf.position;
  mf.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === '(') {
      const name = funcBeforeCursor(mf);
      if (!name) {                       // an ordinary bracket inside a template
        if (open.length) open[open.length - 1].brackets++;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      for (let i = 0; i < name.length; i++) mf.executeCommand('deleteBackward');
      open.push({ end: after(), brackets: 0 });
      mf.insert(MATH_FUNCS[name], { selectionMode: 'placeholder' });
      mf.dispatchEvent(new Event('input'));
    } else if (e.key === ')' && open.length) {
      const top = open[open.length - 1];
      if (top.brackets > 0) { top.brackets--; return; }   // close that bracket first
      e.preventDefault();
      e.stopPropagation();
      const { end } = open.pop();
      // may need several steps, e.g. when the cursor is still up in an exponent
      for (let i = 0; i < 8 && after() > end; i++) mf.executeCommand('moveAfterParent');
    }
  }, true);
  mf.addEventListener('blur', () => { open.length = 0; });
}

// ---- an exam-friendly first tab for the on-screen keyboard ----
function setupMathKeyboard() {
  const vk = window.mathVirtualKeyboard;
  if (!vk) return;
  const key = (latex, insert) => ({ latex, insert: insert || latex });
  const tpl = (latex) => ({ latex, insert: latex });
  const main = {
    label: '123',
    tooltip: 'Numbers and common math',
    rows: [
      ['x', 'y', tpl('#@^{2}'), tpl('#@^{#?}'), '[separator-5]', '7', '8', '9', key('\\div'), '[backspace]'],
      [tpl('\\frac{#@}{#?}'), tpl('\\sqrt{#0}'), tpl('\\left|#0\\right|'), tpl('\\vec{#0}'), '[separator-5]', '4', '5', '6', key('\\times'), '='],
      [key('\\sin'), key('\\cos'), key('\\tan'), key('\\pi'), '[separator-5]', '1', '2', '3', '-', '+'],
      ['(', ')', key('\\theta'), tpl('#@_{#?}'), '[separator-5]', '0', '.', '[left]', '[right]', '[return]']
    ]
  };
  vk.layouts = [main, 'symbols', 'alphabetic', 'greek'];
}
window.addEventListener('DOMContentLoaded', setupMathKeyboard);
