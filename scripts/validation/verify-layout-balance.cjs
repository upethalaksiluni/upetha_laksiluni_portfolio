const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { chromium, firefox, webkit, expect } = require(
  require.resolve("@playwright/test", { paths: [process.cwd()] }),
);

const mode = process.env.PORTFOLIO_LAYOUT_MODE || "after";
const port = Number(process.env.PORTFOLIO_TEST_PORT || 3000);
const out = process.env.PORTFOLIO_LAYOUT_OUTPUT;
if (!out || !["before", "after"].includes(mode)) {
  throw new Error("Set PORTFOLIO_LAYOUT_OUTPUT and PORTFOLIO_LAYOUT_MODE (before/after).");
}
const output = path.join(out, mode);
fs.mkdirSync(output, { recursive: true });
const manifest = JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8"));
const mainRoutes = [
  "/",
  "/about",
  "/experience",
  "/skills",
  "/projects",
  "/contributions",
  "/research",
  "/github",
  "/education",
  "/credentials",
  "/leadership",
  "/services",
  "/resume",
  "/privacy",
];
const routes = [
  ...new Set([
    ...mainRoutes,
    ...Object.keys(manifest.routes).filter(
      (route) => route.startsWith("/") && !/^\/(?:_|404$|500$|api\/)/.test(route),
    ),
  ]),
].sort();
const targets = [
  "/",
  "/resume",
  ...routes.filter((route) => /^\/research\/[^/]+$/.test(route)),
  ...routes.filter((route) => /^\/projects\/[^/]+$/.test(route)),
];
const scenarios = [
  ["large-dark", 1920, 1080, "dark", "dark", true],
  ["desktop-light", 1440, 900, "light", "light", true],
  ["laptop-system", 1280, 800, "system", "dark", true],
  ["tablet-system", 768, 1024, "system", "light", true],
  ["mobile-dark", 390, 844, "dark", "dark", true],
  ["small-mobile-light", 320, 760, "light", "light", true],
  ["mobile-no-js", 390, 844, "system", "dark", false],
];
const results = [];
const failures = [];

function slug(route) {
  return route === "/" ? "home" : route.slice(1).replaceAll("/", "--");
}

async function inspect(page) {
  return page.evaluate(() => {
    const rect = (element) => {
      const r = element.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
    };
    const root = document.documentElement;
    const main = document.querySelector("main#main-content");
    const hero = document.querySelector("#hero");
    const heroGrid = hero?.firstElementChild;
    const galleries = [
      ...document.querySelectorAll("[data-project-gallery], [data-research-gallery]"),
    ].flatMap((section) => {
      const cards = [...section.querySelectorAll("[data-gallery-item]")];
      if (!cards.length) return [];
      const grid = cards[0].parentElement;
      return [
        {
          bounds: rect(grid),
          columns: getComputedStyle(grid).gridTemplateColumns,
          cards: cards.map((card) => {
            const thumb =
              card.querySelector("[data-gallery-thumbnail]") ||
              card.querySelector("[data-gallery-image-state]");
            const expand =
              card.querySelector("[data-gallery-expand]") || card.querySelector("a > span");
            return {
              ...rect(card),
              thumb: thumb ? rect(thumb) : null,
              expand: expand ? rect(expand) : null,
              imageFit: thumb?.querySelector("img")
                ? getComputedStyle(thumb.querySelector("img")).objectFit
                : null,
            };
          }),
        },
      ];
    });
    const editors = [...document.querySelectorAll("[data-research-editorial]")].map((editor) => {
      const figure = editor.querySelector("figure");
      return {
        bounds: rect(editor),
        text: rect(editor.firstElementChild),
        figure: rect(figure),
        image: rect(figure.querySelector("img")),
        caption: figure.querySelector("figcaption")?.textContent,
      };
    });
    const resume = document.querySelector("[data-resume-catalogue]");
    const general = document
      .querySelector("#general-cv-title")
      ?.parentElement?.querySelector("article");
    const artwork = general?.querySelector("[data-general-resume-image]");
    const footer = document.querySelector(".footer-main");
    const allCards = [...(main?.querySelectorAll("article, ul > li") || [])];
    const candidates = [];
    const parents = [...new Set(allCards.map((card) => card.parentElement))];
    for (const parent of parents) {
      if (!["grid", "flex"].includes(getComputedStyle(parent).display)) continue;
      const children = [...parent.children].filter((item) =>
        ["ARTICLE", "LI"].includes(item.tagName),
      );
      if (children.length < 2 || children.length > 300) continue;
      const rows = [];
      for (const child of children) {
        const bounds = rect(child);
        if (!bounds.width || !bounds.height) continue;
        let row = rows.find((entry) => Math.abs(entry[0].y - bounds.y) < 3);
        if (!row) {
          row = [];
          rows.push(row);
        }
        row.push(bounds);
      }
      for (const row of rows) {
        if (row.length < 2) continue;
        const heights = row.map((item) => item.height);
        const widths = row.map((item) => item.width);
        const heightDelta = Math.max(...heights) - Math.min(...heights);
        const widthDelta = Math.max(...widths) - Math.min(...widths);
        if (heightDelta > 8 || widthDelta > 8)
          candidates.push({
            element: parent.tagName,
            className: typeof parent.className === "string" ? parent.className : "",
            rowItems: row.length,
            heightDelta,
            widthDelta,
          });
      }
    }
    return {
      clientWidth: root.clientWidth,
      scrollWidth: root.scrollWidth,
      theme: root.getAttribute("data-theme"),
      themePreference: root.getAttribute("data-theme-preference"),
      hero: heroGrid
        ? { bounds: rect(heroGrid), children: [...heroGrid.children].map(rect) }
        : null,
      galleries,
      editors,
      resume: resume
        ? {
            count: resume.querySelectorAll("[data-resume-document]").length,
            portrait: !!resume.querySelector("[data-profile-portrait='resume'] img"),
            general: general ? rect(general) : null,
            body: general ? rect(general.firstElementChild) : null,
            artwork: artwork ? rect(artwork) : null,
          }
        : null,
      footer: footer ? { bounds: rect(footer), columns: [...footer.children].map(rect) } : null,
      candidateUnevenRows: candidates.slice(0, 50),
    };
  });
}

