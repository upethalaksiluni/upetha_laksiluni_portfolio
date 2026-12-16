// @vitest-environment jsdom

import { act, createElement, type ComponentProps } from "react";

import { createRoot, type Root } from "react-dom/client";

import { renderToStaticMarkup } from "react-dom/server";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ProjectGallery } from "@/components/sections/projects/ProjectGallery";

import { PROJECTS } from "@/content/projects";

import { getPublicProjectGallery } from "@/lib/projects/project-utils";

import { isPublicProjectGalleryImage } from "@/lib/projects/project-security";

import type { ProjectGalleryImage } from "@/types/project";

import { PROJECT_GALLERY_FIXTURE } from "../fixtures/project-gallery.fixture";

/**
 * Browser-like DOM environment is explicitly required
 * for the interactive lifecycle tests.
 *
 * Next.js Image is replaced with a native image element.
 * Native browser modal behaviour and Next.js optimisation
 * are validated separately through Playwright.
 */

vi.mock("next/image", () => ({
  default: (props: ComponentProps<"img">) => createElement("img", props),
}));

const fixture = PROJECT_GALLERY_FIXTURE;

/* ======================================================
 * GROUP A — Evidence, security and public visibility
 * ====================================================== */

describe("Project gallery evidence and visibility", () => {
  it("has valid separate populated test records", () => {
    expect(fixture).toHaveLength(3);

    expect(fixture.every(isPublicProjectGalleryImage)).toBe(true);

    expect(fixture.every((image) => image.caption.includes("not an application screenshot"))).toBe(
      true,
    );
  });

  it("sorts public images without mutating the original data", () => {
    const reversed = [...fixture].reverse();

    const project = {
      ...PROJECTS[0],

      gallery: reversed,
    };

    expect(getPublicProjectGallery(project)).toEqual(fixture);

    expect(reversed[0]).toEqual(fixture[2]);
  });

  it.each([
    {
      visible: false,
    },

    {
      verification: "pending-review" as const,
    },

    {
      src: "https://example.com/cover.jpg",
    },

    {
      src: "/images/projects/../secret.jpg",
    },

    {
      src: "/images/projects/test%2Fcover.jpg",
    },

    {
      src: "/images/projects/test/cover.svg",
    },

    {
      alt: " ",
    },

    {
      width: 0,
    },

    {
      height: -1,
    },
  ])(
    "rejects unavailable or invalid image metadata: %j",

    (change) => {
      const invalid = {
        ...fixture[0],

        ...change,
      };

      expect(isPublicProjectGalleryImage(invalid)).toBe(false);

      expect(
        getPublicProjectGallery({
          ...PROJECTS[0],

          gallery: [invalid, fixture[1]],
        }),
      ).toEqual([fixture[1]]);
    },
  );

  it("returns no gallery for an unpublished project", () => {
    expect(
      getPublicProjectGallery({
        ...PROJECTS[0],

        published: false,

        gallery: fixture,
      }),
    ).toEqual([]);
  });

  it("does not publish any test fixture IDs in the real catalogue", () => {
    const ids = new Set<string>(fixture.map((image) => image.id));

    for (const project of PROJECTS) {
      expect(project.gallery.some((image) => ids.has(image.id))).toBe(false);
    }
  });
});

/* ======================================================
 * GROUP B — Server-rendered gallery markup
 * ====================================================== */

describe("Project gallery server markup", () => {
  it("renders an honest empty state without a dialog", () => {
    const html = renderToStaticMarkup(<ProjectGallery images={[]} />);

    expect(html).toContain("No screenshots are currently published");

    expect(html).not.toContain("data-project-gallery-dialog");
  });

  it("renders direct image links, alternative text and captions before hydration", () => {
    const html = renderToStaticMarkup(<ProjectGallery images={fixture} />);

    for (const image of fixture) {
      expect(html).toContain(`href="${image.src}"`);

      expect(html).toContain(image.alt);

      expect(html).toContain(image.caption);
    }

    expect(html).not.toContain("Loading image");
  });
});

/* ======================================================
 * GROUP C — Interactive gallery lifecycle
 * ====================================================== */

