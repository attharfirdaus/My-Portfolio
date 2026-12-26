import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const connect = (page: Page) => page.getByRole("button", { name: "Connect the thread" });
const part = (page: Page, name: string) => page.getByRole("listitem").getByRole("button", { name });
const PAGES = [
  "/",
  "/projects/sayang/",
  "/projects/lms-hphc/",
  "/projects/paud-connect/",
  "/projects/dark-mode/",
  "/experience/",
  "/skills/",
  "/about/",
  "/overview/",
  "/404.html",
];

/** The eyelet of Sayang on the home page in a 1440 x 900 window, read from the design. */
const EYELET = [709, 354] as const;

async function home(page: Page) {
  await page.goto("/");
  await expect(connect(page)).toBeEnabled();
  await expect(page.getByTestId("grip")).toBeVisible();
}

async function pull(page: Page, [x, y]: readonly [number, number]) {
  const box = (await page.getByTestId("grip").boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 12 });
  await page.mouse.up();
}

const noWebGL = (page: Page) =>
  page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });

test("dragging the end near the eyelet connects the thread, and it stays connected", async ({ page }) => {
  await home(page);
  await pull(page, [EYELET[0] - 30, EYELET[1] + 30]);
  await expect(page.getByRole("status")).toHaveText(/Connected/);
  await expect(page.getByTestId("grip")).toBeHidden();
  await page.reload();
  await expect(page.getByRole("link", { name: "Open Sayang" })).toBeVisible();
  await expect(connect(page)).toHaveCount(0);
});

test("an end released far away goes back to where it was", async ({ page }) => {
  await home(page);
  const before = (await page.getByTestId("grip").boundingBox())!;
  await pull(page, [860, 650]);
  await expect
    .poll(async () => {
      const now = (await page.getByTestId("grip").boundingBox())!;
      return Math.hypot(now.x - before.x, now.y - before.y);
    })
    .toBeLessThan(1);
  await expect(connect(page)).toBeVisible();
});

test("a finger can pull the thread on a phone without scrolling the page", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await home(page);
  const box = (await page.getByTestId("grip").boundingBox())!;
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", points: { x: number; y: number }[]) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  await touch("touchStart", [from]);
  for (let i = 1; i <= 10; i++) await touch("touchMove", [{ x: from.x + i, y: from.y - i * 4 }]);
  await touch("touchEnd", []);
  await expect(page.getByRole("status")).toHaveText(/Connected/);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("clicking a device opens its project, and the canvas is kept", async ({ page }) => {
  await home(page);
  await page.evaluate(() => document.querySelector("canvas")!.setAttribute("data-first", ""));
  await page.mouse.click(1050, 200);
  await expect(page).toHaveURL(/lms-hphc/);
  await expect(page.locator("canvas[data-first]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/4173\/$/);
});

test("the keyboard traces and selects, and Escape goes back a level at a time", async ({ page }) => {
  await page.goto("/projects/sayang/");
  const trace = page.getByRole("button", { name: "Trace an order" });
  await expect(trace).toBeEnabled();
  // Each part is selected for about half a second, too short to poll for, so write the order down.
  await page.evaluate(() => {
    const visited: string[] = ((window as unknown as { visited: string[] }).visited = []);
    new MutationObserver((changes) => {
      for (const { target } of changes)
        if ((target as Element).getAttribute("aria-pressed") === "true")
          visited.push((target as Element).querySelector(".number")!.textContent!);
    }).observe(document.querySelector("ol")!, { subtree: true, attributeFilter: ["aria-pressed"] });
  });
  await trace.focus();
  await page.keyboard.press("Enter");
  await expect(part(page, "Email and domain")).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => (window as unknown as { visited: string[] }).visited)).toEqual(["1", "2", "3", "4"]);
  await part(page, "Midtrans").focus();
  await page.keyboard.press("Space");
  await expect(part(page, "Midtrans")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(part(page, "Midtrans")).toHaveAttribute("aria-pressed", "false");
  await expect(page).toHaveURL(/sayang/);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/4173\/$/);
});

test("any press during the trace jumps to its end", async ({ page }) => {
  await page.goto("/projects/lms-hphc/");
  await page.getByRole("button", { name: "Trace an interview" }).click();
  await page.waitForSelector('.part[aria-pressed="true"]');
  await expect(part(page, "PostgreSQL")).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Shift");
  await expect(part(page, "PostgreSQL")).toHaveAttribute("aria-pressed", "true", { timeout: 300 });
});

test("reduced motion shows the end state at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await home(page);
  await connect(page).click();
  await expect(page.getByRole("status")).toHaveText(/Connected/, { timeout: 300 });
});

