/* play-fragility-curves.js — the plots on the "Play with Fragility Curves" page.
 *
 * Top: four lognormal fragility curves built from A_m, beta_R and beta_U — the 5%,
 * 50% and 95% confidence curves (median A_m exp(-beta_U z_Q), beta_R) and the mean
 * curve (median A_m, beta_C) — with a point on each at the chosen PGA a.
 * Bottom: the probability density of the failure probability p at a, from
 * "Probability Density of the Failure Probability":
 *     f_P(p) = (beta_R / beta_U) exp{ w^2 - (ln(a/A_m) - sqrt(2) beta_R w)^2 / (2 beta_U^2) },
 *     w = erf^-1(2p - 1).
 * Its 5%, 50% and 95% quantiles are the confidence curves at a and its mean is the
 * mean curve at a; marks under the axis show them. When beta_U > beta_R the density
 * diverges at p -> 0 and p -> 1, so its vertical axis stops at DENSITY_CAP.
 * The SVG is drawn at the pixel width of its box, so the text keeps its size.
 */
(function () {
  "use strict";
  var fig = document.getElementById("fc-figure");
  if (!fig) return;
  document.documentElement.classList.add("fc-js");

  var Z95 = 1.6448536269514722;        // standard normal 95th percentile
  var SQRT2 = Math.SQRT2;
  var DENSITY_CAP = 5;                 // upper limit of the density plot
  var Q_OF = { q05: 0.05, q50: 0.5, q95: 0.95 };

  /* ---------- normal distribution ---------- */
  // complementary error function, fractional error below 1.2e-7 everywhere (Numerical Recipes, erfcc)
  function erfc(x) {
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
      t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
      t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function Phi(z) { return 0.5 * erfc(-z / SQRT2); }

  // probit Phi^-1(p) = sqrt(2) erf^-1(2p - 1): Acklam's rational approximation, relative error below 1.15e-9
  var AK = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  var BK = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  var CK = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  var DK = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  function probit(p) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    var q, r;
    if (p < 0.02425 || p > 1 - 0.02425) {
      q = Math.sqrt(-2 * Math.log(p < 0.5 ? p : 1 - p));
      var x = (((((CK[0] * q + CK[1]) * q + CK[2]) * q + CK[3]) * q + CK[4]) * q + CK[5]) /
              ((((DK[0] * q + DK[1]) * q + DK[2]) * q + DK[3]) * q + 1);
      return p < 0.5 ? x : -x;
    }
    q = p - 0.5; r = q * q;
    return (((((AK[0] * r + AK[1]) * r + AK[2]) * r + AK[3]) * r + AK[4]) * r + AK[5]) * q /
           (((((BK[0] * r + BK[1]) * r + BK[2]) * r + BK[3]) * r + BK[4]) * r + 1);
  }

  /* ---------- fragility curves ---------- */
  var KINDS = [
    { id: "q05", name: "5%", long: "5% confidence", shift: 1 },
    { id: "q50", name: "50%", long: "50% confidence (median)", shift: 0 },
    { id: "q95", name: "95%", long: "95% confidence", shift: -1 },
    { id: "mean", name: "Mean", long: "Mean", shift: 0 }
  ];
  function curves(p) {
    var bc = Math.sqrt(p.br * p.br + p.bu * p.bu);
    return KINDS.map(function (k) {
      return { id: k.id, name: k.name, long: k.long,
               median: p.am * Math.exp(k.shift * Z95 * p.bu), beta: k.id === "mean" ? bc : p.br };
    });
  }
  function cdf(c, a) { return a <= 0 ? 0 : Phi(Math.log(a / c.median) / c.beta); }
  function hclpf(p) { return p.am * Math.exp(-Z95 * (p.br + p.bu)); }

  /* ---------- density of the failure probability at PGA a ---------- */
  function densityP(p, prm, a) {
    if (!(p > 0 && p < 1)) return 0;
    // w = erf^-1(2p - 1), taken as probit(p)/sqrt(2) so that small p does not lose digits in 2p - 1
    var w = probit(p) / SQRT2, L = Math.log(a / prm.am);
    var e = w * w - Math.pow(L - SQRT2 * prm.br * w, 2) / (2 * prm.bu * prm.bu);
    return prm.br / prm.bu * Math.exp(e);
  }
  // Pr[P <= y]: the shaded area left of y
  function cdfP(y, prm, a) {
    if (y <= 0) return 0;
    if (y >= 1) return 1;
    return Phi((prm.br * probit(y) - Math.log(a / prm.am)) / prm.bu);
  }

  /* ---------- number formatting ---------- */
  var NICE = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];   // axis tops: close above the data
  function niceUp(v, steps) {
    var e = Math.floor(Math.log10(v)), f = v / Math.pow(10, e);
    var s = (steps || [1, 2, 2.5, 5, 10]).find(function (x) { return f <= x + 1e-12; });
    return s * Math.pow(10, e);
  }
  function tickStep(range, n) { return niceUp(range / n, [1, 2, 2.5, 5, 10]); }
  var SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
  function sup(n) { return String(n).split("").map(function (ch) { return SUP[ch]; }).join(""); }
  function trim(s) { return s.indexOf(".") === -1 ? s : s.replace(/\.?0+$/, ""); }
  function fmtProb(p) {
    if (p >= 0.999) return p >= 1 - 1e-12 ? "100%" : "> 99.9%";
    if (p >= 1e-3) return (p * 100).toPrecision(3) + "%";
    if (p < 1e-15) return "< 10" + sup(-15);
    var e = Math.floor(Math.log10(p)), m = p / Math.pow(10, e);
    if (m >= 9.995) { m = 1; e += 1; }
    return m.toFixed(2) + " × 10" + sup(e);
  }
  function fmtGal(a) { return Math.round(a).toLocaleString("en-US") + " Gal"; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  /* ---------- controls ---------- */
  function control(id, fmt) {
    var input = document.getElementById(id), out = document.getElementById(id + "-out");
    return { input: input, show: function (v) { if (out) out.textContent = fmt(v); } };
  }
  var cAm = control("fc-am", fmtGal);
  var cBr = control("fc-br", function (v) { return v.toFixed(2); });
  var cBu = control("fc-bu", function (v) { return v.toFixed(2); });
  var cA = control("fc-a", fmtGal);
  if (!cAm.input || !cBr.input || !cBu.input || !cA.input) return;

  var state = {
    am: Number(cAm.input.value), br: Number(cBr.input.value), bu: Number(cBu.input.value),
    a: Number(cA.input.value), focus: "q50"
  };

  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Fragility curves against peak ground acceleration (top) and the probability density of the failure probability at the chosen PGA (bottom)");

  var legend = document.createElement("fieldset");
  legend.className = "fc-legend";
  legend.innerHTML = '<legend>Highlight</legend><div class="fc-legend-list">' +
    KINDS.map(function (k) {
      return '<label class="fc-' + k.id + '"><input type="radio" name="fc-focus" value="' + k.id + '"' +
        (k.id === state.focus ? " checked" : "") + '><span><span class="fc-key" aria-hidden="true"></span>' +
        k.name + "</span></label>";
    }).join("") + "</div>";

  var table = document.createElement("div");
  table.className = "fc-results";

  fig.replaceChildren(svg, legend, table);

  /* ---------- drawing ---------- */
  var layout = null;   // last plot geometry, for dragging

  function path(points) {
    return points.map(function (pt, i) { return (i ? "L" : "M") + pt[0].toFixed(1) + " " + pt[1].toFixed(1); }).join("");
  }
  function text(x, y, cls, s, extra) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="' + cls + '"' + (extra || "") + ">" + s + "</text>";
  }
  function line(cls, x1, y1, x2, y2) {
    return '<line class="' + cls + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>';
  }

  // PGA values for the curves: an even grid plus points 0.1 beta apart in log scale around each median
  function pgaSamples(cs, xmax) {
    var xs = [];
    for (var i = 1; i <= 300; i++) xs.push(xmax * i / 300);
    cs.forEach(function (c) { for (var z = -5; z <= 5 + 1e-9; z += 0.1) xs.push(c.median * Math.exp(c.beta * z)); });
    xs = xs.filter(function (x) { return x > 0 && x <= xmax; }).sort(function (u, v) { return u - v; });
    return xs.filter(function (x, i) { return i === 0 || x - xs[i - 1] > xmax * 1e-7; });
  }
  // p values for the density: an even grid plus points even in probit scale, which reach far into both ends
  function pSamples() {
    var ps = [];
    for (var i = 1; i < 400; i++) ps.push(i / 400);
    for (var x = -7; x <= 7 + 1e-9; x += 0.05) ps.push(Phi(x));
    ps = ps.filter(function (p) { return p > 0 && p < 1; }).sort(function (u, v) { return u - v; });
    return ps.filter(function (p, i) { return i === 0 || p - ps[i - 1] > 1e-12; });
  }
  var PS = pSamples();

  function render() {
    var p = state, cs = curves(p);
    var W = Math.max(280, Math.round(fig.clientWidth || 640));

    // top x axis follows the parameters: up to the 99th percentile of the widest capacity
    var xmax = niceUp(Math.max.apply(null, cs.map(function (c) { return c.median * Math.exp(2.326 * c.beta); })), NICE);
    p.a = Math.min(Math.max(p.a, 0), xmax);
    cA.input.max = String(xmax);
    cA.input.value = String(Math.round(p.a));
    cAm.show(p.am); cBr.show(p.br); cBu.show(p.bu); cA.show(p.a);

    var L = 58, R = 18, T = 30, G = 62, B = 62;
    var H1 = Math.min(240, Math.max(170, Math.round(W * 0.38))), H2 = Math.round(H1 * 0.8);
    var pw = W - L - R, y1 = T, y2 = T + H1 + G, Ht = y2 + H2 + B;
    function X(a) { return L + a / xmax * pw; }
    function Y1(v) { return y1 + (1 - v) * H1; }
    function XP(v) { return L + v * pw; }

    var s = [];
    var f = cs.find(function (c) { return c.id === p.focus; });

    /* --- top: fragility curves against PGA --- */
    var step = tickStep(xmax, 5);
    for (var t = 0; t <= xmax + 1e-9; t += step) {
      s.push(line("fc-grid", X(t), y1, X(t), y1 + H1));
      s.push(text(X(t), y1 + H1 + 16, "fc-tick-label", String(Math.round(t)), ' text-anchor="middle"'));
    }
    [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
      s.push(line("fc-grid", L, Y1(v), L + pw, Y1(v)));
      s.push(text(L - 6, Y1(v) + 4, "fc-tick-label", String(v), ' text-anchor="end"'));
    });
    s.push(line("fc-axis", L, y1 + H1, L + pw, y1 + H1));
    s.push(text(14, y1 + H1 / 2, "fc-axis-title", "Failure probability", ' text-anchor="middle" transform="rotate(-90 14 ' + (y1 + H1 / 2) + ')"'));
    s.push(text(L + pw / 2, y1 + H1 + 36, "fc-axis-title", "Peak ground acceleration <tspan font-style=\"italic\">a</tspan> [Gal]", ' text-anchor="middle"'));

    var xs = pgaSamples(cs, xmax);
    var order = cs.filter(function (c) { return c.id !== p.focus; }).concat([f]);
    order.forEach(function (c) {
      s.push('<path class="fc-curve fc-' + c.id + (c.id === p.focus ? " is-focus" : "") + '" d="' +
        path([[X(0), Y1(0)]].concat(xs.map(function (x) { return [X(x), Y1(cdf(c, x))]; }))) + '"/>');
    });
    if (p.bu > 0.02) {
      [["q95", -6, "end"], ["q05", 6, "start"]].forEach(function (lab) {
        var c = cs.find(function (x) { return x.id === lab[0]; });
        if (c.median < xmax) s.push(text(X(c.median) + lab[1], Y1(0.5) + 4, "fc-curve-label", c.name, ' text-anchor="' + lab[2] + '"'));
      });
    }
    var h = hclpf(p);
    if (h < xmax) {
      s.push('<circle class="fc-hclpf" cx="' + X(h).toFixed(1) + '" cy="' + Y1(0.05).toFixed(1) + '" r="5"/>');
      s.push(text(X(h) - 8, Y1(0.05) - 8, "fc-hclpf-label", "HCLPF", ' text-anchor="end"'));
    }
    var xa = X(p.a);
    s.push(line("fc-cursor", xa, y1 - 6, xa, y1 + H1));
    s.push(text(Math.min(Math.max(xa, L + 40), L + pw - 40), y1 - 12, "fc-cursor-label",
      "<tspan font-style=\"italic\">a</tspan> = " + esc(fmtGal(p.a)), ' text-anchor="middle"'));
    order.forEach(function (c) {
      s.push('<circle class="fc-point fc-' + c.id + (c.id === p.focus ? " is-focus" : "") + '" cx="' + xa.toFixed(1) +
        '" cy="' + Y1(cdf(c, p.a)).toFixed(1) + '" r="' + (c.id === p.focus ? 5.5 : 4) + '"/>');
    });
    var pf = cdf(f, p.a), right = xa < L + pw * 0.62;
    s.push(text(xa + (right ? 10 : -10), Y1(pf) + (pf > 0.85 ? 16 : -8), "fc-value-label",
      "<tspan font-style=\"italic\">P</tspan><tspan font-size=\"9\" dy=\"3\">f</tspan><tspan dy=\"-3\"> = " + esc(fmtProb(pf)) + "</tspan>",
      ' text-anchor="' + (right ? "start" : "end") + '"'));

    /* --- bottom: density of the failure probability at a --- */
    var degenerate = p.bu < 1e-9 || p.a <= 0;
    var dens = degenerate ? [] : PS.map(function (q) { return densityP(q, p, p.a); });
    var dmax = Math.max.apply(null, dens.concat([0]));
    var dTop = degenerate ? DENSITY_CAP : Math.min(niceUp(Math.max(dmax * 1.04, 1e-9), NICE), DENSITY_CAP);
    var cut = !degenerate && dmax > dTop * (1 + 1e-9);
    function Y2(v) { return y2 + (1 - Math.min(v, dTop * 1.02) / dTop) * H2; }

    [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
      s.push(line("fc-grid", XP(v), y2, XP(v), y2 + H2));
      s.push(text(XP(v), y2 + H2 + 30, "fc-tick-label", String(v), ' text-anchor="middle"'));
    });
    var ds = tickStep(dTop, 4);
    for (var dv = 0; dv <= dTop * (1 + 1e-9); dv += ds) {
      s.push(line("fc-grid", L, Y2(dv), L + pw, Y2(dv)));
      s.push(text(L - 6, Y2(dv) + 4, "fc-tick-label", trim(dv.toFixed(2)), ' text-anchor="end"'));
    }
    s.push(line("fc-axis", L, y2 + H2, L + pw, y2 + H2));
    s.push(text(14, y2 + H2 / 2, "fc-axis-title", "Probability density", ' text-anchor="middle" transform="rotate(-90 14 ' + (y2 + H2 / 2) + ')"'));
    s.push(text(L + pw / 2, y2 + H2 + 50, "fc-axis-title",
      "Failure probability <tspan font-style=\"italic\">p</tspan> at <tspan font-style=\"italic\">a</tspan> = " + esc(fmtGal(p.a)), ' text-anchor="middle"'));
    s.push('<clipPath id="fc-clip"><rect x="' + L + '" y="' + y2 + '" width="' + pw + '" height="' + H2 + '"/></clipPath>');

    var v0 = cdf(f, p.a);   // the highlighted curve's value at a
    if (degenerate) {
      // no epistemic uncertainty: all the probability sits at one value
      var xs0 = XP(cdf(cs[1], p.a));
      s.push(line("fc-spike", xs0, y2 + H2, xs0, y2 + 6));
      s.push('<path class="fc-spike-head" d="M' + (xs0 - 5).toFixed(1) + " " + (y2 + 12) + "L" + xs0.toFixed(1) + " " + y2 + "L" + (xs0 + 5).toFixed(1) + " " + (y2 + 12) + 'Z"/>');
      s.push(text(xs0 + (xs0 < L + pw * 0.6 ? 10 : -10), y2 + 16, "fc-value-label", "all probability at " + esc(fmtProb(cdf(cs[1], p.a))),
        ' text-anchor="' + (xs0 < L + pw * 0.6 ? "start" : "end") + '"'));
    } else {
      var pts = PS.map(function (q, i) { return [XP(q), Y2(dens[i])]; });
      if (p.focus !== "mean") {
        var area = [[XP(0), Y2(0)]];
        PS.forEach(function (q, i) { if (q < v0) area.push([XP(q), Y2(dens[i])]); });
        area.push([XP(v0), Y2(densityP(v0, p, p.a))], [XP(v0), Y2(0)]);
        s.push('<path class="fc-area fc-' + f.id + '" clip-path="url(#fc-clip)" d="' + path(area) + 'Z"/>');
      }
      s.push('<path class="fc-density" clip-path="url(#fc-clip)" d="' + path([[XP(0), pts[0][1]]].concat(pts, [[XP(1), pts[pts.length - 1][1]]])) + '"/>');
      if (cut) s.push(text(L + pw - 4, y2 + 12, "fc-cut-label", "cut at " + dTop, ' text-anchor="end"'));
    }
    // the four values at a: quantiles (ticks) and mean (diamond) under the axis
    cs.forEach(function (c) {
      var xv = XP(cdf(c, p.a)), yv = y2 + H2 + 9, cls = "fc-mark fc-" + c.id + (c.id === p.focus ? " is-focus" : "");
      if (c.id === "mean") s.push('<path class="' + cls + '" d="M' + xv.toFixed(1) + " " + (yv - 5) + "l5 5l-5 5l-5 -5Z\"/>");
      else s.push(line(cls, xv, yv - 6, xv, yv + 6));
    });
    if (!degenerate) {
      var xf = XP(v0), rightP = xf < L + pw * 0.6;
      s.push(line("fc-focus-line fc-" + f.id, xf, y2, xf, y2 + H2));
      var msg = p.focus === "mean" ? "mean = " + fmtProb(v0)
        : "area = " + fmtProb(cdfP(v0, p, p.a)) + " up to " + f.name + " curve";
      s.push(text(xf + (rightP ? 8 : -8), y2 + 30, "fc-value-label", esc(msg), ' text-anchor="' + (rightP ? "start" : "end") + '"'));
    }

    svg.setAttribute("viewBox", "0 0 " + W + " " + Ht);
    svg.setAttribute("width", String(W));
    svg.setAttribute("height", String(Ht));
    svg.innerHTML = s.join("");
    layout = { L: L, pw: pw, W: W, xmax: xmax, top: y1 - 20, bottom: y1 + H1 + 40 };

    table.innerHTML = '<table class="fc-table"><thead><tr><th>Curve</th><th>Median capacity</th><th><i>β</i></th>' +
      "<th><i>P</i><sub>f</sub>(<i>a</i>)</th></tr></thead><tbody>" +
      cs.map(function (c) {
        return '<tr class="fc-' + c.id + (c.id === p.focus ? " is-focus" : "") + '"><td><span class="fc-key" aria-hidden="true"></span>' +
          c.long + "</td><td>" + fmtGal(c.median) + "</td><td>" + c.beta.toFixed(3) + "</td><td>" + fmtProb(cdf(c, p.a)) + "</td></tr>";
      }).join("") + "</tbody></table>" +
      '<p class="fc-note">At <i>a</i> = ' + fmtGal(p.a) + ", the 5%, 50% and 95% values are the quantiles of the density of <i>p</i>, and the mean value is its mean. " +
      "HCLPF: <strong>" + fmtGal(h) + "</strong>, where the 95% curve reaches a failure probability of 5%.</p>";
  }

  /* ---------- input ---------- */
  function bind(c, key) {
    c.input.addEventListener("input", function () { state[key] = Number(c.input.value); render(); });
  }
  bind(cAm, "am"); bind(cBr, "br"); bind(cBu, "bu"); bind(cA, "a");
  Array.prototype.forEach.call(legend.querySelectorAll('input[name="fc-focus"]'), function (r) {
    r.addEventListener("change", function () { if (r.checked) { state.focus = r.value; render(); } });
  });

  // drag across the top plot to move a
  var dragging = null;
  function svgPoint(e) {
    var r = svg.getBoundingClientRect();
    if (!r.width) return null;
    var k = layout.W / r.width;
    return { x: (e.clientX - r.left) * k, y: (e.clientY - (r.top || 0)) * k };
  }
  function fromPointer(e) {
    var pt = layout && svgPoint(e);
    if (!pt) return;
    state.a = Math.round(Math.min(Math.max((pt.x - layout.L) / layout.pw, 0), 1) * layout.xmax);
    render();
  }
  svg.addEventListener("pointerdown", function (e) {
    if (e.button || !layout) return;
    var pt = svgPoint(e);
    if (!pt || pt.y < layout.top || pt.y > layout.bottom) return;   // only the fragility plot moves a
    dragging = e.pointerId;
    if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
    fromPointer(e);
  });
  svg.addEventListener("pointermove", function (e) { if (dragging === e.pointerId) fromPointer(e); });
  function stop(e) { if (dragging === e.pointerId) dragging = null; }
  svg.addEventListener("pointerup", stop);
  svg.addEventListener("pointercancel", stop);

  // redraw at the new pixel width when the column changes size
  var lastW = 0;
  function onResize() { var w = Math.round(fig.clientWidth || 0); if (w && w !== lastW) { lastW = w; render(); } }
  if (window.ResizeObserver) new window.ResizeObserver(onResize).observe(fig);
  else window.addEventListener("resize", onResize);

  render();

  // for checking the numbers from the console or a test
  window.MRE_FRAGILITY = { Phi: Phi, probit: probit, curves: curves, cdf: cdf, hclpf: hclpf,
    densityP: densityP, cdfP: cdfP, niceUp: niceUp, fmtProb: fmtProb, DENSITY_CAP: DENSITY_CAP };
})();
