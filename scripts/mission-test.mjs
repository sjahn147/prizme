import { chromium } from "playwright";

const fakeDate = process.argv[2]; // e.g. 2026-07-13
if (!fakeDate) throw new Error("usage: node mission-test.mjs YYYY-MM-DD");
const errors = [];
const log = (...a) => console.log(`[mission ${fakeDate}]`, ...a);

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(String(e)));

await page.addInitScript(
  ([dateStr]) => {
    // freeze "today" so the daily seed picks the mission under test
    const RealDate = Date;
    const fixed = new RealDate(`${dateStr}T12:00:00`);
    // @ts-expect-error test shim
    window.Date = class extends RealDate {
      constructor(...args) {
        if (args.length === 0) super(fixed.getTime());
        else super(...args);
      }
      static now() {
        return fixed.getTime();
      }
    };
    // pre-seed a completed-onboarding save to jump straight to the base
    localStorage.setItem(
      "prizmi-connect-save-v1",
      JSON.stringify({
        version: 1,
        heroName: "미션테스터",
        onboardingComplete: true,
        calamityIntroSeen: true,
        prismPoints: 120,
      }),
    );
    localStorage.setItem("prizmi-connect-transform-seen", "1");
  },
  [fakeDate],
);

const state = (k) => page.evaluate((key) => window.__game.getState()[key], k);

async function screenPos(x, y, z) {
  return page.evaluate(([wx, wy, wz]) => {
    const st = window.__r3f;
    const cam = st.camera;
    const V = cam.position.constructor;
    const v = new V(wx, wy, wz);
    v.project(cam);
    const rect = st.gl.domElement.getBoundingClientRect();
    return [rect.left + ((v.x + 1) / 2) * rect.width, rect.top + ((1 - v.y) / 2) * rect.height];
  }, [x, y, z]);
}

async function clickWorld(x, y, z, jx = 0, jy = 0) {
  const [px, py] = await screenPos(x, y, z);
  await page.mouse.click(px + jx, py + jy);
}

async function clickUntil(candidates, predicate, label, rounds = 5) {
  for (let r = 0; r < rounds; r++) {
    for (const c of candidates) {
      for (const [jx, jy] of [[0, 0], [6, -6], [-6, 6], [0, -12]]) {
        await clickWorld(c[0], c[1], c[2], jx, jy);
        await page.waitForTimeout(260);
        if (await predicate()) return true;
      }
    }
  }
  throw new Error(`clickUntil failed: ${label}`);
}

async function waitMode(m, timeout = 30000) {
  await page.waitForFunction((mm) => window.__game.getState().appMode === mm, m, { timeout });
  log("mode →", m);
}

const objText = () => page.evaluate(() => document.querySelector(".mission-objective")?.textContent ?? "");

await page.goto("http://localhost:4173/");
await page.waitForFunction(() => window.__game && window.__r3f, null, { timeout: 20000 });
await waitMode("base");

// launch mission via bottom nav
await page.locator(".nav-item", { hasText: "미션" }).click();
await waitMode("briefing");
for (let i = 0; i < 2; i++) {
  await page.locator(".dialogue-box button").click();
  await page.waitForTimeout(250);
}
await page.locator("button", { hasText: "변신하고 출동" }).click();
await waitMode("transform");
// use the skip button to keep the test fast
await page.locator("button", { hasText: "스킵" }).click().catch(() => {});
await waitMode("mission");
const before = await state("prismPoints");
await page.waitForTimeout(1800);
const objective = await objText();
log("objective:", objective);

const M = 40;
if (objective.includes("스캔") || objective.includes("바이러스")) {
  const shards = [[-2.3, 0.15, 0.9], [-0.6, 0.95, -1.6], [1.1, 0.12, 1.8], [2.4, 0.5, -0.8], [0.2, 0.35, 0.4]];
  for (let i = 0; i < shards.length; i++) {
    const s = shards[i];
    const [fx, fy] = await screenPos(M + s[0], 0, s[2]);
    await page.mouse.move(fx, fy, { steps: 8 });
    await page.waitForTimeout(800);
    await clickUntil(
      [[M + s[0], s[1], s[2]]],
      async () => {
        const t = await objText();
        return t.includes(`(${i + 1}/5)`) || t.includes("제거 완료") || t.includes("모노토끼를 터치");
      },
      `virus shard ${i + 1}`,
    );
    log(`shard ${i + 1} cleared`);
  }
} else if (objective.includes("펄스")) {
  const [px, py] = await screenPos(M + 0, 0.22, 0.4);
  let done = false;
  for (let i = 0; i < 250 && !done; i++) {
    await page.mouse.click(px, py);
    await page.waitForTimeout(120);
    const t = await objText();
    if (t.includes("(1/3)") || t.includes("(2/3)")) {
      if (i % 10 === 0) log("progress:", t);
    }
    if (t.includes("오염이 걷혀") || t.includes("모노토끼를 터치")) done = true;
  }
  if (!done) throw new Error("pulse timing never completed");
  log("3 pulses hit");
} else {
  throw new Error(`unexpected mission for ${fakeDate}: ${objective}`);
}

await page.waitForFunction(
  () => document.querySelector(".mission-objective")?.textContent?.includes("모노토끼를 터치"),
  null,
  { timeout: 25000 },
);
await clickUntil(
  [[M, 0.9, -1.4], [M, 0.6, -1.4], [M, 1.1, -1.35]],
  async () => {
    const t = await objText();
    return t.includes("정화 중") || t.includes("구조 성공");
  },
  "monorabbit purify tap",
);
await waitMode("result", 30000);
log("reward:", (await state("prismPoints")) - before);

// calamityIntroSeen pre-seeded → praise dialogue then straight to card
for (let i = 0; i < 2; i++) {
  await page.locator(".dialogue-box button").click();
  await page.waitForTimeout(350);
}
await page.locator("button", { hasText: "기지로 귀환" }).click();
await waitMode("base");
log("clues:", await state("discoveredClues"));

const realErrors = errors.filter((e) => !e.includes("favicon"));
log("console errors:", realErrors.length ? realErrors : "none");
await browser.close();
if (realErrors.length > 0) {
  console.log("MISSION RESULT: FAIL");
  process.exit(1);
}
console.log("MISSION RESULT: PASS");
