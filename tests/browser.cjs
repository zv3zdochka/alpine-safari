// Isolated fixture test. All requests are intercepted before they reach the network.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const engine = process.env.ENGINE || "webkit";
const driver = require("playwright")[engine];
const code = fs.readFileSync("dist/Alpine.user.js", "utf8");
const options = process.env.BROWSER_PATH
  ? { executablePath: process.env.BROWSER_PATH }
  : {};
(async () => {
  const browser = await driver.launch(options);
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 840 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (
        url.origin !== "https://www.google.com" ||
        !["/", "/search"].includes(url.pathname)
      ) {
        errors.push("Unexpected request: " + url.pathname);
        return route.abort();
      }
      return route.fulfill({
        path: url.pathname === "/" ? "tests/home.html" : "tests/results.html",
        contentType: "text/html",
      });
    });
    // Mimic the asynchronous extension store across navigations in this test context.
    await page.addInitScript(() => {
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (o) {
        window.testRoot = attach.call(this, o);
        return window.testRoot;
      };
      const store = new Promise((resolve, reject) => {
        const req = indexedDB.open("alpine-test", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("values");
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      const access = async (key, value) => {
        const db = await store;
        return new Promise((resolve, reject) => {
          const table = db
            .transaction(
              "values",
              value === undefined ? "readonly" : "readwrite",
            )
            .objectStore("values");
          const request =
            value === undefined ? table.get(key) : table.put(value, key);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
      };
      window.GM = { getValue: (k) => access(k), setValue: access };
    });
    await page.addInitScript({ content: code });
    const home = "https://www.google.com/";
    await page.goto(home);
    const ready = (n) =>
      page.waitForFunction((i) => {
        const w = window.testRoot?.querySelector(".current");
        return w?.dataset.index === String(i) && w.naturalWidth === 6016;
      }, n);
    const chooseFile = async (file) => {
      const chosen = page.waitForEvent("filechooser");
      await page.evaluate(() =>
        window.testRoot.querySelector("#status").click(),
      );
      await (await chosen).setFiles(file);
    };
    await page.waitForFunction(() =>
      window.testRoot?.querySelector("#status")?.textContent.includes("Import"),
    );
    await chooseFile({
      name: "wrong.zip",
      mimeType: "application/zip",
      buffer: Buffer.from("incorrect"),
    });
    await page.waitForFunction(() =>
      testRoot.querySelector("#status").textContent.includes("Try again"),
    );
    await chooseFile(path.resolve("dist/Alpine-35.zip"));
    await ready(3);
    // Google may insert the quick actions after the search box has mounted.
    await page.locator(".alpine-search").evaluate((search) => {
      search.insertAdjacentHTML(
        "beforeend",
        `<div role="listbox"><div role="option">Suggested search</div></div>
         <div class="ZGM7Rb" jsname="aAMpkb">
           <div class="CHnH1d"><div class="cmzScf">
             <div role="button" data-azi="5">Create images</div>
             <div role="button" data-azi="7">Ask about files</div>
             <div role="button" data-azi="6">Brainstorm ideas</div>
             <div role="button" data-azi="8">I'm Feeling Lucky</div>
           </div></div>
         </div>`,
      );
    });
    assert.equal(await page.locator("[data-azi]").count(), 4);
    assert.equal(await page.locator("[data-azi]:visible").count(), 0);
    assert(await page.locator('[role="option"]').isVisible());
    assert.equal(await page.locator(".dRYYxd svg:visible").count(), 2);
    await page.locator('[role="listbox"]').evaluate((node) => node.remove());
    const shot = async (name) => {
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      if (process.env.SCREENSHOTS)
        await page.screenshot({ path: "docs/" + name + ".jpg", quality: 94 });
    };
    assert.equal(
      await page.evaluate(() =>
        testRoot.querySelector(".logo svg").getAttribute("viewBox"),
      ),
      "232 94 437 168",
    );
    const glow = () =>
      page.evaluate(
        () => getComputedStyle(testRoot.querySelector(".logo svg")).filter,
      );
    assert.equal(await glow(), "none");
    await shot("first-lift");
    await page.click("input");
    await page.keyboard.type("trail");
    await page.keyboard.press("ArrowLeft");
    assert.equal(
      await page.evaluate(
        () => testRoot.querySelector(".current").dataset.index,
      ),
      "3",
    );
    await page.fill("input", "");
    await page.keyboard.press("ArrowRight");
    await ready(4);
    await page.keyboard.press("ArrowLeft");
    await ready(3);
    const center = await page.evaluate(() => {
      const box = testRoot.querySelector(".logo").getBoundingClientRect();
      return [box.x + box.width / 2, box.y + box.height / 2];
    });
    await page.keyboard.down("Shift");
    await page.mouse.click(...center);
    await page.keyboard.up("Shift");
    await page.waitForFunction(
      () =>
        testRoot.querySelector("dialog").open &&
        [...testRoot.querySelectorAll("#tiles img")].filter(
          (img) => img.naturalWidth === 380,
        ).length === 35,
    );
    await shot("gallery");
    await page.evaluate(() =>
      testRoot.querySelectorAll("#tiles button")[5].click(),
    );
    await ready(5);
    await page.reload();
    await ready(5);
    assert.match(await glow(), /drop-shadow/);
    await shot("aurora");
    await page.setViewportSize({ width: 430, height: 760 });
    assert(
      await page.evaluate(
        () =>
          document.querySelector(".RNNXgb").getBoundingClientRect().right <=
          innerWidth,
      ),
    );
    await page.setViewportSize({ width: 1440, height: 840 });
    await page.goto(home + "search?q=northern+lights+photography");
    await page.waitForSelector("[data-alpine-results=dark]");
    await shot("results");
    await page.mouse.wheel(0, 480);
    await page.waitForSelector("[data-alpine-scrolled]");
    await page.evaluate(() =>
      GM.setValue("rotation", { stamp: Date.now() - 3600005, index: 34 }),
    );
    await page.goto(home);
    await ready(0);
    assert.deepEqual(errors, []);
    console.log(
      engine +
        ": wrong ZIP rejected, 35 imports, search input, shortcuts, gallery, reload, narrow layout, results, scroll, hourly wrap passed",
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