test("hiring for backend dims the frontend parts in words too, and is remembered between pages", async ({ page }) => {
  await home(page);
  await page.getByText("Backend", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Dark Mode is dimmed");
  await page.locator("ul").getByRole("link", { name: /LMS HPHC/ }).first().click();
  await expect(part(page, "Next.js app")).toContainText("(not backend)");
  await expect(part(page, "GraphQL API")).not.toContainText("(not backend)");
});

test("the switch changes the theme of the whole site and the choice is kept", async ({ page }) => {
  await page.goto("/projects/dark-mode/");
  await expect(page.getByRole("heading", { name: "Learning Center Dark Mode" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Visit Learning Center" })).toHaveAttribute("href", "https://learn.dibimbing.id/");
  await page.getByRole("button", { name: "Flip the switch" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/about/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Light theme" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("the tab icon is served", async ({ page, request }) => {
  await page.goto("/");
  const icons = await page.locator('link[rel="icon"]').evaluateAll((l) => l.map((i) => (i as HTMLLinkElement).href));
  expect(icons.length).toBeGreaterThan(0);
  for (const icon of icons) expect((await request.get(icon)).ok()).toBe(true);
});

test("the menu opens, traps nothing after Escape, and goes to a page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/skills/");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/about/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the phone home page steps through the projects", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(page.getByText("Project 4 of 4")).toBeVisible();
  await page.getByRole("link", { name: "Open Dark Mode" }).click();
  await expect(page).toHaveURL(/dark-mode/);
});

for (const [width, height] of [[390, 844], [768, 1024], [1024, 1366]]) {
  test(`only the strand being read is red at ${width}px, down the page and back`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/experience/");
    const red = () => page.locator("article:has(.knot:not(.undyed))").evaluateAll((all) => all.map((a) => a.id).join());
    const ids = await page.locator("article").evaluateAll((all) => all.map((a) => a.id));
    await expect.poll(red).toBe("sayang");
    const seen = new Set<string>();
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y < end + 60; y += 60) {
      await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      seen.add(await red());
    }
    expect([...seen]).toEqual(ids);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(red).toBe("sayang");
  });
}

test("picking on the timeline, the patch panel and an address that names a job", async ({ page }) => {
  await page.goto("/experience/#cakrawala");
  await expect(page.getByRole("heading", { name: "Cakrawala University" })).toBeVisible();
  await page.getByRole("button", { name: /RAION Community/ }).click();
  await expect(page.getByRole("heading", { name: "RAION Community" })).toBeVisible();
  await page.goto("/skills/");
  await expect(page.getByText("Fullstack development. Used in Sayang, LMS HPHC, PAUD Connect")).toBeAttached();
  await page.getByRole("button", { name: /GraphQL/ }).click();
  await expect(page.getByText("GraphQL. Used in LMS HPHC, Dark Mode")).toBeAttached();
});

test("one-page view: projects and skills answer, and a press ends the movement", async ({ page }) => {
  await page.goto("/overview/");
  await page.getByRole("link", { name: "Email me" }).focus();
  await page.waitForSelector('[data-scroll="in"]');
  await page.keyboard.press("Shift");
  expect(
    await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) => a.playState === "running" && Number(a.effect?.getComputedTiming().duration) >= 400).length, // shorter ones are colour changes
    ),
  ).toBe(0);
  await page.getByRole("button", { name: "PAUD Connect School management" }).click();
  await expect(page.getByRole("link", { name: "Open PAUD Connect" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Sayang" })).toBeHidden();
  await expect(page.locator('img[src="/art/paud-connect-dark.svg"]')).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 }); // the drawing reaches up to the names here
  await page.getByRole("button", { name: "Sayang Shopify storefront" }).click();
  await expect(page.getByRole("link", { name: "Open Sayang" })).toBeVisible();
  const python = page.getByRole("button", { name: "Python" });
  await python.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" })); // words roll out once they reach the reading area
  await python.click();
  const skills = page.locator("section", { has: page.locator("#skills") });
  await expect(skills.getByRole("link")).toHaveText(["Cakrawala University"]);
  await expect(skills.getByText("Taught here")).toBeVisible();
  for (const name of ["GitHub", "HTML", "CSS"]) {
    await skills.getByRole("button", { name, exact: true }).click();
    await expect(skills.getByRole("link")).toHaveText(["Sayang", "LMS HPHC", "PAUD Connect", "Dark Mode"]);
  }
  // A press on a row that has begun to roll away still counts.
  await python.hover(); // waits until the fade of the last pick is over
  const box = await python.evaluate(async (el) => {
    (document.activeElement as HTMLElement).blur(); // focus would keep the row open
    scrollBy({ top: el.getBoundingClientRect().y - innerHeight * 0.9, behavior: "instant" });
    await new Promise((done) => setTimeout(done, 100));
    return el.getBoundingClientRect().toJSON();
  });
  await page.mouse.click(box.x + 20, box.y + 20);
  await expect(python).toHaveAttribute("aria-pressed", "true");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(skills.getByRole("button")).toHaveCount(0);
  await expect(skills.getByText("Sayang, LMS HPHC, PAUD Connect, Dark Mode").first()).toBeAttached();
});

