/* Showcase D · The dial.
   A turnable dial: drag or swipe it, flick it, use the arrow buttons, tap a product's
   mark, use the arrow keys, or the mouse wheel while the pointer rests on it.

   One number drives everything: the rotor angle in degrees (clockwise positive).
   Product k sits at the top when the angle is -60·k. While the visitor drags, the
   angle goes through a detent curve that slows the dial near each product and speeds
   it between them, so it feels like it clicks. On release the dial eases into the
   nearest detent (with the flick's momentum, never past it, never bouncing).
   The window drawings are keyed to the same angle: the outgoing one turns a little
   with the dial and undraws while the incoming one draws on, so a slow drag scrubs
   between them. Once the dial has settled, that product's short story plays once.
   Reduced motion: no momentum, no scrubbing, instant changes, finished drawings. */
{
  const root = document.getElementById('the-dial');
  if (root) {
    const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
    let RM = RMQ.matches;
    const q = s => root.querySelector(s);
    const qa = (s, el = root) => [...el.querySelectorAll(s)];
    const N = 6, STEP = 60;
    const NAMES = ['Brand Book', 'AI PDP', 'AI Image Studio', 'AI Video Studio', 'AI Rank Monitor', 'AI Commerce Agent'];
    const LONG = NAMES.map(n => n.toUpperCase());
    const SHORT = ['BRAND BOOK', 'AI PDP', 'IMAGE STUDIO', 'VIDEO STUDIO', 'RANK MONITOR', 'COMMERCE AGENT'];

    const dial = q('.sd-dial'), rotor = q('.sd-rotor'), marks = q('.sd-marks'), glass = q('.sd-glass'), sweep = q('.sd-sweep');
    const panels = qa('.sd-panel'), countB = q('.sd-count b');
    const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
    const mod = (v, m) => ((v % m) + m) % m;
    const near0 = (v, m) => v - m * Math.round(v / m);      // wrap into [-m/2, m/2]
    const f1 = n => Math.round(n * 10) / 10;

    /* ───────── dial marks (rotor SVG, centre 0,0, rotor radius 288) ───────── */
    const polar = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [f1(r * Math.cos(a)), f1(r * Math.sin(a))]; };
    {
      let minor = '', major = '';
      for (let i = 0; i < 60; i++) {
        const a = i * 6;
        if (i % 10 === 0) { const [x1, y1] = polar(247, a), [x2, y2] = polar(264, a); major += `M${x1} ${y1}L${x2} ${y2}`; }
        else { const r1 = i % 5 === 0 ? 251 : 254; const [x1, y1] = polar(r1, a), [x2, y2] = polar(262, a); minor += `M${x1} ${y1}L${x2} ${y2}`; }
      }
      const arc = r => { const [ax, ay] = polar(r, -60), [bx, by] = polar(r, 60); return `M${ax} ${ay}A${r} ${r} 0 0 1 ${bx} ${by}`; };
      const sector = (r1, r2, a1, a2) => {
        const [p1x, p1y] = polar(r2, a1), [p2x, p2y] = polar(r2, a2), [p3x, p3y] = polar(r1, a2), [p4x, p4y] = polar(r1, a1);
        return `M${p1x} ${p1y}A${r2} ${r2} 0 0 1 ${p2x} ${p2y}L${p3x} ${p3y}A${r1} ${r1} 0 0 0 ${p4x} ${p4y}Z`;
      };
      const label = (cls, href) => `<text class="${cls}"><textPath href="#${href}" startOffset="50%" text-anchor="middle"><tspan class="sd-long">${'§L'}</tspan><tspan class="sd-short">${'§S'}</tspan></textPath></text>`;
      let mk = '';
      for (let i = 0; i < N; i++) {
        const t = cls => label(cls, cls === 'sd-mk-cut' ? 'sd-arc-cut' : 'sd-arc').replace('§L', LONG[i]).replace('§S', SHORT[i]);
        mk += `<g class="sd-mk" data-mark="${i}" transform="rotate(${i * 60})">
          <path class="sd-hit" d="${sector(214, 288, -30, 30)}"/>
          ${t('sd-mk-cut')}${t('sd-mk-base')}
          <g class="sd-mk-lit" style="opacity:0">${t('sd-mk-glow')}${t('sd-mk-hot')}</g>
        </g>`;
      }
      const [dx, dy] = polar(277, 30);
      marks.innerHTML = `
        <defs>
          <path id="sd-arc" d="${arc(226)}"/>
          <path id="sd-arc-cut" d="${arc(227.4)}"/>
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
        <circle class="sd-ring" r="266"/><circle class="sd-ring" r="244"/>
        <path class="sd-ticks" d="${minor}"/><path class="sd-ticks sd-ticks-major" d="${major}"/>
        <g transform="rotate(30)"><rect class="sd-dimple" x="-7" y="-287" width="14" height="22" rx="7"/><path class="sd-dimple-line" d="M0 -282V-270"/></g>
        ${mk}`;
    }
    const litEls = qa('.sd-mk-lit', marks);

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

    const DRAWS = [
      // 0 · Brand Book: the bottle, and its colours, type, logo and tone gather round it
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
            ${ST('--t:1.3s;--x:10px;--y:10px', TX(298, 240, 'calm', 'tx tw') + TX(298, 269, 'clear', 'tx tw') + TX(298, 298, 'warm', 'tx tw'))}
            ${SL('M268 262Q252 256 238 248', 1.55)}
            <g clip-path="url(#sd-clip-b)"><path class="gl" d="M140 64H260V124H140Z"/></g>
          </g>`;
      },
      // 1 · AI PDP: one page splits into a page per market
      () => {
        const rows = [['EN', 'your site'], ['TH', 'Lazada'], ['VI', 'Shopee'], ['ID', 'Tokopedia'], ['MS', 'Lazada']];
        const ys = [96, 148, 200, 252, 304];
        return `<g class="src">${P(rr(46, 138, 80, 124, 5))}${P('M57 151H103')}${P(rr(56, 162, 60, 46, 3), 'l dim')}${P(btl(86, 202, 34))}${P('M56 222H116M56 232H108M56 242H116M56 252H94', 'l dim')}</g>
          <g class="sty">${rows.map((r, i) => {
            const y = ys[i];
            return SL(`M126 200C146 200 140 ${y} 160 ${y}`, f1(.55 + .09 * i)) +
              ST(`--t:${f1(.7 + .11 * i)}s;--x:-22px`, P(rr(160, y - 17, 26, 34, 2), 'k') + P(`M165 ${y - 9}H181M165 ${y - 3}H181M165 ${y + 3}H177`, 'k dim') +
                `<text class="tx" x="198" y="${y + 6}"><tspan class="cd">${r[0]}</tspan><tspan class="nm"> · ${r[1]}</tspan></text>`);
          }).join('')}</g>`;
      },
      // 2 · AI Image Studio: one photo recomposes into every size
      () => {
        const b = bottle(200, 246, 84);
        const fr = [
          { x: 70, y: 80, w: 64, h: 113, tag: '9:16', tx: 102, ty: 216, b: [102, 182, 70] },
          { x: 150, y: 88, w: 84, h: 105, tag: '4:5', tx: 192, ty: 216, b: [192, 182, 68] },
          { x: 250, y: 109, w: 84, h: 84, tag: '1:1', tx: 292, ty: 216, b: [292, 183, 54] },
          { x: 66, y: 234, w: 128, h: 72, tag: '16:9', tx: 130, ty: 330, b: [162, 296, 48], ln: 'M80 256H128M80 266H114' },
          { x: 210, y: 252, w: 128, h: 40, tag: 'Banner', tx: 274, ty: 330, b: [316, 285, 26], ln: 'M222 267H286M222 277H270' },
        ];
        return `<g class="src">${P(rr(124, 143, 152, 114, 4))}${P(b.body)}${P(b.cap)}${P(b.label, 'l dim')}${FL(b.liquid, 'url(#sd-liq)', ' fill-opacity=".8"')}${P('M136 246H264', 'l dim')}</g>
          <g class="sty">${fr.map((f, i) => ST(`--t:${f1(.25 + .12 * i)}s;--x:${f1(200 - (f.x + f.w / 2))}px;--y:${f1(200 - (f.y + f.h / 2))}px;--s:.5`,
            P(rr(f.x, f.y, f.w, f.h, 3), 'k') + P(btl(...f.b), 'k') + (f.ln ? P(f.ln, 'k dim') : ''))).join('')}
            ${fr.map((f, i) => ST(`--t:${f1(1.05 + .08 * i)}s`, TX(f.tx, f.ty, f.tag, 'tx tag'))).join('')}
          </g>`;
      },
      // 3 · AI Video Studio: a playhead runs the film strip, then it becomes vertical feeds
      () => {
        let top = '', bot = '';
        for (let x = 68; x <= 328; x += 14) { top += rr(x, 102, 6, 4, 1); bot += rr(x, 146, 6, 4, 1); }
        const fx = [60, 130, 200, 270];
        const feeds = [{ x: 96, y: 192, w: 60, h: 106 }, { x: 168, y: 188, w: 64, h: 114 }, { x: 244, y: 192, w: 60, h: 106 }];
        return `<g class="strip">${P(rr(60, 98, 280, 56, 3))}${P(top, 'l dim')}${P(bot, 'l dim')}${P('M130 110V142M200 110V142M270 110V142', 'l dim')}
            ${P(btl(84, 141, 28) + btl(161, 141, 28) + btl(238, 141, 28) + btl(315, 141, 28))}</g>
          <g class="sty">
            ${fx.map((x, i) => `<path class="fl" d="${rr(x + 2, 110, 66, 32, 1)}" style="--t:${f1(.3 + 1.9 * (i + .5) / 4)}s"/>`).join('')}
            <g class="ph">${P('M60 88V164', 'k hot')}<path class="ph-dot" d="M60 79L66 85L60 91L54 85Z"/></g>
            ${SL('M165 154C165 176 126 170 126 192', 2.2)}${SL('M200 154V188', 2.3)}${SL('M235 154C235 176 274 170 274 192', 2.4)}
            ${feeds.map((f, i) => {
              const cx = f.x + f.w / 2, pb = `M${f.x + 9} ${f.y + f.h - 11}H${f.x + f.w - 9}`;
              return ST(`--t:${f1(2.35 + .12 * i)}s;--y:14px`, P(rr(f.x, f.y, f.w, f.h, 7), 'k') + P(btl(cx, f.y + f.h - 26, i === 1 ? 50 : 46), 'k') + P(pb, 'k dim')) +
                P(pb, 'sl hot', ` style="--t:${f1(2.9 + .12 * i)}s;--dur:2.6s"`);
            }).join('')}
          </g>`;
      },
      // 4 · AI Rank Monitor: one question, five assistants, your brand lit in some answers
      () => {
        const xs = [88, 144, 200, 256, 312], lit = [0, 2, 3];
        const sym = [
          'M88 161Q89.6 170.4 99 172Q89.6 173.6 88 183Q86.4 173.6 77 172Q86.4 170.4 88 161Z',
          circ(144, 172, 9) + circ(144, 172, 3),
          'M200 161L209.5 166.5V177.5L200 183L190.5 177.5V166.5Z',
          'M256 161V183M246.5 166.5L265.5 177.5M246.5 177.5L265.5 166.5',
          'M312 161L323 172L312 183L301 172ZM312 167.5L316.5 172L312 176.5L307.5 172Z',
        ];
        return `${P(rr(78, 74, 244, 40, 20))}${TX(200, 99, 'Which serum is best?', 'tx q')}
          ${xs.map((x, i) => P(circ(x, 172, 19)) + P(sym[i], 'l dim')).join('')}
          <g class="sty">
            ${xs.map((x, i) => SL(`M200 114C200 140 ${x} 134 ${x} 153`, f1(.15 + .08 * i))).join('')}
            ${xs.map((x, i) => ST(`--t:${f1(.7 + .12 * i)}s;--y:-8px`, P(rr(x - 21, 206, 42, 40, 5), 'k dim') + P(`M${x - 12} 217H${x + 12}M${x - 12} 225H${x + 5}`, 'k dim') + P(circ(x, 236, 4), 'k dim'))).join('')}
            ${lit.map((i, j) => ST(`--t:${f1(1.55 + .2 * j)}s`, P(rr(xs[i] - 21, 206, 42, 40, 5), 'k hot') + `<circle class="halo" cx="${xs[i]}" cy="236" r="10"/><circle class="dot" cx="${xs[i]}" cy="236" r="4.5"/>`)).join('')}
            ${ST('--t:2.3s', TX(200, 284, 'Named in 3 of 5 answers', 'tx cnt'))}
            ${ST('--t:2.45s', P(rr(124, 301, 152, 26, 13), 'k dim') + TX(200, 319, 'Illustration', 'tx il'))}
          </g>`;
      },
      // 5 · AI Commerce Agent: a request types itself, then the five tools light in turn
      () => {
        const xs = [92, 146, 200, 254, 308], y = 292;
        const lines = ['“Get our new serum ready', 'for the Christmas campaign,', 'in every market.”'];
        const glyph = [
          x => `M${x} 283L${x + 8} 292L${x} 301L${x - 8} 292Z`,
          x => rr(x - 6, 282.5, 12, 19, 1.5) + `M${x - 3} 288H${x + 3}M${x - 3} 292H${x + 3}M${x - 3} 296H${x + 1}`,
          x => rr(x - 8.5, 285, 17, 14, 1.5) + `M${x - 8.5} 297L${x - 3} 291.5L${x + 1} 295L${x + 4} 292.5L${x + 8.5} 297`,
          x => `M${x - 3.5} 285V299L${x + 7} 292Z`,
          x => `M${x - 6} 300V294M${x - 2} 300V287M${x + 2} 300V290M${x + 6} 300V284`,
        ];
        return `${P('M200 70Q201.5 78.5 210 80Q201.5 81.5 200 90Q198.5 81.5 190 80Q198.5 78.5 200 70Z')}${P('M84 204H316', 'l dim')}
          ${P('M200 230Q201 237 208 238Q201 239 200 246Q199 239 192 238Q199 237 200 230Z')}
          ${xs.map((x, i) => P(circ(x, y, 18), 'l dim') + P(glyph[i](x), 'l dim')).join('')}
          <g class="sty">
            ${lines.map((s, i) => `<text class="tx ty" x="200" y="${122 + 30 * i}" text-anchor="middle" data-full="${s}">${s}</text>`).join('')}
            <path class="caret" d="M0 -15V3"/>
            ${xs.map((x, i) => SL(`M200 248C200 262 ${x} 262 ${x} 274`, f1(1.95 + .26 * i))).join('')}
            ${xs.map((x, i) => ST(`--t:${f1(2.15 + .26 * i)}s`, `<path class="lq" d="${circ(x, y, 18)}" style="fill:url(#sd-liq)"/>` + P(glyph[i](x), 'k dk'))).join('')}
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
      return { k, w, items, sty: qa('.sty', w), on: false, lastD: -1, shown: false, timers: [] };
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
      if (dr.k === 5) typing(dr);
      if (RM) { void dr.w.offsetWidth; dr.w.classList.remove('rs'); }
    };
    const reset = dr => {
      dr.timers.forEach(clearTimeout); dr.timers = [];
      if (dr.k === 5) untype(dr);
      if (!dr.on) return;
      dr.on = false;
      dr.w.classList.add('rs'); dr.w.classList.remove('on');
      void dr.w.offsetWidth;
      dr.w.classList.remove('rs');
    };
    draws.forEach(reset);
    untype(draws[5]);

    /* ───────── state and render ───────── */
    const A = .38;                                              // detent strength (0..1)
    const K = 2 * Math.PI / STEP;
    const shape = x => x - (A / K) * Math.sin(K * x);           // monotonic: slow at detents, quick between
    const unshape = y => { let x = y; for (let i = 0; i < 8; i++) x -= (shape(x) - y) / (1 - A * Math.cos(K * x)); return x; };

    let raw = 0, disp = 0, idx = 0, tw = null, drag = null, inView = false, used = false;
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
      idx = i;
      panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
      dial.setAttribute('aria-valuenow', i + 1);
      dial.setAttribute('aria-valuetext', `${NAMES[i]}, ${i + 1} of ${N}`);
      if (countB) countB.textContent = String(i + 1).padStart(2, '0');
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
      for (let i = 0; i < N; i++) {
        let l = clamp01(1 - Math.abs(near0(i * STEP + disp, 360)) / 32);
        l = l * l * (3 - 2 * l);
        litEls[i].style.opacity = l.toFixed(3);
      }
      const p = -disp / STEP;
      draws.forEach((dr, k) => {
        const d = near0(p - k, N), pres = 1 - Math.abs(d);
        if (pres <= 0) { hideDraw(dr); return; }
        let D = RM ? (Math.abs(d) < .5 ? 1 : 0) : clamp01((pres - .28) / .72);
        if (!introDone && k === 0) D *= intro;
        if (D <= 0 && RM) { hideDraw(dr); return; }
        setDraw(dr, D, RM ? 0 : d);
      });
      const ni = mod(Math.round(p), N);
      if (ni !== idx) setIndex(ni);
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
      const T = Math.min(1100, Math.max(440, 380 + 4 * Math.abs(dist)));
      let m0 = v * T;
      if (kick) m0 = Math.sign(dist) * Math.max(Math.abs(m0), 2 * Math.abs(dist));
      if (m0 * dist < 0) m0 = 0;                                  // never start away from the target
      if (Math.abs(m0) > 2.6 * Math.abs(dist)) m0 = 2.6 * dist;   // keeps the curve monotonic: no overshoot
      tw = { a, b, m0, T, t0: performance.now() };
      if (!rafId) rafId = requestAnimationFrame(frame);
    };
    const restDeg = () => (tw ? tw.b : Math.round(disp / STEP) * STEP);
    const go = delta => {
      if (!delta) return;
      markUsed();
      const cur = Math.round(disp / STEP) * STEP;
      let target = restDeg() - STEP * delta;
      target = Math.max(cur - 3 * STEP, Math.min(cur + 3 * STEP, target));  // rapid presses queue up to three
      tweenTo(target, vel(), true);
    };
    const goTo = i => {
      const cur = mod(Math.round(-restDeg() / STEP), N);
      let d = mod(i - cur, N); if (d > 3) d -= N;
      go(d);
    };

    /* ───────── input ───────── */
    q('.sd-prev').addEventListener('click', () => go(-1));
    q('.sd-next').addEventListener('click', () => go(1));

    dial.addEventListener('keydown', e => {
      const map = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };
      if (e.key in map) { e.preventDefault(); go(map[e.key]); }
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
        lin: Math.hypot(dx, dy) < R * .7, moved: false, mark: e.target.closest('[data-mark]'),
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
      if (Math.abs(v) < .06) v = 0;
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

    /* ───────── sizing, visibility, intro ───────── */
    const measure = () => {
      const dw = dial.offsetWidth, gw = glass.offsetWidth;
      if (!dw || !gw) return;
      root.style.setProperty('--sd-du', (dw / 600).toFixed(4));
      root.style.setProperty('--sd-u', (gw / 400).toFixed(4));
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

    window.SC_D = { go, goTo, get index() { return idx; },
      // for checks: put the dial at any angle (e.g. 1.5 products along) without easing
      _set(p) { tw = null; raw = disp = -p * STEP; render(); } };
  }
}
