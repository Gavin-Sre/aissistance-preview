/* Showcase A · Slow motion.
   One gold-line drawing, pinned beside six text steps, replays the hero film slowly.
   The drawing is a pure function of a progress value p (-1 … 5): p = k means step k is
   finished. Scroll sets the target p; a small lerp in rAF glides the drawn p toward it,
   so scrubbing back plays every transformation in reverse.
   The object travels: bottle → its label unspools into a product page → the page's
   picture frame becomes five ad formats → the formats become film cells → the cells
   fold into AI answers → the answers become the agent's tool tiles.
   Reduced motion: no pinning, no loops; each step gets its finished drawing, still. */
{
  const NS = 'http://www.w3.org/2000/svg';
  // Sample brand palette for "your brand" (content, not site styling).
  const SW = ['#F4EEE4', '#E4D8C6', '#C9B29A', '#B9C2AE', '#B39363', '#2B2722'];

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);
  const es = (p, a, b) => ease(seg(p, a, b));
  const lerp = (a, b, t) => a + (b - a) * t;
  const R = (x, y, w, h) => ({ x, y, w, h });
  const lr = (A, B, t) => (t <= 0 ? A : t >= 1 ? B : R(lerp(A.x, B.x, t), lerp(A.y, B.y, t), lerp(A.w, B.w, t), lerp(A.h, B.h, t)));
  const f = (n) => Math.round(n * 10) / 10;

  function rrd(r, rad) {
    const { x, y, w, h } = r;
    if (w < 0.5 || h < 0.5) return `M${f(x)} ${f(y)}h.1`;
    const q = Math.max(0, Math.min(rad, w / 2, h / 2));
    return `M${f(x + q)} ${f(y)}H${f(x + w - q)}A${f(q)} ${f(q)} 0 0 1 ${f(x + w)} ${f(y + q)}V${f(y + h - q)}A${f(q)} ${f(q)} 0 0 1 ${f(x + w - q)} ${f(y + h)}H${f(x + q)}A${f(q)} ${f(q)} 0 0 1 ${f(x)} ${f(y + h - q)}V${f(y + q)}A${f(q)} ${f(q)} 0 0 1 ${f(x + q)} ${f(y)}Z`;
  }
  const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)}Z`;
  const hl = (x1, y, x2) => `M${f(x1)} ${f(y)}H${f(Math.max(x1 + 0.1, x2))}`;

  /* The serum bottle, by centre x, base y and height. */
  function bottle(cx, by, h) {
    const capW = 0.27 * h, capH = 0.27 * h, colW = 0.33 * h, colH = 0.035 * h, bW = 0.44 * h;
    const top = by - h, cb = top + capH, bt = cb + colH, bx = cx - bW / 2;
    const rs = 0.1 * h, rb = 0.045 * h;
    const body = `M${f(bx + rs)} ${f(bt)}H${f(bx + bW - rs)}A${f(rs)} ${f(rs)} 0 0 1 ${f(bx + bW)} ${f(bt + rs)}V${f(by - rb)}A${f(rb)} ${f(rb)} 0 0 1 ${f(bx + bW - rb)} ${f(by)}H${f(bx + rb)}A${f(rb)} ${f(rb)} 0 0 1 ${f(bx)} ${f(by - rb)}V${f(bt + rs)}A${f(rs)} ${f(rs)} 0 0 1 ${f(bx + rs)} ${f(bt)}Z`;
    const lw = 0.3 * h, lh = 0.24 * h;
    const label = R(cx - lw / 2, bt + (by - bt) * 0.36, lw, lh);
    return {
      cx, by, h, top, bW,
      cap: rrd(R(cx - capW / 2, top, capW, capH), 0.03 * h),
      collar: rrd(R(cx - colW / 2, cb, colW, colH), 0.01 * h),
      body, label,
      labelD: rrd(label, 0.012 * h),
      shine: `M${f(bx + 0.055 * h)} ${f(bt + 0.12 * h)}V${f(by - 0.13 * h)}`,
      grain: `M${f(cx - 0.055 * h)} ${f(top + 0.05 * h)}V${f(cb - 0.04 * h)}M${f(cx + 0.07 * h)} ${f(top + 0.08 * h)}V${f(cb - 0.06 * h)}`,
      mark: { cx, cy: label.y + lh * 0.32, r: 0.036 * h },
      l1: hl(cx - 0.09 * h, label.y + lh * 0.66, cx + 0.09 * h),
      l2: hl(cx - 0.055 * h, label.y + lh * 0.82, cx + 0.055 * h),
    };
  }
  const miniBottle = (b) => b.cap + b.collar + b.body + b.labelD;
  function leaf(cx, cy, r) {
    const a = r * 0.6;
    return `M${f(cx)} ${f(cy + a)}C${f(cx - a * 0.95)} ${f(cy + a * 0.2)} ${f(cx - a * 0.7)} ${f(cy - a * 0.75)} ${f(cx)} ${f(cy - a)}C${f(cx + a * 0.7)} ${f(cy - a * 0.75)} ${f(cx + a * 0.95)} ${f(cy + a * 0.2)} ${f(cx)} ${f(cy + a)}ZM${f(cx)} ${f(cy + a * 0.95)}V${f(cy - a * 0.4)}`;
  }
  /* Where a bottle sits inside a frame: centred in tall frames, left in wide ones. */
  function fit(r, scale = 1) {
    const ar = r.w / Math.max(1, r.h);
    const wide = seg(ar, 1.4, 1.9);
    const hC = Math.min(r.h * 0.66, r.w * 1.25), hW = r.h * 0.8;
    const h = lerp(hC, hW, wide) * scale;
    const cx = lerp(r.x + r.w / 2, r.x + Math.min(r.w * 0.27, r.h * 0.75), wide);
    const by = lerp(r.y + r.h / 2 + hC / 2 + r.h * 0.04, r.y + r.h * 0.9, wide);
    return { cx, by, h };
  }
  const lb = (A, B, t) => ({ cx: lerp(A.cx, B.cx, t), by: lerp(A.by, B.by, t), h: lerp(A.h, B.h, t) });

  /* Text measuring for wrapping and tag boxes (font sizes are in SVG units). */
  const mctx = document.createElement('canvas').getContext('2d');
  function tw(str, fs, font, ls = 0) {
    mctx.font = font.replace('#', fs + 'px');
    return mctx.measureText(str).width + ls * fs * str.length;
  }
  const FONT = {
    mono: '500 # "Geist Mono", ui-monospace, monospace',
    jost: '300 # Jost, system-ui, sans-serif',
    inter: '400 # Inter, system-ui, sans-serif',
  };

  /* Cached DOM writes */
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
  function mk(tag, parent, attrs, cls) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (cls) e.setAttribute('class', cls);
    if (parent) parent.appendChild(e);
    return e;
  }

  /* A stroke with an optional glow copy underneath (a wider, faint duplicate). */
  class S {
    constructor(cl, cls = '', glow = true, paint = null) {
      this.m = new N(mk('path', cl.main, { pathLength: 1 }, 'sa-s ' + cls));
      if (paint) this.m.set('stroke', paint);
      this.g = glow ? new N(mk('path', cl.glow, { pathLength: 1 }, 'sa-g ' + (typeof glow === 'string' ? glow : ''))) : null;
      this.da = '';
    }
    d(v) { this.m.set('d', v); if (this.g) this.g.set('d', v); return this; }
    draw(a, b = null) {
      if (b === null) { b = a; a = 0; }
      let da, off;
      if (a <= 0.0005 && b >= 0.9995) { da = 'none'; off = '0'; }
      else { da = `${(b - a).toFixed(4)} 3`; off = (-a).toFixed(4); }
      this.m.set('stroke-dasharray', da).set('stroke-dashoffset', off);
      if (this.g) this.g.set('stroke-dasharray', da).set('stroke-dashoffset', off);
      return this;
    }
    op(v, a = 0, b = 1) {
      if (b - a < 0.0008) v = 0;
      const on = this.m.op(v);
      if (this.g) this.g.op(v);
      if (on) this.draw(a, b);
      return on;
    }
    paint(v) { this.m.set('stroke', v); return this; }
  }

  /* ───────────────────────── layout constants (viewBox 0 0 1000 1000) ───────────────────────── */
  const B0 = { cx: 250, by: 800, h: 540 };
  const SHEET = R(440, 210, 500, 590);
  const CHIP = R(40, 40, 290, 60);
  const SWS = (i) => R(468 + i * 76.8, 332, 64, 64);
  const SWC = (i) => R(124 + i * 28, 59, 22, 22);
  const RING0 = { cx: 802, cy: 506, r: 48 }, RINGC = { cx: 308, cy: 70, r: 13 };
  const PHOTO = (i) => R(468 + i * 86, 664, 76, 95);
  const TONES = ['Calm', 'Clear', 'Warm'];

  const PW = 420, PH = 460;
  const PC = R(290, 250, PW, PH);
  const PSLOT = (i) => R(480 - 88 * i, 420 - 72 * i, PW, PH);
  const PAGES = [['EN', 'YOUR SITE'], ['TH', 'LAZADA'], ['VI', 'SHOPEE'], ['ID', 'TOKOPEDIA'], ['MS', 'LAZADA']];
  const TITLES = [[168, 110], [150, 132], [172, 90], [160, 140], [166, 120]];
  const pfr = (r) => R(r.x + r.w * 0.057, r.y + r.h * 0.191, r.w * 0.4, r.h * 0.4565);

  const RATIO = [1, 4 / 5, 9 / 16, 16 / 9, 4];
  const RLAB = [['1:1', 'SQUARE'], ['4:5', 'FEED'], ['9:16', 'STORY'], ['16:9', 'BANNER'], ['4:1', 'WEB']];
  const TINT = [3, 1, 2, 0, 4];
  const CR = RATIO.map((r) => { const w = 300 * Math.sqrt(r), h = 300 / Math.sqrt(r); return R(500 - w / 2, 480 - h / 2, w, h); });
  const SLOT = [R(576, 200, 310, 310), R(308, 200, 248, 310), R(114, 200, 174, 310), R(114, 560, 352, 198), R(486, 609, 400, 100)];
  const WIN = (k) => [k * 0.16, k * 0.16 + 0.36];

  const CELLOF = [2, 1, 0, 3, 4];
  const CELL = (j) => R(63 + j * 178, 246, 162, 128);
  const FEED = [R(168, 500, 180, 320), R(400, 470, 200, 356), R(652, 500, 180, 320)];
  const FROT = [-7, 0, 7];
  const FCAP = ['STORY', 'FEED', 'SHOP'];

  const PILL = R(150, 140, 700, 72);
  const ROW = (j) => R(230, 248 + j * 104, 640, 92);
  const NAMES = ['CHATGPT', 'GEMINI', 'PERPLEXITY', 'CLAUDE', 'COPILOT'];
  const LINES = [[460, 300], [420, 360], [500, 260], [440, 330], [480, 220]];
  const HIT = [{ a: 90, k: 'y' }, { a: 160, k: 'c' }, { a: 0, k: 'y' }, { a: 150, k: 'y' }, null];

  const TILE = (j) => R(110 + j * 160, 530, 140, 140);
  const TCAP = ['BRAND', 'PDP', 'IMAGE', 'VIDEO', 'RANK'];
  const REQ = 'Get our new serum ready for the Christmas campaign, in every market.';

  function symbol(i, cx, cy, r) {
    if (i === 0) return circ(cx, cy, r) + circ(cx, cy, r * 0.38);
    if (i === 1) { const a = r, b = r * 0.22; return `M${f(cx)} ${f(cy - a)}Q${f(cx + b)} ${f(cy - b)} ${f(cx + a)} ${f(cy)}Q${f(cx + b)} ${f(cy + b)} ${f(cx)} ${f(cy + a)}Q${f(cx - b)} ${f(cy + b)} ${f(cx - a)} ${f(cy)}Q${f(cx - b)} ${f(cy - b)} ${f(cx)} ${f(cy - a)}Z`; }
    if (i === 2) { let d = ''; for (let k = 0; k < 6; k++) { const an = (Math.PI / 3) * k - Math.PI / 2; d += (k ? 'L' : 'M') + f(cx + r * Math.cos(an)) + ' ' + f(cy + r * Math.sin(an)); } return d + 'Z' + `M${f(cx)} ${f(cy - r * 0.45)}V${f(cy + r * 0.45)}`; }
    if (i === 3) return `M${f(cx)} ${f(cy - r)}L${f(cx + r)} ${f(cy)}L${f(cx)} ${f(cy + r)}L${f(cx - r)} ${f(cy)}Z` + circ(cx, cy, r * 0.3);
    return `M${f(cx)} ${f(cy - r)}L${f(cx + r * 0.95)} ${f(cy + r * 0.72)}H${f(cx - r * 0.95)}Z`;
  }

  /* ───────────────────────── the scene ───────────────────────── */
  let SID = 0;
  function Scene(svg) {
    const uid = ++SID;
    svg.textContent = '';
    const defs = mk('defs', svg);
    const stop = (g, o, c, a = 1) => mk('stop', g, { offset: o, style: `stop-color:${c};stop-opacity:${a}` });
    const gid = (n) => `sa-${n}-${uid}`;
    const url = (n) => `url(#${gid(n)})`;

    const sheen = mk('linearGradient', defs, { id: gid('sh'), gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 1000, y2: 1000 });
    stop(sheen, 0, 'var(--gold)');
    const shS = [stop(sheen, 0, 'var(--gold)'), stop(sheen, 0, '#fff4d6'), stop(sheen, 0, 'var(--gold)')];
    stop(sheen, 1, 'var(--gold)');
    const lq = mk('linearGradient', defs, { id: gid('lq'), x1: 0, y1: 0, x2: 0, y2: 1 });
    stop(lq, 0, 'var(--gold-hi)'); stop(lq, 0.5, 'var(--gold)'); stop(lq, 1, 'var(--gold-deep)');
    const lqh = mk('linearGradient', defs, { id: gid('lqh'), gradientUnits: 'userSpaceOnUse', x1: 230, y1: 0, x2: 870, y2: 0 });
    stop(lqh, 0, 'var(--gold-deep)'); stop(lqh, 0.6, 'var(--gold)'); stop(lqh, 1, 'var(--gold-hi)');
    SW.forEach((c, i) => { const g = mk('linearGradient', defs, { id: gid('t' + i), x1: 0, y1: 0, x2: 0.4, y2: 1 }); stop(g, 0, c, 0.5); stop(g, 1, c, 0.06); });
    const lt = mk('radialGradient', defs, { id: gid('lt') });
    stop(lt, 0, 'var(--gold-hi)', 0.3); stop(lt, 0.55, 'var(--gold)', 0.08); stop(lt, 1, 'var(--gold)', 0);
    const fade = mk('linearGradient', defs, { id: gid('fd'), gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 1000, y2: 0 });
    stop(fade, 0, 'var(--gold)', 0); stop(fade, 0.12, 'var(--gold)', 1); stop(fade, 0.88, 'var(--gold)', 1); stop(fade, 1, 'var(--gold)', 0);
    const band = mk('linearGradient', defs, { id: gid('bd'), x1: 0, y1: 0, x2: 1, y2: 0 });
    stop(band, 0, 'var(--gold-hi)', 0); stop(band, 0.5, 'var(--gold-hi)', 0.16); stop(band, 1, 'var(--gold-hi)', 0);
    const bandW = mk('linearGradient', defs, { id: gid('bw'), x1: 0, y1: 0, x2: 1, y2: 0 });
    stop(bandW, 0, 'var(--gold-hi)', 0); stop(bandW, 0.5, 'var(--gold-hi)', 0.055); stop(bandW, 1, 'var(--gold-hi)', 0);

    const SH = url('sh');
    const root = mk('g', svg);
    const CL = (parent = root, cls) => { const g = mk('g', parent, null, cls); return { g, glow: mk('g', g), main: mk('g', g) }; };
    const texts = [];
    const T = (cl, str, cls, size, attrs) => { const n = new N(mk('text', cl.main || cl, attrs, cls)); n.e.textContent = str; n.size = size; texts.push(n); return n; };
    const F = (cl, tag, attrs, cls) => new N(mk(tag, cl.main || cl, attrs, cls));

    /* light sweep band (behind everything) */
    const fx = mk('g', root, null, 'sa-fx');
    const fxBand = new N(mk('rect', fx, { x: -260, y: -250, width: 260, height: 1500, fill: url('bw') }));

    /* L0: brand sheet → chip */
    const B = CL();
    const bBorder = new S(B, '', true, SH);
    const bDiv = new S(B, 'sa-hair', false);
    const bCaps = [
      T(B, 'YOUR BRAND', 'sa-cap sa-cap-g', 'cap', { x: 468, y: 252 }),
      T(B, 'COLOUR', 'sa-cap', 'cap', { x: 468, y: 316 }),
      T(B, 'TYPE', 'sa-cap', 'cap', { x: 468, y: 446 }),
      T(B, 'LOGO', 'sa-cap', 'cap', { x: 754, y: 446 }),
      T(B, 'JOST · LIGHT', 'sa-cap', 'cap', { x: 468, y: 596 }),
      (() => { const n = T(B, 'PHOTO', 'sa-cap', 'cap', { x: 468, y: 648 }); const sp = mk('tspan', n.e, null, 'sa-long'); sp.textContent = ' STYLE'; return n; })(),
      T(B, 'TONE', 'sa-cap', 'cap', { x: 754, y: 648 }),
    ];
    const bSw = SW.map((c) => {
      const g = mk('g', B.main, null, 'sa-hov sa-swatch');
      const fill = new N(mk('rect', g, { fill: c }));
      const ol = new N(mk('rect', g, null, 'sa-sw-ol'));
      return { g: new N(g), fill, ol };
    });
    const bAa = new N(mk('text', B.main, null, 'sa-aa'));
    bAa.e.textContent = 'Aa';
    const bRing = new S(B, '', true, SH), bLeaf = new S(B, '', false, SH);
    const bPh = [0, 1, 2].map(() => ({ fill: F(B, 'path', { fill: url('t1') }), light: F(B, 'circle', { fill: url('lt') }), ol: new S(B, 'sa-dim', false), bt: new S(B, 'sa-hair', false) }));
    const bTone = TONES.map((w) => T(B, w, 'sa-tone', 'tone'));

    /* L0 threads (bottle label → sheet) */
    const TH = CL();
    const th0 = [0, 1, 2, 3, 4].map(() => new S(TH, 'sa-thread', true, SH));

    /* L1 pages (back to front) */
    const PG = [];
    const pageRoot = mk('g', root);
    for (let i = 4; i >= 0; i--) {
      const cl = CL(pageRoot, i ? 'sa-hov sa-page sa-page-b' : 'sa-hov sa-page');
      const pg = {
        cl,
        fill: F(cl, 'path', null, 'sa-page-fill'),
        border: new S(cl, '', true, SH),
        div: new S(cl, 'sa-hair', false),
        code: T(cl, PAGES[i][0], 'sa-code', 'code'),
        chan: T(cl, PAGES[i][1], 'sa-cap', 'cap'),
        frame: i ? new S(cl, 'sa-dim', false) : null,
        mb: i ? new S(cl, 'sa-dim', false) : null,
        t: [new S(cl, 'sa-bart', false), new S(cl, 'sa-bart', false)],
        dots: [0, 1, 2].map(() => F(cl, 'circle', { r: 4 }, 'sa-dot')),
        bl: [0, 1, 2].map(() => new S(cl, 'sa-bar', false)),
        ds: [0, 1, 2, 3].map(() => new S(cl, 'sa-bar', false)),
      };
      PG[i] = pg;
    }

    /* L2 frames → cells → rows → tiles */
    const FR = [];
    const frameRoot = mk('g', root);
    for (let k = 0; k < 5; k++) {
      const cl = CL(frameRoot);
      FR[k] = {
        cl,
        tint: F(cl, 'path', { fill: url('t' + TINT[k]) }),
        light: F(cl, 'circle', { fill: url('lt') }),
        border: new S(cl, '', true, SH),
        lit: new S(cl, 'sa-lit', 'sa-g-lit', null),
        litFill: F(cl, 'path', { fill: url('lq') }),
        mb: new S(cl, '', false, SH),
        pod: new S(cl, 'sa-hair', false),
        sw: F(cl, 'rect', { fill: SW[TINT[k]] }, 'sa-sw-mini'),
        h1: new S(cl, 'sa-bart', false), h2: new S(cl, 'sa-bar', false), cta: new S(cl, 'sa-dim', false),
        cap: (() => { const n = T(cl, '', 'sa-cap', 'cap'); n.e.textContent = ''; const a = mk('tspan', n.e, null, 'sa-cap-g'); a.textContent = RLAB[k][0]; const b = mk('tspan', n.e, null, 'sa-long'); b.textContent = '  ' + RLAB[k][1]; return n; })(),
      };
    }
    const TH2 = CL();
    const th2 = [0, 1, 2, 3, 4].map(() => new S(TH2, 'sa-thread', true, SH));

    /* L3 film strip + feeds */
    const FM = CL();
    const fmTop = new S(FM, 'sa-film', 'sa-g-film', url('fd'));
    const fmBot = new S(FM, 'sa-film', 'sa-g-film', url('fd'));
    const holes = [];
    for (let i = 0; i < 25; i++) for (const y of [216, 392]) holes.push({ x: 13 + i * 40, y, n: F(FM, 'path', null, 'sa-hole') });
    const FD = [0, 2, 1].map((j) => {
      const outer = mk('g', root);
      const cl = CL(outer);
      const clip = mk('clipPath', defs, { id: gid('cf' + j) });
      const clipR = new N(mk('path', clip));
      const inner = mk('g', cl.main, { 'clip-path': `url(#${gid('cf' + j)})` });
      return {
        j, outer: new N(outer), cl, clipR,
        fill: F(inner, 'path', null, 'sa-feed-fill'),
        light: F(inner, 'circle', { fill: url('lt') }),
        streak: F(inner, 'path', { fill: url('bd') }),
        bokeh: [0, 1, 2, 3, 4].map(() => F(inner, 'circle', null, 'sa-bokeh')),
        mb: j !== 1 ? new S(cl, '', false, SH) : null,
        border: new S(cl, '', true, SH),
        track: new S(cl, 'sa-hair', false),
        prog: new S(cl, 'sa-prog', false, SH),
        cap: T(cl, FCAP[j], 'sa-cap', 'cap', { 'text-anchor': 'middle' }),
      };
    });
    FD.sort((a, b) => a.j - b.j);
    const PHc = CL();
    const phLine = new S(PHc, 'sa-ph', true, SH);
    const phHead = F(PHc, 'path', null, 'sa-ph-head');

    /* main bottle (drawn above pages, frames and feeds) */
    const MB = CL();
    const mbGlass = F(MB, 'path', null, 'sa-glass');
    const mbCapFill = F(MB, 'path', { fill: url('lq') }, 'sa-capfill');
    const mb = {
      body: new S(MB, '', true, SH), collar: new S(MB, '', true, SH), cap: new S(MB, '', true, SH),
      label: new S(MB, 'sa-dim', false), shine: new S(MB, 'sa-hair', false), grain: new S(MB, 'sa-hair', false),
      mark: new S(MB, '', false, SH), l1: new S(MB, 'sa-dim', false), l2: new S(MB, 'sa-dim', false),
    };

    /* L4 rank */
    const RK = CL();
    const rkFill = F(RK, 'path', null, 'sa-page-fill');
    const rkPill = new S(RK, '', true, SH);
    const rkQ = T(RK, 'Best serum for humid weather?', 'sa-q', 'q', { 'text-anchor': 'middle' });
    const rkWho = new S(RK, 'sa-dim', false);
    const rkTrunk = new S(RK, 'sa-dim', false);
    const rkGlint = new S(RK, 'sa-glint', true, null);
    const rows = [0, 1, 2, 3, 4].map((j) => {
      const h = HIT[j];
      const r = {
        br: new S(RK, 'sa-dim', false),
        sym: new S(RK, '', true, SH),
        name: T(RK, NAMES[j], 'sa-cap', 'cap'),
        l1: new S(RK, 'sa-bar', false), l2: new S(RK, 'sa-bar', false),
        res: T(RK, h && h.k === 'y' ? 'NAMED' : 'NOT NAMED', h && h.k === 'y' ? 'sa-cap sa-cap-g' : 'sa-cap', 'cap', { 'text-anchor': 'end' }),
      };
      if (h) {
        r.pill = h.k === 'y' ? F(RK, 'path', { fill: url('lq') }, 'sa-hit') : F(RK, 'path', null, 'sa-comp');
        r.pillG = h.k === 'y' ? new S(RK, 'sa-hitglow', false) : null;
        r.ptxt = T(RK, h.k === 'y' ? 'YOUR BRAND' : 'OTHER BRAND', h.k === 'y' ? 'sa-cap sa-hit-t sa-long' : 'sa-cap sa-long', 'capS', { 'text-anchor': 'middle' });
      }
      return r;
    });
    const mCap = T(RK, 'NAMED IN 3 OF 5 ANSWERS', 'sa-cap sa-cap-g', 'cap', { x: 230, y: 806 });
    const mTrack = new S(RK, 'sa-hair', false);
    const mTicks = new S(RK, 'sa-hair', false);
    const mFill = new S(RK, 'sa-meter', 'sa-g-meter', url('lqh'));
    const mTag = new S(RK, 'sa-dim', false);
    const mTagT = T(RK, 'ILLUSTRATION', 'sa-cap', 'capS', { 'text-anchor': 'end' });

    /* L5 agent */
    const AG = CL();
    const agCapL = T(AG, 'YOUR TEAM', 'sa-cap sa-cap-g', 'cap');
    const agCapR = T(AG, 'VIA CLAUDE', 'sa-cap', 'cap', { 'text-anchor': 'end' });
    const agReq = new N(mk('text', AG.main, null, 'sa-req'));
    const agLines = [0, 1, 2].map(() => mk('tspan', agReq.e));
    const agCaret = F(AG, 'rect', null, 'sa-caret');
    const agSend = new S(AG, '', true, SH);
    const agSendFill = F(AG, 'circle', { fill: url('lq') });
    const agArrow = new S(AG, 'sa-arrow', false);
    const agBus = new S(AG, 'sa-dim', false);
    const agBusG = new S(AG, 'sa-glint', true, null);
    const agLoop = new S(AG, 'sa-dim', false);
    const agLoopG = new S(AG, 'sa-glint', true, null);
    const agLoopCap = T(AG, 'FINISHED WORK, BACK TO YOUR TEAM', 'sa-cap', 'cap', { 'text-anchor': 'middle', x: 500, y: 822 });
    const icons = [1, 2, 3, 4].map(() => new S(AG, '', false, SH));
    const iconHi = new S(AG, 'sa-bart', false);
    const tcap = TCAP.map((c) => T(AG, c, 'sa-cap', 'cap', { 'text-anchor': 'middle' }));

    /* scale-dependent sizes */
    let u = 2, fs = {}, reqWrap = [REQ], tagW = 0, reqLH = 40, boxH = 180, narrow = false;
    function setScale(scale) {
      u = 1 / Math.max(0.2, scale);
      narrow = scale < 0.5;
      svg.style.setProperty('--sa-u', u.toFixed(4));
      svg.classList.toggle('sa-narrow', narrow);
      fs = {
        cap: Math.max(12 * u, 17), capS: Math.max(12 * u, 16), code: Math.max(15 * u, 24), tone: Math.max(13.5 * u, 26),
        q: Math.max(13.5 * u, 21), req: Math.max(15.5 * u, 30), aa: 116, aaC: Math.max(15 * u, 24),
      };
      texts.forEach((n) => n.set('font-size', fs[n.size].toFixed(1)));
      agReq.set('font-size', fs.req.toFixed(1));
      // wrap the request into lines that fit the prompt box
      const maxW = 620, words = REQ.split(' ');
      reqWrap = [];
      let line = '';
      for (const w of words) {
        const tryL = line ? line + ' ' + w : w;
        if (tw(tryL, fs.req, FONT.jost) > maxW && line) { reqWrap.push(line); line = w; } else line = tryL;
      }
      reqWrap.push(line);
      reqLH = fs.req * 1.32;
      boxH = 96 + reqWrap.length * reqLH;
      tagW = tw('ILLUSTRATION', fs.capS, FONT.mono, 0.14) + fs.capS * 1.1;
      pillW = { y: tw('YOUR BRAND', fs.capS, FONT.mono, 0.1) + fs.capS * 1.6, c: tw('OTHER BRAND', fs.capS, FONT.mono, 0.14) + fs.capS * 1.6 };
      reqW = reqWrap.map((l) => tw(l, fs.req, FONT.jost));
    }
    let reqW = [], pillW = { y: 150, c: 170 };

    const arrive = {};
    let sweepK = null, sweepT = -10;

    /* ───────────── render ───────────── */
    function render(p, t, opts = {}) {
      const still = !!opts.still;
      // settle bookkeeping (arrival times for loops, sweep trigger)
      for (let k = 0; k <= 5; k++) {
        if (Math.abs(p - k) < 0.06) { if (arrive[k] == null) arrive[k] = t; }
        else if (Math.abs(p - k) > 0.35) arrive[k] = null;
      }
      const local = (k) => (still ? 99 : arrive[k] == null ? -1 : t - arrive[k]);
      if (opts.settled != null) {
        if (opts.settled !== sweepK) { sweepK = opts.settled; sweepT = t; }
      } else if (sweepK != null && Math.abs(p - sweepK) > 0.3) sweepK = null;

      // light sweep
      const sw = still ? -1 : (t - sweepT) / 1.7;
      if (sw >= 0 && sw <= 1) {
        const x = lerp(-0.2, 1.2, ease(sw));
        shS[0].setAttribute('offset', clamp(x - 0.09).toFixed(3));
        shS[1].setAttribute('offset', clamp(x).toFixed(3));
        shS[2].setAttribute('offset', clamp(x + 0.09).toFixed(3));
        fxBand.set('transform', `translate(${f(lerp(-200, 1400, ease(sw)))} 0) rotate(18 130 500)`);
        fxBand.op(Math.sin(sw * Math.PI));
      } else {
        shS[0].setAttribute('offset', '0'); shS[1].setAttribute('offset', '0'); shS[2].setAttribute('offset', '0');
        fxBand.op(0);
      }

      const E0 = seg(p, -1, -0.04);
      const T1 = seg(p, 0.1, 0.92), T2 = seg(p, 1.1, 1.92), T3 = seg(p, 2.1, 2.92), T4 = seg(p, 3.1, 3.92), T5 = seg(p, 4.1, 4.92);
      const a1 = seg(T1, 0, 0.45), b1 = seg(T1, 0.18, 0.62), c1 = seg(T1, 0.55, 1);
      const a2 = seg(T2, 0, 0.32), b2 = seg(T2, 0.22, 0.5), c2 = seg(T2, 0.42, 1);
      const a3 = seg(T3, 0, 0.5), b3 = seg(T3, 0.3, 0.72), c3 = seg(T3, 0.55, 1);
      const a4 = seg(T4, 0, 0.42), b4 = seg(T4, 0.3, 0.58), c4 = seg(T4, 0.48, 0.86), d4 = seg(T4, 0.72, 1);
      const a5 = seg(T5, 0, 0.5), b5 = seg(T5, 0.35, 0.75), c5 = seg(T5, 0.5, 0.95);

      /* ── main bottle start geometry and label ── */
      const g0 = bottle(B0.cx, B0.by, B0.h);

      /* ── brand sheet / chip ── */
      const eA = ease(a1);
      const chipToTile = es(a5, 0.2, 0.85);
      {
        const rect = lr(lr(SHEET, CHIP, eA), TILE(0), chipToTile);
        const shown = es(E0, 0.36, 0.62);
        bBorder.d(rrd(rect, lerp(lerp(10, 14, eA), 18, chipToTile)));
        bBorder.op(1 - seg(a5, 0.6, 1), 0, shown);
        bDiv.d(hl(468, 274, 912));
        bDiv.op(1 - seg(a1, 0, 0.25), 0, es(E0, 0.5, 0.7));
        bCaps.forEach((c, i) => c.op(es(E0, 0.55 + i * 0.04, 0.8 + i * 0.03) * (1 - seg(a1, 0, 0.3))));

        // threads: colour, type, logo, photo, tone
        const lx = g0.label.x + g0.label.w / 2, ly = g0.label.y + g0.label.h * 0.4;
        const tgt = [[468, 364], [468, 520], [754, 506], [468, 710], [754, 700]];
        th0.forEach((s, i) => {
          const w = seg(E0, 0.42 + i * 0.07, 0.72 + i * 0.07);
          const [tx, ty] = tgt[i];
          s.d(`M${f(lx)} ${f(ly)}C${f(lx + 120)} ${f(ly - 40)} ${f(tx - 140)} ${f(ty + (ty < ly ? -30 : 30))} ${f(tx)} ${f(ty)}`);
          s.op(1, es(w, 0.42, 1), es(w, 0, 0.55));
        });
        const item = (i) => es(E0, 0.42 + i * 0.07 + 0.3 * 0.45, 0.42 + i * 0.07 + 0.3 * 0.85);

        // swatches fly out of the label along the colour thread, then shrink into the chip
        bSw.forEach((s, i) => {
          const fl = es(E0, 0.47 + i * 0.03, 0.72 + i * 0.03);
          const A = SWS(i);
          const t1 = fl, it = 1 - t1;
          const ctrl = { x: lx + 160, y: ly - 120 };
          const px = it * it * lx + 2 * it * t1 * ctrl.x + t1 * t1 * (A.x + 32);
          const py = it * it * ly + 2 * it * t1 * ctrl.y + t1 * t1 * (A.y + 32);
          const sz = lerp(8, 64, t1);
          let r = R(px - sz / 2, py - sz / 2, sz, sz);
          r = lr(r, SWC(i), eA);
          // into the brand tile: a 3 × 2 grid
          const tl = TILE(0);
          r = lr(r, R(tl.x + 34 + (i % 3) * 26, tl.y + 70 + Math.floor(i / 3) * 26, 20, 20), chipToTile);
          if (s.g.op(seg(fl, 0, 0.15))) {
            s.fill.set('x', f(r.x)).set('y', f(r.y)).set('width', f(r.w)).set('height', f(r.h)).set('rx', f(Math.min(4, r.w * 0.08)));
            s.ol.set('x', f(r.x)).set('y', f(r.y)).set('width', f(r.w)).set('height', f(r.h)).set('rx', f(Math.min(4, r.w * 0.08)));
          }
          s.g.e.classList.toggle('sa-live', p > -0.2 && p < 0.25);
        });
        // Aa
        {
          const o = item(1);
          const x = lerp(lerp(462, 56, eA), TILE(0).x + 30, chipToTile);
          const y = lerp(lerp(552, 82, eA), TILE(0).y + 52, chipToTile);
          const size = lerp(lerp(fs.aa, fs.aaC, eA), fs.aaC, chipToTile);
          if (bAa.op(o)) bAa.set('x', f(x)).set('y', f(y)).set('font-size', f(size));
        }
        // logo mark
        {
          const o = item(2) * (1 - seg(a5, 0.1, 0.5));
          const cx = lerp(RING0.cx, RINGC.cx, eA), cy = lerp(RING0.cy, RINGC.cy, eA), r = lerp(RING0.r, RINGC.r, eA);
          bRing.d(circ(cx, cy, r)); bLeaf.d(leaf(cx, cy, r));
          const dr = es(item(2), 0, 1);
          bRing.op(o, 0, dr); bLeaf.op(o, 0, dr);
        }
        // photo style frames
        bPh.forEach((ph, i) => {
          const o = item(3) * (1 - seg(a1, 0, 0.5));
          const r = lr(PHOTO(i), R(150, 70, 6, 8), eA);
          if (!(o > 0.004)) { ph.fill.op(0); ph.light.op(0); ph.ol.op(0); ph.bt.op(0); return; }
          ph.fill.op(o * es(item(3), 0.3, 1)); ph.fill.set('d', rrd(r, 3));
          ph.light.op(o); ph.light.set('cx', f(r.x + r.w * [0.3, 0.7, 0.5][i])).set('cy', f(r.y + r.h * [0.3, 0.25, 0.4][i])).set('r', f(r.w * 0.55));
          ph.ol.d(rrd(r, 3)); ph.ol.op(o, 0, es(item(3), 0, 0.7));
          const bb = bottle(r.x + r.w * [0.5, 0.4, 0.6][i], r.y + r.h * 0.88, r.h * 0.6);
          ph.bt.d(miniBottle(bb)); ph.bt.op(o, 0, es(item(3), 0.3, 1));
        });
        bTone.forEach((n, i) => {
          const o = es(item(4), i * 0.15, 0.6 + i * 0.15) * (1 - seg(a1, 0, 0.35));
          if (n.op(o)) n.set('x', f(lerp(754, 200, eA))).set('y', f(lerp(658 + fs.tone * (0.9 + i * 1.06), 70, eA)));
        });
      }

      /* ── pages ── */
      const eb = ease(b1);
      let page0 = lr(lr(g0.label, PC, eb), PSLOT(0), es(c1, 0, 0.65));
      PG.forEach((pg, i) => {
        let r, o;
        if (i === 0) {
          r = page0;
          o = seg(b1, 0, 0.25) * (1 - seg(a2, 0.35, 0.95));
        } else {
          const e = es(c1, 0.06 * i, 0.62 + 0.09 * i);
          r = lr(lr(page0, PSLOT(i), e), PSLOT(0), es(a2, 0, 0.8));
          o = seg(c1, 0.06 * i, 0.06 * i + 0.12) * (1 - seg(a2, 0.15, 0.7));
          o *= 1 - i * 0.06;
        }
        pg.cl.g.classList.toggle('sa-live', i > 0 ? p > 0.7 && p < 1.3 : p > 0.7 && p < 1.3);
        if (!(o > 0.004)) {
          pg.fill.op(0); pg.border.op(0); pg.div.op(0); pg.code.op(0); pg.chan.op(0);
          if (pg.frame) { pg.frame.op(0); pg.mb.op(0); }
          pg.t.forEach((s) => s.op(0)); pg.dots.forEach((s) => s.op(0)); pg.bl.forEach((s) => s.op(0)); pg.ds.forEach((s) => s.op(0));
          return;
        }
        const X = (v) => r.x + r.w * v, Y = (v) => r.y + r.h * v;
        pg.fill.op(o); pg.fill.set('d', rrd(r, 10 * (r.w / PW) + 2));
        pg.border.d(rrd(r, 10 * (r.w / PW) + 2));
        // page 0 retracts its lines in T2; its border fades
        const retract = i === 0 ? es(a2, 0, 0.7) : 0;
        pg.border.op(o, 0, i === 0 ? es(b1, 0, 0.55) : 1);
        const hdr = i === 0 ? es(c1, 0.25, 0.6) * (1 - seg(a2, 0, 0.4)) : 1;
        pg.div.d(hl(r.x, Y(0.139), r.x + r.w)); pg.div.op(o * hdr, 0, i === 0 ? es(c1, 0.2, 0.6) : 1);
        if (pg.code.op(o * hdr)) pg.code.set('x', f(r.x + 24)).set('y', f(r.y + 44));
        if (pg.chan.op(o * hdr * 0.95)) pg.chan.set('x', f(r.x + 24 + fs.code * 1.55)).set('y', f(r.y + 43));
        if (pg.frame) {
          const fr = pfr(r);
          pg.frame.d(rrd(fr, 4)); pg.frame.op(o);
          const bb = fit(fr); pg.mb.d(miniBottle(bottle(bb.cx, bb.by, bb.h))); pg.mb.op(o);
        }
        const ln = (n) => (i === 0 ? [es(b1, 0.35 + 0.05 * n, 0.8 + 0.05 * n), retract] : [1, 0]);
        const [tA, tB] = TITLES[i];
        [[0.243, tA], [0.304, tB]].forEach(([yv, len], n) => {
          const [dr, rt] = ln(n);
          pg.t[n].d(hl(X(0.514), Y(yv), X(0.514) + len * (r.w / PW)));
          pg.t[n].op(o, rt, dr);
        });
        [0.404, 0.474, 0.543].forEach((yv, n) => {
          const [dr, rt] = ln(2 + n);
          if (pg.dots[n].op(o * seg(dr, 0, 0.3) * (1 - rt))) pg.dots[n].set('cx', f(X(0.524))).set('cy', f(Y(yv)));
          pg.bl[n].d(hl(X(0.557), Y(yv), X(0.557) + [140, 120, 150][n] * (r.w / PW)));
          pg.bl[n].op(o, rt, dr);
        });
        [[0.722, 0.886], [0.783, 0.833], [0.843, 0.857], [0.904, 0.524]].forEach(([yv, len], n) => {
          const [dr, rt] = ln(5 + n);
          pg.ds[n].d(hl(X(0.057), Y(yv), X(0.057 + len * (i === 0 ? 1 : 0.92 + 0.02 * i))));
          pg.ds[n].op(o, rt, dr);
        });
      });

      /* ── frames: page frame → formats → film cells → answers → tool tiles ── */
      const eLift = ease(b2);
      const frames = [];
      const lit = [0, 0, 0, 0, 0];
      const L5 = local(5);
      let agTau = -1;
      if (L5 >= 0) agTau = still ? 99 : L5 % 8.2;
      for (let k = 0; k < 5; k++) {
        const fk = FR[k];
        const j = CELLOF[k];
        let r = pfr(page0);
        r = lr(r, CR[0], eLift);
        const [ws, we] = WIN(k);
        const w = seg(c2, ws, we);
        const stretch = es(w, 0, 0.4), move = es(w, 0.35, 1);
        r = lr(lr(r, CR[k], stretch), SLOT[k], move);
        const toCell = es(a3, j * 0.07, 0.62 + j * 0.07);
        r = lr(r, CELL(j), toCell);
        const toRow = es(a4, 0.1 + j * 0.05, 0.7 + j * 0.05);
        r = lr(r, ROW(j), toRow);
        const toTile = es(a5, 0.1 + j * 0.05, 0.7 + j * 0.05);
        r = lr(r, TILE(j), toTile);
        let rad = lerp(lerp(lerp(lerp(4, 6, eLift), 4, toCell), 14, toRow), 18, toTile);
        frames[k] = r;

        let o;
        if (k === 0) o = seg(b1, 0.3, 0.7);
        else { const [ps] = WIN(k - 1); o = seg(c2, ps + 0.01, ps + 0.06); }
        if (!(o > 0.004)) {
          fk.tint.op(0); fk.light.op(0); fk.border.op(0); fk.lit.op(0); fk.litFill.op(0); fk.mb.op(0); fk.sw.op(0);
          fk.h1.op(0); fk.h2.op(0); fk.cta.op(0); fk.cap.op(0); th2[k].op(0); fk.pod.op(0);
          continue;
        }
        // border brightness: the playhead lights its cell; named answers stay bright
        const inFilm = es(b3, 0.4, 1) * (1 - es(a4, 0, 0.3));
        let bo = 1;
        if (inFilm > 0) {
          const px = phX(t, local(3), still);
          const cc = CELL(j).x + 81;
          const under = 1 - clamp(Math.abs(px - cc) / 110);
          bo = lerp(1, 0.5 + 0.5 * under, inFilm);
        }
        const inRank = es(d4, 0, 0.6) * (1 - es(a5, 0, 0.3));
        if (inRank > 0) bo = lerp(bo, HIT[j] && HIT[j].k === 'y' ? 1 : 0.55, inRank);
        const inAgent = es(a5, 0.5, 1);
        if (inAgent > 0) bo = lerp(bo, 0.7, inAgent);
        fk.border.d(rrd(r, rad));
        fk.border.op(o * bo, 0, k === 0 ? es(b1, 0.3, 0.75) : 1);

        // tile lighting (agent loop)
        let lv = 0;
        if (agTau >= 0) {
          if (still) lv = 1;
          else {
            const st = 0.8 + j * 0.7;
            lv = seg(agTau, st + 0.35, st + 0.6) * (1 - seg(agTau, 6.9, 7.8));
          }
          lv *= inAgent;
        }
        lit[j] = lv;
        fk.lit.d(rrd(r, rad)); fk.lit.op(lv);
        if (fk.litFill.op(lv * 0.1)) fk.litFill.set('d', rrd(r, rad));

        // format content: tint, light, bottle, headline bars, ratio caption
        const tintO = es(w, 0.55, 1) * (1 - es(a3, 0, 0.45)) * o;
        if (fk.tint.op(tintO)) fk.tint.set('d', rrd(r, rad));
        const inside = 1 - seg(a4, 0, 0.35);
        const bscale = 1;
        const bb = fit(r, bscale);
        // cells vary slightly, like frames of one shot
        const cellish = toCell * (1 - toRow);
        bb.cx += (j - 2) * 7 * cellish;
        const lightO = o * inside * (k === 0 ? 1 : 1) * Math.max(tintO, cellish * 0.8, k === 0 ? (1 - seg(a4, 0, 0.3)) * seg(b2, 0, 1) : 0);
        if (fk.light.op(lightO)) {
          const lx = lerp(bb.cx, r.x + r.w * (0.22 + 0.14 * j), cellish);
          fk.light.set('cx', f(lx)).set('cy', f(bb.by - bb.h * 0.55)).set('r', f(Math.max(10, bb.h * 0.62)));
        }
        // the main bottle lives in frame 0 until it leaves for the feed; frame 0's own bottle fades in behind it
        const mbO = k === 0 ? seg(c3, 0.05, 0.35) * inside : seg(c2, WIN(k - 1)[0] + 0.01, WIN(k - 1)[0] + 0.08) * inside;
        if (fk.mb.op(o * mbO)) fk.mb.d(miniBottle(bottle(bb.cx, bb.by, bb.h)));
        {
          const rx = bb.h * 0.44 * 0.95, ry = Math.max(3, rx * 0.14);
          fk.pod.d(`M${f(bb.cx - rx)} ${f(bb.by)}A${f(rx)} ${f(ry)} 0 1 0 ${f(bb.cx + rx)} ${f(bb.by)}A${f(rx)} ${f(ry)} 0 1 0 ${f(bb.cx - rx)} ${f(bb.by)}`);
          fk.pod.op(tintO);
        }
        if (fk.sw.op(tintO)) fk.sw.set('x', f(r.x + r.w - 26)).set('y', f(r.y + 12)).set('width', 14).set('height', 14);
        // headline bars by format
        const barO = es(w, 0.3, 0.8) * (1 - es(a3, 0, 0.35)) * o;
        if (barO > 0.004 && k > 0) {
          let h1, h2, cta;
          if (k === 1) { h1 = hl(r.x + 18, r.y + 24, r.x + r.w * 0.55); h2 = hl(r.x + 18, r.y + 42, r.x + r.w * 0.38); cta = null; }
          else if (k === 2) { h1 = hl(r.x + r.w * 0.2, r.y + r.h * 0.09, r.x + r.w * 0.8); h2 = hl(r.x + r.w * 0.3, r.y + r.h * 0.09 + 18, r.x + r.w * 0.7); cta = rrd(R(r.x + r.w * 0.3, r.y + r.h - 34, r.w * 0.4, 18), 9); }
          else {
            const bx = lerp(r.x + r.w * 0.44, r.x + r.w * 0.3, seg(r.w / r.h, 1.8, 4));
            const ex = r.x + r.w - 22;
            const cy = r.y + r.h * (k === 3 ? 0.36 : 0.36);
            h1 = hl(bx, cy, ex); h2 = hl(bx, cy + Math.min(22, r.h * 0.2), lerp(bx, ex, 0.62));
            cta = k === 3 ? rrd(R(bx, r.y + r.h * 0.62, Math.min(90, r.w * 0.24), 20), 10) : rrd(R(bx, r.y + r.h * 0.64, 72, 16), 8);
          }
          fk.h1.d(h1); fk.h1.op(barO, 0, es(w, 0.3, 0.8));
          fk.h2.d(h2); fk.h2.op(barO, 0, es(w, 0.35, 0.85));
          if (cta) { fk.cta.d(cta); fk.cta.op(barO); } else fk.cta.op(0);
        } else { fk.h1.op(0); fk.h2.op(0); fk.cta.op(0); }
        const capO = es(w, 0.75, 1) * (1 - seg(a3, 0, 0.25)) * o;
        if (fk.cap.op(capO)) fk.cap.set('x', f(r.x)).set('y', f(r.y + r.h + fs.cap * 1.5));

        // swatch thread from the chip to each format as it settles
        const tt = seg(w, 0.5, 1) * (1 - seg(a3, 0, 0.01));
        if (tt > 0.001 && tt < 0.999) {
          const s = SWC(TINT[k]);
          const sx = s.x + 11, sy = s.y + 22, ex = r.x + r.w - 19, ey = r.y + 12;
          th2[k].d(`M${f(sx)} ${f(sy)}C${f(sx)} ${f(sy + 140)} ${f(ex)} ${f(ey - 160)} ${f(ex)} ${f(ey)}`);
          th2[k].op(1, es(tt, 0.45, 1), es(tt, 0, 0.6));
        } else th2[k].op(0);
      }

      /* ── film strip, playhead ── */
      {
        const on = es(b3, 0, 0.8), off = es(a4, 0, 0.6);
        fmTop.d(hl(0, 200, 1000)); fmBot.d(hl(0, 420, 1000));
        fmTop.op(1, off, on); fmBot.op(1, off, on);
        holes.forEach((h, i) => {
          const ix = Math.floor(i / 2);
          const o = seg(b3, (ix / 25) * 0.7, (ix / 25) * 0.7 + 0.25) * (1 - seg(a4, 0, 0.4)) * clamp(Math.min(h.x, 1000 - h.x) / 110 + 0.1);
          if (h.n.op(o)) h.n.set('d', rrd(R(h.x, h.y, 14, 12), 3));
        });
        const po = es(b3, 0.65, 1) * (1 - seg(a4, 0, 0.3));
        const px = phX(t, local(3), still);
        phLine.d(`M${f(px)} 192V428`); phLine.op(po);
        if (phHead.op(po)) phHead.set('d', `M${f(px - 9)} 180H${f(px + 9)}L${f(px)} 193Z`);
      }

      /* ── feeds ── */
      const L3 = local(3);
      let mbRect = null, mbRot = 0;
      FD.forEach((fd) => {
        const j = fd.j;
        const e = es(c3, j === 1 ? 0 : 0.1 + (j === 2 ? 0.06 : 0), 0.7 + (j === 1 ? 0 : 0.12));
        const fold = es(a4, 0, 0.7);
        let r = lr(CELL(j + 1), FEED[j], e);
        r = lr(r, ROW(j + 1), fold);
        const rot = FROT[j] * e * (1 - fold);
        const o = seg(c3, j === 1 ? 0 : 0.1, (j === 1 ? 0 : 0.1) + 0.1) * (1 - seg(a4, 0.2, 0.7)) * (j === 1 ? 1 : 0.8);
        if (j === 1) { mbRect = r; }
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        if (!fd.outer.op(o)) return;
        fd.outer.set('transform', `rotate(${f(rot)} ${f(cx)} ${f(cy)})`);
        const d = rrd(r, 10);
        fd.clipR.set('d', d);
        fd.fill.set('d', d);
        fd.border.d(d); fd.border.op(1);
        fd.fill.op(1);
        // drawn motion: light streak, rising bokeh, push-in, progress
        const live = L3 >= 0 ? (still ? 3.1 : L3) : 0;
        const tm = live + j * 1.3;
        const bb = fit(r);
        bb.h *= 1 + 0.035 * (0.5 - 0.5 * Math.cos(tm * 0.7));
        if (fd.light.op(0.9)) fd.light.set('cx', f(cx + Math.sin(tm * 0.5) * r.w * 0.15)).set('cy', f(r.y + r.h * 0.42)).set('r', f(r.w * 0.6));
        const sp = ((tm * 0.24) % 1.4) - 0.2;
        if (fd.streak.op(L3 >= 0 || still ? 1 : 0)) {
          const sx = r.x - r.w * 0.6 + sp * r.w * 2.2;
          fd.streak.set('d', `M${f(sx)} ${f(r.y)}h${f(r.w * 0.35)}l${f(-r.w * 0.5)} ${f(r.h)}h${f(-r.w * 0.35)}Z`);
        }
        fd.bokeh.forEach((n, i) => {
          const ph = (tm * 0.06 + i * 0.23) % 1;
          if (n.op(Math.sin(ph * Math.PI) * 0.8)) n.set('cx', f(r.x + r.w * (0.14 + 0.18 * i))).set('cy', f(r.y + r.h * (0.95 - 0.8 * ph))).set('r', f(2.5 + (i % 3) * 1.6));
        });
        if (fd.mb) { fd.mb.d(miniBottle(bottle(bb.cx, bb.by, bb.h))); fd.mb.op(1); }
        fd.mbb = bb;
        const ty = r.y + r.h - 18;
        fd.track.d(hl(r.x + 16, ty, r.x + r.w - 16)); fd.track.op(1);
        const pr = still ? 0.42 : ((tm * 0.11) % 1);
        fd.prog.d(hl(r.x + 16, ty, r.x + 16 + (r.w - 32) * Math.max(0.01, pr))); fd.prog.op(1);
        if (fd.cap.op(1 - fold)) fd.cap.set('x', f(cx)).set('y', f(r.y + r.h + fs.cap * 1.6));
        if (j === 1) mbRot = bb;
      });

      /* ── main bottle ── */
      {
        let bb = B0;
        const e2 = es(T1, 0.3, 0.62);
        bb = lb(bb, fit(pfr(page0)), e2);
        if (T1 >= 1) bb = fit(pfr(page0));
        if (b2 > 0 || c2 > 0) bb = fit(frames[0]);
        if (c3 > 0 && mbRot) bb = mbRot;
        const o = 1 - seg(a4, 0.15, 0.6);
        const g = bottle(bb.cx, bb.by, bb.h);
        const big = 1 - seg(e2, 0, 0.6);
        const dBody = es(E0, 0, 0.3), dCol = es(E0, 0.08, 0.32), dCap = es(E0, 0.12, 0.38), dDet = es(E0, 0.3, 0.46), dLab = es(E0, 0.26, 0.48), dLn = es(E0, 0.36, 0.52);
        mb.body.d(g.body); mb.body.op(o, 0, dBody);
        mb.collar.d(g.collar); mb.collar.op(o, 0, dCol);
        mb.cap.d(g.cap); mb.cap.op(o, 0, dCap);
        mb.label.d(g.labelD); mb.label.op(o * (0.5 + 0.5 * big), 0, dLab);
        mb.shine.d(g.shine); mb.shine.op(o, 0, dDet);
        mb.grain.d(g.grain); mb.grain.op(o * big, 0, dDet);
        mb.mark.d(leaf(g.mark.cx, g.mark.cy, g.mark.r * 1.6) + circ(g.mark.cx, g.mark.cy, g.mark.r * 1.6)); mb.mark.op(o * big, 0, dLn);
        mb.l1.d(g.l1); mb.l1.op(o * big, 0, dLn);
        mb.l2.d(g.l2); mb.l2.op(o * big, 0, dLn);
        if (mbGlass.op(o * es(E0, 0.2, 0.5))) mbGlass.set('d', g.body);
        if (mbCapFill.op(o * es(E0, 0.3, 0.6) * 0.22)) mbCapFill.set('d', g.cap);
      }

      /* ── rank monitor ── */
      {
        const pillR = lr(PILL, R(110, 170, 780, boxH), es(a5, 0.1, 0.8));
        const pO = seg(b4, 0, 0.3);
        rkPill.d(rrd(pillR, lerp(36, 26, es(a5, 0.1, 0.8))));
        rkPill.op(pO, 0, es(b4, 0, 0.7));
        if (rkFill.op(pO)) rkFill.set('d', rrd(pillR, lerp(36, 26, es(a5, 0.1, 0.8))));
        if (rkQ.op(es(b4, 0.45, 1) * (1 - seg(a5, 0, 0.25)))) rkQ.set('x', 520).set('y', f(176 + fs.q * 0.36));
        rkWho.d(circ(196, 168, 7) + `M183 194Q183 180 196 180Q209 180 209 194`);
        rkWho.op((1 - seg(a5, 0, 0.25)) * seg(b4, 0.3, 0.6), 0, es(b4, 0.3, 0.8));
        const rowsOut = 1 - seg(a5, 0, 0.3);
        const trunkD = `M190 212V${f(ROW(4).y + 46)}`;
        rkTrunk.d(trunkD); rkTrunk.op(rowsOut, es(a5, 0, 0.3), es(b4, 0.3, 1));
        // question goes out, answers come back: a glint down the trunk
        const L4 = local(4);
        if (L4 >= 0 && !still) {
          const tau = L4 % 4.6;
          const ph = es(tau, 0.2, 1.8);
          rkGlint.d(trunkD); rkGlint.op(rowsOut * (ph > 0 && ph < 1 ? 1 : 0), Math.max(0, ph - 0.12), ph);
        } else rkGlint.op(0);
        rows.forEach((rw, j) => {
          const R0 = ROW(j);
          const st = es(c4, j * 0.08, 0.45 + j * 0.08);
          const y = R0.y;
          rw.br.d(hl(190, y + 46, 230)); rw.br.op(rowsOut, 0, es(b4, 0.5 + j * 0.08, 0.8 + j * 0.04));
          rw.sym.d(symbol(j, 270, y + 46, 17)); rw.sym.op(rowsOut * seg(b4, 0.5, 0.8), 0, es(b4, 0.5 + j * 0.06, 0.9 + j * 0.02));
          if (rw.name.op(rowsOut * seg(st, 0, 0.5))) rw.name.set('x', 308).set('y', f(y + 36));
          const [L1, L2] = LINES[j];
          rw.l1.d(hl(308, y + 60, 308 + L1 - 78)); rw.l1.op(rowsOut, 0, es(st, 0.1, 0.8));
          rw.l2.d(hl(308, y + 80, 308 + L2 - 78)); rw.l2.op(rowsOut, 0, es(st, 0.3, 1));
          const ho = es(d4, 0.05 + j * 0.06, 0.5 + j * 0.06) * rowsOut;
          if (rw.res.op(ho)) rw.res.set('x', 850).set('y', f(y + 36));
          if (rw.pill) {
            const h = HIT[j];
            const pw = narrow ? 104 : pillW[h.k], ph = narrow ? 14 : Math.max(24, fs.capS * 1.45);
            const pr = R(308 + h.a, y + 60 - ph / 2, pw, ph);
            if (rw.pill.op(ho)) rw.pill.set('d', rrd(pr, ph / 2));
            if (rw.pillG) { rw.pillG.d(rrd(pr, ph / 2)); rw.pillG.op(ho); }
            if (rw.ptxt.op(ho)) rw.ptxt.set('x', f(pr.x + pw / 2)).set('y', f(pr.y + ph / 2 + fs.capS * 0.36));
          }
        });
        const mo = es(d4, 0.2, 0.7) * rowsOut;
        mCap.op(mo);
        mTrack.d(hl(230, 832, 870)); mTrack.op(mo);
        mTicks.d([0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => `M${f(230 + 640 * v)} 826V838`).join('')); mTicks.op(mo);
        const fill = es(d4, 0.3, 1) * 0.6;
        mFill.d(hl(230, 832, 230 + 640 * Math.max(0.001, fill))); mFill.op(mo);
        const tagR = R(870 - tagW, 852, tagW, fs.capS * 1.7);
        mTag.d(rrd(tagR, 4)); mTag.op(mo);
        if (mTagT.op(mo)) mTagT.set('x', f(870 - fs.capS * 0.55)).set('y', f(tagR.y + tagR.h / 2 + fs.capS * 0.36));
      }

      /* ── agent ── */
      {
        const box = R(110, 170, 780, boxH);
        const on = es(b5, 0, 0.6);
        if (agCapL.op(on)) agCapL.set('x', 150).set('y', f(box.y + 50));
        if (agCapR.op(on * 0.9)) agCapR.set('x', 850).set('y', f(box.y + 50));
        const typed = Math.round(es(c5, 0, 1) * REQ.length);
        let left = typed, lastLine = 0, lastW = 0;
        const shown = typed > 0 && agReq.op(1);
        if (!shown) agReq.op(0);
        reqWrap.forEach((ln, i) => {
          const sp = agLines[i];
          const n = Math.max(0, Math.min(ln.length, left));
          const txt = ln.slice(0, n);
          if (sp.textContent !== txt) sp.textContent = txt;
          sp.setAttribute('x', 150); sp.setAttribute('y', f(box.y + 100 + i * reqLH));
          if (n > 0) { lastLine = i; lastW = n === ln.length ? reqW[i] : tw(txt, fs.req, FONT.jost); }
          left -= ln.length + 1;
        });
        for (let i = reqWrap.length; i < 3; i++) if (agLines[i].textContent) agLines[i].textContent = '';
        const blink = still ? 0 : 0.5 + 0.5 * Math.cos(t * 5.5);
        const caretO = seg(c5, 0, 0.05) * (c5 < 1 ? 1 : blink);
        if (agCaret.op(caretO)) agCaret.set('x', f(150 + lastW + 4)).set('y', f(box.y + 100 + lastLine * reqLH - fs.req * 0.78)).set('width', f(Math.max(2.2, 1.6 * u))).set('height', f(fs.req * 0.95));
        // send button
        const sc = { x: 846, y: box.y + box.h - 44 };
        agSend.d(circ(sc.x, sc.y, 22)); agSend.op(on, 0, on);
        agArrow.d(`M${sc.x - 8} ${f(sc.y)}H${sc.x + 8}M${sc.x + 2} ${f(sc.y - 6)}L${sc.x + 8} ${f(sc.y)}L${sc.x + 2} ${f(sc.y + 6)}`);
        agArrow.op(on);
        let sendLit = 0;
        if (agTau >= 0) sendLit = still ? 0 : seg(agTau, 0, 0.3) * (1 - seg(agTau, 0.9, 1.4));
        if (agSendFill.op(sendLit * on * 0.9)) agSendFill.set('cx', sc.x).set('cy', f(sc.y)).set('r', 21);
        // bus from the prompt to each tool
        const bb = box.y + box.h;
        const busD = `M500 ${f(bb)}V485M180 485H820` + [0, 1, 2, 3, 4].map((j) => `M${180 + j * 160} 485V530`).join('');
        agBus.d(busD); agBus.op(on, 0, es(b5, 0, 0.7));
        // loop: finished work comes back round to the team
        const my = box.y + box.h * 0.5;
        const loopD = `M890 600H928Q950 600 950 622V758Q950 780 928 780H72Q50 780 50 758V${f(my + 22)}Q50 ${f(my)} 72 ${f(my)}H110`;
        agLoop.d(loopD); agLoop.op(on, 0, es(b5, 0.3, 1));
        agLoopCap.op(es(b5, 0.6, 1));
        // glints
        if (agTau >= 0 && !still) {
          let busG = 0, gj = -1, gph = 0;
          for (let j = 0; j < 5; j++) { const st = 0.8 + j * 0.7; const ph = seg(agTau, st, st + 0.5); if (ph > 0 && ph < 1) { gj = j; gph = ph; } }
          if (gj >= 0) {
            agBusG.d(`M500 ${f(bb)}V485H${180 + gj * 160}V530`);
            busG = 1;
            agBusG.op(busG, Math.max(0, gph - 0.18), gph);
          } else agBusG.op(0);
          const lp = seg(agTau, 4.4, 6.0);
          agLoopG.d(loopD); agLoopG.op(lp > 0 && lp < 1 ? 1 : 0, Math.max(0, lp - 0.1), lp);
        } else { agBusG.op(0); agLoopG.op(0); }
        // tool icons
        [1, 2, 3, 4].forEach((j, n) => {
          const tl = TILE(j);
          const x = tl.x, y = tl.y;
          let d = '';
          if (j === 1) d = rrd(R(x + 40, y + 28, 60, 84), 4) + rrd(R(x + 48, y + 38, 20, 25), 2) + hl(x + 74, y + 44, x + 92) + hl(x + 74, y + 54, x + 88) + hl(x + 48, y + 78, x + 92) + hl(x + 48, y + 88, x + 88) + hl(x + 48, y + 98, x + 80);
          if (j === 2) d = rrd(R(x + 28, y + 34, 38, 68), 3) + rrd(R(x + 74, y + 34, 40, 40), 3) + rrd(R(x + 74, y + 82, 40, 22), 3);
          if (j === 3) { d = hl(x + 22, y + 46, x + 118) + hl(x + 22, y + 96, x + 118) + rrd(R(x + 36, y + 56, 30, 30), 2) + rrd(R(x + 74, y + 56, 30, 30), 2) + `M${x + 64} ${y + 120}l14 -8 -14 -8Z`; for (let i = 0; i < 6; i++) d += hl(x + 28 + i * 16, y + 39, x + 34 + i * 16) + hl(x + 28 + i * 16, y + 103, x + 34 + i * 16); }
          if (j === 4) d = rrd(R(x + 26, y + 30, 72, 32), 12) + `M${x + 40} ${y + 62}l-6 10 14 -10` + rrd(R(x + 42, y + 78, 72, 32), 12) + hl(x + 54, y + 94, x + 70);
          icons[n].d(d);
          icons[n].op(1, 0, es(b5, 0.05 + n * 0.08, 0.6 + n * 0.08));
          icons[n].m.set('opacity', icons[n].m.v ? (0.75 + 0.25 * lit[j]).toFixed(3) : 0);
        });
        iconHi.d(hl(TILE(4).x + 74, TILE(4).y + 94, TILE(4).x + 102)); iconHi.op(1, 0, es(b5, 0.4, 0.9));
        tcap.forEach((n, j) => {
          const tl = TILE(j);
          if (n.op(es(b5, 0.3 + j * 0.05, 0.7 + j * 0.05) * (0.7 + 0.3 * lit[j]))) n.set('x', tl.x + 70).set('y', f(tl.y + tl.h + fs.cap * 1.6));
          n.e.classList.toggle('sa-cap-g', lit[j] > 0.5);
        });
      }
    }

    // playhead x position (loops while step 4 is held)
    function phX(t, L, still) {
      if (still) return CELL(2).x + 81;
      const x0 = 63, x1 = 937;
      if (L < 0) return x0;
      return x0 + ((L * 0.2) % 1) * (x1 - x0);
    }

    return { render, setScale };
  }

  /* ───────────────────────── controller ───────────────────────── */
  function init(sec) {
    const rmQ = matchMedia('(prefers-reduced-motion: reduce)');
    const deskQ = matchMedia('(min-width: 900px)');
    const steps = [...sec.querySelectorAll('.sa-step')];
    const copies = steps.map((s) => s.querySelector('.sa-copy'));
    const stops = [...sec.querySelectorAll('.sa-stop')];
    const stage = sec.querySelector('.sa-stage');
    const svg = sec.querySelector('.sa-svg');
    const fillEl = sec.querySelector('.sa-rail-fill');
    const glintEl = sec.querySelector('.sa-rail-glint');
    let scene = null, stills = [];
    let centers = [], focus = 0, pT = -1, pS = -1, active = -1, raf = 0, last = 0, visible = false, mode = '';
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / 1000;

    function navH() { return parseFloat(getComputedStyle(sec).getPropertyValue('--nav-h')) || 56; }
    function measure() {
      if (sec.hidden || !sec.offsetParent) return;
      if (mode === 'still') {
        stills.forEach(({ sc, el, k }) => { const r = el.getBoundingClientRect(); if (r.width) { sc.setScale(Math.min(r.width, r.height) / 1000); sc.render(k, 0, { still: true }); } });
        return;
      }
      const vh = window.innerHeight, nh = navH();
      if (deskQ.matches) focus = nh + (vh - nh) / 2;
      else { const sb = nh + stage.getBoundingClientRect().height; focus = sb + (vh - sb) / 2; }
      const sy = window.scrollY;
      centers = copies.map((c) => { const r = c.getBoundingClientRect(); return r.top + sy + r.height / 2; });
      const r = svg.getBoundingClientRect();
      if (r.width && scene) scene.setScale(Math.min(r.width, r.height) / 1000);
      target();
      kick();
    }
    function target() {
      if (!centers.length) return;
      const y = window.scrollY + focus, c = centers, n = c.length;
      let p;
      if (y <= c[0]) p = Math.max(-1, (y - c[0]) / (c[1] - c[0]));
      else if (y >= c[n - 1]) p = n - 1;
      else { let k = 0; while (k < n - 2 && y >= c[k + 1]) k++; p = k + (y - c[k]) / (c[k + 1] - c[k]); }
      pT = p;
    }
    function setActive(k) {
      if (k === active) return;
      const prev = active;
      active = k;
      steps.forEach((s, i) => s.classList.toggle('is-active', i === k));
      stops.forEach((b, i) => { if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('is-active', i === k); });
      if (prev >= 0 && glintEl && glintEl.animate) {
        const a = stops[prev], b = stops[k];
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), rp = glintEl.parentElement.getBoundingClientRect();
        const vert = deskQ.matches;
        const from = vert ? ra.top + ra.height / 2 - rp.top : ra.left + ra.width / 2 - rp.left;
        const to = vert ? rb.top + rb.height / 2 - rp.top : rb.left + rb.width / 2 - rp.left;
        const tf = (v) => (vert ? `translate(-50%, ${v}px) translateY(-50%)` : `translate(${v}px, -50%) translateX(-50%)`);
        glintEl.animate([{ transform: tf(from), opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { transform: tf(to), opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.22,.61,.36,1)' });
      }
    }
    function frame(ts) {
      raf = 0;
      const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016);
      last = ts;
      const k = 1 - Math.exp(-dt * 7.5);
      pS += (pT - pS) * k;
      if (Math.abs(pT - pS) < 0.0004) pS = pT;
      const near = Math.round(pS);
      const settled = Math.abs(pS - near) < 0.02 && Math.abs(pT - pS) < 0.01 && near >= 0 ? near : null;
      scene.render(pS, now(), { settled });
      setActive(clamp(Math.round(pS), 0, 5));
      if (fillEl) fillEl.style.setProperty('--sa-fill', clamp(pS / 5).toFixed(4));
      if (visible) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && visible && mode === 'live') { last = 0; raf = requestAnimationFrame(frame); } }

    function build() {
      cancelAnimationFrame(raf); raf = 0;
      stills.forEach(({ el }) => (el.textContent = ''));
      stills = [];
      if (rmQ.matches) {
        mode = 'still';
        steps.forEach((s, k) => {
          const host = s.querySelector('.sa-still');
          const el = document.createElementNS(NS, 'svg');
          el.setAttribute('viewBox', '0 0 1000 1000');
          el.setAttribute('class', 'sa-svg-still');
          el.setAttribute('aria-hidden', 'true');
          host.appendChild(el);
          stills.push({ sc: Scene(el), el, k });
        });
        steps.forEach((s) => s.classList.add('is-active'));
      } else {
        mode = 'live';
        scene = Scene(svg);
        steps.forEach((s) => s.classList.remove('is-active'));
        active = -1;
      }
      measure();
    }

    stops.forEach((b, i) => b.addEventListener('click', () => {
      if (!centers.length) measure();
      const top = centers[i] - focus;
      window.scrollTo({ top, behavior: rmQ.matches ? 'auto' : 'smooth' });
    }));
    const io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (visible) { measure(); kick(); }
    }, { rootMargin: '200px 0px' });
    io.observe(sec);
    window.addEventListener('scroll', () => { if (mode === 'live') { target(); kick(); } }, { passive: true });
    let rt = 0;
    const onResize = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(measure); };
    window.addEventListener('resize', onResize);
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(sec);
    sec.addEventListener('sc:show', () => { measure(); kick(); });
    (rmQ.addEventListener ? rmQ.addEventListener('change', build) : rmQ.addListener(build));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener('load', measure);
    sec.classList.add('sa-js');
    build();
    pS = pT;

    window.SC_A = {
      get progress() { return pS; },
      measure,
      // scroll position at which step k is centred (k may be fractional)
      top(k) { if (!centers.length) measure(); const i = Math.floor(clamp(k, 0, 4.999)), fr = k - i; return lerp(centers[i], centers[Math.min(5, i + 1)], fr) - focus; },
    };
  }

  const sec = document.getElementById('slow-motion');
  if (sec) init(sec);
}
