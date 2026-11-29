/* surveillance-test.js — the timelines on the "Surveillance Test" page.
 *
 * Two timelines share one time axis from 0 to 2T: non-staggered testing
 * (A, B and C tested together every T) and staggered testing (A at 0, B at
 * T/3, C at 2T/3, each still every T). A CCF that fails the chosen
 * combination occurs at t0, set by the slider or by dragging along a timeline.
 * Each failed component stays failed until a test finds it; the latent CCF
 * period runs from t0 to the first test that finds any of them (t1).
 * With "test the other components at once" ticked, staggered testing finds
 * the whole combination at t1; otherwise each component waits for its own test.
 * Times are in units of T. No lengths are printed: the picture shows them.
 */
(function () {
  "use strict";
  var fig = document.getElementById("st-figure");
  if (!fig) return;
  document.documentElement.classList.add("ccf-js");

  var COMPS = ["A", "B", "C"];
  var SPAN = 2;         // the axis runs from 0 to 2T
  var STEPS = 60;       // slider positions in the first interval: t0 = (i + 0.5) / STEPS, never on a test
  var EPS = 1e-9;
  var SCHEMES = [
    { id: "ns", title: "Non-staggered testing", offset: { A: 0, B: 0, C: 0 } },
    { id: "st", title: "Staggered testing", offset: { A: 0, B: 1 / 3, C: 2 / 3 } }
  ];

  /* ---------- when tests happen, and when the CCF is found ---------- */
  function testsOf(s, comp) {
    var out = [];
    for (var n = 0; s.offset[comp] + n <= SPAN + EPS; n++) out.push(s.offset[comp] + n);
    return out;
  }
  function nextTest(s, comp, t0) { var o = s.offset[comp]; return o + Math.floor(t0 - o) + 1; }
  function hasTestAt(s, comp, t) { var d = t - s.offset[comp]; return Math.abs(d - Math.round(d)) < EPS; }

  // t1: first test that finds the CCF; finders: components whose scheduled test that is;
  // found: when each failed component is found; extraTests: components tested only because of the finding.
  function detection(s, combo, t0, extra) {
    var next = {}, t1 = Infinity;
    combo.forEach(function (c) { next[c] = nextTest(s, c, t0); t1 = Math.min(t1, next[c]); });
    var atOnce = extra && s.id === "st";
    var found = {};
    combo.forEach(function (c) { found[c] = atOnce ? t1 : next[c]; });
    return {
      t0: t0,
      t1: t1,
      finders: combo.filter(function (c) { return Math.abs(next[c] - t1) < EPS; }),
      found: found,
      extraTests: atOnce ? COMPS.filter(function (c) { return !hasTestAt(s, c, t1); }) : []
    };
  }

  function list(cs) {
    if (cs.length < 3) return cs.join(" and ");
    return cs.slice(0, -1).join(", ") + " and " + cs[cs.length - 1];
  }
  function note(s, d, combo) {
    if (s.id === "ns") return "The CCF stays hidden until the next test of the whole group, which finds " + list(combo) + ".";
    var head = "The next test of " + list(d.finders) + " finds the CCF.";
    var rest = combo.filter(function (c) { return d.finders.indexOf(c) === -1; });
    if (!rest.length) return head;
    var one = rest.length === 1;
    if (d.extraTests.length) return head + " " + list(rest) + (one ? " is" : " are") + " tested at once and found too.";
    return head + " " + list(rest) + (one ? " stays failed until its own test." : " stay failed until their own tests.");
  }

  /* ---------- markup ---------- */
  function pct(t) { return (t / SPAN * 100).toFixed(3) + "%"; }
  function at(cls, t) { return '<span class="' + cls + '" style="left:' + pct(t) + '"></span>'; }
  function span(cls, from, to) {
    return '<span class="' + cls + '" style="left:' + pct(from) + ';width:' + pct(to - from) + '"></span>';
  }

  function laneHTML(s, d, comp, combo) {
    var h = testsOf(s, comp).map(function (t) { return at("st-test", t); }).join("");
    if (combo.indexOf(comp) !== -1) {
      h += span("st-bar", d.t0, d.t1);
      if (d.found[comp] > d.t1 + EPS) h += span("st-bar st-bar-late", d.t1, d.found[comp]);
      h += at("st-found", d.found[comp]);
    } else if (d.extraTests.indexOf(comp) !== -1) {
      h += at("st-extra-test", d.t1);
    }
    return '<div class="st-lane" data-comp="' + comp + '"><span class="st-lab">' + comp + '</span>' +
      '<div class="st-track">' + h + '</div></div>';
  }
  function axisHTML() {
    var h = "";
    for (var n = 0; n <= 3 * SPAN; n++) {
      var t = n / 3, major = n % 3 === 0;
      h += '<span class="st-tick' + (major ? " is-major" : "") + '" style="left:' + pct(t) + '"></span>';
      if (major) h += '<span class="st-tick-label" style="left:' + pct(t) + '">' + (n === 0 ? "0" : n === 3 ? "T" : (n / 3) + "T") + "</span>";
    }
    return '<div class="st-axis-row" aria-hidden="true"><span class="st-lab"></span><div class="st-track st-axis">' + h + "</div></div>";
  }
  function timelineHTML(s, d, combo) {
    return '<section class="st-timeline" data-scheme="' + s.id + '" aria-label="' + s.title + '">' +
      '<div class="st-title">' + s.title + "</div>" +
      '<div class="st-plot">' +
        '<div class="st-overlay" aria-hidden="true">' + span("st-band", d.t0, d.t1) + at("st-occur", d.t0) + "</div>" +
        COMPS.map(function (c) { return laneHTML(s, d, c, combo); }).join("") +
        axisHTML() +
      "</div>" +
      '<p class="st-note" aria-hidden="true">' + note(s, d, combo) + "</p>" +
      "</section>";
  }
  function legendHTML(extra) {
    function item(key, text) { return '<span class="st-legend-item"><span class="st-key ' + key + '" aria-hidden="true"></span>' + text + "</span>"; }
    return item("st-key-test", "scheduled test") +
      item("st-key-occur", "CCF occurs") +
      item("st-key-band", "latent CCF period") +
      item("st-key-bar", "failed, not yet found") +
      item("st-key-found", "test finds the failure") +
      (extra ? item("st-key-extra", "extra test after a finding") : item("st-key-late", "still failed after the CCF is found"));
  }

  /* ---------- build ---------- */
  var state = { combo: "ABC", i: 23, extra: true };

  var sliderRow = document.createElement("div");
  sliderRow.className = "st-slider-row";
  var sliderLab = document.createElement("label");
  sliderLab.className = "st-lab st-slider-lab";
  sliderLab.setAttribute("for", "st-t0");
  sliderLab.textContent = "CCF";
  var sliderTrack = document.createElement("div");
  sliderTrack.className = "st-track";
  var slider = document.createElement("input");
  slider.type = "range";
  slider.id = "st-t0";
  slider.className = "st-range";
  slider.min = "0";
  slider.max = String(STEPS - 1);
  slider.step = "1";
  slider.value = String(state.i);
  slider.setAttribute("aria-label", "When the CCF occurs within the first test interval");
  sliderTrack.appendChild(slider);
  sliderRow.appendChild(sliderLab);
  sliderRow.appendChild(sliderTrack);

  var lines = document.createElement("div");
  lines.className = "st-lines";
  var legend = document.createElement("div");
  legend.className = "st-legend";
  var live = document.createElement("p");
  live.className = "visually-hidden";
  live.setAttribute("aria-live", "polite");

  fig.replaceChildren(sliderRow, lines, legend, live);

  function render() {
    var combo = state.combo.split("");
    var t0 = (state.i + 0.5) / STEPS;
    fig.classList.remove("ccf-k2", "ccf-k3");
    fig.classList.add("ccf-k" + combo.length);
    var notes = [];
    lines.innerHTML = SCHEMES.map(function (s) {
      var d = detection(s, combo, t0, state.extra);
      notes.push(s.title + ": " + note(s, d, combo));
      return timelineHTML(s, d, combo);
    }).join("");
    legend.innerHTML = legendHTML(state.extra);
    live.textContent = notes.join(" ");
    slider.setAttribute("aria-valuetext", "step " + (state.i + 1) + " of " + STEPS + " in the first test interval");
  }

  /* ---------- controls ---------- */
  function setStep(i) {
    i = Math.max(0, Math.min(STEPS - 1, i));
    if (i === state.i) return;
    state.i = i;
    slider.value = String(i);
    render();
  }
  slider.addEventListener("input", function () { setStep(Number(slider.value)); });

  Array.prototype.forEach.call(document.querySelectorAll('input[name="st-combo"]'), function (r) {
    if (r.checked) state.combo = r.value;
    r.addEventListener("change", function () { if (r.checked) { state.combo = r.value; render(); } });
  });
  var extraBox = document.getElementById("st-extra");
  if (extraBox) {
    state.extra = extraBox.checked;
    extraBox.addEventListener("change", function () { state.extra = extraBox.checked; render(); });
  }

  // drag along either timeline: the pointer's position on the time axis becomes t0
  var dragging = null;
  function fromPointer(e) {
    var track = lines.querySelector(".st-lane .st-track");
    if (!track) return;
    var r = track.getBoundingClientRect();
    if (!r.width) return;
    var t = (e.clientX - r.left) / r.width * SPAN;
    setStep(Math.round(t * STEPS - 0.5));
  }
  lines.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    dragging = e.pointerId;
    if (lines.setPointerCapture) lines.setPointerCapture(e.pointerId);
    fromPointer(e);
  });
  lines.addEventListener("pointermove", function (e) { if (dragging === e.pointerId) fromPointer(e); });
  function stop(e) { if (dragging === e.pointerId) dragging = null; }
  lines.addEventListener("pointerup", stop);
  lines.addEventListener("pointercancel", stop);

  render();

  // for checking the timing rules from the console or a test
  window.MRE_SURVEILLANCE = { SCHEMES: SCHEMES, testsOf: testsOf, nextTest: nextTest, detection: detection, note: note };
})();
