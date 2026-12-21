// Validate the worker's setup paths without issuing a live credential.
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { test } = require("node:test");
const origin = "https://example.test";
const source = "kkieren999/Ctrl-Academy-Progress";
const fakeToken = "github_pat_" + crypto.randomBytes(32).toString("hex");

async function connect(scenario) {
  const worker = (await import("../_sync/worker.mjs")).default;
  const testEnv = {
    SYNC_KEY: crypto.randomBytes(32).toString("hex"),
    DB: {
      prepare() {
        return {
          bind(cipher, digest) {
            assert(!cipher.includes(fakeToken));
            assert.equal(digest.length, 64);
            return {
              async run() {
                if (scenario === "STORAGE") throw Error(fakeToken);
              },
            };
          },
        };
      },
    },
  };
  const original = global.fetch,
    warn = console.warn;
  const logs = [];
  let writes = 0;
  console.warn = (...args) => logs.push(args);
  global.fetch = async (url, opts) => {
    const status = (code) =>
      Response.json({ message: fakeToken }, { status: code });
    assert.equal(opts.headers.Authorization, "Bearer " + fakeToken);
    if (scenario === "UPSTREAM") throw new Error(fakeToken);
    if (scenario === "BUSY") return status(429);
    if (scenario === "SIGN_IN") return status(401);
    if (url === "https://api.github.com/user")
      return Response.json({
        login: scenario === "OWNER" ? "another-account" : "kkieren999",
      });
    if (url.endsWith("/" + source)) {
      if (scenario === "REPO_ACCESS") return status(404);
      return Response.json({
        full_name: source,
        private: scenario !== "PRIVATE",
        archived: scenario === "ARCHIVED",
        size: 0,
      });
    }
    assert(url.endsWith("/contents/progress/README.md"));
    if (!opts.body)
      return status(
        scenario === "READ" ? 403 : scenario === "EMPTY" ? 409 : 404,
      );
    writes++;
    if (scenario === "WRITE") return status(403);
    if (scenario === "BRANCH") return status(422);
    return Response.json({ content: { sha: "1".repeat(40) } });
  };
  try {
    const r = await worker.fetch(
      new Request(origin + "/connect", {
        method: "POST",
        headers: { origin, "Content-Type": "application/json" },
        body: JSON.stringify({
          token: scenario === "FORMAT" ? "invalid" : fakeToken,
        }),
      }),
      testEnv,
    );
    const result = await r.json();
    assert(!JSON.stringify([result, logs]).includes(fakeToken));
    if (scenario === "EMPTY") {
      assert(r.ok);
      assert.equal(writes, 1);
      assert.match(result.pairing, /^[0-9a-f]{64}$/);
    } else {
      assert(!r.ok);
      assert.equal(result.code, scenario);
      assert(result.message);
      if (!["WRITE", "BRANCH", "STORAGE"].includes(scenario))
        assert.equal(writes, 0);
    }
  } finally {
    global.fetch = original;
    console.warn = warn;
  }
}
for (const scenario of [
  "FORMAT",
  "SIGN_IN",
  "OWNER",
  "REPO_ACCESS",
  "PRIVATE",
  "ARCHIVED",
  "READ",
  "WRITE",
  "BRANCH",
  "BUSY",
  "UPSTREAM",
  "STORAGE",
  "EMPTY",
]) {
  test("Class setup handles " + scenario, () => connect(scenario));
}
