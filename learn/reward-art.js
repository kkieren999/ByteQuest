// Overlays share the mascots' 480 × 480 coordinates. Anchor them to the
// character's face, not the edges of the transparent square.
const rewardArt = (() => {
  const faces = {
    click: [298, 257, 1.01],
    inky: [229, 218, 1.13],
    floppy: [213, 210, 1.03],
    nimbus: [260, 217, 1.27],
    axo: [250, 207, 1.1],
    orbit: [244, 191, 1.08],
    zap: [207, 201, 0.85],
    bug: [290, 172, 0.84],
  };
  const hats = {
    shades:
      '<path fill="#272341" d="M-116 -22H116V-6L105 -1Q100 44 59 40Q22 39 13 0H-13Q-20 39 -59 40Q-102 42 -106 -1L-116 -6Z"/><path d="M-76 10L-58 -9M45 11L64 -9" stroke="#77fceb" stroke-width="9"/>',
    phones:
      '<path fill="none" d="M-123 0A123 123 0 0 1 123 0" stroke="#29254c" stroke-width="24"/><rect x="-157" y="-37" width="48" height="87" rx="21" fill="#ff669e"/><rect x="109" y="-37" width="48" height="87" rx="21" fill="#ff669e"/>',
    grad: '<path fill="#272241" d="M-84 -98V-43Q0 -72 84 -43V-98Z"/><path fill="#383368" d="M-139 -109L0 -159L139 -109L0 -60Z"/><path d="M0 -112L116 -91V-25" stroke="#ffbc38" stroke-width="10" fill="none"/><circle cx="116" cy="-25" r="12" fill="#ffbc38"/>',
    crown:
      '<path fill="#ffc140" stroke="#dc8412" stroke-width="7" d="M-85 -62L-105 -150L-48 -110L0 -178L45 -110L108 -150L85 -62Z"/><path fill="#e54085" d="M0 -125L17 -105L0 -85L-17 -105Z"/>',
    helmet:
      '<circle r="158" fill="#6ceafe" fill-opacity=".12" stroke="#5e50d3" stroke-width="35"/><circle r="155" stroke="white" stroke-width="23" fill="none"/><path d="M-110 -64Q-92 -105 -46 -116" stroke="white" stroke-width="15" fill="none" stroke-linecap="round"/><rect x="-80" y="133" width="160" height="34" rx="17" fill="#3d387b"/>',
    mage: '<path d="M-114 -74L-56 -159L43 -197L7 -146L84 -76Z" fill="#38266b"/><ellipse cy="-70" rx="143" ry="18" fill="#4e3694"/><path fill="#ffce52" d="M-23 -137L-12 -117L9 -113L-7 -99L-6 -88L-29 -96L-48 -87L-44 -109L-57 -122L-35 -122Z"/>',
    ninja:
      '<path fill="#202043" d="M-113 -100Q-4 -124 113 -100V-52Q0 -76 -113 -52L-180 -16L-158 -72L-202 -103Z"/><path fill="#fe5987" d="M-24 -107H24V-70H-24Z"/>',
    pin: '<path fill="#ffbf35" stroke="#fff" stroke-width="7" d="M95 -157L111 -125L147 -118L121 -94L130 -60L95 -78L62 -60L67 -96L43 -120L80 -126Z"/>',
  };
  hats.game =
    hats.phones.replaceAll("#ff669e", "#26dfc5") +
    '<path stroke="#242243" stroke-width="13" fill="none" d="M139 20Q142 94 55 82"/><rect fill="#242243" x="28" y="65" rx="16" width="54" height="31"/>';
  function companion(gear = state.gear, fallback = "click") {
    const choice = gear?.Assistant;
    return choice
      ? Object.hasOwn(faces, choice)
        ? choice
        : "click"
      : fallback;
  }
  function reaction(i) {
    return state.gear?.Assistant || state.gear?.Accessory
      ? rewardBook.voices[companion()][i]
      : "";
  }
  function buddy(fallback = "click", gear = state.gear) {
    const key = companion(gear, fallback),
      [x, y, scale] = faces[key];
    const hat = Object.hasOwn(hats, gear?.Accessory)
      ? hats[gear.Accessory]
      : "";
    const tint = ["mint", "gold", "coral"].includes(gear?.Assistant)
      ? gear.Assistant
      : "";
    return `<span class="mascot pal ${tint}" data-fallback="${fallback}">${mascot(key, "pet", rewardBook.voices[key][0])}${hat ? `<svg viewBox="0 0 480 480" aria-hidden="true"><g transform="translate(${x},${y}) scale(${scale})">${hat}</g></svg>` : ""}</span>`;
  }
  function profile(gear = state.gear) {
    const get = rewardBook.get,
      frame = get(gear?.Frame),
      name = get(gear?.Name),
      bg = get(gear?.Banner),
      sticker = get(gear?.Sticker);
    return `<span class="rpIdentity ${bg ? "rpBanner" : ""}" style="--tint:${bg?.colour || "#efedff"};--ring:${frame?.colour || "transparent"};--name:${name?.colour || "#191932"}">
 <span class="rpFace ${frame?.id === "pulse" ? "rpPulse" : ""}">${avatar(state.avatar)}${frame ? "<i>★</i>" : ""}</span><b>${esc(state.agent || "Learner")}</b>${sticker ? badge(sticker) : ""}</span>`;
  }
  function badge(item) {
    const glyph =
      item.id === "bolt"
        ? "Zap"
        : item.id === "gem"
          ? "Gem"
          : item.id === "folder"
            ? "FolderClosed"
            : "Medal";
    return `<span class="rpBadge" style="color:${item.colour}">${icon(glyph, 30)}</span>`;
  }
  function pointer(item) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true" width="108"><circle cx="50" cy="50" r="41" fill="none" stroke="#b8aafc" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="#dcd5ff" stroke="#aa95ff" stroke-width="3"/><path d="M29 23L75 46L58 52L72 73L61 80L47 59L36 73Z" fill="${item.colour}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>`;
  }
  function burst(item) {
    const bits = Array.from(
      { length: 25 },
      (_, i) =>
        `<rect fill="${[item.id === "pop" ? "#6246ea" : item.colour, "#ffb928", "#1cceb2", "#ed4586"][i % 4]}" x="101" y="${(i % 3) * 7 + 4}" width="5" height="${8 + (i % 6)}" rx="2" transform="rotate(${i * 137.507} 103 65)"/>`,
    ).join("");
    const glyph =
      {
        pixels: "LayoutGrid",
        bubbles: "Cloud",
        glitched: "Zap",
        fire: "Sparkles",
        rainbow: "Palette",
        cosmos: "Globe",
        coins: "Star",
        shoot: "Star",
      }[item.id] || "Star";
    return `<svg viewBox="0 0 205 130" height="125" aria-hidden="true">${bits}<g transform="translate(78 40) scale(2.05)" stroke-linejoin="round" fill="${item.colour}" stroke="white">${icons[glyph]}</g></svg>`;
  }
  function art(item) {
    const { slot, id, colour } = item,
      g = { ...state.gear, [slot]: id };
    switch (slot) {
      case "Cursor":
        return pointer(item);
      case "Assistant":
        return buddy("click", { Assistant: id });
      case "Accessory":
        return buddy("click", g);
      case "Wallpaper":
        return `<span class="rpWall" data-wall="${id}"></span>`;
      case "Theme":
        return `<span class="rpExplorer">${img("explorer")}File Explorer</span>`;
      case "Accent":
        return `<span class="rpAccent" style="background:${colour}">${icon("Check", 32)}</span>`;
      case "Frame":
        return `<span class="rpFace ${id === "pulse" ? "rpPulse" : ""}" style="--ring:${colour}">${avatar(state.avatar)}<i>★</i></span>`;
      case "Effect":
        return burst(item);
      case "Sound":
        return icon(
          id === "arcade" ? "Keyboard" : "Music",
          56,
          "var(--purple)",
        );
      case "Sticker":
        return badge(item);
      default:
        return profile(g);
    }
  }
  function stylePC(el, gear = state.gear) {
    const { Wallpaper, Cursor, Accent, Theme } = gear || {};
    el.dataset.wall = rewardBook.get(Wallpaper)?.id || "";
    el.dataset.mode = Theme === "night" ? "dark" : "light";
    el.style.setProperty(
      "--pc-accent",
      rewardBook.get(Accent)?.colour || "#0078d4",
    );
    const colour = rewardBook.get(Cursor)?.colour;
    el.classList.toggle("rpCursor", !!colour);
    if (colour)
      el.style.setProperty(
        "--rp-pointer",
        `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="30"><path d="M2 2L3 23L8 18L14 28L18 26L12 16L21 15Z" fill="${colour.replace("#", "%23")}" stroke="white" stroke-width="2"/></svg>') 2 2,auto`,
      );
  }
  return { art, profile, stylePC, buddy, reaction, companion };
})();
