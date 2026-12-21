// IDs and slots are part of the local save format. Costs are in coins.
const rewardBook = (() => {
  const items = [],
    byId = new Map();
  const categories = {
    Desktop: ["Wallpaper", "Cursor", "Accent", "Theme"],
    Buddies: ["Assistant"],
    Accessories: ["Accessory"],
    Profile: ["Frame", "Name", "Sticker", "Banner"],
    Celebrations: ["Effect", "Sound"],
  };
  const labels = {
    Assistant: "Study buddy",
    Accessory: "Buddy accessory",
    Cursor: "Pointer",
    Frame: "Avatar frame",
    Name: "Nickname colour",
    Accent: "Accent colour",
    Banner: "Profile background",
    Effect: "Skill celebration",
    Sound: "Success sound",
  };
  function add(slot, id, name, price, colour, unlock) {
    const category = Object.keys(categories).find((k) =>
      categories[k].includes(slot),
    );
    const item = {
      id,
      name,
      slot,
      price,
      category,
      label: labels[slot] || slot,
      colour,
      unlock,
    };
    items.push(item);
    byId.set(id, item);
  }
  add("Assistant", "inky", "Inky", 40);
  add("Cursor", "purple", "Purple click", 20, "#6043e7");
  add("Frame", "star", "Star player", 30, "#f2a00d");
  add("Effect", "pop", "Pop confetti", 50, "#e94a86");

  add("Wallpaper", "orbitSky", "Orbit’s night sky", 60);
  add("Wallpaper", "dawn", "Sunset", 40);
  add("Wallpaper", "reef", "Underwater", 50);
  add("Wallpaper", "sky", "Aurora", 60);
  add("Wallpaper", "city", "Neon city", 80);
  add("Wallpaper", "peaks", "Misty mountains", 50);
  add("Wallpaper", "code", "Digital rain", 60);
  add("Wallpaper", "space", "Starfield", 100);
  add("Wallpaper", "galaxy", "Moving galaxy", 150);
  add("Cursor", "laser", "Neon pointer", 60, "#21efd8");
  add("Cursor", "aqua", "Ocean blue", 20, "#0089d8");
  add("Accent", "lagoon", "Lagoon", 25, "#007669");
  add("Accent", "iris", "Pastel violet", 25, "#7750c5");
  add("Accent", "berry", "Berry", 25, "#ba2567");
  add("Theme", "night", "Dark Explorer", 100);

  const voices = {
    click: [
      "Byte",
      0,
      "Friendly and helpful",
      "Nice work!",
      "Let’s try again.",
      "You did it!",
    ],
    floppy: [
      "Floppy",
      30,
      "Organised and reliable",
      "All filed away!",
      "Let’s check that step.",
      "Another skill saved!",
    ],
    nimbus: [
      "Nimbus",
      40,
      "Calm and encouraging",
      "Smooth work.",
      "Take your time.",
      "Look how far you’ve come!",
    ],
    inky: [
      "Inky",
      40,
      "Creative and curious",
      "Spot on!",
      "Try a different angle.",
      "A masterpiece!",
    ],
    axo: [
      "Axo",
      50,
      "Playful and lively",
      "High five!",
      "One more splash!",
      "That deserves a happy dance!",
    ],
    orbit: [
      "Orbit",
      60,
      "Adventurous explorer",
      "On course!",
      "Let’s get back on track.",
      "You’re a star!",
    ],
    zap: [
      "Zap",
      60,
      "Energetic and competitive",
      "Nailed it!",
      "Ready for another go?",
      "You smashed it!",
    ],
    bug: [
      "Glitch",
      100,
      "Cheeky and mischievous",
      "No bugs here!",
      "Whoops, a little glitch!",
      "You outsmarted me!",
    ],
  };
  for (const [id, [name, price]] of Object.entries(voices))
    if (id !== "inky") add("Assistant", id, name, price);
  add("Assistant", "mint", "Mint Byte", 50);
  add("Assistant", "coral", "Coral Byte", 80);
  add("Assistant", "gold", "Golden Byte", 150);
  add("Accessory", "shades", "Sunglasses", 10);
  add("Accessory", "phones", "Headphones", 20);
  add("Accessory", "grad", "Graduation cap", 25);
  add("Accessory", "crown", "Golden crown", 40);
  add("Accessory", "helmet", "Space helmet", 40);
  add("Accessory", "mage", "Wizard hat", 30);
  add("Accessory", "game", "Gaming headset", 35);

  add("Frame", "pulse", "Electric halo", 50, "#734dfa");
  add("Frame", "goldFrame", "Pure gold", 60, "#d48b00");
  add("Name", "plum", "Plum", 10, "#7631ad");
  add("Name", "jade", "Sea glass", 10, "#006e61");
  add("Sticker", "bolt", "Power up", 15, "#ffbb14");
  add("Sticker", "gem", "Purple gem", 15, "#6146e8");
  add("Banner", "clouds", "Daydream", 30, "#c6eeff");
  add("Banner", "blossom", "Cherry blossom", 30, "#ffd4e5");

  add("Effect", "classic", "Classic confetti", 0, "#6943e9");
  add("Effect", "pixels", "Pixel explosion", 25, "#19bca3");
  add("Effect", "shoot", "Shooting stars", 35, "#ed9914");
  add("Effect", "rainbow", "Rainbow burst", 40, "#e254ab");
  add("Effect", "bubbles", "Bubbles", 30, "#0a9bef");
  add("Effect", "fire", "Fireworks", 50, "#fd6659");
  add("Effect", "glitched", "Glitch effect", 50, "#7449ec");
  add("Effect", "coins", "Coin shower", 75, "#e6a111");
  add("Effect", "cosmos", "Galactic swirl", 100, "#6941ec");
  add("Sound", "arcade", "Retro arcade", 50);
  add("Sound", "chimes", "Gentle chimes", 50);

  // Achievements are derived from graded outcomes, so past pupils qualify too.
  const skill = (index) => [
    index == null ? "Complete your first skill" : "Pass " + catalogue[index][0],
    index == null ? courseCount() > 0 : passedSkill(index),
  ];
  add("Accessory", "pin", "Welcome star", null, null, () => skill(null));
  add("Accessory", "ninja", "Keyboard ninja", null, null, () => skill(2));
  add("Sticker", "folder", "Golden folder", null, "#ffbc21", () => ["Pass OneDrive", passedSkill(4) || passedSkill(3)]);
  ["Bronze", "Silver", "Gold"].forEach((rank, i) => {
    const unlock = () => ["Complete " + tracks[i], certified(i)];
    const colour = ["#b36a39", "#7b89a0", "#e29405"][i];
    add("Frame", "award" + i, rank + " graduate", null, colour, unlock);
    add("Sticker", "medal" + i, rank + " medal", null, colour, unlock);
  });
  const sets = [
    ["Cosmic Explorer", ["orbit", "orbitSky", "helmet", "shoot"], "#d2cdff"],
    ["Ocean Odyssey", ["inky", "reef", "bubbles", "aqua"], "#9ce8f2"],
    ["Neon Arcade", ["zap", "city", "game", "pixels"], "#ffbfec"],
    ["Chill Zone", ["nimbus", "peaks", "iris", "chimes"], "#bdece0"],
    ["Glitch Mode", ["bug", "code", "glitched", "purple"], "#bed2ff"],
    ["Golden Academy", ["gold", "crown", "goldFrame", "coins"], "#ffdb7d"],
  ];
  function owns(item) {
    return (
      !!item &&
      (item.unlock
        ? item.unlock()[1]
        : item.price === 0 || state.owned?.includes(item.id))
    );
  }
  sets.forEach(([name, ids, colour], i) =>
    add("Banner", "set" + i, name, null, colour, () => [
      "Collect the four " + name + " items",
      ids.every((id) => owns(byId.get(id))),
    ]),
  );
  const get = (id) => byId.get(id);
  const active = (item) =>
    item.id ===
    (state.gear?.[item.slot] || (item.slot === "Effect" ? "classic" : null));
  const setupPaid = (item) => state.setups?.includes(item.id);
  const wishes = () =>
    [...new Set(Array.isArray(state.wishes) ? state.wishes : [])]
      .map(get)
      .filter((x) => x && x.price && !owns(x));
  function equip(item, remove = false) {
    if (!owns(item)) return;
    state.gear ??= {};
    if (remove) delete state.gear[item.slot];
    else state.gear[item.slot] = item.id;
  }
  function apply(item, manual = false) {
    if (!owns(item)) return 0;
    equip(item);
    let bonus = 0;
    if (manual && item.category === "Desktop" && !setupPaid(item)) {
      (state.setups ??= []).push(item.id);
      bonus = 5;
      state.bonus = (state.bonus || 0) + bonus;
    }
    return bonus;
  }
  function buy(item) {
    if (!item?.price || coins() < item.price || owns(item)) return false;
    state.spent = (state.spent || 0) + item.price;
    (state.owned ??= []).push(item.id);
    state.wishes = wishes().map((x) => x.id);
    return true;
  }
  return {
    items,
    get,
    categories,
    owns,
    active,
    setupPaid,
    apply,
    buy,
    equip,
    voices,
    sets,
    wishes,
  };
})();
