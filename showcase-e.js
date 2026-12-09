/* Showcase E · The deck.
   Six gold-foil cards, one per product. Two layouts, picked from the viewport:
   - fan (wide and tall screens): the cards fan out on a dark table. A card is laid out at its
     open size and scaled down into the fan, so when it lifts to the centre and turns over it
     is already sharp. Hover lifts and tilts a card and sweeps light across its foil.
   - row (everything else): one swipe row with native scroll-snap; the centred card turns over
     in place.
   The back of each card carries a short gold-line drawing of the idea. Its default state is
   the finished drawing; .se-arm puts it at its start, .se-play runs it once after the flip.
   Reduced motion: no tilt, no sweeps, faces swap at once, drawings shown finished. */
{
  const root = document.getElementById('the-deck');
  const NS = 'http://www.w3.org/2000/svg';

  if (root) {
    const AR = 0.625;
    const FLIP = 950;
    /* sample palette for "your brand" (drawing content, not site styling) */
    const SW = ['#F4EEE4', '#E4D8C6', '#C9B29A', '#B9C2AE', '#B39363'];

    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const f1 = (n) => Math.round(n * 10) / 10;

    /* ---------------- SVG kit ---------------- */
    const S = (tag, a, p) => {
      const e = document.createElementNS(NS, tag);
      if (a) for (const k in a) e.setAttribute(k, a[k]);
      if (p) p.appendChild(e);
      return e;
    };
    const rr = (x, y, w, h, r) => {
      const q = Math.min(r, w / 2, h / 2);
      return `M${f1(x + q)} ${f1(y)}H${f1(x + w - q)}A${q} ${q} 0 0 1 ${f1(x + w)} ${f1(y + q)}V${f1(y + h - q)}A${q} ${q} 0 0 1 ${f1(x + w - q)} ${f1(y + h)}H${f1(x + q)}A${q} ${q} 0 0 1 ${f1(x)} ${f1(y + h - q)}V${f1(y + q)}A${q} ${q} 0 0 1 ${f1(x + q)} ${f1(y)}Z`;
    };
    const star = (cx, cy, r) => {
      const k = r * 0.16;
      return `M${cx} ${cy - r}C${cx + k} ${cy - k} ${cx + k} ${cy - k} ${cx + r} ${cy}C${cx + k} ${cy + k} ${cx + k} ${cy + k} ${cx} ${cy + r}C${cx - k} ${cy + k} ${cx - k} ${cy + k} ${cx - r} ${cy}C${cx - k} ${cy - k} ${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
    };
    const time = (e, dl, du) => {
      if (dl != null) e.style.setProperty('--dl', `${dl}s`);
      if (du != null) e.style.setProperty('--du', `${du}s`);
      return e;
    };
    /* a stroked path; draws on unless draw === false; optional glow copy and a glint along it */
    const P = (p, d, o = {}) => {
      const draw = o.draw !== false;
      if (o.glow) time(S('path', { d, class: `se-gl${draw ? ' se-d' : ''}`, pathLength: 1 }, p), o.dl, o.du);
      const e = time(S('path', { d, class: `${o.c || 'se-ln'}${draw ? ' se-d' : ''}`, pathLength: 1 }, p), o.dl, o.du);
      if (o.glint != null) time(S('path', { d, class: 'se-g', pathLength: 1 }, p), o.glint, o.gd || 1.3);
      return e;
    };
    const G = (p, cls) => S('g', cls ? { class: cls } : null, p);
    const fade = (e, dl, du) => { e.classList.add('se-f'); return time(e, dl, du); };
    const move = (e, dl, du, x0, y0, s0 = 1, o0 = 0, ez) => {
      e.classList.add('se-m');
      e.style.setProperty('--x0', `${f1(x0)}px`);
      e.style.setProperty('--y0', `${f1(y0)}px`);
      e.style.setProperty('--s0', s0);
      e.style.setProperty('--o0', o0);
      if (ez) e.style.setProperty('--ez', ez);
      return time(e, dl, du);
    };
    const T = (p, x, y, str, cls, size, a = {}) => {
      const t = S('text', Object.assign({ x, y, class: `se-tx ${cls || ''}`, 'font-size': size }, a), p);
      t.textContent = str;
      return t;
    };
    /* the serum bottle, by centre x, base y and height */
    const bottle = (p, cx, by, h, o = {}) => {
      const capW = 0.28 * h, capH = 0.25 * h, bW = 0.46 * h, top = by - h;
      const bt = top + capH + 0.04 * h;
      P(p, rr(cx - capW / 2, top, capW, capH, 0.04 * h), o);
      P(p, rr(cx - bW / 2, bt, bW, by - bt, 0.1 * h), o);
      P(p, rr(cx - 0.17 * h, bt + (by - bt) * 0.34, 0.34 * h, 0.24 * h, 0.02 * h), Object.assign({}, o, { c: 'se-ln se-dm', glow: false }));
    };
    const svgFor = (host) => {
      const sv = S('svg', { viewBox: '0 0 300 170', preserveAspectRatio: 'xMidYMid meet', focusable: 'false' });
      host.appendChild(sv);
      return sv;
    };

    /* ---------------- The six back drawings (viewBox 300 × 170) ---------------- */
    const ART = {
      /* a bottle; its colours, type, logo and tone words lift out into a brand sheet */
      brand(sv) {
        bottle(G(sv), 52, 148, 106, { dl: 0, du: 0.75, glow: true });
        P(sv, 'M82 96C100 96 106 86 124 86', { c: 'se-ln se-dm', dl: 0.75, du: 0.5 });
        P(sv, rr(128, 12, 162, 146, 7), { dl: 0.35, du: 0.9, glow: true, glint: 2.5, gd: 1.5 });
        P(sv, 'M140 60H278M140 116H278', { c: 'se-ln se-dm', dl: 0.9, du: 0.6 });
        T(fade(G(sv), 0.9, 0.5), 140, 30, 'COLOURS', 'se-tx', 9);
        const sx = [151, 178, 205, 232, 259];
        SW.forEach((col, k) => {
          const g = move(G(sv), 1.0 + k * 0.08, 0.9, 52 - sx[k], 104 - 44, 0.3);
          S('circle', { cx: sx[k], cy: 44, r: 9.5, fill: col }, g);
          S('circle', { cx: sx[k], cy: 44, r: 9.5, class: 'se-ln se-dm' }, g);
        });
        const ty = move(G(sv), 1.45, 0.9, 52 - 168, 104 - 88, 0.35);
        T(ty, 140, 100, 'Aa', 'se-tx-d', 34);
        P(ty, 'M186 80H222M186 89H214M186 98H218', { c: 'se-ln se-dm', draw: false });
        const lg = move(G(sv), 1.6, 0.9, 52 - 256, 104 - 88, 0.35);
        P(lg, 'M256 72.5A15.5 15.5 0 1 1 255.9 72.5Z', { draw: false, c: 'se-ln se-hi' });
        P(lg, 'M256 78C262 83 262 93 256 98C250 93 250 83 256 78ZM256 84V98', { draw: false });
        const words = [['calm', 140, 42], ['clear', 188, 46], ['warm', 240, 44]];
        words.forEach(([w, x, ww], k) => {
          const g = move(G(sv), 1.78 + k * 0.1, 0.9, 52 - (x + ww / 2), 104 - 137, 0.35);
          P(g, rr(x, 127, ww, 20, 10), { draw: false, c: 'se-ln se-dm' });
          T(g, x + ww / 2, 141, w, 'se-tx', 11, { 'text-anchor': 'middle' });
        });
      },

      /* one page splits into five pages, one per market */
      pdp(sv) {
        const src = G(sv);
        P(src, rr(10, 28, 88, 114, 5), { dl: 0, du: 0.7, glow: true });
        P(src, rr(21, 40, 30, 30, 3), { dl: 0.2, du: 0.5 });
        bottle(src, 36, 66, 22, { dl: 0.3, du: 0.5 });
        P(src, 'M58 45H87M58 53H80M21 84H87M21 94H87M21 104H87M21 114H70', { c: 'se-ln se-dm', dl: 0.35, du: 0.6 });
        P(src, 'M21 126H54', { dl: 0.5, du: 0.4 });
        const tags = [['EN', 'your site'], ['TH', 'Lazada'], ['VI', 'Shopee'], ['ID', 'Tokopedia'], ['MS', 'Lazada']];
        tags.forEach(([code, where], k) => {
          const y = 10 + k * 31, yc = y + 14;
          P(sv, `M98 85C116 85 112 ${yc} 128 ${yc}`, { c: 'se-ln se-dm', dl: 0.95 + k * 0.15, du: 0.55, glint: 2.45 + k * 0.08, gd: 0.9 });
          const pg = move(G(sv), 0.9 + k * 0.15, 1.05, 54 - 143, 85 - yc, 3.6, 0);
          P(pg, rr(132, y, 22, 28, 2.5), { draw: false, c: 'se-ln se-hi' });
          P(pg, `M136 ${y + 7}H150M136 ${y + 13}H150M136 ${y + 19}H145`, { draw: false, c: 'se-ln se-dm' });
          const tg = fade(G(sv), 1.45 + k * 0.15, 0.6);
          T(tg, 166, yc + 4.5, code, 'se-tx-g', 13, { 'font-weight': 500 });
          T(tg, 186, yc + 4.5, '·', 'se-tx', 12);
          T(tg, 197, yc + 4.5, where, 'se-tx', 12);
        });
      },

      /* one frame recomposes into five ad sizes */
      image(sv) {
        const src = S('g', { class: 'se-out' }, sv);
        time(src, 1.05, 0.45);
        P(src, rr(108, 34, 84, 84, 4), { dl: 0, du: 0.7, glow: true });
        P(src, 'M114 100H186', { c: 'se-ln se-dm', dl: 0.3, du: 0.5 });
        bottle(src, 150, 108, 56, { dl: 0.2, du: 0.6 });
        const F = [
          ['9:16', 4, 22, 48, 85, 0.5, 13, 42],
          ['4:5', 58, 29, 62, 78, 0.5, 10, 42],
          ['1:1', 126, 35, 72, 72, 0.64, 9, 40],
          ['16:9', 204, 55, 92, 52, 0.74, 7, 33],
          ['BANNER', 4, 120, 292, 40, 0.86, 5, 30],
        ];
        F.forEach(([lab, x, y, w, h, bx, bb, bh], k) => {
          const g = move(G(sv), 1.0 + k * 0.12, 1.0, 150 - (x + w / 2), 76 - (y + h / 2), 0.55, 0);
          P(g, rr(x, y, w, h, 3), { draw: false, c: 'se-ln', glow: true, glint: 2.35 + k * 0.1, gd: 1.1 });
          T(g, x + 6, y + 12.5, lab, 'se-tx', 9.5);
          bottle(g, x + w * bx, y + h - bb, bh, { draw: false });
          if (k === 2) P(g, `M${x + 8} ${y + h - 22}H${x + 26}M${x + 8} ${y + h - 15}H${x + 22}`, { draw: false, c: 'se-ln se-dm' });
          if (k === 3) P(g, `M${x + 9} ${y + 26}H${x + 44}M${x + 9} ${y + 34}H${x + 34}`, { draw: false, c: 'se-ln se-dm' });
          if (k === 4) P(g, `M${x + 58} ${y + 17}H${x + 150}M${x + 58} ${y + 26}H${x + 122}`, { draw: false, c: 'se-ln se-dm' });
        });
      },

      /* a film strip with a running playhead turns into vertical feed frames */
      video(sv) {
        P(sv, rr(8, 10, 284, 64, 4), { dl: 0, du: 0.75, glow: true });
        P(sv, 'M8 22H292M8 62H292', { c: 'se-ln se-dm', dl: 0.2, du: 0.6 });
        const holes = fade(G(sv), 0.45, 0.5);
        let hd = '';
        for (let x = 16; x < 288; x += 13) hd += `M${x} 16H${x + 5}M${x} 68H${x + 5}`;
        P(holes, hd, { draw: false, c: 'se-ln se-dm' });
        const PH0 = 0.5, PHD = 1.5, X0 = 14, X1 = 290;
        const cells = [];
        for (let k = 0; k < 5; k++) {
          const x = 15 + k * 55, cx = x + 24.5;
          cells.push(cx);
          const g = fade(G(sv), 0.35 + k * 0.05, 0.5);
          P(g, rr(x, 27, 49, 31, 2), { draw: false, c: 'se-ln se-dm' });
          bottle(g, cx - 9 + k * 4.5, 54, 22, { draw: false });
          const lit = fade(G(sv), PH0 + PHD * ((cx - X0) / (X1 - X0)), 0.35);
          P(lit, rr(x, 27, 49, 31, 2), { draw: false, c: 'se-ln se-hi', glow: true });
        }
        const ph = move(G(sv), PH0, PHD, X0 - X1, 0, 1, 1, 'linear');
        P(ph, `M${X1} 4V80`, { draw: false, c: 'se-ln se-hi', glow: true });
        S('path', { d: `M${X1 - 5} 0H${X1 + 5}L${X1} 5.5Z`, class: 'se-fill' }, ph);
        const PX = [92, 150, 208];
        PX.forEach((cx, k) => {
          const t0 = 2.1 + k * 0.14;
          P(sv, rr(cx - 23, 88, 46, 80, 7), { dl: t0, du: 0.75, glow: true, glint: 3.4 + k * 0.1, gd: 1.1 });
          P(sv, `M${cx - 6} 94H${cx + 6}`, { c: 'se-ln se-dm', dl: t0 + 0.3, du: 0.3 });
          P(sv, `M${cx - 15} 158H${cx + 15}`, { c: 'se-ln se-dm', dl: t0 + 0.4, du: 0.3 });
          P(sv, `M${cx - 15} 158H${cx - 15 + 30 * (0.35 + 0.25 * k)}`, { c: 'se-ln se-hi', dl: t0 + 0.6, du: 0.6 });
          const b = move(G(sv), t0 + 0.05, 1.05, cells[k + 1] - cx, 43 - 124, 0.65, 0);
          bottle(b, cx, 146, 44, { draw: false, glow: true });
        });
      },

      /* a question to five assistants; your brand lights up in some answers */
      rank(sv) {
        P(sv, 'M18 10H114A10 10 0 0 1 124 20V50A10 10 0 0 1 114 60H44L32 72V60H18A10 10 0 0 1 8 50V20A10 10 0 0 1 18 10Z', { dl: 0, du: 0.65, glow: true });
        const q = fade(G(sv), 0.3, 0.5);
        T(q, 19, 31, 'Best serum for', 'se-tx-i', 13);
        T(q, 19, 48, 'dry skin?', 'se-tx-i', 13);
        const NAMES = ['ChatGPT', 'Gemini', 'Perplexity', 'Claude', 'Copilot'];
        const HIT = [0, 2, 3];
        const marks = [
          (cx, cy) => `M${cx} ${cy - 8}A8 8 0 1 1 ${cx - 0.1} ${cy - 8}ZM${cx} ${cy - 3}A3 3 0 1 1 ${cx - 0.1} ${cy - 3}Z`,
          (cx, cy) => { let d = ''; for (let j = 0; j < 6; j++) { const a = Math.PI / 6 + j * Math.PI / 3; d += `${j ? 'L' : 'M'}${f1(cx + 8.5 * Math.cos(a))} ${f1(cy + 8.5 * Math.sin(a))}`; } return `${d}Z`; },
          (cx, cy) => `M${cx} ${cy - 9}L${cx + 9} ${cy}L${cx} ${cy + 9}L${cx - 9} ${cy}ZM${cx} ${cy - 4}L${cx + 4} ${cy}L${cx} ${cy + 4}L${cx - 4} ${cy}Z`,
          (cx, cy) => `M${cx} ${cy - 8}A8 8 0 1 1 ${cx - 0.1} ${cy - 8}Z${star(cx, cy, 4.6)}`,
          (cx, cy) => `${rr(cx - 7.5, cy - 7.5, 15, 15, 4)}M${cx - 3} ${cy}H${cx + 3}`,
        ];
        NAMES.forEach((nm, k) => {
          const yc = 18 + k * 31;
          P(sv, `M124 34C138 34 134 ${yc} 146 ${yc}`, { c: 'se-ln se-dm', dl: 0.45 + k * 0.07, du: 0.5 });
          P(sv, marks[k](158, yc), { dl: 0.6 + k * 0.08, du: 0.5 });
          T(fade(G(sv), 0.7 + k * 0.08, 0.5), 175, yc - 1, nm, 'se-tx-i', 11.5, { opacity: 0.86 });
          P(sv, `M175 ${yc + 9}H199M204 ${yc + 9}H238M243 ${yc + 9}H266`, { c: 'se-ln se-dm', dl: 0.95 + k * 0.09, du: 0.5 });
          const h = HIT.indexOf(k);
          if (h >= 0) {
            const t = 1.75 + h * 0.32;
            P(sv, `M204 ${yc + 9}H238`, { c: 'se-ln se-hi', dl: t, du: 0.45, glow: true });
            const s = fade(G(sv), t + 0.3, 0.45);
            S('path', { d: star(281, yc + 4, 5.5), class: 'se-fill' }, s);
          }
        });
        const tl = fade(G(sv), 2.75, 0.6);
        T(tl, 8, 110, '3 of 5', 'se-tx-d', 30);
        T(tl, 8, 129, 'answers name you', 'se-tx', 10);
        P(tl, rr(8, 141, 84, 18, 9), { draw: false, c: 'se-ln se-dm' });
        T(tl, 50, 153.5, 'ILLUSTRATION', 'se-tx', 8.5, { 'text-anchor': 'middle' });
      },

      /* a request types itself; the other five cards' glyphs light in turn */
      agent(sv, host) {
        P(sv, rr(6, 6, 288, 62, 16), { dl: 0, du: 0.6, glow: true });
        const sp = fade(G(sv), 0.25, 0.4);
        S('path', { d: star(26, 37, 8.5), class: 'se-fill' }, sp);
        const L = ['Get our new serum ready for the', 'Christmas campaign, in every market.'];
        const chars = [];
        L.forEach((line, li) => {
          const t = S('text', { x: 44, y: 32 + li * 19, class: 'se-tx se-tx-i', 'font-size': 12.5 }, sv);
          for (const ch of line) {
            const s = S('tspan', { class: 'se-ch' }, t);
            s.textContent = ch;
            chars.push(s);
          }
        });
        const TY0 = 0.45, TYC = 0.026, TYE = TY0 + chars.length * TYC;
        host._type = (later) => chars.forEach((c, j) => later(() => c.classList.add('se-on'), (TY0 + j * TYC) * 1000));
        const KEYS = ['brand', 'pdp', 'image', 'video', 'rank'];
        const CX = [34, 92, 150, 208, 266];
        P(sv, `M150 68V80M${CX[0]} 80H${CX[4]}${CX.map((x) => `M${x} 80V90`).join('')}`, { c: 'se-ln se-dm', dl: TYE + 0.1, du: 0.6, glint: TYE + 2.2, gd: 1.2 });
        const LIT = TYE + 0.55;
        KEYS.forEach((k, j) => {
          const cx = CX[j];
          P(sv, rr(cx - 25, 90, 50, 50, 9), { c: 'se-ln se-dm', dl: TYE + 0.2 + j * 0.05, du: 0.5 });
          S('use', { href: `#se-g-${k}`, x: cx - 19, y: 96, width: 38, height: 38, class: 'se-u se-f', style: `--dl:${f1(TYE + 0.3)}s;--du:.5s` }, sv);
          const on = fade(G(sv), LIT + j * 0.32, 0.4);
          P(on, rr(cx - 25, 90, 50, 50, 9), { draw: false, c: 'se-ln se-hi', glow: true });
          S('use', { href: `#se-g-${k}`, x: cx - 19, y: 96, width: 38, height: 38, class: 'se-u se-u-hi' }, on);
        });
        T(fade(G(sv), LIT + 5 * 0.32 + 0.15, 0.6), 150, 162, 'Finished work, back to your team.', 'se-tx se-tx-i', 11.5, { 'text-anchor': 'middle', opacity: 0.8 });
      },
    };

    /* ---------------- Small "takes in / makes / goes to" drawings (30 × 30) ---------------- */
    const L1 = (d) => `<path class="se-l" d="${d}"/>`;
    const L2 = (d) => `<path class="se-l2" d="${d}"/>`;
    const ICONS = {
      site: L1(`${rr(4, 6, 22, 18, 2.5)}M4 11H26`) + L2('M8 16H19M8 20H15'),
      sheet: L1(rr(7, 3.5, 16, 23, 2)) + L2('M10.5 10A1.8 1.8 0 1 1 10.4 10ZM15.5 10A1.8 1.8 0 1 1 15.4 10ZM20.5 10A1.8 1.8 0 1 1 20.4 10Z') + L1('M10.5 16.5H19.5M10.5 20.5H16.5'),
      tools: L1(rr(5, 5, 9, 9, 2) + rr(16, 5, 9, 9, 2) + rr(5, 16, 9, 9, 2)) + L2(rr(16, 16, 9, 9, 2)),
      page: L1(rr(7, 3.5, 16, 23, 2)) + L2(rr(10, 7, 6, 6, 1)) + L1('M10 17.5H20M10 21.5H17'),
      pages: L2('M11 6V3.5H25V22H22.5') + L1(rr(5, 7, 16, 20, 2)) + L1('M8.5 13H17.5M8.5 17H17.5M8.5 21H14'),
      market: L1('M5 12L7.5 6H22.5L25 12ZM6.5 12V25H23.5V12') + L2('M13 25V18.5H17V25'),
      photo: L1(rr(4, 6, 22, 18, 2.5)) + L2(`${rr(13, 9.5, 4, 3, 0.6)}${rr(11.5, 13, 7, 8.5, 1.5)}`),
      frames: L1(rr(4, 5, 9, 16, 1.5) + rr(15, 12, 11, 11, 1.5)) + L2(rr(15, 5, 11, 5, 1)),
      film: L1(`${rr(4, 8, 22, 14, 1.5)}M4 11.5H26M4 18.5H26`) + L2('M13.5 13.2L17.5 15L13.5 16.8Z'),
      feed: L1(rr(10, 3, 11, 24, 2.5)) + L2('M13.5 6.5H17.5M13 23H18'),
      question: L1('M6 6H24V19H14L9 23.5V19H6Z') + L2('M13.2 10.6A1.9 1.9 0 1 1 15.6 12.4C15 12.8 15 13.2 15 14M15 16.3V16.4'),
      named: L2('M5 9H16M5 15H12M5 21H16') + L1(star(21.5, 15, 5)),
      fix: L1('M5 22L11.5 15.5L15.5 19.5L24.5 10.5') + L2('M19.5 10.5H24.5V15.5'),
      spark: L1(star(15, 15, 10)),
      done: L1('M15 4A11 11 0 1 1 14.9 4Z') + L2('M10 15.5L13.5 19L20.5 11.5'),
      team: L1('M11 7.5A3.5 3.5 0 1 1 10.9 7.5ZM4.5 24C5 19.5 7.8 17.5 11 17.5S17 19.5 17.5 24') + L2('M20 7A3 3 0 1 1 19.9 7ZM18.8 16C22 15.6 25 17.6 25.6 22'),
    };

    /* ---------------- Guilloché, drawn once into a shared symbol ---------------- */
    const guilloche = () => {
      let d = '';
      const ros = (cx, cy, R, A, n, A2, m, count, samples) => {
        for (let k = 0; k < count; k++) {
          const ph = (k / count) * Math.PI * 2;
          for (let j = 0; j <= samples; j++) {
            const t = (j / samples) * Math.PI * 2;
            const r = R + A * Math.sin(n * t + ph) + A2 * Math.sin(m * t);
            d += `${j ? 'L' : 'M'}${f1(cx + r * Math.cos(t))} ${f1(cy + r * Math.sin(t))}`;
          }
        }
      };
      ros(200, 352, 150, 13, 11, 4, 3, 16, 200);
      ros(200, 352, 88, 7, 15, 0, 0, 10, 160);
      for (let j = 0; j < 12; j++) {
        for (let x = -10, s = 0; x <= 410; x += 6, s++) {
          const y = 574 + j * 4.6 + 7 * Math.sin(x / 21 + j * 0.42) + 2.5 * Math.sin(x / 8 + j * 1.1);
          d += `${s ? 'L' : 'M'}${f1(x)} ${f1(y)}`;
        }
      }
      for (let j = 0; j < 6; j++) {
        for (let x = -10, s = 0; x <= 410; x += 6, s++) {
          const y = 30 + j * 4.2 + 4 * Math.sin(x / 17 + j * 0.5);
          d += `${s ? 'L' : 'M'}${f1(x)} ${f1(y)}`;
        }
      }
      return d;
    };

    /* ---------------- DOM ---------------- */
    const $ = (s, p = root) => p.querySelector(s);
    const slots = [...root.querySelectorAll('.se-slot')];
    const N = slots.length;
    const deck = $('.se-deck');
    const table = $('.se-table');
    const btns = slots.map((s) => $('.se-hit', s));
    const cards = slots.map((s) => $('.se-card', s));
    const backs = slots.map((s) => $('.se-back', s));
    const arts = slots.map((s) => $('.se-art', s));
    const sheens = slots.map((s) => $('.se-sheen', s));
    const turnbacks = slots.map((s) => $('.se-turnback', s));
    const names = slots.map((s) => $('.se-name', s).textContent.trim());
    const prevB = $('.se-prev'), nextB = $('.se-next'), closeB = $('.se-close');
    const rprev = $('.se-rprev'), rnext = $('.se-rnext');
    const dots = [...root.querySelectorAll('.se-dot')];
    const live = $('.se-live');

    const gp = $('.se-guil-p');
    if (gp) gp.setAttribute('d', guilloche());
    root.querySelectorAll('.se-ic').forEach((el) => {
      el.innerHTML = `<svg viewBox="0 0 30 30" focusable="false">${ICONS[el.dataset.ic] || ''}</svg>`;
    });
    arts.forEach((a) => { const fn = ART[a.dataset.art]; if (fn) fn(svgFor(a), a); });
    root.classList.add('se-js');

    /* ---------------- State ---------------- */
    const mqRM = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rm = mqRM.matches;
    root.classList.toggle('se-rm', rm);
    let mode = '';
    let open = -1;          // fan: the card at the centre
    let flipped = -1;       // row: the card turned over
    let active = 0;         // row: the centred card
    let hover = -1;
    let geo = null;
    let timers = [];
    const later = (fn, ms) => { if (ms <= 0) { fn(); return; } timers.push(setTimeout(fn, ms)); };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 56;
    const say = (msg) => { if (live) live.textContent = msg; };

    const armArt = (i) => {
      const a = arts[i];
      if (!a || rm) return;
      a.classList.remove('se-play');
      a.querySelectorAll('.se-on').forEach((c) => c.classList.remove('se-on'));
      a.classList.add('se-arm');
      void a.getBoundingClientRect();
    };
    const playArt = (i) => {
      const a = arts[i];
      if (!a || rm || !a.classList.contains('se-arm')) return;
      void a.getBoundingClientRect();
      a.classList.add('se-play');
      if (a._type) a._type(later);
    };
    const resetArt = (i) => { arts[i].classList.remove('se-arm', 'se-play'); };

    const setTabs = () => {
      slots.forEach((s, i) => {
        const up = s.classList.contains('se-flipped');
        btns[i].tabIndex = up ? -1 : 0;
        turnbacks[i].tabIndex = up && mode === 'row' ? 0 : -1;
        btns[i].setAttribute('aria-expanded', String(up));
      });
    };

    /* ---------------- Fan geometry ---------------- */
    const fanTf = (i, drop = 0) => {
      const u = i - (N - 1) / 2;
      const x = u * geo.pitch;
      const y = geo.fy - geo.oh / 2 + u * u * 5.5 + drop;
      return `translate(${f1(x)}px, ${f1(y)}px) rotate(${f1(u * 3.4)}deg) scale(${geo.s.toFixed(4)})`;
    };
    const openTf = () => `translate(0px, ${f1(geo.oy - geo.oh / 2)}px) rotate(0deg) scale(1)`;
    const place = (i) => {
      const s = slots[i];
      if (mode !== 'fan' || !geo) { s.style.transform = ''; return; }
      s.style.transform = open === i ? openTf() : fanTf(i, open >= 0 ? 28 : 0);
    };

    const layoutFan = (vw, vh) => {
      const tw = table.clientWidth;
      const fw = Math.min(244, tw / 5.3);
      const fh = fw / AR;
      const oh = Math.round(clamp(vh - navH() - 46 - 18 - 36, 470, 700));
      const ow = Math.round(oh * AR);
      /* the fan sits close under the heading; the open card may rise over the (dimmed) heading */
      const fy = Math.round(fh / 2 + 34);
      const th0 = Math.round(fy + fh / 2 + 112);
      const headroom = table.getBoundingClientRect().top - root.getBoundingClientRect().top - 12;
      const oy = Math.max(th0 - 64 - oh / 2, oh / 2 - headroom);
      const th = Math.round(Math.max(th0, oy + oh / 2 + 64));
      geo = { fw, fh, ow, oh, s: fw / ow, th, fy, oy, pitch: Math.min(fw * 0.86, (tw - fw * 1.14) / 5) };
      const st = root.style;
      st.setProperty('--se-ow', `${ow}px`);
      st.setProperty('--se-oh', `${oh}px`);
      st.setProperty('--se-th', `${th}px`);
      st.setProperty('--se-fy', `${fy}px`);
      st.setProperty('--se-hy', `${Math.round(fy + fh / 2 + 40)}px`);
      st.setProperty('--se-oc', `${Math.round(geo.oy)}px`);
      st.setProperty('--se-cb', `${Math.round(geo.oy + oh / 2 + 18)}px`);
      st.setProperty('--se-lift', `${f1(22 / geo.s)}px`);
      slots.forEach((_, i) => place(i));
    };

    const layoutRow = (vw, vh) => {
      const dw = deck.clientWidth || vw;
      const phone = vw < 600;
      const gap = phone ? 8 : 16;
      let w = phone ? dw - 2 * (gap + 24) : Math.min(400, dw * 0.56);
      let h = phone ? w / 0.56 : w / 0.6;
      const hMax = vh - navH() - 150;
      if (h > hMax) {
        h = Math.max(hMax, phone ? w * 1.7 : 540);
        if (!phone) w = Math.min(w, Math.max(340, h * 0.64));
      }
      const st = root.style;
      st.setProperty('--se-ow', `${Math.round(w)}px`);
      st.setProperty('--se-oh', `${Math.round(h)}px`);
      st.setProperty('--se-gap', `${gap}px`);
      st.setProperty('--se-pad', `${Math.max(0, Math.round((dw - w) / 2))}px`);
      slots.forEach((s) => { s.style.transform = ''; });
      deck.scrollLeft = centreLeft(active);
    };

    /* ---------------- Layout ---------------- */
    let raf = 0;
    const layout = () => {
      raf = 0;
      if (root.hidden || !root.offsetWidth) return;
      const vw = document.documentElement.clientWidth, vh = window.innerHeight;
      const m = vw >= 1200 && vh >= 640 ? 'fan' : 'row';
      root.classList.add('se-nt');
      if (m !== mode) {
        if (open >= 0) { const i = open; open = -1; slots[i].classList.remove('se-open', 'se-flipped', 'se-landed'); resetArt(i); root.classList.remove('se-is-open'); }
        if (flipped >= 0) { slots[flipped].classList.remove('se-flipped', 'se-landed'); resetArt(flipped); flipped = -1; }
        slots.forEach((s) => { s.classList.remove('se-dim', 'se-hover', 'se-going', 'se-active', 'se-touched'); s.inert = false; });
        cards.forEach((c) => { c.style.transform = ''; });
        clearTimers();
        mode = m;
        root.classList.toggle('se-fan', m === 'fan');
        root.classList.toggle('se-row', m === 'row');
        slots[0].classList.toggle('se-invite', m === 'fan' && !root.dataset.seTouched);
        if (m === 'row') {
          deck.tabIndex = 0;
          deck.setAttribute('aria-label', 'Six product cards, scrolls sideways');
        } else {
          deck.removeAttribute('tabindex');
          deck.setAttribute('aria-label', 'Six product cards');
        }
        setTabs();
      }
      if (m === 'fan') layoutFan(vw, vh); else { layoutRow(vw, vh); setActive(active, true); }
      void root.offsetWidth;
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('se-nt')));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(layout); };

    /* ---------------- Fan: open, close, step ---------------- */
    const touch = () => {
      root.dataset.seTouched = '1';
      slots[0].classList.remove('se-invite');
    };
    const updateBar = () => {
      const a = open;
      prevB.disabled = a <= 0;
      nextB.disabled = a >= N - 1;
      $('.se-nav-n', prevB).textContent = a > 0 ? names[a - 1] : '';
      $('.se-nav-n', nextB).textContent = a < N - 1 ? names[a + 1] : '';
      prevB.setAttribute('aria-label', a > 0 ? `Previous card, ${names[a - 1]}` : 'Previous card');
      nextB.setAttribute('aria-label', a < N - 1 ? `Next card, ${names[a + 1]}` : 'Next card');
      if (document.activeElement && document.activeElement.disabled) closeB.focus({ preventScroll: true });
    };
    const ensureVisible = () => {
      const r = table.getBoundingClientRect();
      const top = r.top + geo.oy - geo.oh / 2 - 10;
      const bottom = r.top + geo.oy + geo.oh / 2 + 18 + 46 + 10;
      const vt = navH() + 4, vb = window.innerHeight - 4;
      if (top >= vt && bottom <= vb) return;
      const d = bottom - top > vb - vt ? top - vt : (top + bottom) / 2 - (vt + vb) / 2;
      window.scrollBy({ top: d, behavior: rm ? 'auto' : 'smooth' });
    };
    const openCard = (i, focus = true) => {
      if (mode !== 'fan' || i < 0 || i >= N || i === open) return;
      clearTimers();
      touch();
      setHover(-1);
      const prev = open;
      if (prev >= 0) {
        const p = slots[prev];
        p.classList.remove('se-open', 'se-flipped', 'se-landed');
        p.classList.add('se-going');
        later(() => { p.classList.remove('se-going'); resetArt(prev); }, rm ? 0 : 900);
      }
      open = i;
      const s = slots[i];
      root.classList.add('se-is-open');
      slots.forEach((x, j) => { x.classList.toggle('se-dim', j !== i); x.inert = j !== i; });
      s.classList.remove('se-going');
      s.classList.add('se-open', 'se-touched');
      armArt(i);
      slots.forEach((_, j) => place(j));
      if (rm) { s.classList.add('se-flipped', 'se-landed'); }
      else {
        later(() => s.classList.add('se-flipped'), 130);
        later(() => { s.classList.add('se-landed'); playArt(i); }, 130 + FLIP);
      }
      setTabs();
      btns[i].setAttribute('aria-expanded', 'true');
      updateBar();
      ensureVisible();
      if (focus) backs[i].focus({ preventScroll: true });
      say(`${names[i]}, card ${i + 1} of ${N}, turned over.`);
    };
    const closeCard = (focus = true) => {
      if (open < 0) return;
      clearTimers();
      const i = open;
      open = -1;
      const s = slots[i];
      s.classList.remove('se-open', 'se-flipped', 'se-landed');
      s.classList.add('se-going');
      later(() => { s.classList.remove('se-going'); resetArt(i); }, rm ? 0 : 900);
      root.classList.remove('se-is-open');
      slots.forEach((x) => { x.classList.remove('se-dim'); x.inert = false; });
      slots.forEach((_, j) => place(j));
      setTabs();
      if (focus) btns[i].focus({ preventScroll: true });
      say('Back to the deck.');
    };
    const setHover = (i) => {
      if (i === hover) return;
      if (hover >= 0) {
        slots[hover].classList.remove('se-hover');
        cards[hover].style.transform = '';
      }
      hover = i;
      if (i >= 0) {
        slots[i].classList.add('se-hover');
        if (i !== 0) touch();
      }
    };

    /* ---------------- Row: flip in place, track the centred card ---------------- */
    const centreLeft = (i) => {
      const s = slots[i];
      return s ? s.offsetLeft + s.offsetWidth / 2 - deck.clientWidth / 2 : 0;
    };
    const nearest = () => {
      const c = deck.scrollLeft + deck.clientWidth / 2;
      let best = 0, bd = Infinity;
      slots.forEach((s, j) => { const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - c); if (d < bd) { bd = d; best = j; } });
      return best;
    };
    const scrollToCard = (i) => {
      i = clamp(i, 0, N - 1);
      deck.scrollTo({ left: centreLeft(i), behavior: rm ? 'auto' : 'smooth' });
    };
    const unflipRow = (i, focus = false) => {
      if (i < 0) return;
      const s = slots[i];
      s.classList.remove('se-flipped', 'se-landed');
      if (flipped === i) flipped = -1;
      clearTimers();
      later(() => resetArt(i), rm ? 0 : FLIP);
      setTabs();
      if (focus) btns[i].focus({ preventScroll: true });
    };
    const flipRow = (i) => {
      if (flipped >= 0 && flipped !== i) unflipRow(flipped);
      clearTimers();
      flipped = i;
      const s = slots[i];
      s.classList.add('se-touched', 'se-flipped');
      armArt(i);
      if (rm) s.classList.add('se-landed');
      else later(() => { s.classList.add('se-landed'); playArt(i); }, FLIP - 60);
      setTabs();
      backs[i].focus({ preventScroll: true });
      const r = s.getBoundingClientRect();
      const vt = navH() + 8, vb = window.innerHeight - 8;
      if (r.top < vt || r.bottom > vb) {
        const d = r.height > vb - vt ? r.top - vt : (r.top + r.bottom) / 2 - (vt + vb) / 2;
        window.scrollBy({ top: d, behavior: rm ? 'auto' : 'smooth' });
      }
      say(`${names[i]}, turned over.`);
    };
    const setActive = (i, force) => {
      if (i === active && !force) return;
      active = i;
      slots.forEach((s, j) => s.classList.toggle('se-active', j === i));
      dots.forEach((d, j) => d.setAttribute('aria-current', String(j === i)));
      rprev.disabled = i <= 0;
      rnext.disabled = i >= N - 1;
      if (flipped >= 0 && flipped !== i) unflipRow(flipped);
    };
    let sraf = 0;
    deck.addEventListener('scroll', () => {
      if (mode !== 'row' || sraf) return;
      sraf = requestAnimationFrame(() => { sraf = 0; setActive(nearest()); });
    }, { passive: true });

    /* ---------------- Events ---------------- */
    slots.forEach((s, i) => {
      s.addEventListener('click', (e) => {
        if (mode === 'fan') {
          if (open === i) return;
          openCard(i);
          return;
        }
        if (e.target.closest('.se-turnback')) { unflipRow(i, true); return; }
        if (i !== nearest()) { scrollToCard(i); return; }
        if (s.classList.contains('se-flipped')) { unflipRow(i, true); return; }
        flipRow(i);
      });
      s.addEventListener('pointerenter', (e) => {
        if (mode !== 'fan' || open >= 0 || e.pointerType === 'touch') return;
        setHover(i);
      });
      s.addEventListener('pointerleave', () => { if (hover === i) setHover(-1); });
      s.addEventListener('pointermove', (e) => {
        if (mode !== 'fan' || open >= 0 || hover !== i || e.pointerType === 'touch') return;
        const r = s.getBoundingClientRect();
        const nx = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
        const ny = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
        if (!rm) cards[i].style.transform = `rotateX(${f1(-ny * 12)}deg) rotateY(${f1(nx * 16)}deg)`;
        if (geo) sheens[i].style.transform = `translate(${f1((nx + 0.5) * geo.ow)}px, ${f1((ny + 0.5) * geo.oh)}px)`;
      });
      btns[i].addEventListener('focus', () => {
        if (mode === 'fan' && open < 0 && btns[i].matches(':focus-visible')) setHover(i);
      });
      btns[i].addEventListener('blur', () => { if (mode === 'fan' && hover === i) setHover(-1); });
    });
    $('.se-scrim').addEventListener('click', () => closeCard());
    closeB.addEventListener('click', () => closeCard());
    prevB.addEventListener('click', () => { if (open > 0) openCard(open - 1, false); });
    nextB.addEventListener('click', () => { if (open < N - 1) openCard(open + 1, false); });
    rprev.addEventListener('click', () => scrollToCard(active - 1));
    rnext.addEventListener('click', () => scrollToCard(active + 1));
    dots.forEach((d, j) => d.addEventListener('click', () => scrollToCard(j)));
    root.addEventListener('keydown', (e) => {
      if (mode === 'fan' && open >= 0) {
        if (e.key === 'Escape') { e.preventDefault(); closeCard(); }
        else if (e.key === 'ArrowLeft' && open > 0) { e.preventDefault(); openCard(open - 1, false); }
        else if (e.key === 'ArrowRight' && open < N - 1) { e.preventDefault(); openCard(open + 1, false); }
      } else if (mode === 'row' && flipped >= 0 && e.key === 'Escape') {
        e.preventDefault(); unflipRow(flipped, true);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mode === 'fan' && open >= 0 && !root.contains(document.activeElement)) closeCard(false);
    });

    const onRM = () => { rm = mqRM.matches; root.classList.toggle('se-rm', rm); };
    if (mqRM.addEventListener) mqRM.addEventListener('change', onRM);
    window.addEventListener('resize', queue);
    if (window.ResizeObserver) new ResizeObserver(queue).observe(root);
    root.addEventListener('sc:show', () => { mode = mode || ''; layout(); });
    layout();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);

    window.SC_E = { open: (i) => openCard(i), close: () => closeCard(), flip: (i) => flipRow(i), layout };
  }
}
