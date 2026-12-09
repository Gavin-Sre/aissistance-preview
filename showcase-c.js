/* Showcase C · The index.
   Six products as a contents page. One row is open at a time; opening a row animates its
   height (with a measured value) while the page scroll is corrected every frame, so the
   opened row's heading stays put, or glides up under the nav if it was low on the screen.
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

    /* ═════════════════════════ the six drawings ═════════════════════════
       Each takes { svg, W, H, cmp, id } (cmp = narrow box, stack things) and returns
       { dur, render(t), glint } where render is a pure function of time t in seconds. */
    const DRAW = {};

    /* BRAND BOOK · a bottle; its colours, type, logo, photo style and tone lift out into a sheet */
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
      const NAMES = ['COLOURS', 'TYPE', 'LOGO', 'PHOTO STYLE', 'TONE'];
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
      // tone words
      {
        const cy = cyOf(4), words = ['Calm', 'Clear', 'Warm'];
        let fs = 18;
        const width = (s) => words.reduce((a, w) => a + tw(w, 'jost', s), 0) + 2 * s * 1.2;
        while (fs > 14 && width(fs) > cw) fs -= 1;
        const g = G(L);
        let x = cx0;
        words.forEach((w, k) => {
          T(g.e, x, cy + fs * 0.34, w, 'si-tj is-cream', null, fs);
          x += tw(w, 'jost', fs);
          if (k < 2) { mk('path', g.e, { d: circ(x + fs * 0.6, cy, 1.5) }, 'si-dot is-mid'); x += fs * 1.2; }
        });
        pieces.push({ g, fx: cx0 + width(fs) / 2, fy: cy, sx: b.cx, sy: b.label.y + b.label.h * 0.82 });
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

    /* AI IMAGE STUDIO · one product photo recomposes into five sizes, labelled by ratio */
    DRAW.image = ({ svg, W, H, cmp, id }) => {
      const P = defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const RAT = [['1:1', 1], ['4:5', 0.8], ['9:16', 0.5625], ['16:9', 16 / 9], ['4:1', 4]];
      const rows = cmp ? [[0, 1, 2], [3], [4]] : [[0, 1, 2, 3], [4]];
      const LBL = 26, gap = clamp(W * 0.024, 10, 18);
      const mx = cmp ? m * 0.6 : m;
      let hs = rows.map((row) => (W - 2 * mx - gap * (row.length - 1)) / row.reduce((s, i) => s + RAT[i][1], 0));
      if (!cmp) hs[1] = Math.min(hs[1], hs[0] * 0.8);
      else { hs[1] = Math.min(hs[1], hs[0] * 0.95); hs[2] = Math.min(hs[2], hs[0] * 0.62); }
      const tot = (a) => a.reduce((s, h) => s + h, 0) + rows.length * LBL + gap * (rows.length - 1);
      const k = Math.min(1, (H - 2 * m * 0.8) / tot(hs));
      hs = hs.map((h) => h * k);
      const slots = [];
      let y = (H - tot(hs)) / 2;
      rows.forEach((row, ri) => {
        const h = hs[ri], rw = row.reduce((s, i) => s + RAT[i][1] * h, 0) + gap * (row.length - 1);
        let x = (W - rw) / 2;
        row.forEach((i) => { slots[i] = R(x, y, RAT[i][1] * h, h); x += RAT[i][1] * h + gap; });
        y += h + LBL + gap;
      });
      const sw = Math.min(cmp ? W * 0.7 : W * 0.46, ((H - 2 * m) * 0.78 * 4) / 3);
      const src = R((W - sw) / 2, (H - (sw * 3) / 4) / 2, sw, (sw * 3) / 4);
      const sun = new S(L, circ(src.x + src.w / 2, src.y + src.h * 0.5, src.h * 0.3), 'is-faint', false);
      const srcPool = F(L, `M${f(src.x + src.w * 0.15)} ${f(src.y + src.h * 0.86)}a${f(src.w * 0.35)} ${f(src.h * 0.06)} 0 1 0 ${f(src.w * 0.7)} 0a${f(src.w * 0.35)} ${f(src.h * 0.06)} 0 1 0 ${f(-src.w * 0.7)} 0Z`, '', { fill: P.pool });
      const rad = (r) => Math.min(8, Math.min(r.w, r.h) * 0.08);
      const plinthD = (r, fb) => (r.w / r.h > 1.4 ? hl(r.x + r.w * 0.05, fb.by, fb.cx + fb.h * 0.6) : hl(r.x + r.w * 0.08, fb.by, r.x + r.w * 0.92));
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
        if (RAT[i][1] > 1.5) {
          const x0 = s.x + s.w * 0.52, x1 = s.x + s.w * 0.9;
          o.hd = [
            new S(L, hl(x0, s.y + s.h * 0.36, x1), 'is-bold', false),
            new S(L, hl(x0, s.y + s.h * 0.52, lerp(x0, x1, 0.62)), 'is-dim', false),
            new S(L, rrd(R(x0, s.y + s.h * 0.64, Math.min(s.w * 0.16, 80), Math.max(8, s.h * 0.13)), s.h * 0.065), 'is-hi', false),
          ];
        }
        O.push(o);
      }
      const drawer = O[4];
      return {
        dur: 3.5,
        glint: rrd(slots[4], rad(slots[4])),
        render(t) {
          sun.show(es(t, 0.3, 1.0), 1 - seg(t, 1.3, 1.7));
          srcPool.op(es(t, 0, 0.8) * (1 - seg(t, 1.35, 1.8)));
          O.forEach((o) => {
            const a = 1.4 + o.i * 0.08, e = es(t, a, a + 1.05);
            const before = t < 1.4;
            if (before && o !== drawer) {
              o.fill.op(0); o.frame.show(0); o.plinth.show(0); stillBottle(o.bot, 0); o.lbl.op(0); if (o.hd) o.hd.forEach((h) => h.show(0));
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
            if (o.hd) o.hd.forEach((h, k) => h.show(es(t, 2.6 + k * 0.12, 3.0 + k * 0.12)));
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

    /* AI RANK MONITOR · a shopper's question goes to five assistants; your brand lights up in some answers */
    DRAW.rank = ({ svg, W, H, cmp, id }) => {
      const P = defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const Q = 'Which serum is best for dry skin?';
      const AS = ['ChatGPT', 'Gemini', 'Perplexity', 'Claude', 'Copilot'];
      const LIT = [true, false, true, false, true];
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
      const rowH = (ry1 - ry0) / 5;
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
      const cnt = 'Named in 3 of 5';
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

    /* AI COMMERCE AGENT · a request in plain words; the five tools light in turn and hand back work */
    DRAW.agent = ({ svg, W, H, cmp, id }) => {
      const P = defs(svg, id, W);
      const L = mk('g', svg);
      const m = clamp(Math.min(W, H) * 0.06, 14, 30);
      const Q = 'Get our new serum ready for the Christmas campaign, in every market.';
      const TOOLS = [['brand', 'Brand Book'], ['pdp', 'AI PDP'], ['image', 'AI Image Studio'], ['video', 'AI Video Studio'], ['rank', 'AI Rank Monitor']];
      const mx = cmp ? m * 0.6 : m;
      const fs = cmp ? 15 : 17, lh = fs * 1.45;
      const bx = mx, bw = W - 2 * mx, padL = 40;
      const lines = wrapEven(Q, 'text', fs, bw - padL - 18);
      const bh = lines.length * lh + 26;
      // measure the whole block first so it can sit centred in the box
      const gapA = cmp ? 34 : 50;
      let th, total, rowsH, oh;
      if (!cmp) { th = clamp(H * 0.19, 76, 100); oh = clamp(H * 0.15, 52, 80); total = 22 + bh + gapA + th + 30 + oh; }
      else { rowsH = Math.min(H - (22 + bh + gapA) - mx, 5 * 52); total = 22 + bh + gapA + rowsH; }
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
        const gp = clamp(W * 0.018, 8, 14), cw = (bw - 4 * gp) / 5;
        const ty = by + bh + gapA, busY = ty - 20;
        const xs = TOOLS.map((_, i) => bx + i * (cw + gp) + cw / 2);
        bus = new S(L, `M${f(W / 2)} ${f(by + bh)}V${f(busY)}M${f(xs[0])} ${f(busY)}H${f(xs[4])}`, 'is-dim', false);
        TOOLS.forEach(([key, name], i) => {
          const r = R(bx + i * (cw + gp), ty, cw, th);
          drops.push(new S(L, vl(xs[i], busY, ty), 'is-hi', false));
          tiles.push(mkTile(r, key, name, false));
          const or = R(r.x, ty + th + 30, cw, oh);
          outs.push(mkOut(or, key, vl(xs[i], ty + th, or.y)));
        });
      } else {
        const ty = by + bh + gapA, rh = rowsH / 5, spX = bx + 12;
        bus = new S(L, `M${f(spX)} ${f(by + bh)}V${f(ty + rh * 4.5)}`, 'is-dim', false);
        TOOLS.forEach(([key, name], i) => {
          const y = ty + rh * i;
          const r = R(spX + 18, y + 4, W - mx - (spX + 18), rh - 8);
          drops.push(new S(L, hl(spX, y + rh / 2, r.x), 'is-hi', false));
          tiles.push(mkTile(r, key, name, true));
          const ow = Math.min(58, r.h * 1.5);
          const or = R(r.x + r.w - ow - 34, r.y + 5, ow, r.h - 10);
          outs.push(mkOut(or, key, null));
        });
      }
      function mkTile(r, key, name, row) {
        const o = {};
        o.fill = F(L, rrd(r, 10), 'si-f');
        o.wash = F(L, rrd(r, 10), 'si-f is-wash');
        o.base = new S(L, rrd(r, 10), 'is-faint', false);
        o.lit = new S(L, rrd(r, 10), 'is-hi', true);
        const gs = row ? Math.min(20, r.h * 0.5) : 24;
        const gx = r.x + 12, gy = row ? r.y + (r.h - gs) / 2 : r.y + 12;
        const gg = mk('g', L, { transform: `translate(${f(gx)} ${f(gy)}) scale(${(gs / 24).toFixed(3)})` });
        o.glyph = new N(mk('path', gg, { d: GLYPH[key] || '' }, 'si-s is-thin'));
        if (row) {
          o.name = [T(L, gx + gs + 12, r.y + r.h / 2 + 5, name, 'si-tt', null, 14)];
        } else {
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
        if (key === 'brand') {
          for (let k = 0; k < 3; k++) mk('path', g, { d: circ(cx - u * 0.18 + k * u * 0.18, cy - r.h * 0.08, u * 0.065), style: `fill:${SW[k + 2]}` }, 'si-sw');
          mk('path', g, { d: hl(cx - u * 0.24, cy + r.h * 0.2, cx + u * 0.24) }, 'si-s is-faint');
        } else if (key === 'pdp') {
          const pw = u * 0.2, ph = r.h * 0.56;
          for (let k = 0; k < 3; k++) mk('path', g, { d: rrd(R(cx - pw * 1.35 + k * pw * 0.95, cy - ph / 2 + (1 - k) * 2, pw, ph), 2) }, 'si-f'), mk('path', g, { d: rrd(R(cx - pw * 1.35 + k * pw * 0.95, cy - ph / 2 + (1 - k) * 2, pw, ph), 2) }, 'si-s is-thin');
        } else if (key === 'image') {
          const hgt = r.h * 0.46;
          let x = cx - (hgt * (1 + 0.8 + 0.5625) + 8) / 2;
          [1, 0.8, 0.5625].forEach((a) => { mk('path', g, { d: rrd(R(x, cy - hgt / 2, hgt * a, hgt), 2) }, 'si-s is-thin'); x += hgt * a + 4; });
        } else if (key === 'video') {
          const fw = u * 0.42, fh = r.h * 0.42;
          mk('path', g, { d: rrd(R(cx - fw / 2, cy - fh / 2, fw, fh), 2) }, 'si-s is-thin');
          mk('path', g, { d: hl(cx - fw / 2 - 4, cy - fh / 2 - 4, cx + fw / 2 + 4) + hl(cx - fw / 2 - 4, cy + fh / 2 + 4, cx + fw / 2 + 4) }, 'si-s is-thin is-faint');
          mk('path', g, { d: `M${f(cx - 3)} ${f(cy - 4.5)}v9l7.5-4.5Z` }, 'si-dot');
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
      const T0 = 2.55, STEP = 0.46;
      return {
        dur: T0 + 4 * STEP + 0.95,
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
            o.glyph.op(0.55 + 0.45 * on);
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

    /* ═════════════════════════ the list ═════════════════════════ */
    const items = [...root.querySelectorAll('.si-item')].map((li, i) => ({
      li, i, key: li.dataset.key,
      btn: li.querySelector('.si-row'),
      panel: li.querySelector('.si-panel'),
      inner: li.querySelector('.si-panel-in'),
      prog: li.querySelector('.si-prog > span'),
    }));
    items.forEach((it) => { it.art = new Art(it); });
    let openIdx = items.findIndex((it) => it.btn.getAttribute('aria-expanded') === 'true');
    const openArt = () => (openIdx >= 0 ? items[openIdx].art : null);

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

    /* opening and closing, with the scroll corrected each frame */
    let anim = null;
    const navH = () => { const v = parseFloat(getComputedStyle(root).getPropertyValue('--nav-h')); return isNaN(v) ? 56 : v; };
    const scrollToY = (y) => { try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } };
    function finishAnim() { if (anim) { const a = anim; anim = null; cancelAnimationFrame(a.raf); a.step(1); a.done(); } }

    function setOpen(k, opts = {}) {
      finishAnim();
      const prev = openIdx >= 0 ? items[openIdx] : null;
      const next = k >= 0 && k !== openIdx ? items[k] : null;
      if (!prev && !next) return;
      root.classList.add('si-touched');
      const anchor = next || prev;
      const nh = navH();
      const top0 = anchor.btn.getBoundingClientRect().top;
      let top1 = top0;
      if (next && (top0 < nh + 8 || top0 > nh + window.innerHeight * 0.3)) top1 = nh + 12;

      let hPrev = 0, hNext = 0;
      if (prev) {
        hPrev = prev.panel.offsetHeight;
        prev.panel.style.height = hPrev + 'px';
        prev.btn.setAttribute('aria-expanded', 'false');
        prev.li.classList.remove('is-open');
        prev.art.stop();
      }
      if (next) {
        next.panel.removeAttribute('hidden');
        next.panel.style.height = '0px';
        next.inner.style.opacity = '0';
        next.btn.setAttribute('aria-expanded', 'true');
        next.li.classList.add('is-open');
        next.art.reset();
        hNext = next.inner.offsetHeight;
      }
      openIdx = next ? k : -1;

      const step = (e) => {
        if (prev) { prev.panel.style.height = f(hPrev * (1 - e)) + 'px'; prev.inner.style.opacity = String(1 - clamp(e / 0.45)); }
        if (next) { next.panel.style.height = f(hNext * e) + 'px'; next.inner.style.opacity = String(clamp((e - 0.25) / 0.6)); }
        const cur = anchor.btn.getBoundingClientRect().top, want = lerp(top0, top1, e);
        if (Math.abs(cur - want) > 0.5) scrollToY(window.scrollY + cur - want);
      };
      const done = () => {
        if (prev) { prev.panel.style.height = ''; prev.inner.style.opacity = ''; prev.panel.setAttribute('hidden', 'until-found'); }
        if (next) { next.panel.style.height = ''; next.inner.style.opacity = ''; next.art.arm(); }
        if (opts.focus && next) next.btn.focus({ preventScroll: true });
      };
      if (reduced || opts.instant) { step(1); done(); return; }
      const dur = 700, t0 = performance.now();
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

    items.forEach((it) => {
      it.btn.addEventListener('click', () => setOpen(it.i === openIdx ? -1 : it.i));
      it.btn.addEventListener('keydown', (e) => {
        const map = { ArrowDown: it.i + 1, ArrowUp: it.i - 1, Home: 0, End: items.length - 1 };
        if (!(e.key in map)) return;
        const j = clamp(map[e.key], 0, items.length - 1);
        if (j !== it.i) { e.preventDefault(); items[j].btn.focus(); }
      });
      it.panel.addEventListener('beforematch', () => { if (openIdx !== it.i) setOpen(it.i, { instant: true }); });
      it.li.querySelectorAll('[data-si-go]').forEach((b) => b.addEventListener('click', () => setOpen(+b.dataset.siGo, { focus: true })));
    });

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
    const list = root.querySelector('.si-list');
    if (!reduced) root.classList.add('si-pre');
    const ioList = new IntersectionObserver((ents) => {
      if (ents.some((e) => e.isIntersecting)) { root.classList.add('si-in'); ioList.disconnect(); }
    }, { rootMargin: '0px 0px -12% 0px' });
    ioList.observe(list);

    function applyMotion() {
      reduced = rmq.matches;
      if (reduced) { root.classList.remove('si-pre'); const a = openArt(); if (a && a.state === 'play') a.finish(); }
    }
    if (rmq.addEventListener) rmq.addEventListener('change', applyMotion); else if (rmq.addListener) rmq.addListener(applyMotion);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    root.addEventListener('sc:show', () => {
      applyMotion();
      requestAnimationFrame(() => {
        const a = openArt();
        if (!a) return;
        a.build(true);
        if (a.state === 'idle') a.arm(); else kick();
      });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const a = openArt(); if (a && a.d) a.build(true); });

    /* first view: the first row is open and its drawing waits to be seen */
    if (openIdx >= 0) items[openIdx].art.arm(0.8);

    window.SC_C = {
      open: (k) => setOpen(k),
      get openIdx() { return openIdx; },
      /* review aid: hold the open drawing at time t (seconds) */
      seek(t) { const a = openArt(); if (!a) return; a.stopGlint(); a.state = 'idle'; a.t = t; a.build(); a.paint(); },
    };
  }
}
