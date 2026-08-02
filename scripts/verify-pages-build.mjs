import { chromium } from "playwright";

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(String(e)));
page.on("requestfailed", (r) => errors.push(`requestfailed: ${r.url()}`));

await page.goto("http://localhost:4174/prizme/");
await page.waitForFunction(() => window.__game && window.__r3f, null, { timeout: 20000 });
await page.waitForFunction(() => window.__game.getState().appMode !== "loading", null, { timeout: 20000 });
console.log("mode after load:", await page.evaluate(() => window.__game.getState().appMode));
console.log("canvas present:", await page.evaluate(() => !!document.querySelector("canvas")));
const realErrors = errors.filter((e) => !e.includes("favicon"));
console.log("errors:", realErrors.length ? realErrors : "none");
await browser.close();
process.exit(realErrors.length ? 1 : 0);
