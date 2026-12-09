/* Showcase B · "The system": the astrolabe map.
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
    var ORDER = ['brand', 'pdp', 'image', 'video', 'rank', 'agent', 'team'];
    var PRODUCTS = ['pdp', 'image', 'video', 'rank'];
    var BASE = { pdp: 0, image: 90, video: 180, rank: 270 };          // place on the rete, degrees
    var ROUTES = { pdp: ['market', 'site'], image: ['market', 'site', 'social'], video: ['social', 'market'], rank: ['ai'] };
    var INWARD = { rank: true };                                      // Rank Monitor reads from AI assistants
    var DESTS = ['social', 'market', 'ai', 'site'];
    var LANE = { market: 306, site: 322, social: 338, ai: 354 };      // each destination has its own channel
    var G = { coreEdge: 70, orbit: 212, tickIn: 366, tickOut: 378, arc: 386, text: 406, agentLane: 284 };
    var FOCAL = -45;                                                  // the chosen product turns to the upper right
    var DUR = { brand: 5.5, pdp: 6, image: 6, video: 6, rank: 6, agent: 9, team: 6 };
    var ROT_MS = 1750;
    var SPEED = 210;                                                  // particle speed, units per second
    var AGENT_LIT = [2.7, 3.55, 4.4, 5.25];                           // when each node lights during the agent run

    var rad = function (d) { return d * Math.PI / 180; };
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var polar = function (r, a) { return [r * Math.cos(a), r * Math.sin(a)]; };
    var wrapPi = function (d) { while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return d; };
    var wrap180 = function (d) { while (d > 180) d -= 360; while (d <= -180) d += 360; return d; };
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var el = function (tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var a in attrs) n.setAttribute(a, attrs[a]);
      if (parent) parent.appendChild(n);
      return n;
    };
    var arcD = function (r, a0, a1, sweep) {
      var p0 = polar(r, rad(a0)), p1 = polar(r, rad(a1));
      var large = Math.abs(a1 - a0) > 180 ? 1 : 0;
      return 'M' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + 'A' + r + ' ' + r + ' 0 ' + large + ' ' + sweep + ' ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2);
    };
    var toD = function (pts) {
      var s = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (var i = 1; i < pts.length; i++) s += 'L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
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
    /* A thread in the astrolabe's language: radial, then along a channel, then radial again. */
    var lanePath = function (r0, a0, lane, a1, r1) {
      var pts = [polar(r0, a0)];
      var da = wrapPi(a1 - a0);
      var steps = Math.max(1, Math.ceil(Math.abs(da) / rad(6)));
      for (var i = 0; i <= steps; i++) pts.push(polar(lane, a0 + da * i / steps));
      pts.push(polar(r1, a1));
      return chaikin(pts, 3);
    };
    var cumLen = function (pts) {
      var c = [0];
      for (var i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return c;
    };
    var sampleAt = function (s, d) {
      var c = s.cum, lo = 0, hi = c.length - 1;
      if (d <= 0) return s.pts[0];
      if (d >= c[hi]) return s.pts[hi];
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (c[m] < d) lo = m; else hi = m; }
      var t = (d - c[lo]) / ((c[hi] - c[lo]) || 1), a = s.pts[lo], b = s.pts[hi];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    };

    /* ---------- Elements ---------- */
    var map = q('[data-sb-map]');
    var svg = q('.sb-svg', map);
    var rete = q('[data-sb-rete]');
    var spokesG = q('[data-sb-spokes]');
    var routesG = q('[data-sb-routes]');
    var agentG = q('[data-sb-agent-threads]');
    var partG = q('[data-sb-particles]');
    var gatesG = q('[data-sb-gates]');
    var toolbar = q('[data-sb-toolbar]');
    var chipsBar = q('[data-sb-chips]');
    var panel = q('[data-sb-panel]');
    var tourBtn = q('[data-sb-tour]');
    var tourTxt = q('[data-sb-tour-t]');
    var progress = q('[data-sb-progress]');
    var typedEl = q('[data-sb-typed]');
    var untypedEl = q('[data-sb-untyped]');
    var REQUEST = untypedEl ? untypedEl.textContent : '';
    spokesG.classList.add('sb-spokes');

    var mapBtn = {}, chip = {}, entry = {}, dest = {}, label = {};
    qa('[data-sb-id]', toolbar).forEach(function (b) { mapBtn[b.dataset.sbId] = b; });
    qa('[data-sb-id]', chipsBar).forEach(function (b) { chip[b.dataset.sbId] = b; });
    qa('[data-sb-entry]').forEach(function (a) { entry[a.dataset.sbEntry] = a; });
    qa('[data-sb-dest]').forEach(function (d) { dest[d.dataset.sbDest] = d; });
    ORDER.forEach(function (id) { var b = mapBtn[id]; if (b) label[id] = q('.sb-node-label', b); });
    var dot = {};
    PRODUCTS.forEach(function (p) { dot[p] = q('.sb-dot', mapBtn[p]); });
    var pill = q('.sb-pill', mapBtn.team);
    var prompt = q('.sb-prompt', mapBtn.agent);

    /* ---------- Static drawing: the plate ---------- */
    (function drawPlate() {
      var minor = '', major = '';
      for (var d = 0; d < 360; d += 5) {
        var a = rad(d), r0, r1;
        if (d % 30 === 0) { r0 = 358; r1 = 384; major += 'M' + polar(r0, a).map(function (v) { return v.toFixed(1); }).join(' ') + 'L' + polar(r1, a).map(function (v) { return v.toFixed(1); }).join(' '); continue; }
        r0 = d % 15 === 0 ? 368 : 372; r1 = 378;
        minor += 'M' + polar(r0, a).map(function (v) { return v.toFixed(1); }).join(' ') + 'L' + polar(r1, a).map(function (v) { return v.toFixed(1); }).join(' ');
      }
      q('[data-sb-ticks]').setAttribute('d', minor);
      q('[data-sb-ticks-major]').setAttribute('d', major);

      var ot = '';
      for (var e = 0; e < 360; e += 10) {
        var b = rad(e), ri = e % 30 === 0 ? 203 : 207;
        ot += 'M' + polar(ri, b).map(function (v) { return v.toFixed(1); }).join(' ') + 'L' + polar(212, b).map(function (v) { return v.toFixed(1); }).join(' ');
      }
      q('[data-sb-orbit-ticks]').setAttribute('d', ot);

      /* Team ring: three arcs with gaps at the top (the agent's way in) and at 30° / 150° */
      var arcs = [[-81, 21], [39, 141], [159, 261]];
      var arcEls = qa('[data-sb-arc]');
      var serifs = '';
      arcs.forEach(function (ar, i) {
        var d = arcD(G.arc, ar[0], ar[1], 1);
        arcEls[i].setAttribute('d', d);
        arcEls[i + 3].setAttribute('d', d);
        [ar[0], ar[1]].forEach(function (ang) {
          var a = rad(ang);
          serifs += 'M' + polar(G.arc - 7, a).map(function (v) { return v.toFixed(1); }).join(' ') + 'L' + polar(G.arc + 7, a).map(function (v) { return v.toFixed(1); }).join(' ');
        });
      });
      q('[data-sb-serifs]').setAttribute('d', serifs);
      q('#sb-tp-a').setAttribute('d', arcD(G.text, -70, 30, 1));
      q('#sb-tp-b').setAttribute('d', arcD(G.text, 140, 40, 0));       // drawn backwards so it reads upright
      q('#sb-tp-c').setAttribute('d', arcD(G.text, 150, 250, 1));
      q('.sb-arc-sweep').setAttribute('transform', 'rotate(-90)');
    })();

    /* Spokes from the core to each node, inside the rete so they turn with it */
    var spoke = {};
    PRODUCTS.forEach(function (p, i) {
      var g = el('g', { 'class': 'sb-spoke-g', transform: 'rotate(' + BASE[p] + ')' }, spokesG);
      var glow = el('line', { 'class': 'sb-spoke-glow', y1: 0, y2: 0 }, g);
      var line = el('line', { 'class': 'sb-spoke', y1: 0, y2: 0 }, g);
      var glint = el('line', { 'class': 'sb-spoke-glint', y1: 0, y2: 0, pathLength: 100 }, g);
      glint.style.setProperty('--sb-gd', (i * 1.2) + 's');
      spoke[p] = { g: g, lines: [glow, line, glint] };
    });

    /* Routes: one per product and destination */
    var routes = [];
    PRODUCTS.forEach(function (p) {
      ROUTES[p].forEach(function (d, i) {
        var g = el('g', { 'class': 'sb-route', 'data-p': p, 'data-d': d }, routesG);
        routes.push({
          p: p, d: d, i: i, g: g,
          base: el('path', { 'class': 'sb-route-base' }, g),
          glow: el('path', { 'class': 'sb-route-glow' }, g),
          lit: el('path', { 'class': 'sb-route-lit', pathLength: 1 }, g),
          pts: null
        });
      });
    });

    /* Agent threads: from the prompt to every node */
    var agents = PRODUCTS.map(function (p) {
      var g = el('g', { 'class': 'sb-agent-thread', 'data-p': p }, agentG);
      return { p: p, g: g, base: el('path', { 'class': 'sb-agent-base' }, g), lit: el('path', { 'class': 'sb-agent-lit', pathLength: 1 }, g), pts: null };
    });

    /* Gates: where the work leaves through the team ring, checked by a person */
    var gate = {};
    DESTS.forEach(function (d) {
      var g = el('g', { 'class': 'sb-gate-g' }, gatesG);
      el('circle', { 'class': 'sb-gate-glow', r: 13 }, g);
      el('path', { 'class': 'sb-gate', d: 'M0 -5.5L5.5 0 0 5.5-5.5 0Z' }, g);
      el('path', { 'class': 'sb-gate-tick', d: 'M-4.5 0l3 3 6-6.5', pathLength: 1 }, g);
      gate[d] = g;
    });

    /* Particles of light (a fixed pool) */
    var pool = [];
    for (var pi = 0; pi < 44; pi++) {
      var pg = el('g', { 'class': 'sb-p', opacity: 0 }, partG);
      pool.push({ g: pg, glow: el('circle', { 'class': 'sb-p-glow', r: 8 }, pg), core: el('circle', { 'class': 'sb-p-core', r: 2.4 }, pg), on: false });
    }
    var marks = qa('.sb-mark');

    /* ---------- State ---------- */
    var size = 0, k = 1, half = 0, compact = false, nodePx = 44, nodeRu = 30;
    var anchors = {}, agentAnchor = { r: 520, a: rad(-90) }, labelSize = {};
    var theta = 45;                       // rete angle in degrees: PDP starts at the lower right
    var rot = null;                       // running rotation tween
    var sel = null;
    var geoDirty = true, streamsDirty = true, streams = [];
    var flow = 0;                          // particle fade-in after a selection settles
    var agentT = 0, agentLitCount = -1;
    var tour = { on: false, t: 0, userStopped: false, started: false };
    var inView = false, docVisible = !document.hidden;
    var raf = 0, last = 0, clock = 0;
    var nodePos = {};

    /* ---------- Measuring ---------- */
    var measure = function () {
      var w = map.clientWidth;
      if (!w) { size = 0; return false; }
      size = w; half = w / 2; k = 1000 / w;
      svg.style.setProperty('--sb-k', k.toFixed(4));
      compact = w < 540;
      map.classList.toggle('sb-compact', compact);
      root.classList.toggle('sb-compact-map', compact);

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
        gate[d].setAttribute('transform', 'translate(' + polar(G.arc, anchors[d].a).map(function (v) { return v.toFixed(1); }).join(' ') + ') scale(' + k.toFixed(3) + ')');
        /* the check mark sits just outside the ring, upright */
        var o = polar(19, anchors[d].a);
        gate[d].lastChild.setAttribute('transform', 'translate(' + o[0].toFixed(1) + ' ' + o[1].toFixed(1) + ')');
      });

      /* Core button and its label */
      var coreD = Math.max(44, 2 * 60 / k);
      mapBtn.brand.style.setProperty('--sb-core', coreD + 'px');
      mapBtn.brand.style.transform = 'translate3d(' + half + 'px,' + half + 'px,0)';
      var bl = labelSize.brand;
      label.brand.style.transform = 'translate3d(' + (-bl.w / 2) + 'px,' + (66 / k + 4) + 'px,0)';

      /* Team pill: bottom centre. Agent prompt: on the ring's top gap, or above the map when small. */
      var pw = pill.offsetWidth, ph = pill.offsetHeight;
      mapBtn.team.style.transform = 'translate3d(' + (half - pw / 2) + 'px,' + (compact ? size + 4 : size - ph - 2) + 'px,0)';
      var qw = prompt.offsetWidth, qh = prompt.offsetHeight;
      var qy = compact ? -qh - 8 : half - G.arc / k - qh / 2;
      mapBtn.agent.style.transform = 'translate3d(' + (half - qw / 2) + 'px,' + qy + 'px,0)';
      agentAnchor = { r: (half - (qy + qh)) * k + 4 * k, a: rad(-90) };

      /* Spoke lengths: from the core's edge to the node's edge */
      PRODUCTS.forEach(function (p) {
        spoke[p].lines.forEach(function (ln) {
          ln.setAttribute('x1', G.coreEdge);
          ln.setAttribute('x2', (G.orbit - nodeRu - 6 * k).toFixed(1));
        });
      });

      /* Brand marks keep a readable size on small maps */
      var ms = clamp(k * .62, 1, 1.5);
      marks.forEach(function (m, i) {
        var angs = [-160, -122, -90, -58, -20];
        var p = polar(106, rad(angs[i]));
        m.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') scale(' + ms.toFixed(2) + ')');
      });

      pool.forEach(function (P) { P.core.setAttribute('r', (2.1 * k).toFixed(2)); P.glow.setAttribute('r', (7 * k).toFixed(2)); });

      geoDirty = true; streamsDirty = true;
      return true;
    };

    /* ---------- Geometry that follows the rotation ---------- */
    var layout = function () {
      rete.setAttribute('transform', 'rotate(' + theta.toFixed(3) + ')');
      PRODUCTS.forEach(function (p) {
        var a = rad(BASE[p] + theta), c = Math.cos(a), s = Math.sin(a);
        nodePos[p] = { a: a, x: G.orbit * c, y: G.orbit * s };
        mapBtn[p].style.transform = 'translate3d(' + (half + G.orbit * c / k).toFixed(2) + 'px,' + (half + G.orbit * s / k).toFixed(2) + 'px,0)';
        /* Labels sit below a node, above it near the top, and slide round the side in between */
        var L = labelSize[p] || { w: 60, h: 20 }, r = nodePx / 2 + 6;
        var vy = clamp((s + .3) / .15, -1, 1);
        var vx = Math.sqrt(Math.max(0, 1 - vy * vy)) * (c >= 0 ? 1 : -1);
        var lx = vx * (r + L.w / 2) - L.w / 2, ly = vy * (r + L.h / 2) - L.h / 2;
        label[p].style.transform = 'translate3d(' + lx.toFixed(2) + 'px,' + ly.toFixed(2) + 'px,0)';
      });
      var r0 = G.orbit + nodeRu + 5 * k;
      routes.forEach(function (R) {
        var A = anchors[R.d];
        R.pts = lanePath(r0, nodePos[R.p].a, LANE[R.d], A.a, A.r - A.mr - 7 * k);
        var d = toD(R.pts);
        R.base.setAttribute('d', d); R.glow.setAttribute('d', d); R.lit.setAttribute('d', d);
      });
      agents.forEach(function (A) {
        A.pts = lanePath(agentAnchor.r, agentAnchor.a, G.agentLane, nodePos[A.p].a, r0);
        var d = toD(A.pts);
        A.base.setAttribute('d', d); A.lit.setAttribute('d', d);
      });
      streamsDirty = true;
    };

    /* ---------- Particles ---------- */
    var mkStream = function (pts, n, dir, mul, off) {
      var cum = cumLen(pts);
      return { pts: pts, cum: cum, len: cum[cum.length - 1] || 1, n: n, dir: dir, mul: mul || 1, off: off || 0 };
    };
    var spokePts = function (p) { var a = nodePos[p].a; return [polar(G.coreEdge, a), polar(G.orbit, a)]; };
    var buildStreams = function () {
      streams = [];
      if (reduced || !sel) return;
      var o = 0;
      if (BASE[sel] !== undefined) {
        streams.push(mkStream(spokePts(sel), 2, 1, .8, .1));
        routes.forEach(function (R) { if (R.p === sel) streams.push(mkStream(R.pts, 3, INWARD[R.p] ? -1 : 1, 1, (o++) * .37)); });
      } else if (sel === 'brand') {
        PRODUCTS.forEach(function (p, i) { streams.push(mkStream(spokePts(p), 2, 1, .7, i * .23)); });
      } else if (sel === 'agent') {
        PRODUCTS.forEach(function (p, i) {
          if (i >= agentLitCount) return;
          streams.push(mkStream(spokePts(p), 1, 1, .7, i * .3));
          routes.forEach(function (R) { if (R.p === p) streams.push(mkStream(R.pts, 1, INWARD[p] ? -1 : 1, .75, (o++) * .41)); });
        });
      }
    };
    var drawParticles = function () {
      var used = 0;
      if (!reduced && flow > 0) {
        var t = clock;
        for (var si = 0; si < streams.length; si++) {
          var s = streams[si];
          for (var j = 0; j < s.n && used < pool.length; j++) {
            var u = ((t * SPEED * s.mul) / s.len + j / s.n + s.off) % 1;
            var f = Math.min(1, u * 7, (1 - u) * 7) * flow;
            var pos = sampleAt(s, (s.dir < 0 ? 1 - u : u) * s.len);
            var P = pool[used++];
            P.g.setAttribute('transform', 'translate(' + pos[0].toFixed(1) + ' ' + pos[1].toFixed(1) + ')');
            P.g.setAttribute('opacity', f.toFixed(3));
            P.on = true;
          }
        }
        /* The agent's request travelling down its thread to the next node */
        if (sel === 'agent') {
          for (var ai = 0; ai < agents.length && used < pool.length; ai++) {
            var t1 = AGENT_LIT[ai], t0 = t1 - .75;
            if (agentT < t0 || agentT > t1 + .1 || !agents[ai].pts) continue;
            var A = agents[ai];
            if (!A.stream) A.stream = mkStream(A.pts, 1, 1);
            var uu = clamp((agentT - t0) / (t1 - t0), 0, 1);
            var pp = sampleAt(A.stream, ease(uu) * A.stream.len);
            var Q = pool[used++];
            Q.g.setAttribute('transform', 'translate(' + pp[0].toFixed(1) + ' ' + pp[1].toFixed(1) + ')');
            Q.g.setAttribute('opacity', (Math.min(1, uu * 6, (1.1 - uu) * 6)).toFixed(3));
            Q.on = true;
          }
        }
      }
      for (var z = used; z < pool.length; z++) {
        if (pool[z].on) { pool[z].g.setAttribute('opacity', 0); pool[z].on = false; }
      }
    };

    /* ---------- Selection ---------- */
    var setPressed = function (map, id) {
      for (var key in map) {
        var b = map[key], on = key === id;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      }
    };
    var rotateTo = function (target) {
      var delta = wrap180(target - theta);
      if (Math.abs(delta) < .01) return;
      if (reduced || !size) { theta += delta; rot = null; geoDirty = true; return; }
      rot = { from: theta, to: theta + delta, t: 0, dur: ROT_MS * (.6 + .4 * Math.abs(delta) / 180) };
    };
    var setAgentLit = function (n) {
      if (n === agentLitCount) return;
      agentLitCount = n;
      if (sel !== 'agent') return;
      PRODUCTS.forEach(function (p, i) {
        var lit = sel === 'agent' && i < n;
        mapBtn[p].classList.toggle('is-lit', lit);
        spoke[p].g.classList.toggle('is-on', lit);
      });
      routes.forEach(function (R) {
        if (sel !== 'agent') return;
        R.g.style.setProperty('--sb-rd', '0s');
        R.g.classList.toggle('is-on', PRODUCTS.indexOf(R.p) < n);
      });
      if (sel === 'agent') {
        DESTS.forEach(function (d) {
          var on = routes.some(function (R) { return R.d === d && PRODUCTS.indexOf(R.p) < n; });
          dest[d].classList.toggle('is-on', on);
        });
      }
      streamsDirty = true;
    };
    var updateAgent = function () {
      if (sel !== 'agent') return;
      var n = REQUEST.length;
      var chars = reduced ? n : clamp(Math.floor((agentT - .35) / .03), 0, n);
      if (typedEl && typedEl.textContent.length !== chars) {
        typedEl.textContent = REQUEST.slice(0, chars);
        untypedEl.textContent = REQUEST.slice(chars);
      }
      var lit = 0;
      AGENT_LIT.forEach(function (t) { if (reduced || agentT >= t) lit++; });
      agents.forEach(function (A, i) { A.g.classList.toggle('is-on', reduced || agentT >= AGENT_LIT[i] - .75); });
      setAgentLit(lit);
    };

    var select = function (id, opts) {
      opts = opts || {};
      if (ORDER.indexOf(id) < 0) return;
      if (opts.user) stopTour(true);
      if (id === sel && !opts.force) return;
      sel = id;
      root.dataset.sbSel = id;
      var isProduct = BASE[id] !== undefined;

      setPressed(mapBtn, id);
      setPressed(chip, id);
      ORDER.forEach(function (key) { entry[key].classList.toggle('is-active', key === id); });
      ['brand', 'team', 'agent'].forEach(function (key) { mapBtn[key].classList.toggle('is-on', key === id); });
      PRODUCTS.forEach(function (p) {
        mapBtn[p].classList.toggle('is-on', p === id);
        mapBtn[p].classList.toggle('is-dim', isProduct && p !== id);
        mapBtn[p].classList.remove('is-lit');
        spoke[p].g.classList.toggle('is-on', p === id || id === 'brand');
        spoke[p].g.classList.toggle('is-dim', isProduct && p !== id);
      });
      DESTS.forEach(function (d) {
        var on = isProduct && ROUTES[id].indexOf(d) >= 0;
        dest[d].classList.toggle('is-on', on);
        dest[d].classList.toggle('is-dim', isProduct && !on);
      });
      var willTurn = isProduct && Math.abs(wrap180(FOCAL - BASE[id] - theta)) > .5 && !reduced;
      routes.forEach(function (R) {
        R.g.style.setProperty('--sb-rd', ((willTurn ? ROT_MS * .62 / 1000 : .15) + R.i * .16).toFixed(2) + 's');
        R.g.classList.toggle('is-on', R.p === id);
        R.g.classList.toggle('is-mid', id === 'team' || id === 'brand');
      });
      agents.forEach(function (A) { A.g.classList.remove('is-on'); A.stream = null; });

      agentT = 0; agentLitCount = -1;
      if (id === 'agent') { updateAgent(); }
      else if (typedEl) { typedEl.textContent = ''; untypedEl.textContent = REQUEST; }

      if (isProduct) rotateTo(FOCAL - BASE[id]);

      flow = 0;
      streamsDirty = true;
      tour.t = 0;
      if (opts.user) panel.setAttribute('aria-live', 'polite');
      else if (!opts.keepLive) panel.removeAttribute('aria-live');
      scrollChip(id);
      if (reduced || !raf) frame(0, true);
      kick();
    };

    var scrollChip = function (id) {
      var c = chip[id];
      if (!c || !chipsBar.offsetParent) return;
      var br = chipsBar.getBoundingClientRect(), cr = c.getBoundingClientRect();
      var left = chipsBar.scrollLeft + (cr.left - br.left) - (br.width - cr.width) / 2;
      chipsBar.scrollTo({ left: Math.max(0, left), behavior: reduced ? 'auto' : 'smooth' });
    };

    /* ---------- The guided tour ---------- */
    var setTourUi = function () {
      tourBtn.setAttribute('aria-pressed', tour.on ? 'true' : 'false');
      tourTxt.textContent = tour.on ? 'Pause the tour' : 'Play the tour';
      if (!tour.on) progress.style.transform = 'scaleX(0)';
    };
    var stopTour = function (byUser) {
      if (byUser) tour.userStopped = true;
      if (!tour.on) return;
      tour.on = false; tour.t = 0;
      setTourUi();
    };
    var startTour = function (advance) {
      if (reduced) return;
      tour.on = true; tour.started = true; tour.userStopped = false; tour.t = 0;
      setTourUi();
      if (advance) select(ORDER[(ORDER.indexOf(sel) + 1) % ORDER.length], { keepLive: false });
      kick();
    };
    tourBtn.addEventListener('click', function () {
      if (tour.on) stopTour(true); else startTour(true);
    });

    /* ---------- Frame loop (only while on screen) ---------- */
    var isActive = function () { return inView && docVisible && !root.hidden && size > 0; };
    var frame = function (dt, once) {
      if (!size && !measure()) return;
      clock += dt;
      if (rot) {
        rot.t += dt * 1000;
        var u = clamp(rot.t / rot.dur, 0, 1);
        theta = rot.from + (rot.to - rot.from) * ease(u);
        if (u >= 1) { theta = ((rot.to % 360) + 360) % 360; rot = null; }
        geoDirty = true;
      }
      if (geoDirty) { layout(); geoDirty = false; }
      if (sel === 'agent') { agentT += dt; updateAgent(); }
      if (streamsDirty && !rot) { buildStreams(); streamsDirty = false; }
      if (rot) flow = 0; else flow = Math.min(1, flow + dt / .9);
      if (tour.on && !once) {
        tour.t += dt;
        var dur = DUR[sel] || 6;
        progress.style.transform = 'scaleX(' + clamp(tour.t / dur, 0, 1).toFixed(4) + ')';
        if (tour.t >= dur) select(ORDER[(ORDER.indexOf(sel) + 1) % ORDER.length]);
      }
      drawParticles();
    };
    var loop = function (now) {
      if (!isActive()) { raf = 0; last = 0; return; }
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0;
      last = now;
      frame(dt);
      raf = requestAnimationFrame(loop);
    };
    var kick = function () {
      if (reduced) { frame(0, true); return; }
      if (!raf && isActive()) { last = 0; raf = requestAnimationFrame(loop); }
    };
    var updateRun = function () {
      var on = isActive();
      root.classList.toggle('sb-paused', !on);
      if (on) kick();
    };

    /* ---------- Input ---------- */
    var onClick = function (e) {
      var b = e.target.closest('[data-sb-id]');
      if (!b) return;
      var id = b.dataset.sbId;
      if (id === sel && id === 'agent') select(id, { user: true, force: true }); // run the agent again
      else select(id, { user: true });
    };
    var onKey = function (e) {
      var b = e.target.closest('[data-sb-id]');
      if (!b) return;
      var i = ORDER.indexOf(b.dataset.sbId), n;
      switch (e.key) {
        case 'ArrowRight': case 'ArrowDown': n = (i + 1) % ORDER.length; break;
        case 'ArrowLeft': case 'ArrowUp': n = (i + ORDER.length - 1) % ORDER.length; break;
        case 'Home': n = 0; break;
        case 'End': n = ORDER.length - 1; break;
        default: return;
      }
      e.preventDefault();
      select(ORDER[n], { user: true });
      var group = b.closest('[role="toolbar"]');
      var next = group && group.querySelector('[data-sb-id="' + ORDER[n] + '"]');
      if (next) next.focus({ preventScroll: group === chipsBar ? false : true });
    };
    [toolbar, chipsBar].forEach(function (g) {
      g.addEventListener('click', onClick);
      g.addEventListener('keydown', onKey);
    });

    /* ---------- Visibility, size, motion preference ---------- */
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        inView = en.isIntersecting;
        if (inView && en.intersectionRatio >= .3 && !tour.started && !tour.userStopped && !reduced) startTour(false);
      });
      updateRun();
    }, { threshold: [0, .3, .6] });
    io.observe(root);

    document.addEventListener('visibilitychange', function () { docVisible = !document.hidden; updateRun(); });

    var roPending = 0;
    var ro = new ResizeObserver(function () {
      if (roPending) return;
      roPending = requestAnimationFrame(function () {
        roPending = 0;
        if (measure()) { frame(0, true); scrollChip(sel); }
      });
    });
    ro.observe(map);

    root.addEventListener('sc:show', function () {
      if (measure()) frame(0, true);
      updateRun();
    });

    var onMotion = function () {
      reduced = rmq.matches;
      root.classList.toggle('sb-still', reduced);
      if (reduced) { stopTour(false); rot = null; theta = FOCAL - (BASE[sel] !== undefined ? BASE[sel] : 45 - FOCAL); geoDirty = true; frame(0, true); }
      else { streamsDirty = true; kick(); }
    };
    if (rmq.addEventListener) rmq.addEventListener('change', onMotion); else if (rmq.addListener) rmq.addListener(onMotion);

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (measure()) frame(0, true); });

    /* ---------- Start ---------- */
    root.classList.toggle('sb-still', reduced);
    setTourUi();
    measure();
    select('brand', { force: true });
    updateRun();

    window.SC_B = {
      select: function (id) { select(id, { user: true }); },
      play: function () { startTour(true); },
      stop: function () { stopTour(true); },
      measure: function () { if (measure()) frame(0, true); }
    };
  })();
}
