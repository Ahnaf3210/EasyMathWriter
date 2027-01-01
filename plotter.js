// ============ Graph & function plotter (pure SVG, no libraries) ============
// renderPlot(config) -> { svg: '<svg…>' | null, errors: [] }

const PLOT_COLORS = ['#2563eb', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#4b5563'];
const PLOT_COLOR_OK = /^(#[0-9a-f]{3,8}|[a-z]{3,20})$/i;
let plotUid = 0;

const DEFAULT_PLOT = {
  xmin: -6, xmax: 6, ymin: -4, ymax: 4,
  grid: true, equal: false, size: 480,
  src: 'y = x^2 / 4 - 2\npoint (0, -2) V',
  caption: '', collapsed: false
};

// [button label, line appended to the editor]
const PLOT_TEMPLATES = [
  ['f(x)', 'y = sin(x)'],
  ['Point', 'point (1, 2) A'],
  ['Vector', 'vec (0, 0) (3, 2) v'],
  ['Segment', 'line (0, 0) (3, 3)'],
  ['Polygon', 'poly (0, 0) (4, 0) (0, 3) | labels'],
  ['Circle', 'circle (0, 0) 3'],
  ['Shade area', 'shade x^2 / 4, 0, 3'],
  ['Text', 'text (1, 1) label'],
  ['Parametric', '(3cos(t), 2sin(t))', true],
  ['Polar', 'r = 2cos(theta)', true],
  ['Between', 'shade between x, x^2, 0, 1', true],
  ['Inequality', 'y > x + 1', true],
  ['Tangent', 'tangent x^2/4, 2', true],
  ['Intercepts', 'intercepts x^2 - 4 | labels', true],
  ['Axis label', 'xlabel Time (s)', true]
];

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// ---------- Expression parser (no eval) ----------
const PLOT_FUNCS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs,
  ln: Math.log, log: Math.log10, exp: Math.exp,
  floor: Math.floor, ceil: Math.ceil, sign: Math.sign
};
const PLOT_CONSTS = { pi: Math.PI, e: Math.E };

function normalizeExpr(s) {
  return s.replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-')
          .replace(/π/g, 'pi').replace(/θ/g, 'theta').replace(/\*\*/g, '^');
}

function tokenizeExpr(src) {
  const s = normalizeExpr(src);
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    let m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (m) { out.push({ t: 'num', v: parseFloat(m[1]) }); i += m[1].length; continue; }
    m = /^[A-Za-z_]+/.exec(s.slice(i));
    if (m) { out.push({ t: 'id', v: m[0] }); i += m[0].length; continue; }
    if ('+-*/^(),'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    throw new Error(`Unexpected "${c}"`);
  }
  return out;
}

// Returns a function f(x) -> number
function compileExpr(src, vars = ['x']) {
  const tokens = tokenizeExpr(src);
  if (!tokens.length) throw new Error('Empty expression');
  let pos = 0;
  const peek = () => tokens[pos];
  const isOp = (t, v) => t && t.t === 'op' && t.v === v;
  const bin = (op, l, r) => {
    if (op === '+') return (x) => l(x) + r(x);
    if (op === '-') return (x) => l(x) - r(x);
    if (op === '*') return (x) => l(x) * r(x);
    return (x) => l(x) / r(x);
  };

  function expr() {
    let left = term();
    while (isOp(peek(), '+') || isOp(peek(), '-')) {
      const op = tokens[pos++].v;
      left = bin(op, left, term());
    }
    return left;
  }

  function term() {
    let left = unary();
    for (;;) {
      const p = peek();
      if (!p) break;
      if (isOp(p, '*') || isOp(p, '/')) { pos++; left = bin(p.v, left, unary()); }
      else if (p.t === 'num' || p.t === 'id' || isOp(p, '(')) { left = bin('*', left, unary()); } // 2x, 3(x+1)
      else break;
    }
    return left;
  }

  function unary() {
    if (isOp(peek(), '-')) { pos++; const a = unary(); return (x) => -a(x); }
    if (isOp(peek(), '+')) { pos++; return unary(); }
    return power();
  }

  function power() {
    const base = atom();
    if (isOp(peek(), '^')) {
      pos++;
      const exp = unary();
      return (x) => Math.pow(base(x), exp(x));
    }
    return base;
  }

  function atom() {
    const t = tokens[pos++];
    if (!t) throw new Error('Unexpected end of expression');
    if (t.t === 'num') { const v = t.v; return () => v; }
    if (isOp(t, '(')) {
      const e = expr();
      if (!isOp(tokens[pos], ')')) throw new Error('Missing )');
      pos++;
      return e;
    }
    if (t.t === 'id') {
      const name = t.v.toLowerCase();
      if (has(PLOT_FUNCS, name)) {
        if (!isOp(peek(), '(')) throw new Error(`${t.v} needs brackets, e.g. ${t.v}(x)`);
        pos++;
        const arg = expr();
        if (!isOp(tokens[pos], ')')) throw new Error('Missing )');
        pos++;
        const fn = PLOT_FUNCS[name];
        return (x) => fn(arg(x));
      }
      if (vars.includes(name)) return (x) => x;
      if (has(PLOT_CONSTS, name)) { const v = PLOT_CONSTS[name]; return () => v; }
      throw new Error(`Unknown name "${t.v}"`);
    }
    throw new Error(`Unexpected "${t.v}"`);
  }

  const f = expr();
  if (pos < tokens.length) throw new Error(`Unexpected "${tokens[pos].v}"`);
  return f;
}

function evalConst(s) {
  const v = compileExpr(s)(0);
  if (!Number.isFinite(v)) throw new Error(`"${s.trim()}" is not a valid number`);
  return v;
}

// ---------- Line parser ----------
function splitTop(s) {
  const parts = [];
  let depth = 0, cur = '';
  for (const c of s) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; }
    else cur += c;
  }
  parts.push(cur.trim());
  return parts;
}

