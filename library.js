/* The Nara library (#work, "By tool" view).
   Everything our tools made for Nara, our demo brand, organised by tool: one tab per tool, a grid or a composed
   panel in each, and one shared viewer dialog (#wl-dlg) for a single picture, film, product page or article.
   Data: window.WORK_LIB from work-library.js (written by tools/work-library.py; schema in tools/WORK-LIB-SCHEMA.md).
   Its strings are already HTML-escaped, so they go straight into innerHTML.
   The "By product" view is the existing shelf and #wk-dlg in page.src.html; this file only shows or hides it.
   If WORK_LIB is missing, nothing here runs and the shelf stays as it was. */
(() => {
  const L = window.WORK_LIB, sec = document.getElementById('work'), lib = document.getElementById('wl-lib');
  if (!L || !sec || !lib || !Array.isArray(L.tabs)) return;

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const P = Object.fromEntries((L.products || []).map(p => [p.key, p]));
  const pname = k => (k && P[k] ? P[k].name : '');
  const nb = s => String(s == null ? '' : s).replace(/ /g, '&nbsp;');
  const num = n => Number(n).toLocaleString('en-US');
  const brand = L.brand || 'Nara';
  const shortLang = n => ({ 'Bahasa Indonesia': 'Bahasa ID', 'Bahasa Melayu': 'Bahasa MY' })[n] || String(n);
  const stamp = (tool, date) => `<p class="wl-stamp">Made by ${tool} for ${brand}&nbsp;· ${nb(date)}&nbsp;· unedited</p>`;
  const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2.5 8h10M9 4.5L12.5 8 9 11.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PLAY = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.2l10 5.8-10 5.8z" fill="currentColor"/></svg>';
  const PAUSE = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5h2.6v11H3zM8.4 1.5H11v11H8.4z" fill="currentColor"/></svg>';
  const ASK = `<div class="ask wl-ask"><p>This is what we made for ${brand}. We can do the same for your products.</p><a class="ask-btn" href="#contact">Book a coffee chat ${ARROW}</a></div>`;
  const ASK_DLG = `<div class="ask ask--dlg"><p>Want this for your own products?</p><a class="ask-btn" href="#contact" data-ask>Book a coffee chat ${ARROW}</a></div>`;
  /* grid pictures use the small file; the viewer uses the large one */
  const imgS = (im, alt, extra = '') => `<picture><source type="image/webp" srcset="${im.s.webp}"><img src="${im.s.jpg}" alt="${alt}" width="${im.s.w}" height="${im.s.h}" loading="lazy" decoding="async"${extra}></picture>`;
  /* video posters: a frame from a sprite sheet (one column of frames, see sprites() in tools/work-library.py) */
  const posterS = (p, alt) => p && p.sprite
    ? `<span class="wl-spr" role="img" aria-label="${alt}" style="background-image:url('${p.sprite}');background-position:50% ${p.y}%"></span>`
    : imgS(p, alt);
  const imgL = (im, alt) => `<picture><source type="image/webp" srcset="${im.l.webp}"><img src="${im.l.jpg}" alt="${alt}" width="${im.l.w}" height="${im.l.h}" decoding="async"></picture>`;
  const blocks = bs => (bs || []).map(b => b.t === 'h' ? `<h5>${b.text}</h5>`
    /* numbered steps keep their own numbers in the text ("1. Cleanse…"), so they get no marker */
    : b.t === 'bullets' ? `<ul${b.ordered ? ' class="wl-steps"' : ''}>${(b.items || []).map(x => `<li>${x}</li>`).join('')}</ul>`
    : b.t === 'ol' ? `<ol>${(b.items || []).map(x => `<li>${x}</li>`).join('')}</ol>`
    : `<p>${b.text}</p>`).join('');
  const firstBullet = it => { const b = (it.blocks || []).find(x => x.t === 'bullets' && x.items && x.items.length); return b ? b.items[0] : ''; };

  /* Videos lead (Gavin, 2026-12-15); the rest keep the data's order */
  const tabs = L.tabs.filter(t => t.items && t.items.length).sort((a, b) => (b.id === 'vid') - (a.id === 'vid'));
  const T = Object.fromEntries(tabs.map(t => [t.id, t]));

  /* The article is shown as a post on Nara's own journal, built from what the library already holds:
     an AI Image Studio still for the cover, packshots and shelf prices (WORK_DATA) for the products the
     routine names. Only the article text comes from the Content Engine; the page around it is our mock. */
  const libImg = id => { const x = T.img && T.img.items.find(i => i.id === id); return x ? x.img : null; };
  const BLOG = {
    cover: 'img-carousel-bathroom-shelf',
    /* the routine's four steps, in order, with the packshot and size shown */
    shop: [['cleanser', 'img-cleanser-100ml-packshot', '100 ml', 'Cleanse'], ['serum', 'img-serum-30ml-packshot', '30 ml', 'Hydrate'],
      ['cream', 'img-cream-50ml-packshot', '50 ml', 'Moisturise where needed'], ['sun-fluid', 'img-sun-fluid-40ml-packshot', '40 ml', 'Protect, every morning']],
  };
  const shelfPrice = (key, size) => {
    const it = ((window.WORK_DATA || {}).items || []).find(x => x.key === key);
    const z = it && (it.sizes || []).find(s => s.label === size);
    return z ? `฿${num(z.price)}` : '';
  };
  const words = it => (it.blocks || []).map(b => b.text || (b.items || []).join(' ')).join(' ').split(/\s+/).filter(Boolean).length;
  const readMin = it => Math.max(1, Math.round(words(it) / 220));
  const slug = s => String(s).toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const dek = it => { const b = (it.blocks || []).find(x => x.t === 'p'); return b ? b.text : ''; };

  /* Head: the scale numbers count the whole library */
  const scale = $('#wk-scale');
  if (scale) {
    const n = id => (T[id] ? T[id].count : 0);
    const langs = T.pdp ? new Set(T.pdp.items.map(i => i.lang)).size : 0;
    const total = L.total || tabs.reduce((a, t) => a + t.count, 0);
    scale.setAttribute('aria-label', `The ${brand} library in numbers`);
    scale.innerHTML = [
      [total, 'pieces of work in the library, all unedited'],
      [(L.products || []).length, 'products and sets'],
      [n('pdp'), `product pages${langs ? ` in ${langs} languages` : ''}`],
      [n('img') + n('frm') + n('vid'), 'images, campaign frames and films'],
    ].map(([v, t]) => `<li><b>${v}</b><span>${t}</span></li>`).join('');
  }

  /* View switch: By tool (default) | By product (the existing shelf) */
  const views = $('#wl-views'), shelf = $('#wk-byproduct'), fb = $('#wl-fallback');
  if (fb) fb.remove();
  views.hidden = false; lib.hidden = false;
  const setView = v => {
    $$('button', views).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    lib.hidden = v !== 'tool';
    if (shelf) shelf.hidden = v !== 'product';
  };
  views.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) setView(b.dataset.v); });
  /* a #work-<product> deep link belongs to the shelf: show it there */
  const productHash = () => { const m = location.hash.match(/^#work-([a-z0-9-]+)$/); return !!(m && P[m[1]]); };
  setView(productHash() ? 'product' : 'tool');
  addEventListener('hashchange', () => { if (productHash()) setView('product'); });

  /* Tabs */
  const tl = $('#wl-tabs'), panels = $('#wl-panels');
  tl.innerHTML = tabs.map((t, i) => `<button type="button" role="tab" id="wl-tab-${t.id}" aria-controls="wl-p-${t.id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"><span class="l">${t.label}</span><span class="s">${t.short || t.label}</span><span class="n">${t.count}<span class="wk-vh"> ${t.count === 1 ? 'item' : 'items'}</span></span></button>`).join('');
  panels.innerHTML = tabs.map((t, i) => `<div class="wl-panel wl-panel--${t.id}" role="tabpanel" id="wl-p-${t.id}" aria-labelledby="wl-tab-${t.id}" tabindex="0"${i ? ' hidden' : ''}></div>`).join('');
  const drawn = new Set();
  const fade = () => {
    const ts = tl;
    ts.classList.toggle('fl', ts.scrollLeft > 4);
    ts.classList.toggle('fr', ts.scrollLeft + ts.clientWidth < ts.scrollWidth - 4);
  };
  tl.addEventListener('scroll', fade, { passive: true }); addEventListener('resize', fade); fade();

  const selTab = (btn, focus) => {
    const id = btn.getAttribute('aria-controls');
    $$('[role=tab]', tl).forEach(t => {
      const on = t === btn;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    const p = document.getElementById(id);
    draw(p);
    if (focus) btn.focus({ preventScroll: true });
    /* keep the chosen tab in view inside the scrolling tab row, without moving the page */
    const l = btn.offsetLeft - 24, r = btn.offsetLeft + btn.offsetWidth + 24 - tl.clientWidth;
    if (tl.scrollLeft > l) tl.scrollTo({ left: l, behavior: RM ? 'auto' : 'smooth' });
    else if (tl.scrollLeft < r) tl.scrollTo({ left: r, behavior: RM ? 'auto' : 'smooth' });
    /* if the tab bar is stuck under the nav, bring the new panel's start up to it */
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 56;
    const top = lib.getBoundingClientRect().top + scrollY - navH;
    if (scrollY > top + 2) scrollTo({ top, behavior: 'auto' });
  };
  tl.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) selTab(b); });
  tl.addEventListener('keydown', e => {
    const ts = $$('[role=tab]', tl), i = ts.indexOf(document.activeElement);
    if (i < 0) return;
    const j = { ArrowRight: (i + 1) % ts.length, ArrowLeft: (i - 1 + ts.length) % ts.length, Home: 0, End: ts.length - 1 }[e.key];
    if (j != null) { e.preventDefault(); selTab(ts[j], true); }
  });

  /* Panel parts */
  const head = t => `<div class="wl-phd"><p class="wl-k">${t.tool}<span aria-hidden="true"> · </span>${t.count} ${t.count === 1 ? 'piece' : 'pieces'}</p>${t.intro ? `<p class="wl-intro">${t.intro}</p>` : ''}</div>`;
  const chips = t => {
    const keys = (L.products || []).map(p => p.key).filter(k => t.items.some(i => i.product === k));
    if (keys.length < 2) return '';
    const cnt = k => t.items.filter(i => i.product === k).length;
    /* one more chip after the products: the seasonal campaign stills (items with a campaign) */
    const nSeason = t.items.filter(i => i.campaign).length;
    return `<div class="wl-chips" role="group" aria-label="Show ${t.label.toLowerCase()} for">
      <button type="button" data-k="" aria-pressed="true">All <span class="n">${t.items.length}</span></button>
      ${keys.map(k => `<button type="button" data-k="${k}" aria-pressed="false">${pname(k)} <span class="n">${cnt(k)}</span></button>`).join('')}
      ${nSeason ? `<button type="button" data-k="" data-season="1" aria-pressed="false">Seasonal <span class="n">${nSeason}</span></button>` : ''}
    </div>`;
  };
  const shapeOf = im => { const r = im.s.w / im.s.h; return { wide: r >= 1.5, fit: Math.abs(r - 0.8) > 0.03 }; };
  const caption = (title, sub) => `<p class="wl-cap"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</p>`;

  const R = {
    pdp: t => `${head(t)}${chips(t)}<ul class="wl-grid wl-grid--pdp">${t.items.map((it, i) => `
      <li class="wl-tile wl-pc" data-p="${it.product || ''}">
        <button class="wl-open" type="button" data-i="${i}" aria-haspopup="dialog">
          <span class="wl-pc-ph">${imgS(it.img, '')}</span>
          <span class="wl-pc-tx">
            <span class="wl-pc-mk">${it.market}<span aria-hidden="true"> · </span>${shortLang(it.langName)}</span>
            <span class="wl-pc-t" lang="${it.lang}">${it.title}</span>
            ${firstBullet(it) ? `<span class="wl-pc-b" lang="${it.lang}">${firstBullet(it)}</span>` : ''}
          </span>
        </button>
        ${stamp(t.tool, it.date)}
      </li>`).join('')}</ul>${ASK}`,

    img: t => `${head(t)}${chips(t)}<ul class="wl-grid wl-grid--img">${t.items.map((it, i) => {
      const s = shapeOf(it.img), name = pname(it.product);
      return `<li class="wl-tile${s.wide ? ' wl-tile--wide' : ''}" data-p="${it.product || ''}"${it.campaign ? ` data-c="${it.campaign}"` : ''}>
        <button class="wl-open" type="button" data-i="${i}" aria-haspopup="dialog"><span class="wl-ph${s.fit ? ' fit' : ''}">${imgS(it.img, it.alt)}</span></button>
        ${caption(it.label && it.label !== it.kind ? `${it.kind} · ${it.label}` : it.kind, name)}
        ${stamp(t.tool, it.date)}
      </li>`;
    }).join('')}</ul>${ASK}`,

    frm: t => `${head(t)}${chips(t)}<ul class="wl-grid wl-grid--frm">${t.items.map((it, i) => `
      <li class="wl-tile" data-p="${it.product || ''}">
        <button class="wl-open" type="button" data-i="${i}" aria-haspopup="dialog"><span class="wl-ph">${imgS(it.img, it.alt)}</span></button>
        ${caption(pname(it.product) || it.market, `${it.market}${it.size ? ' · ' + it.size : ''}`)}
        ${stamp(t.tool, it.date)}
      </li>`).join('')}</ul>${ASK}`,

    /* the wall: each film keeps its own shape (9:16, 1:1, 3:4), packed by wall() below; films play
       silently while on screen (not under reduced motion or Save-Data) */
    vid: t => `${head(t)}${chips(t)}<ul class="wl-grid wl-grid--vid${t.items.length < 4 ? ' few' : ''}">${t.items.map((it, i) => {
      const ar = String(it.ratio || '9:16').split(':');
      return `
      <li class="wl-tile" data-p="${it.product || ''}"${it.campaign ? ` data-c="${it.campaign}"` : ''} style="--ar:${+ar[0] || 9} / ${+ar[1] || 16}">
        <button class="wl-open" type="button" data-i="${i}" aria-haspopup="dialog"><span class="wl-ph">${posterS(it.poster, `Video: ${it.alt}`)}<video class="wl-tv" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1" data-src="${it.mp4}"></video><span class="wl-play" aria-hidden="true">${PLAY}</span></span></button>
        ${caption(pname(it.product) || 'Film', it.campaign ? `${it.label}<span aria-hidden="true"> · </span>${it.campaign}` : it.label)}
        ${stamp(t.tool, it.date)}
      </li>`;
    }).join('')}</ul>${ASK}`,

    /* each article is a journal card: cover, title, opening line, then it opens as a blog post */
    art: t => `${head(t)}<ul class="wl-grid wl-grid--art">${t.items.map((it, i) => {
      const cover = libImg(BLOG.cover);
      return `
      <li class="wl-tile wl-ac">
        <button class="wl-open" type="button" data-i="${i}" aria-haspopup="dialog">
          <span class="wl-ph">${cover ? imgS(cover, '') : ''}<span class="wl-tag">${it.status || 'Draft'}</span></span>
          <span class="wl-ac-tx" lang="${it.lang || 'en'}">
            <span class="wl-ac-k">${brand} Journal<span aria-hidden="true"> · </span>${readMin(it)} min read</span>
            <span class="wl-ac-t">${it.title}</span>
            <span class="wl-ac-x">${dek(it)}</span>
            <span class="wl-ac-m" lang="en">Read it as a blog post ${ARROW}</span>
          </span>
        </button>
        ${stamp(t.tool, it.date)}
      </li>`;
    }).join('')}</ul>${ASK}`,

    vis: t => `${head(t)}${t.items.map(it => {
      const s = it.sources || {};
      return `<article class="wl-vis" aria-label="AI visibility check">
        <div class="wl-vis-big">
          <p class="wl-vis-n"><b>${it.named}</b><span>of ${it.answers}</span></p>
          <p class="wl-vis-l">answers named ${brand}</p>
          <p class="wl-vis-sub">${it.questions} Thai shopper questions, asked of ${(it.assistants || []).length} AI assistants.</p>
          <ul class="wl-pills" aria-label="Assistants asked">${(it.assistants || []).map(a => `<li>${a}</li>`).join('')}</ul>
        </div>
        <div class="wl-vis-q">
          <p class="wl-k">Questions we asked</p>
          <ul>${(it.sample || []).map(q => `<li><p class="th" lang="th">${q.th}</p><p class="en"><span class="wl-tr">Our translation</span> ${q.en}</p></li>`).join('')}</ul>
        </div>
        <div class="wl-vis-src">
          <div><p class="wl-k">Where the answers came from</p><p class="wl-vis-cite"><b>${num(s.citations)}</b> citations from <b>${num(s.sites)}</b> sites</p></div>
          ${s.top && s.top.length ? `<div><p class="wl-k">Most cited</p><ol>${s.top.map(x => `<li>${x}</li>`).join('')}</ol></div>` : ''}
        </div>
        ${stamp(t.tool, it.date)}
      </article>`;
    }).join('')}${ASK}`,

    mini: t => `${head(t)}${t.items.map((it, n) => {
      const a = it.alt || {};
      const part = (k, im, label, alt) => `<figure class="wl-mini-${k}"><button class="wl-open" type="button" data-i="${n}" data-part="${k}" aria-haspopup="dialog"><span class="wl-ph${k === 'product' ? '' : ' fit'}" style="aspect-ratio:${im.s.w} / ${im.s.h}">${imgS(im, alt)}</span></button><figcaption>${label}</figcaption></figure>`;
      return `<article class="wl-mini" aria-label="${it.app}">
        <p class="wl-k wl-mini-app">${it.app}</p>
        <div class="wl-mini-flow">
          ${part('before', it.before, 'Before', a.before || '')}
          <span class="wl-mini-op" aria-hidden="true">+</span>
          ${part('product', it.product, 'Product put in', a.product || '')}
          <span class="wl-mini-op wl-mini-to" aria-hidden="true">${ARROW}</span>
          ${part('after', it.after, 'After', a.after || '')}
        </div>
        ${stamp(it.app || t.tool, it.date)}
      </article>`;
    }).join('')}${ASK}`,

    brand: t => `${head(t)}<div class="wl-brand">${t.items.map(it => it.kind === 'Brand Book' || it.palette ? `
      <figure class="wk-brand wl-book" aria-label="${brand}, as Brand Book learned it">
        <div class="wk-brand-id">
          <p class="wk-k">${brand}, as Brand Book learned it</p>
          ${it.logo ? `<img class="wk-logo" src="${it.logo}" alt="${brand} logo" loading="lazy" decoding="async">` : ''}
        </div>
        <div class="wk-brand-pal"><p class="wk-k">Palette</p>
          <ul class="wk-sw">${(it.palette || []).map(c => `<li><i style="--c:${c.hex}"></i><b>${c.name}</b><code>${c.hex}</code></li>`).join('')}</ul>
        </div>
        <div class="wk-brand-type"><p class="wk-k">Type</p>
          ${it.type ? `<p class="wk-aa" aria-hidden="true" style="font-family:'${it.type.family}', var(--f-display)"><span>Aa</span><span>Aa</span></p><p class="wk-tn">${it.type.family} <span>${it.type.weights || ''}</span></p>` : ''}
        </div>
        ${it.photoStyle && it.photoStyle.length ? `<div class="wl-photo"><p class="wk-k">Photo style</p><ul class="wl-pills">${it.photoStyle.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
        <figcaption>${stamp('Brand Book', it.date)}</figcaption>
      </figure>` : `
      <figure class="wl-voice" aria-label="${brand}’s Brand Voice">
        <div class="wl-voice-id"><p class="wk-k">${brand}’s voice, as Brand Voice learned it</p>
          <p class="wl-traits">${(it.traits || []).map(x => `<span>${x}</span>`).join('<span class="wk-vh">, </span>')}</p>
        </div>
        <div class="wl-voice-s"><p class="wk-k">In its own words, from the product pages</p>
          ${(it.samples || []).map(s => `<blockquote lang="${s.lang}"><p>${s.text}</p><footer lang="en">${pname(s.product)}${s.market ? ` · ${s.market} page` : ''}</footer></blockquote>`).join('')}
        </div>
        <figcaption>${stamp('Brand Voice', it.date)}</figcaption>
      </figure>`).join('')}</div>${ASK}`,
  };

  /* The film wall. Packing: the grid has 4 px rows and each tile spans as many rows as it is tall, so films of
     different shapes sit close under each other (masonry) while the list keeps its order. Playing: a film plays
     silently while at least half of it is on screen, at most MAXP at once (the oldest stops first). */
  const ROW = 4, MAXP = matchMedia('(min-width: 720px)').matches ? 6 : 3;
  const AUTO = !RM && !(navigator.connection && navigator.connection.saveData);
  const playing = [];
  const stopTile = v => { const i = playing.indexOf(v); if (i >= 0) playing.splice(i, 1); if (!v.paused) v.pause(); };
  const ioPlay = AUTO && 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (!e.isIntersecting || document.getElementById('wl-dlg').open) { stopTile(v); return; }
    if (!v.getAttribute('src')) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); }
    if (!playing.includes(v)) { playing.push(v); if (playing.length > MAXP) stopTile(playing[0]); }
    const pr = v.play(); if (pr) pr.catch(() => stopTile(v));
  }), { threshold: 0.5 }) : null;
  const pack = g => {
    const gap = parseFloat(getComputedStyle(g).getPropertyValue('--wall-gap')) || 28;
    $$('.wl-tile', g).forEach(li => {
      if (li.hidden) return;
      li.style.gridRowEnd = 'auto';
      li.style.gridRowEnd = `span ${Math.ceil((li.getBoundingClientRect().height + gap) / ROW)}`;
    });
  };
  const wall = p => {
    const g = $('.wl-grid--vid', p);
    if (!g || g.classList.contains('few')) return;
    g.classList.add('wl-wall');
    pack(g);
    if ('ResizeObserver' in window) { let w = 0; new ResizeObserver(([e]) => { if (Math.abs(e.contentRect.width - w) > 1) { w = e.contentRect.width; pack(g); } }).observe(g); }
    if (ioPlay) $$('.wl-tv', g).forEach(v => ioPlay.observe(v));
  };
  const pauseWall = () => playing.slice().forEach(stopTile);

  const draw = p => {
    if (drawn.has(p.id)) return;
    const t = T[p.id.slice(5)];
    p.innerHTML = (R[t.id] || (() => `${head(t)}${ASK}`))(t);
    drawn.add(p.id);
    lite(p);
    if (t.id === 'vid') wall(p);
  };
  /* the gold light sweeps each closing card once, like the page's other asks */
  const ioAsk = !RM && 'IntersectionObserver' in window
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('lit'); ioAsk.unobserve(e.target); } }), { rootMargin: '0px 0px -20% 0px' })
    : null;
  const lite = p => { if (ioAsk) $$('.ask', p).forEach(a => ioAsk.observe(a)); };
  draw($('.wl-panel', panels));

  /* Product chips filter a grid */
  panels.addEventListener('click', e => {
    const c = e.target.closest('.wl-chips button');
    if (c) {
      const p = c.closest('.wl-panel');
      $$('.wl-chips button', p).forEach(b => b.setAttribute('aria-pressed', b === c));
      $$('.wl-tile', p).forEach(li => { li.hidden = c.dataset.season ? !li.dataset.c : !!c.dataset.k && li.dataset.p !== c.dataset.k; });
      const g = $('.wl-wall', p); if (g) pack(g);
      return;
    }
    const o = e.target.closest('.wl-open');
    if (o) openFrom(o);
  });

  /* Viewer entries: one per thing you can step through */
  const media = (tool, kicker, title, im, alt, date, extra) => ({ mode: 'media', kicker, title, tool, date, im, alt, ...extra });
  const entriesFor = (t, p, o) => {
    const vis = $$('.wl-tile:not([hidden]) .wl-open', p);
    if (t.id === 'mini') {
      const it = t.items[+o.dataset.i], a = it.alt || {};
      const parts = [['before', 'Before'], ['product', 'Product put in'], ['after', 'After']];
      return { list: parts.map(([k, l]) => media(it.app || t.tool, `${t.tool} · ${it.app}`, l, it[k], a[k] || '', it.date)), pos: parts.findIndex(x => x[0] === o.dataset.part) };
    }
    if (t.id === 'pdp') {
      const order = [];
      vis.forEach(b => { const k = t.items[+b.dataset.i].product; if (!order.includes(k)) order.push(k); });
      const it = t.items[+o.dataset.i];
      pdpLang = it.marketKey;
      return { list: order.map(k => ({ mode: 'pdp', tool: t.tool, key: k, pages: t.items.filter(x => x.product === k) })), pos: order.indexOf(it.product) };
    }
    const idx = vis.map(b => +b.dataset.i), pos = idx.indexOf(+o.dataset.i);
    const list = idx.map(i => {
      const it = t.items[i], name = pname(it.product);
      if (t.id === 'img') return media(t.tool, `${t.tool}${name ? ' · ' + name : ''}`, it.label && it.label !== it.kind ? `${it.kind} · ${it.label}` : it.kind, it.img, it.alt, it.date);
      if (t.id === 'frm') return media(t.tool, `${t.tool}${name ? ' · ' + name : ''}`, `${it.market}${it.size ? ' · ' + it.size : ''}`, it.img, it.alt, it.date);
      if (t.id === 'vid') return media(t.tool, `${t.tool}${name ? ' · ' + name : ''}`, it.label || 'Film', it.poster, it.alt, it.date, { mp4: it.mp4, from: it.from });
      if (t.id === 'art') return { mode: 'art', tool: t.tool, it, page: 0 };
      return null;
    });
    return { list, pos };
  };

  /* The viewer */
  const dlg = $('#wl-dlg'), body = $('#wl-dlg-body'), navEl = $('#wl-nav');
  const prevB = $('.wl-prev', navEl), nextB = $('.wl-next', navEl);
  let V = null, opener = null, toContact = false, vPaused = RM, pdpLang = null;

  const pdpSheet = (e, pg) => `<article class="wl-page" lang="${pg.lang}" aria-label="Generated product page, ${pg.market}, ${pg.langName}">
      <header class="wl-page-top" lang="en"><span>${pg.market}<span aria-hidden="true"> · </span>${pg.langName}</span><span>Generated page · unedited</span></header>
      <div class="wl-page-grid">
        <figure class="wl-page-img">${imgL(pg.img, `${brand} ${pname(e.key)}`)}</figure>
        <div class="wl-page-main"><h4>${pg.title}</h4>${blocks(pg.blocks)}</div>
      </div>
    </article>${stamp(e.tool, pg.date)}`;

  /* The article as a post on Nara's journal, inside a browser frame. The text is the Content Engine's,
     unedited: its first paragraph is the standfirst, the rest is the body. Where the text names a Nara
     product, a product card follows that paragraph; the routine's products close the post. */
  const blogProduct = ([key, id, size, step], cls) => {
    const im = libImg(id);
    return `<div class="${cls}">
      <span class="wl-blog-pi">${im ? imgS(im, `${brand} ${pname(key)}, ${size}`) : ''}</span>
      <span class="wl-blog-pt">${cls === 'wl-blog-card' ? '<span class="wl-blog-pk">In this step</span>' : `<span class="wl-blog-pk">${step}</span>`}<b>${brand} ${pname(key)}</b><span>${size}${shelfPrice(key, size) ? `<span aria-hidden="true"> · </span>${shelfPrice(key, size)}` : ''}</span></span>
      ${cls === 'wl-blog-card' ? '<span class="wl-blog-add" aria-hidden="true">Add to bag</span>' : ''}
    </div>`;
  };
  const blogPost = e => {
    const it = e.it, lang = it.lang || 'en', cover = libImg(BLOG.cover);
    const bs = it.blocks || [], first = bs.findIndex(b => b.t === 'p');
    const body = bs.map((b, i) => {
      if (i === first) return '';
      let out = blocks([b]);
      const named = b.t === 'p' && BLOG.shop.find(s => b.text.includes(`${brand} ${pname(s[0])}`));
      if (named) out += blogProduct(named, 'wl-blog-card');
      return out;
    }).join('');
    const nav = ['Shop', 'Routines', 'Journal', 'About'];
    return `<div class="wl-art">
      <div class="wl-art-note"><span class="wl-tag">${it.status || 'Draft'}</span><p><b>One way to use it.</b> The article text below is unedited. The page around it is our example of where it could live: ${brand}’s own journal, with the products it mentions a tap away.</p></div>
      <div class="wl-blog">
        <div class="wl-blog-bar" aria-hidden="true"><span class="wl-blog-dots"><i></i><i></i><i></i></span><span class="wl-blog-url"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="2.5" y="5.5" width="7" height="5" rx="1"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5"/></svg>${slug(brand)}<span>/journal/${slug(it.title)}</span></span></div>
        <div class="wl-blog-site">
          <div class="wl-blog-nav" aria-hidden="true">
            <img src="media/work/brand/nara-logo-cream.png" alt="" width="560" height="283">
            <span class="wl-blog-links">${nav.map(n => `<span${n === 'Journal' ? ' class="on"' : ''}>${n}</span>`).join('')}</span>
            <span class="wl-blog-bag">Bag (0)</span>
          </div>
          <article class="wl-blog-post" lang="${lang}" aria-label="The article, shown as a blog post">
            <header class="wl-blog-hero">
              <div class="wl-blog-hd">
                <p class="wl-blog-k" lang="en">Journal<span aria-hidden="true"> · </span>Routines for the heat</p>
                <h4>${it.title}</h4>
                <p class="wl-blog-dek">${dek(it)}</p>
                <p class="wl-blog-by" lang="en">${brand} Journal<span aria-hidden="true"> · </span>${nb(it.date)}<span aria-hidden="true"> · </span>${readMin(it)} min read</p>
              </div>
              ${cover ? `<figure class="wl-blog-fig">${imgL(cover, `${brand} ${pname('serum')} on a stone vanity with a linen towel and centella leaves`)}<figcaption lang="en">Cover made with AI Image Studio</figcaption></figure>` : ''}
            </header>
            <div class="wl-blog-body">${body}</div>
            <aside class="wl-blog-shop" lang="en" aria-label="The routine in this post">
              <h5>Shop the routine in this post</h5>
              <div class="wl-blog-row">${BLOG.shop.map(s => blogProduct(s, 'wl-blog-prod')).join('')}</div>
            </aside>
          </article>
        </div>
      </div>
      ${it.sourcesNote ? `<p class="wl-art-src"><b>Sources.</b> ${it.sourcesNote}</p>` : ''}
      ${stamp(e.tool, it.date)}
    </div>${ASK_DLG}`;
  };

  const html = e => {
    if (e.mode === 'media') {
      const stage = e.mp4
        ? `<video class="wl-v" muted loop playsinline preload="auto"${e.im && e.im.l ? ` poster="${e.im.l.jpg}"` : ''} aria-label="Video: ${e.alt}"><source src="${e.mp4}" type="video/mp4"></video><button class="wl-vplay" type="button" aria-label="Play video">${PLAY}</button>`
        : imgL(e.im, e.alt);
      const from = e.from ? `<figure class="wl-from"><span class="wl-from-ph">${imgS(e.from, 'The still image this film was made from')}</span><figcaption>Made from this still</figcaption></figure>` : '';
      return `<div class="wl-stage${e.mp4 ? ' is-vid' : ''}">${stage}</div><div class="wl-vcap">${from}<div class="wl-vcap-tx"><p class="wl-alt">${e.alt}</p>${stamp(e.tool, e.date)}</div></div>`;
    }
    if (e.mode === 'pdp') {
      const sel = Math.max(0, e.pages.findIndex(x => x.marketKey === pdpLang));
      return `<div class="wl-langs" role="group" aria-label="Market and language">${e.pages.map((pg, i) => `<button type="button" data-pg="${i}" aria-pressed="${i === sel}"><b>${shortLang(pg.langName)}</b><span>${pg.market}</span></button>`).join('')}</div>
        <div class="wl-sheet" aria-live="polite">${pdpSheet(e, e.pages[sel])}</div>${ASK_DLG}`;
    }
    if (e.mode === 'art') return blogPost(e);
    return '';
  };

  const drawV = () => {
    const e = V.list[V.pos], n = V.list.length;
    ['media', 'pdp', 'art'].forEach(m => dlg.classList.toggle('wl-dlg--' + m, e.mode === m));
    let k, t;
    if (e.mode === 'pdp') { k = `${e.tool} · Product page`; t = `${brand} ${pname(e.key)}`; }
    else if (e.mode === 'art') { k = `${e.tool} · Article`; t = e.it.title; }
    else { k = e.kicker; t = e.title; }
    $('#wl-dlg-k').innerHTML = k; $('#wl-dlg-t').innerHTML = t;
    $('#wl-dlg-n').textContent = n > 1 ? `${V.pos + 1} / ${n}` : '';
    navEl.hidden = n < 2;
    const what = e.mode === 'pdp' ? 'product' : e.mode === 'art' ? 'article' : '';
    const lbl = (b, d, j) => {
      const x = V.list[(V.pos + j + n) % n];
      $('span', b).innerHTML = what ? `${d}<span class="w"> ${what}</span>` : d;
      b.setAttribute('aria-label', e.mode === 'pdp' ? `${d} product: ${pname(x.key)}` : `${d}${what ? ' ' + what : ''}`);
    };
    if (n > 1) { lbl(prevB, 'Previous', -1); lbl(nextB, 'Next', 1); }
    body.innerHTML = html(e);
    body.scrollTop = 0;
    const v = $('video', body);
    if (v) {
      const b = $('.wl-vplay', body);
      const sync = () => { b.innerHTML = v.paused ? PLAY : PAUSE; b.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video'); };
      v.addEventListener('play', sync); v.addEventListener('pause', sync);
      if (!vPaused && dlg.open) { const p = v.play(); if (p) p.catch(() => {}); }
    }
    /* warm the next and previous large pictures */
    if (e.mode === 'media') [1, -1].forEach(j => { const x = V.list[(V.pos + j + n) % n]; if (x && x.im && !x.mp4) { const i = new Image(); i.src = x.im.l.jpg; } });
  };
  const step = j => { if (!V || V.list.length < 2) return; V.pos = (V.pos + j + V.list.length) % V.list.length; drawV(); };

  const openFrom = o => {
    const p = o.closest('.wl-panel'), t = T[p.id.slice(5)];
    const { list, pos } = entriesFor(t, p, o);
    if (!list.length || pos < 0) return;
    V = { list, pos }; opener = o;
    if (dlg.open) { drawV(); return; }
    const sbw = innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = 'hidden';
    if (sbw > 0) document.body.style.paddingRight = sbw + 'px';
    pauseWall();
    dlg.showModal();
    drawV();
    $('#wl-x').focus();
    if (RM) dlg.classList.add('on'); else requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('on')));
  };
  const close = () => {
    if (!dlg.open) return;
    dlg.classList.remove('on');
    const v = $('video', body); if (v) v.pause();
    if (RM) dlg.close(); else setTimeout(() => { if (dlg.open) dlg.close(); }, 220);
  };
  dlg.addEventListener('close', () => {
    dlg.classList.remove('on');
    /* the wall picks up again: re-observing reports each film's current visibility */
    if (ioPlay) $$('.wl-wall .wl-tv').forEach(v => { ioPlay.unobserve(v); ioPlay.observe(v); });
    document.documentElement.style.overflow = ''; document.body.style.paddingRight = '';
    const v = $('video', body); if (v) { v.pause(); v.removeAttribute('src'); $$('source', v).forEach(s => s.remove()); v.load(); }
    body.innerHTML = '';
    if (toContact) {
      toContact = false;
      history.replaceState(null, '', '#contact');
      const c = $('#contact'); if (c) c.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
      const h = $('#ct-t'); if (h) h.focus({ preventScroll: true });
      return;
    }
    if (opener && opener.isConnected) opener.focus();
  });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  $('#wl-x').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  prevB.addEventListener('click', () => step(-1));
  nextB.addEventListener('click', () => step(1));
  body.addEventListener('click', e => {
    if (e.target.closest('[data-ask]')) { e.preventDefault(); toContact = true; close(); return; }
    const lb = e.target.closest('.wl-langs button');
    if (lb) {
      const ent = V.list[V.pos], pg = ent.pages[+lb.dataset.pg];
      pdpLang = pg.marketKey;
      $$('.wl-langs button', body).forEach(x => x.setAttribute('aria-pressed', x === lb));
      $('.wl-sheet', body).innerHTML = pdpSheet(ent, pg);
      return;
    }
    if (e.target.closest('.wl-vplay')) {
      const v = $('video', body);
      if (v.paused) { vPaused = false; const p = v.play(); if (p) p.catch(() => {}); } else { vPaused = true; v.pause(); }
    }
  });
  dlg.addEventListener('keydown', e => {
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && V && V.list.length > 1 && !e.altKey && !e.metaKey && !e.ctrlKey) {
      e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); return;
    }
    if (e.key !== 'Tab') return;
    const f = $$('button, [href], [tabindex]', dlg).filter(x => x.tabIndex >= 0 && !x.closest('[hidden]') && x.getClientRects().length);
    if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  /* swipe left or right on a picture or film to step */
  let sx = null, sy = 0;
  body.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && dlg.classList.contains('wl-dlg--media')) { sx = e.clientX; sy = e.clientY; } });
  body.addEventListener('pointerup', e => {
    if (sx == null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  });
  body.addEventListener('pointercancel', () => { sx = null; });
})();