function checkGeometry(route, info) {
  assert.ok(info.scrollWidth <= info.clientWidth + 2, "Horizontal page overflow");
  if (route === "/") {
    assert.ok(info.hero && info.hero.children.length === 2, "Missing hero layout");
    const {
      bounds,
      children: [left, right],
    } = info.hero;
    if (bounds.width >= 56 * 16 + 2) {
      assert.ok(right.x > left.x + left.width - 2, "Wide hero must use two columns");
      assert.ok(left.width / right.width < 1.25, "Hero column proportions are imbalanced");
    } else if (bounds.width < 56 * 16 - 2) {
      assert.ok(right.y >= left.bottom - 2, "Narrow hero must stack");
    }
  }

  for (const gallery of info.galleries) {
    const rows = [];
    for (const card of gallery.cards) {
      assert.ok(
        card.x >= gallery.bounds.x - 2 && card.right <= gallery.bounds.right + 2,
        "Gallery card exceeds grid bounds",
      );
      assert.ok(
        card.thumb && Math.abs(card.thumb.width / card.thumb.height - 1.6) < 0.04,
        "Gallery thumbnail ratio differs from 16:10",
      );
      assert.ok(card.imageFit === "contain", "Gallery image must not crop");
      assert.ok(
        card.expand && card.expand.width >= 43 && card.expand.height >= 43,
        "Gallery expand icon is too small",
      );
      let row = rows.find((items) => Math.abs(items[0].y - card.y) < 3);
      if (!row) {
        row = [];
        rows.push(row);
      }
      row.push(card);
    }
    for (const row of rows) {
      if (row.length < 2) continue;
      assert.ok(
        row.every((card) => Math.abs(card.height - row[0].height) <= 2),
        "Unequal gallery card heights",
      );
      assert.ok(
        row.every((card) => Math.abs(card.width - row[0].width) <= 2),
        "Unequal gallery card widths",
      );
      assert.ok(
        Math.abs(row[0].x - gallery.bounds.x) <= 2 &&
          Math.abs(row.at(-1).right - gallery.bounds.right) <= 2,
        "Gallery row does not fill width",
      );
    }
    if (gallery.cards.length === 2 && gallery.bounds.width >= 38 * 16 + 2) {
      assert.equal(rows.length, 1, "A two-image gallery should fill one wide row");
    }
    if (gallery.cards.length >= 2 && gallery.bounds.width >= 58 * 16 + 2) {
      assert.ok(
        rows.every((row) => row.length >= 2),
        "Wide gallery contains an unbalanced one-card final row",
      );
    }
  }

  for (const editor of info.editors) {
    assert.ok(editor.caption?.trim(), "Missing research illustration caption");
    assert.ok(editor.image.height <= 18 * 16 + 2, "Editorial image exceeds compact maximum");
    if (editor.bounds.width >= 44 * 16 + 2) {
      assert.ok(
        editor.figure.x >= editor.text.right - 2,
        "Editorial text and image should sit side by side",
      );
      assert.ok(
        Math.abs(
          editor.figure.y + editor.figure.height / 2 - (editor.text.y + editor.text.height / 2),
        ) <= 3,
        "Editorial columns are not vertically aligned",
      );
    }
  }

  if (route === "/resume") {
    assert.equal(info.resume?.count, 19, "CV inventory changed");
    assert.ok(info.resume?.portrait, "Resume portrait missing");
    assert.ok(info.resume?.artwork, "General CV artwork missing");
    // Card width includes its padding; only insist on a side-by-side layout where clearly wide.
    if (info.resume.general.width >= 45 * 16 + 80) {
      assert.ok(
        info.resume.artwork.x >= info.resume.body.right - 2,
        "General CV image is not on the right",
      );
    } else if (info.resume.general.width < 45 * 16 - 2) {
      assert.ok(
        info.resume.artwork.y >= info.resume.body.bottom - 2,
        "General CV image should stack on narrow screens",
      );
    }
  }
}

