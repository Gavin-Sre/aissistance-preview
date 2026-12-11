/* Showcase H · Slow motion, improved.
   One serum through nine tools. Each step shows what went in (small) and what came out
   (large), joined by a gold line with a glint. All outputs are real Nara outputs from our
   staging tools, unedited.

   Layouts (see showcase-h.css):
   - live: a stage pinned under the nav; scroll picks the step (round(p)), the step then builds
     itself on a timer: copy → input → line draws → output lands → stamp → one light sweep.
     The rail of four groups fills with scroll; a group button jumps to its first step.
   - flow: reduced motion, windows under 520 px tall (or 600 px from 900 px wide), or no JS.
     Steps one after another, each finished; with motion allowed each builds once on arrival.

   Data:
   - Steps 1–4 and 6 read window.WORK_DATA (item "serum") plus the inputs in media/work-h/h-*.
   - Steps 5, 7, 8 and 9 read the JSON in <script type="application/json" class="sh-extra">
     inside the section, a curated copy of reel-usecase/nara/outputs/showcase-extra/EXTRA.json
     (11 Dec 2026). A missing or empty key shows a marked "output coming" frame. Shapes
     (img = { jpg, webp?, w, h, alt }; every string plain text, escaped here):
       "mini-apps":      { date, in: { cap, imgs: [img] }, out: { hero: img, tag } }
       "rank-monitor":   { date, in: { cap, questions: [{ th, en }] },
                           out: { brand, named, answers, assistants, insteadLabel, instead: [{ name, count }] } }
       "content-engine": { date, in: { cap, topic }, out: { page: img, tag, outline: [str] } }
       "commerce-agent": { date, in: { cap, request },
                           out: { headline, when, made: [{ n, what }], callsLabel, calls: [{ tool, n }] } }
   One object, window.SC_H, for checks: { progress, step, measure, top(k) }. */
{
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nb = (s) => String(s).replace(/ /g, '&nbsp;');
  const stamp = (tool, date) => `${tool} · ${nb(date)}`;

  // inputs and the serum film, prepared for H from reel-usecase/nara (see MANIFEST.md)
  const MH = 'media/work-h/';
  const IN = {
    logo: { webp: MH + 'h-in-logo-480.webp', jpg: MH + 'h-in-logo-480.jpg', w: 480, h: 192 },
    shelf: { webp: MH + 'h-in-photo-shelf-320.webp', jpg: MH + 'h-in-photo-shelf-320.jpg', w: 320, h: 569 },
    dropper: { webp: MH + 'h-in-photo-dropper-320.webp', jpg: MH + 'h-in-photo-dropper-320.jpg', w: 320, h: 569 },
    still: { webp: MH + 'h-in-serum-still-480.webp', jpg: MH + 'h-in-serum-still-480.jpg', w: 480, h: 600 },
  };
  const FILM = { mp4: MH + 'h-serum-pushin-720p.mp4', poster: MH + 'h-serum-pushin-poster.jpg' };

  // an <img> whose src waits until its step is near (data-src / data-srcset)
  const pic = (im, alt) => `<picture>${im.webp ? `<source type="image/webp" data-srcset="${esc(im.webp)}">` : ''}<img data-src="${esc(im.jpg)}" alt="${alt}" width="${+im.w || ''}" height="${+im.h || ''}" decoding="async"></picture>`;
  const ph = (im, alt, cls = '', tag = '', style = '') => `<div class="sh-ph ${cls}"${style ? ` style="${style}"` : ''}>${pic(im, alt)}${tag ? `<span class="sh-tag">${tag}</span>` : ''}</div>`;
  const sentences = (t) => t.match(/[^.!?]+[.!?]+(\s|$)/g) || [t];

  /* ───────── filling each step ───────── */
  function waitFrame(st, what) {
    st.el.classList.add('sh-is-wait');
    st.cap.textContent = 'In';
    st.inM.innerHTML = '<p class="sh-in-wait">Input coming</p>';
    st.media.innerHTML = `<div class="sh-wait"><p class="sh-wait-k">Output coming</p><p class="sh-wait-t">Temporary frame. The real ${what} output is being made on staging.</p></div>`;
  }
  const EXTRA = {
    'mini-apps'(st, x) {
      const i = x.in || {}, o = x.out || {};
      if (!o.hero) return false;
      st.cap.textContent = i.cap || 'In';
      st.inM.innerHTML = (i.imgs || []).map((im) => ph(im, esc(im.alt || ''), '', '', `aspect-ratio:${+im.w}/${+im.h}`)).join('<span class="sh-plus" aria-hidden="true">+</span>');
      st.media.innerHTML = `<div class="sh-mini">${ph(o.hero, esc(o.hero.alt || ''), 'sh-mini-hero', esc(o.tag || ''), `aspect-ratio:${+o.hero.w}/${+o.hero.h}`)}</div>`;
      st.stampEl.innerHTML = stamp('Mini Apps', x.date || '');
      return true;
    },
    'rank-monitor'(st, x) {
      const i = x.in || {}, o = x.out || {};
      if (o.named == null || !o.answers) return false;
      st.cap.textContent = i.cap || 'In';
      st.inM.innerHTML = `<ul class="sh-in-list">${(i.questions || []).slice(0, 1).map((q) => `<li><span lang="th">${esc(q.th)}</span>${q.en ? `<small lang="en">${esc(q.en)}</small>` : ''}</li>`).join('')}</ul>`;
      const list = (o.instead || []).slice(0, 6);
      const max = Math.max(1, ...list.map((r) => +r.count || 0));
      st.media.innerHTML = `<div class="sh-rank"><p class="sh-rank-fig"><span class="sh-rank-n">${+o.named}</span><span class="sh-rank-t">times ${esc(o.brand || 'Nara')} was named in ${+o.answers} answers from ${+o.assistants} AI assistants</span></p>`
        + `<div class="sh-rank-l"><p class="sh-rank-h">${esc(o.insteadLabel || 'Named instead')}</p><ul class="sh-rank-list">${list.map((r) => `<li><span>${esc(r.name)}</span><span class="sh-rank-bar"><i style="--v:${(+r.count / max).toFixed(3)}"></i></span><code>${+r.count}</code></li>`).join('')}</ul></div>`
        + (o.sources ? `<p class="sh-rank-src"><span class="sh-rank-h">Sources they cited</span><span>${(+o.sources.citations).toLocaleString('en-US')} citations from ${+o.sources.sites} sites${(o.sources.top || []).length ? ` · ${o.sources.top.map(esc).join(', ')}` : ''}</span></p>` : '') + '</div>';
      st.stampEl.innerHTML = stamp('AI Rank Monitor', x.date || '');
      return true;
    },
    'content-engine'(st, x) {
      const i = x.in || {}, o = x.out || {};
      if (!o.page) return false;
      st.cap.textContent = i.cap || 'In';
      st.inM.innerHTML = `<p class="sh-in-q">${esc(i.topic || '')}</p>`;
      st.media.innerHTML = `<div class="sh-ce">${ph(o.page, esc(o.page.alt || ''), 'sh-ce-page', esc(o.tag || ''))}`
        + (o.outline ? `<div class="sh-ce-side"><p class="sh-rank-h">Outline</p><ol>${o.outline.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>` : '') + '</div>';
      st.stampEl.innerHTML = stamp('Content Engine', x.date || '');
      return true;
    },
    'commerce-agent'(st, x) {
      const i = x.in || {}, o = x.out || {};
      if (!o.calls || !o.calls.length) return false;
      st.cap.textContent = i.cap || 'In';
      st.inM.innerHTML = `<p class="sh-in-q">“${esc(i.request || '')}”</p>`;
      st.media.innerHTML = `<div class="sh-ag"><p class="sh-ag-top"><span class="sh-ag-big">${esc(o.headline || '')}</span><span class="sh-ag-when">${esc(o.when || '')}</span></p>`
        + `<ul class="sh-ag-made">${(o.made || []).map((m) => `<li><b>${esc(m.n)}</b> ${esc(m.what)}</li>`).join('')}</ul>`
        + `<p class="sh-rank-h">${esc(o.callsLabel || 'Tools it ran')}</p><ol class="sh-led">${o.calls.map((c) => `<li><b>${esc(c.tool)}</b><code>${esc(c.n)}</code></li>`).join('')}</ol></div>`;
      st.stampEl.innerHTML = stamp('AI Commerce Agent', x.date || '');
      return true;
    },
  };
  const WAIT_NAME = { 'mini-apps': 'Mini Apps', 'rank-monitor': 'Rank Monitor', 'content-engine': 'Content Engine', 'commerce-agent': 'Commerce Agent' };

  function fill(st, serum, extra) {
    const k = st.kind;
    if (st.el.dataset.extra) {
      const key = st.el.dataset.extra, x = extra[key];
      let ok = false;
      try { ok = !!(x && EXTRA[key] && EXTRA[key](st, x)); } catch (e) { ok = false; }
      if (!ok) waitFrame(st, WAIT_NAME[key] || '');
      return;
    }
    if (k === 'brand') {
      st.inM.innerHTML = ph(IN.logo, 'Nara Skincare logo', 'sh-ph-logo') + ph(IN.shelf, 'Source photo: the serum on a bathroom shelf', 'sh-ph-tall') + ph(IN.dropper, 'Source photo: the serum with its dropper', 'sh-ph-tall');
      return;
    }
    if (!serum) { waitFrame(st, ''); return; }
    const page = (lang) => serum.pdp.find((x) => x.lang === lang);
    if (k === 'voice') {
      // sentences from the serum's generated pages, as stored: English in full, Thai and Bahasa smaller
      const en = page('en'), th = page('th'), id = page('id');
      const q = (pg, text, cls) => `<figure class="sh-q ${cls}"><blockquote lang="${pg.lang}">${text}</blockquote><figcaption class="sh-q-src">${pg.label.replace(/ EN$/, '')} · ${pg.langName}</figcaption></figure>`;
      let h = '';
      if (en) h += q(en, sentences(en.para).slice(1, 3).join('').trim(), 'sh-q-en');
      const row = [];
      if (th) row.push(q(th, th.para.split(' ').slice(0, 2).join(' '), 'sh-q-th'));
      if (id) row.push(q(id, sentences(id.para)[0].trim(), 'sh-q-id'));
      if (row.length) h += `<div class="sh-vq-row">${row.join('')}</div>`;
      st.media.querySelector('.sh-vq').innerHTML = h;
      st.stampEl.innerHTML = stamp('Brand Voice', (en || th || id).date);
    } else if (k === 'pdp') {
      const LANG = { th: 'Thai', id: 'Bahasa', en: 'English' };
      const pgs = ['th', 'id', 'en'].map(page).filter(Boolean);
      st.media.querySelector('.sh-mk').innerHTML = pgs.map((pg, i) => `<button type="button" aria-pressed="${i === 0}" data-i="${i}">${LANG[pg.lang]}</button>`).join('');
      st.media.querySelector('.sh-pages').innerHTML = pgs.map((pg, i) => {
        const bl = pg.bullets.slice(0, 3).map(([a, b]) => `<li>${b ? `<b>${a}</b> ${b}` : a}</li>`).join('');
        return `<article class="sh-page${i === 0 ? ' is-on' : ''}" lang="${pg.lang}"><p class="sh-page-k" lang="en"><span>${pg.label}</span><span>${LANG[pg.lang]}</span></p><h4>${pg.title}</h4><ul>${bl}</ul></article>`;
      }).join('');
      st.stampEl.innerHTML = stamp('AI PDP', pgs[0].date);
      st.pdp = { i: 0, user: false, timer: 0, btns: [...st.media.querySelectorAll('.sh-mk button')], pages: [...st.media.querySelectorAll('.sh-page')], tabs: st.media.querySelector('.sh-mk') };
    } else if (k === 'image') {
      const pack = serum.images.find((x) => x.kind === 'Packshot' && x.label === '30 ml') || serum.images[0];
      const life = serum.images.find((x) => x.kind === 'Lifestyle');
      const frs = serum.frames.slice(0, 3);
      const SH = { 'shopee-th': 'Shopee TH', 'lazada-th': 'Lazada TH', 'tokopedia-id': 'Tokopedia ID' };
      st.inM.innerHTML = ph(pack.s, pack.alt, 'sh-ph-pack');
      st.media.querySelector('.sh-is').innerHTML = (life ? `<div class="sh-ph sh-is-hero">${pic(life.l, life.alt)}<span class="sh-tag">Lifestyle</span></div>` : '')
        + `<div class="sh-is-col">${frs.map((fr) => ph(fr.img, `Nara campaign frame for ${fr.label}`, 'sh-sq', SH[fr.market] || fr.label)).join('')}<span class="sh-is-lab">One template</span></div>`;
      st.stampEl.innerHTML = stamp('AI Image Studio', (life || pack).date);
    } else if (k === 'video') {
      st.inM.innerHTML = ph(IN.still, 'The serum packshot the film was made from', 'sh-ph-pack');
      st.video = st.media.querySelector('video');
      st.vbtn = st.media.querySelector('.sh-vbtn');
      st.vs = { src: false, user: null };
    }
  }

  /* ───────── the gold line ───────── */
  function box(el, root) {
    let x = 0, y = 0, e = el;
    while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  }
  function makeLink(st) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'sh-link');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const mk = (tag, cls) => { const e = document.createElementNS(NS, tag); e.setAttribute('class', cls); svg.appendChild(e); return e; };
    const L = { svg, glow: mk('path', 'sh-l-glow'), line: mk('path', 'sh-l-line'), glint: mk('path', 'sh-l-glint'), head: mk('path', 'sh-l-head'), dot: mk('circle', 'sh-l-dot'), len: 0, anims: [], reset: 0 };
    L.dot.setAttribute('r', '2.6');
    st.el.insertBefore(svg, st.el.firstChild);
    return L;
  }
  function routeLink(st, wide) {
    const L = st.link, root = st.el;
    const A = box(st.inM.offsetParent ? st.inM : st.inEl, root);
    const B = box(st.anchor, root);
    if (!A.w || !B.w) { L.svg.style.display = 'none'; return; }
    L.svg.style.display = '';
    const r = 10;
    let d, head, sx, sy;
    if (wide && A.x + A.w + 40 < B.x) {
      sx = A.x + A.w + 12; sy = A.y + A.h / 2;
      const ex = B.x - 12, ey = clamp(sy, B.y + 28, B.y + B.h - 28);
      if (Math.abs(ey - sy) < 2) d = `M${sx} ${sy}H${ex}`;
      else {
        const m = Math.round((sx + ex) / 2), s = ey > sy ? 1 : -1, rr = Math.min(r, Math.abs(ey - sy) / 2);
        d = `M${sx} ${sy}H${m - rr}Q${m} ${sy} ${m} ${sy + s * rr}V${ey - s * rr}Q${m} ${ey} ${m + rr} ${ey}H${ex}`;
      }
      head = `M${ex - 7} ${ey - 5}L${ex} ${ey}L${ex - 7} ${ey + 5}`;
    } else {
      sx = A.x + A.w + 12; sy = A.y + A.h / 2;
      const ex = B.x + B.w - 34, ey = B.y - 9;
      if (ex - sx > 36 && ey - sy > 14) {
        const rr = Math.min(r, ey - sy - 4);
        d = `M${sx} ${sy}H${ex - rr}Q${ex} ${sy} ${ex} ${sy + rr}V${ey}`;
        head = `M${ex - 5} ${ey - 7}L${ex} ${ey}L${ex + 5} ${ey - 7}`;
      } else {
        // no room beside the input: straight down from under it
        const x = clamp(A.x + Math.min(A.w / 2, 36), B.x + 16, B.x + B.w - 16);
        sx = x; sy = A.y + A.h + 6;
        d = `M${x} ${sy}V${ey}`;
        head = `M${x - 5} ${ey - 7}L${x} ${ey}L${x + 5} ${ey - 7}`;
      }
    }
    [L.glow, L.line, L.glint].forEach((p) => p.setAttribute('d', d));
    L.head.setAttribute('d', head);
    L.dot.setAttribute('cx', sx); L.dot.setAttribute('cy', sy);
    L.len = L.line.getTotalLength();
    const len = L.len.toFixed(1);
    L.line.style.strokeDasharray = L.glow.style.strokeDasharray = `${len} ${len}`;
    L.glint.style.strokeDasharray = `26 ${(L.len + 26).toFixed(1)}`;
  }
  function linkState(st, on, animate) {
    const L = st.link;
    clearTimeout(L.reset);
    const still = (v) => {
      L.anims.forEach((a) => a.cancel()); L.anims = [];
      const off = v ? '0' : L.len.toFixed(1);
      L.line.style.strokeDashoffset = L.glow.style.strokeDashoffset = off;
      L.head.style.opacity = L.dot.style.opacity = v ? '1' : '0';
      L.glint.style.opacity = '0';
    };
    if (!on) {
      // the step fades out first, then the line is put back undrawn
      if (animate) L.reset = setTimeout(() => still(false), 380); else still(false);
      return;
    }
    if (!animate || !L.svg.animate || !L.len) { still(true); return; }
    still(false);
    const len = L.len, ez = 'cubic-bezier(.22,.61,.36,1)';
    const draw = [{ strokeDashoffset: len }, { strokeDashoffset: 0 }];
    L.anims = [
      L.dot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 420, fill: 'both' }),
      L.line.animate(draw, { duration: 600, delay: 460, easing: ez, fill: 'both' }),
      L.glow.animate(draw, { duration: 600, delay: 460, easing: ez, fill: 'both' }),
      L.head.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 1020, fill: 'both' }),
      L.glint.animate([
        { strokeDashoffset: 26, opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { opacity: 1, offset: 0.8 },
        { strokeDashoffset: -len, opacity: 0 },
      ], { duration: 1000, delay: 760, easing: 'ease-in-out', fill: 'both' }),
    ];
  }

  /* ───────── controller ───────── */
  function init(sec) {
    const rmQ = matchMedia('(prefers-reduced-motion: reduce)');
    const deskQ = matchMedia('(min-width: 900px)');
    const D = window.WORK_DATA;
    const serum = D && D.items ? D.items.find((it) => it.key === 'serum') : null;
    let extra = {};
    try { const j = sec.querySelector('script.sh-extra'); extra = j ? JSON.parse(j.textContent || '{}') || {} : {}; } catch (e) { extra = {}; }

    const track = sec.querySelector('.sh-track');
    const stage = sec.querySelector('.sh-stage');
    const nav = sec.querySelector('.sh-nav');
    const hint = sec.querySelector('.sh-hint');
    const S = [...sec.querySelectorAll('.sh-step')].map((el, k) => {
      const out = el.querySelector('.sh-out');
      const st = { el, k, g: +el.dataset.g || 0, kind: el.dataset.kind, inEl: el.querySelector('.sh-in'), inM: el.querySelector('.sh-in-media'), cap: el.querySelector('.sh-in-cap'), out, media: out.querySelector('.sh-media'), stampEl: out.querySelector('.sh-stamp'), loaded: false, built: false, top: 0 };
      fill(st, serum, extra);
      st.anchor = out.querySelector('.sh-v') || out;
      st.link = makeLink(st);
      return st;
    });
    const N = S.length, LAST = N - 1;
    const groups = [...sec.querySelectorAll('.sh-grp')].map((b, g) => {
      const first = S.findIndex((s) => s.g === g);
      return { b, first, count: S.filter((s) => s.g === g).length, ticks: [...b.querySelectorAll('.sh-tick')], fill: b.querySelector('.sh-grp-fill'), fv: -1 };
    });

    let mode = '', anim = false, active = -1, visible = false, raf = 0;
    let trackTop = 0, stepPx = 1, p = -1, navH = 56, railH = 0;

    /* media */
    function load(st) {
      if (!st || st.loaded) return;
      st.loaded = true;
      st.el.querySelectorAll('[data-srcset]').forEach((e) => { e.srcset = e.dataset.srcset; e.removeAttribute('data-srcset'); });
      st.el.querySelectorAll('img[data-src]').forEach((e) => { e.src = e.dataset.src; e.removeAttribute('data-src'); });
      if (st.video && !st.video.poster) st.video.poster = FILM.poster;
    }
    function loadVideo(st) {
      if (!st.video || st.vs.src) return;
      st.vs.src = true;
      load(st);
      const s = document.createElement('source');
      s.src = FILM.mp4; s.type = 'video/mp4';
      st.video.appendChild(s);
      st.video.load();
    }
    // the film plays by itself only while its step is up (never with reduced motion); it always
    // stops when the step or the section leaves the screen
    function syncVideo() {
      const st = S.find((s) => s.video);
      if (!st) return;
      const up = visible && (mode === 'live' ? active === st.k : !!st.inView);
      if (!up) { st.vs.user = null; if (!st.video.paused) st.video.pause(); return; }
      if (!rmQ.matches && st.vs.user !== 'pause' && st.video.paused) { loadVideo(st); st.video.play().catch(() => {}); }
    }
    S.forEach((st) => {
      if (st.video) {
        st.vbtn.addEventListener('click', () => {
          const playing = !st.video.paused;
          st.vs.user = playing ? 'pause' : 'play';
          if (playing) st.video.pause(); else { loadVideo(st); st.video.play().catch(() => {}); }
        });
        const sync = () => { const on = !st.video.paused; st.out.classList.toggle('is-playing', on); st.vbtn.setAttribute('aria-label', on ? 'Pause video' : 'Play video'); };
        st.video.addEventListener('play', sync); st.video.addEventListener('pause', sync);
      }
      if (st.pdp) {
        st.pdp.btns.forEach((b) => b.addEventListener('click', () => { st.pdp.user = true; pdpShow(st, +b.dataset.i); }));
      }
    });

    /* AI PDP on narrow outputs: one market at a time, a slow swap until the visitor picks one */
    function pdpShow(st, i) {
      const P = st.pdp;
      P.i = i;
      P.btns.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      P.pages.forEach((pg, n) => pg.classList.toggle('is-on', n === i));
    }
    function pdpCycle() {
      const st = S.find((s) => s.pdp);
      if (!st) return;
      const P = st.pdp;
      clearTimeout(P.timer);
      const on = visible && anim && active === st.k && mode === 'live' && P.tabs.offsetParent && !P.user;
      if (on) P.timer = setTimeout(() => { pdpShow(st, (P.i + 1) % P.pages.length); pdpCycle(); }, 5200);
      else if (active !== st.k && !P.user && P.i !== 0) pdpShow(st, 0);
    }

    /* which step is on */
    function setRail(k, pf) {
      const g = k >= 0 ? S[k].g : -1;
      groups.forEach((G, i) => {
        G.b.classList.toggle('is-active', i === g);
        if (i === g) G.b.setAttribute('aria-current', 'step'); else G.b.removeAttribute('aria-current');
        G.ticks.forEach((t, n) => t.classList.toggle('is-on', G.first + n === k));
        const v = Math.round(clamp((pf - G.first + 0.5) / G.count) * 1000) / 1000;
        if (v !== G.fv) { G.fv = v; G.fill.style.setProperty('--sh-fill', v); }
      });
      if (g > 0 && hint) hint.classList.add('is-gone');
    }
    function setActive(k) {
      if (k === active) return;
      const prev = active;
      active = k;
      if (mode === 'live') {
        S.forEach((st) => {
          const on = st.k === k;
          if (on !== st.el.classList.contains('is-on')) {
            st.el.classList.toggle('is-on', on);
            linkState(st, on, anim);
          }
        });
        for (let i = k - 1; i <= k + 1; i++) if (S[i]) load(S[i]);
        const v = S.find((s) => s.video);
        if (v && k >= 0 && Math.abs(k - v.k) <= 1) loadVideo(v);
      }
      if (prev !== k) { syncVideo(); pdpCycle(); }
    }

    /* live: scroll → p */
    function tick() {
      raf = 0;
      if (mode !== 'live') return flowTick();
      const y = window.scrollY + navH - trackTop;
      p = clamp(y / stepPx, -1, N - 0.6);
      const armed = trackTop - window.scrollY < window.innerHeight * 0.62;
      const k = armed ? clamp(Math.round(p), 0, LAST) : -1;
      setActive(k);
      setRail(k, armed ? p : -1);
    }
    /* flow: each step builds once as it arrives; the rail follows the step in the middle */
    function flowTick() {
      const sy = window.scrollY, vh = window.innerHeight;
      const focus = sy + navH + railH + (vh - navH - railH) * 0.42;
      let k = 0;
      S.forEach((st, i) => {
        if (st.top <= focus) k = i;
        if (st.top < sy + vh * 2.2) load(st);
        if (!st.built && st.top < sy + vh * 0.82) { st.built = true; st.el.classList.add('is-on'); linkState(st, true, anim); }
        st.inView = st.top < sy + vh * 0.7 && st.bottom > sy + navH + railH + vh * 0.2;
      });
      if (sy + vh < S[0].top) k = -1;
      setRail(k, k);
      setActive(k);
      syncVideo();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }

    function chooseMode() {
      const rm = rmQ.matches;
      const tall = window.innerHeight >= (deskQ.matches ? 600 : 520);
      const m = !rm && tall ? 'live' : 'flow';
      anim = !rm;
      if (m === mode && sec.classList.contains('sh-anim') === anim) return false;
      mode = m;
      sec.classList.toggle('sh-live', m === 'live');
      sec.classList.toggle('sh-anim', anim);
      active = -1;
      S.forEach((st) => {
        st.built = false;
        const on = !anim && m === 'flow';
        st.el.classList.toggle('is-on', on);
        if (on) { st.built = true; load(st); }
      });
      return true;
    }

    function measure() {
      chooseMode();
      if (sec.hidden || !sec.offsetParent) return;
      navH = parseFloat(getComputedStyle(sec).getPropertyValue('--nav-h')) || 56;
      railH = mode === 'flow' ? nav.offsetHeight : 0;
      const wide = deskQ.matches;
      S.forEach((st) => routeLink(st, wide));
      const sy = window.scrollY;
      if (mode === 'live') {
        trackTop = track.getBoundingClientRect().top + sy;
        stepPx = Math.max(1, (track.offsetHeight - stage.offsetHeight) / (N - 0.6));
      } else {
        S.forEach((st) => { const r = st.el.getBoundingClientRect(); st.top = r.top + sy; st.bottom = r.bottom + sy; });
      }
      // lines already drawn are re-set to their new length
      S.forEach((st) => { if (st.el.classList.contains('is-on')) linkState(st, true, false); else linkState(st, false, false); });
      kick();
    }

    groups.forEach((G) => G.b.addEventListener('click', () => {
      if (hint) hint.classList.add('is-gone');
      measure();
      const top = mode === 'live' ? trackTop - navH + G.first * stepPx + 2 : S[G.first].top - navH - railH - 12;
      window.scrollTo({ top, behavior: rmQ.matches ? 'auto' : 'smooth' });
    }));
    // keyboard focus inside a step that isn't on screen brings that step up
    sec.addEventListener('focusin', (e) => {
      if (mode !== 'live') return;
      const st = S.find((s) => s.el.contains(e.target));
      if (st && st.k !== active) window.scrollTo({ top: trackTop - navH + st.k * stepPx + 2, behavior: 'auto' });
    });

    const io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (visible) measure();
      syncVideo(); pdpCycle();
    }, { rootMargin: '120px 0px' });
    io.observe(sec);
    window.addEventListener('scroll', () => { if (visible) kick(); }, { passive: true });
    let rt = 0;
    const onResize = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(measure); };
    window.addEventListener('resize', onResize);
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(track);
    sec.addEventListener('sc:show', measure);
    const onRM = () => { mode = ''; measure(); };
    (rmQ.addEventListener ? rmQ.addEventListener('change', onRM) : rmQ.addListener(onRM));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener('load', measure);
    sec.classList.add('sh-js');
    measure();

    window.SC_H = {
      get progress() { return p; },
      get step() { return active; },
      get mode() { return mode; },
      measure,
      // scroll position at which step k is on, settled
      top(k) { measure(); return mode === 'live' ? trackTop - navH + k * stepPx + 2 : S[k].top - navH - railH - 12; },
    };
  }

  const sec = document.getElementById('slow-motion-next');
  if (sec) init(sec);
}