for (const width of [390, 1440])
  test(`the thread is dyed in order and sections move both ways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/overview/");
    /** How much of the thread in one section is red, 0 to 1. */
    const dyed = (id: string) =>
      page.evaluate((id) => {
        const section = document.getElementById(id)!.closest("section")!;
        const routes = [...section.querySelectorAll<SVGPathElement>("[data-dye] .route")].filter(
          (r) => r.closest("svg")!.clientWidth && r.closest("svg")!.clientHeight && !r.closest(".opacity-0"),
        );
        return routes.reduce((sum, r) => sum + Math.max(0, 1 - parseFloat(getComputedStyle(r).strokeDashoffset)), 0) / routes.length;
      }, id);
    const to = (id: string, share: number) =>
      page.evaluate(
        ([id, share]) => {
          const box = document.getElementById(id as string)!.closest("section")!.getBoundingClientRect();
          scrollTo({ top: scrollY + box.top + box.height * (share as number) - innerHeight / 2, behavior: "instant" });
        },
        [id, share],
      );
    const card = page.locator("article", { hasText: "Institut Teknologi Bandung" });
    await expect(card).toHaveAttribute("data-scroll", "below");

    await to("experience", 0.5);
    await expect.poll(() => dyed("experience")).toBeGreaterThan(0.2);
    expect(await dyed("experience")).toBeLessThan(1);
    expect(await dyed("projects")).toBe(0);

    if (width > 1000) {
      // The cable of a device turns red only once the thread has come down to its knot.
      await to("skills", 0.2);
      const places = page.locator("section", { has: page.locator("#skills") }).locator("li[data-near]");
      await expect(places.first()).not.toHaveAttribute("data-undyed");
      await expect(places.nth(2)).toHaveAttribute("data-undyed");
    }

    await to("education", 0.5);
    await expect(card).toHaveAttribute("data-scroll", "in");
    await expect.poll(() => dyed("projects")).toBe(1);

    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect.poll(() => dyed("contact")).toBe(1);

    await to("experience", 0.5);
    await expect(card).toHaveAttribute("data-scroll", "below");
    await expect.poll(() => dyed("projects")).toBe(0);
  });

test("every photo loads, and a project without photos shows no pile", async ({ page }) => {
  const seen = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const src of await page.locator('img[src^="/photos/"]').evaluateAll((all) => (all as HTMLImageElement[]).flatMap((i) => [i.src, ...i.srcset.split(", ").map((s) => s.split(" ")[0])])))
      if (src) seen.add(src);
  }
  for (const src of seen) expect((await page.request.get(src)).ok(), src).toBe(true);
  await page.goto("/projects/paud-connect/");
  await expect(page.getByRole("heading", { name: "PAUD Connect", level: 1 })).toBeVisible();
  await expect(page.locator(".print")).toHaveCount(0);
});

test("a pile of photos turns both ways, and the large view gives the focus back", async ({ page }) => {
  await page.goto("/projects/sayang/");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("2 of 4. Sayang Launching (2)")).toBeVisible();
  await page.getByRole("button", { name: "Previous" }).click();
  const print = page.getByRole("button", { name: "Open photo 1 of Sayang" });
  await print.click();
  const large = page.getByRole("dialog", { name: "Photos of Sayang" });
  await expect(large.getByText("1 of 4")).toBeVisible();
  const photo = (await large.getByRole("img").boundingBox())!;
  expect(photo.y + photo.height).toBeLessThanOrEqual((await large.getByText("Sayang Launching (1)").boundingBox())!.y);
  await page.keyboard.press("ArrowLeft");
  await expect(large.getByRole("img", { name: "Sayang Launching (4)" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(large).toBeHidden();
  await expect(print).toBeFocused();
});

test("turning back never flashes a photo or moves the buttons", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/lms-hphc/");
  // The first moment of each print that comes in: it has to start out of sight, and a quick second press must not restart or cut the first.
  const starts = await page.evaluate(async () => {
    const press = () => [...document.querySelectorAll("button")].find((b) => b.textContent === "Previous")!.click();
    const drawn = () => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === "draw");
    press();
    await new Promise(requestAnimationFrame);
    const [first] = drawn();
    first.pause();
    first.currentTime = 0;
    const opacity = getComputedStyle((first.effect as KeyframeEffect).target!).opacity;
    first.play();
    press();
    await new Promise(requestAnimationFrame);
    return { opacity, kept: drawn().includes(first), running: drawn().length };
  });
  expect(starts).toEqual({ opacity: "0", kept: true, running: 2 });

  await page.getByRole("button", { name: "Open photo 2 of LMS HPHC" }).click();
  const large = page.getByRole("dialog");
  const previous = large.getByRole("button", { name: "Previous" });
  const place = await previous.boundingBox();
  for (const caption of ["First Meeting LMS HPHC", "After Final Presentation", "Final Presentation"]) {
    await previous.click();
    await expect(large.getByRole("img", { name: caption, exact: true })).toBeVisible();
    await expect(large.getByRole("img")).toHaveCount(1);
    expect(await previous.boundingBox()).toEqual(place);
  }
});

for (const width of [390, 1024, 1440])
  test(`the header stays in place at ${width}px and never covers what a link or Tab goes to`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/overview/");
    const header = page.locator("header");
    const name = header.getByRole("link", { name: "Muhammad Attharsyah Firdaus Sultan" });
    await expect(name).toBeHidden();
    const bar = (await header.boundingBox())!;
    for (const [link, id] of [["Experience", "experience"], ["Skills", "skills"], ["Contact", "contact"]]) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator("main").getByRole("link", { name: link, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
      expect(await header.boundingBox()).toEqual(bar);
      expect((await page.locator(`#${id}`).boundingBox())!.y).toBeGreaterThanOrEqual(bar.height);
    }
    if (width >= 640) await expect(name).toBeVisible();
    // Walk back up with the keyboard: every stop has to be in sight below the bar.
    await page.locator("main").getByRole("link", { name: "Back to top" }).focus();
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Shift+Tab");
      const top = await page.evaluate(() => {
        const el = document.activeElement!;
        return el.closest("main") ? el.getBoundingClientRect().top : Infinity;
      });
      expect(top).toBeGreaterThanOrEqual(bar.height);
    }
  });