// Pulls out top-level "(a, b)" points; everything else becomes `rest`.
// Brackets that are not a pair (like "(v)" in a label or "(2+1)" as a radius) stay in `rest`,
// and after `max` points the remainder is kept untouched (so a label may contain "(2, 3)").
function extractGroups(str, max = Infinity) {
  const groups = [];
  let rest = '', depth = 0, start = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (depth === 0 && groups.length >= max) { rest += str.slice(i); break; }
    if (c === '(') { if (depth === 0) start = i + 1; depth++; }
    else if (c === ')') {
      depth--;
      if (depth < 0) throw new Error('Unbalanced )');
      if (depth === 0) {
        const parts = splitTop(str.slice(start, i));
        if (parts.length === 2) groups.push(parts);
        else rest += str.slice(start - 1, i + 1);      // not a point: plain text / expression
      }
    } else if (depth === 0) rest += c;
  }
  if (depth !== 0) throw new Error('Missing )');
  return { groups, rest: rest.trim() };
}

function toPoint(g) {
  if (g.length !== 2) throw new Error('Points need two numbers, like (2, 3)');
  return [evalConst(g[0]), evalConst(g[1])];
}

const PLOT_KW = {
  point: 'point', dot: 'point',
  vec: 'vec', vector: 'vec', arrow: 'vec',
  line: 'line', segment: 'line', seg: 'line',
  poly: 'poly', polygon: 'poly', triangle: 'poly', tri: 'poly',
  circle: 'circle', text: 'text', label: 'text',
  shade: 'shade', area: 'shade',
  tangent: 'tangent', intercepts: 'intercepts'
};

