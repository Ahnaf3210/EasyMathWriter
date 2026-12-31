// ============ Text formatting: toolbar, shortcuts and rendering ============
const FMT_MARKS = { b: '**', i: '*', u: '__', s: '~~', h: '==', sup: '^', sub: '~' };

function formatBarHTML() {
  const btn = (k, label, key = '') =>
    `<button type="button" data-fmt="${k}" title="${tt('fmt.' + k)}${key ? ` (${MOD}+${key})` : ''}" aria-label="${tt('fmt.' + k)}">${label}</button>`;
  return `<div class="fmt-bar no-print">
    ${btn('b', '<b>B</b>', 'B')}${btn('i', '<i>I</i>', 'I')}${btn('u', '<u>U</u>', 'U')}${btn('s', '<s>S</s>', 'Shift+X')}
    ${btn('h', '<mark>ab</mark>')}${btn('sup', 'x<sup>2</sup>')}${btn('sub', 'x<sub>2</sub>')}
    ${btn('list', '•≡')}${btn('num', '1.≡')}
    ${['red', 'blue', 'green'].map((c) => `<button type="button" data-fmt="${c}" class="fmt-${c}" title="${tt('fmt.color')}" aria-label="${tt('fmt.color')}: ${c}">A</button>`).join('')}
    ${btn('clear', 'T✕')}
  </div>`;
}

// $math$ is set aside first, so formatting can wrap around it without changing it
function richTextHTML(src) {
  const math = [];
  let text = String(src || '').replace(/\\\$/g, '\u0001')
    .replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (m, block, inline) => {
      const tex = (block !== undefined ? block : inline).replace(/\u0001/g, '\\$');
      math.push(window.katex
        ? katex.renderToString(tex, { displayMode: block !== undefined, throwOnError: false })
        : escHTML(tex));
      return `\u0002${math.length - 1}\u0003`;
    });
  // a marker only counts when it touches the words, so blanks like ______ stay as typed
  const pair = (mark, tag) => {
    const m = mark.replace(/[*^]/g, '\\$&'), c = '\\' + mark[0];
    text = text.replace(new RegExp(`(?<!${c})${m}(?=[^\\s${c}])(.*?[^\\s${c}])${m}(?!${c})`, 'g'), `<${tag}>$1</${tag}>`);
  };
  text = escHTML(text);
  text = text.replace(/^- (.*)(\n|$)/gm, '<span class="li">$1</span>');
  text = text.replace(/\*\*\*([^\s*](?:.*?[^\s*])?)\*\*\*/g, '<b><i>$1</i></b>');
  text = text.replace(/\*\*([^\s*](?:.*?[^\s*])?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^\s*](?:[^*\n]*?[^\s*])?)\*(?!\*)/g, '$1<i>$2</i>');
  pair('__', 'u'); pair('~~', 's'); pair('==', 'mark');
  text = text.replace(/\^([^\s^]+)\^/g, '<sup>$1</sup>').replace(/~([^\s~]+)~/g, '<sub>$1</sub>')
    .replace(/\[(red|blue|green):([^\]\n]+)\]/g, '<span class="c-$1">$2</span>');
  return text.replace(/\u0002(\d+)\u0003/g, (m, i) => math[i]).replace(/\u0001/g, '$');
}

// Replace a range while keeping the browser's own Ctrl+Z working
function replaceRange(ta, start, end, str) {
  ta.focus();
  ta.setSelectionRange(start, end);
  if (!document.execCommand('insertText', false, str)) {
    ta.setRangeText(str, start, end, 'end');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

function applyFormat(ta, kind) {
  const v = ta.value;
  let s = ta.selectionStart, e = ta.selectionEnd;

  if (kind === 'list' || kind === 'num' || kind === 'clear') {
    if (kind !== 'clear' || s === e) {                    // work on whole lines
      s = v.lastIndexOf('\n', s - 1) + 1;
      const nl = v.indexOf('\n', e);
      e = nl < 0 ? v.length : nl;
    }
    const lines = v.slice(s, e).split('\n');
    let out;
    if (kind === 'clear') {
      out = lines.map((l) => l.replace(/^(- |\d+\. )/, '')
        .replace(/\[(?:red|blue|green):([^\]]*)\]/g, '$1')
        .replace(/\*\*|__|~~|==/g, '')
        .replace(/([*^~])(?=\S)([^*^~$]*?\S)\1/g, '$2'));
    } else {
      const re = kind === 'list' ? /^- / : /^\d+\. /;
      const on = lines.every((l) => re.test(l));
      out = lines.map((l, i) => {
        const bare = l.replace(/^(- |\d+\. )/, '');
        return on ? bare : (kind === 'list' ? '- ' : `${i + 1}. `) + bare;
      });
    }
    replaceRange(ta, s, e, out.join('\n'));
    return;
  }

  const open = FMT_MARKS[kind] || `[${kind}:`;
  const close = FMT_MARKS[kind] || ']';
  while (s < e && /\s/.test(v[s])) s++;                   // keep spaces outside the marks
  while (e > s && /\s/.test(v[e - 1])) e--;
  const sel = v.slice(s, e);
  // a lone * beside ** belongs to bold, not italic
  const single = (i) => kind !== 'i' || v[i - 1] !== '*' || v[i - 2] === '*';

  if (v.slice(s - open.length, s) === open && v.slice(e, e + close.length) === close && single(s)) {
    replaceRange(ta, s - open.length, e + close.length, sel);        // already on: turn off
    ta.setSelectionRange(s - open.length, e - open.length);
    return;
  }
  // formatting works line by line; skip a leading "- " or "1. "
  const out = sel.split('\n').map((l) => l.replace(/^(\s*(?:- |\d+\. )?)(.*?)(\s*)$/,
    (m, pre, body, post) => (body ? pre + open + body + close + post : m))).join('\n') || open + close;
  replaceRange(ta, s, e, out);
  if (!sel.includes('\n')) ta.setSelectionRange(s + open.length, s + open.length + sel.length);
}

window.addEventListener('DOMContentLoaded', () => {
  const box = document.getElementById('questions');
  // pressing a button must not steal the selection (or close the phone keyboard)
  box.addEventListener('mousedown', (e) => { if (e.target.closest('[data-fmt]')) e.preventDefault(); });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fmt]');
    if (b) applyFormat(b.closest('.part').querySelector('textarea'), b.dataset.fmt);
  });
  box.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || !e.target.matches('.part-text textarea')) return;
    const kind = e.shiftKey ? (e.code === 'KeyX' && 's') : { KeyB: 'b', KeyI: 'i', KeyU: 'u' }[e.code];
    if (kind) { e.preventDefault(); applyFormat(e.target, kind); }
  });
});
