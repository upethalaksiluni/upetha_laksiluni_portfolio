"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const port = Number(process.env.PORTFOLIO_TEST_PORT || "3000");
const output = process.env.PORTFOLIO_CREDENTIAL_OUTPUT;
const expectedIds = [
  "higher-diploma",
  "aws-academy-cloud-foundations",
  "generative-ai-llm-learning",
  "sqlite-node-learning",
  "linux-beginners-learning",
].sort();

function inspectGeometry() {
  const rect = (element) => {
    const { x, y, right, bottom, width, height } = element.getBoundingClientRect();
    return { x, y, right, bottom, width, height };
  };
  const groups = Array.from(
    document.querySelectorAll('[data-credentials-page] [data-balanced-grid="credentials"]'),
    (grid) => {
      const gridStyle = getComputedStyle(grid);
      return {
        bounds: rect(grid),
        gap: parseFloat(gridStyle.columnGap),
        cards: Array.from(grid.children, (card) => {
          const css = getComputedStyle(card);
          const body = card.firstElementChild;
          const preview = card.querySelector(":scope > [data-credential-excerpt]");
          const link = preview?.querySelector("a");
          const image = preview?.querySelector("img");
          const padding = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight);
          return {
            id: card.getAttribute("data-credential-record"),
            evidence: card.getAttribute("data-evidence"),
            bounds: rect(card),
            contentWidth: card.clientWidth - padding,
            columnGap: parseFloat(css.columnGap),
            body: rect(body),
            notice: rect(body.lastElementChild),
            preview: preview && rect(preview),
            link: link && {
              href: link.getAttribute("href"),
              target: link.target,
              rel: link.rel,
              height: rect(link).height,
            },
            image: image && {
              loaded: image.complete && image.naturalWidth > 0,
              alt: image.alt,
              src: image.getAttribute("src"),
            },
            overflow: card.scrollWidth > card.clientWidth + 2,
            bodyOverflow: body.scrollWidth > body.clientWidth + 2,
          };
        }),
      };
    },
  );
  return {
    groups,
    rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
    viewport: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  };
}

function verifyGeometry(result) {
  const { groups, rem } = result;
  assert.ok(result.scroll <= result.viewport + 2, "Page horizontal overflow");
  assert.equal(groups.length, 3, "Expected three credential categories");
  assert.deepEqual(
    groups.map((g) => g.cards.length),
    [1, 1, 3],
  );
  assert.deepEqual(groups.flatMap((g) => g.cards.map((c) => c.id)).sort(), expectedIds);
  for (const group of groups) {
    const { cards, bounds, gap } = group;
    const columns =
      cards.length === 1 ? 1 : bounds.width >= 78 * rem ? 3 : bounds.width >= 52 * rem ? 2 : 1;
    const expectedWidth = (bounds.width - (columns - 1) * gap) / columns;
    const rows = [];
    for (const card of cards) {
      assert.ok(
        Math.abs(card.bounds.width - expectedWidth) <= 3,
        card.id + ": incorrect card width " + card.bounds.width + " expected " + expectedWidth,
      );
      const row = rows.find((r) => Math.abs(r[0].bounds.y - card.bounds.y) <= 3);
      if (row) row.push(card);
      else rows.push([card]);
      assert.ok(!card.overflow && !card.bodyOverflow, card.id + ": content overflow");
      assert.ok(
        Math.abs(card.notice.width - card.body.width) <= 3,
        card.id + ": compressed evidence notice",
      );
      assert.ok(
        card.preview && card.link && card.image?.loaded && card.image.alt,
        card.id + ": missing or unloaded approved preview",
      );
      assert.ok(
        card.link.href.startsWith("/images/credentials/"),
        card.id + ": incorrect public link",
      );
      assert.equal(card.link.target, "_blank");
      assert.ok(card.link.rel.split(" ").includes("noopener"));
      assert.ok(card.link.height >= 43, card.id + ": undersized view-document action");
      const horizontal =
        card.evidence === "document-reviewed" && card.contentWidth >= 42 * rem + card.columnGap + 2;
      if (horizontal) {
        assert.ok(card.preview.x >= card.body.right - 2, card.id + ": columns overlap or stack");
        assert.ok(
          Math.abs(card.preview.y - card.body.y) <= 3,
          card.id + ": columns are misaligned",
        );
        assert.ok(card.body.width >= 24 * rem - 3, card.id + ": text too narrow");
        assert.ok(card.preview.width >= 18 * rem - 3, card.id + ": preview too narrow");
      } else if (
        card.evidence !== "document-reviewed" ||
        card.contentWidth < 42 * rem + card.columnGap - 2
      ) {
        assert.ok(
          card.preview.y >= card.body.bottom - 2,
          card.id + ": narrow card has not stacked",
        );
        assert.ok(
          Math.abs(card.body.width - card.contentWidth) <= 3,
          card.id + ": narrow text column",
        );
        assert.ok(
          Math.abs(card.preview.width - card.contentWidth) <= 3,
          card.id + ": narrow preview",
        );
      }
    }
    assert.equal(rows.length, Math.ceil(cards.length / columns));
    for (const row of rows) {
      const left = row[0].bounds.x;
      const right = row[row.length - 1].bounds.right;
      assert.ok(
        Math.abs(left - bounds.x - (bounds.right - right)) <= 3,
        "Incomplete row not centred",
      );
      assert.ok(
        row.every((card) => Math.abs(card.bounds.height - row[0].bounds.height) <= 3),
        "Unequal card heights",
      );
    }
  }
}

