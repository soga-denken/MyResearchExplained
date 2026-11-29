/* play-ccf-models.js — the interactive Venn diagram on the "Play CCF Models" page.
 *
 * Draws three equal circles (components A, B and C) and the seven regions
 * between them, then links them to the rest of the player (div.ccf-player):
 * - the model radio buttons above the diagram pick which formula panel
 *   (div.ccf-method[data-method]) is shown below it;
 * - each region is labelled with its probability divided by Q_T for that model;
 * - hovering or focusing a formula row highlights the regions of that size,
 *   and hovering a region highlights its formula row;
 * - MGL: circle A, its shared part A ∩ (B ∪ C) (β) and ABC (γ of the shared
 *   part) are outlined, and the branches of the tree (.ccf-seg) highlight
 *   the regions they stand for;
 * - gamma factor: a radio button or a click on a region picks one combination,
 *   which is outlined, and its explanation (.ccf-combo-detail) is shown.
 * Nothing is computed: the page only shows which region each formula describes.
 */
(function () {
  "use strict";
  var root = document.getElementById("ccf-venn");
  if (!root) return;
  var player = document.querySelector(".ccf-player") || root;
  document.documentElement.classList.add("ccf-js");

  var SVGNS = "http://www.w3.org/2000/svg";
  var R = 100;                    // circle radius (viewBox units)
  var D = R / Math.sqrt(3);       // centroid-to-centre distance: centres are R apart
  var NAMES = ["A", "B", "C"];
  var SETS = ["A", "B", "C", "AB", "AC", "BC", "ABC"];
  function ofSize(k) { return SETS.filter(function (s) { return s.length === k; }); }

  /* ---------- geometry ---------- */
  function polar(deg, r) { var t = deg * Math.PI / 180; return { x: r * Math.cos(t), y: r * Math.sin(t) }; }
  var CENTRE = { A: polar(-90, D), B: polar(150, D), C: polar(30, D) };   // A top, B lower left, C lower right

  function dist(p, q) { return Math.hypot(p.x - q.x, p.y - q.y); }
  function inside(p, n) { return dist(p, CENTRE[n]) < R; }
  function others(set) { return NAMES.filter(function (n) { return set.indexOf(n) === -1; }); }

  // The two crossing points of circles i and j, split into the one inside the third circle and the one outside.
  var CROSS = {};
  [["A", "B"], ["A", "C"], ["B", "C"]].forEach(function (pair) {
    var a = CENTRE[pair[0]], b = CENTRE[pair[1]];
    var s = dist(a, b), h = Math.sqrt(R * R - s * s / 4);
    var m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    var u = { x: -(b.y - a.y) / s, y: (b.x - a.x) / s };
    var p = { x: m.x + h * u.x, y: m.y + h * u.y }, q = { x: m.x - h * u.x, y: m.y - h * u.y };
    var third = CENTRE[others(pair.join(""))[0]];
    CROSS[pair.join("")] = dist(p, third) < dist(q, third) ? { inner: p, outer: q } : { inner: q, outer: p };
  });
  function cross(i, j, which) { return CROSS[[i, j].sort().join("")][which]; }
  function fmt(p) { return p.x.toFixed(2) + " " + p.y.toFixed(2); }

  // SVG arc along circle n from p to q: of the two arcs, the one whose midpoint passes `ok`.
  function arcBy(n, p, q, ok) {
    var c = CENTRE[n];
    var a0 = Math.atan2(p.y - c.y, p.x - c.x), a1 = Math.atan2(q.y - c.y, q.x - c.x);
    var pos = a1 - a0;
    while (pos <= 0) pos += 2 * Math.PI;
    var deltas = [pos, pos - 2 * Math.PI];
    for (var i = 0; i < deltas.length; i++) {
      var t = a0 + deltas[i] / 2;
      if (ok({ x: c.x + R * Math.cos(t), y: c.y + R * Math.sin(t) })) {
        var large = Math.abs(deltas[i]) > Math.PI ? 1 : 0, sweep = deltas[i] > 0 ? 1 : 0;
        return " A " + R + " " + R + " 0 " + large + " " + sweep + " " + fmt(q);
      }
    }
    throw new Error("ccf-venn: no arc on circle " + n);
  }
  // Arc on the boundary of a region: inside the other circles in `set`, outside the rest.
  function arc(n, p, q, set) {
    return arcBy(n, p, q, function (mid) {
      return NAMES.every(function (o) { return o === n || inside(mid, o) === (set.indexOf(o) !== -1); });
    });
  }

  // Each region as a closed loop of arcs: [circle, from, to] steps.
  function loop(set) {
    if (set.length === 3) {
      return [["A", cross("A", "B", "inner"), cross("A", "C", "inner")],
              ["C", cross("A", "C", "inner"), cross("B", "C", "inner")],
              ["B", cross("B", "C", "inner"), cross("A", "B", "inner")]];
    }
    if (set.length === 2) {
      var x = set[0], y = set[1], z = others(set)[0];
      return [[x, cross(x, y, "outer"), cross(x, z, "inner")],
              [z, cross(x, z, "inner"), cross(y, z, "inner")],
              [y, cross(y, z, "inner"), cross(x, y, "outer")]];
    }
    var o = others(set), b = o[0], cc = o[1];
    return [[set, cross(set, b, "outer"), cross(set, cc, "outer")],
            [cc, cross(set, cc, "outer"), cross(b, cc, "inner")],
            [b, cross(b, cc, "inner"), cross(set, b, "outer")]];
  }
  function regionPath(set) {
    var steps = loop(set);
    return "M " + fmt(steps[0][1]) + steps.map(function (s) { return arc(s[0], s[1], s[2], set); }).join("") + " Z";
  }

  // The part of circle x shared with another circle, x ∩ (y ∪ z): the β part of the MGL model.
  function sharedPath(x) {
    var o = others(x), b = o[0], c = o[1];
    var p1 = cross(x, b, "outer"), p2 = cross(x, c, "outer"), v = cross(b, c, "inner");
    return "M " + fmt(p1) +
      arcBy(x, p1, p2, function (m) { return inside(m, b) || inside(m, c); }) +
      arcBy(c, p2, v, function (m) { return inside(m, x) && !inside(m, b); }) +
      arcBy(b, v, p1, function (m) { return inside(m, x) && !inside(m, c); }) + " Z";
  }

  // Label point: halfway along the ray from the centroid through the region.
  function labelPoint(set) {
    if (set.length === 3) return { x: 0, y: 0 };
    var v, t0, t1;
    if (set.length === 2) {
      var z = CENTRE[others(set)[0]];
      v = { x: -z.x / D, y: -z.y / D };
      t0 = R - D;                                        // leaves the third circle
      t1 = Math.hypot(cross(set[0], set[1], "outer").x, cross(set[0], set[1], "outer").y);
    } else {
      var c = CENTRE[set], b = CENTRE[others(set)[0]];
      v = { x: c.x / D, y: c.y / D };
      var vb = v.x * b.x + v.y * b.y;
      t0 = vb + Math.sqrt(vb * vb - D * D + R * R);      // leaves the neighbouring circles
      t1 = D + R;                                        // edge of its own circle
    }
    var t = (t0 + t1) / 2;
    return { x: v.x * t, y: v.y * t };
  }

  /* ---------- region labels: probability / Q_T for each model ---------- */
  // A label is a list of [text] and [text, "sub"] parts.
  var SUB = "sub";
  var COEF = {
    beta:  { 1: [["1−β"]], 2: [["0"]], 3: [["β"]] },
    alpha: { 1: [["α"], ["1", SUB], ["/α"], ["t", SUB]],
             2: [["α"], ["2", SUB], ["/α"], ["t", SUB]],
             3: [["3α"], ["3", SUB], ["/α"], ["t", SUB]] },
    mgl:   { 1: [["1−β"]], 2: [["½β(1−γ)"]], 3: [["βγ"]] },
    gamma: { 1: [["γ"], ["1|3", SUB]], 2: [["γ"], ["2|3", SUB]], 3: [["γ"], ["3|3", SUB]] }
  };

  /* ---------- drawing ---------- */
  function el(name, attrs, parent) {
    var e = document.createElementNS(SVGNS, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function describe(set) {
    if (set.length === 1) return set + ": " + set + " fails alone";
    if (set.length === 2) return set + ": common cause failure of " + set[0] + " and " + set[1];
    return "ABC: common cause failure of A, B and C";
  }

  var pad = 8;
  var minX = -D * Math.cos(Math.PI / 6) - R, maxY = D / 2 + R, minY = -D - R;
  var svg = el("svg", {
    viewBox: [minX - pad, minY - pad, 2 * (-minX + pad), maxY - minY + 2 * pad].map(function (n) { return n.toFixed(1); }).join(" "),
    role: "img",
    "aria-labelledby": "ccf-venn-title"
  });
  el("title", { id: "ccf-venn-title" }, svg).textContent =
    "Venn diagram of components A, B and C with seven regions: A, B, C, AB, AC, BC and ABC";

  var regions = {}, labels = {}, subs = {};
  var gRegions = el("g", {}, svg);
  SETS.forEach(function (set) {
    var p = el("path", { d: regionPath(set), "class": "ccf-region ccf-k" + set.length, "data-set": set }, gRegions);
    el("title", {}, p).textContent = describe(set);
    regions[set] = p;
  });
  var gOutline = el("g", { "aria-hidden": "true" }, svg);
  NAMES.forEach(function (n) { el("circle", { cx: CENTRE[n].x, cy: CENTRE[n].y, r: R, "class": "ccf-outline" }, gOutline); });

  // MGL: circle A ⊃ its shared part (β) ⊃ ABC (γ of the shared part)
  var gMgl = el("g", { "class": "ccf-mgl", "aria-hidden": "true" }, svg);
  el("circle", { cx: CENTRE.A.x, cy: CENTRE.A.y, r: R, "class": "ccf-mgl-root" }, gMgl);
  el("path", { d: sharedPath("A"), "class": "ccf-mgl-beta" }, gMgl);
  el("path", { d: regionPath("ABC"), "class": "ccf-mgl-gamma" }, gMgl);

  var focus = el("path", { "class": "ccf-focus", d: "" }, svg);

  var gLabels = el("g", { "aria-hidden": "true" }, svg);
  SETS.forEach(function (set) {
    var at = labelPoint(set);
    var t = el("text", { x: at.x, y: at.y - 3, "class": "ccf-label" }, gLabels);
    t.textContent = set;
    labels[set] = t;
    subs[set] = el("text", { x: at.x, y: at.y + 13, "class": "ccf-sub" }, gLabels);
  });

  function setSub(set, parts) {
    var s = subs[set], low = false;
    while (s.firstChild) s.removeChild(s.firstChild);
    parts.forEach(function (p) {
      var isSub = p[1] === SUB;
      var t = el("tspan", isSub ? { "class": "ccf-sub-idx" } : {}, s);
      if (isSub !== low) t.setAttribute("dy", isSub ? "3" : "-3");
      t.textContent = p[0];
      low = isSub;
    });
  }

  var legend = document.createElement("div");
  legend.className = "ccf-legend";
  legend.innerHTML =
    '<span class="ccf-legend-item"><span class="ccf-swatch ccf-k1" aria-hidden="true"></span>one component</span>' +
    '<span class="ccf-legend-item"><span class="ccf-swatch ccf-k2" aria-hidden="true"></span>two</span>' +
    '<span class="ccf-legend-item"><span class="ccf-swatch ccf-k3" aria-hidden="true"></span>three</span>' +
    '<span class="ccf-legend-item ccf-legend-mgl"><span class="ccf-line ccf-line-beta" aria-hidden="true"></span>β of circle A</span>' +
    '<span class="ccf-legend-item ccf-legend-mgl"><span class="ccf-line ccf-line-gamma" aria-hidden="true"></span>γ of the dashed part</span>';

  root.replaceChildren(svg, legend);

  /* ---------- state ---------- */
  // hover: null, or { sets: regions to highlight, k: formula rows to highlight, src: element hovered }
  var state = { method: "beta", hover: null, combo: "AB" };

  function hoverOn(sets, k, src) { state.hover = { sets: sets, k: k, src: src }; render(); }
  function hoverOff() { state.hover = null; render(); }
  function linkHover(node, enter) {
    node.addEventListener("mouseenter", enter);
    node.addEventListener("mouseleave", hoverOff);
    node.addEventListener("focus", enter);
    node.addEventListener("blur", hoverOff);
  }

  var rows = [];
  Array.prototype.forEach.call(document.querySelectorAll(".ccf-formula[data-k]"), function (f) {
    var k = Number(f.getAttribute("data-k"));
    var row = f.closest("tr") || f;
    row.classList.add("ccf-row", "ccf-k" + k);
    row.setAttribute("tabindex", "0");
    linkHover(row, function () { hoverOn(ofSize(k), k, row); });
    rows.push({ el: row, k: k });
  });
  Array.prototype.forEach.call(document.querySelectorAll(".ccf-swatch"), function (s) { s.setAttribute("aria-hidden", "true"); });

  var segs = [];
  Array.prototype.forEach.call(document.querySelectorAll(".ccf-seg[data-sets]"), function (s) {
    var sets = s.getAttribute("data-sets").split(/\s+/);
    s.setAttribute("tabindex", "0");
    linkHover(s, function () { hoverOn(sets, null, s); });
    segs.push({ el: s, sets: sets, leaf: s.classList.contains("ccf-leaf") });
  });

  var panels = document.querySelectorAll(".ccf-method[data-method]");
  var models = document.querySelectorAll('input[name="ccf-model"]');
  Array.prototype.forEach.call(models, function (r) {
    if (r.checked) state.method = r.value;
    r.addEventListener("change", function () { if (r.checked) { state.method = r.value; state.hover = null; render(); } });
  });

  var combos = document.querySelectorAll('input[name="ccf-combo"]');
  var details = document.querySelectorAll(".ccf-combo-detail[data-set]");
  Array.prototype.forEach.call(combos, function (r) {
    if (r.checked) state.combo = r.value;
    r.addEventListener("change", function () { if (r.checked) pick(r.value); });
  });

  SETS.forEach(function (set) {
    var p = regions[set];
    p.addEventListener("mouseenter", function () { hoverOn(ofSize(set.length), set.length, p); });
    p.addEventListener("mouseleave", hoverOff);
    p.addEventListener("click", function () { if (state.method === "gamma") pick(set); });
  });

  function pick(set) {
    state.combo = set;
    state.hover = null;   // a tap on a touch screen leaves no mouseleave behind
    Array.prototype.forEach.call(combos, function (r) { r.checked = r.value === set; });
    render();
  }

  function render() {
    var m = state.method, h = state.hover, gamma = m === "gamma", mgl = m === "mgl";
    player.setAttribute("data-method", m);
    root.setAttribute("data-method", m);
    SETS.forEach(function (set) {
      var k = set.length, zero = m === "beta" && k === 2, lit = !!h && h.sets.indexOf(set) !== -1;
      var cl = regions[set].classList;
      cl.toggle("is-zero", zero);
      cl.toggle("is-hl", lit);
      cl.toggle("is-dim", h ? !lit : (gamma && set !== state.combo) || (mgl && set.indexOf("A") === -1));
      cl.toggle("is-selected", gamma && !h && set === state.combo);
      labels[set].classList.toggle("is-zero", zero);
      setSub(set, COEF[m][k]);
    });
    focus.setAttribute("d", gamma ? regionPath(state.combo) : "");
    rows.forEach(function (r) { r.el.classList.toggle("is-hl", !!h && h.k === r.k); });
    segs.forEach(function (s) {
      s.el.classList.toggle("is-hl", !!h && (h.src === s.el || (s.leaf && h.sets.indexOf(s.sets[0]) !== -1)));
    });
    Array.prototype.forEach.call(panels, function (p) {
      p.classList.toggle("is-active", p.getAttribute("data-method") === m);
    });
    Array.prototype.forEach.call(details, function (d) {
      d.classList.toggle("is-active", d.getAttribute("data-set") === state.combo);
    });
  }

  render();
})();
