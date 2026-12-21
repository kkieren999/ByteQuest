const sounds = {
  arcade: [392, 784, 588, 784, 1176],
  chimes: [659, 988, 1318],
  unlock: [659, 831, 988, 1319, 1661],
  purchase: [740, 988, 1109, 1480],
  step: [523, 659, 784, 1047],
  wrong: [330, 247],
  progress: [622, 830],
  open: [392, 523, 659],
  tap: [760],
  paste: [420, 630],
  level: [523, 659, 784, 1046, 784, 1046, 1318],
  down: [880, 660, 440],
  up: [440, 660, 880],
};
let audio;
function chime(event) {
  if (state.muted || demo || (event === "wrong" && state.mistakes === false))
    return;
  try {
    if (state.volume === 0) return;
    audio ??= new AudioContext();
    audio.resume();
    const light = ["tap", "paste", "down", "up"].includes(event),
      t = audio.currentTime,
      delay = light
        ? 0.05
        : event === "wrong"
          ? 0.13
          : event === "unlock"
            ? 0.09
            : 0.085;
    if (event === "step" && Object.hasOwn(sounds, state.gear?.Sound))
      event = state.gear.Sound;
    sounds[event].forEach((hz, i) => {
      const start = t + i * delay,
        osc = audio.createOscillator(),
        gain = audio.createGain();
      osc.type =
        event === "wrong" ? "triangle" : event === "arcade" ? "square" : "sine";
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(
          0.0001,
          ((event === "arcade" ? 0.016 : light ? 0.028 : 0.075) *
            (state.volume ?? 70)) /
            70,
        ),
        start + 0.012,
      );
      const end =
        start +
        (event === "chimes"
          ? 0.8
          : light
            ? 0.115
            : event === "wrong"
              ? 0.21
              : event === "unlock"
                ? 0.47
                : 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(end + 0.01);
    });
  } catch {}
}
function celebrateUnlock(card) {
  chime("unlock");
  if (!motion()) return;

  // Scatter small paper pieces in mirrored arcs inside the new card.
  const burst = document.createElement("span");
  burst.className = "acUnlockBurst";
  burst.setAttribute("aria-hidden", "true");
  const colours = ["#6246ea", "#13c9a9", "#ffb129", "#ee4789", "#399bf5"];
  for (let i = 0; i < 18; i++) {
    const piece = document.createElement("i");
    const side = i % 2 ? 1 : -1;
    const distance = side * (38 + ((i * 43) % 122));
    const height = 28 + ((i * 31) % 77);
    piece.style.backgroundColor = colours[i % colours.length];
    piece.style.setProperty("--dx", distance + "px");
    piece.style.setProperty("--dy", -height + "px");
    piece.style.setProperty("--spin", side * (200 + i * 19) + "deg");
    piece.style.animationDelay = (i % 4) * 22 + "ms";
    burst.append(piece);
  }
  card.append(burst);
  setTimeout(() => burst.remove(), 1000);
}

function tone(good) {
  chime(good ? "step" : "wrong");
}
const motion = () =>
  !state.reduced && !matchMedia("(prefers-reduced-motion: reduce)").matches;
function animateIn(el, style = "enter") {
  if (!motion() || !el || demo) return;
  const frames = {
    fade: [{ opacity: 0.25 }, { opacity: 1 }],
    enter: [
      { opacity: 0.25, transform: "translateY(7px)" },
      { opacity: 1, transform: "none" },
    ],
    unlock: [{ scale: ".87" }, { scale: "1.1" }, { scale: "1" }],
    pulse: [{ scale: "1" }, { scale: "1.14" }, { scale: "1" }],
    shake: [0, -6, 5, -4, 2, 0].map((x) => ({ translate: x + "px 0px" })),
    open: [
      { opacity: 0, scale: ".92", translate: "0 14px" },
      { opacity: 1, scale: "1", translate: "0 0" },
    ],
  };
  el.animate(frames[style], {
    duration: style === "unlock" || style === "pulse" ? 500 : 200,
    easing: "ease-out",
  });
}
let flashTimeout;
function success(text, partial = false) {
  if (demo) return;
  const flash = $("#success");
  clearTimeout(flashTimeout);
  flash.hidden = false;
  if (!partial && rewardArt.reaction(2) && text.length < 46)
    text = rewardArt.reaction(2) + " " + text;
  flash.innerHTML = icon("Check", 21) + "<b>" + esc(text) + "</b>";
  flash.getAnimations().forEach((a) => a.cancel());
  if (motion()) {
    flash.animate(
      [
        { opacity: 0, translate: "0 13px" },
        { opacity: 1, translate: "0 0", offset: 0.15 },
        { opacity: 1, translate: "0 0", offset: 0.78 },
        { opacity: 0, translate: "0 -14px" },
      ],
      { duration: 1500, fill: "both" },
    );
    if (state.gear?.Effect && state.gear.Effect !== "classic")
      playEffect(flash, state.gear.Effect, 10);
    else
      for (let i = 0; i < 6; i++) {
        let dot = document.createElement("i");
        flash.append(dot);
        dot.style.background = [
          "var(--gold)",
          "var(--mint)",
          "var(--purple)",
          "var(--pink)",
        ][i % 4];
        const a = (i * Math.PI) / 3;
        dot.animate(
          [
            { opacity: 1 },
            {
              opacity: 0,
              transform: `translate(${Math.cos(a) * 126}px,${Math.sin(a) * 62}px) rotate(250deg)`,
            },
          ],
          { duration: 660, fill: "forwards" },
        );
      }
  }
  flashTimeout = setTimeout(() => (flash.hidden = true), 1500);
  chime(partial ? "progress" : "step");
  animateIn($("#score"), "pulse");
  animateIn($("#wallet"), "pulse");
  if (!partial) animateIn($("#lesson"));
}
