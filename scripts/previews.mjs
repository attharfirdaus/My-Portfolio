// Pictures for shared links, 1200 x 630, one per page. Run while `pnpm preview` is serving a fresh
// build, then build again: node scripts/previews.mjs
import { chromium } from "@playwright/test";

const PAGES = {
  home: "/",
  sayang: "/projects/sayang/",
  "lms-hphc": "/projects/lms-hphc/",
  "paud-connect": "/projects/paud-connect/",
  "dark-mode": "/projects/dark-mode/",
  experience: "/experience/",
  skills: "/skills/",
  about: "/about/",
  overview: "/overview/",
};

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: 1440, height: 756 },
  deviceScaleFactor: 1200 / 1440,
  reducedMotion: "reduce",
  colorScheme: "light",
});
for (const [name, path] of Object.entries(PAGES)) {
  await page.goto(`http://localhost:4173${path}`);
  if (name === "home") await page.getByRole("button", { name: "Connect the thread" }).click();
  await page.addStyleTag({ content: "header, [aria-label=Contact] { display: none !important }" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `public/previews/${name}.png` });
}
await browser.close();
