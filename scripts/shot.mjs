import { chromium } from "playwright";

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome" });
const dir = "/tmp/claude-0/-home-user-prizme/725331e7-a61e-5dd9-bace-9e5ca23d648f/scratchpad";

// desktop base
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.addInitScript(() => {
  localStorage.setItem(
    "prizmi-connect-save-v1",
    JSON.stringify({ version: 1, heroName: "스크린샷", onboardingComplete: true, calamityIntroSeen: true, prismPoints: 300 }),
  );
  localStorage.setItem("prizmi-connect-transform-seen", "1");
});
await page.goto("http://localhost:4173/");
await page.waitForFunction(() => window.__game?.getState().appMode === "base", null, { timeout: 25000 });
await page.waitForTimeout(3500);
await page.screenshot({ path: `${dir}/base.png` });

// customize
await page.locator(".nav-item", { hasText: "꾸미기" }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: `${dir}/customize.png` });

// mission (today = neon rooftop)
await page.locator(".nav-item", { hasText: "기지" }).click();
await page.waitForTimeout(1500);
await page.locator(".nav-item", { hasText: "미션" }).click();
await page.waitForTimeout(2000);
await page.screenshot({ path: `${dir}/briefing.png` });
await page.locator(".dialogue-box button").click();
await page.waitForTimeout(300);
await page.locator(".dialogue-box button").click();
await page.locator("button", { hasText: "변신하고 출동" }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: `${dir}/transform.png` });
await page.waitForFunction(() => window.__game.getState().appMode === "mission", null, { timeout: 25000 });
await page.waitForTimeout(2500);
await page.screenshot({ path: `${dir}/mission.png` });

// connect visit
await page.evaluate(() => window.__game.getState().setMode("connect"));
await page.waitForTimeout(1200);
await page.locator("button", { hasText: "방문" }).first().click();
await page.waitForTimeout(3000);
await page.screenshot({ path: `${dir}/visit.png` });
await page.close();

// mobile portrait base
const mob = await browser.newPage({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true } });
await mob.addInitScript(() => {
  localStorage.setItem(
    "prizmi-connect-save-v1",
    JSON.stringify({ version: 1, heroName: "모바일", onboardingComplete: true, calamityIntroSeen: true }),
  );
});
await mob.goto("http://localhost:4173/");
await mob.waitForFunction(() => window.__game?.getState().appMode === "base", null, { timeout: 25000 });
await mob.waitForTimeout(3000);
await mob.screenshot({ path: `${dir}/mobile-base.png` });
await mob.locator(".nav-item", { hasText: "꾸미기" }).click();
await mob.waitForTimeout(2000);
await mob.screenshot({ path: `${dir}/mobile-customize.png` });

// onboarding first screen (fresh)
const fresh = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await fresh.goto("http://localhost:4173/");
await fresh.waitForFunction(() => window.__game?.getState().appMode === "onboarding", null, { timeout: 25000 });
await fresh.waitForTimeout(2000);
await fresh.screenshot({ path: `${dir}/onboarding.png` });

await browser.close();
console.log("shots done");
