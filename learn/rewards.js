const mascotSources = {
  click: "assets/mascots/click.png",
  bug: "assets/mascots/bug.png",
  nimbus: "assets/mascots/nimbus.png",
  axo: "assets/mascots/axo.png",
  orbit: "assets/mascots/orbit.png",
  inky: "assets/mascots/inky.png",
  zap: "assets/mascots/zap.png",
  floppy: "assets/mascots/floppy.png",
};
function mascot(key, cls = "", alt = "") {
  return `<img class="mascot ${cls}" src="${mascotSources[key]}" alt="${alt}" />`;
}
const byteArt = mascot("click", "byte", "Byte");
// Preserve saved avatar IDs, including those selected before Digital Playground.
const avatars = {
  "🦊": "click",
  "🐼": "axo",
  "🐯": "zap",
  "🐸": "orbit",
  "🐙": "inky",
  "🦉": "nimbus",
  bug: "bug",
  floppy: "floppy",
};
const avatar = (id) => {
  const key = Object.hasOwn(avatars, id) ? avatars[id] : "click";
  return mascot(key, "portrait", { click: "Byte", bug: "Glitch" }[key] || key);
};
// Old saves still carry step IDs. Retain the XP and 25-coin completion
// bonuses without loading any of the retired activities.
const legacyStepCounts = [7, 3, 4, 3, 3, 7, 3, 3, 13];
function legacyCompletionCoins(profile) {
  const earned = new Set(profile.earned);
  return (
    legacyStepCounts.filter((count, i) => {
      for (let j = 0; j < count; j++)
        if (!earned.has(i + "-" + j)) return false;
      return true;
    }).length * 25
  );
}
function experience(profile) {
  const steps =
    profile.earned?.length ?? profile.steps.reduce((a, b) => a + b, 0);
  return (steps + (profile.screenSkill ? 1 : 0)) * 50 + pathwayXP(profile);
}
const coins = () =>
  experience(state) / 5 +
  legacyCompletionCoins(state) +
  (state.bonus || 0) -
  (state.spent || 0);