function parseShape(kw, body, base) {
  if (kw === 'shade') {
    const between = /^between\b/i.test(body);
    const parts = splitTop(body.replace(/^between\b/i, ''));
    if (parts.length !== (between ? 4 : 3)) throw new Error(between ? 'Use: shade between f(x), g(x), from, to' : 'Use: shade f(x), from, to');
    const [from, to] = parts.slice(-2).map(evalConst);
    return { ...base, kind: 'shade', f: compileExpr(parts[0]), g: between ? compileExpr(parts[1]) : () => 0,
      a: Math.min(from, to), b: Math.max(from, to) };
  }
  if (kw === 'tangent') {
    const parts = splitTop(body);
    if (parts.length !== 2) throw new Error('Use: tangent f(x), at');
    return { ...base, kind: 'tangent', f: compileExpr(parts[0].replace(/^y\s*=\s*/i, '')), at: evalConst(parts[1]) };
  }
  if (kw === 'intercepts') return { ...base, kind: 'intercepts', f: compileExpr(body.replace(/^y\s*=\s*/i, '')) };

  const { groups, rest } = extractGroups(body, kw === 'point' || kw === 'text' ? 1 : Infinity);
  const pts = groups.map(toPoint);
  // "to" and arrows only separate points; in point/text labels they are real words
  const words = kw === 'point' || kw === 'text' ? rest : rest.replace(/->|→|\bto\b/gi, '');
  const label = words.trim().replace(/^["']|["']$/g, '');

  switch (kw) {
    case 'point':
      if (pts.length !== 1) throw new Error('Use: point (x, y) label');
      return { ...base, kind: 'point', p: pts[0], label };
    case 'vec':
      if (pts.length === 1) return { ...base, kind: 'vec', a: [0, 0], b: pts[0], label };
      if (pts.length === 2) return { ...base, kind: 'vec', a: pts[0], b: pts[1], label };
      throw new Error('Use: vec (x1, y1) (x2, y2) label');
    case 'line':
      if (pts.length < 2) throw new Error('A line needs at least two points');
      return { ...base, kind: 'line', pts, label };
    case 'poly':
      if (pts.length < 3) throw new Error('A polygon needs at least three points');
      return { ...base, kind: 'poly', pts };
    case 'circle': {
      if (pts.length !== 1 || !rest) throw new Error('Use: circle (cx, cy) radius');
      const r = evalConst(rest.replace(/^r\s*=\s*/i, ''));
      if (r <= 0) throw new Error('Radius must be positive');
      return { ...base, kind: 'circle', c: pts[0], r };
    }
    case 'text':
      if (pts.length !== 1) throw new Error('Use: text (x, y) your words');
      return { ...base, kind: 'text', p: pts[0], label };
  }
  throw new Error('Unknown item');
}

function parsePlotSource(src) {
  const items = [], errors = [], axis = {};
  let colorIdx = 0;

  String(src || '').split(/\r?\n/).forEach((raw, n) => {
    let s = raw.trim();
    if (!s || s[0] === '#' || s.startsWith('//')) return;
    const name = /^([xy])label\s+(.+)$/i.exec(s);
    if (name) { axis[name[1].toLowerCase()] = name[2]; return; }
    try {
      const opts = { color: null, dashed: false, labels: false };
      const bar = s.lastIndexOf('|');
      if (bar >= 0) {
        s.slice(bar + 1).split(/[\s,]+/).filter(Boolean).forEach(o => {
          const l = o.toLowerCase();
          if (l === 'dashed') opts.dashed = true;
          else if (l === 'labels') opts.labels = true;
          else if (PLOT_COLOR_OK.test(o)) opts.color = o;
          else throw new Error(`Unknown option "${o}"`);
        });
        s = s.slice(0, bar).trim();
      }
      const base = {
        color: opts.color || PLOT_COLORS[colorIdx % PLOT_COLORS.length],
        dashed: opts.dashed,
        labels: opts.labels
      };
      colorIdx++;

      const m = /^([A-Za-z]+)(?=$|[\s(])/.exec(s);
      const kw = m && has(PLOT_KW, m[1].toLowerCase()) ? PLOT_KW[m[1].toLowerCase()] : null;

      const ineq = /^y\s*(<=|>=|<|>|≤|≥)/i.exec(s);
      if (ineq) {
        items.push({ ...base, kind: 'ineq', f: compileExpr(s.slice(ineq[0].length)),
          above: />|≥/.test(ineq[1]), dashed: base.dashed || ineq[1] === '<' || ineq[1] === '>' });
      } else if (s[0] === '(' || /^r\s*=/i.test(s)) {
        const polar = s[0] !== '(';
        const parts = splitTop(polar ? s.replace(/^r\s*=/i, '') : s);
        if (parts.length !== 1 && parts.length !== 3) throw new Error('Add both ends of the range, or neither');
        const [t0, t1] = parts.length === 3 ? parts.slice(1).map(evalConst) : [0, 2 * Math.PI];
        let at;
        if (polar) {
          const f = compileExpr(parts[0], ['theta', 't']);
          at = (t) => { const rad = f(t); return [rad * Math.cos(t), rad * Math.sin(t)]; };
        } else {
          const { groups, rest } = extractGroups(parts[0]);
          if (groups.length !== 1 || rest) throw new Error('Use: (x(t), y(t)), from, to');
          const [fx, fy] = groups[0].map((g) => compileExpr(g, ['t']));
          at = (t) => [fx(t), fy(t)];
        }
        items.push({ ...base, kind: 'param', at, t0, t1 });
      } else if (kw) {
        items.push(parseShape(kw, s.slice(m[1].length).trim(), base));
      } else if (/^x\s*=(?!=)/i.test(s)) {
        items.push({ ...base, kind: 'vline', x: evalConst(s.replace(/^x\s*=/i, '')) });
      } else {
        const expr = s.replace(/^(y|f\(x\)|f)\s*=\s*/i, '');
        items.push({ ...base, kind: 'fn', f: compileExpr(expr) });
      }
    } catch (err) {
      errors.push(`Line ${n + 1}: ${err.message}`);
    }
  });
  return { items, errors, axis };
}

// ---------- Rendering ----------
const esc = (s) => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function niceStep(span) {
  const raw = span / 8;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}
function stepDecimals(step) {
  return Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
}

function renderPlot(cfg) {
  let xmin = parseFloat(cfg.xmin), xmax = parseFloat(cfg.xmax);
  let ymin = parseFloat(cfg.ymin), ymax = parseFloat(cfg.ymax);
  if (![xmin, xmax, ymin, ymax].every(Number.isFinite) || xmin >= xmax || ymin >= ymax) {
    return { svg: null, errors: ['Axis ranges must be numbers, with min smaller than max.'] };
  }

  const W = 480, H = 360;

  // 1:1 scale: widen whichever range is needed so one unit is the same length on both axes
  if (cfg.equal) {
    const k = Math.min(W / (xmax - xmin), H / (ymax - ymin));
    const cx = (xmin + xmax) / 2, cy = (ymin + ymax) / 2;
    xmin = cx - W / k / 2; xmax = cx + W / k / 2;
    ymin = cy - H / k / 2; ymax = cy + H / k / 2;
  }

  const kx = W / (xmax - xmin), ky = H / (ymax - ymin);
  const X = (x) => (x - xmin) * kx;
  const Y = (y) => H - (y - ymin) * ky;
  const r = (n) => Math.round(n * 100) / 100;
  const ySpan = ymax - ymin;

  const { items, errors, axis } = parsePlotSource(cfg.src);
  const size = Math.min(900, Math.max(200, parseInt(cfg.size, 10) || 480));
  const cid = 'plotclip' + (++plotUid);

  const FONT = 'font-family="Segoe UI, Arial, sans-serif"';
  const halo = 'stroke="#fff" stroke-width="3" stroke-linejoin="round" style="paint-order:stroke"';
  const label = (x, y, text, anchor = 'start', sizePx = 12) =>
    `<text x="${r(x)}" y="${r(y)}" font-size="${sizePx}" fill="#111" text-anchor="${anchor}" ${halo}>${esc(text)}</text>`;

  // ----- grid, axes, ticks -----
  const stepX = niceStep(xmax - xmin), stepY = niceStep(ymax - ymin);
  const decX = stepDecimals(stepX), decY = stepDecimals(stepY);
  const ix0 = Math.ceil(xmin / stepX - 1e-9), ix1 = Math.floor(xmax / stepX + 1e-9);
  const iy0 = Math.ceil(ymin / stepY - 1e-9), iy1 = Math.floor(ymax / stepY + 1e-9);
  const xAxisVisible = ymin <= 0 && ymax >= 0;
  const yAxisVisible = xmin <= 0 && xmax >= 0;
  const axY = Math.min(H, Math.max(0, Y(0)));
  const axX = Math.min(W, Math.max(0, X(0)));

  let grid = '', axes = '', ticks = '';

  if (cfg.grid) {
    for (let i = ix0; i <= ix1; i++) grid += `<line x1="${r(X(i * stepX))}" y1="0" x2="${r(X(i * stepX))}" y2="${H}" stroke="#e5e7eb"/>`;
    for (let j = iy0; j <= iy1; j++) grid += `<line x1="0" y1="${r(Y(j * stepY))}" x2="${W}" y2="${r(Y(j * stepY))}" stroke="#e5e7eb"/>`;
  }

  if (xAxisVisible) {
    axes += `<line x1="0" y1="${r(axY)}" x2="${W}" y2="${r(axY)}" stroke="#111" stroke-width="1.4"/>`;
    axes += `<polygon points="${W},${r(axY)} ${W - 8},${r(axY - 3.5)} ${W - 8},${r(axY + 3.5)}" fill="#111"/>`;
    ticks += label(W - 6, axY - 8, axis.x || 'x', 'end', 12).replace('<text', '<text font-style="italic"');
  }
  if (yAxisVisible) {
    axes += `<line x1="${r(axX)}" y1="0" x2="${r(axX)}" y2="${H}" stroke="#111" stroke-width="1.4"/>`;
    axes += `<polygon points="${r(axX)},0 ${r(axX - 3.5)},8 ${r(axX + 3.5)},8" fill="#111"/>`;
    ticks += label(axX + 8, 12, axis.y || 'y', 'start', 12).replace('<text', '<text font-style="italic"');
  }

  const xLabelY = axY <= H - 16 ? axY + 13 : axY - 6;
  const yLabelRight = axX >= 26;
  for (let i = ix0; i <= ix1; i++) {
    const v = i * stepX, px = X(v);
    if (xAxisVisible) axes += `<line x1="${r(px)}" y1="${r(axY - 3)}" x2="${r(px)}" y2="${r(axY + 3)}" stroke="#111"/>`;
    if (i === 0 && xAxisVisible && yAxisVisible) continue; // origin handled below
    ticks += label(px, xLabelY, parseFloat(v.toFixed(decX)), 'middle', 11);
  }
  for (let j = iy0; j <= iy1; j++) {
    const v = j * stepY, py = Y(v);
    if (yAxisVisible) axes += `<line x1="${r(axX - 3)}" y1="${r(py)}" x2="${r(axX + 3)}" y2="${r(py)}" stroke="#111"/>`;
    if (j === 0 && xAxisVisible && yAxisVisible) continue;
    ticks += label(yLabelRight ? axX - 6 : axX + 6, py + 4, parseFloat(v.toFixed(decY)), yLabelRight ? 'end' : 'start', 11);
  }
  if (xAxisVisible && yAxisVisible) ticks += label(axX - 5, axY + 13, '0', 'end', 11);

  if (!xAxisVisible && axis.x) ticks += label(W - 6, H - 8, axis.x, 'end');
  if (!yAxisVisible && axis.y) ticks += label(8, 14, axis.y);

  // ----- helpers for curves -----
  const dashAttr = (it) => (it.dashed ? ' stroke-dasharray="6 4"' : '');
  const clampY = (y) => Math.max(Math.min(y, ymax + ySpan * 20), ymin - ySpan * 20);

  function fnPath(f) {
    const N = 480;
    let d = '', pen = false, prev = null;
    for (let i = 0; i <= N; i++) {
      const x = xmin + (xmax - xmin) * i / N;
      let y;
      try { y = f(x); } catch (e) { y = NaN; }
      if (!Number.isFinite(y)) { pen = false; prev = null; continue; }
      // break the line across vertical asymptotes (tan x, 1/x ...)
      if (prev !== null && Math.sign(y) !== Math.sign(prev) && Math.abs(y - prev) > ySpan) pen = false;
      d += (pen ? 'L' : 'M') + r(X(x)) + ' ' + r(Y(clampY(y)));
      pen = true;
      prev = y;
    }
    return d;
  }

  function arrow(a, b, color, dashed) {
    const ax = X(a[0]), ay = Y(a[1]), bx = X(b[0]), by = Y(b[1]);
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 1) return '';
    const ang = Math.atan2(by - ay, bx - ax), L = Math.min(11, len), w = 0.4;
    const hx1 = bx - L * Math.cos(ang - w), hy1 = by - L * Math.sin(ang - w);
    const hx2 = bx - L * Math.cos(ang + w), hy2 = by - L * Math.sin(ang + w);
    const lx = bx - L * 0.8 * Math.cos(ang), ly = by - L * 0.8 * Math.sin(ang);
    return `<line x1="${r(ax)}" y1="${r(ay)}" x2="${r(lx)}" y2="${r(ly)}" stroke="${color}" stroke-width="2"${dashed ? ' stroke-dasharray="6 4"' : ''}/>` +
           `<polygon points="${r(bx)},${r(by)} ${r(hx1)},${r(hy1)} ${r(hx2)},${r(hy2)}" fill="${color}"/>`;
  }

  // area between two curves, in separate pieces where either one is undefined or jumps
  function area(f, g, a, b, color) {
    let out = '', top = [], low = [], prev = null;
    const flush = () => {
      if (top.length > 1) out += `<polygon points="${top.concat(low.reverse()).join(' ')}" fill="${color}" fill-opacity="0.22"/>`;
      top = []; low = [];
    };
    for (let i = 0; i <= 480; i++) {
      const x = a + (b - a) * i / 480, y = f(x), z = g(x);
      if (!Number.isFinite(y) || Number.isNaN(z)) { flush(); prev = null; continue; }
      if (prev !== null && Math.sign(y) !== Math.sign(prev) && Math.abs(y - prev) > ySpan) flush();
      top.push(`${r(X(x))},${r(Y(clampY(y)))}`);
      low.push(`${r(X(x))},${r(Y(clampY(z)))}`);
      prev = y;
    }
    flush();
    return out;
  }

  function roots(f) {
    const found = [], h = (xmax - xmin) / 600;
    const add = (x) => { if (Math.abs(f(x)) < 1e-6 && !found.some((v) => Math.abs(v - x) < h)) found.push(x); };
    for (let i = 0; i < 600 && found.length < 20; i++) {
      let a = xmin + i * h, b = a + h;
      if (f(a) * f(b) < 0) {
        for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; }
        add(a);
      } else if (Math.abs(f(a)) <= Math.abs(f(a - h)) && Math.abs(f(a)) <= Math.abs(f(b))) {   // touches the axis
        let l = a - h, u = b;
        for (let k = 0; k < 60; k++) {
          const m = l + (u - l) / 3, n = u - (u - l) / 3;
          if (Math.abs(f(m)) < Math.abs(f(n))) u = n; else l = m;
        }
        add(l);
      }
    }
    return found;
  }

  const dot = (x, y, it) => `<circle cx="${r(X(x))}" cy="${r(Y(y))}" r="3.5" fill="${it.color}"/>` +
    (it.labels ? label(X(x) + 6, Y(y) - 6, `(${+x.toFixed(2)}, ${+y.toFixed(2)})`) : '');

  // ----- items -----
  let body = '';
  items.forEach((it) => {
    const c = it.color;
    switch (it.kind) {
      case 'fn':
        body += `<path d="${fnPath(it.f)}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"${dashAttr(it)}/>`;
        break;
      case 'vline':
        body += `<line x1="${r(X(it.x))}" y1="0" x2="${r(X(it.x))}" y2="${H}" stroke="${c}" stroke-width="2"${dashAttr(it)}/>`;
        break;
      case 'point':
        body += `<circle cx="${r(X(it.p[0]))}" cy="${r(Y(it.p[1]))}" r="3.5" fill="${c}"/>`;
        if (it.label) body += label(X(it.p[0]) + 6, Y(it.p[1]) - 6, it.label);
        break;
      case 'vec': {
        body += arrow(it.a, it.b, c, it.dashed);
        if (it.label) {
          const mx = (X(it.a[0]) + X(it.b[0])) / 2, my = (Y(it.a[1]) + Y(it.b[1])) / 2;
          const ang = Math.atan2(Y(it.b[1]) - Y(it.a[1]), X(it.b[0]) - X(it.a[0]));
          body += label(mx + 11 * Math.sin(ang), my - 11 * Math.cos(ang) + 4, it.label, 'middle');
        }
        break;
      }
      case 'line': {
        const pts = it.pts.map(p => `${r(X(p[0]))},${r(Y(p[1]))}`).join(' ');
        body += `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"${dashAttr(it)}/>`;
        if (it.label) {
          const [p, q] = it.pts;
          body += label((X(p[0]) + X(q[0])) / 2 + 6, (Y(p[1]) + Y(q[1])) / 2 - 6, it.label);
        }
        break;
      }
      case 'poly': {
        const pts = it.pts.map(p => `${r(X(p[0]))},${r(Y(p[1]))}`).join(' ');
        body += `<polygon points="${pts}" fill="${c}" fill-opacity="0.08" stroke="${c}" stroke-width="2" stroke-linejoin="round"${dashAttr(it)}/>`;
        if (it.labels) {
          const cx = it.pts.reduce((s, p) => s + X(p[0]), 0) / it.pts.length;
          const cy = it.pts.reduce((s, p) => s + Y(p[1]), 0) / it.pts.length;
          it.pts.forEach((p, i) => {
            const px = X(p[0]), py = Y(p[1]);
            const dx = px - cx, dy = py - cy, len = Math.hypot(dx, dy) || 1;
            body += label(px + 13 * dx / len, py + 13 * dy / len + 4, String.fromCharCode(65 + (i % 26)), 'middle', 13);
          });
        }
        break;
      }
      case 'circle':
        body += `<ellipse cx="${r(X(it.c[0]))}" cy="${r(Y(it.c[1]))}" rx="${r(it.r * kx)}" ry="${r(it.r * ky)}" fill="none" stroke="${c}" stroke-width="2"${dashAttr(it)}/>`;
        break;
      case 'text':
        body += label(X(it.p[0]), Y(it.p[1]), it.label, 'start', 13);
        break;
      case 'shade':
        body += area(it.f, it.g, it.a, it.b, c);
        break;
      case 'ineq': {
        const edge = it.above ? ymax : ymin;
        body += area(it.f, () => edge, xmin, xmax, c) +
          `<path d="${fnPath(it.f)}" fill="none" stroke="${c}" stroke-width="2"${dashAttr(it)}/>`;
        break;
      }
      case 'param': {
        let d = '', pen = false;
        for (let i = 0; i <= 1000; i++) {
          const [x, y] = it.at(it.t0 + (it.t1 - it.t0) * i / 1000);
          if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1e7 || Math.abs(y) > 1e7) { pen = false; continue; }
          d += (pen ? 'L' : 'M') + r(X(x)) + ' ' + r(Y(y));
          pen = true;
        }
        body += `<path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"${dashAttr(it)}/>`;
        break;
      }
      case 'tangent': {
        const y = it.f(it.at), m = (it.f(it.at + 1e-5) - it.f(it.at - 1e-5)) / 2e-5;
        if (!Number.isFinite(y) || !Number.isFinite(m)) break;
        body += `<path d="${fnPath((x) => y + m * (x - it.at))}" fill="none" stroke="${c}" stroke-width="2"${dashAttr(it)}/>` + dot(it.at, y, it);
        break;
      }
      case 'intercepts':
        roots(it.f).forEach((x) => { body += dot(x, 0, it); });
        if (Number.isFinite(it.f(0))) body += dot(0, it.f(0), it);
        break;
    }
  });

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${FONT} ` +
    `style="width:${size}px;max-width:100%;height:auto;display:block" role="img" aria-label="Graph">` +
    `<defs><clipPath id="${cid}"><rect width="${W}" height="${H}"/></clipPath></defs>` +
    `<rect width="${W}" height="${H}" fill="#fff" stroke="#cbd5e1"/>` +
    grid + axes +
    `<g clip-path="url(#${cid})">${body}</g>` +
    ticks +
    `</svg>`;

  return { svg, errors, view: { xmin, xmax, ymin, ymax } };
}