test("without WebGL there is a still picture and a way to read everything", async ({ page }) => {
  await noWebGL(page);
  await page.goto("/");
  await expect(page.getByText("This browser can't draw the 3D scene")).toBeVisible();
  await expect(page.locator('img[src="/art/home-light.svg"]')).toBeVisible();
  await expect(connect(page)).toHaveCount(0);
  await page.getByRole("link", { name: "Read without 3D" }).click();
  await expect(page).toHaveURL(/overview/);
});

test("a 3D file that cannot load leaves the text and no dead button", async ({ page }) => {
  await page.route("**/*.js", async (route) => {
    const response = await route.fetch();
    if ((await response.text()).includes("WebGLRenderer")) await route.abort();
    else await route.fulfill({ response });
  });
  await page.goto("/projects/sayang/");
  await expect(page.getByText("This browser can't draw the 3D scene")).toBeVisible();
  await expect(page.getByRole("button", { name: "Trace an order" })).toHaveCount(0);
  await expect(part(page, "Midtrans")).toBeVisible();
});

test("without JavaScript everything can still be read", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/projects/sayang/");
  await expect(page.getByRole("heading", { name: "Sayang" })).toBeVisible();
  await expect(page.getByText("Payment gateway for the store.")).toBeVisible();
  await page.goto("/overview/");
  for (const name of ["Sayang", "LMS HPHC", "PAUD Connect", "Dark Mode"])
    await expect(page.getByRole("link", { name: `Open ${name}` })).toBeVisible();
  await expect(page.locator("li", { hasText: "Tailwind CSS" }).getByText("PAUD Connect", { exact: true })).toBeVisible();
});

