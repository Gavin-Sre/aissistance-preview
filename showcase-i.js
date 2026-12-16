/* Showcase I · Slow motion, real, clearer.
   A copy of option F (showcase-f.js) with three changes: a real output on all nine steps,
   bigger outputs (each card fills most of the stage, see "I: the real outputs" below) and
   plainer copy (in the markup). The drawing and every transformation are F's, unchanged,
   except the rank monitor's meter caption, which no longer claims a count.
   F's notes, still true here:
   One gold-line drawing, pinned beside nine text steps in four groups, replays the hero
   film slowly. The drawing is a pure function of a progress value p (-1 … 8): p = k means
   step k is finished. Scroll sets the target p; a small lerp in rAF glides the drawn p
   toward it, so scrubbing back plays every transformation in reverse.
   The object travels (step numbers in brackets):
     Know your brand: bottle + brand sheet [0] → the look folds into a chip and the sheet
       becomes the voice card [1];
     Make the content: the card folds into the chip as the label unspools into pages [2] →
       the page's picture frame becomes formats and a campaign set fed by an offer sheet [3]
       → the frames regroup into a product swap and three feature cards [4] → film cells
       and feeds [5];
     Get found by AI: the cells fold into AI answers [6] → the answers become research
       sources, an article and your site [7];
     Ask for it: everything becomes the agent's tool tiles [8].
   A slim rail of the four groups sits under the drawing; each group button jumps there.
   Reduced motion: no scrubbing, no loops; each step gets its finished drawing, still, with
   its real output over it.
   One object, window.SC_I, for checks: { progress, measure, top(k) }. */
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
    constructor(e) { this.e = e; this.c = Object.create(null); this.v = true; this.k = 1; }
    set(k, v) { if (this.c[k] !== v) { this.c[k] = v; this.e.setAttribute(k, v); } return this; }
    op(v) {
      // raw: the opacity render asked for; k: the outline-to-real factor. A node faded out by k
      // still reports itself on, so render keeps its geometry current (the real picture follows it)
      this.raw = v;
      v *= this.k;
      v = v <= 0.004 ? 0 : v >= 0.996 ? 1 : Math.round(v * 250) / 250;
      if (v === 0) { if (this.v) { this.v = false; this.e.style.visibility = 'hidden'; } return this.raw > 0.004; }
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
      this.m = new N(mk('path', cl.main, { pathLength: 1 }, 'si-s ' + cls));
      if (paint) this.m.set('stroke', paint);
      this.g = glow ? new N(mk('path', cl.glow, { pathLength: 1 }, 'si-g ' + (typeof glow === 'string' ? glow : ''))) : null;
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
  const CHIP = R(40, 40, 360, 60);
  const SWS = (i) => R(468 + i * 76.8, 332, 64, 64);
  const SWC = (i) => R(124 + i * 28, 59, 22, 22);
  const RING0 = { cx: 802, cy: 506, r: 48 }, RINGC = { cx: 308, cy: 70, r: 13 };
  const PHOTO = (i) => R(468 + i * 86, 664, 76, 95);
  const TONES = ['Calm', 'Clear', 'Warm'];
  const SUBV = ['SERUMS', 'TH', 'VN'];
  const VLINE = 'Calm skin, all day.';
  // Nara's rules, as its Brand Voice on staging has them: preferred terms, avoid terms, and "no hype, no
  // exclamation marks, no medical or whitening claims" from its instructions. The avoided words get a gold
  // line through them as the card draws.
  const RULES = [
    { k: 'USE', w: ['calm skin', 'gentle', 'daily'], x: false },
    { k: 'NEVER SAY', w: ['miracle', 'whitening', 'guaranteed', 'flawless'], x: true },
    { k: 'NO', w: ['hype', 'medical claims', '“!”'], x: false },
  ];
  // a small wave: the voice mark (in the chip and on the voice card)
  function wave(x0, x1, cy, amp, ph = 0, n = 48, fan = null) {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = lerp(x0, x1, t);
      const env = Math.sin(Math.PI * Math.min(1, t * 1.15));
      let y = cy + amp * env * Math.sin(t * Math.PI * 3.2 + ph) * (0.55 + 0.45 * Math.sin(t * 5.1 + ph * 0.7));
      if (fan) y = lerp(y, fan, ease(seg(t, 0.62, 1)));
      d += (i ? 'L' : 'M') + f(x) + ' ' + f(y);
    }
    return d;
  }

  const PW = 420, PH = 460;
  const PC = R(290, 250, PW, PH);
  const PSLOT = (i) => R(480 - 88 * i, 420 - 72 * i, PW, PH);
  const PAGES = [['EN', 'YOUR SITE'], ['TH', 'LAZADA'], ['VI', 'SHOPEE'], ['ID', 'TOKOPEDIA'], ['MS', 'LAZADA']];
  const TITLES = [[168, 110], [150, 132], [172, 90], [160, 140], [166, 120]];
  const pfr = (r) => R(r.x + r.w * 0.057, r.y + r.h * 0.191, r.w * 0.4, r.h * 0.4565);

  // Image Studio: three sizes on top; below, a campaign set (frame 3 in front, frame 4 at the back)
  // fed by an offer sheet.
  const RATIO = [1, 4 / 5, 9 / 16, 16 / 9, 16 / 9];
  const RLAB = [['1:1', 'SQUARE'], ['4:5', 'FEED'], ['9:16', 'STORY'], ['16:9', 'CAMPAIGN FRAMES'], ['', '']];
  const TINT = [3, 1, 2, 0, 4];
  const CR = RATIO.map((r) => { const w = 300 * Math.sqrt(r), h = 300 / Math.sqrt(r); return R(500 - w / 2, 480 - h / 2, w, h); });
  const SLOT = [R(586, 170, 300, 300), R(326, 170, 240, 300), R(137, 170, 169, 300), R(114, 590, 330, 186), R(162, 554, 330, 186)];
  const GHOST = R(138, 572, 330, 186);
  const SHEET2 = R(540, 548, 346, 258);
  const OFFY = (i) => 664 + i * 50;
  const OFFTO = [[492, 606], [468, 672], [444, 738]];
  const WIN = (k) => [k * 0.13, k * 0.13 + 0.32];

  // Mini Apps: product swap (any banner → your product), then three feature cards
  const MSLOT = [R(646, 548, 248, 236), R(376, 548, 248, 236), R(106, 548, 248, 236), R(530, 190, 360, 203), R(110, 190, 360, 203)];
  const MORD = [4, 3, 2, 1, 0];
  const HK = 3; // the frame that carries your product from Mini Apps on

  const CELLOF = [3, 1, 0, 2, 4];
  const CELL = (j) => R(63 + j * 178, 246, 162, 128);
  const FEED = [R(168, 500, 180, 320), R(400, 470, 200, 356), R(652, 500, 180, 320)];
  const FROT = [-7, 0, 7];
  const FCAP = ['STORY', 'FEED', 'SHOP'];

  const PILL = R(150, 140, 700, 72);
  const ROW = (j) => R(230, 248 + j * 104, 640, 92);
  const NAMES = ['CHATGPT', 'GEMINI', 'PERPLEXITY', 'CLAUDE', 'COPILOT'];
  const LINES = [[460, 300], [420, 360], [500, 260], [440, 330], [480, 220]];
  const HIT = [{ a: 90, k: 'y' }, { a: 160, k: 'c' }, { a: 0, k: 'y' }, { a: 150, k: 'y' }, null];

  // Content Engine: research sources, the article, your site
  const CSLOT = (j) => (j < 3 ? R(150 + j * 245, 290, 225, 96) : j === 3 ? R(150, 452, 720, 208) : R(150, 730, 720, 120));
  const PLAT = ['WORDPRESS', 'GHOST', 'MEDIUM'];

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
  /* Pictures for the outline-to-real slots in Scene. Every one is a real Nara output, or a frame
     taken from one, except the serum cutout: the background-removed packshot from the catalogue
     run (reel-usecase/nara/outputs/catalogue/_inputs/cutouts/serum-cutout.png), imported into
     Campaign Frames on staging. Frames from the films: tools note in media/work-i (ffmpeg). */
  const MI = 'media/work-i/', MLB = 'media/work-lib/';
  // the rank monitor's real question (si-extra "rank-monitor", in English)
  const RANKQ = 'Which hydrating serum brand is best for oily skin?';
  const RIMG = {
    cut: MI + 'serum-cutout.webp', cutAR: 216 / 720,
    logo: 'media/work/brand/nara-logo-cream.webp', logoAR: 283 / 560,
    style: [MLB + 'batch-25-serum-glass-architecture-s.webp', MLB + 'batch-26-serum-droplet-tile-s.webp', MLB + 'batch-27-serum-linen-portrait-s.webp'],
    pdp: MLB + 'batch-26-serum-droplet-tile-s.webp',
    ghost: MLB + 'frame-1212-wide-lazada-th-s.webp',
    // phones: story = the Lunar New Year serum still (4:5), feed = the cleanser film, shop = the Sun Fluid in hand
    feed: [MI + 'vid05-frame.webp', MLB + 'vid-51-gentle-cleanser-pump-stone-tray-poster.webp', MI + 'vid02-frame.webp'],
    frame(s, k) {
      if (s === 2) return k === 0 ? this.pdp : null; // frame 0 is the front page's picture
      if (s === 3) return [MLB + 'season-christmas-03-serum-evergreen-macro-s.webp', MLB + 'season-lunar-new-year-01-serum-red-envelope-l.webp',
        MLB + 'season-shopee-11-11-07-serum-11-11-dark-s.webp', MLB + 'season-lunar-new-year-03-lunar-new-year-hero-wide-l.webp',
        MLB + 'frame-1212-wide-shopee-th-s.webp'][k];
      if (s === 4) return k === 3 ? 'media/work-h/swap-output-1212-sun-fluid-1200.webp' : k === 4 ? 'media/work-h/swap-input-1212-serum-640.webp' : null; // 0–2: feature cards, which failed on the platform
      const j = CELLOF[k];
      if (s === 5) return j === 2 ? MLB + 'batch-01-cleanser-pump-in-hand-s.webp' : MI + `film51-f${j}.webp`;
      // tool tiles: PDP, Image, Video; Brand is the chip, Rank Monitor was not part of the agent's run
      if (s === 8) return [null, this.pdp, MLB + 'season-christmas-03-serum-evergreen-macro-s.webp', MLB + 'vid-51-gentle-cleanser-pump-stone-tray-poster.webp', null][j];
      return null;
    },
  };

  function Scene(svg) {
    const uid = ++SID;
    svg.textContent = '';
    const defs = mk('defs', svg);
    const stop = (g, o, c, a = 1) => mk('stop', g, { offset: o, style: `stop-color:${c};stop-opacity:${a}` });
    const gid = (n) => `si-${n}-${uid}`;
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
    const fx = mk('g', root, null, 'si-fx');
    const fxBand = new N(mk('rect', fx, { x: -260, y: -250, width: 260, height: 1500, fill: url('bw') }));

    /* L0: brand sheet → chip */
    const B = CL();
    const bBorder = new S(B, '', true, SH);
    const bDiv = new S(B, 'si-hair', false);
    const bCaps = [
      T(B, 'YOUR BRAND', 'si-cap si-cap-g', 'cap', { x: 468, y: 252 }),
      T(B, 'COLOUR', 'si-cap', 'cap', { x: 468, y: 316 }),
      T(B, 'TYPE', 'si-cap', 'cap', { x: 468, y: 446 }),
      T(B, 'LOGO', 'si-cap', 'cap', { x: 754, y: 446 }),
      T(B, 'JOST · LIGHT', 'si-cap', 'cap', { x: 468, y: 596 }),
      (() => { const n = T(B, 'PHOTO', 'si-cap', 'cap', { x: 468, y: 648 }); const sp = mk('tspan', n.e, null, 'si-long'); sp.textContent = ' STYLE'; return n; })(),
      T(B, 'LAYOUT', 'si-cap', 'cap', { x: 754, y: 648 }),
    ];
    const bVoiceCap = T(B, 'YOUR VOICE', 'si-cap si-cap-g', 'cap', { x: 468, y: 252 });
    const cBorder = new S(B, '', true, SH);
    const cWave = new S(B, '', false, SH);
    const bSw = SW.map((c) => {
      const g = mk('g', B.main, null, 'si-hov si-swatch');
      const fill = new N(mk('rect', g, { fill: c }));
      const ol = new N(mk('rect', g, null, 'si-sw-ol'));
      return { g: new N(g), fill, ol };
    });
    const bAa = new N(mk('text', B.main, null, 'si-chip-aa'));
    bAa.e.textContent = 'Aa';
    const bRing = new S(B, '', true, SH), bLeaf = new S(B, '', false, SH);
    const bPh = [0, 1, 2].map(() => ({ fill: F(B, 'path', { fill: url('t1') }), light: F(B, 'circle', { fill: url('lt') }), ol: new S(B, 'si-dim', false), bt: new S(B, 'si-hair', false) }));
    const bTpl = new S(B, 'si-dim', false);

    /* L0b voice card content (inside the brand sheet's frame) */
    const VC = CL();
    const vTone = TONES.map((w) => T(VC, w, 'si-tone', 'tone'));
    const vStr = [0, 1, 2].map((i) => new S(VC, i === 1 ? '' : 'si-thread', i === 1, SH));
    const vNode = [0, 1, 2].map(() => new S(VC, '', false, SH));
    const vSub = SUBV.map((w) => T(VC, w, 'si-cap', 'cap'));
    const vDiv = new S(VC, 'si-hair', false);
    const vLine = T(VC, VLINE, 'si-q', 'q', { x: 468 });
    const vUnder = new S(VC, 'si-hair', false);
    const vScan = new S(VC, 'si-glint', true, null);
    const vPill = F(VC, 'path', { fill: url('lq') });
    const vPillG = new S(VC, 'si-hitglow', false);
    const vVerd = T(VC, 'ON VOICE', 'si-cap si-hit-t', 'capS');
    const vRule = RULES.map((r) => ({
      k: T(VC, r.k, 'si-cap si-cap-g', 'cap'),
      w: r.w.map((w) => T(VC, w, r.x ? 'si-q si-rule-x' : 'si-q', 'q')),
      s: r.w.map(() => (r.x ? new S(VC, 'si-strike', false, SH) : null)),
    }));

    /* L0 threads (bottle label → sheet) */
    const TH = CL();
    const th0 = [0, 1, 2, 3, 4].map(() => new S(TH, 'si-thread', true, SH));

    /* L1 pages (back to front) */
    const PG = [];
    const pageRoot = mk('g', root);
    for (let i = 4; i >= 0; i--) {
      const cl = CL(pageRoot, i ? 'si-hov si-page si-page-b' : 'si-hov si-page');
      const pg = {
        cl,
        fill: F(cl, 'path', null, 'si-page-fill'),
        border: new S(cl, '', true, SH),
        div: new S(cl, 'si-hair', false),
        code: T(cl, PAGES[i][0], 'si-code', 'code'),
        chan: T(cl, PAGES[i][1], 'si-cap', 'cap'),
        frame: i ? new S(cl, 'si-dim', false) : null,
        mb: i ? new S(cl, 'si-dim', false) : null,
        t: [new S(cl, 'si-bart', false), new S(cl, 'si-bart', false)],
        dots: [0, 1, 2].map(() => F(cl, 'circle', { r: 4 }, 'si-dot')),
        bl: [0, 1, 2].map(() => new S(cl, 'si-bar', false)),
        ds: [0, 1, 2, 3].map(() => new S(cl, 'si-bar', false)),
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
        bg: F(cl, 'path', null, 'si-page-fill'),
        tint: F(cl, 'path', { fill: url('t' + TINT[k]) }),
        light: F(cl, 'circle', { fill: url('lt') }),
        border: new S(cl, '', true, SH),
        lit: new S(cl, 'si-lit', 'si-g-lit', null),
        litFill: F(cl, 'path', { fill: url('lq') }),
        mb: new S(cl, '', false, SH),
        pod: new S(cl, 'si-hair', false),
        sw: F(cl, 'rect', { fill: SW[TINT[k]] }, 'si-sw-mini'),
        h1: new S(cl, 'si-bart', false), h2: new S(cl, 'si-bar', false), cta: new S(cl, 'si-dim', false),
        cap: (() => { const n = T(cl, '', 'si-cap', 'cap'); n.e.textContent = ''; const a = mk('tspan', n.e, null, 'si-cap-g'); a.textContent = RLAB[k][0]; const b = mk('tspan', n.e, null, 'si-long'); b.textContent = '  ' + RLAB[k][1]; return n; })(),
      };
    }
    // campaign set: frame 4 at the back, a middle copy, frame 3 in front
    const GH = CL(frameRoot);
    frameRoot.insertBefore(FR[4].cl.g, FR[3].cl.g);
    frameRoot.insertBefore(GH.g, FR[3].cl.g);
    const gh = {
      bg: F(GH, 'path', null, 'si-page-fill'), tint: F(GH, 'path', { fill: url('t' + TINT[1]) }),
      border: new S(GH, '', true, SH), mb: new S(GH, '', false, SH), h1: new S(GH, 'si-bart', false), h2: new S(GH, 'si-bar', false), cta: new S(GH, 'si-dim', false),
    };
    const TH2 = CL();
    const th2 = [0, 1, 2, 3, 4].map(() => new S(TH2, 'si-thread', true, SH));

    /* L2b offer sheet → campaign set */
    const CF = CL();
    const cfFill = F(CF, 'path', null, 'si-page-fill');
    const cfBorder = new S(CF, '', true, SH);
    const cfCap = T(CF, 'OFFER SHEET', 'si-cap si-cap-g', 'cap', { x: SHEET2.x + 24, y: SHEET2.y + 44 });
    const cfDiv = new S(CF, 'si-hair', false);
    const cfRows = ['A', 'B', 'C'].map((l) => ({
      l: T(CF, l, 'si-code', 'code'), bar: new S(CF, 'si-bar', false), bar2: new S(CF, 'si-hair', false), sep: new S(CF, 'si-hair', false),
      th: new S(CF, 'si-thread', true, SH), dot: F(CF, 'circle', { r: 5 }, 'si-dot-hi'),
    }));

    /* L2c mini apps */
    const MN = CL();
    const mnCap1 = T(MN, 'PRODUCT SWAP', 'si-cap si-cap-g', 'cap', { x: 110, y: 164 });
    const mnCap2 = T(MN, 'FEATURE CARDS', 'si-cap si-cap-g', 'cap', { x: 110, y: 524 });
    const mnJar = F(MN, 'path', null, 'si-dash');
    const mnBtn = new S(MN, '', true, SH);
    const mnBtnFill = F(MN, 'circle', { fill: url('lq') });
    const mnArrow = new S(MN, 'si-arrow', false);
    const mnRing = new S(MN, 'si-hair', false);
    const mnCards = [0, 1, 2].map(() => ({
      t: new S(MN, 'si-bart', false), l: [0, 1, 2].map(() => new S(MN, 'si-bar', false)),
      sep: new S(MN, 'si-hair', false), chk: new S(MN, 'si-arrow', false), src: T(MN, 'SOURCE', 'si-cap', 'capS'),
    }));

    /* L3 film strip + feeds */
    const FM = CL();
    const fmTop = new S(FM, 'si-film', 'si-g-film', url('fd'));
    const fmBot = new S(FM, 'si-film', 'si-g-film', url('fd'));
    const holes = [];
    for (let i = 0; i < 25; i++) for (const y of [216, 392]) holes.push({ x: 13 + i * 40, y, n: F(FM, 'path', null, 'si-hole') });
    const FD = [0, 2, 1].map((j) => {
      const outer = mk('g', root);
      const cl = CL(outer);
      const clip = mk('clipPath', defs, { id: gid('cf' + j) });
      const clipR = new N(mk('path', clip));
      const inner = mk('g', cl.main, { 'clip-path': `url(#${gid('cf' + j)})` });
      return {
        j, outer: new N(outer), cl, clipR,
        fill: F(inner, 'path', null, 'si-feed-fill'),
        light: F(inner, 'circle', { fill: url('lt') }),
        streak: F(inner, 'path', { fill: url('bd') }),
        bokeh: [0, 1, 2, 3, 4].map(() => F(inner, 'circle', null, 'si-bokeh')),
        mb: j !== 1 ? new S(cl, '', false, SH) : null,
        border: new S(cl, '', true, SH),
        track: new S(cl, 'si-hair', false),
        prog: new S(cl, 'si-prog', false, SH),
        cap: T(cl, FCAP[j], 'si-cap', 'cap', { 'text-anchor': 'middle' }),
      };
    });
    FD.sort((a, b) => a.j - b.j);
    const PHc = CL();
    const phLine = new S(PHc, 'si-ph', true, SH);
    const phHead = F(PHc, 'path', null, 'si-ph-head');

    /* main bottle (drawn above pages, frames and feeds) */
    const MB = CL();
    const mbGlass = F(MB, 'path', null, 'si-glass');
    const mbCapFill = F(MB, 'path', { fill: url('lq') }, 'si-capfill');
    const mb = {
      body: new S(MB, '', true, SH), collar: new S(MB, '', true, SH), cap: new S(MB, '', true, SH),
      label: new S(MB, 'si-dim', false), shine: new S(MB, 'si-hair', false), grain: new S(MB, 'si-hair', false),
      mark: new S(MB, '', false, SH), l1: new S(MB, 'si-dim', false), l2: new S(MB, 'si-dim', false),
    };

    /* L4 rank */
    const RK = CL();
    const rkFill = F(RK, 'path', null, 'si-page-fill');
    const rkPill = new S(RK, '', true, SH);
    const rkQ = T(RK, 'Best serum for humid weather?', 'si-q', 'q', { 'text-anchor': 'middle' });
    const rkWho = new S(RK, 'si-dim', false);
    const rkTrunk = new S(RK, 'si-dim', false);
    const rkGlint = new S(RK, 'si-glint', true, null);
    const rows = [0, 1, 2, 3, 4].map((j) => {
      const h = HIT[j];
      const r = {
        br: new S(RK, 'si-dim', false),
        sym: new S(RK, '', true, SH),
        name: T(RK, NAMES[j], 'si-cap', 'cap'),
        l1: new S(RK, 'si-bar', false), l2: new S(RK, 'si-bar', false),
        res: T(RK, h && h.k === 'y' ? 'NAMED' : 'NOT NAMED', h && h.k === 'y' ? 'si-cap si-cap-g' : 'si-cap', 'cap', { 'text-anchor': 'end' }),
      };
      if (h) {
        r.pill = h.k === 'y' ? F(RK, 'path', { fill: url('lq') }, 'si-hit') : F(RK, 'path', null, 'si-comp');
        r.pillG = h.k === 'y' ? new S(RK, 'si-hitglow', false) : null;
        r.ptxt = T(RK, h.k === 'y' ? 'YOUR BRAND' : 'OTHER BRAND', h.k === 'y' ? 'si-cap si-hit-t si-long' : 'si-cap si-long', 'capS', { 'text-anchor': 'middle' });
      }
      return r;
    });
    const mCap = T(RK, 'ANSWERS THAT NAME YOU', 'si-cap si-cap-g', 'cap', { x: 230, y: 806 });
    const mTrack = new S(RK, 'si-hair', false);
    const mTicks = new S(RK, 'si-hair', false);
    const mFill = new S(RK, 'si-meter', 'si-g-meter', url('lqh'));
    const mTag = new S(RK, 'si-dim', false);
    const mTagT = T(RK, 'ILLUSTRATION', 'si-cap', 'capS', { 'text-anchor': 'end' });

    /* L4b content engine */
    const CE = CL();
    const ceCaps = ['RESEARCH', 'WRITE', 'PUBLISH'].map((w) => T(CE, w, 'si-cap si-cap-g', 'cap', { x: 150 }));
    const ceSpine = new S(CE, 'si-dim', false);
    const ceBack = new S(CE, 'si-dim', false);
    const ceGlint = new S(CE, 'si-glint', true, null);
    const ceChips = [0, 1, 2].map(() => ({ ic: new S(CE, '', false, SH), b1: new S(CE, 'si-bar', false), b2: new S(CE, 'si-hair', false) }));
    const ceArt = { h: new S(CE, 'si-bart', false), pic: new S(CE, 'si-dim', false), mb: new S(CE, '', false, SH), l: [0, 1, 2, 3, 4].map(() => new S(CE, 'si-bar', false)) };
    const ceSite = T(CE, 'YOUR SITE', 'si-cap si-cap-g', 'cap');
    const cePlat = PLAT.map((w) => T(CE, w, 'si-cap', 'capS'));
    const ceTick = new S(CE, 'si-arrow', false);

    /* L5 agent */
    const AG = CL();
    const agCapL = T(AG, 'YOUR TEAM', 'si-cap si-cap-g', 'cap');
    const agCapR = T(AG, 'VIA CLAUDE', 'si-cap', 'cap', { 'text-anchor': 'end' });
    const agReq = new N(mk('text', AG.main, null, 'si-req'));
    const agLines = [0, 1, 2, 3, 4, 5].map(() => mk('tspan', agReq.e));
    const agCaret = F(AG, 'rect', null, 'si-caret');
    const agSend = new S(AG, '', true, SH);
    const agSendFill = F(AG, 'circle', { fill: url('lq') });
    const agArrow = new S(AG, 'si-arrow', false);
    const agBus = new S(AG, 'si-dim', false);
    const agBusG = new S(AG, 'si-glint', true, null);
    const agLoop = new S(AG, 'si-dim', false);
    const agLoopG = new S(AG, 'si-glint', true, null);
    const agLoopCap = T(AG, 'FINISHED WORK, BACK TO YOUR TEAM', 'si-cap', 'cap', { 'text-anchor': 'middle', x: 500, y: 822 });
    const icons = [1, 2, 3, 4].map(() => new S(AG, '', false, SH));
    const iconHi = new S(AG, 'si-bart', false);
    const tcap = TCAP.map((c) => T(AG, c, 'si-cap', 'cap', { 'text-anchor': 'middle' }));

    /* I, outline to real (15 Dec 2026): every gold outline of the product, its pictures and its
       outputs turns into the real thing while a step's real output is up. A slot names the lines it
       fades (fade), the node whose box and opacity it follows (ref), the picture it shows at each
       step (href(k), null = none) and how the picture sits in the box (fit). The picture goes into
       the drawing at the slot's own depth, so pages and frames in front still cover it. The gold
       lines fade by a factor on N.op, so render keeps every opacity it already computes. */
    const RL = [];
    const IM = (parent, before) => {
      const e = mk('image', null, { preserveAspectRatio: 'xMidYMid slice' }, 'si-im');
      parent.insertBefore(e, before || null);
      const n = new N(e); n.op(0); return n;
    };
    const slot = (o) => { o.img = IM(o.parent, o.before); o.on = o.on || (() => true); RL.push(o); return o; };
    const bboxOf = (els) => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      els.forEach((e) => { const b = e.getBBox(); if (!b.width && !b.height) return; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
      return x1 > x0 ? R(x0, y0, x1 - x0, y1 - y0) : null;
    };
    // the main bottle: the real serum, cut out (steps 01 and 02); while it sits in a frame (03 to 06)
    // its lines just make way for the frame's own picture
    slot({ parent: MB.main, ref: mb.body.m, box: () => [mb.body.m.e, mb.cap.m.e], fit: 'cutout', on: (k) => k <= 5,
      fade: [mbGlass, mbCapFill, ...Object.values(mb)], href: (k) => (k <= 1 ? RIMG.cut : null) });
    // the logo mark, on the brand sheet and in the chip: Nara's real logo
    slot({ parent: B.main, ref: bRing.m, box: () => [bRing.m.e], fit: 'logo', on: (k) => k <= 7, fade: [bRing, bLeaf], href: () => RIMG.logo });
    // photo style: three real Nara serum stills in the style Brand Book learned
    bPh.forEach((ph, i) => slot({ parent: B.main, ref: ph.ol.m, box: () => [ph.ol.m.e], on: (k) => k === 0, fade: [ph.fill, ph.light, ph.bt], href: () => RIMG.style[i] }));
    // the market pages' pictures: the serum's product-page photo
    PG.forEach((pg) => { if (pg.frame) slot({ parent: pg.cl.main, before: pg.frame.m.e, ref: pg.frame.m, box: () => [pg.frame.m.e], on: (k) => k === 2, fade: [pg.mb], href: () => RIMG.pdp }); });
    // the frames, through every shape they take: page picture, formats, swap, film cells, tool tiles
    FR.forEach((fk, k) => slot({ parent: fk.cl.main, before: fk.border.m.e, ref: fk.border.m, box: () => [fk.border.m.e],
      fade: [fk.tint, fk.light, fk.lit, fk.litFill, fk.mb, fk.pod, fk.sw, fk.h1, fk.h2, fk.cta], href: (s) => RIMG.frame(s, k) }));
    // the campaign set's middle copy
    slot({ parent: GH.main, before: gh.border.m.e, ref: gh.border.m, box: () => [gh.border.m.e], on: (k) => k === 3,
      fade: [gh.tint, gh.mb, gh.h1, gh.h2, gh.cta], href: () => RIMG.ghost });
    // the phones: real films in story, feed and shop shapes
    FD.forEach((fd) => slot({ parent: fd.fill.e.parentNode, ref: fd.border.m, box: () => [fd.clipR.e], on: (k) => k === 5,
      fade: [fd.fill, fd.light, fd.streak, ...fd.bokeh, fd.mb].filter(Boolean), href: () => RIMG.feed[fd.j] }));
    // the agent's tool tiles' icons make way for the real outputs in the tiles (see RIMG.frame)
    icons.slice(0, 3).forEach((ic) => RL.push({ fadeOnly: true, on: (k) => k === 8, fade: [ic] }));
    // the AI answers: the drawing shows how a named brand would look (tagged ILLUSTRATION); it turns
    // into Nara's real first check: the real question, every assistant NOT NAMED, an empty meter
    {
      const named = rows.filter((r) => r.res.e.textContent === 'NAMED');
      const q0 = rkQ.e.textContent, t0 = mTagT.e.textContent;
      let on = false;
      RL.push({ fadeOnly: true, on: (k) => k === 6, fade: [mFill, ...rows.flatMap((r) => [r.pill, r.pillG, r.ptxt])],
        apply(r) {
          const want = r > 0.5;
          if (want === on) return;
          on = want;
          named.forEach((row) => { row.res.e.textContent = on ? 'NOT NAMED' : 'NAMED'; row.res.e.classList.toggle('si-cap-g', !on); });
          rkQ.e.textContent = on ? RANKQ : q0;
          // the real question is longer: fit it to the pill (about 600 wide inside its 700)
          rkQ.set('font-size', (on ? Math.min(fs.q, fs.q * 590 / tw(RANKQ, fs.q, FONT.inter)) : fs.q).toFixed(1));
          mTagT.e.textContent = on ? 'REAL RESULT' : t0;
        } });
    }

    /* scale-dependent sizes */
    let u = 2, fs = {}, reqWrap = [REQ], tagW = 0, reqLH = 40, boxH = 180, narrow = false;
    function setScale(scale) {
      u = 1 / Math.max(0.2, scale);
      narrow = scale < 0.5;
      svg.style.setProperty('--si-u', u.toFixed(4));
      svg.classList.toggle('si-narrow', narrow);
      fs = {
        cap: Math.max(13 * u, 17), capS: Math.max(13 * u, 16), code: Math.max(15 * u, 24), tone: Math.max(13.5 * u, 26),
        q: Math.max(13.5 * u, 21), req: Math.max(15.5 * u, 30), aa: 116, aaC: Math.max(15 * u, 24),
      };
      // the chip's "Aa" grows with u, and on narrow stages it ran past the chip's top edge and over the
      // first swatch: cap it so it fits the 60-high chip and the gap from x 56 to the swatches at x 124
      const aaFit = 56 / Math.max(1, tw('Aa', 10, FONT.jost) / 10);
      fs.aaC = Math.min(fs.aaC, aaFit, 40);
      // the sheet's big "Aa" sits between the TYPE caption (baseline 446) and JOST · LIGHT (baseline 596);
      // the captions grow on small stages, so fit it to the room left with an even margin above and below
      const aaBot = 596 - fs.cap * 0.72 - 22, aaTop = 446 + 22;
      fs.aa = Math.min(116, (aaBot - aaTop) / 0.72);
      fs.aaY = aaTop + (aaBot - aaTop + fs.aa * 0.72) / 2;
      texts.forEach((n) => n.set('font-size', fs[n.size].toFixed(1)));
      // the tool names sit under 140-wide tiles 160 apart; on the smallest stages IMAGE and VIDEO ran together,
      // so close up their tracking until the widest fits in 148
      const tcapW = Math.max(...TCAP.map((c) => tw(c, fs.cap, FONT.mono)));
      const tcapLs = Math.max(0, Math.min(0.14, (148 - tcapW) / (fs.cap * 5)));
      tcap.forEach((n) => { n.e.style.letterSpacing = tcapLs < 0.14 ? tcapLs.toFixed(3) + 'em' : ''; });
      // wrap the request into lines that fit the prompt box; on the smallest stages (about 320px) it wraps
      // to four lines, so step the type down until the box (96 + lines * 1.32 * size, from y 170) ends above
      // the bus to the tools at y 485
      const maxW = 620, words = REQ.split(' '), boxMax = 465 - 170;
      const wrap = (size) => {
        const out = [];
        let line = '';
        for (const w of words) {
          const tryL = line ? line + ' ' + w : w;
          if (tw(tryL, size, FONT.jost) > maxW && line) { out.push(line); line = w; } else line = tryL;
        }
        out.push(line);
        return out;
      };
      reqWrap = wrap(fs.req);
      while (96 + reqWrap.length * fs.req * 1.32 > boxMax && fs.req > 24) { fs.req *= 0.96; reqWrap = wrap(fs.req); }
      agReq.set('font-size', fs.req.toFixed(1));
      reqLH = fs.req * 1.32;
      boxH = 96 + reqWrap.length * reqLH;
      tagW = tw('ILLUSTRATION', fs.capS, FONT.mono, 0.14) + fs.capS * 1.1;
      pillW = { y: tw('YOUR BRAND', fs.capS, FONT.mono, 0.1) + fs.capS * 1.6, c: tw('OTHER BRAND', fs.capS, FONT.mono, 0.14) + fs.capS * 1.6 };
      reqW = reqWrap.map((l) => tw(l, fs.req, FONT.jost));
      toneX = []; let x = 468;
      TONES.forEach((w) => { toneX.push(x); x += tw(w, fs.tone, FONT.jost) + fs.tone * 0.9; });
      vLineW = tw(VLINE, fs.q, FONT.inter);
      verdW = tw('ON VOICE', fs.capS, FONT.mono, 0.1) + fs.capS * 1.6;
      // the rules: each label with its words just after it; on narrow stages the words go on the line below.
      // A row keeps as many words as fit inside the card (at least one)
      const gap = fs.q * 0.9;
      // (rows without strikes run as a list: "calm skin · gentle · daily")
      ruleL = RULES.map((r, i) => {
        const xs = [], ws = [];
        let x = narrow ? 468 : 468 + tw(r.k, fs.cap, FONT.mono, 0.14) + fs.cap;
        for (const w of r.w) {
          const ww = tw(w, fs.q, FONT.inter), sep = r.x ? 0 : tw(' ·', fs.q, FONT.inter);
          if (xs.length && x + ww + sep > 912) break;
          xs.push(x); ws.push(ww); x += ww + (r.x ? gap : sep + gap * 0.5);
        }
        if (!r.x) vRule[i].w.forEach((n, j) => { n.e.textContent = r.w[j] + (j < xs.length - 1 ? ' ·' : ''); });
        return { xs, ws };
      });
      // rows' baselines (label, words), the hairline and the checked line. Wide: each row on one line between
      // the strands and the check. Narrow: label over words, spaced by the type; if the three rows would push
      // the check too low (the smallest phones), the USE row goes
      if (!narrow) ruleY = { ky: [532, 574, 616], wy: [532, 574, 616], on: [1, 1, 1], div: 488, ly: 680 };
      else {
        const lw = fs.q * 1.1, step = fs.cap * 0.8 + lw + fs.q * 0.55, k0 = 252 + fs.cap * 1.45;
        const fit = (n) => k0 + (n - 1) * step + lw + fs.q * 2.1 <= 668;
        const rows = fit(3) ? [0, 1, 2] : [1, 2];
        const ky = [0, 0, 0], on = [0, 0, 0];
        rows.forEach((r, n) => { ky[r] = k0 + n * step; on[r] = 1; });
        const last = ky[2] + lw;
        ruleY = { ky, wy: ky.map((y) => y + lw), on, div: last + fs.q * 0.6, ly: last + fs.q * 2.1 };
      }
      platX = []; x = 178;
      PLAT.forEach((w) => { platX.push(x); x += tw(w, fs.capS, FONT.mono, 0.14) + fs.capS * 1.4; });
    }
    let reqW = [], pillW = { y: 150, c: 170 }, toneX = [468, 560, 660], vLineW = 300, verdW = 150, platX = [178, 420, 560], ruleL = [], ruleY = { ky: [], wy: [], on: [], div: 488, ly: 680 };

    const arrive = {};
    let sweepK = null, sweepT = -10;

    /* ───────────── render ───────────── */
    function render(p, t, opts = {}) {
      const still = !!opts.still;
      const RV = opts.real && opts.real.r > 0.002 ? opts.real : null;
      RL.forEach((o) => {
        o.r = RV && o.on(RV.k) ? RV.r : 0;
        o.src = o.r && o.href ? o.href(RV.k) : null;
        const kf = o.r && (o.fadeOnly || o.src || o.fit === 'cutout') ? 1 - o.r : 1;
        if (o.apply) o.apply(o.r);
        o.fade.forEach((n) => { if (!n) return; if (n.m) { n.m.k = kf; if (n.g) n.g.k = kf; } else n.k = kf; });
      });
      // settle bookkeeping (arrival times for loops, sweep trigger)
      for (let k = 0; k <= 8; k++) {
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
      // one transition per step boundary
      const TA = seg(p, 0.1, 0.92); // brand book → brand voice
      const TB = seg(p, 1.1, 1.92); // brand voice → AI PDP
      const T2 = seg(p, 2.1, 2.92); // PDP → image studio
      const TM = seg(p, 3.1, 3.92); // image studio → mini apps
      const T3 = seg(p, 4.1, 4.92); // mini apps → video
      const T4 = seg(p, 5.1, 5.92); // video → rank monitor
      const TC = seg(p, 6.1, 6.92); // rank monitor → content engine
      const T5 = seg(p, 7.1, 7.92); // content engine → agent
      const a1 = seg(TA, 0, 0.6), vIn = seg(TA, 0.3, 1);
      const vOut = seg(TB, 0, 0.45), b1 = seg(TB, 0.22, 0.66), c1 = seg(TB, 0.56, 1);
      const mIn = seg(TM, 0, 0.55), mDraw = seg(TM, 0.45, 1);
      const ceIn = seg(TC, 0.35, 1);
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
        // the sheet frame stays for the voice card, then folds into the chip
        const eV = es(vOut, 0, 1);
        const rect = lr(SHEET, CHIP, eV);
        const shown = es(E0, 0.36, 0.62);
        bBorder.d(rrd(rect, lerp(10, 14, eV)));
        bBorder.op(1 - seg(vOut, 0.75, 1), 0, shown);
        // the chip: drawn as the look arrives in it, then it becomes the agent's brand tile
        const chipR = lr(CHIP, TILE(0), chipToTile);
        cBorder.d(rrd(chipR, lerp(14, 18, chipToTile)));
        cBorder.op(seg(a1, 0.35, 0.6) * (1 - seg(a5, 0.6, 1)), 0, es(a1, 0.35, 1));
        {
          const tl = TILE(0);
          const x0 = lerp(336, tl.x + 78, chipToTile), x1 = lerp(386, tl.x + 116, chipToTile), cy = lerp(70, tl.y + 40, chipToTile);
          cWave.d(wave(x0, x1, cy, lerp(11, 9, chipToTile), 0.4, 20));
          cWave.op(seg(vOut, 0.4, 0.7), 0, es(vOut, 0.4, 1));
        }
        bDiv.d(hl(468, 274, 912));
        bDiv.op(1 - seg(vOut, 0, 0.25), 0, es(E0, 0.5, 0.7));
        bCaps.forEach((c, i) => c.op(es(E0, 0.55 + i * 0.04, 0.8 + i * 0.03) * (1 - seg(a1, 0, 0.3))));
        bVoiceCap.op(es(vIn, 0, 0.3) * (1 - seg(vOut, 0, 0.3)));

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
          s.g.e.classList.toggle('si-live', p > -0.2 && p < 0.25);
        });
        // Aa
        {
          const o = item(1);
          const x = lerp(lerp(462, 56, eA), TILE(0).x + 30, chipToTile);
          const y = lerp(lerp(fs.aaY, 82, eA), TILE(0).y + 52, chipToTile);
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
        // layout: two small brand templates
        {
          const o = item(4) * (1 - seg(a1, 0, 0.35));
          const x = 754, y = 672;
          const d = rrd(R(x, y, 70, 92), 4) + rrd(R(x + 8, y + 8, 54, 40), 2) + hl(x + 8, y + 62, x + 50) + hl(x + 8, y + 76, x + 36)
            + rrd(R(x + 84, y, 92, 70), 4) + rrd(R(x + 92, y + 8, 32, 54), 2) + hl(x + 134, y + 22, x + 166) + hl(x + 134, y + 36, x + 158) + rrd(R(x + 134, y + 48, 26, 12), 6);
          bTpl.d(d); bTpl.op(o, 0, es(item(4), 0, 1));
        }
      }

      /* ── brand voice: tone words, one voice in three strands, the brand's rules, a new line checked.
         On narrow stages there is no room for both, so the rules take the place of the tones and strands ── */
      {
        const out = 1 - seg(vOut, 0, 0.7);
        const wide = narrow ? 0 : 1;
        vTone.forEach((n, i) => { if (n.op(wide * es(vIn, 0.22 + i * 0.08, 0.5 + i * 0.08) * out)) n.set('x', f(toneX[i])).set('y', 318); });
        const NY = [380, 414, 448];
        vStr.forEach((s, i) => {
          s.d(wave(468, 724, 414, 30, i * 1.15, 56, NY[i]));
          s.op(wide * out * (i === 1 ? 1 : 0.85), 0, es(vIn, 0.3 + i * 0.05, 0.72 + i * 0.05));
        });
        vNode.forEach((s, i) => { s.d(circ(730, NY[i], 6)); s.op(wide * out * seg(vIn, 0.66, 0.8), 0, es(vIn, 0.66, 0.86)); });
        vSub.forEach((n, i) => { if (n.op(wide * es(vIn, 0.7 + i * 0.04, 0.9 + i * 0.03) * out)) n.set('x', 750).set('y', f(NY[i] + fs.cap * 0.36)); });
        // the rules: what Nara says, never says and never claims
        vRule.forEach((R_, i) => {
          const L = ruleL[i] || { xs: [], ws: [] };
          const ky = ruleY.ky[i], wy = ruleY.wy[i], on = ruleY.on[i] ? out : 0;
          const t0 = 0.34 + i * 0.1;
          if (R_.k.op(es(vIn, t0, t0 + 0.22) * on)) R_.k.set('x', 468).set('y', f(ky));
          R_.w.forEach((n, j) => {
            const shown = j < L.xs.length;
            const o = shown ? es(vIn, t0 + 0.04 + j * 0.03, t0 + 0.26 + j * 0.03) * on : 0;
            if (n.op(o)) n.set('x', f(L.xs[j])).set('y', f(wy));
            const st = R_.s[j];
            if (!st) return;
            if (!shown) { st.op(0); return; }
            const sy = wy - fs.q * 0.33;
            st.d(hl(L.xs[j] - 3, sy, L.xs[j] + L.ws[j] + 3));
            st.op(on, 0, es(vIn, t0 + 0.22 + j * 0.04, t0 + 0.36 + j * 0.04));
          });
        });
        const ck = es(vIn, 0.74, 1) * out;
        vDiv.d(hl(468, ruleY.div, 912)); vDiv.op(narrow ? ck : wide * out, 0, es(vIn, narrow ? 0.72 : 0.3, narrow ? 0.95 : 0.6));
        const ly = ruleY.ly;
        if (vLine.op(ck)) vLine.set('y', f(ly));
        const uy = ly + fs.q * 0.5;
        vUnder.d(hl(468, uy, 468 + vLineW)); vUnder.op(ck, 0, ck);
        // the check: a glint runs under the line, then the verdict lights
        const L1 = local(1);
        let scan = -1, hot = 1;
        if (!still && L1 >= 0) { const tau = L1 % 6; scan = es(tau, 0.3, 1.6); hot = 0.55 + 0.45 * seg(tau, 1.4, 1.9) * (1 - seg(tau, 5.2, 5.9)); }
        if (scan > 0 && scan < 1) vScan.op(ck, Math.max(0, scan - 0.16), scan); else vScan.op(0);
        vScan.d(hl(468, uy, 468 + vLineW));
        const vy = uy + 30, ph = Math.max(26, fs.capS * 1.5);
        const pr = R(468, vy, verdW, ph);
        if (vPill.op(ck * hot)) vPill.set('d', rrd(pr, ph / 2));
        vPillG.d(rrd(pr, ph / 2)); vPillG.op(ck * hot * 0.8);
        if (vVerd.op(ck)) vVerd.set('x', f(pr.x + fs.capS * 0.8)).set('y', f(pr.y + ph / 2 + fs.capS * 0.36));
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
        pg.cl.g.classList.toggle('si-live', p > 1.7 && p < 2.3);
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

      /* ── frames: page frame → formats and a campaign set → product swap and feature cards
         → film cells → AI answers → sources, article, your site → tool tiles ── */
      const eLift = ease(b2);
      const frames = [];
      const lit = [0, 0, 0, 0, 0];
      const L8 = local(8);
      let agTau = -1;
      if (L8 >= 0) agTau = still ? 99 : L8 % 8.2;
      const inside = 1 - seg(a4, 0, 0.35);
      const setIn = es(c2, 0.8, 1) * (1 - seg(TM, 0, 0.4));
      for (let k = 0; k < 5; k++) {
        const fk = FR[k];
        const j = CELLOF[k];
        const card = k < 3; // these three become feature cards in mini apps
        let r = pfr(page0);
        r = lr(r, CR[0], eLift);
        const [ws, we] = WIN(k);
        const w = seg(c2, ws, we);
        const stretch = es(w, 0, 0.4), move = es(w, 0.35, 1);
        r = lr(lr(r, CR[k], stretch), SLOT[k], move);
        const toMini = es(TM, 0.04 + MORD[k] * 0.07, 0.62 + MORD[k] * 0.07);
        r = lr(r, MSLOT[k], toMini);
        const toCell = es(a3, j * 0.07, 0.62 + j * 0.07);
        r = lr(r, CELL(j), toCell);
        const toRow = es(a4, 0.1 + j * 0.05, 0.7 + j * 0.05);
        r = lr(r, ROW(j), toRow);
        const toCE = es(TC, 0.05 + j * 0.06, 0.62 + j * 0.06);
        r = lr(r, CSLOT(j), toCE);
        const toTile = es(a5, 0.1 + j * 0.05, 0.7 + j * 0.05);
        r = lr(r, TILE(j), toTile);
        const rad = lerp(lerp(lerp(lerp(lerp(lerp(4, 6, eLift), card ? 10 : 6, toMini), 4, toCell), 14, toRow), 10, toCE), 18, toTile);
        frames[k] = r;

        let o;
        if (k === 0) o = seg(b1, 0.3, 0.7);
        else { const [ps] = WIN(k - 1); o = seg(c2, ps + 0.01, ps + 0.06); }
        if (!(o > 0.004)) {
          fk.bg.op(0); fk.tint.op(0); fk.light.op(0); fk.border.op(0); fk.lit.op(0); fk.litFill.op(0); fk.mb.op(0); fk.sw.op(0);
          fk.h1.op(0); fk.h2.op(0); fk.cta.op(0); fk.cap.op(0); th2[k].op(0); fk.pod.op(0);
          continue;
        }
        // border brightness: the playhead lights its cell; named answers stay bright
        const inFilm = es(b3, 0.4, 1) * (1 - es(a4, 0, 0.3));
        let bo = 1;
        if (inFilm > 0) {
          const px = phX(t, local(5), still);
          const cc = CELL(j).x + 81;
          const under = 1 - clamp(Math.abs(px - cc) / 110);
          bo = lerp(1, 0.5 + 0.5 * under, inFilm);
        }
        const inRank = es(d4, 0, 0.6) * (1 - es(TC, 0, 0.3));
        if (inRank > 0) bo = lerp(bo, HIT[j] && HIT[j].k === 'y' ? 1 : 0.55, inRank);
        // the campaign set's back frame sits a little deeper
        if (k === 4) bo *= 1 - 0.3 * setIn;
        const inAgent = es(a5, 0.5, 1);
        if (inAgent > 0) bo = lerp(bo, 0.7, inAgent);
        // opaque backing (so the campaign set overlaps cleanly); the brand tile lets the chip show through
        if (fk.bg.op(o * 0.96 * (j === 0 ? 1 - es(a5, 0.2, 0.7) : 1))) fk.bg.set('d', rrd(r, rad));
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

        // format content: tint, light, bottle, headline bars, ratio caption.
        // In mini apps the two banners keep it; the cards drop it.
        const keep = card ? 1 - mIn : 1;
        const tintO = es(w, 0.55, 1) * (1 - es(a3, 0, 0.45)) * o * keep;
        if (fk.tint.op(tintO)) fk.tint.set('d', rrd(r, rad));
        const bb = fit(r);
        // cells vary slightly, like frames of one shot
        const cellish = toCell * (1 - toRow);
        bb.cx += (j - 2) * 7 * cellish;
        const hero = k === 0 ? seg(b2, 0, 1) * (1 - mIn) : k === HK ? mIn * (1 - seg(a4, 0, 0.3)) : 0;
        const lightO = o * inside * Math.max(tintO, cellish * 0.8, hero);
        if (fk.light.op(lightO)) {
          const lx = lerp(bb.cx, r.x + r.w * (0.22 + 0.14 * j), cellish);
          fk.light.set('cx', f(lx)).set('cy', f(bb.by - bb.h * 0.55)).set('r', f(Math.max(10, bb.h * 0.62)));
        }
        // each frame's own bottle. Frame 0 holds your product until mini apps, then frame HK
        // holds it until it leaves for the feed; in mini apps the left banner shows another product.
        const imgPart = k === 0 ? 0 : seg(c2, WIN(k - 1)[0] + 0.01, WIN(k - 1)[0] + 0.08);
        const cellPart = k === HK ? seg(c3, 0.05, 0.35) : es(a3, 0.3 + j * 0.05, 0.75 + j * 0.05);
        const mbO = Math.max(imgPart * (1 - mIn), cellPart) * inside;
        if (fk.mb.op(o * mbO)) fk.mb.d(miniBottle(bottle(bb.cx, bb.by, bb.h)));
        {
          const rx = bb.h * 0.44 * 0.95, ry = Math.max(3, rx * 0.14);
          fk.pod.d(`M${f(bb.cx - rx)} ${f(bb.by)}A${f(rx)} ${f(ry)} 0 1 0 ${f(bb.cx + rx)} ${f(bb.by)}A${f(rx)} ${f(ry)} 0 1 0 ${f(bb.cx - rx)} ${f(bb.by)}`);
          fk.pod.op(tintO);
        }
        if (fk.sw.op(tintO)) fk.sw.set('x', f(r.x + r.w - 26)).set('y', f(r.y + 12)).set('width', 14).set('height', 14);
        // headline bars by format
        const barO = es(w, 0.3, 0.8) * (1 - es(a3, 0, 0.35)) * o * keep;
        if (barO > 0.004 && k > 0) {
          const bars = frameBars(k, r);
          fk.h1.d(bars[0]); fk.h1.op(barO, 0, es(w, 0.3, 0.8));
          fk.h2.d(bars[1]); fk.h2.op(barO, 0, es(w, 0.35, 0.85));
          if (bars[2]) { fk.cta.d(bars[2]); fk.cta.op(barO); } else fk.cta.op(0);
        } else { fk.h1.op(0); fk.h2.op(0); fk.cta.op(0); }
        const capO = k === 4 ? 0 : es(w, 0.75, 1) * (1 - seg(a3, 0, 0.25)) * (1 - seg(TM, 0, 0.3)) * o;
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

      /* ── campaign set: the middle frame and the offer sheet ── */
      {
        const gr = lr(GHOST, frames[3] || GHOST, es(TM, 0, 0.45));
        const go = setIn;
        if (gh.bg.op(go * 0.96)) gh.bg.set('d', rrd(gr, 6));
        if (gh.tint.op(go)) gh.tint.set('d', rrd(gr, 6));
        gh.border.d(rrd(gr, 6)); gh.border.op(go * 0.85, 0, es(c2, 0.8, 1));
        const gb = fit(gr);
        gh.mb.d(miniBottle(bottle(gb.cx, gb.by, gb.h))); gh.mb.op(go);
        const bars = frameBars(3, gr);
        gh.h1.d(bars[0]); gh.h1.op(go); gh.h2.d(bars[1]); gh.h2.op(go); gh.cta.d(bars[2]); gh.cta.op(go);

        const so = setIn;
        const sr = SHEET2;
        if (cfFill.op(so * 0.96)) cfFill.set('d', rrd(sr, 8));
        cfBorder.d(rrd(sr, 8)); cfBorder.op(so, 0, es(c2, 0.78, 0.95));
        cfCap.op(so * es(c2, 0.84, 0.95));
        cfDiv.d(hl(sr.x, sr.y + 66, sr.x + sr.w)); cfDiv.op(so, 0, es(c2, 0.84, 0.95));
        cfRows.forEach((rw, i) => {
          const y = OFFY(i), ro = so * es(c2, 0.86 + i * 0.03, 0.94 + i * 0.03);
          if (rw.l.op(ro)) rw.l.set('x', f(sr.x + 24)).set('y', f(y + fs.code * 0.36));
          rw.bar.d(hl(sr.x + 24 + fs.code * 1.4, y - 6, sr.x + 24 + fs.code * 1.4 + [150, 118, 170][i])); rw.bar.op(ro, 0, ro);
          rw.bar2.d(hl(sr.x + 24 + fs.code * 1.4, y + 10, sr.x + 24 + fs.code * 1.4 + [90, 120, 70][i])); rw.bar2.op(ro, 0, ro);
          rw.sep.d(hl(sr.x + 16, y + 25, sr.x + sr.w - 16)); rw.sep.op(i < 2 ? ro : 0);
          // each row threads into one frame of the set
          const [tx, ty] = OFFTO[i];
          rw.th.d(`M${f(sr.x)} ${f(y)}C${f(sr.x - 26)} ${f(y)} ${f(tx + 26)} ${f(ty)} ${f(tx)} ${f(ty)}`);
          const tw_ = es(c2, 0.9 + i * 0.03, 1);
          rw.th.op(so, 0, tw_);
          if (rw.dot.op(so * seg(tw_, 0.9, 1))) rw.dot.set('cx', f(tx)).set('cy', f(ty));
        });
      }

      /* ── mini apps: product swap, feature cards ── */
      {
        const mo = mDraw * (1 - seg(a3, 0, 0.3));
        mnCap1.op(es(mDraw, 0, 0.4) * (1 - seg(a3, 0, 0.2)));
        mnCap2.op(es(mDraw, 0.3, 0.7) * (1 - seg(a3, 0, 0.2)));
        // any product in the left banner, drawn dashed
        const lb_ = frames[4];
        if (lb_) {
          const jb = fit(lb_);
          const jw = jb.h * 0.62, jh = jb.h * 0.5, jx = jb.cx - jw / 2, jy = jb.by - jh;
          const jar = rrd(R(jx, jy + jh * 0.22, jw, jh * 0.78), jh * 0.12) + rrd(R(jx + jw * 0.06, jy, jw * 0.88, jh * 0.2), jh * 0.06) + hl(jx + jw * 0.2, jy + jh * 0.6, jx + jw * 0.8);
          if (mnJar.op(es(mDraw, 0.05, 0.5) * (1 - seg(a3, 0, 0.2)))) mnJar.set('d', jar);
        }
        // the swap: an arrow between the banners
        const L4 = local(4);
        let pulse = 0;
        if (!still && L4 >= 0) { const tau = L4 % 5.5; pulse = seg(tau, 0.4, 0.8) * (1 - seg(tau, 1.4, 2.4)); }
        const bx = 500, by = 291;
        mnBtn.d(circ(bx, by, 22)); mnBtn.op(mo, 0, es(mDraw, 0.15, 0.6));
        if (mnBtnFill.op(mo * pulse * 0.9)) mnBtnFill.set('cx', bx).set('cy', by).set('r', 21);
        mnArrow.d(`M${bx - 8} ${by}H${bx + 8}M${bx + 2} ${by - 6}L${bx + 8} ${by}L${bx + 2} ${by + 6}`); mnArrow.op(mo * es(mDraw, 0.3, 0.6));
        mnRing.d(circ(bx, by, 22 + 16 * pulse)); mnRing.op(mo * pulse * (1 - pulse * 0.4));
        // feature cards: a title, three lines, and a checked source
        mnCards.forEach((c, n) => {
          const k = 2 - n, r = frames[k];
          const co = es(mDraw, 0.35 + n * 0.12, 0.75 + n * 0.08) * (1 - seg(a3, 0, 0.25));
          if (!r || !(co > 0.004)) { c.t.op(0); c.l.forEach((s) => s.op(0)); c.sep.op(0); c.chk.op(0); c.src.op(0); return; }
          const x = r.x + 20, y = r.y;
          c.t.d(hl(x, y + 44, x + [130, 104, 148][n])); c.t.op(co, 0, co);
          c.l.forEach((s, i) => { s.d(hl(x, y + 82 + i * 26, r.x + r.w - 22 - [0, 36, 70][i])); s.op(co, 0, es(co, 0.2 + i * 0.15, 1)); });
          const sy = r.y + r.h - 46;
          c.sep.d(hl(r.x + 14, sy - 22, r.x + r.w - 14)); c.sep.op(co);
          const cs = Math.max(14, fs.capS * 0.8);
          c.chk.d(`M${f(x)} ${f(sy)}l${f(cs * 0.35)} ${f(cs * 0.35)}l${f(cs * 0.7)} ${f(-cs * 0.75)}`); c.chk.op(co, 0, es(co, 0.6, 1));
          if (c.src.op(co)) c.src.set('x', f(x + cs * 1.2)).set('y', f(sy + fs.capS * 0.36));
        });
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
        const px = phX(t, local(5), still);
        phLine.d(`M${f(px)} 192V428`); phLine.op(po);
        if (phHead.op(po)) phHead.set('d', `M${f(px - 9)} 180H${f(px + 9)}L${f(px)} 193Z`);
      }

      /* ── feeds ── */
      const L3 = local(5);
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
        const e2 = es(TB, 0.3, 0.66);
        bb = lb(bb, fit(pfr(page0)), e2);
        if (TB >= 1) bb = fit(pfr(page0));
        if (b2 > 0 || c2 > 0) bb = fit(frames[0]);
        // mini apps: your product is the one swapped into the banner
        if (TM > 0) bb = lb(fit(frames[0]), fit(frames[HK]), es(TM, 0.1, 0.75));
        if (TM >= 1 || T3 > 0) bb = fit(frames[HK]);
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
        const rowsOut = 1 - seg(TC, 0, 0.3);
        const trunkD = `M190 212V${f(ROW(4).y + 46)}`;
        rkTrunk.d(trunkD); rkTrunk.op(rowsOut, es(TC, 0, 0.3), es(b4, 0.3, 1));
        // question goes out, answers come back: a glint down the trunk
        const L6 = local(6);
        if (L6 >= 0 && !still) {
          const tau = L6 % 4.6;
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

      /* ── content engine: research → write → publish, and AI assistants read it ── */
      {
        const out = 1 - seg(a5, 0, 0.3);
        const co = (a, b) => es(ceIn, a, b) * out;
        const fj = []; frames.forEach((r, k) => { fj[CELLOF[k]] = r; });
        const CY = [272, 434, 712];
        ceCaps.forEach((n, i) => { if (n.op(co(0.1 + i * 0.2, 0.4 + i * 0.2))) n.set('y', CY[i]); });
        const spine = 'M150 176H134Q118 176 118 192V790H150M118 338H150M118 556H150';
        ceSpine.d(spine); ceSpine.op(out * seg(ceIn, 0, 0.2), 0, es(ceIn, 0, 0.8));
        const back = 'M870 790H888Q904 790 904 774V192Q904 176 888 176H850';
        ceBack.d(back); ceBack.op(out * seg(ceIn, 0.6, 0.75), 0, es(ceIn, 0.6, 1));
        // one glint: down the spine, then back up to the question
        const L7 = local(7);
        if (!still && L7 >= 0) {
          const tau = L7 % 6.4;
          const g1 = es(tau, 0.3, 2.2), g2 = es(tau, 2.4, 3.9);
          if (g1 > 0 && g1 < 1) { ceGlint.d('M150 176H134Q118 176 118 192V790H150'); ceGlint.op(out, Math.max(0, g1 - 0.12), g1); }
          else if (g2 > 0 && g2 < 1) { ceGlint.d(back); ceGlint.op(out, Math.max(0, g2 - 0.14), g2); }
          else ceGlint.op(0);
        } else ceGlint.op(0);
        ceChips.forEach((c, j) => {
          const r = fj[j], o = co(0.15 + j * 0.08, 0.5 + j * 0.08);
          if (!r || !(o > 0.004)) { c.ic.op(0); c.b1.op(0); c.b2.op(0); return; }
          const ix = r.x + 30, iy = r.y + r.h / 2;
          c.ic.d(rrd(R(ix - 10, iy - 9, 24, 18), 9) + rrd(R(ix + 4, iy - 9, 24, 18), 9));
          c.ic.op(o, 0, o);
          c.b1.d(hl(r.x + 78, iy - 10, r.x + r.w - 24)); c.b1.op(o, 0, o);
          c.b2.d(hl(r.x + 78, iy + 14, r.x + r.w - 64)); c.b2.op(o, 0, o);
        });
        {
          const r = fj[3], o = co(0.35, 0.75);
          if (r && o > 0.004) {
            ceArt.h.d(hl(r.x + 28, r.y + 42, r.x + 28 + 340 * (r.w / 720))); ceArt.h.op(o, 0, o);
            const pic = R(r.x + 28, r.y + 70, r.w * 0.27, r.h - 98);
            ceArt.pic.d(rrd(pic, 4)); ceArt.pic.op(o, 0, o);
            const bb = fit(pic, 0.95);
            ceArt.mb.d(miniBottle(bottle(bb.cx, bb.by, bb.h))); ceArt.mb.op(o, 0, es(o, 0.3, 1));
            const tx = pic.x + pic.w + 28;
            ceArt.l.forEach((s, i) => { s.d(hl(tx, r.y + 82 + i * 26, r.x + r.w - 28 - [0, 30, 0, 60, 140][i] * (r.w / 720))); s.op(o, 0, es(o, 0.1 + i * 0.12, 1)); });
          } else { ceArt.h.op(0); ceArt.pic.op(0); ceArt.mb.op(0); ceArt.l.forEach((s) => s.op(0)); }
        }
        {
          const r = fj[4], o = co(0.6, 0.95);
          if (r && o > 0.004) {
            ceSite.op(o); ceSite.set('x', f(r.x + 28)).set('y', f(r.y + 46));
            cePlat.forEach((n, i) => { if (n.op(o * es(o, 0.2 + i * 0.2, 0.6 + i * 0.2))) n.set('x', f(platX[i])).set('y', f(r.y + 92)); });
            const cs = 16, tx = r.x + r.w - 52, ty = r.y + 40;
            ceTick.d(`M${f(tx)} ${f(ty)}l${f(cs * 0.4)} ${f(cs * 0.4)}l${f(cs * 0.8)} ${f(-cs * 0.85)}`); ceTick.op(o, 0, es(o, 0.6, 1));
          } else { ceSite.op(0); cePlat.forEach((n) => n.op(0)); ceTick.op(0); }
        }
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
        for (let i = reqWrap.length; i < agLines.length; i++) if (agLines[i].textContent) agLines[i].textContent = '';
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
          icons[n].m.set('opacity', icons[n].m.v ? ((0.75 + 0.25 * lit[j]) * icons[n].m.k).toFixed(3) : 0);
        });
        iconHi.d(hl(TILE(4).x + 74, TILE(4).y + 94, TILE(4).x + 102)); iconHi.op(1, 0, es(b5, 0.4, 0.9));
        tcap.forEach((n, j) => {
          const tl = TILE(j);
          if (n.op(es(b5, 0.3 + j * 0.05, 0.7 + j * 0.05) * (0.7 + 0.3 * lit[j]))) n.set('x', tl.x + 70).set('y', f(tl.y + tl.h + fs.cap * 1.6));
          n.e.classList.toggle('si-cap-g', lit[j] > 0.5);
        });
      }

      /* outline to real: the pictures, where their outlines now are */
      RL.forEach((o) => {
        if (!o.img) return;
        const refOp = o.ref ? (o.ref.raw == null ? 0 : o.ref.raw) : 0;
        if (!o.src || !(refOp > 0.01)) { o.img.op(0); return; }
        const bb = bboxOf(o.box());
        if (!bb) { o.img.op(0); return; }
        let r = bb, par = 'xMidYMid slice';
        if (o.fit === 'cutout') { const w = bb.h * RIMG.cutAR; r = R(bb.x + bb.w / 2 - w / 2, bb.y, w, bb.h); par = 'xMidYMax meet'; }
        else if (o.fit === 'logo') { const w = bb.w * 2.6, h = w * RIMG.logoAR; r = R(bb.x + bb.w / 2 - w / 2, bb.y + bb.h / 2 - h / 2, w, h); par = 'xMidYMid meet'; }
        o.img.set('href', o.src).set('preserveAspectRatio', par)
          .set('x', f(r.x)).set('y', f(r.y)).set('width', f(r.w)).set('height', f(r.h));
        o.img.op(o.r * Math.min(1, refOp));
      });
    }

    // headline bars and button for a format frame (k: 1 feed, 2 story, 3–4 banner)
    function frameBars(k, r) {
      if (k === 1) return [hl(r.x + 18, r.y + 24, r.x + r.w * 0.55), hl(r.x + 18, r.y + 42, r.x + r.w * 0.38), null];
      if (k === 2) return [hl(r.x + r.w * 0.2, r.y + r.h * 0.09, r.x + r.w * 0.8), hl(r.x + r.w * 0.3, r.y + r.h * 0.09 + 18, r.x + r.w * 0.7), rrd(R(r.x + r.w * 0.3, r.y + r.h - 34, r.w * 0.4, 18), 9)];
      const bx = lerp(r.x + r.w * 0.44, r.x + r.w * 0.3, seg(r.w / r.h, 1.8, 4));
      const ex = r.x + r.w - 22, cy = r.y + r.h * 0.36;
      return [hl(bx, cy, ex), hl(bx, cy + Math.min(22, r.h * 0.2), lerp(bx, ex, 0.62)), rrd(R(bx, r.y + r.h * 0.62, Math.min(90, r.w * 0.24), 20), 10)];
    }

    // playhead x position (loops while the video step is held)
    function phX(t, L, still) {
      if (still) return CELL(2).x + 81;
      const x0 = 63, x1 = 937;
      if (L < 0) return x0;
      return x0 + ((L * 0.2) % 1) * (x1 - x0);
    }

    return { render, setScale };
  }

  /* ───────────────────────── I: the real outputs ─────────────────────────
     Every one of the nine steps carries a card with something our tools really made for Nara.
     Unlike F, a card does not take its drawing's own frame: it fills most of the stage (the
     drawing has finished by then and steps back behind it). Each card has a range of shapes
     it is happy in (ar: width / height); the stage box is trimmed to that range, then capped.
     Between two steps the scroll is shared exactly as in F: the outgoing card fades
     (x 0.08 to 0.14), the drawing transforms (0.14 to 0.72), then the new card develops
     (from 0.74). The develop runs on its own clock once the gate opens, so a quick scroll
     never strobes.
     Data: steps 1–3 read window.WORK_DATA (as F). Step 6 is the 15 Dec "Gentle Cleanser pump" film and
     the still it was made from (media/work-lib/). Steps 4, 5, 7, 8 and 9 read the JSON in
     <script type="application/json" class="si-extra"> inside the section (step 4: serum stills
     from the 14 Dec seasonal campaigns; the rest: H's curated copy of EXTRA.json, without the
     "named instead" list). Shapes (img = { jpg, webp?, w, h, alt }):
       "seasonal":       { date, hero: img + { tag, small?: { jpg, webp, w, h } }, col: [img + tag] }
                         (tag = "Season · ratio"; on small cards only the ratio shows)
       "mini-apps":      { date, in: { imgs: [img + tag] }, out: { hero: img, tag } }
       "rank-monitor":   { date, in: { questions: [{ th, en }] },
                           out: { brand, named, answers, assistants, sources: { citations, sites, top } } }
       "content-engine": { date, in: { topic }, out: { page: img, small: img, tag, outline: [str] } }
       "commerce-agent": { date, in: { request }, out: { headline, when, made: [{ n, what }], callsLabel, calls: [{ tool, n }] } }
     A card whose data is missing is removed, and its step shows the drawing alone (as F did). */
  const REAL = {
    0: { ar: [0.8, 1.3], maxW: 720 },
    1: { ar: [0.8, 1.45], maxW: 720 },
    2: { ar: [0.75, 1.3], maxW: 720 },
    3: { ar: [0.95, 1.45], maxW: 860 },
    4: { ar: [0.95, 1.6], maxW: 860 },
    5: { ar: [0.9, 1.45], maxW: 800 },
    6: { ar: [0.8, 1.45], maxW: 760 },
    7: { ar: [0.85, 1.45], maxW: 820 },
    8: { ar: [0.85, 1.5], maxW: 840 },
  };
  const MAXH = 800;
  // step 6: the 15 Dec Video Studio clip "Gentle Cleanser pump" (video-showcase/51, the redo of 41 that keeps
  // the stone tray; checked frame by frame: a real finger on the pump, labels intact) and the still it was made from;
  // files from tools/work-library.py
  const MH = 'media/work-h/', ML = 'media/work-lib/';
  const STILL = { webp: ML + 'batch-01-cleanser-pump-in-hand-s.webp', jpg: ML + 'batch-01-cleanser-pump-in-hand-s.webp', w: 512, h: 640 };
  const FILM = { mp4: ML + 'vid-51-gentle-cleanser-pump-stone-tray-720p.mp4', poster: ML + 'vid-51-gentle-cleanser-pump-stone-tray-poster.webp', date: '15 Dec 2026' };

  /* drawing progress from scroll progress: each drawing finishes before its card develops */
  function drawP(p) {
    if (p <= -1) return -1;
    if (p < 0) return -1 + clamp((p + 1) / 0.72);
    const k = Math.floor(p), x = p - k;
    return k + clamp((x - 0.14) / 0.58);
  }
  const GATE = [-0.26, 0.08];

  /* I, wireframe to real (15 Dec 2026): each real output starts inside the gold wireframe that
     drew it, so the sketch visibly turns into the real thing. Pictures (04 Image Studio, 05 Mini
     Apps, 06 Video Studio, 08 Content Engine) appear in their own frames of the finished drawing,
     develop there from gold to their own colours, then glide to their places in the card while
     the card's frame and words fade in around them. Cards that are mostly words (01, 02, 03, 07,
     09) open out of the drawing's main panel, edged by a gold rim. Rects are in viewBox units, as
     the drawing has them at p = k (drawP reaches k before the gate opens). The morph runs on its
     own clock (MDUR s) once the gate opens; leaving, the card fades where it is (MOUT s).
     Tiles: [selector in the card, wireframe rect, 'top' to crop from the top while in the frame]. */
  const MDUR = 2.3, MOUT = 0.25, MIN = 0.15;
  const MORPH = {
    0: { card: SHEET },
    1: { card: SHEET },
    2: { card: PSLOT(0) },
    // Lunar New Year 4:5 → the 4:5 feed frame; Lunar New Year 2:1 → the 16:9 campaign frame;
    // Christmas 1:1 → the 1:1 square; 11.11 1:1 → the 9:16 story (in si-extra "seasonal" col order)
    3: { tiles: [['.si-is-hero', SLOT[1]], ['.si-is-c:nth-child(1)', SLOT[3]], ['.si-is-c:nth-child(2)', SLOT[0]], ['.si-is-c:nth-child(3)', SLOT[2]]] },
    // before banner → "any banner" (left), after → the banner with your product (right)
    4: { tiles: [['.si-sw-b', MSLOT[4]], ['.si-sw-a', MSLOT[3]]] },
    // the still → the film cell under the playhead; the film → the upright feed phone
    5: { tiles: [['.si-vin', CELL(2)], ['.si-v', FEED[1]]] },
    6: { card: R(150, 140, 720, 690) },
    // page 1 of the draft → the WRITE box
    7: { tiles: [['.si-art-page', CSLOT(3), 'top']] },
    8: { card: R(110, 170, 780, 230) }, // the request box: the tool tiles below stay in view while they turn real
  };

  function Real(sec, steps) {
    const D = window.WORK_DATA;
    const layer = sec.querySelector('.si-real');
    const svg = sec.querySelector('.si-svg');
    if (!layer) return null;
    let X = {};
    try { const j = sec.querySelector('script.si-extra'); if (j) X = JSON.parse(j.textContent) || {}; } catch (e) { X = {}; }
    const item = (key) => (D && D.items ? D.items.find((it) => it.key === key) : null);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const nb = (s) => esc(s).replace(/ /g, '&nbsp;');
    // the dot stays with the words before it, so a line never starts with one
    const stampTxt = (by, date) => `Real output&nbsp;· Nara&nbsp;· ${by}&nbsp;· ${nb(date)}&nbsp;· unedited`;
    const pic = (im, sizes, alt, cls = '', set = '') => `<picture>${im.webp ? `<source type="image/webp" data-srcset="${esc(set ? set.webp : im.webp)}"${sizes ? ` sizes="${sizes}"` : ''}>` : ''}<img class="${cls}" data-src="${esc(im.jpg)}"${set ? ` data-srcset="${esc(set.jpg)}"${sizes ? ` sizes="${sizes}"` : ''}` : ''} alt="${esc(alt)}" width="${+im.w || ''}" height="${+im.h || ''}" loading="lazy" decoding="async"></picture>`;
    const ph = (im, cls, tag, alt) => `<div class="si-ph ${cls}">${pic(im, '', alt == null ? im.alt : alt)}${tag ? `<span class="si-tag">${esc(tag)}</span>` : ''}</div>`;
    const cards = [];

    [...layer.querySelectorAll('.si-card')].forEach((el) => {
      const k = +el.dataset.k;
      const c = { el, k, cfg: REAL[k], d: 0, o: -1, t: -1, s: -1, sc: -1, loaded: false, ok: true,
        media: el.querySelector('.si-media'), tint: el.querySelector('.si-tint'), stamp: el.querySelector('.si-stamp') };
      const it = el.dataset.item ? item(el.dataset.item) : null;
      const x = el.dataset.extra ? X[el.dataset.extra] : null;
      const f = (n) => el.querySelector(`[data-f="${n}"]`);
      if (el.classList.contains('si-c-brand')) {
        // static markup (Brand Book's learned palette, type and logo)
      } else if (el.classList.contains('si-c-voice')) {
        // copy written in the Brand Voice: the opening sentences of a generated page, as stored
        const pg = it && it.pdp.find((p) => p.lang === el.dataset.lang);
        if (!pg) c.ok = false;
        else {
          const sent = pg.para.match(/[^.!?]+[.!?]+(\s|$)/g) || [pg.para];
          f('text').innerHTML = sent.slice(0, +el.dataset.sentences || 2).join('').trim();
          f('meta').innerHTML = `${it.name} · ${pg.label.replace(/ EN$/, '')} · ${pg.langName}`;
          f('stamp').innerHTML = stampTxt(`Written by ${D.tool.pdp}`, pg.date);
        }
      } else if (el.classList.contains('si-c-pdp')) {
        const order = ['th', 'id', 'ms', 'vi', 'tl', 'en'];
        const pgs = it ? order.map((l) => it.pdp.find((p) => p.lang === l)).filter(Boolean) : [];
        if (!pgs.length) c.ok = false;
        else {
          const LANG = { th: 'Thai', id: 'Bahasa ID', ms: 'Bahasa MY', vi: 'Vietnamese', tl: 'Tagalog', en: 'English' };
          f('stamp').innerHTML = stampTxt('Made by AI PDP', pgs[0].date);
          el.querySelector('.si-mk').innerHTML = pgs.map((pg, i) => `<button type="button" aria-pressed="${i === 0}" data-i="${i}">${LANG[pg.lang]}</button>`).join('');
          el.querySelector('.si-pages').innerHTML = pgs.map((pg, i) => {
            const bl = pg.bullets.slice(0, 4).map(([a, b]) => `<li>${b ? `<b>${a}</b> ${b}` : a}</li>`).join('');
            return `<article class="si-pdp${i === 0 ? ' is-on' : ''}" lang="${pg.lang}"><p class="si-k" lang="en">${pg.label.replace(/ EN$/, '')} · excerpt</p><h5>${pg.title}</h5><ul>${bl}</ul></article>`;
          }).join('');
          c.pdp = { i: 0, t: 0, user: false, btns: [...el.querySelectorAll('.si-mk button')], pages: [...el.querySelectorAll('.si-pdp')] };
          c.pdp.btns.forEach((b) => b.addEventListener('click', () => { c.pdp.user = true; pdpShow(c, +b.dataset.i); }));
        }
      } else if (el.classList.contains('si-c-img')) {
        // the serum as Image Studio made it for three seasons: one large still, three smaller ones in a
        // column, each tagged "season · ratio". The shapes come from each image's w × h, so the
        // layout (CSS --a, --s, --n1) holds for any mix of ratios.
        const hero = x && x.hero;
        const col = (x && x.col || []).filter((im) => im && im.w && im.h);
        if (!hero || !hero.w || !hero.h || !col.length) c.ok = false;
        else {
          // the ratio stays on the smallest cards, where the season is dropped
          const tag = (t) => { const i = String(t || '').lastIndexOf(' · '); return t ? (i < 0 ? esc(t) : `<span class="si-tag-s">${esc(t.slice(0, i + 3))}</span>${esc(t.slice(i + 3))}`) : ''; };
          const ar = (im) => `aspect-ratio:${+im.w} / ${+im.h}`;
          const hs = hero.small && hero.small.webp ? { webp: `${hero.small.webp} ${hero.small.w}w, ${hero.webp} ${hero.w}w`, jpg: `${hero.small.jpg} ${hero.small.w}w, ${hero.jpg} ${hero.w}w` } : '';
          const is = el.querySelector('.si-is');
          is.style.setProperty('--a', (hero.w / hero.h).toFixed(4));
          is.style.setProperty('--s', col.reduce((s, im) => s + im.h / im.w, 0).toFixed(4));
          is.style.setProperty('--n1', col.length - 1);
          is.innerHTML =
            `<div class="si-ph si-is-hero">${pic(hero, '(min-width: 900px) 560px, 62vw', hero.alt, '', hs)}${hero.tag ? `<span class="si-tag">${tag(hero.tag)}</span>` : ''}</div>`
            + `<div class="si-is-col">${col.map((im) => `<div class="si-ph si-is-c" style="${ar(im)}">${pic(im, '', im.alt)}${im.tag ? `<span class="si-tag">${tag(im.tag)}</span>` : ''}</div>`).join('')}</div>`;
          f('stamp').innerHTML = stampTxt(`Made by ${(D && D.tool && D.tool.image) || 'AI Image Studio'}`, x.date);
        }
      } else if (el.classList.contains('si-c-swap')) {
        // Product Swap: the 12.12 serum banner and the Sun Fluid (small) → the swapped banner (large)
        const ins = x && x.in && x.in.imgs || [];
        const out = x && x.out;
        if (!out || !out.hero || !ins[0]) c.ok = false;
        else {
          el.querySelector('.si-sw').innerHTML =
            `<div class="si-sw-in">${ph(ins[0], 'si-sw-b', ins[0].tag)}${ins[1] ? `<span class="si-plus" aria-hidden="true">+</span>${ph(ins[1], 'si-sw-p', ins[1].tag)}` : ''}</div>`
            + '<span class="si-sw-arrow" aria-hidden="true"></span>'
            + ph(out.hero, 'si-sw-a', out.tag);
          f('stamp').innerHTML = stampTxt('Made by Mini Apps', x.date);
        }
      } else if (el.classList.contains('si-c-vid')) {
        // the serum film (H's), with the still it was made from
        c.video = el.querySelector('video');
        c.video.dataset.poster = FILM.poster;
        c.video.dataset.src = FILM.mp4;
        f('still').innerHTML = `${pic(STILL, '', 'The Gentle Cleanser still the film was made from')}<span class="si-tag">One still</span>`;
        c.vbtn = el.querySelector('.si-vbtn');
        c.vstate = { want: false, user: null, src: false };
        c.vbtn.addEventListener('click', () => {
          const playing = !c.video.paused;
          c.vstate.user = playing ? 'pause' : 'play';
          if (playing) c.video.pause(); else { loadVideo(c); c.video.play().catch(() => {}); }
        });
        const sync = () => { const on = !c.video.paused; el.classList.toggle('is-playing', on); c.vbtn.setAttribute('aria-label', on ? 'Pause video' : 'Play video'); };
        c.video.addEventListener('play', sync); c.video.addEventListener('pause', sync);
        f('stamp').innerHTML = stampTxt(`Made by ${(D && D.tool && D.tool.video) || 'AI Video Studio'}`, FILM.date);
      } else if (el.classList.contains('si-c-rank')) {
        // the first check: how often Nara was named, and what the answers cited
        const o = x && x.out;
        const q = x && x.in && x.in.questions && x.in.questions[0];
        if (!o || o.named == null || !o.answers) c.ok = false;
        else {
          const s = o.sources;
          const n = (v) => Number(v).toLocaleString('en-US');
          el.querySelector('.si-rk').innerHTML =
            (q ? `<div class="si-rk-qb"><p class="si-k">A question shoppers ask</p><p class="si-rk-q" lang="th">${esc(q.th)}</p><p class="si-rk-qe">“${esc(q.en)}”</p></div>` : '')
            + `<div class="si-rk-hit"><span class="si-rk-n">${n(o.named)}</span><p class="si-rk-l">times ${esc(o.brand)} was named in ${n(o.answers)} answers from ${n(o.assistants)} AI assistants</p></div>`
            + (s ? `<p class="si-rk-src"><span class="si-rk-sk">Sources they cited:</span> ${n(s.citations)} citations from ${n(s.sites)} sites · ${(s.top || []).map(esc).join(', ')}</p>` : '');
          f('stamp').innerHTML = stampTxt('Made by AI Rank Monitor', x.date);
        }
      } else if (el.classList.contains('si-c-art')) {
        // page 1 of the draft, and its outline where there is room
        const o = x && x.out;
        if (!o || !o.page) c.ok = false;
        else {
          const set = o.small && o.small.webp ? { webp: `${o.small.webp} ${o.small.w}w, ${o.page.webp} ${o.page.w}w`, jpg: `${o.small.jpg} ${o.small.w}w, ${o.page.jpg} ${o.page.w}w` } : '';
          const sizes = '(min-width: 900px) 480px, 70vw';
          el.querySelector('.si-art').innerHTML =
            `<div class="si-ph si-art-page">${pic(o.page, sizes, o.page.alt, '', set)}${o.tag ? `<span class="si-tag">${esc(o.tag)}</span>` : ''}</div>`
            + `<div class="si-art-side">${x.in && x.in.topic ? `<p class="si-k">Topic</p><p class="si-art-topic">${esc(x.in.topic)}</p>` : ''}`
            + `${(o.outline || []).length ? `<p class="si-k">Outline</p><ol class="si-art-ol">${o.outline.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>` : ''}</div>`;
          f('stamp').innerHTML = stampTxt('Made by Content Engine', x.date);
        }
      } else if (el.classList.contains('si-c-agent')) {
        // the run record: the request in short, how long, what came back, the tools it called
        const o = x && x.out;
        if (!o || !o.headline) c.ok = false;
        else {
          el.querySelector('.si-ag').innerHTML =
            `<div class="si-ag-main">${x.in && x.in.request ? `<p class="si-k">The request, in short</p><p class="si-ag-req">“${esc(x.in.request)}”</p>` : ''}`
            + `<p class="si-ag-h">${esc(o.headline)}</p>${o.when ? `<p class="si-ag-when">${esc(o.when)}</p>` : ''}`
            + `${(o.made || []).length ? `<ul class="si-ag-made" aria-label="What it made">${o.made.map((m) => `<li><b>${esc(m.n)}</b> ${esc(m.what)}</li>`).join('')}</ul>` : ''}</div>`
            + `${(o.calls || []).length ? `<div class="si-ag-calls"><p class="si-k">${esc(o.callsLabel || 'Tools it ran')}</p><ol>${o.calls.map((t) => `<li><code>${esc(t.tool)}</code><span>${esc(t.n)}</span></li>`).join('')}</ol></div>` : ''}`;
          f('stamp').innerHTML = stampTxt('Made by AI Commerce Agent', x.date);
        }
      }
      if (!c.ok) { el.remove(); return; }
      cards.push(c);
    });
    // each step with a card: its still host knows, for the reduced-motion view
    cards.forEach((c) => { const s = steps[c.k]; if (s) s.classList.add('si-has-real'); });

    // wireframe to real: a gold rim for word cards, a flying copy of each picture for picture cards
    const aside = (cls) => { const e = document.createElement('span'); e.className = cls; e.setAttribute('aria-hidden', 'true'); layer.appendChild(e); return e; };
    cards.forEach((c) => {
      const M = MORPH[c.k];
      if (!M) return;
      c.m = { card: M.card || null, tiles: [] };
      c.v = 0;
      if (M.card) { c.rim = aside('si-rim'); c.el.classList.add('si-mc'); return; }
      (M.tiles || []).forEach(([sel, A, al]) => {
        const el = c.el.querySelector(sel);
        if (!el) return;
        const fly = aside('si-fly' + (al === 'top' ? ' si-fly-top' : ''));
        fly.innerHTML = '<img alt="" decoding="async"><i></i>';
        c.m.tiles.push({ el, A, fly, img: fly.firstChild, tn: fly.lastChild });
      });
      if (c.m.tiles.length) c.el.classList.add('si-mt'); else c.m = null;
    });

    function pdpShow(c, i) {
      const P = c.pdp;
      P.i = i; P.t = 0;
      P.btns.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      P.pages.forEach((pg, n) => pg.classList.toggle('is-on', n === i));
    }
    function load(c) {
      if (c.loaded) return;
      c.loaded = true;
      c.el.querySelectorAll('[data-srcset]').forEach((e) => { e.srcset = e.dataset.srcset; e.removeAttribute('data-srcset'); });
      c.el.querySelectorAll('img[data-src]').forEach((e) => { e.src = e.dataset.src; e.removeAttribute('data-src'); });
      if (c.video && c.video.dataset.poster) { c.video.poster = c.video.dataset.poster; delete c.video.dataset.poster; }
    }
    function loadVideo(c) {
      if (!c.video || c.vstate.src) return;
      c.vstate.src = true;
      load(c);
      const s = document.createElement('source');
      s.src = c.video.dataset.src; s.type = 'video/mp4';
      c.video.appendChild(s);
      c.video.load();
    }

    /* place each card in a box (the live stage, or a still host): most of the box, trimmed to
       the card's shape range, capped at maxW × MAXH, centred */
    function place(c, W, H) {
      const { ar, maxW } = c.cfg;
      const pad = W >= 600 ? Math.round(Math.min(W, H) * 0.02) : 2;
      const w0 = W - 2 * pad, h0 = H - 2 * pad;
      let w = w0, h = h0;
      if (w / h > ar[1]) w = h * ar[1]; else if (w / h < ar[0]) h = w / ar[0];
      w = Math.min(w, maxW); h = Math.min(h, MAXH);
      const r = R((W - w) / 2, pad + (h0 - h) / 2, w, h);
      const st = c.el.style;
      st.left = r.x.toFixed(1) + 'px'; st.top = r.y.toFixed(1) + 'px';
      st.width = r.w.toFixed(1) + 'px'; st.height = r.h.toFixed(1) + 'px';
      c.el.classList.toggle('si-fit', r.w >= 480 && r.h >= 420);
      c.F = r;
    }
    let LW = 0, LH = 0;
    // a rect in the drawing's viewBox units → px in the layer (the svg's box, preserveAspectRatio meet)
    function toPx(A) {
      const m = Math.min(LW, LH) / 1000, ox = (LW - 1000 * m) / 2, oy = (LH - 1000 * m) / 2;
      return R(ox + A.x * m, oy + A.y * m, A.w * m, A.h * m);
    }
    function layout() {
      const W = layer.clientWidth, H = layer.clientHeight;
      if (!W || !H) return;
      LW = W; LH = H;
      cards.forEach((c) => { if (c.el.parentNode === layer) place(c, W, H); });
    }

    const set = (e, k, v, c, key) => { if (c[key] !== v) { c[key] = v; e.style[k] = v; } };
    const put = (e, k, v) => { const m = e.siS || (e.siS = {}); if (m[k] !== v) { m[k] = v; e.style[k] = v; } };
    const n3 = (v) => (Math.round(v * 1000) / 1000).toString();
    const px = (v) => v.toFixed(1) + 'px';
    const box = (e, r) => { put(e, 'left', px(r.x)); put(e, 'top', px(r.y)); put(e, 'width', px(r.w)); put(e, 'height', px(r.h)); };
    const flySrc = (t) => {
      const im = t.el.querySelector('img');
      if (im) return im.currentSrc || im.src || '';
      const v = t.el.querySelector('video');
      return v ? v.poster || FILM.poster : '';
    };

    /* the morph, d 0 → 1 on its clock, v the leave fade:
       0 – 0.18 the real thing appears inside its wireframe, gold-toned;
       0.06 – 0.42 it develops in the frame, most of the gold clearing;
       0.45 – 0.88 it glides to its place in the card, the last of the gold clearing by 0.92;
       0.5 – 0.9 the card's frame and words fade in (picture cards); 0.8 – 1 the stamp. */
    function mpaint(c, d, v) {
      const M = c.m;
      const a = es(d, 0, 0.18) * v;
      const tn = d < 0.45 ? 1 - 0.62 * es(d, 0.06, 0.42) : 0.38 * (1 - es(d, 0.5, 0.92));
      const g = es(d, 0.45, 0.88);
      const flying = a > 0.002 && g < 1;
      // read every rect before writing anything (one layout per frame)
      let L = null, rs = null;
      if (flying && !M.card) { L = layer.getBoundingClientRect(); rs = M.tiles.map((t) => t.el.getBoundingClientRect()); }
      if (c.stamp) put(c.stamp, 'opacity', n3(es(d, 0.8, 1)));
      if (c.tint) put(c.tint, 'opacity', n3(tn));
      if (M.card) {
        // word cards wait in their panel until the outlines around them have turned real
        const a = es(d, 0.3, 0.46) * v, g = es(d, 0.46, 0.88);
        const flying = a > 0.002 && g < 1;
        put(c.el, 'opacity', n3(a));
        put(c.el, 'visibility', a > 0.002 ? 'visible' : 'hidden');
        const F = c.F;
        if (!flying || !F || !LW) {
          put(c.el, 'transform', ''); put(c.el, 'clipPath', '');
          put(c.rim, 'visibility', 'hidden');
          return;
        }
        // the card is scaled to cover the window V and clipped to it; V runs from the panel to the card
        const V = lr(toPx(M.card), F, g);
        const s = Math.max(V.w / F.w, V.h / F.h);
        const x0 = V.x + (V.w - F.w * s) / 2, y0 = V.y + (V.h - F.h * s) / 2;
        put(c.el, 'transform', `translate(${px(x0 - F.x)}, ${px(y0 - F.y)}) scale(${s.toFixed(4)})`);
        const ins = [V.y - y0, x0 + F.w * s - V.x - V.w, y0 + F.h * s - V.y - V.h, V.x - x0].map((n) => px(Math.max(0, n / s)));
        put(c.el, 'clipPath', `inset(${ins.join(' ')} round ${px(8 / s)})`);
        put(c.rim, 'visibility', 'visible');
        put(c.rim, 'opacity', n3(a * (1 - es(d, 0.8, 0.88))));
        box(c.rim, V);
        return;
      }
      // picture cards: the card's frame and words fade in; the pictures fly
      const ch = es(d, 0.5, 0.9) * v;
      put(c.el, 'opacity', n3(ch));
      put(c.el, 'visibility', ch > 0.002 ? 'visible' : 'hidden');
      c.el.classList.toggle('si-landed', g >= 1);
      M.tiles.forEach((t, i) => {
        put(t.el, 'visibility', g >= 1 ? '' : 'hidden');
        put(t.fly, 'visibility', flying ? 'visible' : 'hidden');
        if (!flying) return;
        const r = rs[i];
        const V = lr(toPx(t.A), R(r.left - L.left, r.top - L.top, r.width, r.height), g);
        const src = flySrc(t);
        if (src && t.img.getAttribute('src') !== src) t.img.setAttribute('src', src);
        put(t.fly, 'opacity', n3(a));
        put(t.tn, 'opacity', n3(tn));
        box(t.fly, V);
      });
    }

    function paint(c, d) {
      if (c.m) { mpaint(c, d, 1); return; }
      const o = ease(clamp(d / 0.6));
      const vis = o > 0.002;
      const op = vis ? (Math.round(o * 500) / 500).toString() : '0';
      set(c.el, 'opacity', op, c, 'o');
      set(c.el, 'visibility', vis ? 'visible' : 'hidden', c, 'v');
      // a darkroom develop: the picture comes up gold-toned, then clears to its own colours
      const t = 1 - ease(clamp((d - 0.22) / 0.68));
      if (c.tint) set(c.tint, 'opacity', (Math.round(t * 500) / 500).toString(), c, 't');
      if (c.stamp) set(c.stamp, 'opacity', (Math.round(ease(clamp((d - 0.72) / 0.28)) * 500) / 500).toString(), c, 's');
      const sc = 0.986 + 0.014 * ease(clamp(d / 0.85));
      set(c.el, 'transform', sc >= 0.9999 ? '' : `scale(${sc.toFixed(4)})`, c, 'sc');
    }

    let svgO = -1;
    function update(p, dt, visible) {
      let dim = 0;
      cards.forEach((c) => {
        const x = p - c.k;
        const gate = x > GATE[0] && x < GATE[1] ? 1 : 0;
        if (p > c.k - 1.6) load(c);
        if (c.m) {
          // wireframe to real: forward on its own clock while the gate is open; leaving, fade where it is
          if (gate) { c.v = Math.min(1, c.v + dt / MIN); c.d = Math.min(1, c.d + dt / MDUR); }
          else if (c.d > 0) { c.v = Math.max(0, c.v - dt / MOUT); if (c.v === 0) c.d = 0; }
          mpaint(c, c.d, c.v);
          dim = Math.max(dim, es(c.d, 0.42, 0.85) * c.v);
        } else {
          const rate = gate > c.d ? 2.3 : 7;
          c.d += (gate - c.d) * (1 - Math.exp(-dt * rate));
          if (Math.abs(gate - c.d) < 0.002) c.d = gate;
          paint(c, c.d);
          dim = Math.max(dim, ease(c.d));
        }
        if (c.pdp) {
          // a slow swap through the three languages while the page is held, until a visitor picks one
          if (c.d > 0.98 && visible && !c.pdp.user) { c.pdp.t += dt; if (c.pdp.t > 5.5) pdpShow(c, (c.pdp.i + 1) % c.pdp.pages.length); }
          else if (c.d === 0 && !c.pdp.user && c.pdp.i !== 0) pdpShow(c, 0);
        }
        if (c.video) {
          if (visible && p > c.k - 1.4) loadVideo(c);
          const want = visible && c.d > (c.m ? 0.88 : 0.45) && (c.v == null || c.v > 0.5);
          if (!want) c.vstate.user = null;
          if (want && c.vstate.user !== 'pause' && c.video.paused) { loadVideo(c); c.video.play().catch(() => {}); }
          if (!want && !c.video.paused) c.video.pause();
        }
      });
      // the drawing steps back while a real output is up
      const so = Math.round((1 - 0.64 * dim) * 500) / 500;
      if (so !== svgO) { svgO = so; svg.style.opacity = so; sec.classList.toggle('si-real-up', dim > 0.3); }
      // how far the drawing should have turned real, and for which step: the outlines turn real
      // while the outputs develop in their frames (d 0.02 – 0.36), and go back as the card leaves
      let rv = null;
      cards.forEach((c) => { if (!c.m) return; const r = es(c.d, 0.02, 0.36) * c.v; if (r > 0 && (!rv || r > rv.r)) rv = { k: c.k, r }; });
      return rv;
    }
    function pause() { cards.forEach((c) => { if (c.video && !c.video.paused) c.video.pause(); }); }

    /* reduced motion: each card sits finished over its own still drawing; nothing plays by itself */
    function toStills(on) {
      cards.forEach((c) => {
        const host = on ? steps[c.k] && steps[c.k].querySelector('.si-still') : layer;
        if (host && c.el.parentNode !== host) host.appendChild(c.el);
        if (on) { load(c); c.d = 1; c.v = 1; paint(c, 1); } else { c.d = 0; c.v = 0; paint(c, 0); }
        if (c.video && on && !c.video.paused) c.video.pause();
      });
      if (!on) layout();
    }
    function layoutStills() {
      cards.forEach((c) => { const h = c.el.parentNode; if (h !== layer && h.clientWidth) place(c, h.clientWidth, h.clientHeight); });
    }

    return { layout, update, pause, toStills, layoutStills };
  }

  /* ───────────────────────── controller ───────────────────────── */
  function init(sec) {
    const rmQ = matchMedia('(prefers-reduced-motion: reduce)');
    const deskQ = matchMedia('(min-width: 900px)');
    const steps = [...sec.querySelectorAll('.si-step')];
    const copies = steps.map((s) => s.querySelector('.si-copy'));
    const last = steps.length - 1;
    // groups: each step names its group (data-g); a group button jumps to its first step
    const grpOf = steps.map((s) => +s.dataset.g || 0);
    const gBtns = [...sec.querySelectorAll('.si-grp')];
    const groups = gBtns.map((b, g) => {
      const first = grpOf.indexOf(g);
      const count = grpOf.filter((v) => v === g).length;
      const ticks = [...b.querySelectorAll('.si-tick')];
      return { b, first, count, ticks, fill: b.querySelector('.si-grp-fill'), fv: -1 };
    });
    const hint = sec.querySelector('.si-hint');
    const stage = sec.querySelector('.si-stage');
    const svg = sec.querySelector('.si-svg');
    let scene = null, stills = [];
    const real = Real(sec, steps);
    let centers = [], focus = 0, pT = -1, pS = -1, active = -1, raf = 0, lastTs = 0, visible = false, mode = '';
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / 1000;

    function navH() { return parseFloat(getComputedStyle(sec).getPropertyValue('--nav-h')) || 56; }
    function measure() {
      if (sec.hidden || !sec.offsetParent) return;
      const vh = window.innerHeight, nh = navH();
      const sy = window.scrollY;
      centers = copies.map((c) => { const r = c.getBoundingClientRect(); return r.top + sy + r.height / 2; });
      if (mode === 'still') {
        // the sticky group rail is the only pinned thing: focus on the middle of the rest
        const sb = nh + stage.getBoundingClientRect().height;
        focus = sb + (vh - sb) / 2;
        stills.forEach(({ sc, el, k }) => { const r = el.getBoundingClientRect(); if (r.width) { sc.setScale(Math.min(r.width, r.height) / 1000); sc.render(k, 0, { still: true, real: { k, r: 1 } }); } });
        if (real) real.layoutStills();
        stillActive();
        headFade();
        return;
      }
      if (deskQ.matches) focus = nh + (vh - nh) / 2;
      else {
        const sb = nh + stage.getBoundingClientRect().height, room = vh - sb;
        focus = sb + room / 2;
        // I: on short phones a step's words can be taller than the room under the stage; then
        // the step settles with its top just below the stage, not centred, so its heading shows
        centers = copies.map((c, k) => { const q = c.getBoundingClientRect(); return q.height > room - 48 ? q.top + sy + room / 2 - 24 : centers[k]; });
      }
      const r = svg.getBoundingClientRect();
      if (r.width && scene) scene.setScale(Math.min(r.width, r.height) / 1000);
      if (real) real.layout();
      target();
      kick();
    }
    // the pinned heading: shown while step 1 is read, fading out over the first morph (20–55 % of the way to step 2)
    const head = sec.querySelector('.si-head');
    let headO = -1, headPin = null;
    function headFade() {
      if (!head) return;
      const live = mode === 'live';
      // stuck = sitting at its sticky top while the track slides up underneath
      const pin = live && head.getBoundingClientRect().top <= parseFloat(getComputedStyle(head).top) + 1
        && head.nextElementSibling.getBoundingClientRect().top < head.getBoundingClientRect().bottom;
      const o = live ? 1 - clamp((pT - 0.2) / 0.35) : 1;
      const q = Math.round(o * 100) / 100;
      if (q !== headO) { headO = q; head.style.setProperty('--si-head-o', q); head.style.setProperty('--si-band-o', Math.min(1, q * 2.5)); head.classList.toggle('si-gone', q === 0); }
      if (pin !== headPin) { headPin = pin; head.classList.toggle('si-pinned', pin); }
    }
    function target() {
      if (!centers.length) return;
      const y = window.scrollY + focus, c = centers, n = c.length;
      let p;
      if (y <= c[0]) p = Math.max(-1, (y - c[0]) / (c[1] - c[0]));
      else if (y >= c[n - 1]) p = n - 1;
      else { let k = 0; while (k < n - 2 && y >= c[k + 1]) k++; p = k + (y - c[k]) / (c[k + 1] - c[k]); }
      pT = p;
      headFade();
    }
    function setActive(k) {
      if (k === active) return;
      active = k;
      const g = grpOf[k];
      steps.forEach((s, i) => s.classList.toggle('is-active', i === k));
      // the active step's real card (the Brand Voice card strikes Nara's banned words as it lands)
      sec.querySelectorAll('.si-card').forEach((c) => c.classList.toggle('is-here', +c.dataset.k === k));
      groups.forEach((G, i) => {
        G.b.classList.toggle('is-active', i === g);
        if (i === g) G.b.setAttribute('aria-current', 'true'); else G.b.removeAttribute('aria-current');
        G.ticks.forEach((t, n) => t.classList.toggle('is-on', G.first + n === k));
      });
      if (g > 0 && hint) hint.classList.add('is-gone');
    }
    // the fill in each group's track reaches a product's tick when that product is centred
    function setFill(p) {
      groups.forEach((G) => {
        const v = clamp((p - G.first + 0.5) / G.count);
        const q = Math.round(v * 1000) / 1000;
        if (q !== G.fv) { G.fv = q; G.fill.style.setProperty('--si-fill', q); }
      });
    }
    function stillActive() {
      if (!centers.length) return;
      const y = window.scrollY + focus;
      let k = 0;
      for (let i = 1; i < centers.length; i++) if (y >= (centers[i - 1] + centers[i]) / 2) k = i;
      setActive(k);
      setFill(k);
    }
    function frame(ts) {
      raf = 0;
      const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
      lastTs = ts;
      const k = 1 - Math.exp(-dt * 7.5);
      pS += (pT - pS) * k;
      if (Math.abs(pT - pS) < 0.0004) pS = pT;
      const near = Math.round(pS);
      const settled = Math.abs(pS - near) < 0.02 && Math.abs(pT - pS) < 0.01 && near >= 0 ? near : null;
      const rv = real ? real.update(pS, dt, visible) : null;
      scene.render(drawP(pS), now(), { settled, real: rv });
      setActive(clamp(Math.round(pS), 0, last));
      setFill(pS);
      if (visible) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && visible && mode === 'live') { lastTs = 0; raf = requestAnimationFrame(frame); } }

    function build() {
      cancelAnimationFrame(raf); raf = 0;
      stills.forEach(({ el }) => el.remove());
      stills = [];
      active = -1;
      if (rmQ.matches) {
        mode = 'still';
        scene = null;
        svg.textContent = '';
        steps.forEach((s, k) => {
          const host = s.querySelector('.si-still');
          const el = document.createElementNS(NS, 'svg');
          el.setAttribute('viewBox', '0 0 1000 1000');
          el.setAttribute('class', 'si-svg-still');
          el.setAttribute('aria-hidden', 'true');
          host.appendChild(el);
          stills.push({ sc: Scene(el), el, k });
        });
        steps.forEach((s) => s.classList.add('is-lit'));
        if (real) real.toStills(true);
      } else {
        mode = 'live';
        scene = Scene(svg);
        steps.forEach((s) => s.classList.remove('is-lit'));
        if (real) real.toStills(false);
      }
      measure();
    }

    groups.forEach((G) => G.b.addEventListener('click', () => {
      if (!centers.length) measure();
      if (hint) hint.classList.add('is-gone');
      const top = centers[G.first] - focus;
      window.scrollTo({ top, behavior: rmQ.matches ? 'auto' : 'smooth' });
    }));
    const io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (visible) { measure(); kick(); } else if (real) real.pause();
    }, { rootMargin: '200px 0px' });
    io.observe(sec);
    window.addEventListener('scroll', () => {
      if (mode === 'live') { target(); kick(); } else if (mode === 'still') stillActive();
    }, { passive: true });
    let rt = 0;
    const onResize = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(measure); };
    window.addEventListener('resize', onResize);
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(sec);
    sec.addEventListener('sc:show', () => { measure(); kick(); });
    (rmQ.addEventListener ? rmQ.addEventListener('change', build) : rmQ.addListener(build));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener('load', measure);
    sec.classList.add('si-js');
    build();
    pS = pT;

    window.SC_I = {
      get progress() { return pS; },
      measure,
      // scroll position at which step k is centred (k may be fractional)
      top(k) { if (!centers.length) measure(); const i = Math.floor(clamp(k, 0, last - 0.001)), fr = k - i; return lerp(centers[i], centers[Math.min(last, i + 1)], fr) - focus; },
    };
  }

  const sec = document.getElementById('slow-motion-clear');
  if (sec) init(sec);
}
