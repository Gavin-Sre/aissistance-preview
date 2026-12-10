/* Showcase G · The deck, real.
   A copy of Showcase E (below) plus "the deal": turning a card over deals out the real, unedited
   outputs our tools made for Nara, the demo brand, each as a smaller card in a thin gold frame
   with a "Made by <tool> · <date> · unedited" stamp. Data: window.WORK_DATA (work-data.js).
   Fan: the open card moves left and the outputs land in a spread beside it. Row: they come out
   as a swipe row under the deck. A dealt card opens larger in a modal dialog. Mini Apps, Rank
   Monitor, Content Engine and the Agent deal nothing. See "The deal" further down.

   From E · The deck.
   Nine gold-foil cards in four suits, one suit per product group. Suit tabs above the table pick a
   group; only that suit's cards are on the table (one to four). Changing suit gathers the cards
   into a pile and deals the new suit out of it, one card after another.
   Two layouts, picked from the viewport:
   - fan (wide and tall screens): the suit fans out on a dark table. A card is laid out at its
     open size and scaled down into the fan, so when it lifts to the centre and turns over it
     is already sharp. Hover lifts and tilts a card and sweeps light across its foil.
   - row (everything else): one swipe row with native scroll-snap; the centred card turns over
     in place. The suit tabs stay pinned under the nav, and a "Next suit" button ends the row.
   The back of each card carries a short gold-line drawing of the idea. Its default state is
   the finished drawing; .sg-arm puts it at its start, .sg-play runs it once after the flip.
   Reduced motion: no tilt, no sweeps, no deal, faces swap at once, drawings shown finished. */
{
  const root = document.getElementById('the-deck-real');
  const NS = 'http://www.w3.org/2000/svg';

  if (root) {
    const AR = 0.625;
    const DGAP = 48;        // G: space between the open card and its spread of outputs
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
    const ring = (cx, cy, r) => `M${cx} ${f1(cy - r)}A${r} ${r} 0 1 1 ${(cx - 0.02).toFixed(2)} ${f1(cy - r)}Z`;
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
      if (o.glow) time(S('path', { d, class: `sg-gl${draw ? ' sg-d' : ''}`, pathLength: 1 }, p), o.dl, o.du);
      const e = time(S('path', { d, class: `${o.c || 'sg-ln'}${draw ? ' sg-d' : ''}`, pathLength: 1 }, p), o.dl, o.du);
      if (o.glint != null) time(S('path', { d, class: 'sg-g', pathLength: 1 }, p), o.glint, o.gd || 1.3);
      return e;
    };
    const G = (p, cls) => S('g', cls ? { class: cls } : null, p);
    const fade = (e, dl, du) => { e.classList.add('sg-f'); return time(e, dl, du); };
    const move = (e, dl, du, x0, y0, s0 = 1, o0 = 0, ez) => {
      e.classList.add('sg-m');
      e.style.setProperty('--x0', `${f1(x0)}px`);
      e.style.setProperty('--y0', `${f1(y0)}px`);
      e.style.setProperty('--s0', s0);
      e.style.setProperty('--o0', o0);
      if (ez) e.style.setProperty('--ez', ez);
      return time(e, dl, du);
    };
    const T = (p, x, y, str, cls, size, a = {}) => {
      const t = S('text', Object.assign({ x, y, class: `sg-tx ${cls || ''}`, 'font-size': size }, a), p);
      t.textContent = str;
      return t;
    };
    /* the serum bottle, by centre x, base y and height */
    const bottle = (p, cx, by, h, o = {}) => {
      const capW = 0.28 * h, capH = 0.25 * h, bW = 0.46 * h, top = by - h;
      const bt = top + capH + 0.04 * h;
      P(p, rr(cx - capW / 2, top, capW, capH, 0.04 * h), o);
      P(p, rr(cx - bW / 2, bt, bW, by - bt, 0.1 * h), o);
      P(p, rr(cx - 0.17 * h, bt + (by - bt) * 0.34, 0.34 * h, 0.24 * h, 0.02 * h), Object.assign({}, o, { c: 'sg-ln sg-dm', glow: false }));
    };
    const svgFor = (host) => {
      const sv = S('svg', { viewBox: '0 0 300 170', preserveAspectRatio: 'xMidYMid meet', focusable: 'false' });
      host.appendChild(sv);
      return sv;
    };
    const check = (cx, cy, r) => `M${f1(cx - r * 0.45)} ${f1(cy + r * 0.02)}L${f1(cx - r * 0.1)} ${f1(cy + r * 0.38)}L${f1(cx + r * 0.48)} ${f1(cy - r * 0.34)}`;

    /* ---------------- The nine back drawings (viewBox 300 × 170) ---------------- */
    const ART = {
      /* a bottle; its colours, type and logo lift out into a brand sheet, which turns into templates */
      brand(sv) {
        bottle(G(sv), 52, 148, 106, { dl: 0, du: 0.75, glow: true });
        P(sv, 'M82 96C100 96 106 86 124 86', { c: 'sg-ln sg-dm', dl: 0.75, du: 0.5 });
        P(sv, rr(128, 8, 164, 154, 7), { dl: 0.35, du: 0.9, glow: true, glint: 2.9, gd: 1.5 });
        P(sv, 'M140 56H280M140 106H280', { c: 'sg-ln sg-dm', dl: 0.9, du: 0.6 });
        const lb = fade(G(sv), 0.9, 0.5);
        T(lb, 140, 24, 'COLOURS', 'sg-tx sg-tx-x', 9);
        const sx = [151, 178, 205, 232, 259];
        SW.forEach((col, k) => {
          const g = move(G(sv), 1.0 + k * 0.08, 0.9, 52 - sx[k], 104 - 38, 0.3);
          S('circle', { cx: sx[k], cy: 38, r: 9.5, fill: col }, g);
          S('circle', { cx: sx[k], cy: 38, r: 9.5, class: 'sg-ln sg-dm' }, g);
        });
        const ty = move(G(sv), 1.45, 0.9, 52 - 168, 104 - 81, 0.35);
        T(ty, 140, 93, 'Aa', 'sg-tx-d', 34);
        P(ty, 'M186 72H222M186 81H214M186 90H218', { c: 'sg-ln sg-dm', draw: false });
        const lg = move(G(sv), 1.6, 0.9, 52 - 256, 104 - 81, 0.35);
        P(lg, ring(256, 81, 14.5), { draw: false, c: 'sg-ln sg-hi' });
        P(lg, 'M256 72C262 77 262 86 256 91C250 86 250 77 256 72ZM256 78V91', { draw: false });
        /* the sheet becomes templates the other tools use */
        T(fade(G(sv), 2.05, 0.4), 140, 122, 'TEMPLATES', 'sg-tx sg-tx-x', 9);
        [[140, 40], [188, 40], [236, 44]].forEach(([x, w], k) => {
          const g = fade(G(sv), 2.2 + k * 0.16, 0.5);
          P(g, rr(x, 129, w, 25, 3), { draw: false, c: 'sg-ln sg-hi' });
          bottle(g, x + 10, 150, 16, { draw: false });
          P(g, `M${x + 20} ${136}H${x + w - 5}M${x + 20} ${142}H${x + w - 11}`, { draw: false, c: 'sg-ln sg-dm' });
          S('circle', { cx: x + w - 8, cy: 148.5, r: 2.4, fill: SW[k + 2] }, g);
        });
      },

      /* what the brand already wrote becomes one voice with sub-voices; new text is scored against it */
      voice(sv) {
        [10, 48, 86].forEach((y, k) => {
          P(sv, rr(8, y, 70, 28, 4), { dl: k * 0.12, du: 0.55, glow: k === 1 });
          P(sv, `M16 ${y + 10}H68M16 ${y + 18}H54`, { c: 'sg-ln sg-dm', dl: 0.2 + k * 0.12, du: 0.45 });
          P(sv, `M78 ${y + 14}C96 ${y + 14} 94 56 112 56`, { c: 'sg-ln sg-dm', dl: 0.6 + k * 0.08, du: 0.5, glint: 1.05 + k * 0.08, gd: 0.8 });
        });
        P(sv, rr(112, 8, 88, 96, 8), { dl: 0.85, du: 0.8, glow: true });
        T(fade(G(sv), 1.2, 0.4), 122, 25, 'YOUR VOICE', 'sg-tx sg-tx-g sg-tx-x', 9);
        ['calm', 'clear', 'warm'].forEach((w, k) => {
          const g = fade(G(sv), 1.35 + k * 0.12, 0.45);
          P(g, rr(122, 34 + k * 22, 54, 16, 8), { draw: false, c: 'sg-ln sg-dm' });
          T(g, 149, 45.5 + k * 22, w, 'sg-tx', 10.5, { 'text-anchor': 'middle' });
        });
        [['Serum line', 30], ['Thailand', 72]].forEach(([w, yc], k) => {
          P(sv, `M200 56C210 56 206 ${yc} 216 ${yc}`, { c: 'sg-ln sg-dm', dl: 1.8 + k * 0.15, du: 0.45 });
          const g = fade(G(sv), 1.95 + k * 0.15, 0.5);
          P(g, rr(216, yc - 11, 76, 22, 11), { draw: false, c: 'sg-ln sg-hi' });
          T(g, 254, yc + 4, w, 'sg-tx-i', 11, { 'text-anchor': 'middle' });
        });
        T(fade(G(sv), 2.2, 0.4), 254, 103, 'SUB-VOICES', 'sg-tx sg-tx-x', 9, { 'text-anchor': 'middle' });
        /* a new line of text, checked against the voice */
        P(sv, rr(8, 124, 182, 40, 6), { dl: 2.35, du: 0.6 });
        P(sv, 'M18 138H150M18 149H118', { c: 'sg-ln sg-dm', dl: 2.55, du: 0.5, glint: 3.0, gd: 1.0 });
        T(fade(G(sv), 2.5, 0.4), 204, 134, 'SCORE', 'sg-tx sg-tx-x', 9);
        P(sv, 'M204 144H292', { c: 'sg-ln sg-dm', dl: 2.6, du: 0.4 });
        P(sv, 'M204 144H280', { c: 'sg-ln sg-hi', dl: 3.15, du: 0.8, glow: true });
        const ok = fade(G(sv), 3.85, 0.45);
        S('circle', { cx: 280, cy: 144, r: 3.4, class: 'sg-fill' }, ok);
        P(ok, check(210, 158, 8), { draw: false, c: 'sg-ln sg-hi' });
        T(ok, 220, 161.5, 'On voice', 'sg-tx-i', 11);
      },

      /* one page splits into five pages, one per market */
      pdp(sv) {
        const src = G(sv);
        P(src, rr(10, 28, 88, 114, 5), { dl: 0, du: 0.7, glow: true });
        P(src, rr(21, 40, 30, 30, 3), { dl: 0.2, du: 0.5 });
        bottle(src, 36, 66, 22, { dl: 0.3, du: 0.5 });
        P(src, 'M58 45H87M58 53H80M21 84H87M21 94H87M21 104H87M21 114H70', { c: 'sg-ln sg-dm', dl: 0.35, du: 0.6 });
        P(src, 'M21 126H54', { dl: 0.5, du: 0.4 });
        const tags = [['EN', 'your site'], ['TH', 'Lazada'], ['VI', 'Shopee'], ['ID', 'Tokopedia'], ['MS', 'Lazada']];
        tags.forEach(([code, where], k) => {
          const y = 10 + k * 31, yc = y + 14;
          P(sv, `M98 85C116 85 112 ${yc} 128 ${yc}`, { c: 'sg-ln sg-dm', dl: 0.95 + k * 0.15, du: 0.55, glint: 2.45 + k * 0.08, gd: 0.9 });
          const pg = move(G(sv), 0.9 + k * 0.15, 1.05, 54 - 143, 85 - yc, 3.6, 0);
          P(pg, rr(132, y, 22, 28, 2.5), { draw: false, c: 'sg-ln sg-hi' });
          P(pg, `M136 ${y + 7}H150M136 ${y + 13}H150M136 ${y + 19}H145`, { draw: false, c: 'sg-ln sg-dm' });
          const tg = fade(G(sv), 1.45 + k * 0.15, 0.6);
          T(tg, 166, yc + 4.5, code, 'sg-tx-g', 13, { 'font-weight': 500 });
          T(tg, 186, yc + 4.5, '·', 'sg-tx', 12);
          T(tg, 197, yc + 4.5, where, 'sg-tx', 12);
        });
      },

      /* the real photo and a sheet of offers become a set of frames: three sizes, one row per offer */
      image(sv) {
        P(sv, rr(8, 8, 84, 88, 4), { dl: 0, du: 0.7, glow: true });
        T(fade(G(sv), 0.3, 0.4), 15, 21, 'PHOTO', 'sg-tx sg-tx-x', 9);
        bottle(G(sv), 50, 88, 58, { dl: 0.2, du: 0.6 });
        P(sv, rr(8, 106, 84, 58, 4), { dl: 0.5, du: 0.6 });
        T(fade(G(sv), 0.7, 0.4), 15, 119, 'OFFERS', 'sg-tx sg-tx-x', 9);
        [130, 141, 152].forEach((y, k) => {
          P(sv, `M15 ${y}H58`, { c: 'sg-ln sg-dm', dl: 0.8 + k * 0.1, du: 0.4 });
          P(sv, rr(64, y - 4, 21, 8, 4), { c: 'sg-ln sg-hi', dl: 0.9 + k * 0.1, du: 0.4 });
        });
        const COL = [[112, 36, 64, '9:16'], [158, 64, 64, '1:1'], [232, 62, 36, '16:9']];
        const lab = fade(G(sv), 1.25, 0.5);
        COL.forEach(([x, w, , l]) => T(lab, x + w / 2, 11, l, 'sg-tx sg-tx-x', 9, { 'text-anchor': 'middle' }));
        [16, 98].forEach((y0, row) => {
          COL.forEach(([x, w, h], c) => {
            const k = row * 3 + c;
            const y = y0 + (64 - h) / 2;
            const g = move(G(sv), 1.3 + k * 0.14, 0.95, 50 - (x + w / 2), (row ? 135 : 52) - (y + h / 2), 0.45, 0);
            P(g, rr(x, y, w, h, 3), { draw: false, c: 'sg-ln', glow: true, glint: 2.6 + k * 0.08, gd: 1.0 });
            if (c === 0) {
              bottle(g, x + 18, y + 42, 26, { draw: false });
              P(g, rr(x + 6, y + h - 14, w - 12 - row * 6, 7, 3.5), { draw: false, c: 'sg-ln sg-hi' });
            } else if (c === 1) {
              bottle(g, x + 20, y + 56, 36, { draw: false });
              P(g, `M${x + 38} ${y + 18}H${x + 56}M${x + 38} ${y + 25}H${x + 52}`, { draw: false, c: 'sg-ln sg-dm' });
              P(g, rr(x + 37, y + 40 + row * 4, 20 - row * 4, 9, 4.5), { draw: false, c: 'sg-ln sg-hi' });
            } else {
              bottle(g, x + 15, y + 32, 24, { draw: false });
              P(g, `M${x + 29} ${y + 11}H${x + 54}`, { draw: false, c: 'sg-ln sg-dm' });
              P(g, rr(x + 29, y + 19, 24 - row * 6, 8, 4), { draw: false, c: 'sg-ln sg-hi' });
            }
          });
        });
      },

      /* Product Swap: your product goes into any banner. Feature Cards: each claim checked against a source */
      apps(sv) {
        T(fade(G(sv), 0, 0.4), 8, 12, 'PRODUCT SWAP', 'sg-tx sg-tx-x', 9);
        P(sv, rr(8, 20, 136, 92, 5), { dl: 0, du: 0.7, glow: true });
        P(sv, 'M78 46H132M78 56H120', { c: 'sg-ln sg-dm', dl: 0.3, du: 0.5 });
        P(sv, rr(78, 72, 40, 14, 7), { c: 'sg-ln sg-dm', dl: 0.45, du: 0.4 });
        const old = S('g', { class: 'sg-out' }, sv);
        time(old, 1.05, 0.45);
        bottle(old, 40, 102, 66, { dl: 0.3, du: 0.6, c: 'sg-ln sg-dm' });
        P(sv, rr(8, 122, 136, 42, 5), { c: 'sg-ln sg-dm', dl: 0.2, du: 0.6 });
        T(fade(G(sv), 0.45, 0.4), 52, 146.5, 'YOUR PRODUCT', 'sg-tx sg-tx-x', 9);
        const mine = move(G(fade(G(sv), 0.5, 0.4)), 1.15, 1.0, 30 - 40, 143 - 69, 0.42, 1);
        bottle(mine, 40, 102, 66, { draw: false, c: 'sg-ln sg-hi', glow: true });
        T(fade(G(sv), 1.85, 0.4), 160, 12, 'FEATURE CARDS', 'sg-tx sg-tx-x', 9);
        T(fade(G(sv), 1.95, 0.4), 292, 12, 'SOURCE', 'sg-tx sg-tx-x', 9, { 'text-anchor': 'end' });
        P(sv, rr(264, 20, 28, 144, 3), { c: 'sg-ln sg-dm', dl: 1.95, du: 0.6 });
        P(sv, 'M270 32H286M270 39H284M270 46H286M270 80H286M270 87H282M270 128H286M270 135H283', { c: 'sg-ln sg-dm', dl: 2.2, du: 0.5 });
        [20, 68, 116].forEach((y, k) => {
          P(sv, rr(160, y, 92, 44, 5), { dl: 1.95 + k * 0.15, du: 0.55 });
          P(sv, ring(175, y + 22, 7), { c: 'sg-ln sg-dm', dl: 2.15 + k * 0.15, du: 0.4 });
          P(sv, `M188 ${y + 17}H226M188 ${y + 27}H216`, { c: 'sg-ln sg-dm', dl: 2.2 + k * 0.15, du: 0.4 });
          const on = fade(G(sv), 2.75 + k * 0.34, 0.4);
          P(on, `M252 ${y + 22}H264`, { draw: false, c: 'sg-ln sg-hi' });
          P(on, ring(240, y + 22, 6.5), { draw: false, c: 'sg-ln sg-hi', glow: true });
          P(on, check(240, y + 22, 6.5), { draw: false, c: 'sg-ln sg-hi' });
        });
      },

      /* a film strip with a running playhead turns into vertical feed frames */
      video(sv) {
        P(sv, rr(8, 10, 284, 64, 4), { dl: 0, du: 0.75, glow: true });
        P(sv, 'M8 22H292M8 62H292', { c: 'sg-ln sg-dm', dl: 0.2, du: 0.6 });
        const holes = fade(G(sv), 0.45, 0.5);
        let hd = '';
        for (let x = 16; x < 288; x += 13) hd += `M${x} 16H${x + 5}M${x} 68H${x + 5}`;
        P(holes, hd, { draw: false, c: 'sg-ln sg-dm' });
        const PH0 = 0.5, PHD = 1.5, X0 = 14, X1 = 290;
        const cells = [];
        for (let k = 0; k < 5; k++) {
          const x = 15 + k * 55, cx = x + 24.5;
          cells.push(cx);
          const g = fade(G(sv), 0.35 + k * 0.05, 0.5);
          P(g, rr(x, 27, 49, 31, 2), { draw: false, c: 'sg-ln sg-dm' });
          bottle(g, cx - 9 + k * 4.5, 54, 22, { draw: false });
          const lit = fade(G(sv), PH0 + PHD * ((cx - X0) / (X1 - X0)), 0.35);
          P(lit, rr(x, 27, 49, 31, 2), { draw: false, c: 'sg-ln sg-hi', glow: true });
        }
        const ph = move(G(sv), PH0, PHD, X0 - X1, 0, 1, 1, 'linear');
        P(ph, `M${X1} 4V80`, { draw: false, c: 'sg-ln sg-hi', glow: true });
        S('path', { d: `M${X1 - 5} 0H${X1 + 5}L${X1} 5.5Z`, class: 'sg-fill' }, ph);
        const PX = [92, 150, 208];
        PX.forEach((cx, k) => {
          const t0 = 2.1 + k * 0.14;
          P(sv, rr(cx - 23, 88, 46, 80, 7), { dl: t0, du: 0.75, glow: true, glint: 3.4 + k * 0.1, gd: 1.1 });
          P(sv, `M${cx - 6} 94H${cx + 6}`, { c: 'sg-ln sg-dm', dl: t0 + 0.3, du: 0.3 });
          P(sv, `M${cx - 15} 158H${cx + 15}`, { c: 'sg-ln sg-dm', dl: t0 + 0.4, du: 0.3 });
          P(sv, `M${cx - 15} 158H${cx - 15 + 30 * (0.35 + 0.25 * k)}`, { c: 'sg-ln sg-hi', dl: t0 + 0.6, du: 0.6 });
          const b = move(G(sv), t0 + 0.05, 1.05, cells[k + 1] - cx, 43 - 124, 0.65, 0);
          bottle(b, cx, 146, 44, { draw: false, glow: true });
        });
      },

      /* a question to three assistants; your brand lights up in some answers; the cited sources show */
      rank(sv, host) {
        P(sv, 'M18 10H114A10 10 0 0 1 124 20V50A10 10 0 0 1 114 60H44L32 72V60H18A10 10 0 0 1 8 50V20A10 10 0 0 1 18 10Z', { dl: 0, du: 0.65, glow: true });
        const q = fade(G(sv), 0.3, 0.5);
        T(q, 19, 31, 'Best serum for', 'sg-tx-i', 13);
        T(q, 19, 48, 'dry skin?', 'sg-tx-i', 13);
        const NAMES = ['ChatGPT', 'Gemini', 'Perplexity'];
        const HIT = [0, 2];
        const marks = [
          (cx, cy) => `${ring(cx, cy, 8)}${ring(cx, cy, 3)}`,
          (cx, cy) => { let d = ''; for (let j = 0; j < 6; j++) { const a = Math.PI / 6 + j * Math.PI / 3; d += `${j ? 'L' : 'M'}${f1(cx + 8.5 * Math.cos(a))} ${f1(cy + 8.5 * Math.sin(a))}`; } return `${d}Z`; },
          (cx, cy) => `M${cx} ${cy - 9}L${cx + 9} ${cy}L${cx} ${cy + 9}L${cx - 9} ${cy}ZM${cx} ${cy - 4}L${cx + 4} ${cy}L${cx} ${cy + 4}L${cx - 4} ${cy}Z`,
        ];
        NAMES.forEach((nm, k) => {
          const yc = 20 + k * 36;
          P(sv, `M124 34C138 34 134 ${yc} 146 ${yc}`, { c: 'sg-ln sg-dm', dl: 0.45 + k * 0.08, du: 0.5 });
          P(sv, marks[k](158, yc), { dl: 0.6 + k * 0.1, du: 0.5 });
          T(fade(G(sv), 0.7 + k * 0.1, 0.5), 175, yc - 1, nm, 'sg-tx-i', 11.5, { opacity: 0.86 });
          P(sv, `M175 ${yc + 9}H199M204 ${yc + 9}H238M243 ${yc + 9}H266`, { c: 'sg-ln sg-dm', dl: 0.95 + k * 0.1, du: 0.5 });
          const h = HIT.indexOf(k);
          if (h >= 0) {
            const t = 1.7 + h * 0.36;
            P(sv, `M204 ${yc + 9}H238`, { c: 'sg-ln sg-hi', dl: t, du: 0.45, glow: true });
            const s = fade(G(sv), t + 0.3, 0.45);
            S('path', { d: star(281, yc + 4, 5.5), class: 'sg-fill' }, s);
          }
        });
        /* which sources the answers cite */
        T(fade(G(sv), 2.5, 0.4), 146, 134, 'SOURCES CITED', 'sg-tx sg-tx-x', 9);
        [146, 174, 202, 230].forEach((x, k) => {
          P(sv, rr(x, 141, 20, 24, 2.5), { c: 'sg-ln sg-dm', dl: 2.55 + k * 0.08, du: 0.4 });
          P(sv, `M${x + 4} ${149}H${x + 16}M${x + 4} ${155}H${x + 13}`, { c: 'sg-ln sg-dm', dl: 2.65 + k * 0.08, du: 0.3 });
        });
        const cited = fade(G(sv), 3.0, 0.45);
        P(cited, rr(174, 141, 20, 24, 2.5), { draw: false, c: 'sg-ln sg-hi', glow: true });
        const tl = fade(G(sv), 3.2, 0.6);
        T(tl, 8, 110, '2 of 3', 'sg-tx-d', 30);
        T(tl, 8, 129, 'answers name you', 'sg-tx', 10);
        const pill = P(tl, rr(8, 141, 84, 18, 9), { draw: false, c: 'sg-ln sg-dm' });
        const il = T(tl, 50, 153.5, 'ILLUSTRATION', 'sg-tx', 8.5, { 'text-anchor': 'middle' });
        /* text grown for a small screen: the pill grows with it, from its left end */
        host._fit = () => {
          const w = Math.max(84, Math.ceil(il.getComputedTextLength()) + 18);
          pill.setAttribute('d', rr(8, 141, w, 18, 9));
          il.setAttribute('x', f1(8 + w / 2));
        };
      },

      /* research, plan, write, publish, then an AI answer reads the article */
      engine(sv, host) {
        const L = fade(G(sv), 0.1, 0.5);
        [['RESEARCH', 36], ['PLAN', 112], ['WRITE', 188], ['PUBLISH', 264]].forEach(([w, x]) => T(L, x, 80, w, 'sg-tx', 9, { 'text-anchor': 'middle' }));
        /* research: a source, under a lens */
        P(sv, rr(12, 12, 32, 42, 3), { dl: 0, du: 0.55 });
        P(sv, 'M18 22H38M18 29H38M18 36H32', { c: 'sg-ln sg-dm', dl: 0.2, du: 0.4 });
        S('circle', { cx: 46, cy: 44, r: 11, class: 'sg-dk' }, sv);
        P(sv, ring(46, 44, 11), { dl: 0.35, du: 0.5, glow: true, c: 'sg-ln sg-hi' });
        P(sv, 'M54 52L61 59', { dl: 0.6, du: 0.3, c: 'sg-ln sg-hi' });
        /* plan: a content calendar */
        P(sv, 'M66 34H82', { c: 'sg-ln sg-dm', dl: 0.7, du: 0.3, glint: 2.6, gd: 0.6 });
        P(sv, rr(86, 12, 52, 44, 4), { dl: 0.85, du: 0.55 });
        P(sv, 'M86 22H138', { c: 'sg-ln sg-dm', dl: 1.0, du: 0.3 });
        const cal = fade(G(sv), 1.1, 0.4);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
          const lit = (r === 0 && c === 1) || (r === 1 && c === 3) || (r === 2 && c === 0);
          P(cal, rr(91 + c * 11.5, 27 + r * 9.5, 8, 6, 1.4), { draw: false, c: lit ? 'sg-ln sg-hi' : 'sg-ln sg-dm' });
        }
        /* write: the article writes itself */
        P(sv, 'M142 34H160', { c: 'sg-ln sg-dm', dl: 1.3, du: 0.3, glint: 2.85, gd: 0.6 });
        P(sv, rr(166, 8, 44, 52, 3), { dl: 1.45, du: 0.55, glow: true });
        P(sv, 'M173 19H199', { c: 'sg-ln sg-hi', dl: 1.7, du: 0.35 });
        ['M173 28H203', 'M173 35H203', 'M173 42H197', 'M173 49H189'].forEach((d, k) => P(sv, d, { c: 'sg-ln sg-dm', dl: 1.95 + k * 0.18, du: 0.3 }));
        /* publish: on your site */
        P(sv, 'M214 34H230', { c: 'sg-ln sg-dm', dl: 2.6, du: 0.3, glint: 3.1, gd: 0.6 });
        P(sv, rr(234, 10, 60, 48, 4), { dl: 2.7, du: 0.55 });
        P(sv, 'M234 19H294', { c: 'sg-ln sg-dm', dl: 2.85, du: 0.3 });
        const site = fade(G(sv), 2.95, 0.4);
        [239.5, 244, 248.5].forEach((x) => S('circle', { cx: x, cy: 14.5, r: 1.3, class: 'sg-ln sg-dm' }, site));
        P(site, 'M242 28H268', { draw: false, c: 'sg-ln sg-hi' });
        P(site, 'M242 36H286M242 43H280M242 50H272', { draw: false, c: 'sg-ln sg-dm' });
        /* an AI answer reads it */
        P(sv, 'M294 40C306 60 298 116 272 124', { c: 'sg-ln sg-dm', dl: 3.2, du: 0.6 });
        P(sv, `${rr(36, 94, 236, 60, 10)}`, { dl: 3.2, du: 0.7, glow: true });
        P(sv, 'M52 154L46 166L64 154', { dl: 3.6, du: 0.3 });
        const ans = fade(G(sv), 3.5, 0.45);
        S('path', { d: star(56, 113, 7.5), class: 'sg-fill' }, ans);
        T(ans, 72, 112, 'AI ANSWER', 'sg-tx sg-tx-x', 9);
        const tx = P(ans, 'M72 126H252M72 140H160', { draw: false, c: 'sg-ln sg-dm' });
        const cite = fade(G(sv), 3.95, 0.45);
        const pill = P(cite, rr(168, 132, 86, 16, 8), { draw: false, c: 'sg-ln sg-hi', glow: true });
        const pg = cite.querySelector('.sg-gl');
        const ct = T(cite, 211, 143.5, 'your article', 'sg-tx-g', 10, { 'text-anchor': 'middle' });
        /* text grown for a small screen: the pill widens about its centre, the text line before it shortens */
        host._fit = () => {
          const w = Math.max(86, Math.ceil(ct.getComputedTextLength()) + 14);
          const d = rr(f1(211 - w / 2), 132, w, 16, 8);
          pill.setAttribute('d', d);
          if (pg) pg.setAttribute('d', d);
          tx.setAttribute('d', `M72 126H252M72 140H${Math.min(160, Math.floor(211 - w / 2 - 6))}`);
        };
      },

      /* a request types itself; the three other suits light in turn */
      agent(sv, host) {
        P(sv, rr(6, 6, 288, 62, 16), { dl: 0, du: 0.6, glow: true });
        const sp = fade(G(sv), 0.25, 0.4);
        S('path', { d: star(26, 37, 8.5), class: 'sg-fill' }, sp);
        const L = ['Get our new serum ready for the', 'Christmas campaign, in every market.'];
        const chars = [];
        L.forEach((line, li) => {
          const t = S('text', { x: 44, y: 32 + li * 19, class: 'sg-tx sg-tx-i', 'font-size': 12.5 }, sv);
          for (const ch of line) {
            const s = S('tspan', { class: 'sg-ch' }, t);
            s.textContent = ch;
            chars.push(s);
          }
        });
        const TY0 = 0.45, TYC = 0.026, TYE = TY0 + chars.length * TYC;
        host._type = (later) => chars.forEach((c, j) => later(() => c.classList.add('sg-on'), (TY0 + j * TYC) * 1000));
        const SU = [['know', 'Know your brand'], ['make', 'Make the content'], ['found', 'Get found by AI']];
        const CX = [52, 150, 248];
        P(sv, `M150 68V78M${CX[0]} 78H${CX[2]}${CX.map((x) => `M${x} 78V88`).join('')}`, { c: 'sg-ln sg-dm', dl: TYE + 0.1, du: 0.6, glint: TYE + 2.0, gd: 1.2 });
        const LIT = TYE + 0.55;
        const nmT = [], pips = [];
        SU.forEach(([g, nm], j) => {
          const cx = CX[j];
          P(sv, rr(cx - 46, 88, 92, 54, 9), { c: 'sg-ln sg-dm', dl: TYE + 0.2 + j * 0.05, du: 0.5 });
          pips.push(S('use', { href: `#sg-s-${g}`, x: cx - 11, y: 95, width: 22, height: 22, class: 'sg-u sg-f', style: `--dl:${f1(TYE + 0.3)}s;--du:.5s` }, sv));
          nmT.push(T(fade(G(sv), TYE + 0.35, 0.5), cx, 133, nm, 'sg-tx sg-tx-i', 10.5, { 'text-anchor': 'middle', opacity: 0.86 }));
          const on = fade(G(sv), LIT + j * 0.4, 0.4);
          P(on, rr(cx - 46, 88, 92, 54, 9), { draw: false, c: 'sg-ln sg-hi', glow: true });
          pips.push(S('use', { href: `#sg-s-${g}`, x: cx - 11, y: 95, width: 22, height: 22, class: 'sg-u sg-u-hi' }, on));
        });
        /* text grown for a small screen: a name too wide for its box goes onto two lines under a smaller mark */
        host._fit = () => {
          nmT.forEach((t, j) => { t.textContent = SU[j][1]; t.setAttribute('y', 133); });
          const two = nmT.some((t) => t.getComputedTextLength() > 84);
          pips.forEach((u, k) => {
            const cx = CX[k >> 1], z = two ? 16 : 22;
            u.setAttribute('x', cx - z / 2); u.setAttribute('y', two ? 91 : 95);
            u.setAttribute('width', z); u.setAttribute('height', z);
          });
          if (!two) return;
          nmT.forEach((t, j) => {
            const nm = SU[j][1], cx = CX[j];
            const sp = [...nm].map((c, k) => (c === ' ' ? k : -1)).filter((k) => k > 0);
            const cut = sp.reduce((b, k) => (Math.abs(k - nm.length / 2) < Math.abs(b - nm.length / 2) ? k : b), sp[0]);
            const fs = parseFloat(t.getAttribute('font-size'));
            t.textContent = '';
            [nm.slice(0, cut), nm.slice(cut + 1)].forEach((line, li) => {
              const ts = S('tspan', { x: cx, y: f1(121 + li * fs * 1.08) }, t);
              ts.textContent = line;
            });
          });
        };
        T(fade(G(sv), LIT + 3 * 0.4 + 0.15, 0.6), 150, 162, 'Finished work, back to your team.', 'sg-tx sg-tx-i', 11.5, { 'text-anchor': 'middle', opacity: 0.8 });
      },
    };

    /* ---------------- Small "takes in / makes / goes to" drawings (30 × 30) ---------------- */
    const L1 = (d) => `<path class="sg-l" d="${d}"/>`;
    const L2 = (d) => `<path class="sg-l2" d="${d}"/>`;
    const ICONS = {
      site: L1(`${rr(4, 6, 22, 18, 2.5)}M4 11H26`) + L2('M8 16H19M8 20H15'),
      sheet: L1(rr(7, 3.5, 16, 23, 2)) + L2('M10.5 10A1.8 1.8 0 1 1 10.4 10ZM15.5 10A1.8 1.8 0 1 1 15.4 10ZM20.5 10A1.8 1.8 0 1 1 20.4 10Z') + L1('M10.5 16.5H19.5M10.5 20.5H16.5'),
      tools: L1(rr(5, 5, 9, 9, 2) + rr(16, 5, 9, 9, 2) + rr(5, 16, 9, 9, 2)) + L2(rr(16, 16, 9, 9, 2)),
      quote: L1(rr(4, 4, 22, 22, 2.5)) + L1('M9 10.5H21') + L2('M9 15H21M9 19.5H16'),
      voice: L1(rr(5, 5, 20, 7, 3.5)) + L2(rr(5, 14.5, 14, 6, 3) + rr(9, 23, 16, 6, 3)),
      score: L2('M4 21H26') + L1('M4 21H20M20 18.4A2.6 2.6 0 1 1 19.9 18.4Z') + L1('M9 10L12 13L18 6.5'),
      page: L1(rr(7, 3.5, 16, 23, 2)) + L2(rr(10, 7, 6, 6, 1)) + L1('M10 17.5H20M10 21.5H17'),
      pages: L2('M11 6V3.5H25V22H22.5') + L1(rr(5, 7, 16, 20, 2)) + L1('M8.5 13H17.5M8.5 17H17.5M8.5 21H14'),
      market: L1('M5 12L7.5 6H22.5L25 12ZM6.5 12V25H23.5V12') + L2('M13 25V18.5H17V25'),
      photo: L1(rr(4, 6, 22, 18, 2.5)) + L2(`${rr(13, 9.5, 4, 3, 0.6)}${rr(11.5, 13, 7, 8.5, 1.5)}`),
      frames: L1(rr(4, 5, 9, 16, 1.5) + rr(15, 12, 11, 11, 1.5)) + L2(rr(15, 5, 11, 5, 1)),
      repeat: L1('M7.5 13A7.5 7.5 0 0 1 21.2 9.2M22 4.6V9.8H16.8M22.5 17A7.5 7.5 0 0 1 8.8 20.8M8 25.4V20.2H13.2'),
      click: L1(ring(15, 15, 10.5)) + L2(star(15, 15, 5.5)),
      film: L1(`${rr(4, 8, 22, 14, 1.5)}M4 11.5H26M4 18.5H26`) + L2('M13.5 13.2L17.5 15L13.5 16.8Z'),
      feed: L1(rr(10, 3, 11, 24, 2.5)) + L2('M13.5 6.5H17.5M13 23H18'),
      question: L1('M6 6H24V19H14L9 23.5V19H6Z') + L2('M13.2 10.6A1.9 1.9 0 1 1 15.6 12.4C15 12.8 15 13.2 15 14M15 16.3V16.4'),
      named: L2('M5 9H16M5 15H12M5 21H16') + L1(star(21.5, 15, 5)),
      fix: L1('M5 22L11.5 15.5L15.5 19.5L24.5 10.5') + L2('M19.5 10.5H24.5V15.5'),
      research: L2('M4 6H15M4 10.5H12M4 15H10') + L1(`${ring(17, 16, 6.5)}M21.7 20.7L26 25`),
      article: L1(rr(7, 3.5, 16, 23, 2)) + L1('M10.5 9H19.5') + L2('M10.5 14H19.5M10.5 18H19.5M10.5 22H16'),
      spark: L1(star(15, 15, 10)),
      done: L1(ring(15, 15, 11)) + L2('M10 15.5L13.5 19L20.5 11.5'),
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
    const slots = [...root.querySelectorAll('.sg-slot')];
    const deck = $('.sg-deck');
    const table = $('.sg-table');
    const btns = slots.map((s) => $('.sg-hit', s));
    const cards = slots.map((s) => $('.sg-card', s));
    const backs = slots.map((s) => $('.sg-back', s));
    const arts = slots.map((s) => $('.sg-art', s));
    const bins = slots.map((s) => $('.sg-bin', s));
    const sheens = slots.map((s) => $('.sg-sheen', s));
    const turnbacks = slots.map((s) => $('.sg-turnback', s));
    const names = slots.map((s) => $('.sg-name', s).textContent.trim());
    const prevB = $('.sg-prev'), nextB = $('.sg-next'), closeB = $('.sg-close');
    const rprev = $('.sg-rprev'), rnext = $('.sg-rnext');
    const rowctl = $('.sg-rowctl');
    const dotsBox = $('.sg-dots');
    const live = $('.sg-live');
    const tabs = [...root.querySelectorAll('.sg-tab')];
    const suitbar = $('.sg-suitbar');
    const suitsK = $('.sg-suits-k');
    const panel = $('.sg-panel');
    const glinesBox = $('.sg-glines');
    const glines = [...root.querySelectorAll('.sg-gline')];
    const nextSuitB = $('.sg-nextsuit');
    const hintRowT = $('.sg-hint-row .sg-hint-t');
    const hintFanT = $('.sg-hint-fan .sg-hint-t');
    const KEYS = tabs.map((t) => t.dataset.g);
    const SUITN = tabs.map((t) => $('.sg-tab-n', t).textContent.trim());
    const groupOf = slots.map((s) => KEYS.indexOf(s.dataset.g));
    const members = (g) => slots.map((_, i) => i).filter((i) => groupOf[i] === g);
    const NUM = ['no', 'one', 'two', 'three', 'four'];

    const gp = $('.sg-guil-p');
    if (gp) gp.setAttribute('d', guilloche());
    root.querySelectorAll('.sg-ic').forEach((el) => {
      el.innerHTML = `<svg viewBox="0 0 30 30" focusable="false">${ICONS[el.dataset.ic] || ''}</svg>`;
    });
    arts.forEach((a) => { const fn = ART[a.dataset.art]; if (fn) fn(svgFor(a), a); });
    root.classList.add('sg-js');

    /* ---------------- State ---------------- */
    const mqRM = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rm = mqRM.matches;
    root.classList.toggle('sg-rm', rm);
    let mode = '';
    let suit = 0;           // the suit on the table
    let cur = [];           // its slot indexes, in order
    let open = -1;          // fan: the card at the centre (slot index)
    let flipped = -1;       // row: the card turned over (slot index)
    let active = 0;         // row: the centred card (slot index)
    let hover = -1;
    let geo = null;
    let timers = [];
    let dots = [];
    let dealT = 0, dealing = false, anims = [];
    const later = (fn, ms) => { if (ms <= 0) { fn(); return; } timers.push(setTimeout(fn, ms)); };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 56;
    const barH = () => (mode === 'row' ? suitbar.offsetHeight - 16 : 0);
    const say = (msg) => { if (live) live.textContent = msg; };
    const pos = (i) => cur.indexOf(i);
    const N = () => cur.length;

    const armArt = (i) => {
      const a = arts[i];
      if (!a || rm) return;
      a.classList.remove('sg-play');
      a.querySelectorAll('.sg-on').forEach((c) => c.classList.remove('sg-on'));
      a.classList.add('sg-arm');
      void a.getBoundingClientRect();
    };
    const playArt = (i) => {
      const a = arts[i];
      if (!a || rm || !a.classList.contains('sg-arm')) return;
      void a.getBoundingClientRect();
      a.classList.add('sg-play');
      if (a._type) a._type(later);
    };
    const resetArt = (i) => { arts[i].classList.remove('sg-arm', 'sg-play'); };
    /* Drawing text never shows under 10 px. Where the drawing is scaled down (phones, short
       screens) a label grows back to 10 px with its tracking dropped; a mono caption (sg-tx-x)
       that would have to grow by more than 15% is hidden instead, as the drawing reads without it. */
    const TXMIN = 10;
    const fitArt = (i) => {
      const a = arts[i], sv = a && a.firstElementChild;
      if (!sv) return;
      const s = Math.min(sv.clientWidth / 300, sv.clientHeight / 170);
      if (!s) return;
      sv.querySelectorAll('text').forEach((t) => {
        const b = +(t.dataset.fs || (t.dataset.fs = t.getAttribute('font-size')));
        const f = TXMIN / (b * s);
        const off = f > 1.15 && t.classList.contains('sg-tx-x');
        t.classList.toggle('sg-tx-off', off);
        t.classList.toggle('sg-tx-z', f > 1 && !off);
        t.setAttribute('font-size', f > 1 && !off ? Math.ceil((TXMIN / s) * 10) / 10 : b);
      });
      if (a._fit) a._fit(s);
    };

    const setTabs = () => {
      slots.forEach((s, i) => {
        const up = s.classList.contains('sg-flipped');
        btns[i].tabIndex = up ? -1 : 0;
        turnbacks[i].tabIndex = up && mode === 'row' ? 0 : -1;
        btns[i].setAttribute('aria-expanded', String(up));
      });
    };

    /* ---------------- Fan geometry ---------------- */
    const fanTf = (i, drop = 0) => {
      const u = pos(i) - (N() - 1) / 2;
      const x = u * geo.pitch;
      const y = geo.fy - geo.oh / 2 + u * u * 7 + drop;
      return `translate(${f1(x)}px, ${f1(y)}px) rotate(${f1(u * 3.8)}deg) scale(${geo.s.toFixed(4)})`;
    };
    const openTf = (i) => `translate(${f1(hasDeal(i) ? geo.ox : 0)}px, ${f1(geo.oy - geo.oh / 2)}px) rotate(0deg) scale(1)`;
    const pileTf = () => `translate(0px, ${f1(geo.fy - geo.oh / 2 + 34)}px) rotate(0deg) scale(${(geo.s * 0.94).toFixed(4)})`;
    const place = (i) => {
      const s = slots[i];
      if (mode !== 'fan' || !geo) { s.style.transform = ''; return; }
      if (pos(i) < 0) return;
      s.style.transform = open === i ? openTf(i) : fanTf(i, open >= 0 ? 28 : 0);
    };

    const layoutFan = (vw, vh) => {
      const tw = table.clientWidth;
      const n = N();
      const fw = Math.min(262, tw / 4.5);
      const fh = fw / AR;
      const oh = Math.round(clamp(vh - navH() - 46 - 18 - 36, 470, 700));
      const ow = Math.round(oh * AR);
      /* the fan sits close under the suit line; the open card may rise over the (dimmed) heading */
      const fy = Math.round(fh / 2 + 40);
      const th0 = Math.round(fy + fh / 2 + 112);
      const headroom = table.getBoundingClientRect().top - root.getBoundingClientRect().top - 12;
      const oy = Math.max(th0 - 64 - oh / 2, oh / 2 - headroom);
      const th = Math.round(Math.max(th0, oy + oh / 2 + 64));
      const pitch = n > 1 ? Math.min(fw * 0.9, (tw - fw * 1.14) / (n - 1)) : 0;
      /* G: the spread of real outputs sits right of the open card; card and spread are centred together */
      const da = Math.max(0, Math.min(tw - ow - DGAP, 800));
      const ox = Math.round(ow / 2 - (ow + DGAP + da) / 2);
      geo = { fw, fh, ow, oh, s: fw / ow, th, fy, oy, pitch, ox, da };
      const st = root.style;
      st.setProperty('--sg-ow', `${ow}px`);
      st.setProperty('--sg-oh', `${oh}px`);
      st.setProperty('--sg-th', `${th}px`);
      st.setProperty('--sg-fy', `${fy}px`);
      st.setProperty('--sg-hy', `${Math.round(fy + fh / 2 + 44)}px`);
      st.setProperty('--sg-oc', `${Math.round(geo.oy)}px`);
      st.setProperty('--sg-cb', `${Math.round(geo.oy + oh / 2 + 18)}px`);
      st.setProperty('--sg-lift', `${f1(22 / geo.s)}px`);
      st.setProperty('--sg-dl', `${Math.round(tw / 2 + ox + ow / 2 + DGAP)}px`);
      st.setProperty('--sg-dt', `${Math.round(oy - oh / 2)}px`);
      st.setProperty('--sg-da', `${Math.round(da)}px`);
      st.setProperty('--sg-ox', `${open >= 0 && hasDeal(open) ? ox : 0}px`);
      cur.forEach((i) => place(i));
    };

    /* how much taller the cards must be for the fullest back (all suits, so the height holds) */
    const backNeed = () => {
      const was = slots.map((s) => s.hidden);
      slots.forEach((s) => { s.hidden = false; });
      let need = 0;
      bins.forEach((b, i) => {
        const a = arts[i];
        const over = b.scrollHeight - b.clientHeight;
        const short = (a.clientWidth * 170) / 300 - a.offsetHeight;
        need = Math.max(need, over + Math.max(0, short));
      });
      slots.forEach((s, i) => { s.hidden = was[i]; });
      return Math.ceil(need);
    };
    const layoutRow = (vw, vh) => {
      const dw = deck.clientWidth || vw;
      const phone = vw < 600;
      const gap = phone ? 8 : 16;
      let w = phone ? dw - 2 * (gap + 24) : Math.min(400, dw * 0.56);
      let h;
      if (phone) {
        /* as tall as the screen allows under the pinned suit bar, but still a playing card */
        h = Math.min(w / 0.53, Math.max(vh - navH() - barH() - 64, w * 1.7));
      } else {
        h = w / 0.6;
        const hMax = vh - navH() - barH() - 120;
        if (h > hMax) {
          h = Math.max(hMax, 540);
          w = Math.min(w, Math.max(340, h * 0.64));
        }
      }
      const st = root.style;
      st.setProperty('--sg-ow', `${Math.round(w)}px`);
      st.setProperty('--sg-oh', `${Math.round(h)}px`);
      /* then taller if any back needs it, so its text and its full-width drawing all show */
      for (let k = 0, more = backNeed(); k < 2 && more > 0; k++, more = backNeed()) {
        h += more;
        st.setProperty('--sg-oh', `${Math.round(h)}px`);
      }
      st.setProperty('--sg-gap', `${gap}px`);
      st.setProperty('--sg-pad', `${Math.max(0, Math.round((dw - w) / 2))}px`);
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
      root.classList.add('sg-nt');
      if (m !== mode) {
        stopDeal();
        undeal(false);
        if (open >= 0) { const i = open; open = -1; slots[i].classList.remove('sg-open', 'sg-flipped', 'sg-landed'); resetArt(i); root.classList.remove('sg-is-open'); }
        if (flipped >= 0) { slots[flipped].classList.remove('sg-flipped', 'sg-landed'); resetArt(flipped); flipped = -1; }
        slots.forEach((s) => { s.classList.remove('sg-dim', 'sg-hover', 'sg-going', 'sg-active', 'sg-touched', 'sg-invite'); s.inert = false; });
        cards.forEach((c) => { c.style.transform = ''; });
        suitbar.inert = false;
        clearTimers();
        mode = m;
        root.classList.toggle('sg-fan', m === 'fan');
        root.classList.toggle('sg-row', m === 'row');
        placeDealBox();
        if (m === 'fan' && !root.dataset.sgTouched && cur.length) slots[cur[0]].classList.add('sg-invite');
        if (m === 'row') deck.tabIndex = 0; else deck.removeAttribute('tabindex');
        labelDeck();
        setTabs();
      }
      if (m === 'fan') layoutFan(vw, vh); else { layoutRow(vw, vh); setActive(active, true); }
      cur.forEach(fitArt);
      fitDeal();
      stuck();
      void root.offsetWidth;
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('sg-nt')));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(layout); };

    /* ---------------- Suits: pick a group, deal its cards ---------------- */
    const labelDeck = () => {
      const n = N();
      deck.setAttribute('aria-label', `${SUITN[suit]}, ${NUM[n] || n} card${n === 1 ? '' : 's'}${mode === 'row' && n > 1 ? ', scrolls sideways' : ''}`);
    };
    const buildDots = () => {
      dotsBox.textContent = '';
      dots = cur.map((i, p) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sg-dot';
        b.setAttribute('aria-label', `Card ${p + 1} of ${cur.length}, ${names[i]}`);
        b.appendChild(document.createElement('span'));
        b.addEventListener('click', () => scrollToPos(p));
        dotsBox.appendChild(b);
        return b;
      });
      rowctl.classList.toggle('sg-one', cur.length < 2);
      if (hintRowT) hintRowT.textContent = cur.length < 2 ? 'Tap the card to turn it over' : 'Swipe or tap a card';
      if (hintFanT) hintFanT.textContent = cur.length < 2 ? 'Tap the card to turn it over' : 'Tap a card to turn it over';
    };
    const updateNextSuit = () => {
      const last = suit >= KEYS.length - 1;
      nextSuitB.hidden = last;
      if (last) return;
      $('.sg-ns-t', nextSuitB).textContent = SUITN[suit + 1];
      $('use', nextSuitB).setAttribute('href', `#sg-s-${KEYS[suit + 1]}`);
      nextSuitB.setAttribute('aria-label', `Next suit, ${SUITN[suit + 1]}`);
    };
    const showVisible = () => { slots.forEach((s, i) => { s.hidden = groupOf[i] !== suit; }); };
    const stopDeal = () => {
      clearTimeout(dealT);
      dealT = 0;
      anims.forEach((a) => a.cancel());
      anims = [];
      if (dealing) showVisible();
      dealing = false;
    };
    const putAway = () => {
      undeal(false);
      if (open >= 0) {
        const i = open;
        open = -1;
        slots[i].classList.remove('sg-open', 'sg-flipped', 'sg-landed', 'sg-going');
        resetArt(i);
        root.classList.remove('sg-is-open');
        suitbar.inert = false;
      }
      if (flipped >= 0) { slots[flipped].classList.remove('sg-flipped', 'sg-landed'); resetArt(flipped); flipped = -1; }
      /* sg-touched goes too: a card shown again must not replay its turn shading */
      slots.forEach((x) => { x.classList.remove('sg-dim', 'sg-going', 'sg-hover', 'sg-invite', 'sg-touched'); x.inert = false; });
      hover = -1;
      cards.forEach((c) => { c.style.transform = ''; });
      clearTimers();
    };
    const EASE_IN = 'cubic-bezier(.4, 0, .2, 1)';
    const EASE_DEAL = 'cubic-bezier(.2, .7, .2, 1)';
    const dealFan = (old) => {
      const pile = pileTf();
      old.forEach((i, k) => {
        const s = slots[i];
        anims.push(s.animate([{ transform: s.style.transform, opacity: 1 }, { transform: pile, opacity: 0 }], { duration: 420, delay: k * 30, easing: EASE_IN, fill: 'forwards' }));
      });
      dealT = setTimeout(() => {
        anims.forEach((a) => a.cancel());
        anims = [];
        showVisible();
        layout();
        const from = pileTf();
        cur.forEach((i, p) => {
          const s = slots[i];
          anims.push(s.animate([{ transform: from, opacity: 0 }, { transform: s.style.transform, opacity: 1 }], { duration: 820, delay: p * 140, easing: EASE_DEAL, fill: 'backwards' }));
        });
        dealT = setTimeout(() => { anims = []; dealing = false; dealT = 0; }, 820 + cur.length * 140);
      }, 440 + old.length * 30);
    };
    const dealRow = (old) => {
      old.forEach((i) => {
        anims.push(cards[i].animate([{ opacity: 1, transform: 'translateX(0px)' }, { opacity: 0, transform: 'translateX(-28px)' }], { duration: 260, easing: EASE_IN, fill: 'forwards' }));
      });
      dealT = setTimeout(() => {
        anims.forEach((a) => a.cancel());
        anims = [];
        showVisible();
        layout();
        cur.forEach((i, p) => {
          anims.push(cards[i].animate([{ opacity: 0, transform: 'translateX(64px)' }, { opacity: 1, transform: 'translateX(0px)' }], { duration: 640, delay: p * 90, easing: EASE_DEAL, fill: 'backwards' }));
        });
        dealT = setTimeout(() => { anims = []; dealing = false; dealT = 0; }, 640 + cur.length * 90);
      }, 280);
    };
    const setSuit = (g, how = {}) => {
      g = clamp(g, 0, KEYS.length - 1);
      if (g === suit && cur.length && !how.force) return;
      stopDeal();
      putAway();
      const old = cur.filter((i) => !slots[i].hidden);
      suit = g;
      cur = members(g);
      active = cur[0];
      tabs.forEach((t, j) => {
        const on = j === g;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', tabs[g].id);
      glines.forEach((l, j) => {
        l.hidden = false;
        l.classList.toggle('sg-off', j !== g);
        l.setAttribute('aria-hidden', String(j !== g));
        l.classList.remove('sg-in');
        if (j === g && how.anim) { void l.offsetWidth; l.classList.add('sg-in'); }
      });
      buildDots();
      updateNextSuit();
      labelDeck();
      if (how.anim) touch();
      const deal = how.anim && !rm && mode && old.length && !root.hidden;
      if (!deal) { showVisible(); layout(); }
      else {
        dealing = true;
        if (mode === 'fan') dealFan(old); else dealRow(old);
      }
      setTabs();
      if (how.anim) say(`${SUITN[g]}: ${NUM[cur.length]} card${cur.length === 1 ? '' : 's'} on the table.`);
    };
    /* bring the group line and the first card into view under the pinned suit bar (row only) */
    const showTable = (always) => {
      if (mode !== 'row') return;
      const d = glinesBox.getBoundingClientRect().top - (navH() + barH() + 14);
      if (d < -2 || (always && Math.abs(d) > 2)) window.scrollBy({ top: d, behavior: rm ? 'auto' : 'smooth' });
    };

    /* ======================================================================
       G · THE DEAL
       What each card deals, built from window.WORK_DATA (its strings are already HTML-escaped).
       Only genuine, unedited outputs. Mini Apps, Rank Monitor (it scores a made-up brand at 0),
       Content Engine (its article has invented statistics) and the Agent deal nothing.
       ====================================================================== */
    const D = window.WORK_DATA;
    const dealBox = $('.sg-deal');
    const dealList = dealBox && $('.sg-dealt', dealBox);
    const dealK = dealBox && $('.sg-deal-k', dealBox);
    const tableHome = dealBox && dealBox.parentNode;
    const rowHome = $('.sg-hint-row');
    const lb = $('.sg-lb');
    const lbBody = lb && $('.sg-lb-body', lb);
    const lbK = lb && $('.sg-lb-k', lb);
    const nbsp = (t) => String(t).replace(/ /g, '&nbsp;');
    /* "Made by <tool> · <date> · unedited": a line may break after a dot, never before one or inside the date */
    const stamp = (verb, tool, date) => `<p class="sg-stamp"><span>${verb} ${tool}&nbsp;· ${nbsp(date)}&nbsp;· unedited</span></p>`;
    const USE = (id) => `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><use href="#sg-i-${id}"/></svg>`;
    const SZ = '(min-width: 1200px) 250px, (min-width: 600px) 252px, 74vw';
    const pic = (s, l, alt, eager) => {
      const set = (f) => (l ? `${s[f]} ${s.w}w, ${l[f]} ${l.w}w` : `${s[f]} ${s.w}w`);
      return `<picture><source type="image/webp" srcset="${set('webp')}" sizes="${SZ}"><img src="${s.jpg}" srcset="${set('jpg')}" sizes="${SZ}" alt="${alt}" width="${s.w}" height="${s.h}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"></picture>`;
    };
    const big = (im, alt) => `<picture><source type="image/webp" srcset="${im.webp}"><img src="${im.jpg}" alt="${alt}" width="${im.w}" height="${im.h}" decoding="async"></picture>`;
    const item = (k) => D && D.items.find((x) => x.key === k);
    const PALETTE = [['Warm Cream', '#F4EEE4'], ['Warm Charcoal', '#2B2722'], ['Sand', '#E4D8C6'], ['Soft Clay', '#C9B29A'], ['Sage Label Green', '#B9C2AE'], ['Muted Gold', '#B39363']];
    const BB_DATE = '30 Nov 2026';   // Brand Book "Nara" learning run (reel-usecase/nara/MANIFEST.md §3)
    /* Brand Voice: whole sentences, quoted only if they appear word for word in the generated page */
    const VOICE = [
      ['mask', 'Some nights call for less effort and more care.'],
      ['toner', 'In hot, humid weather, that first layer matters. It should feel fresh, not heavy, and supportive, not complicated.'],
      ['sun-fluid', 'It helps sunscreen feel like something you can use every day, not something you have to tolerate.'],
    ];

    const paper = (p, full) => `<article class="sg-paper" lang="${p.lang}">
        <div class="sg-paper-top" lang="en"><span class="sg-paper-mk">${p.label} · ${p.langName}</span><span class="sg-paper-ex">${full ? 'Excerpt · unedited' : 'Excerpt'}</span></div>
        <h4>${p.title}</h4>
        <ul>${(full ? p.bullets : p.bullets.slice(0, 2)).map(([b, d]) => (d && full ? `<li><b>${b}</b><small>${d}</small></li>` : `<li>${b}</li>`)).join('')}</ul>
        ${full ? `<p class="sg-para">${p.para}</p>` : ''}
      </article>`;

    const buildDeals = () => {
      const out = {};
      if (!D || !D.items) return out;
      const T = D.tool;
      /* Brand Book: the logo it holds, the palette and type it learned */
      if (D.logo) {
        const logo = `<picture><source type="image/webp" srcset="${D.logo.webp}"><img src="${D.logo.png}" alt="Nara Skincare logo" width="${D.logo.w}" height="${D.logo.h}" loading="lazy" decoding="async"></picture>`;
        const pal = `<div class="sg-palbox"><ul class="sg-pal">${PALETTE.map(([n, c]) => `<li><i style="--c:${c}"></i><b>${n}</b><code>${c}</code></li>`).join('')}</ul></div>`;
        const type = `<div class="sg-type"><p class="sg-type-aa" aria-hidden="true"><span>Aa</span><span>Aa</span></p><p class="sg-type-n">Jost</p><p class="sg-type-w">Light 300 · Regular 400</p><p class="sg-type-abc" aria-hidden="true">Daily Hydrating Serum</p></div>`;
        const learned = stamp('Learned by', 'Brand Book', BB_DATE);
        out.brand = {
          k: 'What Brand Book learned from Nara', cols: 3, maxW: 232,
          items: [
            { t: 'Nara’s logo', html: `<div class="sg-dc-ph sg-logo-ph">${logo}</div><p class="sg-dc-cap">Logo</p><p class="sg-stamp"><span>From Nara’s own files · kept in Brand Book</span></p>`, lb: () => `<div class="sg-dc-ph sg-logo-ph">${logo.replace(' loading="lazy"', '')}</div><div class="sg-lb-foot"><p class="sg-dc-cap">Logo</p><p class="sg-stamp"><span>From Nara’s own files · kept in Brand Book</span></p></div>` },
            { t: 'The palette Brand Book learned', html: `${pal}<p class="sg-dc-cap">Palette</p>${learned}`, lb: () => `${pal}<div class="sg-lb-foot"><p class="sg-dc-cap">Palette, six colours</p>${learned}</div>` },
            { t: 'The type Brand Book learned', html: `${type}<p class="sg-dc-cap">Type</p>${learned}`, lb: () => `${type}<div class="sg-lb-foot"><p class="sg-dc-cap">Type</p>${learned}</div>` },
          ],
        };
      }
      /* Brand Voice: no learned voice score exists, so it deals copy written in Nara's voice */
      const vs = VOICE.map(([k, q]) => {
        const it = item(k), p = it && it.pdp.find((x) => x.lang === 'en');
        return p && p.para.includes(q) ? { it, p, q } : null;
      }).filter(Boolean);
      if (vs.length) {
        out.voice = {
          k: 'Copy written in Nara’s Brand Voice', cols: 3, maxW: 236,
          items: vs.map(({ it, p, q }) => {
            const st = stamp('Written by', T.pdp, p.date);
            const top = `<div class="sg-paper-top"><span class="sg-paper-mk">${it.name}</span><span class="sg-paper-ex">Own site · excerpt</span></div>`;
            return {
              t: `${it.name}, own site copy`,
              html: `<div class="sg-paper sg-quote" lang="en">${top}<blockquote>${q}</blockquote></div>${st}`,
              lb: () => `<div class="sg-paper sg-quote" lang="en">${top}<blockquote>${q}</blockquote><p class="sg-para">${p.para}</p></div><div class="sg-lb-foot">${st}</div>`,
            };
          }),
        };
      }
      const serum = item('serum');
      /* AI PDP: the serum's page for Shopee TH, Tokopedia ID and the own site */
      if (serum && serum.pdp.length) {
        out.pdp = {
          k: 'One serum, a page for each market', cols: 3, maxW: 252,
          items: serum.pdp.map((p) => {
            const st = stamp('Made by', T.pdp, p.date);
            return { t: `Product page excerpt, ${p.label}, ${p.langName}`, html: `${paper(p)}${st}`, lb: () => `${paper(p, true)}<div class="sg-lb-foot">${st}</div>` };
          }),
        };
      }
      /* AI Image Studio: packshot, lifestyle, the Thai infographic, and one template across three markets */
      if (serum) {
        const im = [];
        const pk = serum.images.find((x) => x.kind === 'Packshot' && x.label === '30 ml') || serum.images.find((x) => x.kind === 'Packshot');
        const ls = serum.images.find((x) => x.kind === 'Lifestyle');
        [[pk, `Packshot · ${pk && pk.label}`], [ls, 'Lifestyle']].forEach(([x, cap]) => {
          if (!x) return;
          const st = stamp('Made by', T.image, x.date);
          im.push({ t: `${x.alt}`, html: `<div class="sg-dc-ph">${pic(x.s, x.l, x.alt)}</div><p class="sg-dc-cap">${cap}</p>${st}`, lb: () => `<div class="sg-lb-media">${big(x.l, x.alt)}</div><div class="sg-lb-foot"><p class="sg-dc-cap">${cap}</p>${st}</div>` });
        });
        /* made on staging on 30 Nov 2026 (MANIFEST §6); web copies in media/work-g/ */
        const ig = { s: { webp: 'media/work-g/infographic-th-640.webp', jpg: 'media/work-g/infographic-th-640.jpg', w: 640, h: 640 }, l: { webp: 'media/work-g/infographic-th-1200.webp', jpg: 'media/work-g/infographic-th-1200.jpg', w: 1200, h: 1200 } };
        const igAlt = 'Nara Daily Hydrating Serum infographic in Thai, five callouts around the bottle';
        const igSt = stamp('Made by', T.image, '30 Nov 2026');
        im.push({ t: 'Infographic, Thai', ar: '1 / 1', html: `<div class="sg-dc-ph">${pic(ig.s, ig.l, igAlt)}</div><p class="sg-dc-cap">Infographic · Thai</p>${igSt}`, lb: () => `<div class="sg-lb-media">${big(ig.l, igAlt)}</div><div class="sg-lb-foot"><p class="sg-dc-cap">Infographic · Thai</p>${igSt}</div>` });
        serum.frames.forEach((f) => {
          const alt = `Nara campaign frame for ${f.label}`;
          const st = stamp('Made by', T.frame, f.date);
          im.push({ t: `Campaign frame, ${f.label}`, ar: '1 / 1', html: `<div class="sg-dc-ph">${pic(f.img, null, alt)}</div><p class="sg-dc-cap">${f.label}</p>${st}`, lb: () => `<div class="sg-lb-media">${big(f.img, alt)}</div><div class="sg-lb-foot"><p class="sg-dc-cap">${f.label} · one template, three markets</p>${st}</div>` });
        });
        out.image = { k: 'Made for the serum, in Nara’s look', cols: 3, maxW: 232, items: im };
      }
      /* AI Video Studio: the real 9:16 clip, muted; its source is set only once it is dealt */
      const gs = item('gift-set');
      if (gs && gs.video) {
        const v = gs.video;
        const st = stamp('Made by', T.video, v.date);
        const label = 'Video: a slow push-in on the Nara Christmas Gift Set';
        out.video = {
          k: 'A five-second film from one still', cols: 1, maxW: 300,
          items: [{
            t: 'Christmas Gift Set film, 9:16', ar: '9 / 16', cls: 'sg-dc--v',
            html: `<div class="sg-dc-ph"><video muted loop playsinline preload="none" poster="${v.posterJpg}" data-src="${v.mp4}" aria-label="${label}"></video><button class="sg-vbtn" type="button" aria-label="Play video">${USE('play')}</button></div><p class="sg-dc-cap">Christmas Gift Set · 9:16</p>${st}`,
            lb: () => `<div class="sg-lb-media"><video muted loop playsinline preload="auto" poster="${v.posterJpg}" src="${v.mp4}" aria-label="${label}"></video><button class="sg-vbtn" type="button" aria-label="Play video">${USE('play')}</button></div><div class="sg-lb-foot"><p class="sg-dc-cap">Christmas Gift Set · 9:16 · muted</p>${st}</div>`,
          }],
        };
      }
      return out;
    };
    const DEALS = buildDeals();
    const keyOf = (i) => (slots[i] ? slots[i].dataset.k : '');
    const hasDeal = (i) => !!(dealBox && i >= 0 && DEALS[keyOf(i)] && DEALS[keyOf(i)].items.length);

    /* state: what is dealt now, its animations, its video */
    let dealt = null;            // { key, slot, spec, els: [li] }
    let dealAnims = [];
    let dealIO = null;
    let vio = null, vSeen = false, vUserPaused = false;
    const DEAL_EASE = 'cubic-bezier(.2, .7, .2, 1)';
    const BACK_EASE = 'cubic-bezier(.4, 0, .2, 1)';
    const ROT = [-1.1, .7, -.5, .9, -.8, .5];

    /* fan: the spread lives in the table; row: it moves under the deck's controls */
    const placeDealBox = () => {
      if (!dealBox) return;
      if (mode === 'row' && rowHome && dealBox.previousElementSibling !== rowHome) rowHome.after(dealBox);
      else if (mode !== 'row' && dealBox.parentNode !== tableHome) tableHome.insertBefore(dealBox, $('.sg-scrim'));
    };
    /* fan: columns and card width so the spread fits the open card's height */
    const fitDeal = () => {
      if (!dealt || mode !== 'fan' || !geo) return;
      const sp = dealt.spec, st = root.style;
      const cols = Math.min(sp.cols, dealt.els.length);
      const GX = 20;
      st.setProperty('--sg-dc', cols);
      let w = Math.min(sp.maxW, (geo.da - (cols - 1) * GX) / cols);
      const head = $('.sg-deal-head', dealBox);
      const EXTRA = 64;      // the spread may reach down beside the open card's control row
      let need = 0;
      for (let k = 0; k < 4; k++) {
        st.setProperty('--sg-dw', `${Math.floor(w)}px`);
        st.setProperty('--sg-dpb', '0px');
        const room = geo.oh + EXTRA - 8 - head.offsetHeight - 18;
        const h = dealList.offsetHeight;
        need = head.offsetHeight + 18 + h;
        if (h <= room || w <= 170) break;
        w = Math.max(170, w * (room / h) * 0.985);
      }
      /* fits beside the card alone: centre it on the card, not on card plus controls */
      st.setProperty('--sg-dpb', `${need <= geo.oh - 8 ? EXTRA : Math.max(0, Math.round(geo.oh + EXTRA - need) - 4)}px`);
    };
    const vid = () => (dealt ? dealList.querySelector('video') : null);
    const setVBtn = (v) => {
      const b = v && v.parentNode.querySelector('.sg-vbtn');
      if (!b) return;
      const on = !v.paused;
      b.innerHTML = USE(on ? 'pause' : 'play');
      b.setAttribute('aria-label', on ? 'Pause video' : 'Play video');
    };
    /* the dealt clip plays only while it is dealt, on screen, not paused by the visitor and not behind the lightbox */
    const syncVideo = () => {
      const v = vid();
      if (!v) return;
      const go = vSeen && !vUserPaused && !(lb && lb.open) && !root.hidden;
      if (go && v.paused) { const p = v.play(); if (p) p.catch(() => {}); } else if (!go && !v.paused) v.pause();
      setVBtn(v);
    };
    const startVideo = () => {
      const v = vid();
      if (!v) return;
      v.src = v.dataset.src;          // the clip loads only now that it is dealt
      vUserPaused = rm;               // reduced motion: no autoplay, the play button starts it
      vSeen = false;
      v.addEventListener('play', () => setVBtn(v));
      v.addEventListener('pause', () => setVBtn(v));
      if ('IntersectionObserver' in window) {
        vio = new IntersectionObserver(([e]) => { vSeen = e.isIntersecting && e.intersectionRatio >= 0.4; syncVideo(); }, { threshold: [0, 0.4, 0.7] });
        vio.observe(v);
      } else { vSeen = true; syncVideo(); }
    };
    const stopVideo = () => {
      if (vio) { vio.disconnect(); vio = null; }
      const v = vid();
      if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    };
    const cancelDealAnims = () => { dealAnims.forEach((a) => a.cancel()); dealAnims = []; };
    const clearDeal = () => {
      cancelDealAnims();
      if (dealIO) { dealIO.disconnect(); dealIO = null; }
      stopVideo();
      dealt = null;
      if (dealBox) { dealBox.hidden = true; dealBox.classList.remove('sg-wait'); dealList.textContent = ''; }
    };
    /* where a dealt card starts: fan, from behind the open card's centre; row, from the deck above */
    const fromTf = (li) => {
      if (mode === 'fan' && geo) {
        const tw = table.clientWidth;
        const cx = tw / 2 + geo.ox - (dealBox.offsetLeft + li.offsetLeft + li.offsetWidth / 2);
        const cy = geo.oy - (dealBox.offsetTop + li.offsetTop + li.offsetHeight / 2);   // li's offsetParent is the deal box
        return `translate(${f1(cx)}px, ${f1(cy)}px) rotate(0deg) scale(.42)`;
      }
      return 'translate(0px, -56px) rotate(0deg) scale(.94)';
    };
    const runDeal = () => {
      if (!dealt) return;
      dealBox.classList.remove('sg-wait');
      if (rm) return;
      dealt.els.forEach((li, k) => {
        const rest = getComputedStyle(li).transform;
        const to = rest && rest !== 'none' ? rest : 'none';
        const fan = mode === 'fan';
        dealAnims.push(li.animate(
          [{ transform: fromTf(li), opacity: 0 }, { opacity: 1, offset: fan ? 0.32 : 0.4 }, { transform: to, opacity: 1 }],
          { duration: fan ? 780 : 640, delay: k * (fan ? 90 : 80), easing: DEAL_EASE, fill: 'backwards' }));
      });
      const head = $('.sg-deal-head', dealBox);
      dealAnims.push(head.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 200, easing: 'ease', fill: 'backwards' }));
    };
    const deal = (i) => {
      if (!hasDeal(i)) return;
      if ((mode === 'fan' && open !== i) || (mode === 'row' && flipped !== i)) return;
      clearDeal();
      const key = keyOf(i), sp = DEALS[key];
      dealK.textContent = sp.k;
      dealBox.setAttribute('aria-label', `${names[i]}: ${sp.k}, real work for Nara, our demo brand`);
      dealList.innerHTML = sp.items.map((it, k) => `<li class="sg-dc${it.cls ? ' ' + it.cls : ''}" style="--rr:${ROT[k % ROT.length]}deg${it.ar ? `;--ar:${it.ar}` : ''}"><div class="sg-dc-in">${it.html}</div><button class="sg-dc-open" type="button" aria-haspopup="dialog" data-n="${k}"><span class="sg-vh">See it larger: ${it.t}</span><span class="sg-dc-z" aria-hidden="true">${USE('zoom')}</span></button></li>`).join('');
      dealt = { key, slot: i, spec: sp, els: [...dealList.children] };
      dealBox.hidden = false;
      fitDeal();
      startVideo();
      if (rm) { runDeal(); }
      else if (mode === 'row' && 'IntersectionObserver' in window) {
        /* row: the cards wait out of sight and are dealt as the row scrolls into view */
        dealBox.classList.add('sg-wait');
        dealIO = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return;
          dealIO.disconnect(); dealIO = null;
          runDeal();
        }, { threshold: 0.2 });
        dealIO.observe(dealList);
      } else runDeal();
      const n = sp.items.length;
      later(() => say(`${names[i]} dealt ${NUM[n] || n} piece${n === 1 ? '' : 's'} of real work for Nara${mode === 'row' ? ', below the cards' : ''}.`), 700);
    };
    /* put the dealt cards back into the card (reverse order), then clear */
    const undeal = (animate) => {
      if (!dealt) return;
      if (!animate || rm || dealBox.hidden || dealBox.classList.contains('sg-wait')) { clearDeal(); return; }
      if (dealIO) { dealIO.disconnect(); dealIO = null; }
      stopVideo();
      cancelDealAnims();
      const els = dealt.els, n = els.length, mine = dealt;
      const done = els.map((li, k) => {
        const a = li.animate([{ transform: getComputedStyle(li).transform, opacity: 1 }, { transform: fromTf(li), opacity: 0 }],
          { duration: 380, delay: (n - 1 - k) * 40, easing: BACK_EASE, fill: 'forwards' });
        dealAnims.push(a);
        return a.finished;
      });
      dealAnims.push($('.sg-deal-head', dealBox).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }));
      Promise.all(done).then(() => { if (dealt === mine) clearDeal(); }, () => {});
    };

    /* ---------- the lightbox: a dealt card, larger ---------- */
    let lbFrom = null, lbT = 0;
    const lbVideo = () => (lb ? lb.querySelector('video') : null);
    const syncLbVideo = (play) => {
      const v = lbVideo(); if (!v) return;
      const b = v.parentNode.querySelector('.sg-vbtn');
      if (play) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
      if (b) { b.innerHTML = USE(play ? 'pause' : 'play'); b.setAttribute('aria-label', play ? 'Pause video' : 'Play video'); }
    };
    const openLB = (n, from) => {
      if (!lb || !dealt || !dealt.spec.items[n]) return;
      const it = dealt.spec.items[n];
      clearTimeout(lbT);
      lbFrom = from;
      lbK.textContent = `${names[dealt.slot]} · ${it.t}`;
      lbBody.innerHTML = it.lb();
      lbBody.tabIndex = 0;
      const sbw = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.overflow = 'hidden';
      if (sbw > 0) document.body.style.paddingRight = `${sbw}px`;
      if (!lb.open) lb.showModal();
      syncVideo();
      syncLbVideo(!rm);
      $('.sg-lb-x', lb).focus();
      if (rm) lb.classList.add('sg-on'); else requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('sg-on')));
    };
    const closeLB = () => {
      if (!lb || !lb.open) return;
      lb.classList.remove('sg-on');
      syncLbVideo(false);
      if (rm) lb.close(); else lbT = setTimeout(() => { if (lb.open) lb.close(); }, 240);
    };
    if (lb) {
      lb.addEventListener('close', () => {
        lb.classList.remove('sg-on');
        const v = lbVideo(); if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
        lbBody.textContent = '';
        document.documentElement.style.overflow = ''; document.body.style.paddingRight = '';
        if (lbFrom && lbFrom.isConnected) lbFrom.focus({ preventScroll: true });
        lbFrom = null;
        syncVideo();
      });
      lb.addEventListener('cancel', (e) => { e.preventDefault(); closeLB(); });
      $('.sg-lb-x', lb).addEventListener('click', closeLB);
      lb.addEventListener('click', (e) => {
        if (e.target === lb) { closeLB(); return; }
        if (e.target.closest('.sg-vbtn')) { const v = lbVideo(); syncLbVideo(v && v.paused); }
      });
      /* keep Tab inside (the rest of the page is already inert under a modal dialog) */
      lb.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        const f = [...lb.querySelectorAll('button, [href], [tabindex]')].filter((x) => x.tabIndex >= 0 && x.getClientRects().length);
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      });
    }
    if (dealList) {
      dealList.addEventListener('click', (e) => {
        const vb = e.target.closest('.sg-vbtn');
        if (vb) {
          const v = vid();
          if (v) { vUserPaused = !v.paused; if (vUserPaused) v.pause(); else vSeen = true; syncVideo(); }
          return;
        }
        const o = e.target.closest('.sg-dc-open');
        if (o) openLB(+o.dataset.n, o);
      });
    }

    /* ---------------- Fan: open, close, step ---------------- */
    const touch = () => {
      root.dataset.sgTouched = '1';
      slots.forEach((s) => s.classList.remove('sg-invite'));
    };
    const updateBar = () => {
      const p = pos(open), n = N();
      const pv = p > 0 ? cur[p - 1] : -1, nx = p < n - 1 ? cur[p + 1] : -1;
      prevB.disabled = pv < 0;
      nextB.disabled = nx < 0;
      prevB.setAttribute('aria-label', pv >= 0 ? `Previous card, ${names[pv]}` : 'Previous card');
      nextB.setAttribute('aria-label', nx >= 0 ? `Next card, ${names[nx]}` : 'Next card');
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
      if (mode !== 'fan' || pos(i) < 0 || i === open || dealing) return;
      clearTimers();
      touch();
      setHover(-1);
      const prev = open;
      if (prev >= 0) {
        undeal(true);
        const p = slots[prev];
        p.classList.remove('sg-open', 'sg-flipped', 'sg-landed');
        p.classList.add('sg-going');
        later(() => { p.classList.remove('sg-going'); resetArt(prev); }, rm ? 0 : 900);
      }
      open = i;
      const s = slots[i];
      root.style.setProperty('--sg-ox', `${hasDeal(i) ? geo.ox : 0}px`);
      root.classList.add('sg-is-open');
      suitbar.inert = true;
      cur.forEach((j) => { slots[j].classList.toggle('sg-dim', j !== i); slots[j].inert = j !== i; });
      s.classList.remove('sg-going');
      s.classList.add('sg-open', 'sg-touched');
      armArt(i);
      cur.forEach((j) => place(j));
      if (rm) { s.classList.add('sg-flipped', 'sg-landed'); deal(i); }
      else {
        later(() => s.classList.add('sg-flipped'), 130);
        later(() => { s.classList.add('sg-landed'); playArt(i); deal(i); }, 130 + FLIP);
      }
      setTabs();
      btns[i].setAttribute('aria-expanded', 'true');
      updateBar();
      ensureVisible();
      if (focus) backs[i].focus({ preventScroll: true });
      say(`${names[i]}, card ${pos(i) + 1} of ${N()} in ${SUITN[suit]}, turned over.`);
    };
    const closeCard = (focus = true) => {
      if (open < 0) return;
      clearTimers();
      const i = open;
      open = -1;
      undeal(true);
      const s = slots[i];
      s.classList.remove('sg-open', 'sg-flipped', 'sg-landed');
      s.classList.add('sg-going');
      later(() => { s.classList.remove('sg-going'); resetArt(i); }, rm ? 0 : 900);
      root.classList.remove('sg-is-open');
      suitbar.inert = false;
      slots.forEach((x) => { x.classList.remove('sg-dim'); x.inert = false; });
      cur.forEach((j) => place(j));
      setTabs();
      if (focus) btns[i].focus({ preventScroll: true });
      say(`Back to the ${SUITN[suit]} cards.`);
    };
    const setHover = (i) => {
      if (i === hover) return;
      if (hover >= 0) {
        slots[hover].classList.remove('sg-hover');
        cards[hover].style.transform = '';
      }
      hover = i;
      if (i >= 0) {
        slots[i].classList.add('sg-hover');
        if (i !== cur[0]) touch();
      }
    };

    /* ---------------- Row: flip in place, track the centred card ---------------- */
    const centreLeft = (i) => {
      const s = slots[i];
      return s && !s.hidden ? s.offsetLeft + s.offsetWidth / 2 - deck.clientWidth / 2 : 0;
    };
    const nearest = () => {
      const c = deck.scrollLeft + deck.clientWidth / 2;
      let best = cur[0], bd = Infinity;
      cur.forEach((j) => { const s = slots[j]; const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - c); if (d < bd) { bd = d; best = j; } });
      return best;
    };
    const scrollToPos = (p) => {
      p = clamp(p, 0, N() - 1);
      deck.scrollTo({ left: centreLeft(cur[p]), behavior: rm ? 'auto' : 'smooth' });
    };
    const unflipRow = (i, focus = false) => {
      if (i < 0) return;
      const s = slots[i];
      s.classList.remove('sg-flipped', 'sg-landed');
      if (flipped === i) { flipped = -1; undeal(true); }
      clearTimers();
      later(() => resetArt(i), rm ? 0 : FLIP);
      setTabs();
      if (focus) btns[i].focus({ preventScroll: true });
    };
    const flipRow = (i) => {
      if (mode !== 'row' || pos(i) < 0 || dealing) return;
      if (flipped >= 0 && flipped !== i) unflipRow(flipped);
      clearTimers();
      touch();
      flipped = i;
      const s = slots[i];
      s.classList.add('sg-touched', 'sg-flipped');
      armArt(i);
      if (rm) { s.classList.add('sg-landed'); deal(i); }
      else later(() => { s.classList.add('sg-landed'); playArt(i); deal(i); }, FLIP - 60);
      setTabs();
      backs[i].focus({ preventScroll: true });
      const r = s.getBoundingClientRect();
      const vt = navH() + barH() + 6, vb = window.innerHeight - 8;
      if (r.top < vt || r.bottom > vb) {
        const d = r.height > vb - vt ? r.top - vt : (r.top + r.bottom) / 2 - (vt + vb) / 2;
        window.scrollBy({ top: d, behavior: rm ? 'auto' : 'smooth' });
      }
      say(`${names[i]}, turned over.`);
    };
    const setActive = (i, force) => {
      if (pos(i) < 0) i = cur[0];
      if (i === active && !force) return;
      active = i;
      const p = pos(i);
      slots.forEach((s, j) => s.classList.toggle('sg-active', j === i));
      dots.forEach((d, j) => d.setAttribute('aria-current', String(j === p)));
      rprev.disabled = p <= 0;
      rnext.disabled = p >= N() - 1;
      if (flipped >= 0 && flipped !== i) unflipRow(flipped);
    };
    let sraf = 0;
    deck.addEventListener('scroll', () => {
      if (mode !== 'row' || sraf || dealing) return;
      sraf = requestAnimationFrame(() => { sraf = 0; setActive(nearest()); });
    }, { passive: true });

    /* the suit bar's backing shows only while it is pinned under the nav */
    const stuck = () => {
      /* pinned = the bar sits under the nav and its label has scrolled away above it */
      const bt = suitbar.getBoundingClientRect().top;
      const on = mode === 'row' && bt <= navH() + 0.5 && suitsK.getBoundingClientRect().bottom < bt - 5;
      suitbar.classList.toggle('sg-stuck', on);
    };
    let wraf = 0;
    window.addEventListener('scroll', () => {
      if (mode !== 'row' || wraf) return;
      wraf = requestAnimationFrame(() => { wraf = 0; stuck(); });
    }, { passive: true });

    /* ---------------- Events ---------------- */
    tabs.forEach((t, j) => {
      t.addEventListener('click', () => {
        if (j !== suit) setSuit(j, { anim: true });
        showTable();
      });
      t.addEventListener('keydown', (e) => {
        let k = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') k = (j + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') k = (j - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') k = 0;
        else if (e.key === 'End') k = tabs.length - 1;
        if (k < 0) return;
        e.preventDefault();
        tabs[k].focus();
        setSuit(k, { anim: true });
      });
    });
    nextSuitB.addEventListener('click', () => {
      if (suit >= KEYS.length - 1) return;
      setSuit(suit + 1, { anim: true });
      tabs[suit].focus({ preventScroll: true });
      showTable(true);
    });
    slots.forEach((s, i) => {
      s.addEventListener('click', (e) => {
        if (dealing) return;
        if (mode === 'fan') {
          if (open === i) return;
          openCard(i);
          return;
        }
        if (e.target.closest('.sg-turnback')) { unflipRow(i, true); return; }
        if (i !== nearest()) { scrollToPos(pos(i)); return; }
        if (s.classList.contains('sg-flipped')) { unflipRow(i, true); return; }
        flipRow(i);
      });
      s.addEventListener('pointerenter', (e) => {
        if (mode !== 'fan' || open >= 0 || dealing || e.pointerType === 'touch') return;
        setHover(i);
      });
      s.addEventListener('pointerleave', () => { if (hover === i) setHover(-1); });
      s.addEventListener('pointermove', (e) => {
        if (mode !== 'fan' || open >= 0 || dealing || e.pointerType === 'touch') return;
        if (hover !== i) setHover(i);
        const r = s.getBoundingClientRect();
        const nx = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
        const ny = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
        if (!rm) cards[i].style.transform = `rotateX(${f1(-ny * 12)}deg) rotateY(${f1(nx * 16)}deg)`;
        if (geo) sheens[i].style.transform = `translate(${f1((nx + 0.5) * geo.ow)}px, ${f1((ny + 0.5) * geo.oh)}px)`;
      });
      btns[i].addEventListener('focus', () => {
        if (mode === 'fan' && open < 0 && !dealing && btns[i].matches(':focus-visible')) setHover(i);
      });
      btns[i].addEventListener('blur', () => { if (mode === 'fan' && hover === i) setHover(-1); });
    });
    $('.sg-scrim').addEventListener('click', () => closeCard());
    closeB.addEventListener('click', () => closeCard());
    prevB.addEventListener('click', () => { const p = pos(open); if (p > 0) openCard(cur[p - 1], false); });
    nextB.addEventListener('click', () => { const p = pos(open); if (p >= 0 && p < N() - 1) openCard(cur[p + 1], false); });
    rprev.addEventListener('click', () => scrollToPos(pos(active) - 1));
    rnext.addEventListener('click', () => scrollToPos(pos(active) + 1));
    root.addEventListener('keydown', (e) => {
      if (lb && lb.open) return;
      if (mode === 'fan' && open >= 0) {
        const p = pos(open);
        if (e.key === 'Escape') { e.preventDefault(); closeCard(); }
        else if (e.key === 'ArrowLeft' && p > 0) { e.preventDefault(); openCard(cur[p - 1], false); }
        else if (e.key === 'ArrowRight' && p < N() - 1) { e.preventDefault(); openCard(cur[p + 1], false); }
      } else if (mode === 'row' && flipped >= 0 && e.key === 'Escape') {
        e.preventDefault(); unflipRow(flipped, true);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mode === 'fan' && open >= 0 && !(lb && lb.open) && !root.contains(document.activeElement)) closeCard(false);
    });

    const onRM = () => { rm = mqRM.matches; root.classList.toggle('sg-rm', rm); syncVideo(); };
    if (mqRM.addEventListener) mqRM.addEventListener('change', onRM);
    window.addEventListener('resize', queue);
    if (window.ResizeObserver) new ResizeObserver(queue).observe(root);
    root.addEventListener('sc:show', () => layout());
    setSuit(0, { force: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);

    window.SC_G = {
      suit: (g) => setSuit(typeof g === 'string' ? KEYS.indexOf(g) : g, { anim: true }),
      open: (i) => openCard(typeof i === 'string' ? slots.findIndex((s) => s.dataset.k === i) : i),
      close: () => closeCard(),
      flip: (i) => flipRow(typeof i === 'string' ? slots.findIndex((s) => s.dataset.k === i) : i),
      layout,
      dealt: () => (dealt ? dealt.key : null),
    };
  }
}