test("the phone number is on the About page only", async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const shown = /0?852[ -]?4084[ -]?1962/.test(await page.content());
    expect(shown, path).toBe(path === "/about/");
  }
  await page.goto("/about/");
  await expect(page.getByRole("link", { name: "0852 4084 1962" })).toHaveAttribute("href", "tel:+6285240841962");
});

test("the thread pulls the next page in from the side of its name in the menu", async ({ page }) => {
  const pulled = () =>
    page.waitForFunction(() => document.getAnimations().some((a) => (a as CSSAnimation).animationName === "in"));
  const settled = () =>
    page.waitForFunction(() => !document.getAnimations().some((a) => (a as CSSAnimation).animationName === "in"));
  const go = (name: string) => page.getByRole("banner").getByRole("link", { name, exact: true }).click();
  await page.goto("/skills/");
  for (const [name, side] of [["About", "on"], ["Experience", "back"]]) {
    await Promise.all([pulled(), go(name)]);
    await expect(page.locator("html")).toHaveAttribute("data-moved", side);
    await settled();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name === "About" ? "Muhammad Attharsyah Firdaus Sultan" : name);
  }
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("data-moved", "fade");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await go("Skills");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Skills");
  const moving = () =>
    document
      .getAnimations()
      .filter((a) => a.playState === "running")
      .map((a) => (a as CSSAnimation).animationName ?? "transition");
  expect(await page.evaluate(moving)).toEqual([]);
});

test("links to other sites open in a new tab", async ({ page }) => {
  const found = new Set<string | null>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const link of await page.locator('a[href^="http"]').all()) {
      await expect(link).toHaveAttribute("target", "_blank");
      found.add(await link.getAttribute("href"));
    }
  }
  expect([...found].sort()).toEqual([
    "https://learn.dibimbing.id/",
    "https://paudmawar.vercel.app",
    "https://sayang.co.id",
    "https://www.instagram.com/attharfrs/",
    "https://www.linkedin.com/in/muhammad-attharsyah/",
  ]);
});

for (const path of PAGES)
  test(`${path} fits at every width, passes axe in both themes and logs no error`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    for (const width of [360, 390, 640, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}px`).toBeLessThanOrEqual(0);
    }
    for (const width of [390, 1440])
      for (const theme of ["light", "dark"]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate((t) => void (document.documentElement.dataset.theme = t), theme);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`), `${width} ${theme}`).toEqual([]);
      }
    expect(errors).toEqual([]);
  });