function selfTest() {
  const rect = (x, y, width, height) => ({
    x,
    y,
    width,
    height,
    right: x + width,
    bottom: y + height,
  });
  function fixture(width) {
    const rem = 16;
    const gap = 16;
    const groups = [[expectedIds[0]], [expectedIds[1]], expectedIds.slice(2)].map(
      (ids, groupIndex) => {
        const columns = ids.length === 1 ? 1 : width >= 1248 ? 3 : width >= 832 ? 2 : 1;
        const cardWidth = (width - (columns - 1) * gap) / columns;
        const cards = ids.map((id, index) => {
          const rowIndex = Math.floor(index / columns);
          const rowSize = Math.min(columns, ids.length - rowIndex * columns);
          const rowWidth = rowSize * cardWidth + (rowSize - 1) * gap;
          const x = (width - rowWidth) / 2 + (index % columns) * (cardWidth + gap);
          const y = rowIndex * 600;
          const contentWidth = cardWidth - 40;
          const columnGap = 24;
          const horizontal = groupIndex < 2 && contentWidth >= 42 * rem + columnGap;
          const textWidth = horizontal
            ? ((contentWidth - columnGap - 42 * rem) * 2) / 3 + 24 * rem
            : contentWidth;
          const body = rect(x + 20, y + 20, textWidth, 300);
          const preview = horizontal
            ? rect(body.right + columnGap, body.y, contentWidth - textWidth - columnGap, 200)
            : rect(body.x, body.bottom + gap, contentWidth, 200);
          return {
            id,
            evidence: groupIndex < 2 ? "document-reviewed" : "self-reported",
            bounds: rect(x, y, cardWidth, 560),
            contentWidth,
            columnGap,
            body,
            notice: rect(body.x, body.bottom - 100, body.width, 100),
            preview,
            link: {
              href: "/images/credentials/example.jpg",
              target: "_blank",
              rel: "noopener noreferrer",
              height: 44,
            },
            image: { loaded: true, alt: "Preview" },
            overflow: false,
            bodyOverflow: false,
          };
        });
        return { bounds: rect(0, 0, width, 1800), gap, cards };
      },
    );
    return { groups, rem, viewport: width, scroll: width };
  }
  for (const width of [300, 600, 850, 1100, 1300]) verifyGeometry(fixture(width));
  const narrow = fixture(1300);
  narrow.groups[0].cards[0].bounds.width = 428;
  assert.throws(() => verifyGeometry(narrow), /incorrect card width/);
  const squeezed = fixture(600);
  squeezed.groups[0].cards[0].preview.y = 20;
  assert.throws(() => verifyGeometry(squeezed), /has not stacked/);
  const uneven = fixture(900);
  const final = uneven.groups[2].cards[2].bounds;
  final.x -= 20;
  final.right -= 20;
  assert.throws(() => verifyGeometry(uneven), /not centred/);
  const overflow = fixture(300);
  overflow.groups[0].cards[0].bodyOverflow = true;
  assert.throws(() => verifyGeometry(overflow), /overflow/);
  console.log("PASS: five responsive geometry fixtures and four regression-rejection self-tests");
}

