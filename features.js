// ============ Sections, solutions, answer lines, shuffle ============
function extendBlock(block, data) {
  const parts = block.querySelector('.parts');
  if (block.dataset.type === 'section') {
    block.querySelector('.type-tag').textContent = 'Section';
    parts.insertAdjacentHTML('afterend', '<div class="subtotal"></div>');
    return;
  }
  if (block.dataset.type === 'note') return;
  block.querySelector('.block-tools').insertAdjacentHTML('beforebegin', `
    <div class="answer-lines"></div>
    <div class="solution-print"></div>
    <details class="solution no-print"><summary>Solution / marking notes</summary>
      <textarea class="solution-src" rows="3" placeholder="Only shown in the teacher copy and answer key. Use $...$ for math."></textarea>
    </details>
    <label class="lines-wrap no-print">Blank answer lines
      <input type="number" class="lines-count" min="0" max="30" inputmode="numeric" placeholder="0"></label>`);
  block.querySelector('.solution-src').value = (data && data.solution) || '';
  block.querySelector('.lines-count').value = (data && data.answerLines) || '';
  block.querySelector('.lines-count').addEventListener('input', () => { syncExtras(block); scheduleSave(); });
  syncExtras(block);
}

function syncExtras(block) {
  const src = block.querySelector('.solution-src');
  if (!src) return;
  block.querySelector('.solution-print').innerHTML = src.value.trim() ? '<b>Solution:</b> ' + richTextHTML(src.value) : '';
  const n = Math.min(30, Math.max(0, parseInt(block.querySelector('.lines-count').value, 10) || 0));
  block.querySelector('.answer-lines').innerHTML = '<div></div>'.repeat(n);
}

function extendData(block, data) {
  const src = block.querySelector('.solution-src');
  if (src) {
    data.solution = src.value;
    data.answerLines = block.querySelector('.lines-count').value;
  }
  return data;
}

function updateSubtotals() {
  let el = null, sum = 0;
  const flush = () => { if (el) el.textContent = sum ? `Section total: ${localNum(sum)}` : ''; };
  document.querySelectorAll('#questions .block').forEach((b) => {
    if (b.dataset.type === 'section') { flush(); el = b.querySelector('.subtotal'); sum = 0; }
    else if (b.dataset.type !== 'note') sum += parseFloat(b.querySelector('.marks').value) || 0;
  });
  flush();
}

function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Sections and notes stay put; questions move only within their own section
function shuffleQuestions(blocks) {
  const out = [...blocks];
  let group = [];
  const flush = () => {
    const mixed = shuffled(group.map((i) => blocks[i]));
    group.forEach((i, k) => { out[i] = mixed[k]; });
    group = [];
  };
  blocks.forEach((b, i) => {
    if (b.type === 'section') flush();
    else if (b.type !== 'note') group.push(i);
  });
  flush();
  return out;
}

// "All / None of the above" stays where it is
function shuffleOptions(block) {
  if (block.type !== 'mcq') return block;
  const all = block.options.map((text, i) => ({ text, ok: block.correct.includes(i) }));
  const fixed = (o) => /\b(all|none) of (the above|these)\b/i.test(o.text);
  const pool = shuffled(all.filter((o) => !fixed(o)));
  const next = all.map((o) => (fixed(o) ? o : pool.shift()));
  return { ...block, options: next.map((o) => o.text), correct: next.flatMap((o, i) => (o.ok ? [i] : [])) };
}

function applyShuffle(change) {
  clearTimeout(historyTimer);
  pushHistory();                       // so Undo brings the old order back
  const doc = serializeDocument();
  doc.blocks = change(doc.blocks);
  loadDocument(doc);
  scheduleSave();
}

window.addEventListener('DOMContentLoaded', () => {
  $('btnShuffleQ').addEventListener('click', () => applyShuffle(shuffleQuestions));
  $('btnShuffleO').addEventListener('click', () => applyShuffle((b) => b.map(shuffleOptions)));
});