const coin = '<span class="coin" aria-hidden="true">★</span>';
function payout(xp, amount = xp / 5) {
  if (!xp && !amount) return "";
  return `<div class="acPayout">${xp ? `<span>${icon("Zap", 20)} +${xp} XP</span>` : ""}<span>${coin} +${amount} coins</span></div>`;
}
function applyGear() {
  rewardArt.stylePC(desk);
  document.body.dataset.gear = Object.values(state.gear || {}).join(" ");
  $("#wallet").innerHTML = coin + coins();
  document.querySelectorAll("[data-coin-count]").forEach((element) => {
    element.textContent = coins();
  });
  const saving = $("#savingFor");
  if (saving) saving.innerHTML = rewardSummary();
  $("#locker").innerHTML = icon("UserRound", 20);
}
function locker() {
  modal(
    "Nickname and avatar",
    `<form id="identity"><label for="agentName">Nickname</label><input id="agentName" maxlength="18" placeholder="Choose a nickname" value="${esc(state.agent || "")}" autocomplete="off">
 <p class="note">Use a made-up name. Never enter your real name here.</p>
 <div class="avatars">${Object.keys(avatars)
   .map(
     (x) =>
       `<label><input type="radio" name="avatar" value="${x}" ${(state.avatar || "🦊") === x ? "checked" : ""}><span>${avatar(x)}</span></label>`,
   )
   .join("")}</div>
 <button class="primary">Save changes</button></form>`,
  );
  $("#identity").onsubmit = (e) => {
    e.preventDefault();
    state.agent = $("#identity input").value.trim();
    state.avatar = new FormData(e.target).get("avatar");
    save();
    dialog.close();
    if (!$("#hub").hidden) academy.home($(".acAward") ? "awards" : "home");
  };
}
function rewardSummary() {
  const goal = rewardBook.wishes()[0],
    left = goal ? Math.max(0, goal.price - coins()) : 0;
  const profile = rewardBook.items.some(
    (x) => x.category === "Profile" && rewardBook.active(x),
  );
  return goal || profile
    ? `<div class="rpSummary">${profile ? `<button onclick="locker()" aria-label="Edit profile">${rewardArt.profile()}</button>` : ""}${goal ? `<button class="rpGoal" onclick="shop(false,'${goal.id}')">${icon("Target", 22)}<b>${left ? "Saving for" : "Ready to buy"} · ${goal.name}</b><progress value="${coins()}" max="${goal.price}"></progress>${left ? left + " coins to go" : "View reward"} ${icon("ChevronRight")}</button>` : ""}</div>`
    : "";
}
function refreshRewards() {
  save();
  applyGear();
  for (const node of document.querySelectorAll(
    "#hub .pal,#hero .pal,#cue .pal",
  )) {
    node.outerHTML = rewardArt.buddy(node.dataset.fallback);
  }
  const profile = $("#hub .acItem .rpIdentity");
  if (profile) profile.outerHTML = rewardArt.profile();
}
function playEffect(el, id = "classic", count = 32) {
  if (!motion()) return;
  const symbol = {
    shoot: "★",
    cosmos: "✦",
    rainbow: "✧",
    coins: "★",
    bubbles: "○",
    fire: "✹",
    glitched: "▰",
    pixels: "▪",
  }[id];
  const colors = [
    "#ffbf47",
    "#0dc9af",
    "#6246ea",
    "#ee4789",
    "#119ae7",
    "#ff7745",
  ];
  const width = el.clientWidth,
    height = el.clientHeight;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span"),
      a = i * 2.4,
      radius = (count <= 10 ? 70 : 110) + Math.random() * 65;
    const color =
      id === "coins"
        ? "#794700"
        : id === "bubbles"
          ? "#079add"
          : id === "cosmos"
            ? ["#7258fa", "#e848ae"][i % 2]
            : colors[i % colors.length];
    dot.setAttribute("aria-hidden", "true");
    dot.textContent = symbol || "";
    dot.className = "rpSpark " + id;
    dot.style.color = color;
    el.append(dot);
    const rain = id === "coins" || id === "classic";
    const shift = rain ? (Math.random() - 0.5) * width : 0;
    const frames = Array.from({ length: 10 }, (_, k) => {
      const t = k / 9,
        angle = a + (id === "cosmos" ? 4 * t : 0);
      let x = Math.cos(angle) * radius * t,
        y = Math.sin(angle) * radius * t;
      if (rain) {
        x = shift + Math.sin(t * 7 + i) * 16;
        y = (t - 0.5) * (height + 36);
      }
      if (id === "shoot") {
        x = (t - 0.5) * width;
        y = radius * (0.55 - t) + ((i % 5) - 2) * 16;
      }
      if (id === "glitched") {
        x = Math.round(x / 22) * 22;
        y = Math.round(y / 22) * 22;
      }
      if (id === "rainbow") y -= Math.sin(t * Math.PI) * 68;
      if (id === "bubbles") y = -radius * t + 50;
      if (id === "fire") {
        x += ((i % 2) - 0.5) * width * 0.64;
        y -= 40;
      }
      return {
        transform: `translate(${x}px,${y}px) rotate(${rain || id === "pop" ? t * 360 : 0}deg) scale(${0.6 + Math.sin(t * 3) * 0.7})`,
        opacity: k === 9 ? 0 : 1,
      };
    });
    const ani = dot.animate(frames, {
      duration: count <= 10 ? 630 : 1200,
      delay: Math.random() * (count <= 10 ? 60 : 350),
      easing: id === "glitched" ? "steps(10)" : "ease-out",
      fill: "both",
    });
    ani.onfinish = () => dot.remove();
  }
}
function celebration() {
  playEffect(dialog, state.gear?.Effect || "classic");
}
