import { chromium } from "playwright";

const URL = "http://localhost:4173/";
const errors = [];
const log = (...a) => console.log("[smoke]", ...a);

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(String(e)));

const state = (k) => page.evaluate((key) => window.__game.getState()[key], k);
const uiState = (k) => page.evaluate((key) => window.__ui.getState()[key], k);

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

async function clickUntil(candidates, predicate, label, rounds = 4) {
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

async function waitMode(m, timeout = 25000) {
  await page.waitForFunction((mm) => window.__game.getState().appMode === mm, m, { timeout });
  log("mode →", m);
}

async function clickButton(text, timeout = 8000) {
  const btn = page.locator("button", { hasText: text }).first();
  await btn.waitFor({ timeout });
  await btn.click();
}

await page.goto(URL);
await page.waitForFunction(() => window.__game && window.__ui && window.__r3f, null, { timeout: 20000 });

// ---------- loading → onboarding ----------
await waitMode("onboarding", 25000);
for (let i = 0; i < 3; i++) {
  await page.locator(".dialogue-box button").click();
  await page.waitForTimeout(250);
}
await page.locator("input").fill("테스트히어로");
await clickButton("이 이름으로");
await page.locator(".swatch").nth(2).click();
await clickButton("트윈테일");
await clickButton("Neo Racer");
await clickButton("이 모습이 마음에");
for (let i = 0; i < 2; i++) {
  await page.locator(".dialogue-box button").click();
  await page.waitForTimeout(250);
}
await clickButton("히어로로 변신하기");
await waitMode("transform");
await waitMode("base", 20000);
log("onboarding complete; heroName =", await state("heroName"));

// ---------- prizmi maintenance ----------
await clickUntil(
  [[-2.7, 0.3, 1.55], [-2.7, 0.15, 1.5], [-2.75, 0.55, 1.2]],
  async () => (await uiState("maintenancePhase")) !== "idle",
  "charging bed hotspot",
);
log("maintenance started");
await page.waitForFunction(() => window.__ui.getState().maintenancePhase === "points", null, { timeout: 12000 });
const MPOINTS = [[-3.2, 0.9, 1.9], [-2.6, 1.15, 2.0], [-2.1, 0.85, 1.8]];
for (let i = 0; i < 3; i++) {
  await clickUntil(
    [MPOINTS[i]],
    async () =>
      (await uiState("maintenancePointsDone")) > i ||
      (await uiState("maintenancePhase")) === "done" ||
      (await uiState("maintenancePhase")) === "idle",
    `maintenance point ${i}`,
  );
}
await page.waitForFunction(() => window.__game.getState().prizmiConfig.maintenanceDate !== null, null, { timeout: 8000 });
log("maintenanceDate =", await page.evaluate(() => window.__game.getState().prizmiConfig.maintenanceDate));
await page.waitForTimeout(3200); // camera returns to base shot

// ---------- briefing via console hotspot ----------
await clickUntil(
  [[2.6, 0.4, -1.95], [2.6, 0.75, -1.85], [2.55, 1.5, -2.05], [2.6, 0.95, -2.05]],
  async () => (await state("appMode")) === "briefing",
  "communication console hotspot",
);
log("mode → briefing");
for (let i = 0; i < 2; i++) {
  await page.locator(".dialogue-box button").click();
  await page.waitForTimeout(250);
}
await clickButton("변신하고 출동");
await waitMode("transform");
await waitMode("mission", 25000);
const pointsBefore = await state("prismPoints");
await page.waitForTimeout(1800);

const objective = await page.evaluate(() => document.querySelector(".mission-objective")?.textContent ?? "");
log("mission objective:", objective);

const M = 40;
if (objective.includes("노드")) {
  const NODES = [[-2.2, 0.75, 0.6], [0.2, 1.15, -0.2], [2.1, 0.85, 0.8]];
  for (let i = 0; i < 3; i++) {
    await clickUntil(
      [[M + NODES[i][0], NODES[i][1], NODES[i][2]]],
      async () => {
        const t = await page.evaluate(() => document.querySelector(".mission-objective")?.textContent ?? "");
        return t.includes(`(${i + 1}/3)`) || t.includes("케이지") || t.includes("모노토끼를 터치");
      },
      `prism node ${i + 1}`,
    );
    await page.waitForTimeout(300);
  }
} else if (objective.includes("스캔") || objective.includes("바이러스")) {
  const shards = [[-2.3, 0.15, 0.9], [-0.6, 0.95, -1.6], [1.1, 0.12, 1.8], [2.4, 0.5, -0.8], [0.2, 0.35, 0.4]];
  for (let i = 0; i < shards.length; i++) {
    const s = shards[i];
    const [fx, fy] = await screenPos(M + s[0], 0, s[2]);
    await page.mouse.move(fx, fy, { steps: 8 });
    await page.waitForTimeout(800);
    await clickUntil(
      [[M + s[0], s[1], s[2]]],
      async () => {
        const t = await page.evaluate(() => document.querySelector(".mission-objective")?.textContent ?? "");
        return t.includes(`(${i + 1}/5)`) || t.includes("제거 완료") || t.includes("모노토끼를 터치");
      },
      `virus shard ${i + 1}`,
    );
  }
} else {
  const [px, py] = await screenPos(M + 0, 0.22, 0.4);
  for (let i = 0; i < 200; i++) {
    await page.mouse.click(px, py);
    await page.waitForTimeout(130);
    const t = await page.evaluate(() => document.querySelector(".mission-objective")?.textContent ?? "");
    if (t.includes("오염이 걷혀") || t.includes("모노토끼를 터치")) break;
  }
}

await page.waitForFunction(
  () => document.querySelector(".mission-objective")?.textContent?.includes("모노토끼를 터치"),
  null,
  { timeout: 25000 },
);
log("purify phase reached");
await clickUntil(
  [[M, 0.9, -1.4], [M, 0.6, -1.4], [M, 1.1, -1.35]],
  async () => {
    const t = await page.evaluate(() => document.querySelector(".mission-objective")?.textContent ?? "");
    return t.includes("정화 중") || t.includes("구조 성공");
  },
  "monorabbit purify tap",
);
await waitMode("result", 30000);
const pointsAfterMission = await state("prismPoints");
log("mission reward:", pointsAfterMission - pointsBefore);

for (let i = 0; i < 4; i++) {
  await page.locator(".dialogue-box button").click();
  await page.waitForTimeout(350);
}
await clickButton("프리즈미에게 어떻게");
for (let i = 0; i < 2; i++) {
  await page.locator(".dialogue-box button").click();
  await page.waitForTimeout(350);
}
await clickButton("기지로 귀환");
await waitMode("base");
log("clues:", await state("discoveredClues"));
await page.waitForTimeout(2600);

// ---------- craft via fabricator hotspot ----------
await clickUntil(
  [[3.1, 0.5, 0.7], [3.1, 0.95, 0.7], [3.05, 0.3, 1.0]],
  async () => (await state("appMode")) === "craft",
  "fabricator hotspot",
);
log("mode → craft");
await page.locator("button", { hasText: /^제작$/ }).first().click();
await page.waitForTimeout(3700);
const equipBtn = page.locator("button", { hasText: "즉시 장착" });
if (await equipBtn.count()) await equipBtn.click();
log("inventory:", await state("inventory"));
await clickButton("기지로 돌아가기");
await waitMode("base");

// ---------- connect + sync ----------
await page.locator(".nav-item", { hasText: "커넥트" }).click();
await waitMode("connect");
await page.locator("button", { hasText: "방문" }).first().click();
await page.waitForTimeout(1600);
const beforeSync = await state("prismPoints");
await clickButton("프리즈미 동기화");
await page.waitForFunction((b) => window.__game.getState().prismPoints === b + 30, beforeSync, { timeout: 15000 });
log("sync reward OK; syncedBasesToday =", await state("syncedBasesToday"));
await clickButton("돌아가기");
await clickButton("기지로 돌아가기");
await waitMode("base");
await page.waitForTimeout(2000);

// ---------- archive via memory shelf ----------
await clickUntil(
  [[-1.35, 1.2, -3.33], [-1.35, 1.0, -3.3], [-1.0, 1.45, -3.35]],
  async () => (await state("appMode")) === "archive",
  "memory shelf hotspot",
);
log("mode → archive");
const clueButtons = await page.locator(".clue-item:not(.locked)").count();
log("readable clues:", clueButtons);
if (clueButtons > 0) {
  await page.locator(".clue-item:not(.locked)").first().click();
  await clickButton("기록 닫기");
}
await clickButton("기지로 돌아가기");
await waitMode("base");

// ---------- customize ----------
await page.locator(".nav-item", { hasText: "꾸미기" }).click();
await waitMode("customize");
await clickButton("색상");
await page.locator(".swatch").nth(3).click();
await clickButton("적용");
await waitMode("base");

// ---------- persistence ----------
await page.reload();
await page.waitForFunction(() => window.__game && window.__r3f, null, { timeout: 20000 });
await waitMode("base", 25000);
const persisted = await page.evaluate(() => {
  const s = window.__game.getState();
  return {
    heroName: s.heroName,
    onboardingComplete: s.onboardingComplete,
    prismPoints: s.prismPoints,
    inventory: s.inventory,
    clues: s.discoveredClues,
    synced: s.syncedBasesToday,
    maintained: s.prizmiConfig.maintenanceDate,
    angel: s.angelAffinity,
    calamity: s.calamityAffinity,
  };
});
log("persisted after reload:", JSON.stringify(persisted));

const realErrors = errors.filter((e) => !e.includes("favicon"));
log("console errors:", realErrors.length ? realErrors : "none");
await browser.close();
if (realErrors.length > 0) {
  console.log("SMOKE RESULT: FAIL (console errors)");
  process.exit(1);
}
console.log("SMOKE RESULT: PASS");