async function main() {
  const { chromium, firefox, webkit } = require("@playwright/test");
  const { AxeBuilder } = require("@axe-core/playwright");
  assert.ok(output, "Set PORTFOLIO_CREDENTIAL_OUTPUT.");
  fs.mkdirSync(output, { recursive: true });
  const records = [];
  const failures = [];
  for (const [engineName, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch({ headless: true });
    try {
      for (const width of [1920, 1440, 1024, 768, 390, 320]) {
        for (const theme of ["dark", "light"]) {
          const scenario = engineName + "-" + width + "-" + theme;
          const context = await browser.newContext({
            viewport: { width, height: 900 },
            colorScheme: theme,
            reducedMotion: "reduce",
          });
          const page = await context.newPage();
          try {
            await context.addInitScript((value) => {
              localStorage.setItem("upetha-portfolio-theme", value);
              localStorage.setItem("upetha-portfolio-animation", "system");
            }, theme);
            const response = await page.goto("http://127.0.0.1:" + port + "/credentials", {
              waitUntil: "domcontentloaded",
            });
            assert.ok(response?.ok(), "Credentials request failed");
            assert.equal(new URL(page.url()).pathname, "/credentials");
            await page.locator("main#main-content h1").waitFor({ state: "visible" });
            await page.waitForFunction(
              (value) => document.documentElement.dataset.theme === value,
              theme,
            );
            await page.evaluate(() => document.fonts.ready);
            for (const image of await page.locator("[data-credential-excerpt] img").all()) {
              await image.scrollIntoViewIfNeeded();
              await image.evaluate(async (img) => {
                const timeout = 15000;
                const started = performance.now();

                while (performance.now() - started < timeout) {
                  if (
                    img.isConnected &&
                    img.complete &&
                    img.naturalWidth > 0 &&
                    img.naturalHeight > 0
                  ) {
                    return;
                  }

                  await new Promise((resolve) => setTimeout(resolve, 100));
                }

                throw new Error(
                  "Credential image failed to load: " +
                    JSON.stringify({
                      src: img.currentSrc || img.getAttribute("src"),
                      complete: img.complete,
                      naturalWidth: img.naturalWidth,
                      naturalHeight: img.naturalHeight,
                      loading: img.loading,
                      connected: img.isConnected,
                    }),
                );
              });
            }
            await page.evaluate(() => window.scrollTo(0, 0));
            const geometry = await page.evaluate(inspectGeometry);
            await page.screenshot({
              path: path.join(output, scenario + ".jpg"),
              type: "jpeg",
              quality: 80,
              fullPage: true,
              animations: "disabled",
            });
            verifyGeometry(geometry);
            const axe = await new AxeBuilder({ page })
              .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
              .analyze();
            assert.equal(
              axe.violations.length,
              0,
              JSON.stringify(
                axe.violations.map((r) => ({ id: r.id, nodes: r.nodes.map((n) => n.target) })),
              ),
            );
            records.push({
              scenario,
              geometry,
              incomplete: axe.incomplete.map((r) => ({
                id: r.id,
                nodes: r.nodes.map((n) => n.target),
              })),
            });
            console.log("PASS", scenario);
          } catch (error) {
            failures.push({ scenario, error: String(error) });
            console.error("FAIL", scenario, String(error));
          } finally {
            await context.close();
          }
        }
      }
    } finally {
      await browser.close();
    }
  }
  fs.writeFileSync(
    path.join(output, "credentials-layout-report.json"),
    JSON.stringify({ records, failures }, null, 2),
  );
  console.log(
    "CREDENTIAL_LAYOUT_RESULT",
    JSON.stringify({
      checks: records.length + failures.length,
      passed: records.length,
      failures: failures.length,
      expected: 36,
      output,
    }),
  );
  if (failures.length || records.length !== 36) process.exitCode = 1;
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