describe("Project gallery interactive lifecycle", () => {
  let container: HTMLDivElement | undefined;

  let root: Root | undefined;

  let dialogDescriptors:
    | {
        showModal?: PropertyDescriptor;

        close?: PropertyDescriptor;
      }
    | undefined;

  let bodyStyle: string | undefined;

  let htmlStyle: string | undefined;

  /**
   * Locate an element inside the isolated test root.
   */

  function find<T extends Element = HTMLElement>(selector: string): T {
    if (!container) {
      throw new Error("Gallery test container has not been initialized.");
    }

    const element = container.querySelector<T>(selector);

    if (!element) {
      throw new Error(`Missing element: ${selector}`);
    }

    return element;
  }

  /**
   * Render a populated, single-image or empty gallery.
   */

  function render(images: readonly ProjectGalleryImage[] = fixture) {
    if (!root) {
      throw new Error("Gallery React root has not been initialized.");
    }

    const currentRoot = root;

    act(() => {
      currentRoot.render(<ProjectGallery images={images} />);
    });
  }

  /**
   * Dispatch a normal click event.
   */

  function click(selector: string) {
    act(() => {
      find<HTMLElement>(selector).click();
    });
  }

  /**
   * Dispatch keyboard navigation inside the dialog.
   */

  function key(keyValue: string) {
    act(() => {
      find("dialog").dispatchEvent(
        new KeyboardEvent(
          "keydown",

          {
            key: keyValue,

            bubbles: true,
          },
        ),
      );
    });
  }

  /**
   * Return the current image position.
   */

  function counter() {
    return find("[data-gallery-counter]").textContent;
  }

  beforeEach(() => {
    container = undefined;

    root = undefined;

    dialogDescriptors = undefined;

    bodyStyle = undefined;

    htmlStyle = undefined;

    /**
     * Fail with a clear diagnostic if Vitest
     * did not initialize a DOM environment.
     */

    if (typeof document === "undefined" || typeof window === "undefined") {
      throw new Error("Project gallery lifecycle tests require a DOM environment.");
    }

    if (typeof HTMLDialogElement === "undefined") {
      throw new Error("HTMLDialogElement is unavailable in the selected DOM environment.");
    }

    vi.stubGlobal(
      "IS_REACT_ACT_ENVIRONMENT",

      true,
    );

    htmlStyle = document.documentElement.style.cssText;

    bodyStyle = document.body.style.cssText;

    container = document.createElement("div");

    document.body.appendChild(container);

    root = createRoot(container);

    /**
     * Preserve original native dialog descriptors.
     */

    dialogDescriptors = {
      showModal: Object.getOwnPropertyDescriptor(
        HTMLDialogElement.prototype,

        "showModal",
      ),

      close: Object.getOwnPropertyDescriptor(
        HTMLDialogElement.prototype,

        "close",
      ),
    };

    /**
     * Mock native dialog opening.
     */

    Object.defineProperty(
      HTMLDialogElement.prototype,

      "showModal",

      {
        configurable: true,

        value(this: HTMLDialogElement) {
          this.setAttribute(
            "open",

            "",
          );
        },
      },
    );

    /**
     * Mock native dialog closing.
     */

    Object.defineProperty(
      HTMLDialogElement.prototype,

      "close",

      {
        configurable: true,

        value(this: HTMLDialogElement) {
          this.removeAttribute("open");

          this.dispatchEvent(new Event("close"));
        },
      },
    );
  });

  afterEach(() => {
    /**
     * Cleanup must tolerate partially initialized tests.
     */

    try {
      if (root) {
        const currentRoot = root;

        act(() => {
          currentRoot.unmount();
        });
      }
    } finally {
      root = undefined;

      container?.remove();

      container = undefined;

      if (typeof document !== "undefined") {
        if (htmlStyle !== undefined) {
          document.documentElement.style.cssText = htmlStyle;
        }

        if (bodyStyle !== undefined) {
          document.body.style.cssText = bodyStyle;
        }
      }

      if (dialogDescriptors && typeof HTMLDialogElement !== "undefined") {
        for (const name of ["showModal", "close"] as const) {
          const descriptor = dialogDescriptors[name];

          if (descriptor) {
            Object.defineProperty(
              HTMLDialogElement.prototype,

              name,

              descriptor,
            );
          } else {
            Reflect.deleteProperty(
              HTMLDialogElement.prototype,

              name,
            );
          }
        }
      }

      dialogDescriptors = undefined;

      htmlStyle = undefined;

      bodyStyle = undefined;

      vi.unstubAllGlobals();
    }
  });

  /* --------------------------------------------------
   * Modal opening, focus and scroll locking
   * -------------------------------------------------- */

  it("opens the requested image, focuses close and locks scrolling", () => {
    render();

    click('[data-gallery-item="test-gallery-interface"] a');

    expect(find<HTMLDialogElement>("dialog").open).toBe(true);

    expect(counter()).toBe("2 of 3");

    expect(document.activeElement).toBe(find('[aria-label="Close image viewer"]'));

    expect(document.documentElement.style.overflowY).toBe("hidden");

    expect(document.body.style.overflowY).toBe("hidden");
  });

  /* --------------------------------------------------
   * Previous and next image navigation
   * -------------------------------------------------- */

  it("wraps through images using buttons and arrow keys", () => {
    render();

    click("[data-gallery-item] a");

    click('[aria-label="Previous gallery image"]');

    expect(counter()).toBe("3 of 3");

    key("ArrowRight");

    expect(counter()).toBe("1 of 3");

    click('[aria-label="Next gallery image"]');

    expect(counter()).toBe("2 of 3");

    key("ArrowLeft");

    expect(counter()).toBe("1 of 3");
  });

  /* --------------------------------------------------
   * Mobile horizontal swipe interaction
   * -------------------------------------------------- */

  it("uses horizontal swipes but ignores vertical scrolling gestures", () => {
    render();

    click("[data-gallery-item] a");

    const target = find("dialog [data-gallery-swipe]");

    function swipe(
      dx: number,

      dy: number,
    ) {
      const start = new Event(
        "touchstart",

        {
          bubbles: true,
        },
      );

      Object.defineProperty(
        start,

        "touches",

        {
          value: [
            {
              clientX: 120,

              clientY: 120,
            },
          ],
        },
      );

      const end = new Event(
        "touchend",

        {
          bubbles: true,
        },
      );

      Object.defineProperties(
        end,

        {
          touches: {
            value: [],
          },

          changedTouches: {
            value: [
              {
                clientX: 120 + dx,

                clientY: 120 + dy,
              },
            ],
          },
        },
      );

      act(() => {
        target.dispatchEvent(start);

        target.dispatchEvent(end);
      });
    }

    swipe(-85, 5);

    expect(counter()).toBe("2 of 3");

    swipe(5, 90);

    expect(counter()).toBe("2 of 3");

    swipe(85, 5);

    expect(counter()).toBe("1 of 3");
  });

  /* --------------------------------------------------
   * Focus restoration and style preservation
   * -------------------------------------------------- */

  it("restores focus to the original thumbnail and preserves previous scroll styles", () => {
    document.body.style.overflowY = "auto";

    document.documentElement.style.overflowX = "clip";

    render();

    const trigger = find<HTMLElement>('[data-gallery-item="test-gallery-interface"] a');

    trigger.focus();

    click('[data-gallery-item="test-gallery-interface"] a');

    click('[aria-label="Next gallery image"]');

    click('[aria-label="Close image viewer"]');

    expect(find<HTMLDialogElement>("dialog").open).toBe(false);

    expect(document.activeElement).toBe(trigger);

    expect(document.body.style.overflowY).toBe("auto");

    expect(document.documentElement.style.overflowX).toBe("clip");
  });

  /* --------------------------------------------------
   * Escape-to-close behaviour
   * -------------------------------------------------- */

  it("handles the native Escape cancel event", () => {
    render();

    click("[data-gallery-item] a");

    act(() => {
      find("dialog").dispatchEvent(
        new Event(
          "cancel",

          {
            bubbles: true,

            cancelable: true,
          },
        ),
      );
    });

    expect(find<HTMLDialogElement>("dialog").open).toBe(false);

    expect(counter()).toBe("");
  });

  /* --------------------------------------------------
   * Component unmount cleanup
   * -------------------------------------------------- */

  it("restores background scrolling on unmount while open", () => {
    document.body.style.overflowY = "scroll";

    render();

    click("[data-gallery-item] a");

    act(() => {
      root?.unmount();
    });

    root = undefined;

    expect(document.body.style.overflowY).toBe("scroll");
  });

  /* --------------------------------------------------
   * Single-image gallery
   * -------------------------------------------------- */

  it("does not show previous and next buttons for one image", () => {
    render([fixture[0]]);

    click("[data-gallery-item] a");

    expect(counter()).toBe("1 of 1");

    if (!container) {
      throw new Error("Gallery test container is unavailable.");
    }

    expect(container.querySelector('[aria-label="Next gallery image"]')).toBeNull();

    expect(container.querySelector('[aria-label="Previous gallery image"]')).toBeNull();
  });

  /* --------------------------------------------------
   * Loading, error and navigation recovery
   * -------------------------------------------------- */

  it("reports image loading, error and recovery when navigating", () => {
    render();

    click("[data-gallery-item] a");

    expect(find("dialog [data-gallery-image-state]").getAttribute("data-gallery-image-state")).toBe(
      "loading",
    );

    act(() => {
      find("dialog img").dispatchEvent(new Event("error"));
    });

    expect(find("dialog").textContent).toContain("Image could not be loaded.");

    expect(find("dialog a").getAttribute("href")).toBe(fixture[0].src);

    click('[aria-label="Next gallery image"]');

    act(() => {
      find("dialog img").dispatchEvent(new Event("load"));
    });

    expect(find("dialog [data-gallery-image-state]").getAttribute("data-gallery-image-state")).toBe(
      "ready",
    );
  });
});
