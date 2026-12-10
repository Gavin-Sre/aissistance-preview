/* Showcase B · "The system": a map of the platform in four groups.
   Centre: Know your brand (Brand Book on top, Brand Voice below, one core).
   Orbit: Make the content (upper arc) and Get found by AI (lower arc).
   Top: Ask for it (the agent's request, which drives it all). Outer ring: our team. Corners: where the work goes.
   One block, no globals except window.SC_B (a small handle for the page and for testing).
   Geometry lives in SVG units: the map's viewBox is -500..500 on both axes, centred on the core.
   k = SVG units per CSS pixel, so anything that must keep a pixel size is multiplied by k. */
{
  (function () {
    'use strict';

    var root = document.getElementById('the-system');
    if (!root || root.dataset.sbReady) return;
    root.dataset.sbReady = '1';
    root.classList.add('sb-js');

    var NS = 'http://www.w3.org/2000/svg';
    var q = function (s, el) { return (el || root).querySelector(s); };
    var qa = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
    var rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
    var reduced = rmq.matches;

    /* ---------- The model ---------- */
    var GORDER = ['brand', 'make', 'found', 'ask'];
    var GROUPS = { brand: ['book', 'voice'], make: ['pdp', 'image', 'mini', 'video'], found: ['rank', 'engine'], ask: ['agent'] };
    var ORDER = ['book', 'voice', 'pdp', 'image', 'mini', 'video', 'rank', 'engine', 'agent'];
    var GROUP_OF = {};
    GORDER.forEach(function (g) { GROUPS[g].forEach(function (id) { GROUP_OF[id] = g; }); });
    var TOOLS = ['pdp', 'image', 'mini', 'video', 'rank', 'engine'];      // the orbit, and the order the agent runs them
    var ANG = { video: 180, image: -120, pdp: -60, mini: 0, engine: 50, rank: 130 };   // place on the orbit, degrees
    var ROUTES = { pdp: ['market', 'site'], image: ['social', 'market', 'site'], mini: ['market', 'site'], video: ['social', 'market'], rank: ['ai'], engine: ['site', 'ai'] };
    var INWARD = { rank: true };                                          // Rank Monitor reads from the AI assistants
    var AVOID = { make: 90, found: -90 };                                 // make routes keep to the upper half, found routes to the lower
    var DESTS = ['social', 'market', 'ai', 'site'];
    var LANE_ORDER = ['market', 'site', 'social', 'ai'];                  // each destination has its own channel
    var G = { core: 64, bezel: 78, arc: 386, text: 406 };
    var ARC = { make: [165, 375], found: [36, 144] };                     // the two engraved arcs of the orbit

    var rad = function (d) { return d * Math.PI / 180; };
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var polar = function (r, a) { return [r * Math.cos(a), r * Math.sin(a)]; };
    var wrapPi = function (d) { while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return d; };
    var f1 = function (v) { return v.toFixed(1); };
    var el = function (tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var a in attrs) n.setAttribute(a, attrs[a]);
      if (parent) parent.appendChild(n);
      return n;
    };
    var arcD = function (r, a0, a1, sweep) {
      var p0 = polar(r, rad(a0)), p1 = polar(r, rad(a1));
      var large = Math.abs(a1 - a0) > 180 ? 1 : 0;
      return 'M' + f1(p0[0]) + ' ' + f1(p0[1]) + 'A' + r + ' ' + r + ' 0 ' + large + ' ' + sweep + ' ' + f1(p1[0]) + ' ' + f1(p1[1]);
    };
    var toD = function (pts) {
      var s = 'M' + f1(pts[0][0]) + ' ' + f1(pts[0][1]);
      for (var i = 1; i < pts.length; i++) s += 'L' + f1(pts[i][0]) + ' ' + f1(pts[i][1]);
      return s;
    };
    var chaikin = function (pts, it) {
      for (var n = 0; n < it; n++) {
        var out = [pts[0]];
        for (var i = 0; i < pts.length - 1; i++) {
          var a = pts[i], b = pts[i + 1];
          out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]);
        }
        out.push(pts[pts.length - 1]);
        pts = out;
      }
      return pts;
    };
    /* A thread in the astrolabe's language: radial, then along a channel, then radial again.
       avoid: an angle (degrees) the thread must not sweep across, so each group keeps to its half. */
    var lanePath = function (r0, a0, lane, a1, r1, avoid) {
      var da = wrapPi(a1 - a0);
      if (avoid !== undefined) {
        var t = wrapPi(rad(avoid) - a0);
        if ((da > 0 && t > 0 && t < da) || (da < 0 && t < 0 && t > da)) da += da > 0 ? -2 * Math.PI : 2 * Math.PI;
      }
      var pts = [polar(r0, a0)];
      var steps = Math.max(1, Math.ceil(Math.abs(da) / rad(6)));
      for (var i = 0; i <= steps; i++) pts.push(polar(lane, a0 + da * i / steps));
      pts.push(polar(r1, a1));
      return chaikin(pts, 3);
    };

    /* ---------- Elements ---------- */
    var map = q('[data-sb-map]');
    var svg = q('.sb-svg', map);
    var spokesG = q('[data-sb-spokes]');
    var routesG = q('[data-sb-routes]');
    var gatesG = q('[data-sb-gates]');
    var toolbar = q('[data-sb-toolbar]');
    var tabsBar = q('[data-sb-tabs]');
    var panel = q('[data-sb-panel]');
    var typedEl = q('[data-sb-typed]');
    var untypedEl = q('[data-sb-untyped]');
    var REQUEST = untypedEl ? untypedEl.textContent : '';
    var askG = q('[data-sb-ask]');
    var askPaths = qa('path', askG);

    var mapBtn = {}, label = {}, dot = {}, entry = {}, grpEl = {}, tab = {}, dest = {}, garc = {}, chips = [];
    qa('[data-sb-id]', toolbar).forEach(function (b) { mapBtn[b.dataset.sbId] = b; });
    ORDER.forEach(function (id) { var b = mapBtn[id]; if (b) label[id] = q('.sb-node-label', b); });
    TOOLS.forEach(function (p) { dot[p] = q('.sb-dot', mapBtn[p]); });
    qa('[data-sb-entry]').forEach(function (a) { entry[a.dataset.sbEntry] = a; });
    qa('[data-sb-grp]').forEach(function (g) { grpEl[g.dataset.sbGrp] = g; });
    qa('[data-sb-group]', tabsBar).forEach(function (b) { tab[b.dataset.sbGroup] = b; });
    qa('[data-sb-dest]').forEach(function (d) { dest[d.dataset.sbDest] = d; });
    qa('[data-sb-garc]').forEach(function (p) { garc[p.dataset.sbGarc] = p; });
    qa('.sb-pc').forEach(function (b) { chips.push(b); });
    var prompt = q('.sb-prompt', mapBtn.agent);

    /* ---------- Static drawing: the plate and the team ring ---------- */
    (function drawPlate() {
      var minor = '', major = '';
      for (var d = 0; d < 360; d += 10) {
        var a = rad(d);
        if (d % 30 === 0) { major += 'M' + polar(364, a).map(f1).join(' ') + 'L' + polar(382, a).map(f1).join(' '); continue; }
        minor += 'M' + polar(372, a).map(f1).join(' ') + 'L' + polar(378, a).map(f1).join(' ');
      }
      q('[data-sb-ticks]').setAttribute('d', minor);
      q('[data-sb-ticks-major]').setAttribute('d', major);

      /* Team ring: three arcs with gaps at the top (the agent's way in) and at 30° / 150° */
      var arcs = [[-81, 21], [39, 141], [159, 261]];
      var arcEls = qa('[data-sb-arc]');
      var serifs = '';
      arcs.forEach(function (ar, i) {
        var dd = arcD(G.arc, ar[0], ar[1], 1);
        arcEls[i].setAttribute('d', dd);
        arcEls[i + 3].setAttribute('d', dd);
        [ar[0], ar[1]].forEach(function (ang) {
          var aa = rad(ang);
          serifs += 'M' + polar(G.arc - 7, aa).map(f1).join(' ') + 'L' + polar(G.arc + 7, aa).map(f1).join(' ');
        });
      });
      q('[data-sb-serifs]').setAttribute('d', serifs);
      q('#sb-tp-a').setAttribute('d', arcD(G.text, -70, 30, 1));
      q('#sb-tp-b').setAttribute('d', arcD(G.text, 140, 40, 0));       // drawn backwards so it reads upright
      q('#sb-tp-c').setAttribute('d', arcD(G.text, 150, 250, 1));
    })();

    /* Spokes: from the brand core to each tool */
    var spoke = {};
    TOOLS.forEach(function (p) {
      var g = el('g', { 'class': 'sb-spoke-g', 'data-p': p }, spokesG);
      spoke[p] = { g: g, base: el('path', { 'class': 'sb-spoke' }, g), lit: el('path', { 'class': 'sb-spoke-lit', pathLength: 1 }, g) };
    });

    /* Routes: one per tool and destination */
    var routes = [];
    TOOLS.forEach(function (p) {
      ROUTES[p].forEach(function (d, i) {
        var g = el('g', { 'class': 'sb-route' + (INWARD[p] ? ' sb-inward' : ''), 'data-p': p, 'data-d': d }, routesG);
        routes.push({
          p: p, d: d, i: i, g: g,
          paths: [el('path', { 'class': 'sb-route-base' }, g), el('path', { 'class': 'sb-route-glow' }, g),
                  el('path', { 'class': 'sb-route-lit', pathLength: 1 }, g), el('path', { 'class': 'sb-route-glint', pathLength: 1 }, g)]
        });
      });
    });

    /* Gates: where the work leaves through the team ring, checked by a person */
    var gate = {};
    DESTS.forEach(function (d) {
      var g = el('g', { 'class': 'sb-gate-g', 'data-d': d }, gatesG);
      el('circle', { 'class': 'sb-gate-glow', r: 13 }, g);
      el('path', { 'class': 'sb-gate', d: 'M0 -5.5L5.5 0 0 5.5-5.5 0Z' }, g);
      el('path', { 'class': 'sb-gate-tick', d: 'M-4.5 0l3 3 6-6.5', pathLength: 1 }, g);
      gate[d] = g;
    });

    /* ---------- State ---------- */
    var size = 0, k = 1, half = 0, compact = false, nodePx = 44, nodeRu = 30, orbit = 228;
    var anchors = {}, labelSize = {};
    var sel = null, gid = null;
    var introduced = false;
    var agentT = 0, agentStep = -1, agentDone = true;
    var inView = false, docVisible = !document.hidden;
    var raf = 0, last = 0;

    /* ---------- Measuring and layout (everything is static between measures) ---------- */
    var measure = function () {
      var w = map.clientWidth;
      if (!w) { size = 0; return false; }
      size = w; half = w / 2; k = 1000 / w;
      svg.style.setProperty('--sb-k', k.toFixed(4));
      compact = w < 540;
      map.classList.toggle('sb-compact', compact);
      root.classList.toggle('sb-compact-map', compact);
      orbit = compact ? 238 : 228;

      nodePx = dot.pdp.offsetWidth || 44;
      nodeRu = nodePx / 2 * k;
      ORDER.forEach(function (id) {
        var l = label[id];
        if (l) labelSize[id] = { w: l.offsetWidth, h: l.offsetHeight };
      });

      /* Destination anchors: the centre of each corner mark */
      var mr = map.getBoundingClientRect();
      DESTS.forEach(function (d) {
        var r = q('.sb-dmark', dest[d]).getBoundingClientRect();
        var x = (r.left + r.width / 2 - mr.left - half) * k, y = (r.top + r.height / 2 - mr.top - half) * k;
        anchors[d] = { x: x, y: y, r: Math.hypot(x, y), a: Math.atan2(y, x), mr: r.width / 2 * k };
        gate[d].setAttribute('transform', 'translate(' + polar(G.arc, anchors[d].a).map(f1).join(' ') + ') scale(' + k.toFixed(3) + ')');
        var o = polar(19, anchors[d].a);   /* the check mark sits just outside the ring, upright */
        gate[d].lastChild.setAttribute('transform', 'translate(' + f1(o[0]) + ' ' + f1(o[1]) + ')');
      });

      /* The core's two halves: Brand Book above the line, Brand Voice below, each with its name pill */
      var bz = G.bezel / k;
      ['book', 'voice'].forEach(function (id) {
        var b = mapBtn[id], L = labelSize[id];
        b.style.setProperty('--sb-bz', bz.toFixed(2) + 'px');
        b.style.transform = 'translate3d(' + half + 'px,' + half + 'px,0)';
        var ly = id === 'book' ? -bz - 5 - L.h : bz + 5;
        label[id].style.transform = 'translate3d(' + (-L.w / 2).toFixed(2) + 'px,' + ly.toFixed(2) + 'px,0)';
      });

      /* Agent prompt: on the ring's top gap, or above the map when small. Its thread drops to the brand. */
      var qw = prompt.offsetWidth, qh = prompt.offsetHeight;
      var qy = compact ? -qh - 12 : half - G.arc / k - qh / 2;
      mapBtn.agent.style.transform = 'translate3d(' + (half - qw / 2).toFixed(2) + 'px,' + qy.toFixed(2) + 'px,0)';
      var askD = 'M0 ' + f1((qy + qh - half) * k + 2 * k) + 'V' + f1(-G.bezel - 4 * k);
      askPaths.forEach(function (p) { p.setAttribute('d', askD); });

      /* Tools on the orbit; labels below a node, above it in the upper half */
      var pos = {};
      TOOLS.forEach(function (p) {
        var a = rad(ANG[p]), c = Math.cos(a), s = Math.sin(a);
        pos[p] = a;
        mapBtn[p].style.transform = 'translate3d(' + (half + orbit * c / k).toFixed(2) + 'px,' + (half + orbit * s / k).toFixed(2) + 'px,0)';
        var L = labelSize[p] || { w: 60, h: 20 }, r = nodePx / 2 - 5;   /* the name pill overlaps the ring a little: one control */
        var ly = s < -.3 ? -r - L.h : r;
        label[p].style.transform = 'translate3d(' + (-L.w / 2).toFixed(2) + 'px,' + ly.toFixed(2) + 'px,0)';
      });

      /* Spokes: core bezel to node edge */
      TOOLS.forEach(function (p) {
        var a = pos[p], d = 'M' + polar(G.bezel + 6 * k, a).map(f1).join(' ') + 'L' + polar(orbit - nodeRu - 6 * k, a).map(f1).join(' ');
        spoke[p].base.setAttribute('d', d); spoke[p].lit.setAttribute('d', d);
      });

      /* Routes: node edge, out to the channels, round to the destination */
      var r0 = orbit + nodeRu + 5 * k;
      var base = Math.max(306, r0 + 8), step = Math.min(16, (364 - base) / 3);
      var lane = {};
      LANE_ORDER.forEach(function (d, i) { lane[d] = base + i * step; });
      routes.forEach(function (R) {
        var A = anchors[R.d];
        var pts = lanePath(r0, pos[R.p], lane[R.d], A.a, A.r - A.mr - 7 * k, AVOID[GROUP_OF[R.p]]);
        var d = toD(pts);
        R.paths.forEach(function (p) { p.setAttribute('d', d); });
      });

      /* The orbit's two engraved arcs */
      garc.make.setAttribute('d', arcD(orbit, ARC.make[0], ARC.make[1], 1));
      garc.found.setAttribute('d', arcD(orbit, ARC.found[0], ARC.found[1], 1));
      return true;
    };

    /* ---------- Selection ---------- */
    var setPressed = function (els, on) {
      els.forEach(function (b) { b.setAttribute('aria-pressed', on(b) ? 'true' : 'false'); });
    };
    var setRoving = function (els, active) {
      els.forEach(function (b) { b.tabIndex = b === active ? 0 : -1; });
    };
    var lightTool = function (p, on, delay) {
      spoke[p].g.style.setProperty('--sb-rd', (delay || 0).toFixed(2) + 's');
      spoke[p].g.classList.toggle('is-on', on);
      routes.forEach(function (R) {
        if (R.p !== p) return;
        R.g.style.setProperty('--sb-rd', ((delay || 0) + .35 + R.i * .16).toFixed(2) + 's');
        R.g.classList.toggle('is-on', on);
      });
    };
    var syncDests = function () {
      var lit = {};
      routes.forEach(function (R) { if (R.g.classList.contains('is-on')) lit[R.d] = true; });
      var focused = gid === 'make' || gid === 'found';
      DESTS.forEach(function (d) {
        dest[d].classList.toggle('is-on', !!lit[d]);
        dest[d].classList.toggle('is-dim', focused && !lit[d]);
        gate[d].classList.toggle('is-on', !!lit[d]);
      });
    };

    var select = function (id, opts) {
      opts = opts || {};
      if (ORDER.indexOf(id) < 0) return;
      if (id === sel && !opts.force) return;
      sel = id; gid = GROUP_OF[id];
      root.dataset.sbSel = id;
      root.dataset.sbGroup = gid;
      var live = introduced || reduced;

      /* Controls */
      setPressed(GORDER.map(function (g) { return tab[g]; }), function (b) { return b.dataset.sbGroup === gid; });
      setRoving(GORDER.map(function (g) { return tab[g]; }), tab[gid]);
      var mapEls = ORDER.map(function (i) { return mapBtn[i]; });
      setPressed(mapEls, function (b) { return b.dataset.sbId === id; });
      setRoving(mapEls, mapBtn[id]);
      setPressed(chips, function (b) { return b.dataset.sbId === id; });
      GORDER.forEach(function (g) {
        var gc = qa('.sb-pc', grpEl[g]);
        setRoving(gc, gc.filter(function (b) { return b.dataset.sbId === id; })[0] || gc[0]);
        grpEl[g].classList.toggle('is-active', g === gid);
      });
      /* Narrow phones: the tab row scrolls, so bring the chosen tab into view (sideways only) */
      var tb = tab[gid], row = tb.parentNode;
      if (row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, tb.offsetLeft - (row.clientWidth - tb.offsetWidth) / 2);
      ORDER.forEach(function (key) { entry[key].classList.toggle('is-active', key === id); });

      /* The map */
      ORDER.forEach(function (key) {
        var b = mapBtn[key], g = GROUP_OF[key];
        b.classList.toggle('is-on', key === id);
        b.classList.toggle('is-grp', g === gid);
        b.classList.toggle('is-dim', g !== gid && (gid === 'make' || gid === 'found') && key !== 'agent');
        b.classList.remove('is-lit');
      });
      root.classList.remove('sb-core-lit');
      askG.classList.remove('is-on');
      GORDER.forEach(function (g) { if (garc[g]) garc[g].classList.toggle('is-on', g === gid); });
      routes.forEach(function (R) {
        R.g.classList.remove('is-on');
        R.g.classList.toggle('is-grp', GROUP_OF[R.p] === gid);
      });
      TOOLS.forEach(function (p) { spoke[p].g.classList.remove('is-on'); });
      void svg.getBoundingClientRect();   /* commit the "off" state so a repeat draws on again */

      if (live) {
        if (gid === 'brand') TOOLS.forEach(function (p, i) { spoke[p].g.style.setProperty('--sb-rd', (.1 + i * .12).toFixed(2) + 's'); spoke[p].g.classList.add('is-on'); });
        else if (gid !== 'ask') lightTool(id, true, 0);
      }

      /* The agent: a short, finite run */
      agentT = 0; agentStep = -1; agentDone = gid !== 'ask';
      if (gid === 'ask') {
        if (live) runAgent(reduced ? 99 : 0);
        else { typedEl.textContent = ''; untypedEl.textContent = REQUEST; }
      } else if (typedEl) { typedEl.textContent = ''; untypedEl.textContent = REQUEST; }
      syncDests();

      if (opts.user) { panel.setAttribute('aria-live', 'polite'); root.classList.add('sb-touched'); }
      kick();
    };

    /* Agent timeline, in seconds: type the request, drop it to the brand, then run each tool in turn */
    var T_TYPE = .3, CPS = .026;
    var T_DROP = T_TYPE + REQUEST.length * CPS + .25;
    var T_CORE = T_DROP + .8;
    var T_TOOL = function (i) { return T_CORE + .25 + i * .62; };
    var runAgent = function (t) {
      agentT = t;
      var n = REQUEST.length;
      var chars = clamp(Math.floor((t - T_TYPE) / CPS), 0, n);
      if (typedEl.textContent.length !== chars) {
        typedEl.textContent = REQUEST.slice(0, chars);
        untypedEl.textContent = REQUEST.slice(chars);
      }
      if (t >= T_DROP) askG.classList.add('is-on');
      if (t >= T_CORE) root.classList.add('sb-core-lit');
      var step = -1;
      TOOLS.forEach(function (p, i) { if (t >= T_TOOL(i)) step = i; });
      if (step !== agentStep) {
        for (var i = agentStep + 1; i <= step; i++) {
          mapBtn[TOOLS[i]].classList.add('is-lit');
          lightTool(TOOLS[i], true, 0);
        }
        agentStep = step;
        syncDests();
      }
      if (step >= TOOLS.length - 1 && chars >= n) agentDone = true;
    };

    /* ---------- Frame loop: only for the agent's run, only while on screen ---------- */
    var isActive = function () { return inView && docVisible && !root.hidden && size > 0; };
    var loop = function (now) {
      if (!isActive() || agentDone) { raf = 0; last = 0; return; }
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0;
      last = now;
      runAgent(agentT + dt);
      raf = requestAnimationFrame(loop);
    };
    var kick = function () {
      if (!raf && !agentDone && !reduced && introduced && isActive()) { last = 0; raf = requestAnimationFrame(loop); }
    };
    var updateRun = function () {
      var on = isActive();
      root.classList.toggle('sb-paused', !on);
      /* The first draw-on waits until the section is on screen */
      if (on && mapSeen && !introduced) { introduced = true; select(sel, { force: true }); }
      kick();
    };

    /* ---------- Input ---------- */
    var onClick = function (e) {
      var b = e.target.closest('[data-sb-id]');
      if (!b) return;
      var id = b.dataset.sbId;
      select(id, { user: true, force: id === 'agent' && id === sel });   /* tapping the agent again runs it again */
    };
    var moveIn = function (list, cur, key) {
      var i = list.indexOf(cur), n = list.length;
      switch (key) {
        case 'ArrowRight': case 'ArrowDown': return list[(i + 1) % n];
        case 'ArrowLeft': case 'ArrowUp': return list[(i + n - 1) % n];
        case 'Home': return list[0];
        case 'End': return list[n - 1];
      }
      return null;
    };
    toolbar.addEventListener('click', onClick);
    toolbar.addEventListener('keydown', function (e) {
      var b = e.target.closest('[data-sb-id]');
      if (!b) return;
      var next = moveIn(ORDER, b.dataset.sbId, e.key);
      if (!next) return;
      e.preventDefault();
      select(next, { user: true });
      mapBtn[next].focus({ preventScroll: true });
    });
    qa('.sb-pcs').forEach(function (bar) {
      bar.addEventListener('click', onClick);
      bar.addEventListener('keydown', function (e) {
        var b = e.target.closest('[data-sb-id]');
        if (!b) return;
        var ids = qa('.sb-pc', bar).map(function (c) { return c.dataset.sbId; });
        var next = moveIn(ids, b.dataset.sbId, e.key);
        if (!next) return;
        e.preventDefault();
        select(next, { user: true });
        q('[data-sb-id="' + next + '"]', bar).focus();
      });
    });
    var pickGroup = function (g, opts) { if (GROUPS[g]) select(GROUPS[g][0], opts); };
    tabsBar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sb-group]');
      if (!b) return;
      var g = b.dataset.sbGroup;
      if (g === gid) { if (g === 'ask') select('agent', { user: true, force: true }); return; }
      pickGroup(g, { user: true });
    });
    tabsBar.addEventListener('keydown', function (e) {
      var b = e.target.closest('[data-sb-group]');
      if (!b) return;
      var next = moveIn(GORDER, b.dataset.sbGroup, e.key);
      if (!next) return;
      e.preventDefault();
      pickGroup(next, { user: true });
      tab[next].focus();
    });

    /* ---------- Visibility, size, motion preference ---------- */
    /* The section being on screen runs (and pauses) the motion; the map coming into view starts the first draw-on */
    var mapSeen = false;
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (en.target === root) inView = en.isIntersecting;
        else if (en.isIntersecting && en.intersectionRatio >= .3) mapSeen = true;
      });
      updateRun();
    }, { threshold: [0, .3, .6] });
    io.observe(root);
    io.observe(map);

    document.addEventListener('visibilitychange', function () { docVisible = !document.hidden; updateRun(); });

    var roPending = 0;
    var ro = new ResizeObserver(function () {
      if (roPending) return;
      roPending = requestAnimationFrame(function () { roPending = 0; measure(); });
    });
    ro.observe(map);

    root.addEventListener('sc:show', function () {
      measure();
      updateRun();
    });

    var onMotion = function () {
      reduced = rmq.matches;
      root.classList.toggle('sb-still', reduced);
      select(sel, { force: true });
    };
    if (rmq.addEventListener) rmq.addEventListener('change', onMotion); else if (rmq.addListener) rmq.addListener(onMotion);

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); });

    /* ---------- Start: Know your brand, Brand Book ---------- */
    root.classList.toggle('sb-still', reduced);
    measure();
    select('book', { force: true });

    window.SC_B = {
      select: function (id) { select(id, { user: true, force: id === 'agent' }); },
      group: function (g) { pickGroup(g, { user: true, force: g === 'ask' }); },
      measure: function () { measure(); }
    };
  })();
}
