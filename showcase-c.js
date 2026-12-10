/* Showcase C · The index.
   Nine products in four numbered groups, as a contents page. One group is expanded and one
   row is open at a time; opening one animates the heights (measured values) while the page
   scroll is corrected every frame, so the row or heading the visitor tapped stays put, or
   glides up under the running head if it was off to one side of the screen.
   Each open row has a gold-line drawing, built in real pixels for the size of its box
   (so labels stay 13 px and readable on a phone), that plays its idea once and then holds,
   with one slow glint passing along a line now and then.
   Reduced motion: rows open instantly and drawings appear finished. */
{
  const root = document.getElementById('the-index');
  if (root && !root.dataset.siReady) {
    root.dataset.siReady = '1';
    const NS = 'http://www.w3.org/2000/svg';
    const rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = rmq.matches;

    /* ───────────── maths ───────────── */
    const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
    const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);
    const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const seg = (t, a, b) => clamp((t - a) / (b - a));
    const es = (t, a, b) => ease(seg(t, a, b));
    const lerp = (a, b, t) => a + (b - a) * t;
    const f = (n) => Math.round(n * 10) / 10;
    const R = (x, y, w, h) => ({ x, y, w, h });
    const lr = (A, B, t) => (t <= 0 ? A : t >= 1 ? B : R(lerp(A.x, B.x, t), lerp(A.y, B.y, t), lerp(A.w, B.w, t), lerp(A.h, B.h, t)));
    const bell = (t, a, b) => Math.sin(Math.PI * seg(t, a, b));

    /* ───────────── path builders ───────────── */
    function rrd(r, rad) {
      const { x, y, w, h } = r;
      if (w < 0.5 || h < 0.5) return `M${f(x)} ${f(y)}h.1`;
      const q = Math.max(0, Math.min(rad, w / 2, h / 2));
      return `M${f(x + q)} ${f(y)}H${f(x + w - q)}A${f(q)} ${f(q)} 0 0 1 ${f(x + w)} ${f(y + q)}V${f(y + h - q)}A${f(q)} ${f(q)} 0 0 1 ${f(x + w - q)} ${f(y + h)}H${f(x + q)}A${f(q)} ${f(q)} 0 0 1 ${f(x)} ${f(y + h - q)}V${f(y + q)}A${f(q)} ${f(q)} 0 0 1 ${f(x + q)} ${f(y)}Z`;
    }
    const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)}Z`;
    const hl = (x1, y, x2) => `M${f(x1)} ${f(y)}H${f(Math.max(x1 + 0.1, x2))}`;
    const vl = (x, y1, y2) => `M${f(x)} ${f(y1)}V${f(y2)}`;
    /* a polyline with rounded corners */
    function poly(pts, rc) {
      let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
      for (let i = 1; i < pts.length; i++) {
        const [x, y] = pts[i];
        if (i < pts.length - 1) {
          const [px, py] = pts[i - 1], [nx, ny] = pts[i + 1];
          const l1 = Math.hypot(x - px, y - py), l2 = Math.hypot(nx - x, ny - y);
          const r = Math.min(rc, l1 / 2, l2 / 2);
          if (r < 0.5) { d += `L${f(x)} ${f(y)}`; continue; }
          const ax = x - ((x - px) / l1) * r, ay = y - ((y - py) / l1) * r;
          const bx = x + ((nx - x) / l2) * r, by = y + ((ny - y) / l2) * r;
          d += `L${f(ax)} ${f(ay)}Q${f(x)} ${f(y)} ${f(bx)} ${f(by)}`;
        } else d += `L${f(x)} ${f(y)}`;
      }
      return d;
    }

    /* The serum bottle, by centre x, base y and height (same proportions as A and B). */
    function bottle(cx, by, h) {
      const capW = 0.27 * h, capH = 0.27 * h, colW = 0.33 * h, colH = 0.035 * h, bW = 0.44 * h;
      const top = by - h, cb = top + capH, bt = cb + colH, bx = cx - bW / 2;
      const rs = 0.1 * h, rb = 0.045 * h;
      const body = `M${f(bx + rs)} ${f(bt)}H${f(bx + bW - rs)}A${f(rs)} ${f(rs)} 0 0 1 ${f(bx + bW)} ${f(bt + rs)}V${f(by - rb)}A${f(rb)} ${f(rb)} 0 0 1 ${f(bx + bW - rb)} ${f(by)}H${f(bx + rb)}A${f(rb)} ${f(rb)} 0 0 1 ${f(bx)} ${f(by - rb)}V${f(bt + rs)}A${f(rs)} ${f(rs)} 0 0 1 ${f(bx + rs)} ${f(bt)}Z`;
      const lw = 0.3 * h, lh = 0.24 * h;
      const label = R(cx - lw / 2, bt + (by - bt) * 0.36, lw, lh);
      return {
        cx, by, h, top, bW, bt,
        cap: rrd(R(cx - capW / 2, top, capW, capH), 0.03 * h),
        collar: rrd(R(cx - colW / 2, cb, colW, colH), 0.01 * h),
        body, label,
        labelD: rrd(label, 0.012 * h),
        shine: `M${f(bx + 0.055 * h)} ${f(bt + 0.12 * h)}V${f(by - 0.13 * h)}`,
        mark: { cx, cy: label.y + lh * 0.32, r: 0.036 * h },
        l1: hl(cx - 0.09 * h, label.y + lh * 0.66, cx + 0.09 * h),
        l2: hl(cx - 0.055 * h, label.y + lh * 0.82, cx + 0.055 * h),
      };
    }
    const outline = (b) => b.cap + b.collar + b.body;
    function leaf(cx, cy, r) {
      const a = r * 0.6;
      return `M${f(cx)} ${f(cy + a)}C${f(cx - a * 0.95)} ${f(cy + a * 0.2)} ${f(cx - a * 0.7)} ${f(cy - a * 0.75)} ${f(cx)} ${f(cy - a)}C${f(cx + a * 0.7)} ${f(cy - a * 0.75)} ${f(cx + a * 0.95)} ${f(cy + a * 0.2)} ${f(cx)} ${f(cy + a)}ZM${f(cx)} ${f(cy + a * 0.95)}V${f(cy - a * 0.4)}`;
    }
    /* Where a bottle sits inside a frame: centred in tall frames, to the left in wide ones. */
    function fitB(r, scale = 1) {
      const ar = r.w / Math.max(1, r.h);
      const wide = seg(ar, 1.4, 1.9);
      const hC = Math.min(r.h * 0.66, r.w * 1.25), hW = r.h * 0.78;
      const h = lerp(hC, hW, wide) * scale;
      const cx = lerp(r.x + r.w / 2, r.x + Math.min(r.w * 0.27, r.h * 0.75), wide);
      const by = lerp(r.y + r.h / 2 + h / 2 + r.h * 0.02, r.y + r.h * 0.89, wide);
      return { cx, by, h };
    }

    /* ───────────── text measuring ───────────── */
    const mctx = document.createElement('canvas').getContext('2d');
    const FAM = {
      mono: [500, '"Geist Mono", ui-monospace, monospace', 0.14],
      text: [400, 'Inter, system-ui, sans-serif', 0],
      jost: [300, 'Jost, system-ui, sans-serif', 0],
    };
    function tw(str, fam, size, ls) {
      const F = FAM[fam];
      mctx.font = `${F[0]} ${size}px ${F[1]}`;
      return mctx.measureText(str).width + (ls === undefined ? F[2] : ls) * size * str.length;
    }
    function wrap(str, fam, size, maxW) {
      const words = str.split(' '), lines = [];
      let cur = '';
      for (const w of words) {
        const t = cur ? cur + ' ' + w : w;
        if (cur && tw(t, fam, size) > maxW) { lines.push(cur); cur = w; } else cur = t;
      }
      if (cur) lines.push(cur);
      return lines;
    }
    /* wrap with even line lengths (no orphan word on the last line) */
    function wrapEven(str, fam, size, maxW) {
      const first = wrap(str, fam, size, maxW);
      if (first.length < 2) return first;
      let lo = maxW * 0.5, hi = maxW, best = first;
      for (let k = 0; k < 14; k++) {
        const mid = (lo + hi) / 2, l = wrap(str, fam, size, mid);
        if (l.length > first.length) lo = mid; else { hi = mid; best = l; }
      }
      return best;
    }

    /* ───────────── SVG nodes ───────────── */
    function mk(tag, parent, attrs, cls) {
      const e = document.createElementNS(NS, tag);
      if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
      if (cls) e.setAttribute('class', cls);
      if (parent) parent.appendChild(e);
      return e;
    }
    /* cached attribute writes, and opacity that hides the node at zero */
    class N {
      constructor(e) { this.e = e; this.c = Object.create(null); this.v = true; }
      set(k, v) { if (this.c[k] !== v) { this.c[k] = v; this.e.setAttribute(k, v); } return this; }
      op(v) {
        v = v <= 0.004 ? 0 : v >= 0.996 ? 1 : Math.round(v * 250) / 250;
        if (v === 0) { if (this.v) { this.v = false; this.e.style.visibility = 'hidden'; } return false; }
        if (!this.v) { this.v = true; this.e.style.visibility = ''; }
        this.set('opacity', v);
        return true;
      }
    }
    /* a gold stroke that draws on, with a glow copy underneath (wider, faint, not a filter) */
    class S {
      constructor(parent, d, cls = '', glow = true) {
        if (glow) this.g = new N(mk('path', parent, { d, pathLength: 1 }, 'si-g ' + (typeof glow === 'string' ? glow : '')));
        this.m = new N(mk('path', parent, { d, pathLength: 1 }, 'si-s ' + cls));
        this.dd = d;
      }
      d(v) { if (v !== this.dd) { this.dd = v; this.m.set('d', v); if (this.g) this.g.set('d', v); } return this; }
      show(e, o = 1) {
        if (e <= 0.002 || o <= 0.004) { this.m.op(0); if (this.g) this.g.op(0); return this; }
        this.m.op(o); if (this.g) this.g.op(o);
        const full = e >= 0.999;
        const da = full ? 'none' : '1 1', off = full ? '0' : (1 - e).toFixed(4);
        this.m.set('stroke-dasharray', da).set('stroke-dashoffset', off);
        if (this.g) this.g.set('stroke-dasharray', da).set('stroke-dashoffset', off);
        return this;
      }
      paint(s) { this.m.e.style.stroke = s; return this; }
    }
    const F = (parent, d, cls, attrs) => new N(mk('path', parent, Object.assign({ d }, attrs || {}), cls));
    function T(parent, x, y, str, cls, anchor, size) {
      const e = mk('text', parent, { x: f(x), y: f(y) }, cls);
      if (anchor) e.setAttribute('text-anchor', anchor);
      if (size) e.style.fontSize = size + 'px';
      e.textContent = str;
      return new N(e);
    }
    const G = (parent) => new N(mk('g', parent));
    function defs(svg, id, W) {
      const d = mk('defs', svg);
      const lg = mk('linearGradient', d, { id: id + '-gold', x1: 0, y1: 0, x2: 1, y2: 1 });
      [['0', 'var(--gold-hi)'], ['.45', 'var(--gold)'], ['1', 'var(--gold-deep)']].forEach(([o, c]) => mk('stop', lg, { offset: o, style: `stop-color:${c}` }));
      const rg = mk('radialGradient', d, { id: id + '-pool' });
      mk('stop', rg, { offset: 0, style: 'stop-color:var(--gold);stop-opacity:.2' });
      mk('stop', rg, { offset: 1, style: 'stop-color:var(--gold);stop-opacity:0' });
      const fx = mk('linearGradient', d, { id: id + '-fadex', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: W, y2: 0 });
      [[0, 0], [0.2, 1], [0.8, 1], [1, 0]].forEach(([o, a]) => mk('stop', fx, { offset: o, style: `stop-color:var(--gold);stop-opacity:${a}` }));
      return { gold: `url(#${id}-gold)`, pool: `url(#${id}-pool)`, fadex: `url(#${id}-fadex)` };
    }
    /* a bottle as four strokes that draw on in order */
    function mkBottle(parent, b, glow = true) {
      return {
        out: new S(parent, outline(b), '', glow),
        label: new S(parent, b.labelD, 'is-dim', false),
        shine: new S(parent, b.shine, 'is-faint', false),
      };
    }
    function setBottle(o, b) { o.out.d(outline(b)); o.label.d(b.labelD); o.shine.d(b.shine); }
    function showBottle(o, t, a, k = 1, op = 1) {
      o.out.show(es(t, a, a + 0.85 * k), op);
      o.label.show(es(t, a + 0.45 * k, a + 0.9 * k), op);
      o.shine.show(es(t, a + 0.65 * k, a + 1.0 * k), op);
    }
    const stillBottle = (o, op) => { o.out.show(1, op); o.label.show(1, op); o.shine.show(1, op); };

    /* the product glyphs (24 × 24), shared by the rows and the agent's tool tiles */
    const GLYPH = {};
    root.querySelectorAll('.si-item').forEach((li) => { const p = li.querySelector('.si-glyph path'); if (p) GLYPH[li.dataset.key] = p.getAttribute('d'); });

    /* sample palette for "your brand" (content, not site styling) */
    const SW = ['#F4EEE4', '#E4D8C6', '#C9B29A', '#B9C2AE', '#B39363', '#2B2722'];

    /* ═════════════════════════ the nine drawings ═════════════════════════
       Each takes { svg, W, H, cmp, id } (cmp = narrow box, stack things) and returns
       { dur, render(t), glint } where render is a pure function of time t in seconds. */
    const DRAW = {};

    /* BRAND BOOK · a bottle; its colours, type, logo and photo style lift out into a sheet, then into brand templates */
    DRAW.brand = ({ svg, W, H, cmp, id }) => {
      const P = defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      let b, sh;
      if (!cmp) {
        const bh = Math.min(H * 0.6, (W * 0.28) / 0.44);
        b = bottle(W * 0.2, H / 2 + bh * 0.5, bh);
        sh = R(W * 0.4, m, W * 0.6 - m, H - 2 * m);
      } else {
        const bh = Math.min(H * 0.26, W * 0.5);
        b = bottle(W / 2, m * 0.7 + bh, bh);
        const top = b.by + m * 0.95;
        sh = R(m * 0.55, top, W - m * 1.1, H - top - m * 0.55);
      }
      const pool = F(L, `M${f(b.cx - b.bW * 1.7)} ${f(b.by)}a${f(b.bW * 1.7)} ${f(b.h * 0.09)} 0 1 0 ${f(b.bW * 3.4)} 0a${f(b.bW * 1.7)} ${f(b.h * 0.09)} 0 1 0 ${f(-b.bW * 3.4)} 0Z`, '', { fill: P.pool });
      const plinth = new S(L, hl(b.cx - b.bW * 1.25, b.by, b.cx + b.bW * 1.25), 'is-faint', false);
      const BO = mkBottle(L, b);
      const mark = new S(L, circ(b.mark.cx, b.mark.cy, b.mark.r), 'is-dim', false);
      const l1 = new S(L, b.l1, 'is-dim', false), l2 = new S(L, b.l2, 'is-dim', false);

      const shFill = F(L, rrd(sh, 14), 'si-f');
      const frame = new S(L, rrd(sh, 14));
      const pad = clamp(sh.w * 0.06, 12, 22);
      const hh = 44;
      const head = T(L, sh.x + pad, sh.y + 27, 'YOUR BRAND', 'si-tm');
      const headR = sh.w > 300 ? T(L, sh.x + sh.w - pad, sh.y + 27, 'LEARNED ONCE', 'si-tm is-dim', 'end') : null;
      const headLine = new S(L, hl(sh.x + pad, sh.y + hh, sh.x + sh.w - pad), 'is-faint', false);
      const y0 = sh.y + hh, rowH = (sh.h - hh - 4) / 5;
      const NAMES = ['COLOURS', 'TYPE', 'LOGO', 'PHOTO STYLE', 'TEMPLATES'];
      const lw = Math.max(...NAMES.map((s) => tw(s, 'mono', 13))) + 14;
      const cx0 = sh.x + pad + lw, cw = sh.w - 2 * pad - lw;
      const labels = [], seps = [], pieces = [];
      const cyOf = (i) => y0 + rowH * (i + 0.5);
      for (let i = 0; i < 5; i++) {
        labels.push(T(L, sh.x + pad, cyOf(i) + 4.5, NAMES[i], 'si-tm is-dim'));
        if (i) seps.push(new S(L, hl(sh.x + pad, y0 + rowH * i, sh.x + sh.w - pad), 'is-faint is-thin', false));
      }
      const lc = { x: b.label.x + b.label.w / 2, y: b.label.y + b.label.h / 2 };
      // colours
      {
        const cy = cyOf(0), gp = 6, s = Math.min(rowH * 0.5, (cw - 5 * gp) / 6, 30);
        const g = G(L);
        for (let k = 0; k < 6; k++) mk('path', g.e, { d: rrd(R(cx0 + k * (s + gp), cy - s / 2, s, s), s * 0.24), style: `fill:${SW[k]}` }, 'si-sw');
        pieces.push({ g, fx: cx0 + (6 * s + 5 * gp) / 2, fy: cy, sx: lc.x, sy: lc.y });
      }
      // type
      {
        const cy = cyOf(1), fs = Math.min(rowH * 0.62, 34);
        const g = G(L);
        T(g.e, cx0, cy + fs * 0.35, 'Aa', 'si-tj', null, f(fs));
        const aw = tw('Aa', 'jost', fs);
        const sub = cw - aw - 14 > tw('Headline · Body', 'text', 13) ? 'Headline · Body' : 'Headline';
        T(g.e, cx0 + aw + 14, cy + 4.5, sub, 'si-tt is-dim', null, 13);
        pieces.push({ g, fx: cx0 + (aw + 14 + tw(sub, 'text', 13)) / 2, fy: cy, sx: b.cx, sy: b.label.y + b.label.h * 0.66 });
      }
      // logo, with its clear-space corners
      {
        const cy = cyOf(2), r = Math.min(rowH * 0.27, 15), cx = cx0 + r * 1.7;
        const g = G(L);
        mk('path', g.e, { d: circ(cx, cy, r) }, 'si-s');
        mk('path', g.e, { d: leaf(cx, cy, r * 1.15) }, 'si-s is-hi');
        const q = r * 1.62, k = r * 0.45;
        mk('path', g.e, { d: `M${f(cx - q)} ${f(cy - q + k)}V${f(cy - q)}H${f(cx - q + k)}M${f(cx + q - k)} ${f(cy - q)}H${f(cx + q)}V${f(cy - q + k)}M${f(cx + q)} ${f(cy + q - k)}V${f(cy + q)}H${f(cx + q - k)}M${f(cx - q + k)} ${f(cy + q)}H${f(cx - q)}V${f(cy + q - k)}` }, 'si-s is-faint is-thin');
        pieces.push({ g, fx: cx, fy: cy, sx: b.mark.cx, sy: b.mark.cy });
      }
      // photo style: three frames, same light, same plinth
      {
        const cy = cyOf(3), gp = 7, fw = Math.min((cw - 2 * gp) / 3, rowH * 0.78 * 1.3), fh = fw / 1.3;
        const g = G(L);
        for (let k = 0; k < 3; k++) {
          const r = R(cx0 + k * (fw + gp), cy - fh / 2, fw, fh);
          mk('path', g.e, { d: rrd(r, 4) }, 'si-s is-thin');
          const bb = bottle(r.x + r.w * (0.5 + (k - 1) * 0.14), r.y + r.h * 0.84, r.h * 0.62);
          mk('path', g.e, { d: outline(bb) }, 'si-s is-thin is-dim');
          mk('path', g.e, { d: hl(r.x + 4, r.y + r.h * 0.84, r.x + r.w - 4) }, 'si-s is-thin is-faint');
        }
        pieces.push({ g, fx: cx0 + (3 * fw + 2 * gp) / 2, fy: cy, sx: b.cx, sy: b.by - b.h * 0.36 });
      }
      // brand templates: a square and a wide layout, built from the pieces above
      {
        const cy = cyOf(4), gp = 8;
        let fh = Math.min(rowH * 0.74, 54);
        if (fh * 3 + gp > cw) fh = (cw - gp) / 3;
        const g = G(L);
        const sq = R(cx0, cy - fh / 2, fh, fh), wd = R(cx0 + fh + gp, cy - fh / 2, fh * 2, fh);
        [sq, wd].forEach((r, k) => {
          mk('path', g.e, { d: rrd(r, 4) }, 'si-s is-thin');
          const wide = k === 1;
          const bb = bottle(wide ? r.x + r.w * 0.26 : r.x + r.w * 0.5, r.y + r.h * 0.86, r.h * 0.6);
          mk('path', g.e, { d: outline(bb) }, 'si-s is-thin is-dim');
          mk('path', g.e, { d: circ(r.x + 6.5, r.y + 6.5, 2) }, 'si-dot is-mid');
          if (wide) {
            mk('path', g.e, { d: hl(r.x + r.w * 0.52, r.y + r.h * 0.42, r.x + r.w * 0.88) }, 'si-s is-thin is-hi');
            mk('path', g.e, { d: hl(r.x + r.w * 0.52, r.y + r.h * 0.6, r.x + r.w * 0.76) }, 'si-s is-thin is-faint');
          }
        });
        pieces.push({ g, fx: cx0 + (fh * 3 + gp) / 2, fy: cy, sx: b.cx, sy: b.label.y + b.label.h * 0.82 });
      }
      const flashes = pieces.map((p) => F(L, circ(p.sx, p.sy, 3.2), 'si-dot'));

      return {
        dur: 4.0,
        glint: rrd(sh, 14),
        render(t) {
          pool.op(es(t, 0, 0.9));
          plinth.show(es(t, 0, 0.6));
          showBottle(BO, t, 0.05);
          mark.show(es(t, 0.85, 1.15)); l1.show(es(t, 0.9, 1.2)); l2.show(es(t, 0.95, 1.25));
          shFill.op(es(t, 0.8, 1.4) * 0.92);
          frame.show(es(t, 0.75, 1.6));
          head.op(es(t, 1.15, 1.55));
          if (headR) headR.op(es(t, 1.25, 1.65) * 0.9);
          headLine.show(es(t, 1.2, 1.7));
          labels.forEach((l, i) => l.op(es(t, 1.3 + i * 0.08, 1.7 + i * 0.08)));
          seps.forEach((s, i) => s.show(es(t, 1.3 + i * 0.08, 1.8 + i * 0.08)));
          pieces.forEach((p, i) => {
            const a = 1.6 + i * 0.34, e = es(t, a, a + 0.95);
            flashes[i].op(bell(t, a - 0.14, a + 0.34) * 0.95);
            if (!p.g.op(clamp(e / 0.18))) return;
            if (e >= 1) { p.g.set('transform', ''); return; }
            const dx = p.fx - p.sx, dy = p.fy - p.sy, len = Math.hypot(dx, dy) || 1;
            const k = Math.sin(Math.PI * e) * len * 0.13;
            const x = lerp(p.sx, p.fx, e) + (dy / len) * k, y = lerp(p.sy, p.fy, e) - (dx / len) * k;
            const s = lerp(0.28, 1, e);
            p.g.set('transform', `translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)}) translate(${f(-p.fx)} ${f(-p.fy)})`);
          });
        },
      };
    };

    /* BRAND VOICE · what your brand has written becomes one voice (a gold waveform) with sub-voices;
       then a new line of copy is read against it and scored */
    function wave(x0, x1, cy, amp, cyc, ph) {
      const n = Math.max(24, Math.round((x1 - x0) / 3));
      let d = '';
      for (let j = 0; j <= n; j++) {
        const u = j / n, x = lerp(x0, x1, u);
        const env = Math.pow(Math.sin(Math.PI * u), 0.85) * (0.62 + 0.38 * Math.sin(u * 6.1 + ph * 1.7));
        d += (j ? 'L' : 'M') + f(x) + ' ' + f(cy + amp * env * Math.sin(2 * Math.PI * cyc * u + ph));
      }
      return d;
    }
    DRAW.voice = ({ svg, W, H, cmp, id }) => {
      defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const mx = cmp ? m * 0.6 : m;
      const LB = 22;
      let zs, vc, sc;
      if (!cmp) {
        const cx = W * 0.36, gap = clamp(H * 0.08, 26, 44);
        const vh = (H - 2 * mx - 2 * LB - gap) * 0.6;
        vc = R(cx, mx + LB, W - mx - cx, vh);
        sc = R(cx, vc.y + vc.h + gap + LB, vc.w, H - mx - (vc.y + vc.h + gap + LB));
        zs = R(mx, vc.y, cx - mx - clamp(W * 0.07, 30, 56), vc.h);
      } else {
        const avail = H - 2 * mx - 3 * LB - 2 * 14;
        zs = R(mx, mx + LB, W - 2 * mx, avail * 0.17);
        vc = R(mx, zs.y + zs.h + 14 + LB, W - 2 * mx, avail * 0.5);
        sc = R(mx, vc.y + vc.h + 14 + LB, W - 2 * mx, avail * 0.33);
      }
      // what you have written: three pages
      const zl = T(L, zs.x, zs.y - 10, 'YOUR WRITING', 'si-tm is-dim');
      const pages = [];
      {
        const n = 3;
        let pw, ph, xs, ys;
        if (!cmp) {
          ph = Math.min(zs.h * 0.74, zs.w * 1.05); pw = Math.min(ph * 0.76, zs.w - 2 * 14);
          const dx = Math.min(14, (zs.w - pw) / 2), dy = 12;
          const x0 = zs.x + (zs.w - pw - 2 * dx) / 2, y0 = zs.y + (zs.h - ph - 2 * dy) / 2;
          xs = [0, 1, 2].map((k) => x0 + k * dx); ys = [0, 1, 2].map((k) => y0 + k * dy);
        } else {
          const gp = 10; ph = zs.h; pw = Math.min(ph * 1.25, (zs.w - 2 * gp) / 3);
          xs = [0, 1, 2].map((k) => zs.x + k * (pw + gp)); ys = [zs.y, zs.y, zs.y];
        }
        const LN = [[0.82, 0.6, 0.9, 0.7, 0.5], [0.66, 0.9, 0.74, 0.86, 0.4], [0.9, 0.7, 0.62, 0.84, 0.56]];
        for (let k = 0; k < n; k++) {
          const r = R(xs[k], ys[k], pw, ph);
          const pad = Math.min(12, pw * 0.14), nl = cmp ? 3 : 5, ls = (r.h - 2 * pad) / (nl + 0.4);
          const o = { fill: F(L, rrd(r, 6), 'si-f'), frame: new S(L, rrd(r, 6), k === n - 1 ? '' : 'is-dim', false), lines: [] };
          for (let j = 0; j < nl; j++) o.lines.push(new S(L, hl(r.x + pad, r.y + pad + ls * (j + 0.6), r.x + pad + (r.w - 2 * pad) * LN[k][j]), j === 0 ? 'is-dim' : 'is-faint', false));
          pages.push(o);
        }
      }
      // the voice card
      const vl_ = T(L, vc.x, vc.y - 10, 'YOUR VOICE', 'si-tm');
      const vfill = F(L, rrd(vc, 14), 'si-f');
      const vframe = new S(L, rrd(vc, 14));
      const vp = clamp(vc.w * 0.05, 12, 22);
      const tone = 'Calm · Clear · Warm', tfs = cmp ? 15 : 17;
      const toneT = T(L, vc.x + vp, vc.y + vp + tfs * 0.8, tone, 'si-tj is-cream', null, tfs);
      const mainY = vc.y + vp + tfs + (vc.h - vp - tfs) * (cmp ? 0.26 : 0.3);
      const mainAmp = Math.min((vc.h - vp - tfs) * 0.16, 22);
      const main = new S(L, wave(vc.x + vp, vc.x + vc.w - vp, mainY, mainAmp, cmp ? 7 : 9, 0.3), 'is-hi', 'is-hi');
      const SUB = ['Product line', 'Market'];
      const subW = Math.max(...SUB.map((x) => tw(x, 'text', 13))) + 14;
      const subTop = mainY + mainAmp + (cmp ? 8 : 16), subH = (vc.y + vc.h - vp * 0.5 - subTop) / 2;
      const subs = SUB.map((n, j) => {
        const cy = subTop + subH * (j + 0.5);
        return {
          lab: T(L, vc.x + vp, cy + 4.5, n, 'si-tt is-dim', null, 13),
          w: new S(L, wave(vc.x + vp + subW, vc.x + vc.w - vp, cy, Math.min(subH * 0.28, 11), (cmp ? 5 : 7) + j, 1.2 + j * 1.9), 'is-dim', false),
        };
      });
      // links: writing → voice → new copy
      let link1, link2;
      if (!cmp) {
        const ly = vc.y + vc.h / 2;
        link1 = new S(L, hl(zs.x + zs.w + 6, ly, vc.x - 4), 'is-dim', false);
        link2 = new S(L, vl(vc.x + vc.w - 28, vc.y + vc.h + 4, sc.y - 4), 'is-dim', false);
      } else {
        link1 = new S(L, vl(vc.x + vc.w - 22, zs.y + zs.h + 4, vc.y - 4), 'is-dim', false);
        link2 = new S(L, vl(vc.x + vc.w - 22, vc.y + vc.h + 4, sc.y - 4), 'is-dim', false);
      }
      const pulse1 = F(L, circ(0, 0, 3), 'si-dot'), pulse2 = F(L, circ(0, 0, 3), 'si-dot');
      // the new copy, scored
      const sl = T(L, sc.x, sc.y - 10, 'NEW COPY, SCORED', 'si-tm is-dim');
      const sfill = F(L, rrd(sc, 12), 'si-f');
      const sframe = new S(L, rrd(sc, 12), 'is-dim', false);
      const sp = clamp(sc.w * 0.05, 12, 20);
      const COPY = 'A calm, clear serum for every day.';
      const cfs = cmp ? 16 : 19;
      const meterH = 30;
      const clines = wrapEven(COPY, 'jost', cfs, sc.w - 2 * sp);
      const textH = clines.length * cfs * 1.3;
      const ty0 = sc.y + Math.max(sp, (sc.h - meterH - textH) / 2 - 2) + cfs * 0.85;
      const ctext = clines.map((x, k) => T(L, sc.x + sp, ty0 + k * cfs * 1.3, x, 'si-tj', null, cfs));
      const unders = clines.map((x, k) => new S(L, hl(sc.x + sp, ty0 + k * cfs * 1.3 + 6, sc.x + sp + tw(x, 'jost', cfs)), 'is-hi is-thin', false));
      const myy = sc.y + sc.h - sp - 6;
      const okW = tw('ON VOICE', 'mono', 13) + 30;
      const mx0 = sc.x + sp, mx1 = sc.x + sc.w - sp - okW - 10;
      const track = new S(L, hl(mx0, myy, mx1), 'is-faint', false);
      let tk = '';
      for (let j = 0; j <= 4; j++) tk += vl(lerp(mx0, mx1, j / 4), myy - 3, myy + 3);
      const ticks = new S(L, tk, 'is-faint is-thin', false);
      const fillTo = 0.86;
      const mfill = new S(L, hl(mx0, myy, lerp(mx0, mx1, fillTo)), 'is-hi is-bold', 'is-hi');
      const knob = F(L, circ(mx0, myy, 4.5), 'si-dot');
      const okG = G(L);
      const kx = mx1 + 20, ky = myy;
      mk('path', okG.e, { d: circ(kx, ky, 8.5) }, 'si-s is-hi');
      mk('path', okG.e, { d: `M${f(kx - 3.8)} ${f(ky + 0.3)}l2.6 2.6 5-5.4` }, 'si-s is-hi');
      const okT = T(L, kx + 15, ky + 4.5, 'ON VOICE', 'si-tm is-hi');
      const along = (S_, e, P_) => { if (P_.op(e > 0 && e < 1 ? bell(e, 0, 1) : 0)) { const el = S_.m.e, pt = el.getPointAtLength(el.getTotalLength() * e); P_.set('d', circ(pt.x, pt.y, 3)); } };
      return {
        dur: 4.7,
        glint: main.dd,
        render(t) {
          zl.op(es(t, 0, 0.35));
          pages.forEach((o, k) => {
            const a = 0.05 + k * 0.16;
            o.fill.op(es(t, a, a + 0.4) * 0.95);
            o.frame.show(es(t, a, a + 0.6));
            o.lines.forEach((l, j) => l.show(es(t, a + 0.3 + j * 0.05, a + 0.6 + j * 0.05)));
          });
          const e1 = es(t, 0.95, 1.45);
          link1.show(e1); along(link1, e1, pulse1);
          vl_.op(es(t, 1.15, 1.5));
          vfill.op(es(t, 1.2, 1.6) * 0.95);
          vframe.show(es(t, 1.2, 1.8));
          main.show(es(t, 1.5, 2.45));
          toneT.op(es(t, 2.1, 2.5));
          subs.forEach((o, j) => { o.lab.op(es(t, 2.35 + j * 0.15, 2.7 + j * 0.15)); o.w.show(es(t, 2.4 + j * 0.15, 3.0 + j * 0.15)); });
          const e2 = es(t, 2.95, 3.35);
          link2.show(e2); along(link2, e2, pulse2);
          sl.op(es(t, 3.1, 3.4));
          sfill.op(es(t, 3.1, 3.45) * 0.95);
          sframe.show(es(t, 3.1, 3.6));
          ctext.forEach((x) => x.op(es(t, 3.25, 3.55)));
          unders.forEach((u, k) => u.show(es(t, 3.5 + k * 0.25, 3.85 + k * 0.25)));
          track.show(es(t, 3.4, 3.7)); ticks.show(es(t, 3.45, 3.75));
          const mf = es(t, 3.85, 4.4);
          mfill.d(hl(mx0, myy, lerp(mx0, lerp(mx0, mx1, fillTo), mf))).show(mf > 0.004 ? 1 : 0);
          knob.set('d', circ(lerp(mx0, lerp(mx0, mx1, fillTo), mf), myy, 4.5)).op(es(t, 3.8, 3.95));
          okG.op(es(t, 4.3, 4.6)); okT.op(es(t, 4.35, 4.65));
        },
      };
    };

    /* AI PDP · one page splits into five pages, one per market and language */
    DRAW.pdp = ({ svg, W, H, cmp, id }) => {
      defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const MK = [['EN', 'Your site'], ['TH', 'Lazada'], ['VI', 'Shopee'], ['ID', 'Tokopedia'], ['MS', 'Lazada']];
      const LENS = [
        [0.92, 0.6, 0.72, 0.56, 0.64, 0.96, 0.7],
        [0.74, 0.5, 0.82, 0.62, 0.48, 0.88, 0.8],
        [0.96, 0.74, 0.6, 0.68, 0.56, 0.92, 0.62],
        [0.86, 0.66, 0.76, 0.5, 0.72, 0.97, 0.76],
        [0.8, 0.56, 0.66, 0.72, 0.52, 0.9, 0.66],
      ];
      const TH = 46;
      const gap = clamp(W * 0.022, 8, 16);
      const slots = [];
      let tree = null;
      if (!cmp) {
        const treeH = 66;
        const pw = (W - 2 * m - 4 * gap) / 5, ph = Math.min(H - 2 * m - treeH, pw * 2.2);
        const y = (H - ph - treeH) / 2 + treeH;
        for (let i = 0; i < 5; i++) slots.push(R(m + i * (pw + gap), y, pw, ph));
        const busY = y - 20, ly = y - treeH + 12;
        tree = {
          label: T(L, W / 2, ly, 'WRITTEN ONCE', 'si-tm is-dim', 'middle'),
          trunk: new S(L, `M${f(W / 2)} ${f(ly + 12)}V${f(busY)}M${f(slots[0].x + slots[0].w / 2)} ${f(busY)}H${f(slots[4].x + slots[4].w / 2)}`, 'is-dim', false),
          drops: slots.map((q) => new S(L, vl(q.x + q.w / 2, busY, q.y - 1), 'is-dim', false)),
        };
      } else {
        const mx = m * 0.6;
        const pw = (W - 2 * mx - 2 * gap) / 3, ph = Math.min((H - 2 * mx - gap) / 2, pw * 1.7);
        const y0 = (H - (2 * ph + gap)) / 2;
        for (let i = 0; i < 3; i++) slots.push(R(mx + i * (pw + gap), y0, pw, ph));
        const x1 = (W - (2 * pw + gap)) / 2;
        for (let i = 0; i < 2; i++) slots.push(R(x1 + i * (pw + gap), y0 + ph + gap, pw, ph));
      }
      const sw = cmp ? W * 0.5 : Math.min(W * 0.3, (H - 2 * m) / 1.45), shh = sw * 1.42;
      const src = R((W - sw) / 2, (H - shh) / 2, sw, shh);

      function geom(r, th, lens) {
        const rad = Math.min(9, r.w * 0.07), pad = r.w * 0.1, iw = r.w - 2 * pad;
        const ih = Math.min(iw * 0.8, r.h * 0.34);
        const iy = r.y + th + pad * 0.9;
        const bb = bottle(r.x + r.w / 2, iy + ih * 0.88, ih * 0.72);
        const avail = r.y + r.h - pad - (iy + ih);
        const ls = Math.min(clamp(r.h * 0.05, 6, 14), avail / 8.4);
        let y = iy + ih + ls * 1.5;
        const x0 = r.x + pad, lines = [], dots = [];
        lines.push(hl(x0, y, x0 + iw * lens[0])); y += ls;
        lines.push(hl(x0, y, x0 + iw * lens[1])); y += ls * 1.35;
        for (let k = 0; k < 3; k++) { dots.push(circ(x0 + 1.6, y, 1.4)); lines.push(hl(x0 + 8, y, x0 + 8 + (iw - 8) * lens[2 + k])); y += ls; }
        y += ls * 0.35;
        lines.push(hl(x0, y, x0 + iw * lens[5])); y += ls;
        lines.push(hl(x0, y, x0 + iw * lens[6]));
        return { frame: rrd(r, rad), band: hl(r.x + 1, r.y + th, r.x + r.w - 1), img: rrd(R(x0, iy, iw, ih), Math.min(5, iw * 0.05)), bot: outline(bb), lines, dots: dots.join(''), pad };
      }
      // copies in reverse so EN (the original) is on top
      const C = [];
      for (let i = 4; i >= 0; i--) {
        const g0 = geom(src, TH, LENS[0]);
        const c = {
          i,
          fill: F(L, g0.frame, 'si-f'),
          frame: new S(L, g0.frame),
          band: new S(L, g0.band, 'is-faint', false),
          img: new S(L, g0.img, 'is-dim', false),
          bot: new S(L, g0.bot, 'is-dim is-thin', false),
          lines: g0.lines.map((d, k) => new S(L, d, (k < 2 ? 'is-bold ' : '') + (k > 4 ? 'is-faint' : 'is-dim'), false)),
          dots: F(L, g0.dots, 'si-dot is-mid'),
          key: '',
        };
        const s = slots[i], pad = s.w * 0.1;
        c.code = T(L, s.x + pad, s.y + 21, MK[i][0], 'si-tm is-hi', null, 15);
        c.mkt = T(L, s.x + pad, s.y + 37, MK[i][1], 'si-tt is-dim', null, 13);
        C[i] = c;
      }
      const order = [0, 1, 2, 3, 4];
      return {
        dur: 3.8,
        glint: rrd(slots[0], Math.min(9, slots[0].w * 0.07)),
        render(t) {
          if (tree) {
            tree.label.op(es(t, 2.3, 2.7));
            tree.trunk.show(es(t, 2.35, 2.9));
            tree.drops.forEach((d, i) => d.show(es(t, 2.7 + i * 0.05, 2.95 + i * 0.05)));
          }
          order.forEach((i) => {
            const c = C[i];
            const a = 1.3 + i * 0.07, e = i === 0 && t < a ? 0 : es(t, a, a + 1.0);
            const before = t < 1.3;
            if (i > 0 && before) {
              c.fill.op(0); c.frame.show(0); c.band.show(0); c.img.show(0); c.bot.show(0); c.dots.op(0);
              c.lines.forEach((l) => l.show(0)); c.code.op(0); c.mkt.op(0);
              return;
            }
            const rw = 2.45 + i * 0.12;
            const lens = i > 0 && t >= rw ? LENS[i] : LENS[0];
            const key = e.toFixed(4) + (lens === LENS[0] ? 'a' : 'b');
            if (key !== c.key) {
              c.key = key;
              const g = geom(lr(src, slots[i], e), TH, lens);
              c.fill.set('d', g.frame); c.frame.d(g.frame); c.band.d(g.band); c.img.d(g.img); c.bot.d(g.bot);
              c.dots.set('d', g.dots); c.lines.forEach((l, k) => l.d(g.lines[k]));
            }
            if (i === 0 && before) {
              c.fill.op(es(t, 0, 0.5) * 0.95);
              c.frame.show(es(t, 0, 0.7));
              c.band.show(es(t, 0.25, 0.7));
              c.img.show(es(t, 0.35, 0.9));
              c.bot.show(es(t, 0.45, 1.05));
              c.lines.forEach((l, k) => l.show(es(t, 0.6 + k * 0.05, 0.95 + k * 0.05)));
              c.dots.op(es(t, 0.8, 1.1));
            } else {
              c.fill.op(0.95); c.frame.show(1); c.band.show(1); c.img.show(1); c.bot.show(1);
              if (i === 0) { c.lines.forEach((l) => l.show(1)); c.dots.op(1); }
              else if (t < rw) { const o = 1 - seg(e, 0.05, 0.4); c.lines.forEach((l) => l.show(1, o)); c.dots.op(o); }
              else { c.lines.forEach((l, k) => l.show(es(t, rw + k * 0.05, rw + k * 0.05 + 0.4))); c.dots.op(es(t, rw + 0.1, rw + 0.4)); }
            }
            const tg = 2.3 + i * 0.12;
            c.code.op(es(t, tg, tg + 0.4)); c.mkt.op(es(t, tg + 0.08, tg + 0.48));
          });
        },
      };
    };

    /* AI IMAGE STUDIO · one product photo recomposes into five sizes, labelled by ratio; then a sheet
       of offers stamps one campaign template onto every size (campaign frames) */
    DRAW.image = ({ svg, W, H, cmp, id }) => {
      const P = defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const RAT = [['1:1', 1], ['4:5', 0.8], ['9:16', 0.5625], ['16:9', 16 / 9], ['4:1', 4]];
      const SR = cmp ? 1.12 : 1.3;                       // the offer sheet's width : height
      const ra = (i) => (i === 'S' ? SR : RAT[i][1]);
      const rows = cmp ? [[0, 1, 2], [3, 'S'], [4]] : [[0, 1, 2, 3], ['S', 4]];
      const LBL = 26, gap = clamp(W * 0.024, 10, 18);
      const mx = cmp ? m * 0.6 : m;
      let hs = rows.map((row) => (W - 2 * mx - gap * (row.length - 1)) / row.reduce((s, i) => s + ra(i), 0));
      if (!cmp) hs[1] = Math.min(hs[1], hs[0] * 0.8);
      else { hs[1] = Math.min(hs[1], hs[0] * 0.95); hs[2] = Math.min(hs[2], hs[0] * 0.62); }
      const tot = (a) => a.reduce((s, h) => s + h, 0) + rows.length * LBL + gap * (rows.length - 1);
      const k = Math.min(1, (H - 2 * m * 0.8) / tot(hs));
      hs = hs.map((h) => h * k);
      const slots = {};
      let y = (H - tot(hs)) / 2;
      rows.forEach((row, ri) => {
        const h = hs[ri], rw = row.reduce((s, i) => s + ra(i) * h, 0) + gap * (row.length - 1);
        let x = (W - rw) / 2;
        row.forEach((i) => { slots[i] = R(x, y, ra(i) * h, h); x += ra(i) * h + gap; });
        y += h + LBL + gap;
      });
      const sw = Math.min(cmp ? W * 0.7 : W * 0.46, ((H - 2 * m) * 0.78 * 4) / 3);
      const src = R((W - sw) / 2, (H - (sw * 3) / 4) / 2, sw, (sw * 3) / 4);
      const sun = new S(L, circ(src.x + src.w / 2, src.y + src.h * 0.5, src.h * 0.3), 'is-faint', false);
      const srcPool = F(L, `M${f(src.x + src.w * 0.15)} ${f(src.y + src.h * 0.86)}a${f(src.w * 0.35)} ${f(src.h * 0.06)} 0 1 0 ${f(src.w * 0.7)} 0a${f(src.w * 0.35)} ${f(src.h * 0.06)} 0 1 0 ${f(-src.w * 0.7)} 0Z`, '', { fill: P.pool });
      const srcLab = T(L, src.x, src.y - 12, 'YOUR PRODUCT PHOTO', 'si-tm is-dim');
      const rad = (r) => Math.min(8, Math.min(r.w, r.h) * 0.08);
      const plinthD = (r, fb) => (r.w / r.h > 1.4 ? hl(r.x + r.w * 0.05, fb.by, fb.cx + fb.h * 0.6) : hl(r.x + r.w * 0.08, fb.by, r.x + r.w * 0.92));
      // the offer sheet
      const so = slots.S, OF = ['Gift set', 'Bundle', 'New in'];
      const sFill = F(L, rrd(so, rad(so)), 'si-f');
      const sFrame = new S(L, rrd(so, rad(so)), 'is-dim', false);
      const sLab = T(L, so.x, so.y + so.h + 19, 'OFFERS', 'si-tm is-dim');
      const orh = so.h / 3;
      const offers = OF.map((txt, j) => {
        const cy = so.y + orh * (j + 0.5);
        return {
          sep: j ? new S(L, hl(so.x + 8, so.y + orh * j, so.x + so.w - 8), 'is-faint is-thin', false) : null,
          dot: F(L, circ(so.x + 14, cy, 3), 'si-dot'),
          txt: T(L, so.x + 25, cy + 4.5, txt, 'si-tt', null, 13),
          hi: F(L, rrd(R(so.x + 4, so.y + orh * j + 3, so.w - 8, orh - 6), 5), 'si-f is-wash'),
        };
      });
      const O = [];
      for (let i = 0; i < 5; i++) {
        const fb = fitB(src, 0.92), bb = bottle(fb.cx, fb.by, fb.h);
        const o = { i, key: -1 };
        o.fill = F(L, rrd(src, rad(src)), 'si-f');
        o.frame = new S(L, rrd(src, rad(src)));
        o.plinth = new S(L, plinthD(src, fb), 'is-faint', false);
        o.bot = mkBottle(L, bb, i === 4);
        const s = slots[i];
        o.lbl = T(L, s.x, s.y + s.h + 19, RAT[i][0], 'si-tm is-dim');
        // the campaign template, stamped on later: headline, line and offer
        if (RAT[i][1] > 1.5) {
          const x0 = s.x + s.w * 0.52, x1 = s.x + s.w * 0.9;
          const pill = R(x0, s.y + s.h * 0.64, Math.min(s.w * 0.16, 80), Math.max(8, s.h * 0.13));
          o.hd = [
            new S(L, hl(x0, s.y + s.h * 0.36, x1), 'is-bold', false),
            new S(L, hl(x0, s.y + s.h * 0.52, lerp(x0, x1, 0.62)), 'is-dim', false),
          ];
          o.badgeF = F(L, rrd(pill, pill.h / 2), '', { fill: P.gold });
          o.badge = new S(L, rrd(pill, pill.h / 2), 'is-hi', false);
        } else {
          const u = Math.min(s.w, s.h), br = u * 0.085;
          o.hd = [
            new S(L, hl(s.x + s.w * 0.14, s.y + s.h * 0.1, s.x + s.w * 0.6), 'is-bold', false),
            new S(L, hl(s.x + s.w * 0.14, s.y + s.h * 0.1 + Math.max(6, u * 0.07), s.x + s.w * 0.42), 'is-dim is-thin', false),
          ];
          const bc = { x: s.x + s.w - br - u * 0.08, y: s.y + br + u * 0.08 };
          o.badgeF = F(L, circ(bc.x, bc.y, br), '', { fill: P.gold });
          o.badge = new S(L, circ(bc.x, bc.y, br), 'is-hi', false);
        }
        O.push(o);
      }
      const drawer = O[4];
      const ST = 3.45, SS = 0.2;     // template stamps, one size after another
      return {
        dur: ST + 4 * SS + 0.6,
        glint: rrd(slots[4], rad(slots[4])),
        render(t) {
          sun.show(es(t, 0.3, 1.0), 1 - seg(t, 1.3, 1.7));
          srcPool.op(es(t, 0, 0.8) * (1 - seg(t, 1.35, 1.8)));
          srcLab.op(es(t, 0.1, 0.5) * (1 - seg(t, 1.25, 1.55)));
          sFill.op(es(t, 2.75, 3.1) * 0.95);
          sFrame.show(es(t, 2.75, 3.25));
          sLab.op(es(t, 2.9, 3.25));
          offers.forEach((r, j) => {
            const a = 2.95 + j * 0.09;
            if (r.sep) r.sep.show(es(t, a, a + 0.3));
            r.dot.op(es(t, a + 0.05, a + 0.3));
            r.txt.op(es(t, a + 0.08, a + 0.38));
            // the row lights while its offer is stamped
            let h = 0;
            O.forEach((o) => { if (o.i % 3 === j) h = Math.max(h, bell(t, ST + o.i * SS - 0.05, ST + o.i * SS + 0.45)); });
            r.hi.op(h);
          });
          O.forEach((o) => {
            const a = 1.4 + o.i * 0.08, e = es(t, a, a + 1.05);
            const before = t < 1.4;
            if (before && o !== drawer) {
              o.fill.op(0); o.frame.show(0); o.plinth.show(0); stillBottle(o.bot, 0); o.lbl.op(0); o.hd.forEach((h) => h.show(0)); o.badge.show(0); o.badgeF.op(0);
              return;
            }
            const kk = Math.round(e * 2000);
            if (kk !== o.key) {
              o.key = kk;
              const r = lr(src, slots[o.i], e);
              const A = fitB(src, 0.92), B = fitB(slots[o.i], 0.92);
              const fb = { cx: lerp(A.cx, B.cx, e), by: lerp(A.by, B.by, e), h: lerp(A.h, B.h, e) };
              o.fill.set('d', rrd(r, rad(r))); o.frame.d(rrd(r, rad(r)));
              o.plinth.d(plinthD(r, fb));
              setBottle(o.bot, bottle(fb.cx, fb.by, fb.h));
            }
            if (before) {
              o.fill.op(es(t, 0, 0.5) * 0.95);
              o.frame.show(es(t, 0, 0.75));
              o.plinth.show(es(t, 0.3, 0.8));
              showBottle(o.bot, t, 0.2);
            } else {
              o.fill.op(0.95); o.frame.show(1); o.plinth.show(1); stillBottle(o.bot, 1);
            }
            const la = 2.45 + o.i * 0.08;
            o.lbl.op(es(t, la, la + 0.4));
            const sa = ST + o.i * SS;
            o.hd.forEach((h, k) => h.show(es(t, sa + k * 0.08, sa + 0.36 + k * 0.08)));
            o.badge.show(es(t, sa + 0.1, sa + 0.42));
            o.badgeF.op(es(t, sa + 0.25, sa + 0.5));
          });
        },
      };
    };

    /* MINI APPS · one click each: Product Swap puts your product into a banner;
       AI Feature Cards makes feature cards, each one checked against a source */
    DRAW.mini = ({ svg, W, H, cmp, id }) => {
      const P = defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const mx = cmp ? m * 0.6 : m;
      const LB = 24, gapB = cmp ? 24 : 34;
      const avail = H - 2 * mx - 2 * LB - gapB;
      const topH = avail * (cmp ? 0.47 : 0.5), botH = avail - topH;
      // PRODUCT SWAP
      const y1 = mx + LB;
      const lab1 = T(L, mx, y1 - 10, 'PRODUCT SWAP', 'si-tm');
      const arrowW = cmp ? 30 : 46;
      const thW = Math.min(cmp ? W * 0.22 : W * 0.18, topH * 0.72), thH = Math.min(thW * 1.25, topH);
      const banX = mx + thW + arrowW, banW = W - mx - banX, banH = Math.min(topH, banW / 1.7);
      const ban = R(banX, y1 + (topH - banH) / 2, banW, banH);
      const th = R(mx, ban.y + (banH - thH) / 2 - (cmp ? 0 : 8), thW, thH);
      const thLab = cmp ? null : T(L, th.x, th.y + th.h + 20, 'Your product', 'si-tt is-dim', null, 13);
      const thFill = F(L, rrd(th, 8), 'si-f');
      const thFrame = new S(L, rrd(th, 8), 'is-dim', false);
      const tb = fitB(R(th.x, th.y, th.w, th.h), 0.92);
      const thBot = mkBottle(L, bottle(tb.cx, tb.by, tb.h), false);
      const arrow = new S(L, `M${f(th.x + th.w + 8)} ${f(ban.y + ban.h / 2)}H${f(ban.x - 8)}M${f(ban.x - 13)} ${f(ban.y + ban.h / 2 - 5)}l5 5-5 5`, 'is-dim', false);
      const banFill = F(L, rrd(ban, 10), 'si-f');
      const banFrame = new S(L, rrd(ban, 10));
      // the slot in the banner: another product (a plain jar) that gives way to yours
      const slot = R(ban.x + ban.w * 0.06, ban.y + ban.h * 0.1, ban.w * 0.4, ban.h * 0.8);
      const fb = fitB(slot, 0.95);
      const jh = fb.h * 0.62, jw = jh * 0.82, jx = fb.cx - jw / 2, jy = fb.by - jh;
      const jar = new S(L, rrd(R(jx, jy + jh * 0.2, jw, jh * 0.8), jw * 0.14) + rrd(R(jx + jw * 0.08, jy, jw * 0.84, jh * 0.18), 3), 'is-faint', false);
      const plinth = new S(L, hl(slot.x + slot.w * 0.05, fb.by, slot.x + slot.w * 0.95), 'is-faint', false);
      const pool = F(L, `M${f(fb.cx - slot.w * 0.38)} ${f(fb.by)}a${f(slot.w * 0.38)} ${f(fb.h * 0.08)} 0 1 0 ${f(slot.w * 0.76)} 0a${f(slot.w * 0.38)} ${f(fb.h * 0.08)} 0 1 0 ${f(-slot.w * 0.76)} 0Z`, '', { fill: P.pool });
      const hx0 = ban.x + ban.w * 0.54, hx1 = ban.x + ban.w - ban.w * 0.07;
      const head = [
        new S(L, hl(hx0, ban.y + ban.h * 0.34, hx1), 'is-bold', false),
        new S(L, hl(hx0, ban.y + ban.h * 0.48, lerp(hx0, hx1, 0.66)), 'is-dim', false),
        new S(L, rrd(R(hx0, ban.y + ban.h * 0.62, Math.min(ban.w * 0.2, 86), Math.max(10, ban.h * 0.11)), Math.max(5, ban.h * 0.055)), 'is-hi', false),
      ];
      const mover = mkBottle(L, bottle(tb.cx, tb.by, tb.h));
      const A0 = { cx: tb.cx, by: tb.by, h: tb.h }, A1 = { cx: fb.cx, by: fb.by, h: fb.h };
      let mk_ = -1;
      // AI FEATURE CARDS
      const y2 = y1 + topH + gapB + LB;
      const lab2 = T(L, mx, y2 - 10, 'AI FEATURE CARDS', 'si-tm');
      const cg = cmp ? 8 : clamp(W * 0.025, 12, 18);
      const cw = (W - 2 * mx - 2 * cg) / 3, ch = Math.min(botH, cw * (cmp ? 1.1 : 0.8));
      const cy0 = y2 + (botH - ch) / 2;
      const ICON = [
        (x, y, r) => circ(x, y, r) + circ(x, y, r * 0.35),
        (x, y, r) => leaf(x, y, r * 1.5),
        (x, y, r) => `M${f(x)} ${f(y - r)}C${f(x + r * 0.9)} ${f(y - r * 0.1)} ${f(x + r * 0.9)} ${f(y + r)} ${f(x)} ${f(y + r)}C${f(x - r * 0.9)} ${f(y + r)} ${f(x - r * 0.9)} ${f(y - r * 0.1)} ${f(x)} ${f(y - r)}Z`,
      ];
      const cards = [0, 1, 2].map((i) => {
        const r = R(mx + i * (cw + cg), cy0, cw, ch);
        const pad = Math.min(12, cw * 0.11), ir = Math.min(9, ch * 0.08);
        const o = {};
        o.fill = F(L, rrd(r, 10), 'si-f');
        o.frame = new S(L, rrd(r, 10), 'is-dim', false);
        o.icon = new S(L, ICON[i](r.x + pad + ir, r.y + pad + ir, ir), 'is-hi is-thin', false);
        const ly = r.y + pad + ir * 2 + Math.max(10, ch * 0.1);
        const lsp = Math.max(9, ch * 0.09);
        o.lines = [
          new S(L, hl(r.x + pad, ly, r.x + r.w - pad - cw * 0.12), 'is-bold', false),
          new S(L, hl(r.x + pad, ly + lsp * 1.25, r.x + r.w - pad), 'is-faint', false),
          new S(L, hl(r.x + pad, ly + lsp * 2.1, r.x + r.w - pad - cw * 0.28), 'is-faint', false),
        ];
        const by = r.y + r.h - pad - 9;
        o.div = new S(L, hl(r.x + pad, by - 15, r.x + r.w - pad), 'is-faint is-thin', false);
        o.ok = G(L);
        mk('path', o.ok.e, { d: circ(r.x + pad + 7.5, by, 7.5) }, 'si-s is-hi');
        mk('path', o.ok.e, { d: `M${f(r.x + pad + 4)} ${f(by + 0.3)}l2.4 2.4 4.4-4.8` }, 'si-s is-hi');
        o.src = T(L, r.x + pad + 21, by + 4.5, 'SOURCE', 'si-tm is-dim');
        return o;
      });
      return {
        dur: 4.7,
        glint: rrd(ban, 10),
        render(t) {
          lab1.op(es(t, 0, 0.35));
          thFill.op(es(t, 0.05, 0.45) * 0.95); thFrame.show(es(t, 0.05, 0.6));
          if (thLab) thLab.op(es(t, 0.3, 0.6));
          showBottle(thBot, t, 0.15, 0.8, 0.6);
          banFill.op(es(t, 0.2, 0.6) * 0.95); banFrame.show(es(t, 0.2, 0.95));
          plinth.show(es(t, 0.5, 0.9));
          jar.show(es(t, 0.55, 1.0), 1 - es(t, 1.45, 1.85));
          head.forEach((h, k) => h.show(es(t, 0.7 + k * 0.1, 1.1 + k * 0.1)));
          arrow.show(es(t, 1.0, 1.3));
          // your product travels into the banner along a soft arc
          const e = es(t, 1.25, 2.15);
          const kk = Math.round(e * 1500);
          if (kk !== mk_) {
            mk_ = kk;
            const lift = Math.sin(Math.PI * e) * Math.min(40, ban.h * 0.22);
            setBottle(mover, bottle(lerp(A0.cx, A1.cx, e), lerp(A0.by, A1.by, e) - lift, lerp(A0.h, A1.h, e)));
          }
          stillBottle(mover, t < 1.25 ? 0 : 1);
          pool.op(es(t, 2.0, 2.4));
          lab2.op(es(t, 2.3, 2.6));
          cards.forEach((o, i) => {
            const a = 2.4 + i * 0.32;
            o.fill.op(es(t, a, a + 0.35) * 0.95);
            o.frame.show(es(t, a, a + 0.5));
            o.icon.show(es(t, a + 0.2, a + 0.55));
            o.lines.forEach((l, k) => l.show(es(t, a + 0.25 + k * 0.06, a + 0.55 + k * 0.06)));
            o.div.show(es(t, a + 0.4, a + 0.7));
            o.src.op(es(t, a + 0.5, a + 0.8));
            o.ok.op(es(t, a + 0.75, a + 1.0));
          });
        },
      };
    };

    /* AI VIDEO STUDIO · a still frame gains sprocket holes, a playhead runs, it becomes three feed videos */
    DRAW.video = ({ svg, W, H, cmp, id }) => {
      const P = defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const sw = Math.min(cmp ? W * 0.68 : W * 0.44, (H - 2 * m) * 0.5 * 1.6);
      const sh = sw / 1.6;
      const band = clamp(sh * 0.17, 14, 30);
      const trackGap = 30;
      const blockH = sh + 2 * band + trackGap + 10;
      const r = R((W - sw) / 2, (H - blockH) / 2 + band, sw, sh);
      const fade = P.fadex;
      // neighbouring cells of the strip
      const gc = band * 0.9;
      const nb = [R(r.x - r.w - gc, r.y, r.w, r.h), R(r.x + r.w + gc, r.y, r.w, r.h)];
      const nbs = nb.map((q) => {
        const s = new S(L, rrd(q, 6), 'is-dim', false).paint(fade);
        const fb = fitB(q, 0.9), bb = bottle(fb.cx, fb.by, fb.h);
        const o = new S(L, outline(bb), 'is-faint', false).paint(fade);
        return [s, o];
      });
      // strip edges and sprocket holes
      const eTop = new S(L, hl(0, r.y - band, W), 'is-dim', false).paint(fade);
      const eBot = new S(L, hl(0, r.y + r.h + band, W), 'is-dim', false).paint(fade);
      const hw = band * 0.48, hh = band * 0.42, pitch = hw * 2.15;
      const holes = [];
      for (let x = r.x + r.w / 2 - Math.floor((r.x + r.w / 2) / pitch) * pitch; x < W; x += pitch) {
        if (x - hw / 2 < 2 || x + hw / 2 > W - 2) continue;
        const dist = Math.abs(x - (r.x + r.w / 2)) / (W / 2);
        [r.y - band / 2 - hh / 2, r.y + r.h + band / 2 - hh / 2].forEach((yy) => {
          holes.push({ s: new S(L, rrd(R(x - hw / 2, yy, hw, hh), hh * 0.3), 'is-dim', false).paint(fade), dist });
        });
      }
      // the frame and its bottle
      const fill = F(L, rrd(r, 8), 'si-f');
      const frame = new S(L, rrd(r, 8));
      const fb0 = fitB(r, 0.9);
      const BO = mkBottle(L, bottle(fb0.cx, fb0.by, fb0.h));
      const plinth = new S(L, hl(r.x + r.w * 0.12, fb0.by, r.x + r.w * 0.88), 'is-faint', false);
      const sweep = new S(L, vl(r.x, r.y + 8, r.y + r.h - 8), 'is-hi', 'is-hi');
      // timeline and playhead
      const ty = r.y + r.h + band + trackGap;
      const track = new S(L, hl(r.x, ty, r.x + r.w), 'is-faint', false);
      let tk = '';
      for (let k = 0; k <= 8; k++) tk += vl(r.x + (r.w * k) / 8, ty - (k % 4 ? 2.5 : 4.5), ty + (k % 4 ? 2.5 : 4.5));
      const ticks = new S(L, tk, 'is-faint is-thin', false);
      const done = new S(L, hl(r.x, ty, r.x + 1), 'is-hi', false);
      const head = new S(L, vl(r.x, r.y - band - 6, ty + 7), 'is-hi', 'is-hi');
      const knob = F(L, circ(r.x, ty, 4), 'si-dot');
      // three vertical videos
      const vgap = cmp ? 10 : clamp(W * 0.04, 12, 26);
      const vh = Math.min(H - 2 * m - 30, (((W - 2 * m * (cmp ? 0.35 : 1.4) - 2 * vgap) / 3) * 16) / 9);
      const vw = (vh * 9) / 16;
      const vy = (H - vh - 30) / 2;
      const vx0 = (W - (3 * vw + 2 * vgap)) / 2;
      const VS = [0, 1, 2].map((i) => R(vx0 + i * (vw + vgap), vy, vw, vh));
      const FR = [{ s: 1.08, dy: -0.02 }, { s: 0.82, dy: -0.12 }, { s: 0.66, dy: -0.04 }];
      const NAMES = ['Feed', 'Stories', 'Marketplace'];
      const PROG = [0.62, 0.34, 0.8];
      const V = VS.map((s, i) => {
        const o = { i, key: -1 };
        o.fill = F(L, rrd(r, 8), 'si-f');
        o.frame = new S(L, rrd(r, 8));
        o.bot = mkBottle(L, bottle(fb0.cx, fb0.by, fb0.h), false);
        const px0 = s.x + 9, px1 = s.x + s.w - 9, py = s.y + s.h - 12;
        o.bar = new S(L, hl(px0, py, px1), 'is-faint', false);
        o.fillBar = new S(L, hl(px0, py, lerp(px0, px1, PROG[i])), 'is-hi', false);
        o.extra = [];
        if (i === 1) {
          o.extra.push(new S(L, hl(s.x + s.w * 0.18, s.y + s.h * 0.74, s.x + s.w * 0.82), 'is-bold', false));
          o.extra.push(new S(L, hl(s.x + s.w * 0.28, s.y + s.h * 0.8, s.x + s.w * 0.72), 'is-dim', false));
        }
        if (i === 2) o.extra.push(new S(L, rrd(R(s.x + s.w * 0.25, s.y + s.h * 0.76, s.w * 0.5, Math.max(10, s.h * 0.06)), s.h * 0.03), 'is-hi', false));
        o.lbl = T(L, s.x + s.w / 2, s.y + s.h + 22, NAMES[i], 'si-tt is-dim', 'middle', 13);
        return o;
      });
      const target = (i) => {
        const s = VS[i], b = fitB(s, FR[i].s);
        return { cx: b.cx, by: b.by + s.h * FR[i].dy, h: b.h };
      };
      return {
        dur: 4.8,
        glint: rrd(VS[1], 8),
        render(t) {
          const out = 1 - seg(t, 3.0, 3.45);          // the strip goes away as the videos form
          const p = inOut(seg(t, 2.0, 3.1));          // the playhead
          const moving = t >= 3.15;
          fill.op(moving ? 0 : es(t, 0, 0.5) * 0.95);
          frame.show(moving ? 0 : es(t, 0, 0.8));
          const dx = lerp(-1, 1, p) * r.w * 0.05 * bell(t, 1.9, 3.1);
          if (!moving) setBottle(BO, bottle(fb0.cx + dx, fb0.by, fb0.h));
          showBottle(BO, t, 0.2, 1, moving ? 0 : 1);
          plinth.show(es(t, 0.4, 0.9), moving ? 0 : 1);
          eTop.show(es(t, 1.0, 1.5), out); eBot.show(es(t, 1.05, 1.55), out);
          holes.forEach((h) => { const a = 1.0 + h.dist * 0.6; h.s.show(es(t, a, a + 0.3), out); });
          nbs.forEach(([s, o]) => { s.show(es(t, 1.15, 1.7), out); o.show(es(t, 1.3, 1.8), out); });
          track.show(es(t, 1.55, 1.95), out); ticks.show(es(t, 1.6, 2.0), out);
          const hx = lerp(r.x, r.x + r.w, p);
          const hop = es(t, 1.8, 2.0) * out;
          head.d(vl(hx, r.y - band - 6, ty + 7)).show(1, hop);
          knob.set('d', circ(hx, ty, 4)).op(hop);
          done.d(hl(r.x, ty, hx)).show(p > 0.005 ? 1 : 0, out);
          const sx = lerp(r.x + 12, r.x + r.w - 12, p);
          sweep.d(vl(sx, r.y + 8, r.y + r.h - 8)).show(1, bell(t, 2.0, 3.1) * 0.7);
          V.forEach((o) => {
            const a = 3.15 + o.i * 0.08, e = es(t, a, a + 0.95);
            if (!moving) { o.fill.op(0); o.frame.show(0); stillBottle(o.bot, 0); o.bar.show(0); o.fillBar.show(0); o.extra.forEach((x) => x.show(0)); o.lbl.op(0); return; }
            const kk = Math.round(e * 2000);
            if (kk !== o.key) {
              o.key = kk;
              const q = lr(r, VS[o.i], e), B = target(o.i), A = { cx: fb0.cx + r.w * 0.05 * 0, by: fb0.by, h: fb0.h };
              o.fill.set('d', rrd(q, 8)); o.frame.d(rrd(q, 8));
              setBottle(o.bot, bottle(lerp(A.cx, B.cx, e), lerp(A.by, B.by, e), lerp(A.h, B.h, e)));
            }
            o.fill.op(0.95); o.frame.show(1); stillBottle(o.bot, 1);
            const la = 3.95 + o.i * 0.1;
            o.bar.show(es(t, la, la + 0.3)); o.fillBar.show(es(t, la + 0.15, la + 0.7));
            o.extra.forEach((x, k) => x.show(es(t, la + 0.1 + k * 0.1, la + 0.5 + k * 0.1)));
            o.lbl.op(es(t, la + 0.1, la + 0.5));
          });
        },
      };
    };

    /* AI RANK MONITOR · a shopper's question goes to three assistants; your brand lights up in some answers */
    DRAW.rank = ({ svg, W, H, cmp, id }) => {
      const P = defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const Q = 'Which serum is best for dry skin?';
      const AS = ['ChatGPT', 'Gemini', 'Perplexity'];
      const LIT = [true, false, true];
      const NA = AS.length;
      const fs = cmp ? 18 : 23;
      let qx, qw, qy, rx0, rx1, ry0, ry1;
      if (!cmp) { qx = m; qw = W * 0.34 - m * 0.4; rx0 = W * 0.42; rx1 = W - m; ry0 = m + 6; ry1 = H - m - 50; }
      else { qx = m * 0.6; qw = W - m * 1.2; rx0 = qx; rx1 = W - m * 0.6; }
      const qpad = 14;
      const qlines = wrapEven(Q, 'jost', fs, qw - 2 * qpad);
      const qh = qlines.length * fs * 1.28 + 2 * qpad - fs * 0.28 + 4;
      if (!cmp) qy = (H - qh) / 2 - 4; else qy = m * 0.6 + 22;
      if (cmp) { ry0 = qy + qh + 30; ry1 = H - m * 0.6 - 44; }
      const qlab = T(L, qx, qy - 11, 'A SHOPPER ASKS', 'si-tm is-dim');
      const qr = R(qx, qy, qw, qh);
      const qfill = F(L, rrd(qr, 12), 'si-f');
      const qframe = new S(L, rrd(qr, 12));
      const qtext = qlines.map((s, k) => T(L, qx + qpad, qy + qpad + fs * 0.8 + k * fs * 1.28, '', 'si-tj', null, fs));
      const rowH = (ry1 - ry0) / NA;
      const ry = (i) => ry0 + rowH * (i + 0.5);
      const spineX = cmp ? qx + 16 : (qx + qw + rx0) / 2 - 4;
      const nodeX = cmp ? spineX + 34 : rx0 + 16, nr = 14;
      const branches = AS.map((_, i) => {
        const pts = cmp
          ? [[spineX, qy + qh], [spineX, ry(i)], [nodeX - nr, ry(i)]]
          : [[qx + qw, qy + qh / 2], [spineX, qy + qh / 2], [spineX, ry(i)], [nodeX - nr, ry(i)]];
        return new S(L, poly(pts, 10), 'is-dim', false);
      });
      const pulses = AS.map(() => F(L, circ(0, 0, 3), 'si-dot'));
      const SYM = [
        (x, y) => circ(x, y, 6) + circ(x, y, 1.6),
        (x, y) => `M${f(x)} ${f(y - 7)}L${f(x + 7)} ${f(y)}L${f(x)} ${f(y + 7)}L${f(x - 7)} ${f(y)}Z`,
        (x, y) => `M${f(x)} ${f(y - 6.5)}L${f(x + 6.5)} ${f(y + 5)}H${f(x - 6.5)}Z`,
        (x, y) => circ(x - 2.6, y, 4.6) + circ(x + 2.6, y, 4.6),
        (x, y) => rrd(R(x - 5.5, y - 5.5, 4.6, 4.6), 1) + rrd(R(x + 0.9, y - 5.5, 4.6, 4.6), 1) + rrd(R(x - 5.5, y + 0.9, 4.6, 4.6), 1) + rrd(R(x + 0.9, y + 0.9, 4.6, 4.6), 1),
      ];
      const nameW = Math.max(...AS.map((s) => tw(s, 'text', 14)));
      const ax = nodeX + nr + 10 + nameW + 14;
      const ch = Math.min(rowH * 0.66, 34);
      const rows = AS.map((n, i) => {
        const y = ry(i);
        const o = {};
        o.nodeF = F(L, circ(nodeX, y, nr), 'si-f');
        o.node = new S(L, circ(nodeX, y, nr), '', true);
        o.sym = new S(L, SYM[i](nodeX, y), 'is-hi is-thin', false);
        o.name = T(L, nodeX + nr + 10, y + 5, n, 'si-tt', null, 14);
        const cr = R(ax, y - ch / 2, rx1 - ax, ch);
        o.card = new S(L, rrd(cr, 8), 'is-dim', false);
        const txt = LIT[i] ? 'Your brand' : 'Other brand';
        const cwid = tw(txt, 'text', 13) + 20, chh = Math.min(22, ch - 8);
        const chip = R(cr.x + cr.w - 6 - cwid, y - chh / 2, cwid, chh);
        o.line = chip.x - 10 > cr.x + 22 ? new S(L, hl(cr.x + 12, y, chip.x - 10), 'is-faint', false) : null;
        o.chipF = LIT[i] ? F(L, rrd(chip, chh / 2), '', { fill: P.gold }) : null;
        o.chip = new S(L, rrd(chip, chh / 2), LIT[i] ? 'is-hi' : 'is-faint', LIT[i] ? 'is-hi' : false);
        o.chipT = T(L, chip.x + chip.w / 2, y + 4.5, txt, LIT[i] ? 'si-tt is-dim' : 'si-tt is-dim', 'middle', 13);
        o.chipD = LIT[i] ? T(L, chip.x + chip.w / 2, y + 4.5, txt, 'si-tt is-dark', 'middle', 13) : null;
        return o;
      });
      const cy = cmp ? H - m * 0.6 - 12 : H - m - 8;
      const cnt = 'Named in 2 of 3';
      const cfs = cmp ? 17 : 19;
      const count = T(L, rx0, cy, cnt, 'si-tj', null, cfs);
      const tagX = rx0 + tw(cnt, 'jost', cfs) + 14, tagW = tw('ILLUSTRATION', 'mono', 13) + 16;
      const tagF = new S(L, rrd(R(tagX, cy - 16, tagW, 22), 11), 'is-faint', false);
      const tagT = T(L, tagX + 8, cy - 0.5, 'ILLUSTRATION', 'si-tm is-dim');
      const litIdx = LIT.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
      let qlen = 0;
      return {
        dur: 4.7,
        glint: branches[2].dd,
        render(t) {
          qlab.op(es(t, 0, 0.35));
          qfill.op(es(t, 0.05, 0.5) * 0.95);
          qframe.show(es(t, 0.1, 0.7));
          const n = Math.round(Q.length * seg(t, 0.4, 1.35));
          if (n !== qlen) {
            qlen = n;
            let left = n;
            qlines.forEach((s, k) => { const c = clamp(left, 0, s.length); qtext[k].e.textContent = s.slice(0, c); left -= s.length + 1; });
          }
          qtext.forEach((x) => x.op(n > 0 ? 1 : 0));
          branches.forEach((b, i) => {
            const a = 1.45 + i * 0.07, e = es(t, a, a + 0.6);
            b.show(e);
            const pv = e > 0 && e < 1;
            if (pulses[i].op(pv ? bell(e, 0, 1) : 0)) {
              const el = b.m.e, len = el.getTotalLength(), pt = el.getPointAtLength(len * e);
              pulses[i].set('d', circ(pt.x, pt.y, 3));
            }
          });
          rows.forEach((o, i) => {
            const a = 1.85 + i * 0.07;
            o.nodeF.op(es(t, a, a + 0.3));
            o.node.show(es(t, a, a + 0.4));
            o.sym.show(es(t, a + 0.15, a + 0.55));
            o.name.op(es(t, a + 0.1, a + 0.45));
            const c = 2.45 + i * 0.1;
            o.card.show(es(t, c, c + 0.5));
            if (o.line) o.line.show(es(t, c + 0.25, c + 0.6));
            o.chip.show(es(t, c + 0.3, c + 0.65));
            const lit = LIT[i] ? es(t, 3.3 + litIdx.indexOf(i) * 0.22, 3.75 + litIdx.indexOf(i) * 0.22) : 0;
            o.chipT.op(es(t, c + 0.35, c + 0.7) * (1 - lit));
            if (o.chipF) { o.chipF.op(lit); o.chipD.op(lit); }
          });
          const ce = es(t, 4.05, 4.5);
          count.op(ce); tagF.show(ce); tagT.op(ce);
        },
      };
    };

    /* CONTENT ENGINE · research → plan → write → publish, and the published page is what an AI answer reads */
    DRAW.content = ({ svg, W, H, cmp, id }) => {
      const P = defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const mx = cmp ? m * 0.6 : m;
      const LB = 24;
      const NAMES = ['RESEARCH', 'PLAN', 'WRITE', 'PUBLISH'];
      const tiles = [];
      let ans;
      if (!cmp) {
        const gap = clamp(W * 0.05, 26, 46);
        const tw_ = (W - 2 * mx - 3 * gap) / 4, th = Math.min(tw_ * 1.12, H * 0.4);
        const ah = clamp(H * 0.2, 74, 110), gap2 = clamp(H * 0.09, 34, 56);
        const tot = LB + th + gap2 + LB + ah, y0 = (H - tot) / 2 + LB;
        for (let i = 0; i < 4; i++) tiles.push(R(mx + i * (tw_ + gap), y0, tw_, th));
        ans = R(mx, y0 + th + gap2 + LB, W - 2 * mx, ah);
      } else {
        const gap = 14, tw_ = (W - 2 * mx - gap) / 2;
        const ah = clamp(H * 0.2, 66, 92), gap2 = 26;
        const th = Math.min(tw_ * 0.7, (H - 2 * mx - 3 * LB - gap2 - ah - 18) / 2);
        const tot = 2 * (LB + th) + 18 + gap2 + LB + ah, y0 = Math.max(mx, (H - tot) / 2) + LB;
        tiles.push(R(mx, y0, tw_, th), R(mx + tw_ + gap, y0, tw_, th));
        const y1 = y0 + th + 18 + LB;
        tiles.push(R(mx, y1, tw_, th), R(mx + tw_ + gap, y1, tw_, th));
        ans = R(mx, y1 + th + gap2 + LB, W - 2 * mx, ah);
      }
      const T_ = tiles.map((r, i) => {
        const o = { r };
        o.lab = T(L, r.x, r.y - 10, NAMES[i], 'si-tm' + (i === 3 ? '' : ' is-dim'));
        o.fill = F(L, rrd(r, 10), 'si-f');
        o.frame = new S(L, rrd(r, 10), i === 3 ? '' : 'is-dim', i === 3);
        o.parts = [];
        const pad = Math.min(14, r.w * 0.1), ix = r.x + pad, iy = r.y + pad, iw = r.w - 2 * pad, ih = r.h - 2 * pad;
        if (i === 0) {
          // sources: three pages fanned, one line found
          const pw = iw * 0.6, ph = ih * 0.78, dx = (iw - pw) / 2, dy = (ih - ph) / 2;
          for (let k = 0; k < 3; k++) {
            const q = R(ix + k * dx, iy + (2 - k) * dy, pw, ph);
            o.parts.push(new S(L, rrd(q, 4), k === 2 ? 'is-thin' : 'is-thin is-faint', false));
            if (k === 2) {
              o.inF = F(L, rrd(q, 4), 'si-f');
              const ls = q.h / 5;
              for (let j = 0; j < 4; j++) o.parts.push(new S(L, hl(q.x + 7, q.y + ls * (j + 0.8), q.x + q.w * [0.8, 0.6, 0.86, 0.5][j]), j === 2 ? 'is-hi is-bold' : 'is-faint', false));
            }
          }
          // the front page and its marks sit on top: move them after their fill
          const fr = o.parts.splice(2);
          fr.forEach((p) => { L.appendChild(p.m.e); });
          o.parts.push(...fr);
        } else if (i === 1) {
          // a calendar of topics
          const cols = 5, rws = 3, cg = 4;
          const cw = (iw - (cols - 1) * cg) / cols, chh = Math.min((ih - (rws - 1) * cg) / rws, cw * 0.9);
          const gy = iy + (ih - (rws * chh + (rws - 1) * cg)) / 2;
          const DOT = [[1, 0], [3, 0], [0, 1], [2, 1], [4, 2], [1, 2]];
          for (let rr = 0; rr < rws; rr++) for (let c = 0; c < cols; c++) o.parts.push(new S(L, rrd(R(ix + c * (cw + cg), gy + rr * (chh + cg), cw, chh), 3), 'is-thin is-faint', false));
          o.dots = DOT.map(([c, rr]) => F(L, circ(ix + c * (cw + cg) + cw / 2, gy + rr * (chh + cg) + chh / 2, Math.min(3.2, cw * 0.18)), 'si-dot'));
        } else if (i === 2) {
          // an article being written
          const ls = ih / 6.2;
          o.parts.push(new S(L, hl(ix, iy + ls * 0.7, ix + iw * 0.78), 'is-bold', false));
          [0.95, 0.88, 1, 0.7, 0.9].forEach((k, j) => o.parts.push(new S(L, hl(ix, iy + ls * (2.1 + j * 0.85), ix + iw * k), j === 3 ? 'is-faint' : 'is-dim', false)));
        } else {
          // your site, live
          const bar = iy + 10;
          o.parts.push(new S(L, hl(r.x + 1, bar + 6, r.x + r.w - 1), 'is-faint', false));
          o.dots = [0, 1, 2].map((k) => F(L, circ(ix + 3 + k * 9, bar - 1, 2.2), 'si-dot is-mid'));
          const by = bar + 16, ls = (iy + ih - by) / 4.6;
          o.parts.push(new S(L, hl(ix, by + ls * 0.6, ix + iw * 0.72), 'is-bold', false));
          o.parts.push(new S(L, rrd(R(ix, by + ls * 1.4, iw * 0.34, ls * 2.6), 3), 'is-thin is-dim', false));
          [0.95, 0.8, 0.9].forEach((k, j) => o.parts.push(new S(L, hl(ix + iw * 0.42, by + ls * (1.7 + j * 0.9), ix + iw * k), 'is-dim', false)));
        }
        return o;
      });
      // the joins between steps
      const joins = [];
      const c = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
      if (!cmp) {
        for (let i = 0; i < 3; i++) {
          const a = tiles[i], b = tiles[i + 1], y = a.y + a.h / 2;
          joins.push(new S(L, `M${f(a.x + a.w + 6)} ${f(y)}H${f(b.x - 6)}M${f(b.x - 11)} ${f(y - 4.5)}l4.5 4.5-4.5 4.5`, 'is-dim', false));
        }
      } else {
        const [a, b, cc, d] = tiles;
        joins.push(new S(L, `M${f(a.x + a.w + 3)} ${f(c(a).y)}H${f(b.x - 3)}`, 'is-dim', false));
        const my = b.y + b.h + 9;
        joins.push(new S(L, poly([[c(b).x, b.y + b.h + 2], [c(b).x, my], [c(cc).x, my], [c(cc).x, cc.y - LB + 2]], 8), 'is-dim', false));
        joins.push(new S(L, `M${f(cc.x + cc.w + 3)} ${f(c(cc).y)}H${f(d.x - 3)}`, 'is-dim', false));
      }
      const pulses = joins.map(() => F(L, circ(0, 0, 3), 'si-dot'));
      // an AI answer that reads your page
      const pub = tiles[3];
      const al = T(L, ans.x, ans.y - 10, 'AN AI ANSWER', 'si-tm is-dim');
      const afill = F(L, rrd(ans, 12), 'si-f');
      const aframe = new S(L, rrd(ans, 12), 'is-dim', false);
      const ap = clamp(ans.w * 0.04, 12, 20);
      const chipTxt = 'Source: your site', chW = tw(chipTxt, 'text', 13) + 22, chH = 26;
      const chip = R(ans.x + ans.w - ap - chW, ans.y + ap - 3, chW, chH);
      const lw = ans.w - 2 * ap;
      const als = (ans.h - 2 * ap) / 3;
      const alines = [[1, Math.max(0.2, (chip.x - 16 - (ans.x + ap)) / lw)], [2, 0.94], [3, 0.62]].map(([j, k]) => new S(L, hl(ans.x + ap, ans.y + ap + als * (j - 0.5) + 4, ans.x + ap + lw * k), j === 3 ? 'is-faint' : 'is-dim', false));
      const chipF = F(L, rrd(chip, chH / 2), '', { fill: P.gold });
      const chipS = new S(L, rrd(chip, chH / 2), 'is-hi', 'is-hi');
      const chipT = T(L, chip.x + chip.w / 2, chip.y + chH / 2 + 4.5, chipTxt, 'si-tt is-dark', 'middle', 13);
      const lx = Math.min(c(pub).x, chip.x + chip.w / 2);
      const link = new S(L, poly([[c(pub).x, pub.y + pub.h + 4], [c(pub).x, pub.y + pub.h + (ans.y - LB - pub.y - pub.h) / 2 + 4], [chip.x + chip.w / 2, pub.y + pub.h + (ans.y - LB - pub.y - pub.h) / 2 + 4], [chip.x + chip.w / 2, chip.y - 4]], 8), 'is-hi', false);
      void lx;
      const along = (S_, e, P_) => { if (P_.op(e > 0 && e < 1 ? bell(e, 0, 1) : 0)) { const el = S_.m.e, pt = el.getPointAtLength(el.getTotalLength() * e); P_.set('d', circ(pt.x, pt.y, 3)); } };
      const STEP = 0.62;
      return {
        dur: 0.1 + 3 * STEP + 0.7 + 2.0,
        glint: link.dd,
        render(t) {
          T_.forEach((o, i) => {
            const a = 0.1 + i * STEP;
            o.lab.op(es(t, a, a + 0.3));
            o.fill.op(es(t, a, a + 0.35) * 0.95);
            o.frame.show(es(t, a, a + 0.55));
            if (o.inF) o.inF.op(es(t, a + 0.15, a + 0.4));
            o.parts.forEach((p, k) => p.show(es(t, a + 0.15 + k * 0.03, a + 0.5 + k * 0.03)));
            if (o.dots) o.dots.forEach((d, k) => d.op(es(t, a + 0.35 + k * 0.06, a + 0.55 + k * 0.06)));
            if (i < 3) { const e = es(t, a + 0.45, a + 0.75); joins[i].show(e); along(joins[i], e, pulses[i]); }
          });
          const b = 0.1 + 3 * STEP + 0.55;
          al.op(es(t, b, b + 0.3));
          afill.op(es(t, b, b + 0.35) * 0.95);
          aframe.show(es(t, b, b + 0.55));
          alines.forEach((l, k) => l.show(es(t, b + 0.2 + k * 0.08, b + 0.55 + k * 0.08)));
          link.show(es(t, b + 0.5, b + 1.05));
          chipS.show(es(t, b + 0.95, b + 1.25));
          const cf = es(t, b + 1.15, b + 1.45);
          chipF.op(cf); chipT.op(cf);
        },
      };
    };

    /* AI COMMERCE AGENT · a request in plain words; the three groups of tools light in turn and hand back work */
    DRAW.agent = ({ svg, W, H, cmp, id }) => {
      defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const Q = 'Get our new serum ready for the Christmas campaign, in every market.';
      const TOOLS = [['know', 'Know your brand', ['brand', 'voice']], ['make', 'Make the content', ['pdp', 'image', 'mini', 'video']], ['found', 'Get found by AI', ['rank', 'content']]];
      const NT = TOOLS.length;
      const mx = cmp ? m * 0.6 : m;
      const fs = cmp ? 15 : 17, lh = fs * 1.45;
      const bx = mx, bw = W - 2 * mx, padL = 40;
      const lines = wrapEven(Q, 'text', fs, bw - padL - 18);
      const bh = lines.length * lh + 26;
      // measure the whole block first so it can sit centred in the box
      const gapA = cmp ? 34 : 50;
      let th, total, rowsH, oh;
      if (!cmp) { th = clamp(H * 0.2, 84, 108); oh = clamp(H * 0.15, 52, 80); total = 22 + bh + gapA + th + 30 + oh; }
      else { rowsH = Math.min(H - (22 + bh + gapA) - mx, NT * 74); total = 22 + bh + gapA + rowsH; }
      const top = Math.max(mx * 0.6, (H - total) / 2);
      const by = top + 22;
      const lab = T(L, bx, by - 11, 'YOUR TEAM ASKS', 'si-tm is-dim');
      const box = R(bx, by, bw, bh);
      const bfill = F(L, rrd(box, 14), 'si-f');
      const bframe = new S(L, rrd(box, 14));
      const chev = new S(L, `M${f(bx + 16)} ${f(by + 13 + lh / 2 - 5)}l5 5-5 5`, 'is-hi', false);
      const txt = lines.map((s, k) => T(L, bx + padL, by + 13 + k * lh + fs * 0.98, '', 'si-tt is-ink', null, fs));
      const caret = F(L, 'M0 0', 'si-dot');
      const via = cmp ? T(L, bx + bw, by + bh + 21, 'WORKS THROUGH CLAUDE', 'si-tm is-dim', 'end') : T(L, bx + bw, by - 11, 'WORKS THROUGH CLAUDE', 'si-tm is-dim', 'end');
      const tiles = [], outs = [];
      let bus, drops = [];
      if (!cmp) {
        const gp = clamp(W * 0.022, 10, 18), cw = (bw - (NT - 1) * gp) / NT;
        const ty = by + bh + gapA, busY = ty - 20;
        const xs = TOOLS.map((_, i) => bx + i * (cw + gp) + cw / 2);
        bus = new S(L, `M${f(W / 2)} ${f(by + bh)}V${f(busY)}M${f(xs[0])} ${f(busY)}H${f(xs[NT - 1])}`, 'is-dim', false);
        TOOLS.forEach(([key, name, keys], i) => {
          const r = R(bx + i * (cw + gp), ty, cw, th);
          drops.push(new S(L, vl(xs[i], busY, ty), 'is-hi', false));
          tiles.push(mkTile(r, keys, name, false));
          const ow = Math.min(cw, oh * 2.2), or = R(xs[i] - ow / 2, ty + th + 30, ow, oh);
          outs.push(mkOut(or, key, vl(xs[i], ty + th, or.y)));
        });
      } else {
        const ty = by + bh + gapA, rh = rowsH / NT, spX = bx + 12;
        bus = new S(L, `M${f(spX)} ${f(by + bh)}V${f(ty + rh * (NT - 0.5))}`, 'is-dim', false);
        TOOLS.forEach(([key, name, keys], i) => {
          const y = ty + rh * i;
          const r = R(spX + 18, y + 4, W - mx - (spX + 18), rh - 8);
          drops.push(new S(L, hl(spX, y + rh / 2, r.x), 'is-hi', false));
          tiles.push(mkTile(r, keys, name, true));
          const ow = Math.min(62, r.h * 1.3);
          const or = R(r.x + r.w - ow - 34, r.y + 6, ow, r.h - 12);
          outs.push(mkOut(or, key, null));
        });
      }
      /* a group tile: its name and the glyphs of its products */
      function mkTile(r, keys, name, row) {
        const o = {};
        o.fill = F(L, rrd(r, 10), 'si-f');
        o.wash = F(L, rrd(r, 10), 'si-f is-wash');
        o.base = new S(L, rrd(r, 10), 'is-faint', false);
        o.lit = new S(L, rrd(r, 10), 'is-hi', true);
        const gs = row ? clamp(r.h * 0.3, 15, 20) : 22, gg = row ? 7 : 10;
        const gx = r.x + 12, gy = row ? r.y + r.h - 10 - gs : r.y + 14;
        o.glyphs = keys.map((k, j) => {
          const g = mk('g', L, { transform: `translate(${f(gx + j * (gs + gg))} ${f(gy)}) scale(${(gs / 24).toFixed(3)})` });
          return new N(mk('path', g, { d: GLYPH[k] || '' }, 'si-s is-thin'));
        });
        if (row) o.name = [T(L, gx, r.y + 21, name, 'si-tt', null, 14)];
        else {
          const nl = wrap(name, 'text', 14, r.w - 24);
          o.name = nl.map((s, k) => T(L, r.x + 12, r.y + r.h - 14 - (nl.length - 1 - k) * 18, s, 'si-tt', null, 14));
        }
        return o;
      }
      function mkOut(r, key, link) {
        const o = { r };
        o.g = G(L);
        const g = o.g.e;
        mk('path', g, { d: rrd(r, 8) }, 'si-f');
        mk('path', g, { d: rrd(r, 8) }, 'si-s is-dim');
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2, u = Math.min(r.w, r.h * 1.4);
        if (key === 'know') {
          for (let k = 0; k < 3; k++) mk('path', g, { d: circ(cx - u * 0.18 + k * u * 0.18, cy - r.h * 0.08, u * 0.065), style: `fill:${SW[k + 2]}` }, 'si-sw');
          mk('path', g, { d: hl(cx - u * 0.24, cy + r.h * 0.2, cx + u * 0.24) }, 'si-s is-faint');
        } else if (key === 'make') {
          const hgt = Math.min(r.h * 0.5, (r.w - 22) / 2.3625);
          let x = cx - (hgt * (1 + 0.8 + 0.5625) + 8) / 2;
          [1, 0.8, 0.5625].forEach((a) => { mk('path', g, { d: rrd(R(x, cy - hgt / 2, hgt * a, hgt), 2) }, 'si-s is-thin'); x += hgt * a + 4; });
        } else {
          [0.5, 0.78, 0.36].forEach((k, j) => mk('path', g, { d: hl(cx - u * 0.26, cy - r.h * 0.2 + j * r.h * 0.2, cx - u * 0.26 + u * 0.52 * k) }, j === 1 ? 'si-s is-hi' : 'si-s is-dim'));
        }
        o.check = G(L);
        const kx = cmp ? r.x + r.w + 16 : r.x + r.w - 2, ky = cmp ? cy : r.y + 2;
        mk('path', o.check.e, { d: circ(kx, ky, 9) }, 'si-f');
        mk('path', o.check.e, { d: circ(kx, ky, 9) }, 'si-s is-hi');
        mk('path', o.check.e, { d: `M${f(kx - 4)} ${f(ky + 0.3)}l2.8 2.8 5.2-5.6` }, 'si-s is-hi');
        o.link = link ? new S(L, link, 'is-dim', false) : null;
        return o;
      }
      let tlen = -1;
      const T0 = 2.55, STEP = 0.62;
      return {
        dur: T0 + (NT - 1) * STEP + 1.05,
        glint: bus.dd,
        render(t) {
          lab.op(es(t, 0, 0.35));
          bfill.op(es(t, 0.05, 0.5) * 0.95);
          bframe.show(es(t, 0.1, 0.7));
          chev.show(es(t, 0.4, 0.7));
          const n = Math.round(Q.length * seg(t, 0.55, 2.05));
          if (n !== tlen) {
            tlen = n;
            let left = n, cx = bx + padL, cyy = by + 13 + fs * 0.98;
            lines.forEach((s, k) => {
              const c = clamp(left, 0, s.length);
              txt[k].e.textContent = s.slice(0, c);
              if (left >= 0 && left <= s.length) { cx = bx + padL + tw(s.slice(0, c), 'text', fs); cyy = by + 13 + k * lh + fs * 0.98; }
              left -= s.length + 1;
            });
            caret.set('d', rrd(R(cx + 2, cyy - fs * 0.82, 1.6, fs * 1.02), 0.6));
          }
          caret.op(t > 0.45 && t < 2.3 ? 0.9 : 0);
          via.op(es(t, 2.05, 2.45));
          bus.show(es(t, 2.15, 2.6));
          tiles.forEach((o, i) => {
            const a0 = 0.25 + i * 0.06;
            o.fill.op(es(t, a0, a0 + 0.4) * 0.95);
            o.base.show(es(t, a0, a0 + 0.6));
            o.name.forEach((x) => x.op(es(t, a0 + 0.2, a0 + 0.6) * 0.75 + es(t, T0 + i * STEP + 0.15, T0 + i * STEP + 0.4) * 0.25));
            const a = T0 + i * STEP;
            drops[i].show(es(t, a - 0.05, a + 0.2));
            const on = es(t, a + 0.12, a + 0.36);
            o.lit.show(on);
            o.wash.op(on * (1 - 0.7 * es(t, a + 0.6, a + 1.1)));
            o.glyphs.forEach((gl, j) => gl.op(0.5 + 0.5 * es(t, a + 0.14 + j * 0.07, a + 0.34 + j * 0.07)));
            const out = outs[i];
            if (out.link) out.link.show(es(t, a + 0.28, a + 0.48));
            const d = es(t, a + 0.34, a + 0.74);
            if (out.g.op(d)) out.g.set('transform', d >= 1 ? '' : `translate(0 ${f((1 - d) * -12)})`);
            out.check.op(es(t, a + 0.6, a + 0.85));
          });
        },
      };
    };

    /* ═════════════════════════ an open row's drawing ═════════════════════════ */
    let uidN = 0;
    class Art {
      constructor(it) {
        this.it = it;
        this.box = it.li.querySelector('.si-art');
        this.svg = this.box.querySelector('svg');
        this.uid = 'si-' + it.key + '-' + ++uidN;
        this.t = 0; this.state = 'idle'; this.inView = false;
        this.W = 0; this.H = 0; this.d = null; this.gl = null; this.glS = 0; this.glTimer = 0;
      }
      build(force) {
        const W = Math.round(this.box.clientWidth), H = Math.round(this.box.clientHeight);
        if (W < 80 || H < 80) return false;
        if (!force && this.d && W === this.W && H === this.H) return true;
        this.W = W; this.H = H;
        while (this.svg.firstChild) this.svg.firstChild.remove();
        this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        const cmp = W < 480 || W < H * 1.15;
        this.d = DRAW[this.it.key]({ svg: this.svg, W, H, cmp, id: this.uid });
        this.dur = this.d.dur;
        this.gl = this.d.glint ? new S(this.svg, this.d.glint, 'si-glint', 'si-glint') : null;
        if (this.gl) this.gl.show(0, 0);
        this.paint();
        return true;
      }
      paint() {
        if (!this.d) return;
        const t = this.state === 'done' ? this.dur : this.t;
        this.d.render(t);
        this.it.prog.style.transform = `scaleY(${clamp(t / this.dur).toFixed(4)})`;
      }
      glint(g) {
        if (!this.gl) return;
        if (g <= 0 || g >= 1) { this.gl.m.op(0); this.gl.g.op(0); return; }
        const o = Math.sin(Math.PI * g) * 0.95, off = lerp(0.1, -1, ease(g)).toFixed(4);
        [this.gl.m, this.gl.g].forEach((n) => { n.op(o); n.set('stroke-dasharray', '0.1 2').set('stroke-dashoffset', off); });
      }
      reset() { this.state = 'idle'; this.t = 0; this.stopGlint(); this.build(); this.paint(); }
      arm(delay = 0) {
        this.t = -delay; this.stopGlint();
        if (reduced) { this.state = 'done'; this.build(); this.paint(); return; }
        this.state = 'play';
        this.build(); this.paint(); kick();
      }
      finish() { this.state = 'done'; this.t = this.dur; this.paint(); this.schedGlint(2600); }
      stop() { this.state = 'idle'; this.stopGlint(); }
      stopGlint() { clearTimeout(this.glTimer); this.glTimer = 0; if (this.glS) { this.glS = 0; this.glint(0); } }
      schedGlint(ms) {
        clearTimeout(this.glTimer);
        if (reduced || !this.gl) return;
        this.glTimer = setTimeout(() => {
          if (this.state !== 'done') return;
          if (this.inView && !root.hidden && !document.hidden) { this.glS = performance.now(); kick(); } else this.schedGlint(4000);
        }, ms);
      }
    }

    /* ═════════════════════════ groups and rows ═════════════════════════ */
    const groups = [...root.querySelectorAll('.si-grp')].map((el, g) => ({
      el, g,
      btn: el.querySelector('.si-gbtn'),
      panel: el.querySelector('.si-gpanel'),
      list: el.querySelector('.si-gpanel > .si-list'),
      peek: el.querySelector('.si-gpeek'),
      peekIn: el.querySelector('.si-gpeek-in'),
      items: [], last: -1,
    }));
    const items = [...root.querySelectorAll('.si-item')].map((li, i) => ({
      li, i, key: li.dataset.key,
      grp: groups[+li.closest('.si-grp').dataset.g],
      btn: li.querySelector('.si-row'),
      panel: li.querySelector('.si-panel'),
      inner: li.querySelector('.si-panel-in'),
      prog: li.querySelector('.si-prog > span'),
    }));
    items.forEach((it) => { it.grp.items.push(it); it.art = new Art(it); });
    let openIdx = items.findIndex((it) => it.btn.getAttribute('aria-expanded') === 'true');
    let openG = groups.findIndex((g) => g.btn.getAttribute('aria-expanded') === 'true');
    if (openIdx >= 0) items[openIdx].grp.last = openIdx;
    const openArt = () => (openIdx >= 0 ? items[openIdx].art : null);
    const run = root.querySelector('.si-run');
    const tabs = [...root.querySelectorAll('.si-tab')];
    const groupsEl = root.querySelector('.si-groups');

    /* one rAF loop for the open drawing and its glint */
    let raf = 0, last = 0;
    function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function loop(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const a = openArt();
      if (!a || root.hidden || document.hidden || !a.inView || !a.d) return;
      let more = false;
      if (a.state === 'play') {
        a.t += dt;
        if (a.t >= a.dur) a.finish(); else { a.paint(); more = true; }
      } else if (a.state === 'done' && a.glS) {
        const g = (now - a.glS) / 1800;
        if (g >= 1) { a.glS = 0; a.glint(0); a.schedGlint(9000); } else { a.glint(g); more = true; }
      }
      if (more) { raf = requestAnimationFrame(loop); }
    }

    /* Opening and closing. Every change (a row panel, a whole group, a group's folded names)
       is a region whose height eases from a measured value to another, while the page scroll
       is corrected each frame so the anchor (the row or heading the visitor acted on) stays
       put, or glides up under the running head if it was off to one side of the screen. */
    let anim = null;
    const navH = () => { const v = parseFloat(getComputedStyle(root).getPropertyValue('--nav-h')); return isNaN(v) ? 56 : v; };
    const runH = () => (run ? run.offsetHeight : 0);
    const scrollToY = (y) => { try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } };
    function finishAnim() { if (anim) { const a = anim; anim = null; cancelAnimationFrame(a.raf); a.step(1); a.done(); } }

    /* show group nG (-1: none) with row nR (-1: none) open */
    function setState(nG, nR, opts = {}) {
      finishAnim();
      const pG = openG, pR = openIdx;
      if (nG === pG && nR === pR && !opts.toTop) return;
      if (opts.touch !== false) root.classList.add('si-touched');
      const anchor = opts.anchor || (nR >= 0 ? items[nR].btn : groups[nG >= 0 ? nG : Math.max(0, pG)].btn);
      const nh = navH(), want = nh + runH();
      const top0 = anchor.getBoundingClientRect().top;
      let top1 = top0;
      const moved = nR >= 0 ? nR !== pR : nG >= 0 && nG !== pG;
      if (opts.toTop || (moved && (top0 < want - 2 || top0 > nh + window.innerHeight * 0.3))) top1 = want;

      const regs = [];            // { el, fade, from, to, after }
      const R0 = (el, fade, closing) => ({ el, fade, closing, from: el.hidden ? 0 : el.offsetHeight, to: 0 });
      const gOpen = nG >= 0 && nG !== pG ? groups[nG] : null;
      const gClose = pG >= 0 && pG !== nG ? groups[pG] : null;
      const rPrev = pR >= 0 && pR !== nR ? items[pR] : null;
      const rNext = nR >= 0 && nR !== pR ? items[nR] : null;
      const hideLater = [];

      // measure what is on screen now
      if (gClose) { regs.push(R0(gClose.panel, gClose.list, true)); regs.push(R0(gClose.peek, gClose.peekIn, false)); }
      if (gOpen) { regs.push(R0(gOpen.panel, gOpen.list, false)); regs.push(R0(gOpen.peek, gOpen.peekIn, true)); }
      if (rPrev) { if (rPrev.grp === gClose) hideLater.push(rPrev.panel); else regs.push(R0(rPrev.panel, rPrev.inner, true)); }
      if (rNext && rNext.grp !== gOpen) regs.push(R0(rNext.panel, rNext.inner, false));

      // move to the new state
      if (gClose) { gClose.btn.setAttribute('aria-expanded', 'false'); gClose.el.classList.remove('is-open'); }
      if (gOpen) { gOpen.btn.setAttribute('aria-expanded', 'true'); gOpen.el.classList.add('is-open'); }
      if (rPrev) { rPrev.btn.setAttribute('aria-expanded', 'false'); rPrev.li.classList.remove('is-open'); rPrev.art.stop(); }
      if (rNext) { rNext.btn.setAttribute('aria-expanded', 'true'); rNext.li.classList.add('is-open'); rNext.grp.last = rNext.i; }
      openG = nG; openIdx = nR;
      regs.forEach((r) => { if (!r.closing) r.el.removeAttribute('hidden'); });
      if (rNext) rNext.panel.removeAttribute('hidden');
      if (rNext) rNext.art.reset();
      regs.forEach((r) => {
        r.el.style.height = '';
        r.to = r.closing ? 0 : r.el.offsetHeight;
        r.el.style.height = f(r.from) + 'px';
        r.el.style.overflow = 'hidden';
        if (r.fade) r.fade.style.opacity = r.closing ? '1' : '0';
      });
      syncTabs();

      const step = (e) => {
        regs.forEach((r) => {
          r.el.style.height = f(lerp(r.from, r.to, e)) + 'px';
          if (r.fade) r.fade.style.opacity = String(r.closing ? 1 - clamp(e / 0.45) : clamp((e - 0.25) / 0.6));
        });
        const cur = anchor.getBoundingClientRect().top, w = lerp(top0, top1, e);
        if (Math.abs(cur - w) > 0.5) scrollToY(window.scrollY + cur - w);
      };
      const done = () => {
        regs.forEach((r) => {
          r.el.style.height = ''; r.el.style.overflow = ''; if (r.fade) r.fade.style.opacity = '';
          if (r.closing) r.el.setAttribute('hidden', r.el.classList.contains('si-gpeek') ? '' : 'until-found');
        });
        hideLater.forEach((el) => el.setAttribute('hidden', 'until-found'));
        if (rNext) rNext.art.arm();
        if (opts.focus) (rNext ? rNext.btn : anchor).focus({ preventScroll: true });
        spy();
      };
      if (reduced || opts.instant) { step(1); done(); return; }
      const dur = regs.some((r) => Math.abs(r.to - r.from) > 900) ? 820 : 700, t0 = performance.now();
      anim = { step, done, raf: 0 };
      const tick = (now) => {
        if (!anim) return;
        const p = clamp((now - t0) / dur);
        step(inOut(p));
        if (p < 1) anim.raf = requestAnimationFrame(tick);
        else { const a = anim; anim = null; a.done(); }
      };
      anim.raf = requestAnimationFrame(tick);
    }
    const firstOf = (g) => (g.last >= 0 ? g.last : g.items[0].i);
    const openRow = (k, opts) => setState(items[k].grp.g, k, opts);
    function openGroup(g, opts = {}) {
      const G = groups[g];
      if (openG === g) { setState(g, openIdx, Object.assign({ anchor: G.btn }, opts)); return; }
      setState(g, firstOf(G), Object.assign({ anchor: G.btn }, opts));
    }

    items.forEach((it) => {
      it.btn.addEventListener('click', () => (it.i === openIdx ? setState(openG, -1) : openRow(it.i)));
      it.panel.addEventListener('beforematch', () => { if (openIdx !== it.i) openRow(it.i, { instant: true }); });
      it.li.querySelectorAll('[data-si-go]').forEach((b) => b.addEventListener('click', () => openRow(+b.dataset.siGo, { focus: true })));
    });
    groups.forEach((G) => {
      G.btn.addEventListener('click', () => (openG === G.g ? setState(-1, -1, { anchor: G.btn }) : openGroup(G.g)));
      G.panel.addEventListener('beforematch', () => { if (openG !== G.g) setState(G.g, -1, { instant: true, anchor: G.btn }); });
    });
    tabs.forEach((b) => b.addEventListener('click', () => openGroup(+b.dataset.siGrp, { toTop: true, focus: true })));

    /* arrow keys move between the headings and rows that are on screen */
    root.addEventListener('keydown', (e) => {
      const map = { ArrowDown: 1, ArrowUp: -1, Home: -99, End: 99 };
      if (!(e.key in map) || !e.target.matches('.si-gbtn, .si-row')) return;
      const list = [...root.querySelectorAll('.si-gbtn, .si-row')].filter((b) => b.classList.contains('si-gbtn') || +b.closest('.si-grp').dataset.g === openG);
      const i = list.indexOf(e.target), j = clamp(i + map[e.key], 0, list.length - 1);
      if (j !== i) { e.preventDefault(); list[j].focus(); }
    });

    /* running head: shown once the list reaches the nav; lights the group in view */
    let curG = -1;
    function syncTabs() {
      tabs.forEach((b, i) => { if (i === curG) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    function spy() {
      if (root.hidden) return;
      const nh = navH(), rh = runH(), line = nh + rh + 48;
      const gr = groupsEl.getBoundingClientRect();
      /* pinned = the list's top has reached the head's computed sticky `top` (it is the head's own natural position) */
      const st = run ? parseFloat(getComputedStyle(run).top) : NaN, pin = isNaN(st) ? nh : st;
      root.classList.toggle('si-stuck', gr.top <= pin + 0.5 && gr.bottom > pin + rh + 160);
      let c = 0;
      groups.forEach((G, i) => { if (G.el.getBoundingClientRect().top <= line) c = i; });
      if (c !== curG) { curG = c; syncTabs(); }
    }
    let spyRaf = 0;
    const onScroll = () => { if (!spyRaf) spyRaf = requestAnimationFrame(() => { spyRaf = 0; spy(); }); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    spy();

    /* the drawing plays when its box is on screen */
    const ioArt = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        const it = items.find((x) => x.art.box === en.target);
        if (!it) return;
        const a = it.art;
        a.inView = en.isIntersecting && en.intersectionRatio >= 0.3;
        if (a.inView && a === openArt()) { if (!a.d) a.build(); kick(); if (a.state === 'done' && !a.glTimer && !a.glS) a.schedGlint(1800); }
      });
    }, { threshold: [0, 0.3, 0.6] });
    items.forEach((it) => ioArt.observe(it.art.box));

    /* rebuild the open drawing when its box changes size */
    const ro = new ResizeObserver((ents) => {
      ents.forEach((en) => {
        const it = items.find((x) => x.art.box === en.target);
        if (!it || it.art !== openArt()) return;
        cancelAnimationFrame(it.art.rz);
        it.art.rz = requestAnimationFrame(() => { it.art.build(); if (it.art.state === 'play') kick(); });
      });
    });
    items.forEach((it) => ro.observe(it.art.box));

    /* hairlines draw on once when the list first comes into view */
    if (!reduced) root.classList.add('si-pre');
    const ioList = new IntersectionObserver((ents) => {
      if (ents.some((e) => e.isIntersecting)) { root.classList.add('si-in'); ioList.disconnect(); }
    }, { rootMargin: '0px 0px -12% 0px' });
    ioList.observe(groupsEl);

    function applyMotion() {
      reduced = rmq.matches;
      if (reduced) { root.classList.remove('si-pre'); const a = openArt(); if (a && a.state === 'play') a.finish(); }
    }
    if (rmq.addEventListener) rmq.addEventListener('change', applyMotion); else if (rmq.addListener) rmq.addListener(applyMotion);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    root.addEventListener('sc:show', () => {
      applyMotion();
      requestAnimationFrame(() => {
        spy();
        const a = openArt();
        if (!a) return;
        a.build(true);
        if (a.state === 'idle') a.arm(); else kick();
      });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const a = openArt(); if (a && a.d) a.build(true); });

    /* first view: group 01 is open with its first row, and the drawing waits to be seen */
    if (openIdx >= 0) items[openIdx].art.arm(0.8);

    window.SC_C = {
      open: (k) => (k < 0 ? setState(openG, -1) : openRow(k)),
      openGroup: (g) => (g < 0 ? setState(-1, -1) : openGroup(g)),
      get openIdx() { return openIdx; },
      get openG() { return openG; },
      /* review aid: hold the open drawing at time t (seconds) */
      seek(t) { const a = openArt(); if (!a) return; a.stopGlint(); a.state = 'idle'; a.t = t; a.build(); a.paint(); },
    };
  }
}