async function screenshotSections(page, route, directory) {
  const sections = [["main", "main#main-content"]];
  if (route === "/") sections.push(["hero", "#hero"], ["footer", ".portfolio-footer"]);
  if (route === "/resume")
    sections.push(["general-cv", "#general-cv-title"], ["footer", ".portfolio-footer"]);
  if (/^\/research\/[^/]+$/.test(route)) {
    sections.push(["overview", "#research-overview"], ["gallery", "[data-research-gallery]"]);
  }
  if (/^\/projects\/[^/]+$/.test(route)) sections.push(["gallery", "[data-project-gallery]"]);
  for (const [name, selector] of sections) {
    let locator = page.locator(selector).first();
    if (name === "general-cv") locator = locator.locator("..");
    if ((await locator.count()) === 0) continue;
    if (name === "main") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: path.join(directory, slug(route) + "--viewport.png"),
        animations: "disabled",
      });
    } else {
      await locator.scrollIntoViewIfNeeded();
      for (const image of await locator.locator("img").all()) {
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0), {
            timeout: 15000,
          })
          .toBe(true);
      }
      await locator.screenshot({
        path: path.join(directory, slug(route) + "--" + name + ".png"),
        animations: "disabled",
        timeout: 30000,
      });
    }
  }
}

async function verifySyntheticGallery(browser, engineName) {
  const css = fs.readFileSync("src/components/sections/projects/ProjectGallery.module.css", "utf8");
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  try {
    const page = await context.newPage();
    for (const width of [500, 800, 1100]) {
      for (const count of [1, 2, 3, 4, 5, 7]) {
        const cards = Array.from(
          { length: count },
          (_, index) =>
            '<li class="card" data-gallery-item="' +
            index +
            '"><figure><a class="thumbnailLink"><div class="thumbnail"></div><span class="expandIcon"></span></a><figcaption>' +
            (index % 2 ? "Longer sample caption. ".repeat(9) : "Short caption.") +
            "</figcaption></figure></li>",
        ).join("");
        await page.setContent(
          "<style>*{box-sizing:border-box}body{margin:0}" +
            css +
            '</style><section class="gallery" style="width:' +
            width +
            'px"><ul class="grid">' +
            cards +
            "</ul></section>",
        );
        const rows = await page.locator(".grid").evaluate((grid) => {
          const bounds = grid.getBoundingClientRect();
          const grouped = [];
          for (const card of grid.children) {
            const r = card.getBoundingClientRect();
            let row = grouped.find((items) => Math.abs(items[0].y - r.y) < 2);
            if (!row) {
              row = [];
              grouped.push(row);
            }
            row.push({ x: r.x, y: r.y, width: r.width, height: r.height, right: r.right });
          }
          return { left: bounds.left, right: bounds.right, grouped };
        });
        const sizes = rows.grouped.map((row) => row.length);
        if (width === 500) assert.ok(sizes.every((size) => size === 1));
        if (width === 800 && count === 2) assert.deepEqual(sizes, [2]);
        if (width === 1100) {
          const expected = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 7: [3, 2, 2] };
          assert.deepEqual(
            sizes,
            expected[count],
            "Synthetic gallery row count: " + engineName + " / " + count,
          );
        }
        for (const row of rows.grouped) {
          assert.ok(
            row.every(
              (card) =>
                Math.abs(card.height - row[0].height) < 2 &&
                Math.abs(card.width - row[0].width) < 2,
            ),
          );
          if (row.length > 1)
            assert.ok(
              Math.abs(row[0].x - rows.left) < 2 && Math.abs(row.at(-1).right - rows.right) < 2,
            );
        }
      }
    }
    console.log("PASS synthetic gallery: 18 quantity/width combinations", engineName);
  } finally {
    await context.close();
  }
}

