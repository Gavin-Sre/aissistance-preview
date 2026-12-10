/* Showcase D · The dial.
   A turnable dial: drag or swipe it, flick it, use the arrow buttons, tap a product's
   mark, tap a group button, use the arrow keys (Page Up / Page Down jump a group), or
   the mouse wheel while the pointer rests on it.

   Nine products sit round the dial, 40° apart, in four groups. The ring carries two
   engraved tracks: the group arcs with their names (outer) and the product names
   (inner), and a detent dot for each product on the group arc.

   One number drives everything: the rotor angle in degrees (clockwise positive).
   Product k sits at the top when the angle is -40·k. While the visitor drags, the
   angle goes through a detent curve that slows the dial near each product and speeds
   it between them, so it feels like it clicks. On release the dial eases into the
   nearest detent (with the flick's momentum, never past it, never bouncing).
   The window drawings are keyed to the same angle: the outgoing one turns a little
   with the dial and undraws while the incoming one draws on, so a slow drag scrubs
   between them. Once the dial has settled, that product's short story plays once.
   The text beside the dial follows the product the dial is heading to, so a group
   jump changes the text once, not once per detent it passes.
   Reduced motion: no momentum, no scrubbing, instant changes, finished drawings. */
{
  const root = document.getElementById('the-dial');
  if (root) {
    const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
    let RM = RMQ.matches;
    const q = s => root.querySelector(s);
    const qa = (s, el = root) => [...el.querySelectorAll(s)];
    const N = 9, STEP = 40;
    const NAMES = ['Brand Book', 'Brand Voice', 'AI PDP', 'AI Image Studio', 'Mini Apps', 'AI Video Studio', 'AI Rank Monitor', 'Content Engine', 'AI Commerce Agent'];
    // dial labels, longest first; the longest set that fits the arc is used
    const TIERS = [
      NAMES.map(n => n.toUpperCase()),
      ['BRAND BOOK', 'BRAND VOICE', 'AI PDP', 'IMAGE STUDIO', 'MINI APPS', 'VIDEO STUDIO', 'RANK MONITOR', 'CONTENT ENGINE', 'COMMERCE AGENT'],
      ['BOOK', 'VOICE', 'AI PDP', 'IMAGE', 'MINI APPS', 'VIDEO', 'MONITOR', 'CONTENT', 'AGENT'],
    ];
    const GROUPS = [
      { name: 'Know your brand', p: [0, 1] },
      { name: 'Make the content', p: [2, 3, 4, 5] },
      { name: 'Get found by AI', p: [6, 7] },
      { name: 'Ask for it', p: [8] },
    ];
    const GROUP_OF = []; GROUPS.forEach((g, gi) => g.p.forEach(k => { GROUP_OF[k] = gi; }));

    const dial = q('.sd-dial'), rotor = q('.sd-rotor'), marks = q('.sd-marks'), glass = q('.sd-glass'), sweep = q('.sd-sweep');
    const panels = qa('.sd-panel'), glines = qa('.sd-gline'), gbtns = qa('.sd-gbtn'), countB = q('.sd-count b');
    const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
    const mod = (v, m) => ((v % m) + m) % m;
    const near0 = (v, m) => v - m * Math.round(v / m);      // wrap into [-m/2, m/2]
    const f1 = n => Math.round(n * 10) / 10;
    const smooth = l => l * l * (3 - 2 * l);

    /* ───────── dial marks (rotor SVG, centre 0,0, rotor radius 288, face edge 266) ───────── */
    const R_P = 209, R_G = 243, R_A = 261.5, GAP = 3.2;     // product baseline, group baseline, group arc
    const polar = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [f1(r * Math.cos(a)), f1(r * Math.sin(a))]; };
    const arcD = (r, a1, a2) => { const [ax, ay] = polar(r, a1), [bx, by] = polar(r, a2); return `M${ax} ${ay}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${bx} ${by}`; };
    const sector = (r1, r2, a1, a2) => {
      const [p1x, p1y] = polar(r2, a1), [p2x, p2y] = polar(r2, a2), [p3x, p3y] = polar(r1, a2), [p4x, p4y] = polar(r1, a1);
      return `M${p1x} ${p1y}A${r2} ${r2} 0 0 1 ${p2x} ${p2y}L${p3x} ${p3y}A${r1} ${r1} 0 0 0 ${p4x} ${p4y}Z`;
    };
    {
      const tx = (cls, href, s) => `<text class="${cls}"><textPath href="#${href}" startOffset="50%" text-anchor="middle">${s}</textPath></text>`;
      let mk = '', gr = '', minor = '';
      for (let i = 0; i < N; i++) {
        const s = TIERS[0][i];
        mk += `<g class="sd-mk" data-mark="${i}" transform="rotate(${i * STEP})">
          <path class="sd-hit" d="${sector(196, 288, -STEP / 2, STEP / 2)}"/>
          ${tx('sd-mk-cut', 'sd-arc-cut', s)}${tx('sd-mk-base', 'sd-arc', s)}
          <circle class="sd-det" cy="${-R_A}" r="2.4"/>
          <g class="sd-mk-lit" style="opacity:0">${tx('sd-mk-glow', 'sd-arc', s)}${tx('sd-mk-hot', 'sd-arc', s)}<circle class="sd-det-glow" cy="${-R_A}" r="5"/><circle class="sd-det-hot" cy="${-R_A}" r="2.6"/></g>
        </g>`;
      }
      GROUPS.forEach((g, gi) => {
        const a1 = g.p[0] * STEP - STEP / 2 + GAP, a2 = g.p[g.p.length - 1] * STEP + STEP / 2 - GAP, c = (a1 + a2) / 2;
        const ends = [a1, a2].map(a => { const [x1, y1] = polar(R_A - 4, a), [x2, y2] = polar(R_A + 3.5, a); return `M${x1} ${y1}L${x2} ${y2}`; }).join('');
        const label = g.name.toUpperCase();
        gr += `<g class="sd-grp" data-group="${gi}">
          <path class="sd-garc" d="${arcD(R_A, a1, a2)}"/><path class="sd-gend" d="${ends}"/>
          <g transform="rotate(${f1(c)})">${tx('sd-gl-cut', 'sd-garc-cut', label)}${tx('sd-gl-base', 'sd-garc-p', label)}</g>
          <g class="sd-grp-lit" style="opacity:0">
            <path class="sd-garc-glow" d="${arcD(R_A, a1, a2)}"/><path class="sd-garc-hot" d="${arcD(R_A, a1, a2)}"/><path class="sd-gend-hot" d="${ends}"/>
            <g transform="rotate(${f1(c)})">${tx('sd-gl-hot', 'sd-garc-p', label)}</g>
          </g>
        </g>`;
        // fine engraved ticks along the arc, between the detents
        for (let a = a1 + 5; a < a2 - 2; a += 5) {
          if (Math.abs(near0(a, STEP)) < 3) continue;
          const [x1, y1] = polar(R_A + .5, a), [x2, y2] = polar(R_A + 3.2, a); minor += `M${x1} ${y1}L${x2} ${y2}`;
        }
      });
      marks.innerHTML = `
        <defs>
          <path id="sd-arc" d="${arcD(R_P, -90, 90)}"/>
          <path id="sd-arc-cut" d="${arcD(R_P + 1.4, -90, 90)}"/>
          <path id="sd-garc-p" d="${arcD(R_G, -90, 90)}"/>
          <path id="sd-garc-cut" d="${arcD(R_G + 1.4, -90, 90)}"/>
          <linearGradient id="sd-liq" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style="stop-color:var(--gold-hi)"/><stop offset=".5" style="stop-color:var(--gold-mid)"/><stop offset="1" style="stop-color:var(--gold-deep)"/>
          </linearGradient>
          <linearGradient id="sd-glint-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#fff3d0" stop-opacity="0"/><stop offset=".5" stop-color="#fff3d0" stop-opacity=".55"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="sd-dimple-g" cx=".5" cy=".5" r=".6">
            <stop offset="0" style="stop-color:var(--gold-deep)"/><stop offset=".7" style="stop-color:var(--gold-mid)"/><stop offset="1" style="stop-color:var(--gold-hi)"/>
          </radialGradient>
        </defs>
        <circle class="sd-ring" r="266"/>
        <path class="sd-ticks" d="${minor}"/>
        <g transform="rotate(${STEP / 2})"><rect class="sd-dimple" x="-7" y="-287" width="14" height="22" rx="7"/><path class="sd-dimple-line" d="M0 -282V-270"/></g>
        ${gr}${mk}`;
    }
    const litEls = qa('.sd-mk-lit', marks), glitEls = qa('.sd-grp-lit', marks);
    const labelEls = qa('.sd-mk', marks).map(g => ({ paths: qa('textPath', g), base: g.querySelector('.sd-mk-base') }));
    const groupEls = qa('.sd-grp', marks).map(g => ({ g, base: g.querySelector('.sd-gl-base') }));

    /* ───────── window drawings (each 400×400, centre 200,200) ───────── */
    const rr = (x, y, w, h, r = 3) => `M${f1(x + r)} ${y}H${f1(x + w - r)}Q${x + w} ${y} ${x + w} ${f1(y + r)}V${f1(y + h - r)}Q${x + w} ${y + h} ${f1(x + w - r)} ${y + h}H${f1(x + r)}Q${x} ${y + h} ${x} ${f1(y + h - r)}V${f1(y + r)}Q${x} ${y} ${f1(x + r)} ${y}Z`;
    const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    const bottle = (cx, by, h) => {   // a dropper serum bottle standing on y = by
      const s = h / 100, X = v => f1(cx + v * s), Y = v => f1(by + v * s);
      return {
        body: `M${X(-21)} ${Y(-52)}Q${X(-21)} ${Y(-62)} ${X(-12)} ${Y(-62)}H${X(12)}Q${X(21)} ${Y(-62)} ${X(21)} ${Y(-52)}V${Y(-5)}Q${X(21)} ${Y(0)} ${X(16)} ${Y(0)}H${X(-16)}Q${X(-21)} ${Y(0)} ${X(-21)} ${Y(-5)}Z`,
        cap: `M${X(-8)} ${Y(-62)}V${Y(-70)}M${X(8)} ${Y(-70)}V${Y(-62)}M${X(-11)} ${Y(-70)}H${X(11)}V${Y(-77)}H${X(-11)}ZM${X(-6.5)} ${Y(-77)}V${Y(-92)}Q${X(-6.5)} ${Y(-100)} ${X(0)} ${Y(-100)}Q${X(6.5)} ${Y(-100)} ${X(6.5)} ${Y(-92)}V${Y(-77)}`,
        label: rr(f1(cx - 13 * s), f1(by - 50 * s), f1(26 * s), f1(17 * s), f1(2 * s)),
        liquid: `M${X(-17)} ${Y(-27)}H${X(17)}V${Y(-7)}Q${X(17)} ${Y(-4)} ${X(14)} ${Y(-4)}H${X(-14)}Q${X(-17)} ${Y(-4)} ${X(-17)} ${Y(-7)}Z`,
      };
    };
    const btl = (cx, by, h) => { const b = bottle(cx, by, h); return b.body + b.cap; };
    const P = (d, c = 'l', x = '') => `<path class="${c}" d="${d}"${x}/>`;
    const FL = (d, fill = 'url(#sd-liq)', x = '') => `<path class="f" d="${d}" style="fill:${fill}"${x}/>`;
    const TX = (x, y, s, c = 'tx', a = 'middle', extra = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}"${extra}>${s}</text>`;
    const G = (c, style, inner) => `<g class="${c}"${style ? ` style="${style}"` : ''}>${inner}</g>`;
    const ST = (style, inner) => G('st', style, inner);
    const SL = (d, t, c = '') => P(d, `sl${c ? ' ' + c : ''}`, ` style="--t:${t}s"`);
    const check = (x, y) => `M${x - 4.5} ${y}L${x - 1.2} ${y + 3.4}L${x + 5} ${y - 3.6}`;

    const DRAWS = [
      // 0 · Brand Book: the bottle, and its colours, type, logo and photo style gather round it
      () => {
        const b = bottle(200, 300, 176);
        return `<defs><clipPath id="sd-clip-b"><path d="${b.body}"/></clipPath></defs>
          ${P(b.body)}${P(b.cap)}${P(b.label, 'l dim')}${FL(b.liquid, 'url(#sd-liq)', ' fill-opacity=".85"')}
          <g class="sty">
            ${ST('--t:.15s;--x:-10px;--y:-10px', P(rr(64, 110, 96, 36, 18), 'k') +
              `<circle cx="82" cy="128" r="8.5" style="fill:var(--gold-deep);stroke:none"/><circle cx="102" cy="128" r="8.5" style="fill:var(--gold-mid);stroke:none"/><circle cx="122" cy="128" r="8.5" style="fill:var(--gold);stroke:none"/><circle cx="142" cy="128" r="8.5" style="fill:var(--cream);stroke:none"/>`)}
            ${SL('M140 150Q160 166 166 196', .45)}
            ${ST('--t:.55s;--x:10px;--y:-10px', `<text class="aa" x="292" y="146" text-anchor="middle">Aa</text>` + P('M266 160H318', 'k dim'))}
            ${SL('M262 166Q240 178 236 196', .85)}
            ${ST('--t:.95s;--x:-10px;--y:10px', P(circ(106, 262, 22), 'k') + P('M106 249L117 262L106 275L95 262Z', 'k') + `<circle cx="106" cy="262" r="3" style="fill:var(--gold-hi);stroke:none"/>`)}
            ${SL('M130 260Q148 256 162 248', 1.2)}
            ${ST('--t:1.3s;--x:10px;--y:10px', P(rr(266, 236, 66, 52, 4), 'k') + P(circ(286, 254, 6), 'k dim') + P('M271 282L291 264L304 275L313 268L327 282', 'k'))}
            ${SL('M266 262Q252 256 238 248', 1.55)}
            <g clip-path="url(#sd-clip-b)"><path class="gl" d="M140 64H260V124H140Z"/></g>
          </g>`;
      },
      // 1 · Brand Voice: what you have written becomes one voice; new lines are checked against it
      () => {
        const cards = [86, 168, 250], lines = [[222, 284], [248, 266], [274, 278]];
        return `${cards.map(x => P(rr(x, 72, 64, 44, 4)) + P(`M${x + 10} 86H${x + 54}M${x + 10} 95H${x + 46}M${x + 10} 104H${x + 50}`, 'l dim')).join('')}
          ${P(rr(72, 140, 256, 42, 21))}
          ${lines.map(([y, x2]) => P(`M104 ${y}H${x2}`, 'l dim') + P(circ(314, y, 8), 'l dim')).join('')}
          <g class="sty">
            ${cards.map((x, i) => SL(`M${x + 32} 116C${x + 32} 130 ${170 + 30 * i} 128 ${170 + 30 * i} 140`, f1(.15 + .1 * i))).join('')}
            ${ST('--t:.6s;--y:5px', TX(200, 167, 'calm · clear · warm', 'tx tw'))}
            ${SL('M200 182V206', 1.05)}
            ${lines.map(([y], i) => ST(`--t:${f1(1.3 + .24 * i)}s;--s:.7`, P(circ(314, y, 8), 'k hot') + P(check(314, y), 'k hot'))).join('')}
            ${ST('--t:2.15s', P(rr(122, 298, 156, 30, 15), 'k dim') + TX(200, 318, 'On voice', 'tx tag'))}
          </g>`;
      },
      // 2 · AI PDP: one page (or the whole catalogue) splits into a page per market
      () => {
        const rows = [['EN', 'your site'], ['TH', 'Lazada'], ['VI', 'Shopee'], ['ID', 'Tokopedia'], ['MS', 'Lazada']];
        const ys = [96, 148, 200, 252, 304];
        return `<g class="src">${P(rr(58, 126, 80, 124, 5), 'l dim')}${P(rr(52, 132, 80, 124, 5), 'l dim')}${P(rr(46, 138, 80, 124, 5))}${P('M57 151H103')}${P(rr(56, 162, 60, 46, 3), 'l dim')}${P(btl(86, 202, 34))}${P('M56 222H116M56 232H108M56 242H116M56 252H94', 'l dim')}</g>
          <g class="sty">${rows.map((r, i) => {
            const y = ys[i];
            return SL(`M126 200C146 200 140 ${y} 160 ${y}`, f1(.55 + .09 * i)) +
              ST(`--t:${f1(.7 + .11 * i)}s;--x:-22px`, P(rr(160, y - 17, 26, 34, 2), 'k') + P(`M165 ${y - 9}H181M165 ${y - 3}H181M165 ${y + 3}H177`, 'k dim') +
                `<text class="tx" x="198" y="${y + 6}"><tspan class="cd">${r[0]}</tspan><tspan class="nm"> · ${r[1]}</tspan></text>`);
          }).join('')}</g>`;
      },
      // 3 · AI Image Studio: your photo plus a sheet of offers becomes a set of frames in every size
      () => {
        const b = bottle(138, 154, 64);
        const rows = [98, 120, 142];
        const fr = [
          { f: rr(76, 202, 56, 98, 4), b: [104, 270, 46], o: rr(88, 280, 32, 11, 5.5), tag: '9:16', tx: 104, ln: 'M86 216H112' },
          { f: rr(146, 218, 82, 82, 4), b: [172, 290, 54], o: rr(192, 236, 28, 11, 5.5), tag: '1:1', tx: 187, ln: 'M192 258H220M192 267H214' },
          { f: rr(242, 232, 96, 56, 4), b: [266, 280, 38], o: rr(288, 244, 40, 11, 5.5), tag: '16:9', tx: 290, ln: 'M288 264H328M288 273H318' },
        ];
        return `${P(rr(92, 78, 92, 86, 4))}${P(b.body)}${P(b.cap)}${P(b.label, 'l dim')}${FL(b.liquid, 'url(#sd-liq)', ' fill-opacity=".8"')}
          ${P('M200 113V129M192 121H208', 'l dim')}
          ${P(rr(216, 78, 92, 86, 4))}${rows.map(y => P(rr(226, y - 6, 12, 12, 2), 'l dim') + P(`M246 ${y}H296`, 'l dim')).join('')}
          <g class="sty">
            ${SL('M138 164C138 182 200 176 200 194', .15)}${SL('M262 164C262 182 200 176 200 194', .25)}
            ${fr.map((f, i) => SL(`M200 194C200 ${i === 1 ? 206 : 200} ${f1(f.tx)} ${i === 1 ? 206 : 196} ${f1(f.tx)} ${[202, 218, 232][i]}`, f1(.45 + .06 * i))).join('')}
            ${fr.map((f, i) =>
              ST(`--t:${f1(.6 + .3 * i)}s`, `<path class="f lq" d="${rr(226, rows[i] - 6, 12, 12, 2)}" style="fill:url(#sd-liq)"/>`) +
              ST(`--t:${f1(.7 + .3 * i)}s;--y:-10px`, P(f.f, 'k') + P(btl(...f.b), 'k') + P(f.ln, 'k dim') + `<path class="f lq" d="${f.o}" style="fill:url(#sd-liq)"/>`)).join('')}
            ${fr.map((f, i) => ST(`--t:${f1(1.6 + .08 * i)}s`, TX(f.tx, 326, f.tag, 'tx tag'))).join('')}
          </g>`;
      },
      // 4 · Mini Apps: one press runs a repeat job: your product into a banner, checked feature cards
      () => {
        const cy = [104, 134, 164];
        return `${P(rr(70, 104, 120, 84, 5))}${P('M82 124H132M82 135H118', 'l dim')}${P(rr(82, 150, 40, 14, 7), 'l dim')}
          <g class="ou">${P(rr(146, 142, 30, 34, 4) + rr(150, 134, 22, 8, 2), 'l dim')}</g>
          ${cy.map(y => P(rr(214, y, 116, 24, 4)) + P(`M224 ${y + 12}H${y === 134 ? 282 : 292}`, 'l dim')).join('')}
          ${P(rr(130, 250, 140, 44, 22))}${TX(200, 277, 'Run', 'tx mono run')}
          <g class="sty">
            ${ST('--t:.15s', `<path class="f lq" d="${rr(130, 250, 140, 44, 22)}" style="fill:url(#sd-liq)"/>` + TX(200, 277, 'Run', 'tx mono run-on'))}
            ${SL('M176 250C176 222 130 214 130 192', .5)}${SL('M224 250C224 222 272 214 272 192', .55)}
            ${ST('--t:.95s;--y:-12px', (() => { const bb = bottle(161, 178, 50); return P(bb.body, 'k') + P(bb.cap, 'k') + `<path class="f" d="${bb.liquid}" style="fill:url(#sd-liq)"/>`; })())}
            ${cy.map((y, i) => ST(`--t:${f1(1.15 + .22 * i)}s;--s:.7`, P(circ(314, y + 12, 7), 'k hot') + P(check(314, y + 12), 'k hot'))).join('')}
          </g>`;
      },
      // 5 · AI Video Studio: a playhead runs the film strip, then it becomes vertical and square feeds
      () => {
        let top = '', bot = '';
        for (let x = 68; x <= 328; x += 14) { top += rr(x, 102, 6, 4, 1); bot += rr(x, 146, 6, 4, 1); }
        const fx = [60, 130, 200, 270];
        const feeds = [{ x: 96, y: 192, w: 60, h: 106, bh: 46 }, { x: 164, y: 206, w: 72, h: 72, bh: 40 }, { x: 244, y: 192, w: 60, h: 106, bh: 46 }];
        return `<g class="strip">${P(rr(60, 98, 280, 56, 3))}${P(top, 'l dim')}${P(bot, 'l dim')}${P('M130 110V142M200 110V142M270 110V142', 'l dim')}
            ${P(btl(84, 141, 28) + btl(161, 141, 28) + btl(238, 141, 28) + btl(315, 141, 28))}</g>
          <g class="sty">
            ${fx.map((x, i) => `<path class="fl" d="${rr(x + 2, 110, 66, 32, 1)}" style="--t:${f1(.3 + 1.9 * (i + .5) / 4)}s"/>`).join('')}
            <g class="ph">${P('M60 88V164', 'k hot')}<path class="ph-dot" d="M60 79L66 85L60 91L54 85Z"/></g>
            ${SL('M165 154C165 176 126 170 126 192', 2.2)}${SL('M200 154V206', 2.3)}${SL('M235 154C235 176 274 170 274 192', 2.4)}
            ${feeds.map((f, i) => {
              const cx = f.x + f.w / 2, pb = `M${f.x + 9} ${f.y + f.h - 11}H${f.x + f.w - 9}`;
              return ST(`--t:${f1(2.35 + .12 * i)}s;--y:14px`, P(rr(f.x, f.y, f.w, f.h, 7), 'k') + P(btl(cx, f.y + f.h - 22, f.bh), 'k') + P(pb, 'k dim')) +
                P(pb, 'sl hot', ` style="--t:${f1(2.9 + .12 * i)}s;--dur:2.6s"`);
            }).join('')}
          </g>`;
      },
      // 6 · AI Rank Monitor: one question, five answers, your brand lit in some of them
      () => {
        const xs = [88, 144, 200, 256, 312], lit = [0, 2, 3];
        const sym = [
          'M88 161Q89.6 170.4 99 172Q89.6 173.6 88 183Q86.4 173.6 77 172Q86.4 170.4 88 161Z',
          circ(144, 172, 9) + circ(144, 172, 3),
          'M200 161L209.5 166.5V177.5L200 183L190.5 177.5V166.5Z',
          'M256 161V183M246.5 166.5L265.5 177.5M246.5 177.5L265.5 166.5',
          'M312 161L323 172L312 183L301 172ZM312 167.5L316.5 172L312 176.5L307.5 172Z',
        ];
        return `${P(rr(66, 74, 268, 40, 20))}${TX(200, 99, 'Which serum is best?', 'tx q')}
          ${xs.map((x, i) => P(circ(x, 172, 19)) + P(sym[i], 'l dim')).join('')}
          <g class="sty">
            ${xs.map((x, i) => SL(`M200 114C200 140 ${x} 134 ${x} 153`, f1(.15 + .08 * i))).join('')}
            ${xs.map((x, i) => ST(`--t:${f1(.7 + .12 * i)}s;--y:-8px`, P(rr(x - 21, 206, 42, 40, 5), 'k dim') + P(`M${x - 12} 217H${x + 12}M${x - 12} 225H${x + 5}`, 'k dim') + P(circ(x, 236, 4), 'k dim'))).join('')}
            ${lit.map((i, j) => ST(`--t:${f1(1.55 + .2 * j)}s`, P(rr(xs[i] - 21, 206, 42, 40, 5), 'k hot') + `<circle class="halo" cx="${xs[i]}" cy="236" r="10"/><circle class="dot" cx="${xs[i]}" cy="236" r="4.5"/>`)).join('')}
            ${ST('--t:2.3s', TX(200, 284, 'Named in 3 of 5 answers', 'tx cnt'))}
            ${ST('--t:2.45s', P(rr(124, 301, 152, 26, 13), 'k dim') + TX(200, 319, 'Illustration', 'tx il'))}
          </g>`;
      },
      // 7 · Content Engine: research the sources, write the article, publish it where AI assistants read
      () => {
        const srcY = [118, 172, 226];
        const body = [196, 208, 220, 232, 244, 256, 268], bodyX = [234, 226, 234, 230, 234, 222, 210];
        return `${srcY.map(y => P(rr(58, y, 66, 42, 4)) + P(`M68 ${y + 14}H112M68 ${y + 23}H104M68 ${y + 32}H110`, 'l dim')).join('')}
          ${P(rr(158, 106, 88, 178, 5))}${P('M170 124H228')}${P(rr(170, 138, 64, 42, 3), 'l dim')}
          ${P(rr(276, 152, 74, 66, 4))}${P('M276 165H350', 'l dim')}
          ${P(circ(313, 103, 20))}${P('M313 91Q314.6 101.4 325 103Q314.6 104.6 313 115Q311.4 104.6 301 103Q311.4 101.4 313 91Z', 'l dim')}
          <g class="sty">
            <g class="lens">${P(circ(88, 139, 15), 'k hot')}${P('M99 150L107 158', 'k hot')}</g>
            ${SL('M124 139C141 139 141 166 158 166', 1.25)}${SL('M124 193H158', 1.35)}${SL('M124 247C141 247 141 220 158 220', 1.45)}
            ${body.map((y, i) => SL(`M170 ${y}H${bodyX[i]}`, f1(1.6 + .1 * i), 'bd')).join('')}
            ${SL('M246 185H276', 2.35)}
            ${ST('--t:2.5s', P('M286 178H340M286 188H330M286 198H336M286 208H318', 'k dim'))}
            ${SL('M313 152V123', 2.7)}
            ${ST('--t:2.9s', `<path class="f lq" d="${circ(313, 103, 20)}" style="fill:url(#sd-liq)"/>` + P('M313 91Q314.6 101.4 325 103Q314.6 104.6 313 115Q311.4 104.6 301 103Q311.4 101.4 313 91Z', 'k dk'))}
          </g>`;
      },
      // 8 · AI Commerce Agent: a request types itself, then every tool lights in turn
      () => {
        const xs = [81, 115, 149, 183, 217, 251, 285, 319], y = 292, R = 14;
        const lines = ['“Get our new serum ready', 'for the Christmas campaign,', 'in every market.”'];
        const glyph = [
          x => `M${x} 285.5L${x + 6} 292L${x} 298.5L${x - 6} 292Z`,                                                     // Brand Book
          x => `M${x - 7} 292q1.75 -5 3.5 0t3.5 0t3.5 0t3.5 0`,                                                       // Brand Voice
          x => rr(x - 4.5, 285, 9, 14, 1.2) + `M${x - 2} 289H${x + 2}M${x - 2} 292H${x + 2}M${x - 2} 295H${x + 1}`,   // AI PDP
          x => rr(x - 6.5, 286.5, 13, 11, 1.2) + `M${x - 6.5} 296L${x - 2} 291.5L${x + 1} 294.5L${x + 3.5} 292.5L${x + 6.5} 296`, // Image Studio
          x => rr(x - 6, 286, 5, 5, 1) + rr(x + 1, 286, 5, 5, 1) + rr(x - 6, 293, 5, 5, 1) + rr(x + 1, 293, 5, 5, 1), // Mini Apps
          x => `M${x - 3} 286V298L${x + 6} 292Z`,                                                                       // Video Studio
          x => `M${x - 5} 298V294M${x - 1.7} 298V289M${x + 1.7} 298V291M${x + 5} 298V286`,                              // Rank Monitor
          x => `M${x - 6} 286.5H${x + 6}M${x - 6} 290.5H${x + 6}M${x - 6} 294.5H${x + 6}M${x - 6} 298.5H${x + 1}`,      // Content Engine
        ];
        return `${P('M200 70Q201.5 78.5 210 80Q201.5 81.5 200 90Q198.5 81.5 190 80Q198.5 78.5 200 70Z')}${P('M84 204H316', 'l dim')}
          ${P('M200 230Q201 237 208 238Q201 239 200 246Q199 239 192 238Q199 237 200 230Z')}
          ${xs.map((x, i) => P(circ(x, y, R), 'l dim') + P(glyph[i](x), 'l dim')).join('')}
          <g class="sty">
            ${lines.map((s, i) => `<text class="tx ty" x="200" y="${122 + 30 * i}" text-anchor="middle" data-full="${s}">${s}</text>`).join('')}
            <path class="caret" d="M0 -15V3"/>
            ${xs.map((x, i) => SL(`M200 248C200 262 ${x} 262 ${x} ${y - R}`, f1(1.95 + .2 * i))).join('')}
            ${xs.map((x, i) => ST(`--t:${f1(2.1 + .2 * i)}s`, `<path class="lq" d="${circ(x, y, R)}" style="fill:url(#sd-liq)"/>` + P(glyph[i](x), 'k dk'))).join('')}
          </g>`;
      },
    ];
    glass.insertAdjacentHTML('afterbegin', DRAWS.map((fn, k) =>
      `<div class="sd-draw sd-d${k}" data-k="${k}"><svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">${fn()}</svg></div>`).join(''));

    // every stroke gets pathLength 1 (so dash offsets run 0..1) and a soft glow copy underneath
    qa('.sd-draw path').forEach(p => p.setAttribute('pathLength', '1'));
    qa('.sd-draw .l, .sd-draw .k, .sd-draw .sl').forEach(el => {
      const g = el.cloneNode();
      g.setAttribute('class', 'lg' + (el.classList.contains('dim') ? ' dim' : '') + (el.classList.contains('sl') ? ' sl' : ''));
      el.before(g);
    });
    const draws = qa('.sd-draw').map((w, k) => {
      const items = qa('.l, .f, .tx', w).filter(el => !el.closest('.sty')).map(el => ({
        el, line: el.classList.contains('l'), glow: el.classList.contains('l') ? el.previousElementSibling : null,
      }));
      return { k, w, items, sty: qa('.sty', w), types: !!w.querySelector('.ty'), on: false, lastD: -1, shown: false, timers: [] };
    });

    /* ───────── stories ───────── */
    const typing = dr => {
      const lines = qa('.ty', dr.w), caret = dr.w.querySelector('.caret');
      if (RM) { lines.forEach(t => { t.textContent = t.dataset.full; t.setAttribute('text-anchor', 'middle'); t.setAttribute('x', 200); }); return; }
      const lefts = lines.map(t => { t.textContent = t.dataset.full; t.setAttribute('text-anchor', 'start'); const w = t.getComputedTextLength(); t.textContent = ''; return 200 - w / 2; });
      lines.forEach((t, i) => t.setAttribute('x', f1(lefts[i])));
      let li = 0, ci = 0;
      caret.classList.add('is-on');
      const tick = () => {
        const t = lines[li], full = t.dataset.full;
        ci++; t.textContent = full.slice(0, ci);
        const x = lefts[li] + t.getComputedTextLength() + 3;
        caret.setAttribute('transform', `translate(${f1(x)} ${t.getAttribute('y')})`);
        if (ci >= full.length) { li++; ci = 0; }
        if (li < lines.length) dr.timers.push(setTimeout(tick, 24));
        else dr.timers.push(setTimeout(() => caret.classList.remove('is-on'), 500));
      };
      caret.setAttribute('transform', `translate(${f1(lefts[0])} ${lines[0].getAttribute('y')})`);
      dr.timers.push(setTimeout(tick, 120));
    };
    const untype = dr => {
      qa('.ty', dr.w).forEach(t => { t.textContent = ''; });
      const c = dr.w.querySelector('.caret'); if (c) c.classList.remove('is-on');
    };
    const play = dr => {
      if (dr.on) return;
      dr.on = true;
      if (RM) dr.w.classList.add('rs');
      dr.w.classList.add('on');
      if (dr.types) typing(dr);
      if (RM) { void dr.w.offsetWidth; dr.w.classList.remove('rs'); }
    };
    const reset = dr => {
      dr.timers.forEach(clearTimeout); dr.timers = [];
      if (dr.types) untype(dr);
      if (!dr.on) return;
      dr.on = false;
      dr.w.classList.add('rs'); dr.w.classList.remove('on');
      void dr.w.offsetWidth;
      dr.w.classList.remove('rs');
    };
    draws.forEach(reset);
    draws.filter(d => d.types).forEach(untype);

    /* ───────── state and render ───────── */
    const A = .38;                                              // detent strength (0..1)
    const K = 2 * Math.PI / STEP;
    const shape = x => x - (A / K) * Math.sin(K * x);           // monotonic: slow at detents, quick between
    const unshape = y => { let x = y; for (let i = 0; i < 8; i++) x -= (shape(x) - y) / (1 - A * Math.cos(K * x)); return x; };

    let raw = 0, disp = 0, idx = -1, gIdx = -1, tw = null, drag = null, inView = false, used = false;
    let intro = RM ? 1 : 0, introDone = RM, lastP = 0, armedAt = null;

    const setDraw = (dr, D, d) => {
      if (!dr.shown) { dr.w.style.visibility = 'visible'; dr.shown = true; }
      dr.w.style.transform = d ? `rotate(${f1(-18 * d)}deg) scale(${(1 - .07 * Math.abs(d)).toFixed(4)})` : '';
      if (Math.abs(D - dr.lastD) < 1e-4) return;
      dr.lastD = D;
      const n = dr.items.length, span = .42, lead = n > 1 ? (1 - span) / (n - 1) : 0;
      dr.items.forEach((it, j) => {
        const loc = clamp01((D - j * lead) / span);
        if (it.line) {
          const off = (1 - loc).toFixed(4), op = loc > .002 ? '1' : '0';
          it.el.style.strokeDashoffset = off; it.el.style.opacity = op;
          if (it.glow) { it.glow.style.strokeDashoffset = off; it.glow.style.opacity = op; }
        } else it.el.style.opacity = loc.toFixed(3);
      });
      const so = (D * D * D).toFixed(3);
      dr.sty.forEach(g => { g.style.opacity = so; });
    };
    const hideDraw = dr => {
      if (!dr.shown) return;
      dr.w.style.visibility = 'hidden'; dr.shown = false; dr.lastD = -1;
      reset(dr);
    };

    const setIndex = i => {
      if (i === idx) return;
      idx = i;
      const g = GROUP_OF[i];
      panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
      dial.setAttribute('aria-valuenow', i + 1);
      dial.setAttribute('aria-valuetext', `${NAMES[i]}, ${GROUPS[g].name}, ${i + 1} of ${N}`);
      if (countB) countB.textContent = String(i + 1).padStart(2, '0');
      gbtns.forEach((b, k) => {
        b.classList.toggle('is-current', k === g);
        if (k === g) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        qa('.sd-gdots i', b).forEach((dot, j) => dot.classList.toggle('is-on', GROUPS[k].p[j] === i));
      });
      if (g !== gIdx) { gIdx = g; glines.forEach((l, k) => l.classList.toggle('is-active', k === g)); }
    };
    const markUsed = () => { if (!used) { used = true; root.classList.add('sd-used'); } };

    const glint = dir => {
      if (RM || !sweep.animate) return;
      const s = dir < 0 ? -1 : 1;
      sweep.getAnimations().forEach(a => a.cancel());
      sweep.animate([
        { transform: `rotate(${-80 * s}deg)`, opacity: 0 },
        { opacity: 1, offset: .3 },
        { transform: `rotate(${80 * s}deg)`, opacity: 0 },
      ], { duration: 950, easing: 'cubic-bezier(.22,.61,.36,1)' });
    };

    const render = () => {
      rotor.style.transform = `rotate(${disp.toFixed(3)}deg)`;
      const p = -disp / STEP;
      for (let i = 0; i < N; i++) litEls[i].style.opacity = smooth(clamp01(1 - Math.abs(near0(i * STEP + disp, 360)) / 22)).toFixed(3);
      GROUPS.forEach((g, gi) => {   // lit while the index is inside the group's span, fading over the gap to the next
        const lo = g.p[0], hi = g.p[g.p.length - 1];
        const c = (lo + hi) / 2, half = (hi - lo) / 2;
        const dist = Math.max(0, Math.abs(near0(p - c, N)) - half);
        glitEls[gi].style.opacity = smooth(clamp01(1 - dist / .62)).toFixed(3);
      });
      draws.forEach((dr, k) => {
        const d = near0(p - k, N), pres = 1 - Math.abs(d);
        if (pres <= 0) { hideDraw(dr); return; }
        let D = RM ? (Math.abs(d) < .5 ? 1 : 0) : clamp01((pres - .28) / .72);
        if (!introDone && k === 0) D *= intro;
        if (D <= 0 && RM) { hideDraw(dr); return; }
        setDraw(dr, D, RM ? 0 : d);
      });
      // the text follows where the dial is heading (a jump changes it once)
      setIndex(mod(Math.round(tw ? -tw.b / STEP : p), N));
      // a click: the glint runs round the rim each time the dial passes or lands on a detent
      if (p !== lastP) {
        const k = p > lastP ? Math.floor(p) : Math.ceil(p);
        const crossed = p > lastP ? k > lastP : k < lastP;
        if (crossed && armedAt !== k) { glint(p > lastP ? -1 : 1); armedAt = k; }
        if (armedAt !== null && Math.abs(p - armedAt) > .3) armedAt = null;
      }
      lastP = p;
    };

    const maybePlay = () => {
      if (!inView || !introDone || drag || tw) return;
      const p = -disp / STEP;
      if (Math.abs(p - Math.round(p)) < 1e-3) play(draws[mod(Math.round(p), N)]);
    };

    /* ───────── motion: a damped ease into each detent ───────── */
    let rafId = 0;
    const vel = () => {        // current tween velocity, degrees per ms
      if (!tw) return 0;
      const t = clamp01((performance.now() - tw.t0) / tw.T);
      const dh00 = 6 * t * t - 6 * t, dh10 = 3 * t * t - 4 * t + 1, dh01 = -6 * t * t + 6 * t;
      return (dh00 * tw.a + dh10 * tw.m0 + dh01 * tw.b) / tw.T;
    };
    const frame = now => {
      rafId = 0;
      if (!tw) return;
      const t = clamp01((now - tw.t0) / tw.T);
      const t2 = t * t, t3 = t2 * t;
      raw = (2 * t3 - 3 * t2 + 1) * tw.a + (t3 - 2 * t2 + t) * tw.m0 + (-2 * t3 + 3 * t2) * tw.b;
      if (t >= 1) { raw = tw.b; tw = null; }
      disp = raw;
      render();
      if (tw) rafId = requestAnimationFrame(frame);
      else { normalise(); maybePlay(); }
    };
    const normalise = () => {   // keep the angle small; 360° is invisible
      if (Math.abs(raw) > 3600) { const s = Math.round(raw / 360) * 360; raw -= s; disp -= s; lastP = -disp / STEP; }
    };
    const tweenTo = (b, v = 0, kick = false) => {
      const a = disp, dist = b - a;
      if (RM || Math.abs(dist) < 1e-3) {
        tw = null; raw = disp = b; render(); normalise(); maybePlay(); return;
      }
      const T = Math.min(1150, Math.max(440, 380 + 4.6 * Math.abs(dist)));
      let m0 = v * T;
      if (kick) m0 = Math.sign(dist) * Math.max(Math.abs(m0), 2 * Math.abs(dist));
      if (m0 * dist < 0) m0 = 0;                                  // never start away from the target
      if (Math.abs(m0) > 2.6 * Math.abs(dist)) m0 = 2.6 * dist;   // keeps the curve monotonic: no overshoot
      tw = { a, b, m0, T, t0: performance.now() };
      render();
      if (!rafId) rafId = requestAnimationFrame(frame);
    };
    const restDeg = () => (tw ? tw.b : Math.round(disp / STEP) * STEP);
    const go = (delta, max = 3) => {
      if (!delta) return;
      markUsed();
      const cur = Math.round(disp / STEP) * STEP;
      let target = restDeg() - STEP * delta;
      target = Math.max(cur - max * STEP, Math.min(cur + max * STEP, target));  // rapid presses queue up to three
      tweenTo(target, vel(), true);
    };
    const restIndex = () => mod(Math.round(-restDeg() / STEP), N);
    const goTo = i => {
      let d = mod(i - restIndex(), N); if (d > N / 2) d -= N;
      go(d, Math.ceil(N / 2));
    };
    const goGroup = g => { markUsed(); goTo(GROUPS[mod(g, GROUPS.length)].p[0]); };

    /* ───────── input ───────── */
    q('.sd-prev').addEventListener('click', () => go(-1));
    q('.sd-next').addEventListener('click', () => go(1));
    gbtns.forEach(b => b.addEventListener('click', () => goGroup(+b.dataset.group)));

    dial.addEventListener('keydown', e => {
      const map = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (e.key in map) { e.preventDefault(); go(map[e.key]); }
      else if (e.key === 'PageDown' || e.key === 'PageUp') {   // a group at a time
        e.preventDefault();
        const g = GROUP_OF[restIndex()];
        goGroup(e.key === 'PageDown' ? g + 1 : (GROUPS[g].p[0] === restIndex() ? g - 1 : g));
      }
      else if (e.key === 'Home') { e.preventDefault(); markUsed(); goTo(0); }
      else if (e.key === 'End') { e.preventDefault(); markUsed(); goTo(N - 1); }
    });

    dial.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const r = dial.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      if (Math.hypot(dx, dy) > R) return;
      tw = null;
      raw = RM ? disp : unshape(disp);
      drag = {
        id: e.pointerId, cx, cy, R, x0: e.clientX, y0: e.clientY, x: e.clientX, ang: Math.atan2(dy, dx),
        lin: Math.hypot(dx, dy) < R * .68, moved: false, mark: e.target.closest('[data-mark]'),
        rest: Math.round(disp / STEP) * STEP, samples: [{ t: e.timeStamp, a: disp }],
      };
      try { dial.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    dial.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved) {
        if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
        drag.moved = true; dial.classList.add('is-drag'); markUsed();
      }
      let dDeg;
      if (drag.lin) dDeg = (e.clientX - drag.x) / (drag.R * .62) * 180 / Math.PI;   // swipe across the window
      else {                                                                        // turn by the rim
        const a = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx);
        dDeg = near0(a - drag.ang, 2 * Math.PI) * 180 / Math.PI; drag.ang = a;
      }
      drag.x = e.clientX;
      raw += dDeg;
      disp = RM ? Math.round(raw / STEP) * STEP : shape(raw);
      drag.samples.push({ t: e.timeStamp, a: disp });
      while (drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 100) drag.samples.shift();
      render();
    });
    const release = (e, cancelled) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      dial.classList.remove('is-drag');
      if (!d.moved) {
        if (!cancelled && d.mark) { markUsed(); goTo(+d.mark.dataset.mark); }
        else tweenTo(Math.round(disp / STEP) * STEP);
        return;
      }
      raw = disp;
      let v = 0;
      const s = d.samples, last = s[s.length - 1], first = s[0];
      if (!cancelled && !RM && last.t - first.t > 8 && e.timeStamp - last.t < 80) v = (last.a - first.a) / (last.t - first.t);
      if (Math.abs(v) < .05) v = 0;
      const cur = Math.round(disp / STEP) * STEP;
      let target = Math.round((disp + v * 150) / STEP) * STEP;               // momentum: where the flick would carry it,
      target = Math.max(cur - STEP, Math.min(cur + STEP, target));            // at most one product past the nearest
      tweenTo(target, v);
    };
    dial.addEventListener('pointerup', e => release(e, false));
    dial.addEventListener('pointercancel', e => release(e, true));
    dial.addEventListener('lostpointercapture', e => { if (drag && e.pointerId === drag.id) release(e, true); });

    // Wheel: only when the pointer has rested on the dial (or the dial has focus), so a page
    // scroll that happens to pass over the dial keeps scrolling the page.
    let hoverSince = 0, pageWheelAt = 0, wheelAcc = 0, wheelLock = 0;
    dial.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hoverSince = performance.now(); });
    dial.addEventListener('pointerleave', () => { hoverSince = 0; wheelAcc = 0; });
    window.addEventListener('wheel', e => { if (!dial.contains(e.target)) pageWheelAt = performance.now(); }, { passive: true });
    dial.addEventListener('wheel', e => {
      const now = performance.now();
      const focused = document.activeElement === dial;
      const rested = hoverSince && now - hoverSince > 350 && now - pageWheelAt > 350;
      if (!focused && !rested) { pageWheelAt = now; return; }
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const dv = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
      if (now < wheelLock) return;
      wheelAcc += dv;
      if (Math.abs(wheelAcc) >= 40) { go(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; wheelLock = now + 260; }
    }, { passive: false });

    /* ───────── sizing, label fitting, visibility, intro ───────── */
    // Product names: use the longest set of names that fits every 40° arc at the current size.
    // Group names: tighten the tracking if a name runs past its arc.
    let tier = -1, gBase = R_G;
    const fitLabels = () => {
      const fs = parseFloat(getComputedStyle(labelEls[0].base).fontSize) || 0;
      if (!fs || !labelEls[0].base.getComputedTextLength) return;
      const limP = STEP * Math.PI / 180 * R_P - fs * 1.2;   // leaves about two letters between names
      let pick = TIERS.length - 1;
      for (let t = 0; t < TIERS.length; t++) {
        marks.classList.toggle('sd-tight', t > 0);
        labelEls.forEach((m, i) => m.paths.forEach(tp => { tp.textContent = TIERS[t][i]; }));
        if (labelEls.every(m => m.base.getComputedTextLength() <= limP)) { pick = t; break; }
      }
      if (pick === TIERS.length - 1) {
        marks.classList.add('sd-tight');
        labelEls.forEach((m, i) => m.paths.forEach(tp => { tp.textContent = TIERS[pick][i]; }));
      }
      tier = pick;
      root.dataset.sdTier = pick;
      // The lettering keeps its pixel size, so on a small dial it is tall against the ring:
      // drop the group-name baseline until the capitals (Jost, about .7em) clear the arc by ~3px.
      const gfs = parseFloat(getComputedStyle(groupEls[0].base).fontSize) || 0;
      const rG = f1(Math.min(R_G, R_A - gfs * .7 - 3.5 * 600 / dial.offsetWidth));
      if (rG !== gBase) {
        gBase = rG;
        marks.querySelector('#sd-garc-p').setAttribute('d', arcD(rG, -90, 90));
        marks.querySelector('#sd-garc-cut').setAttribute('d', arcD(f1(rG + 1.4), -90, 90));
      }
      groupEls.forEach(({ g, base }, gi) => {
        g.classList.remove('sd-gtight');
        const span = Math.max(GROUPS[gi].p.length * STEP - 2 * GAP, 60);   // a one-product group may run into the gaps
        if (base.getComputedTextLength() > span * Math.PI / 180 * gBase - 12) g.classList.add('sd-gtight');
      });
    };
    const measure = () => {
      const dw = dial.offsetWidth, gw = glass.offsetWidth;
      if (!dw || !gw) return;
      root.style.setProperty('--sd-du', (dw / 600).toFixed(4));
      root.style.setProperty('--sd-u', (gw / 400).toFixed(4));
      fitLabels();
    };
    const runIntro = () => {
      if (introDone) return;
      const t0 = performance.now(), T = 1300;
      const step = now => {
        const t = clamp01((now - t0) / T);
        intro = 1 - Math.pow(1 - t, 3);
        draws[0].lastD = -1;
        render();
        if (t < 1) requestAnimationFrame(step);
        else { introDone = true; maybePlay(); }
      };
      requestAnimationFrame(step);
    };
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(dial);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    root.addEventListener('sc:show', () => { measure(); render(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => {
        es.forEach(en => {
          inView = en.isIntersecting;
          if (inView) { if (!introDone) runIntro(); else maybePlay(); }
        });
      }, { threshold: .35 }).observe(q('.sd-box'));
    } else { inView = true; intro = 1; introDone = true; }
    RMQ.addEventListener?.('change', e => { RM = e.matches; if (RM) { intro = 1; introDone = true; tweenTo(Math.round(disp / STEP) * STEP); } render(); });

    root.classList.add('sd-js');
    measure();
    setIndex(0);
    render();
    maybePlay();

    window.SC_D = { go, goTo, goGroup, get index() { return idx; }, get group() { return GROUP_OF[idx]; }, get tier() { return tier; },
      // for checks: put the dial at any angle (e.g. 1.5 products along) without easing
      _set(p) { tw = null; raw = disp = -p * STEP; render(); maybePlay(); } };
  }
}
