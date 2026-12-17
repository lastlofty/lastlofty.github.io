const all = (s) => [...document.querySelectorAll(s)];
const panels = all("main a"),
  title = document.querySelector("#title"),
  button = document.querySelector("button");
const mobile = matchMedia("(max-aspect-ratio:4/5)");
const ease = (x) => x * x * (3 - 2 * x);
const ramp = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))));
const canvases = all("canvas");
let draws = [],
  raf,
  playing = false;
function render(i, angle, tilt) {
  const c = canvases[i];
  draws[i]?.(
    i,
    Math.min(1500, Math.round(c.clientWidth * Math.max(1.5, devicePixelRatio))),
    angle,
    tilt,
  );
}
function frame(t) {
  const end = t >= 15,
    m = mobile.matches,
    r = (a, b) => ramp(t, a, b),
    split = r(10.3, 13.4),
    wipe = r(6.4, 8.1),
    show = r(12.7, 14.7);
  document.body.classList.toggle("playing", !end);
  document.querySelector("main").inert = !end;
  button.hidden = false;
  button.classList.toggle("replay", t >= 13);
  button.textContent = t >= 13 ? "↻  Повторить интро" : "Пропустить →";
  button.style.opacity = t >= 13 ? r(13, 14.7) : 1 - r(12, 13);
  title.style.opacity = 1 - r(2.5, 3.55);
  title.style.transform =
    "translateY(" +
    ((1 - r(0, 1.3)) * 34 - 95 * r(2.4, 3.7)) +
    "vh) scale(" +
    (0.76 + 0.15 * r(0, 3.6)) +
    ")";
  for (const el of all("header,footer")) {
    el.style.opacity = show;
    el.inert = !end;
  }
  panels.forEach((p, i) => {
    const art = p.querySelector(".art"),
      type = p.querySelector(".type"),
      label = p.querySelector(".label");
    const cut = i ? 1 - wipe + 0.5 * split : 0.5 * split;
    p.style.clipPath = end
      ? ""
      : "inset(" +
        (m
          ? i
            ? cut * 100 + "% 0 0"
            : "0 0 " + cut * 100 + "%"
          : i
            ? "0 0 0 " + cut * 100 + "%"
            : "0 " + cut * 100 + "% 0 0") +
        ")";
    const dx = m ? 0 : i ? 25 : -25,
      dy = m ? (i ? 19.75 : -25.5) : -8;
    const scale = i
      ? 1 + 1.5 * (1 - r(6.6, 9.3)) + 0.48 * (1 - split)
      : r(2.15, 3.95) *
        (1 + 0.45 * (1 - split) + 1.4 * r(5, 7.8) * (1 - r(8.2, 10.2)));
    art.style.transform = end
      ? ""
      : "translate(" +
        dx * split +
        "vw," +
        dy * split +
        "vh) scale(" +
        scale +
        ")";
    type.style.opacity = i
      ? r(7.7, 9) * (1 - r(10, 11.4))
      : r(3.2, 4.45) * (1 - r(5.4, 6.8));
    type.style.transform =
      "scale(" + (1 + 0.22 * (i ? r(8, 11) : r(3, 6.8))) + ")";
    label.style.opacity = show;
    label.style.translate = "0 " + 6 * (1 - show) + "vh";
    if (end || (i ? t >= 6.4 : t >= 2.15 && (t < 8.1 || t > 10.3))) {
      const spin = i ? 1 - r(6.25, 13.7) : 1 - r(2.1, 13.65);
      render(i, spin * Math.PI * (i ? -2 : 3), Math.sin(spin * 6) * 0.52);
    }
  });
}
function stop() {
  cancelAnimationFrame(raf);
  playing = false;
  frame(15);
}
function start() {
  cancelAnimationFrame(raf);
  playing = true;
  const then = performance.now();
  function tick(now) {
    let t = (now - then) / 1000;
    if (t >= 15) return stop();
    frame(t);
    raf = requestAnimationFrame(tick);
  }
  tick(then);
}
button.onclick = () =>
  playing && !button.classList.contains("replay") ? stop() : start();
onkeydown = (e) => {
  if (e.key === "Escape" && playing) stop();
};
onresize = () => {
  if (!playing) stop();
};
try {
  draws = canvases.map(makeArt);
} catch {
  canvases.forEach(
    (c, i) =>
      (c.style.background = "center/contain no-repeat url(shape" + i + ".png)"),
  );
}
if (
  location.search === "?render" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  history.state?.seen
)
  stop();
else {
  history.replaceState({ seen: true }, "");
  start();
}