async function run() {
  for (const [engineName, engine] of [
    ["chromium", chromium],
    ["firefox", firefox],
    ["webkit", webkit],
  ]) {
    if (process.env.PORTFOLIO_LAYOUT_ENGINE && process.env.PORTFOLIO_LAYOUT_ENGINE !== engineName)
      continue;

    const browser = await engine.launch({ headless: true });
    try {
      if (mode === "after") await verifySyntheticGallery(browser, engineName);
      for (const [name, width, height, preference, scheme, js] of scenarios) {
        if (process.env.PORTFOLIO_LAYOUT_SCENARIO && process.env.PORTFOLIO_LAYOUT_SCENARIO !== name)
          continue;

        const directory = path.join(output, engineName, name);
        fs.mkdirSync(directory, { recursive: true });
        const context = await browser.newContext({
          viewport: { width, height },
          colorScheme: scheme,
          reducedMotion: "reduce",
          javaScriptEnabled: js,
        });
        try {
          if (js)
            await context.addInitScript((choice) => {
              localStorage.setItem("upetha-portfolio-theme", choice);
              sessionStorage.setItem("upetha-portfolio-globe-intro-v1", "completed");
            }, preference);
          const page = await context.newPage();
          const selected = engineName === "chromium" && js ? routes : targets;
          console.log("START", mode, engineName, name, selected.length, "routes");
          for (const route of selected) {
            console.log("CHECK:", engineName, name, route);
            const record = { engine: engineName, scenario: name, route };
            try {
              const response = await page.goto("http://127.0.0.1:" + port + route, {
                waitUntil: "domcontentloaded",
                timeout: 30000,
              });
              assert.ok(response && response.ok(), "HTTP status " + response?.status());
              await expect(page.locator("main#main-content")).toBeVisible({ timeout: 15000 });
              if (js) {
                await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
                await expect(page.locator("html")).toHaveAttribute(
                  "data-theme-preference",
                  preference,
                );
              }
              // BATCH 40.1 FONT WAIT GUARD
              let fontTimer;
              try {
                record.fontsReady = await Promise.race([
                  page.evaluate(() => document.fonts.ready.then(() => true)),
                  new Promise((resolve) => {
                    fontTimer = setTimeout(() => resolve(false), 5000);
                  }),
                ]);

                if (!record.fontsReady) {
                  console.warn("FONT WAIT LIMIT:", engineName, name, route);
                }
              } finally {
                clearTimeout(fontTimer);
              }
              if (mode === "after" && route === "/resume") {
                const image = page.locator("[data-general-resume-image] img");
                await expect(image).toHaveCount(1);
                await image.scrollIntoViewIfNeeded();
                assert.ok(
                  decodeURIComponent((await image.getAttribute("src")) || "").includes(
                    "/images/resume/resume_image1.png",
                  ),
                  "Wrong General CV image",
                );
                await expect
                  .poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0), {
                    timeout: 15000,
                  })
                  .toBe(true);
              }
              record.metrics = await inspect(page);
              if (mode === "after" && targets.includes(route)) checkGeometry(route, record.metrics);
              if (
                engineName === "chromium" &&
                (targets.includes(route) || mainRoutes.includes(route))
              ) {
                await screenshotSections(page, route, directory);
              }
              if (record.metrics.scrollWidth > record.metrics.clientWidth + 2) {
                record.warning = "Horizontal overflow";
              }
            } catch (error) {
              record.error = String(error.message || error);
              failures.push({ engine: engineName, scenario: name, route, error: record.error });
              console.error("FAIL", engineName, name, route, record.error);
            }
            results.push(record);
            console.log(
              record.error ? "ROUTE FAILED:" : "ROUTE COMPLETED:",
              engineName,
              name,
              route,
            );
          }
        } finally {
          await context.close();
        }
      }
    } finally {
      await browser.close();
    }
  }
}

run()
  .catch((error) => {
    failures.push({ error: String(error.stack || error) });
  })
  .finally(() => {
    const overflow = results.filter((result) => result.warning);
    const report = {
      mode,
      routeCount: routes.length,
      checks: results.length,
      failures,
      overflow,
      results,
    };
    fs.writeFileSync(path.join(output, "layout-report.json"), JSON.stringify(report, null, 2));
    console.log(
      "LAYOUT_AUDIT_RESULT",
      JSON.stringify({
        mode,
        routes: routes.length,
        checks: results.length,
        failures: failures.length,
        overflow: overflow.length,
        output,
      }),
    );
    if (failures.length) process.exitCode = 1;
  });
