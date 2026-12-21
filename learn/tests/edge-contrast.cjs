// Regression: the Edge new-tab tiles must never inherit white text from the
// school portal's blue action buttons. Check both windows and split-screen.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");

const offline = !!process.env.STANDALONE;
const url = offline
  ? "http://localhost/Ctrl-Academy.html"
  : process.env.URL || "http://localhost:3000/";
function luminance(css) {
  const rgb = css.match(/\d+(?:\.\d+)?/g).slice(0, 3).map(Number);
  const linear = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
function contrast(fg, bg) {
  const a = luminance(fg), b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
async function assertTiles(p, selector) {
  const tiles = p.locator(selector + " .webLinks button");
  await tiles.first().waitFor({ state: "visible" });
  const styles = await tiles.evaluateAll((nodes) =>
    nodes.map((n) => {
      const s = getComputedStyle(n);
      return { label: n.textContent.trim(), fg: s.color, bg: s.backgroundColor };
    })
  );
  assert.ok(styles.length >= 11, "Expected all practice page links");
  for (const { label, fg, bg } of styles)
    assert.ok(contrast(fg, bg) >= 4.5, label + ": " + fg + " on " + bg);
  const first = tiles.first();
  await first.hover();
  const hover = await first.evaluate((n) => {
    const s = getComputedStyle(n);
    return [s.color, s.backgroundColor];
  });
  assert.ok(contrast(...hover) >= 4.5, "Hover contrast");
  await first.focus();
  const focus = await first.evaluate((n) => {
    const s = getComputedStyle(n);
    return [s.color, s.backgroundColor];
  });
  assert.ok(contrast(...focus) >= 4.5, "Focus contrast");
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 720 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    if (offline) {
      await p.route(url, (r) => r.fulfill({
        path: path.resolve(__dirname, "../Ctrl-Academy.html"),
        contentType: "text/html; charset=utf-8",
      }));
      await p.context().setOffline(true);
    }
    await p.goto(url);
    await p.locator(".acNav button:last-child").click();
    await p.locator("#skipScreen").click();
    await p.locator('#tasks [title="Microsoft Edge"]').click();
    await p.locator("#browser .webPlus").click();
    await assertTiles(p, "#browser");
    await p.locator("#browser .webActions").click();
    await p.locator('#menu [title="Move to new window"]').click();
    await assertTiles(p, "#edgeOther");
    await p.emulateMedia({ colorScheme: "dark" });
    await assertTiles(p, "#edgeOther");
    await p.locator("#edgeOther .webPlus").click();
    await p.locator("#edgeOther .webSplit").click();
    await p.locator('#menu [title="New tab"]').click();
    await assertTiles(p, "#edgeOther .webPair");
    await p.locator('#edgeOther .webPair [data-link="reef"]').first().click();
    await p.locator("#edgeOther .webArticle").waitFor({ state: "visible" });
    assert.deepEqual(errors, []);
    console.log("Edge tile contrast, hover, focus, second window, split screen and link navigation passed.");
  } finally {
    await browser.close();
  }
})();
