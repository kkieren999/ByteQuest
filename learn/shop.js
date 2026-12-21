// One dialog keeps the current task, scroll position and keyboard focus intact.
function shop(personalise = false, goal = null) {
  if (demo || dialog.open) return;
  const { items, get, owns, active, wishes, sets } = rewardBook;
  let category = "All items",
    affordable = false,
    view = "shop",
    selected = null,
    scroll = 0;
  const tabs = {
    "All items": "LayoutGrid",
    Desktop: "Monitor",
    Buddies: "Users",
    Accessories: "GraduationCap",
    Profile: "CircleUserRound",
    Celebrations: "Sparkles",
  };
  const btn = (action, text, cls = "", attr = "") =>
    `<button class="${cls}" data-action="${action}" ${attr}>${text}</button>`;
  const price = (n) => `<span class="rsPrice">${coin} ${n}</span>`;
  const root = document.createElement("div");
  root.id = "rewardStore";
  menu.hidden = true;
  dialog.classList.remove("edgeDialog");
  dialog.replaceChildren(root);
  dialog.setAttribute("aria-label", "Rewards shop");
  dialog.addEventListener(
    "close",
    function cleanup() {
      dialog.removeAttribute("aria-label");
      root.remove();
      dialog.removeEventListener("cancel", cancel);
    },
    { once: true },
  );
  dialog.addEventListener("cancel", cancel);
  function cancel(e) {
    if (!root.isConnected) return;
    if (setup || selected || view !== "shop") {
      e.preventDefault();
      back();
    }
  }
  let setup = null;
  function back() {
    if (setup) {
      if (setup.escape()) return;
      setup = null;
      if (selected) return detail(selected);
      if (personalise) return dialog.close();
    }
    if (selected) {
      const id = selected.id;
      selected = null;
      list();
      dialog.scrollTop = scroll;
      root.querySelector(`[data-item="${id}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (view !== "shop") {
      change("shop");
      return;
    }
    dialog.close();
  }
  const titleBar = () => `<div class="rsTop"><div class="rsWidth rsLine">
 ${btn("home", '<img class="logo bqMascot" src="assets/mascots/click.png" alt=""><span class="bqWord">Byte<span>Quest</span></span>', "rsLogo bqBrand", 'aria-label="ByteQuest home"')}
 <div class="rsLinks">${
   $("main").hidden
     ? [
         ["home", "House", "Quest Hub"],
         ["skills", "BookOpen", "Missions"],
         ["awards", "Trophy", "Achievements"],
         ["pc", "Monitor", "Sandbox"],
       ]
         .map(([id, ic, t]) => btn(id, icon(ic, 17) + t))
         .join("")
     : btn("exit", icon("ArrowLeft") + "Return to practice")
 }
 ${btn("shop", icon("Gift", 17) + "ByteShop", "rsCurrent")}</div>
 <div class="rsRow"><span class="rsWallet">${coin} ${coins()} coins</span>${btn("owned", avatar(state.avatar), "rsAvatar", 'aria-label="View my collection"')}${btn("exit", icon("X", 20), "rsExit", 'aria-label="Close shop"')}</div></div></div>`;
  function hero() {
    const item = get("orbitSky");
    return `<section class="rsHero">
 <svg class="rsLandscape" viewBox="0 0 1040 252" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
 ${Array.from({ length: 91 }, (_, i) => `<circle fill="white" opacity="${0.2 + (0.7 * (i % 11)) / 11}" cx="${425 + ((i * 139.2) % 609)}" cy="${(i * 42.97) % 233}" r="${0.5 + (1.3 * (i % 7)) / 7}"/>`).join("")}
 <path d="M436 252Q561 142 731 215T1040 116V252" fill="#baa1ff" opacity=".64"/><path d="M478 252Q568 192 713 219T1040 175V252" fill="#7660eb"/><path d="M500 252Q573 199 716 233T1040 192V252" fill="#40349a"/><path d="M680 252Q819 246 890 213T1040 193V252" fill="#201952"/>
 <circle cx="575" cy="93" r="19" fill="#ac98ff"/><path d="M559 83a19 19 0 1 0 34 16Q564 107 559 83" fill="#8967fa"/>
 <g fill="#ffd45d"><path id="rsStar" d="M0 -17 Q2 -2 14 0 Q2 2 0 17 Q-2 2 -14 0 Q-2 -2 0 -17" transform="translate(643 45)"/><use href="#rsStar" x="330" y="95"/><use href="#rsStar" x="-41" y="115"/></g></svg>
 <div class="rsSwirl"></div>${mascot("orbit", "rsOrbit")}
 <div class="rsTag">${icon("Sparkles")}Featured wallpaper</div><h2>${item.name}</h2><p>Give your Windows desktop a view of the stars.</p>
 <div class="rsRow">${btn("open:orbitSky", icon("Eye") + "Try on desktop", "rsWhite")}${owns(item) ? "Owned" : price(item.price) + " coins"}</div></section>`;
  }
  const card = (x) => {
    const has = owns(x),
      wish = wishes().includes(x);
    const cost = has
      ? active(x)
        ? "In use"
        : x.price === 0
          ? "Free"
          : "Owned"
      : x.unlock
        ? icon("Lock", 15) + " Earn"
        : price(x.price);
    return btn(
      "open:" + x.id,
      `<span class="rsPic" data-slot="${x.slot}">${rewardArt.art(x)}${wish ? '<span class="rsSaved">' + icon("Star") + "</span>" : ""}</span>
 <span class="rsInfo"><small>${x.label}</small><span class="rsLine"><b>${x.name}</b><span class="rsStatus">${cost}</span></span></span>`,
      "rsCard " + (active(x) ? "wearing" : ""),
      `data-item="${x.id}"`,
    );
  };
  function collections() {
    return sets
      .map(([title, ids], i) => {
        const list = ids.map(get),
          banner = get("set" + i),
          n = list.filter(owns).length;
        return `<section class="rsGroup"><div class="rsLine"><h2>${title} · ${n}/4</h2>${btn("open:" + banner.id, icon(n === 4 ? "CheckCircle2" : "Lock", 17) + (n === 4 ? "Background unlocked" : "Bonus background"), "rsText")}</div><div class="rsGrid">${list.map(card).join("")}</div></section>`;
      })
      .join("");
  }
  function list(focus) {
    const all = view === "shop",
      owned = view === "owned",
      groups = view === "sets",
      saved = wishes();
    let filtered = owned
      ? items.filter(owns)
      : view === "wishes"
        ? saved
        : items;
    if (category !== "All items")
      filtered = filtered.filter((x) => x.category === category);
    if (affordable)
      filtered = filtered.filter(
        (x) => !owns(x) && x.price && x.price <= coins(),
      );
    root.innerHTML =
      titleBar() +
      `<div class="rsWidth rsBody">
 <div class="rsLine rsTitle"><h1>${all ? "ByteShop" : owned ? "My collection" : groups ? "Themed sets" : "Wishlist"}</h1><div class="rsRow">
 ${all ? btn("owned", icon("FolderOpen") + "My collection", "rsWhite") : btn("shop", icon("ArrowLeft") + "Shop", "rsWhite")}
 </div></div>
 ${all && category === "All items" && !affordable ? hero() : ""}
 ${
   !all
     ? `<div class="rsRow rsSub">${[
         ["owned", "My items", "CheckCircle2"],
         ["wishes", "Wishlist · " + saved.length, "Star"],
         ["sets", "Themed sets", "LayoutGrid"],
       ]
         .map(([k, n, i]) => btn(k, icon(i) + n, k === view ? "rsActive" : ""))
         .join("")}</div>`
     : ""
 }
 ${
   groups
     ? "<p>Collect each set of four to unlock its exclusive profile background.</p>" +
       collections()
     : `${
         all || owned
           ? `<div class="rsTabs rsLine"><div class="rsRow">${Object.entries(
               tabs,
             )
               .map(([k, v]) =>
                 btn(
                   "tab:" + k,
                   icon(v, 17) + k,
                   k === category ? "rsActive" : "",
                   `aria-pressed="${k === category}"`,
                 ),
               )
               .join(
                 "",
               )}</div>${all ? btn("afford", '<span class="rsSwitch"></span>Only what I can afford', "rsFilter", `role="switch" aria-checked="${affordable}"`) : ""}</div>`
           : ""
       }
 ${
   all && category === "All items" && !affordable
     ? `<div class="rsGrid">${filtered.slice(0, 4).map(card).join("")}</div>
 <div class="rsLine rsStrip"><span>Preview for free. Spending coins keeps your XP.</span><div class="rsRow">${btn("wishes", icon("Star", 16) + "Wishlist · " + saved.length, "rsText")}${btn("sets", icon("LayoutGrid", 16) + "Themed sets", "rsText")}</div></div>`
     : ""
 }
 ${view === "wishes" && saved.length ? "<p>Your first wish appears on Home. Open any wish to make it your goal.</p>" : ""}
 ${
   filtered.length
     ? `<div class="rsGrid">${filtered
         .slice(all && category === "All items" && !affordable ? 4 : 0)
         .map(card)
         .join("")}</div>`
     : `<div class="rsEmpty">${mascot("nimbus")}<h2>${affordable ? "Nothing in your budget here yet" : owned ? "No items here yet" : "Your wishlist is empty"}</h2>
 <p>${affordable ? "Earn 20 coins for each new skill you pass." : owned ? "Browse this category or explore a themed set." : "Preview a reward and select Add to wishlist."}</p>${btn("shop", "Browse all rewards", "rsPrimary")}</div>`
 }`
 }
 <p data-shop-save class="rsFoot" role="status">${practice.statusText()}</p></div>`;
    if (focus)
      root
        .querySelector(`[data-action="${focus}"]`)
        ?.focus({ preventScroll: true });
  }
  function change(to) {
    selected = null;
    view = to;
    category = "All items";
    affordable = false;
    list();
    dialog.scrollTop = 0;
  }
  function detail(x, message = "") {
    selected = x;
    const has = owns(x),
      owned = has && active(x),
      desktop = x.category === "Desktop",
      wish = wishes().includes(x),
      left = x.price - coins();
    const gear = { ...state.gear, [x.slot]: x.id };
    const preview = desktop
      ? pcSample(gear, x)
      : x.category === "Profile"
        ? rewardArt.profile(gear)
        : x.category === "Buddies" || x.category === "Accessories"
          ? rewardArt.buddy("click", gear)
          : rewardArt.art(x);
    const note =
      {
        Wallpaper: "See it on the desktop behind your windows.",
        Accent:
          "Changes the highlight colour in File Explorer and the taskbar.",
        Theme: "Changes File Explorer to dark mode.",
        Cursor: "Move your mouse over the desktop to try this pointer.",
        Assistant:
          rewardBook.voices[rewardArt.companion(gear)][2] +
          ". Your buddy joins you on Home and during practice.",
        Accessory: "Wear this on any study buddy.",
        Sound:
          state.muted || state.volume === 0
            ? "Sound is off. Turn it on in Settings to listen."
            : "Plays when you get a step right.",
        Effect: motion()
          ? "Celebrate correct answers and completed skills."
          : "Animations are off while reduced motion is enabled.",
      }[x.slot] || "Personalise your profile on Home and Achievements.";
    const isEffect = x.slot === "Effect",
      isSound = x.slot === "Sound";
    root.innerHTML =
      titleBar() +
      `<div class="rsWidth rsBody">
 ${btn("back", icon("ArrowLeft") + (view === "shop" ? "ByteShop" : "Back"), "rsText rsBack")}
 <div class="rsDetail">
 <div class="rsSample" data-slot="${x.slot}">${preview}${x.slot === "Cursor" ? `<div class="rsPointer">${rewardArt.art(x)}</div>` : ""}</div>
 <div class="rsCopy"><small>${x.label} · ${x.unlock ? (has ? "Earned reward" : "Unlock with progress") : x.price === 0 ? "Free" : x.price <= 20 ? "Standard" : x.price <= 50 ? "Special" : x.price <= 100 ? "Premium" : "Ultimate"}</small><h1>${x.name}</h1>
 ${message ? `<p role="status" class="rsGood">${icon("CheckCircle2")} ${message}</p>` : ""}
 <p>${note}</p>
 ${isEffect || isSound ? btn("preview", icon(isSound ? "Volume2" : "Play", 16) + (isSound ? "Play sound" : "Replay celebration"), "rsText") : ""}
 ${x.unlock ? `<p>${icon(has ? "CheckCircle2" : "Lock", 17)} ${x.unlock()[0]}</p>` : ""}
 <div class="rsOptions">
 ${
   has
     ? `${desktop ? btn("setup", icon("Monitor") + "Set it up myself" + (rewardBook.setupPaid(x) ? "" : " · +5 coins"), "rsPrimary") : ""}
 ${!owned ? btn("equip", desktop ? "Apply for me" : "Equip", desktop ? "rsWhite" : "rsPrimary") : x.id === "classic" ? "<b>In use</b>" : btn("remove", "Unequip", "rsWhite")}
 ${desktop && !rewardBook.setupPaid(x) ? "<small>Earn the bonus once by changing this setting in the Windows simulator.</small>" : ""}`
     : x.unlock
       ? x.id.startsWith("set")
         ? btn("sets", "View themed sets", "rsWhite")
         : btn("skills", "View skills", "rsWhite")
       : `<div class="rsLine"><strong>${price(x.price)} coins</strong><span>${left > 0 ? left + " more needed" : coins() - x.price + " left after purchase"}</span></div>
 ${btn("buy", "Buy for " + x.price + " coins", "rsPrimary", left > 0 ? "disabled" : "")}
 ${btn("wish", icon("Star") + (wish ? "Remove from wishlist" : "Add to wishlist"), "rsWhite")}
 ${wish && wishes()[0] !== x ? btn("goal", "Make this my goal", "rsText") : ""}
 <small>${desktop ? "Choose automatic or hands-on setup after purchase." : "Choose when to equip it."} Your XP stays the same.</small>`
 }
 </div></div></div><p data-shop-save class="rsFoot">${practice.statusText()}</p></div>`;
    dialog.scrollTop = 0;
    if (desktop) rewardArt.stylePC(root.querySelector(".psDesk"), gear);
    if (isEffect) playEffect(root.querySelector(".rsSample"), x.id);
    if (message) root.querySelector(".rsGood").setAttribute("tabindex", "-1");
    const target = root.querySelector(".rsGood") || root.querySelector("h1");
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  function launchSetup() {
    setup = windowsSetup(
      root,
      selected,
      (item, bonus) => {
        setup = null;
        refreshRewards();
        chime("purchase");
        if (personalise) {
          dialog.close();
          if (bonus) success("Set up " + item.name + " · +5 coins", true);
          return;
        }
        detail(item, "Applied in Windows!" + (bonus ? " +5 coins" : ""));
        playEffect(root.querySelector(".rsSample"), "pop", 20);
      },
      () => {
        setup = null;
        if (personalise) dialog.close();
        else detail(selected);
      },
    );
    dialog.scrollTop = 0;
  }
  root.onclick = (e) => {
    if (setup) return;
    const action = e.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    const [a, id] = action.split(":"),
      x = selected;
    if (a === "exit") return dialog.close();
    if (a === "back") return back();
    if (["home", "awards", "skills", "pc"].includes(a)) {
      dialog.close();
      return academy.home(a);
    }
    if (["owned", "sets", "wishes", "shop"].includes(a)) return change(a);
    if (a === "open") {
      scroll = dialog.scrollTop;
      return detail(get(id));
    }
    if (a === "tab" || a === "afford") {
      if (a === "tab") category = id;
      else affordable = !affordable;
      list(action);
      dialog.scrollTop = 0;
      return;
    }
    if (!x) return;
    if (a === "preview")
      return x.slot === "Sound"
        ? chime(x.id)
        : playEffect(root.querySelector(".rsSample"), x.id);
    if (a === "setup" && owns(x)) return launchSetup();
    if (a === "buy") {
      const locked = items.filter((it) => it.id.startsWith("set") && !owns(it));
      if (!rewardBook.buy(x)) return;
      refreshRewards();
      chime("purchase");
      const unlocked = locked.find(owns);
      detail(
        x,
        "Added to your collection!" +
          (unlocked ? " " + unlocked.name + " background unlocked." : ""),
      );
      playEffect(root.querySelector(".rsSample"), "pop");
      animateIn(root.querySelector(".rsGood"), "unlock");
      return;
    }
    if (a === "wish" || a === "goal") {
      const saved = wishes(),
        remove = a === "wish" && saved.includes(x);
      const other = saved.filter((y) => y !== x);
      state.wishes = (
        remove ? other : a === "goal" ? [x, ...other] : [...other, x]
      ).map((y) => y.id);
      refreshRewards();
      return detail(
        x,
        remove
          ? "Removed from wishlist."
          : wishes()[0] === x
            ? "This is your goal on Home."
            : "Added to wishlist.",
      );
    }
    if (a === "equip" || a === "remove") {
      rewardBook.equip(x, a === "remove");
      refreshRewards();
      chime("tap");
      detail(x, a === "remove" ? "Unequipped." : "In use.");
    }
  };
  if (personalise) launchSetup();
  else if (goal && get(goal)) detail(get(goal));
  else list();
  dialog.showModal();
}
