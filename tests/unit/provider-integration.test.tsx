// @vitest-environment jsdom

import { StrictMode, type ReactNode } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ThemeProvider from "@/components/providers/ThemeProvider";
import NavigationProvider from "@/components/providers/NavigationProvider";
import AnimationProvider from "@/components/providers/AnimationProvider";

import { THEME_CONFIG, THEME_INITIALIZATION_SCRIPT } from "@/config/theme.config";

import { ANIMATION_CONFIG, ANIMATION_INITIALIZATION_SCRIPT } from "@/config/animation.config";

import { NAVIGATION_CONFIG } from "@/config/navigation.config";

import { useTheme } from "@/hooks/useTheme";
import { useNavigation } from "@/hooks/useNavigation";
import { useAnimation } from "@/hooks/useAnimation";

import { refreshSidebarPreference, saveSidebarPreference } from "@/lib/utils/sidebar-storage";

import type { ResolvedTheme, ThemePreference } from "@/types/theme";

import type { AnimationPreference } from "@/types/animation";

import type { SidebarPreference } from "@/types/navigation";

type MotionPolicy = "full" | "reduced" | "disabled";

type MediaListener = () => void;

interface ExpectedState {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  animation: AnimationPreference;
  motion: MotionPolicy;
  sidebar: SidebarPreference;
  mobileOpen: boolean;
}

const ROOT = document.documentElement;

const DEFAULT_STATE: ExpectedState = {
  theme: "dark",
  resolvedTheme: "dark",
  animation: "system",
  motion: "full",
  sidebar: "expanded",
  mobileOpen: false,
};

const ROOT_ATTRIBUTES = [
  THEME_CONFIG.preferenceAttribute,
  THEME_CONFIG.themeAttribute,
  ANIMATION_CONFIG.preferenceAttribute,
  ANIMATION_CONFIG.motionAttribute,
] as const;

/**
 * Controlled MediaQueryList implementation.
 *
 * Each browser query has its own state and independent
 * modern and legacy listener registries.
 */
function createMediaQuery(media: string, initialMatches: boolean) {
  let matches = initialMatches;

  const modernListeners = new Set<MediaListener>();
  const legacyListeners = new Set<MediaListener>();

  const addEventListener = vi.fn((_type: string, listener: MediaListener) => {
    modernListeners.add(listener);
  });

  const removeEventListener = vi.fn((_type: string, listener: MediaListener) => {
    modernListeners.delete(listener);
  });

  const addListener = vi.fn((listener: MediaListener) => {
    legacyListeners.add(listener);
  });

  const removeListener = vi.fn((listener: MediaListener) => {
    legacyListeners.delete(listener);
  });

  const query = {
    get matches() {
      return matches;
    },

    media,

    onchange: null,

    addEventListener,

    removeEventListener,

    addListener,

    removeListener,

    dispatchEvent: vi.fn(() => true),
  } as unknown as MediaQueryList;

  function emit(): void {
    for (const listener of [...modernListeners]) {
      listener();
    }

    for (const listener of [...legacyListeners]) {
      listener();
    }
  }

  function setMatches(value: boolean): void {
    if (matches === value) {
      return;
    }

    matches = value;

    emit();
  }

  function clearListeners(): void {
    modernListeners.clear();

    legacyListeners.clear();
  }

  return {
    query,
    modernListeners,
    legacyListeners,
    addEventListener,
    removeEventListener,
    addListener,
    removeListener,
    emit,
    setMatches,
    clearListeners,
  };
}

/**
 * Install independently controlled browser media queries.
 */
function createBrowserController() {
  const theme = createMediaQuery(THEME_CONFIG.mediaQuery, false);

  const motion = createMediaQuery(ANIMATION_CONFIG.mediaQuery, false);

  const desktop = createMediaQuery(NAVIGATION_CONFIG.desktopMediaQuery, true);

  const queries = new Map<string, MediaQueryList>([
    [THEME_CONFIG.mediaQuery, theme.query],
    [ANIMATION_CONFIG.mediaQuery, motion.query],
    [NAVIGATION_CONFIG.desktopMediaQuery, desktop.query],
  ]);

  const additionalQueries = new Map<string, ReturnType<typeof createMediaQuery>>();

  const matchMedia = vi.fn((query: string): MediaQueryList => {
    const existing = queries.get(query);

    if (existing) {
      return existing;
    }

    const additional = additionalQueries.get(query);

    if (additional) {
      return additional.query;
    }

    const created = createMediaQuery(query, false);

    additionalQueries.set(query, created);

    return created.query;
  });

  function install(): void {
    vi.stubGlobal("matchMedia", matchMedia);
  }

  function setViewport(width: number): void {
    vi.stubGlobal("innerWidth", width);

    desktop.setMatches(width >= NAVIGATION_CONFIG.desktopBreakpoint);

    window.dispatchEvent(new Event("resize"));
  }

  function dispose(): void {
    theme.clearListeners();

    motion.clearListeners();

    desktop.clearListeners();

    for (const additional of additionalQueries.values()) {
      additional.clearListeners();
    }

    additionalQueries.clear();
  }

  return {
    theme,
    motion,
    desktop,
    matchMedia,
    install,
    setViewport,
    dispose,
  };
}

type BrowserController = ReturnType<typeof createBrowserController>;

let browser: BrowserController;

/**
 * Execute the actual production initialization scripts.
 *
 * This mirrors the initialization order in the root layout.
 */
function initializeDocument(): void {
  const initializeTheme = new Function("window", "document", THEME_INITIALIZATION_SCRIPT);

  const initializeAnimation = new Function("window", "document", ANIMATION_INITIALIZATION_SCRIPT);

  initializeTheme(window, document);

  initializeAnimation(window, document);

  refreshSidebarPreference();
}

/**
 * Restore the test document to a deterministic state.
 */
function resetDocument(): void {
  for (const attribute of ROOT_ATTRIBUTES) {
    ROOT.removeAttribute(attribute);
  }
}

/**
 * Production provider composition.
 *
 * No application provider, store or hook is mocked.
 */
function ProviderTree({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <ThemeProvider>
      <NavigationProvider>
        <AnimationProvider>{children}</AnimationProvider>
      </NavigationProvider>
    </ThemeProvider>
  );
}

/**
 * Combined consumer using all three production hooks.
 */
function StateProbe({
  id = "primary",
}: Readonly<{
  id?: string;
}>) {
  const theme = useTheme();

  const navigation = useNavigation();

  const animation = useAnimation();

  const motion: MotionPolicy = !animation.animationsEnabled
    ? "disabled"
    : animation.shouldReduceMotion
      ? "reduced"
      : "full";

  return (
    <section aria-label={`${id} integration probe`}>
      <output data-testid={`${id}-theme`}>{theme.preference}</output>

      <output data-testid={`${id}-resolved-theme`}>{theme.resolvedTheme}</output>

      <output data-testid={`${id}-animation`}>{animation.preference}</output>

      <output data-testid={`${id}-motion`}>{motion}</output>

      <output data-testid={`${id}-reduced`}>{String(animation.shouldReduceMotion)}</output>

      <output data-testid={`${id}-enabled`}>{String(animation.animationsEnabled)}</output>

      <output data-testid={`${id}-sidebar`}>{navigation.sidebarPreference}</output>

      <output data-testid={`${id}-collapsed`}>{String(navigation.isSidebarCollapsed)}</output>

      <output data-testid={`${id}-mobile-open`}>{String(navigation.isMobileNavigationOpen)}</output>

      <button type="button" onClick={() => theme.setTheme("dark")}>
        {id} theme dark
      </button>

      <button type="button" onClick={() => theme.setTheme("light")}>
        {id} theme light
      </button>

      <button type="button" onClick={() => theme.setTheme("system")}>
        {id} theme system
      </button>

      <button type="button" onClick={() => animation.setPreference("system")}>
        {id} animation system
      </button>

      <button type="button" onClick={() => animation.setPreference("reduced")}>
        {id} animation reduced
      </button>

      <button type="button" onClick={() => animation.setPreference("disabled")}>
        {id} animation disabled
      </button>

      <button type="button" onClick={() => navigation.setSidebarPreference("expanded")}>
        {id} sidebar expanded
      </button>

      <button type="button" onClick={() => navigation.setSidebarPreference("collapsed")}>
        {id} sidebar collapsed
      </button>

      <button type="button" onClick={navigation.toggleSidebar}>
        {id} sidebar toggle
      </button>

      <button type="button" onClick={navigation.openMobileNavigation}>
        {id} mobile open
      </button>

      <button type="button" onClick={navigation.closeMobileNavigation}>
        {id} mobile close
      </button>

      <button type="button" onClick={navigation.toggleMobileNavigation}>
        {id} mobile toggle
      </button>
    </section>
  );
}

function renderProviders(
  options: {
    id?: string;
    strict?: boolean;
    initialize?: boolean;
  } = {},
) {
  const { id = "primary", strict = false, initialize = true } = options;

  if (initialize) {
    initializeDocument();
  }

  const tree = (
    <ProviderTree>
      <StateProbe id={id} />
    </ProviderTree>
  );

  return render(strict ? <StrictMode>{tree}</StrictMode> : tree);
}

function click(action: string, id = "primary"): void {
  fireEvent.click(
    screen.getByRole("button", {
      name: `${id} ${action}`,
    }),
  );
}

/**
 * Verify all exposed provider state and derived values.
 *
 * Every scenario checks the complete combined state,
 * not only the provider being modified.
 */
function expectState(overrides: Partial<ExpectedState> = {}, id = "primary"): void {
  const expected = {
    ...DEFAULT_STATE,
    ...overrides,
  };

  const read = (field: string): string | null => screen.getByTestId(`${id}-${field}`).textContent;

  expect(read("theme")).toBe(expected.theme);

  expect(read("resolved-theme")).toBe(expected.resolvedTheme);

  expect(read("animation")).toBe(expected.animation);

  expect(read("motion")).toBe(expected.motion);

  expect(read("reduced")).toBe(String(expected.motion !== "full"));

  expect(read("enabled")).toBe(String(expected.motion !== "disabled"));

  expect(read("sidebar")).toBe(expected.sidebar);

  expect(read("collapsed")).toBe(String(expected.sidebar === "collapsed"));

  expect(read("mobile-open")).toBe(String(expected.mobileOpen));

  expect(ROOT.getAttribute(THEME_CONFIG.preferenceAttribute)).toBe(expected.theme);

  expect(ROOT.getAttribute(THEME_CONFIG.themeAttribute)).toBe(expected.resolvedTheme);

  expect(ROOT.getAttribute(ANIMATION_CONFIG.preferenceAttribute)).toBe(expected.animation);

  expect(ROOT.getAttribute(ANIMATION_CONFIG.motionAttribute)).toBe(expected.motion);
}

/**
 * Simulate a storage change from another document.
 *
 * StorageEvent does not automatically modify storage
 * in jsdom, so the persisted state is updated explicitly
 * before dispatching a genuine localStorage event.
 */
function dispatchStorageChange(
  key: string | null,
  newValue: string | null,
  storageArea: Storage | null = window.localStorage,
): void {
  const oldValue = key !== null && storageArea !== null ? storageArea.getItem(key) : null;

  act(() => {
    if (storageArea === window.localStorage) {
      if (key === null) {
        storageArea.clear();
      } else if (newValue === null) {
        storageArea.removeItem(key);
      } else {
        storageArea.setItem(key, newValue);
      }
    }

    window.dispatchEvent(
      new StorageEvent("storage", {
        key,
        oldValue,
        newValue,
        storageArea,
        url: window.location.href,
      }),
    );
  });
}

function seedPreferences(theme: string, animation: string, sidebar: string): void {
  window.localStorage.setItem(THEME_CONFIG.storageKey, theme);

  window.localStorage.setItem(ANIMATION_CONFIG.storageKey, animation);

  window.localStorage.setItem(NAVIGATION_CONFIG.storageKey, sidebar);
}

function expectPersistedPreferences(
  theme: string | null,
  animation: string | null,
  sidebar: string | null,
): void {
  expect(window.localStorage.getItem(THEME_CONFIG.storageKey)).toBe(theme);

  expect(window.localStorage.getItem(ANIMATION_CONFIG.storageKey)).toBe(animation);

  expect(window.localStorage.getItem(NAVIGATION_CONFIG.storageKey)).toBe(sidebar);
}

beforeEach(() => {
  cleanup();

  window.localStorage.clear();

  window.sessionStorage.clear();

  saveSidebarPreference(NAVIGATION_CONFIG.defaultSidebarPreference);

  window.localStorage.clear();

  refreshSidebarPreference();

  resetDocument();

  browser = createBrowserController();

  browser.install();

  browser.setViewport(1440);
});

afterEach(() => {
  try {
    cleanup();
  } finally {
    browser.dispose();

    vi.restoreAllMocks();

    vi.unstubAllGlobals();

    window.localStorage.clear();

    window.sessionStorage.clear();

    saveSidebarPreference(NAVIGATION_CONFIG.defaultSidebarPreference);

    window.localStorage.clear();

    refreshSidebarPreference();

    resetDocument();
  }
});

describe("Advanced provider integration", () => {
  describe("PI-A: Initialization and composition", () => {
    it("PI001: initializes all providers with default preferences", () => {
      renderProviders();

      expectState();

      expectPersistedPreferences(null, null, null);
    });

    it("PI002: restores independent persisted preferences", () => {
      seedPreferences("light", "disabled", "collapsed");

      renderProviders();

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI003: applies safe defaults for invalid persisted preferences", () => {
      seedPreferences("invalid-theme", "invalid-animation", "invalid-sidebar");

      renderProviders();

      expectState();
    });

    it("PI004: resolves independent system preferences", () => {
      seedPreferences("system", "system", "expanded");

      browser.theme.setMatches(false);

      browser.motion.setMatches(true);

      renderProviders();

      expectState({
        theme: "system",
        resolvedTheme: "light",
        motion: "reduced",
      });

      expectPersistedPreferences("system", "system", "expanded");
    });

    it("PI005: maintains context and document consistency through updates", () => {
      renderProviders();

      expectState();

      click("theme light");

      click("animation reduced");

      click("sidebar collapsed");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "reduced",
        motion: "reduced",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "reduced", "collapsed");
    });
  });

  describe("PI-B: Local and system preference isolation", () => {
    it("PI006: changes theme without modifying animation or sidebar state", () => {
      seedPreferences("dark", "disabled", "collapsed");

      renderProviders();

      click("theme light");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI007: changes animation without modifying theme or sidebar state", () => {
      seedPreferences("light", "system", "collapsed");

      renderProviders();

      click("animation disabled");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI008: changes sidebar without modifying theme or animation state", () => {
      seedPreferences("light", "reduced", "expanded");

      renderProviders();

      click("sidebar toggle");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "reduced",
        motion: "reduced",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "reduced", "collapsed");
    });

    it("PI009: isolates operating system colour-scheme changes", () => {
      seedPreferences("system", "disabled", "collapsed");

      renderProviders();

      expectState({
        theme: "system",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      act(() => {
        browser.theme.setMatches(true);
      });

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("system", "disabled", "collapsed");
    });

    it("PI010: isolates operating system reduced-motion changes", () => {
      seedPreferences("light", "system", "collapsed");

      renderProviders();

      expectState({
        theme: "light",
        resolvedTheme: "light",
        sidebar: "collapsed",
      });

      act(() => {
        browser.motion.setMatches(true);
      });

      expectState({
        theme: "light",
        resolvedTheme: "light",
        motion: "reduced",
        sidebar: "collapsed",
      });

      act(() => {
        browser.motion.setMatches(false);
      });

      expectState({
        theme: "light",
        resolvedTheme: "light",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "system", "collapsed");
    });

    it("PI011: closes mobile navigation at the desktop breakpoint", () => {
      seedPreferences("light", "disabled", "collapsed");

      browser.setViewport(390);

      renderProviders();

      click("mobile open");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
        mobileOpen: true,
      });

      act(() => {
        browser.setViewport(1440);
      });

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
        mobileOpen: false,
      });

      click("mobile open");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });
    });

    it("PI012: preserves explicit preferences during system changes", () => {
      seedPreferences("light", "disabled", "collapsed");

      renderProviders();

      act(() => {
        browser.theme.setMatches(true);

        browser.motion.setMatches(true);
      });

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      click("animation reduced");

      act(() => {
        browser.motion.setMatches(false);
      });

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "reduced",
        motion: "reduced",
        sidebar: "collapsed",
      });
    });
  });

  describe("PI-C: Cross-document storage synchronization", () => {
    it("PI013: synchronizes theme storage changes independently", () => {
      seedPreferences("dark", "disabled", "collapsed");

      renderProviders();

      dispatchStorageChange(THEME_CONFIG.storageKey, "light");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI014: synchronizes animation storage changes independently", () => {
      seedPreferences("light", "system", "collapsed");

      renderProviders();

      dispatchStorageChange(ANIMATION_CONFIG.storageKey, "disabled");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI015: synchronizes sidebar storage changes independently", () => {
      seedPreferences("light", "reduced", "expanded");

      renderProviders();

      dispatchStorageChange(NAVIGATION_CONFIG.storageKey, "collapsed");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "reduced",
        motion: "reduced",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "reduced", "collapsed");
    });

    it("PI016: ignores unrelated storage keys", () => {
      seedPreferences("light", "disabled", "collapsed");

      renderProviders();

      dispatchStorageChange("unrelated-integration-key", "dark");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI017: ignores storage events with a null storage area", () => {
      seedPreferences("light", "disabled", "collapsed");

      renderProviders();

      dispatchStorageChange(THEME_CONFIG.storageKey, "dark", null);

      dispatchStorageChange(ANIMATION_CONFIG.storageKey, "system", null);

      dispatchStorageChange(NAVIGATION_CONFIG.storageKey, "expanded", null);

      dispatchStorageChange(null, null, null);

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI018: ignores sessionStorage events for all providers", () => {
      seedPreferences("light", "disabled", "collapsed");

      renderProviders();

      dispatchStorageChange(THEME_CONFIG.storageKey, "dark", window.sessionStorage);

      dispatchStorageChange(ANIMATION_CONFIG.storageKey, "system", window.sessionStorage);

      dispatchStorageChange(NAVIGATION_CONFIG.storageKey, "expanded", window.sessionStorage);

      dispatchStorageChange(null, null, window.sessionStorage);

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI019: restores defaults after a localStorage clear event", () => {
      seedPreferences("light", "disabled", "collapsed");

      renderProviders();

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      dispatchStorageChange(null, null);

      expectState();

      expectPersistedPreferences(null, null, null);
    });

    it("PI020: handles invalid cross-document preferences safely", () => {
      seedPreferences("light", "disabled", "collapsed");

      renderProviders();

      dispatchStorageChange(THEME_CONFIG.storageKey, "invalid-theme");

      expectState({
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      dispatchStorageChange(ANIMATION_CONFIG.storageKey, "invalid-animation");

      expectState({
        sidebar: "collapsed",
      });

      dispatchStorageChange(NAVIGATION_CONFIG.storageKey, "invalid-sidebar");

      expectState();
    });
  });

  describe("PI-D: Browser capability and storage resilience", () => {
    it("PI021: initializes all providers without matchMedia", () => {
      seedPreferences("system", "system", "expanded");

      browser.setViewport(390);

      vi.stubGlobal("matchMedia", undefined);

      renderProviders();

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
      });

      click("mobile open");

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
        mobileOpen: true,
      });

      act(() => {
        browser.setViewport(1440);
      });

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
      });

      expectPersistedPreferences("system", "system", "expanded");
    });

    it("PI022: initializes all providers when matchMedia throws", () => {
      seedPreferences("system", "system", "collapsed");

      browser.setViewport(390);

      const unavailableMatchMedia = vi.fn(() => {
        throw new Error("Media query access denied");
      });

      vi.stubGlobal("matchMedia", unavailableMatchMedia);

      renderProviders();

      expect(unavailableMatchMedia).toHaveBeenCalledWith(THEME_CONFIG.mediaQuery);

      expect(unavailableMatchMedia).toHaveBeenCalledWith(ANIMATION_CONFIG.mediaQuery);

      expect(unavailableMatchMedia).toHaveBeenCalledWith(NAVIGATION_CONFIG.desktopMediaQuery);

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
        sidebar: "collapsed",
      });

      click("theme light");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        motion: "reduced",
        sidebar: "collapsed",
      });

      click("animation disabled");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      click("mobile open");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
        mobileOpen: true,
      });

      act(() => {
        browser.setViewport(1440);
      });

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI023: handles malformed media-query results safely", () => {
      seedPreferences("system", "system", "expanded");

      browser.setViewport(390);

      const invalidRegistration = vi.fn();

      vi.stubGlobal(
        "matchMedia",
        vi.fn((query: string) => {
          if (query === THEME_CONFIG.mediaQuery) {
            return null;
          }

          if (query === ANIMATION_CONFIG.mediaQuery) {
            return {
              matches: "false",
              addEventListener: invalidRegistration,
              removeEventListener: vi.fn(),
            };
          }

          return {
            matches: 1,
            addEventListener: invalidRegistration,
            removeEventListener: vi.fn(),
          };
        }),
      );

      renderProviders();

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
      });

      expect(invalidRegistration).not.toHaveBeenCalled();

      click("mobile open");

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
        mobileOpen: true,
      });

      act(() => {
        browser.setViewport(1440);
      });

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
      });

      expectPersistedPreferences("system", "system", "expanded");
    });

    it("PI024: synchronizes providers independently through legacy media-query listeners", () => {
      seedPreferences("system", "system", "collapsed");

      browser.setViewport(390);

      const mediaQueries = [browser.theme, browser.motion, browser.desktop];

      for (const media of mediaQueries) {
        Object.defineProperty(media.query, "addEventListener", {
          configurable: true,
          value: undefined,
        });

        Object.defineProperty(media.query, "removeEventListener", {
          configurable: true,
          value: undefined,
        });
      }

      const view = renderProviders();

      for (const media of mediaQueries) {
        expect(media.modernListeners.size).toBe(0);

        expect(media.legacyListeners.size).toBe(1);

        expect(media.addListener).toHaveBeenCalledTimes(1);
      }

      expectState({
        theme: "system",
        resolvedTheme: "light",
        sidebar: "collapsed",
      });

      click("mobile open");

      act(() => {
        browser.theme.setMatches(true);
      });

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        sidebar: "collapsed",
        mobileOpen: true,
      });

      act(() => {
        browser.motion.setMatches(true);
      });

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
        sidebar: "collapsed",
        mobileOpen: true,
      });

      act(() => {
        browser.desktop.setMatches(true);
      });

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("system", "system", "collapsed");

      view.unmount();

      for (const media of mediaQueries) {
        expect(media.legacyListeners.size).toBe(0);

        expect(media.removeListener).toHaveBeenCalledTimes(1);
      }
    });

    it("PI025: safely falls back after partial modern listener registration failure", () => {
      seedPreferences("system", "system", "expanded");

      browser.setViewport(390);

      const mediaQueries = [browser.theme, browser.motion, browser.desktop];

      for (const media of mediaQueries) {
        media.addEventListener.mockImplementation((_type, listener) => {
          media.modernListeners.add(listener);

          throw new Error("Partial modern registration failure");
        });

        media.removeEventListener.mockImplementation(() => {
          throw new Error("Modern listener removal failure");
        });
      }

      const view = renderProviders();

      for (const media of mediaQueries) {
        expect(media.addEventListener).toHaveBeenCalledTimes(1);

        expect(media.removeEventListener).toHaveBeenCalledTimes(1);

        expect(media.addListener).toHaveBeenCalledTimes(1);

        expect(media.modernListeners.size).toBe(1);

        expect(media.legacyListeners.size).toBe(1);
      }

      expectState({
        theme: "system",
        resolvedTheme: "light",
      });

      click("mobile open");

      const themeEvent = vi.fn();

      const animationEvent = vi.fn();

      window.addEventListener("portfolio-theme-change", themeEvent);

      window.addEventListener(ANIMATION_CONFIG.changeEvent, animationEvent);

      try {
        act(() => {
          browser.theme.setMatches(true);
        });

        expect(themeEvent).toHaveBeenCalledTimes(1);

        expect(animationEvent).not.toHaveBeenCalled();

        expectState({
          theme: "system",
          resolvedTheme: "dark",
          mobileOpen: true,
        });

        act(() => {
          browser.motion.setMatches(true);
        });

        expect(themeEvent).toHaveBeenCalledTimes(1);

        expect(animationEvent).toHaveBeenCalledTimes(1);

        expectState({
          theme: "system",
          resolvedTheme: "dark",
          motion: "reduced",
          mobileOpen: true,
        });

        act(() => {
          browser.desktop.setMatches(true);
        });

        expectState({
          theme: "system",
          resolvedTheme: "dark",
          motion: "reduced",
        });

        expectPersistedPreferences("system", "system", "expanded");

        view.unmount();

        for (const media of mediaQueries) {
          expect(media.legacyListeners.size).toBe(0);

          expect(media.modernListeners.size).toBe(1);
        }

        act(() => {
          browser.theme.setMatches(false);

          browser.motion.setMatches(false);
        });

        expect(themeEvent).toHaveBeenCalledTimes(1);

        expect(animationEvent).toHaveBeenCalledTimes(1);
      } finally {
        window.removeEventListener("portfolio-theme-change", themeEvent);

        window.removeEventListener(ANIMATION_CONFIG.changeEvent, animationEvent);
      }
    });

    it("PI026: initializes all providers when storage reads fail", () => {
      seedPreferences("light", "disabled", "collapsed");

      refreshSidebarPreference();

      const readFailure = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("Storage read access denied");
      });

      try {
        renderProviders();

        expect(readFailure).toHaveBeenCalledWith(THEME_CONFIG.storageKey);

        expect(readFailure).toHaveBeenCalledWith(ANIMATION_CONFIG.storageKey);

        expect(readFailure).toHaveBeenCalledWith(NAVIGATION_CONFIG.storageKey);

        expectState({
          sidebar: "collapsed",
        });
      } finally {
        readFailure.mockRestore();
      }

      expectPersistedPreferences("light", "disabled", "collapsed");
    });

    it("PI027: keeps local preferences functional when storage writes fail", () => {
      seedPreferences("dark", "system", "expanded");

      renderProviders();

      expectState();

      const writeFailure = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("Storage write access denied");
      });

      try {
        click("theme light");

        expectState({
          theme: "light",
          resolvedTheme: "light",
        });

        click("animation disabled");

        expectState({
          theme: "light",
          resolvedTheme: "light",
          animation: "disabled",
          motion: "disabled",
        });

        click("sidebar collapsed");

        expectState({
          theme: "light",
          resolvedTheme: "light",
          animation: "disabled",
          motion: "disabled",
          sidebar: "collapsed",
        });

        expect(writeFailure).toHaveBeenCalledWith(THEME_CONFIG.storageKey, "light");

        expect(writeFailure).toHaveBeenCalledWith(ANIMATION_CONFIG.storageKey, "disabled");

        expect(writeFailure).toHaveBeenCalledWith(NAVIGATION_CONFIG.storageKey, "collapsed");

        expectPersistedPreferences("dark", "system", "expanded");
      } finally {
        writeFailure.mockRestore();
      }
    });

    it("PI028: recovers pending sidebar persistence without altering theme or animation", () => {
      seedPreferences("light", "reduced", "expanded");

      renderProviders();

      const initialState: Partial<ExpectedState> = {
        theme: "light",
        resolvedTheme: "light",
        animation: "reduced",
        motion: "reduced",
      };

      const pendingState: Partial<ExpectedState> = {
        ...initialState,
        sidebar: "collapsed",
      };

      expectState(initialState);

      const writeFailure = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("Temporary storage write failure");
      });

      try {
        click("sidebar collapsed");

        expectState(pendingState);

        expect(writeFailure).toHaveBeenCalledWith(NAVIGATION_CONFIG.storageKey, "collapsed");

        expectPersistedPreferences("light", "reduced", "expanded");

        act(() => {
          window.dispatchEvent(
            new StorageEvent("storage", {
              key: NAVIGATION_CONFIG.storageKey,
              oldValue: "collapsed",
              newValue: "expanded",
              storageArea: window.localStorage,
              url: window.location.href,
            }),
          );
        });

        expectState(pendingState);

        act(() => {
          window.dispatchEvent(new Event("focus"));
        });

        expectState(pendingState);

        expectPersistedPreferences("light", "reduced", "expanded");
      } finally {
        writeFailure.mockRestore();
      }

      expectState(pendingState);

      expectPersistedPreferences("light", "reduced", "expanded");

      const recoveredWrite = vi.spyOn(Storage.prototype, "setItem");

      try {
        act(() => {
          window.dispatchEvent(new Event("focus"));
        });

        expectState(pendingState);

        expectPersistedPreferences("light", "reduced", "collapsed");

        expect(recoveredWrite).toHaveBeenCalledTimes(1);

        expect(recoveredWrite).toHaveBeenCalledWith(NAVIGATION_CONFIG.storageKey, "collapsed");

        act(() => {
          window.dispatchEvent(new Event("focus"));
        });

        expectState(pendingState);

        expect(recoveredWrite).toHaveBeenCalledTimes(1);
      } finally {
        recoveredWrite.mockRestore();
      }

      dispatchStorageChange(NAVIGATION_CONFIG.storageKey, "expanded");

      expectState(initialState);

      expectPersistedPreferences("light", "reduced", "expanded");
    });
  });

  describe("PI-E: Shared subscription and lifecycle management", () => {
    it("PI029: multiple consumers share provider state", () => {
      seedPreferences("dark", "system", "expanded");

      browser.setViewport(390);

      initializeDocument();

      render(
        <ProviderTree>
          <StateProbe id="primary" />
          <StateProbe id="secondary" />
        </ProviderTree>,
      );

      expectState({}, "primary");

      expectState({}, "secondary");

      expect(browser.theme.modernListeners.size).toBe(1);

      expect(browser.motion.modernListeners.size).toBe(1);

      expect(browser.desktop.modernListeners.size).toBe(1);

      click("theme light", "primary");

      click("animation disabled", "secondary");

      click("sidebar collapsed", "primary");

      const sharedState: Partial<ExpectedState> = {
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
      };

      expectState(sharedState, "primary");

      expectState(sharedState, "secondary");

      click("mobile open", "secondary");

      expectState({ ...sharedState, mobileOpen: true }, "primary");

      expectState({ ...sharedState, mobileOpen: true }, "secondary");

      click("mobile close", "primary");

      expectState(sharedState, "primary");

      expectState(sharedState, "secondary");

      expectPersistedPreferences("light", "disabled", "collapsed");

      expect(browser.theme.modernListeners.size).toBe(1);

      expect(browser.motion.modernListeners.size).toBe(1);

      expect(browser.desktop.modernListeners.size).toBe(1);
    });

    it("PI030: multiple provider trees synchronize shared preferences", () => {
      seedPreferences("dark", "system", "expanded");

      browser.setViewport(390);

      renderProviders({ id: "primary" });

      renderProviders({
        id: "secondary",
        initialize: false,
      });

      expectState({}, "primary");

      expectState({}, "secondary");

      expect(browser.theme.modernListeners.size).toBe(1);

      expect(browser.motion.modernListeners.size).toBe(1);

      expect(browser.desktop.modernListeners.size).toBe(2);

      click("theme light", "primary");

      click("animation reduced", "secondary");

      click("sidebar collapsed", "primary");

      const sharedState: Partial<ExpectedState> = {
        theme: "light",
        resolvedTheme: "light",
        animation: "reduced",
        motion: "reduced",
        sidebar: "collapsed",
      };

      expectState(sharedState, "primary");

      expectState(sharedState, "secondary");

      click("mobile open", "primary");

      expectState({ ...sharedState, mobileOpen: true }, "primary");

      expectState(sharedState, "secondary");

      click("mobile open", "secondary");

      click("mobile close", "primary");

      expectState(sharedState, "primary");

      expectState({ ...sharedState, mobileOpen: true }, "secondary");

      act(() => {
        browser.setViewport(1440);
      });

      expectState(sharedState, "primary");

      expectState(sharedState, "secondary");

      expectPersistedPreferences("light", "reduced", "collapsed");
    });

    it("PI031: StrictMode preserves effective subscription behaviour", () => {
      seedPreferences("system", "system", "expanded");

      browser.setViewport(390);

      const view = renderProviders({ strict: true });

      expectState({
        theme: "system",
        resolvedTheme: "light",
      });

      const mediaQueries = [browser.theme, browser.motion, browser.desktop];

      for (const media of mediaQueries) {
        expect(media.modernListeners.size).toBe(1);

        expect(media.legacyListeners.size).toBe(0);

        expect(
          media.addEventListener.mock.calls.length - media.removeEventListener.mock.calls.length,
        ).toBe(1);
      }

      const themeEvent = vi.fn();

      const animationEvent = vi.fn();

      window.addEventListener("portfolio-theme-change", themeEvent);

      window.addEventListener(ANIMATION_CONFIG.changeEvent, animationEvent);

      try {
        click("mobile open");

        act(() => {
          browser.theme.setMatches(true);
        });

        expect(themeEvent).toHaveBeenCalledTimes(1);

        expect(animationEvent).not.toHaveBeenCalled();

        expectState({
          theme: "system",
          resolvedTheme: "dark",
          mobileOpen: true,
        });

        act(() => {
          browser.motion.setMatches(true);
        });

        expect(themeEvent).toHaveBeenCalledTimes(1);

        expect(animationEvent).toHaveBeenCalledTimes(1);

        expectState({
          theme: "system",
          resolvedTheme: "dark",
          motion: "reduced",
          mobileOpen: true,
        });

        click("sidebar toggle");

        act(() => {
          browser.setViewport(1440);
        });

        expectState({
          theme: "system",
          resolvedTheme: "dark",
          motion: "reduced",
          sidebar: "collapsed",
        });

        expectPersistedPreferences("system", "system", "collapsed");

        view.unmount();

        for (const media of mediaQueries) {
          expect(media.modernListeners.size).toBe(0);

          expect(media.legacyListeners.size).toBe(0);

          expect(media.addEventListener.mock.calls.length).toBe(
            media.removeEventListener.mock.calls.length,
          );
        }
      } finally {
        window.removeEventListener("portfolio-theme-change", themeEvent);

        window.removeEventListener(ANIMATION_CONFIG.changeEvent, animationEvent);
      }
    });

    it("PI032: removing one provider tree preserves the remaining tree", () => {
      seedPreferences("system", "system", "expanded");

      browser.setViewport(390);

      const first = renderProviders({
        id: "primary",
      });

      renderProviders({
        id: "secondary",
        initialize: false,
      });

      click("sidebar collapsed", "primary");

      click("mobile open", "secondary");

      expectState(
        {
          theme: "system",
          resolvedTheme: "light",
          sidebar: "collapsed",
        },
        "primary",
      );

      expectState(
        {
          theme: "system",
          resolvedTheme: "light",
          sidebar: "collapsed",
          mobileOpen: true,
        },
        "secondary",
      );

      first.unmount();

      expect(screen.queryByTestId("primary-theme")).toBeNull();

      expect(browser.theme.modernListeners.size).toBe(1);

      expect(browser.motion.modernListeners.size).toBe(1);

      expect(browser.desktop.modernListeners.size).toBe(1);

      act(() => {
        browser.theme.setMatches(true);
      });

      act(() => {
        browser.motion.setMatches(true);
      });

      expectState(
        {
          theme: "system",
          resolvedTheme: "dark",
          motion: "reduced",
          sidebar: "collapsed",
          mobileOpen: true,
        },
        "secondary",
      );

      dispatchStorageChange(NAVIGATION_CONFIG.storageKey, "expanded");

      expectState(
        {
          theme: "system",
          resolvedTheme: "dark",
          motion: "reduced",
          mobileOpen: true,
        },
        "secondary",
      );

      click("animation disabled", "secondary");

      act(() => {
        browser.setViewport(1440);
      });

      expectState(
        {
          theme: "system",
          resolvedTheme: "dark",
          animation: "disabled",
          motion: "disabled",
        },
        "secondary",
      );

      expectPersistedPreferences("system", "disabled", "expanded");
    });

    it("PI033: final unmount releases provider resources", () => {
      seedPreferences("system", "system", "expanded");

      browser.setViewport(390);

      const windowAdd = vi.spyOn(window, "addEventListener");

      const windowRemove = vi.spyOn(window, "removeEventListener");

      const documentAdd = vi.spyOn(document, "addEventListener");

      const documentRemove = vi.spyOn(document, "removeEventListener");

      const first = renderProviders({
        id: "primary",
      });

      const second = renderProviders({
        id: "secondary",
        initialize: false,
      });

      expect(browser.theme.modernListeners.size).toBe(1);

      expect(browser.motion.modernListeners.size).toBe(1);

      expect(browser.desktop.modernListeners.size).toBe(2);

      const providerWindowEvents = new Set([
        "portfolio-theme-change",
        ANIMATION_CONFIG.changeEvent,
        "storage",
        "focus",
        "resize",
      ]);

      const registeredWindowListeners = windowAdd.mock.calls.filter(([type]) =>
        providerWindowEvents.has(type),
      );

      const registeredDocumentListeners = documentAdd.mock.calls.filter(
        ([type]) => type === "visibilitychange",
      );

      expect(
        registeredWindowListeners.filter(([type]) => type === "portfolio-theme-change"),
      ).toHaveLength(1);

      expect(
        registeredWindowListeners.filter(([type]) => type === ANIMATION_CONFIG.changeEvent),
      ).toHaveLength(1);

      expect(registeredWindowListeners.filter(([type]) => type === "storage")).toHaveLength(3);

      expect(registeredWindowListeners.filter(([type]) => type === "focus")).toHaveLength(1);

      expect(registeredWindowListeners.filter(([type]) => type === "resize")).toHaveLength(2);

      expect(registeredDocumentListeners).toHaveLength(1);

      first.unmount();

      second.unmount();

      for (const media of [browser.theme, browser.motion, browser.desktop]) {
        expect(media.modernListeners.size).toBe(0);

        expect(media.legacyListeners.size).toBe(0);

        expect(media.addEventListener.mock.calls.length).toBe(
          media.removeEventListener.mock.calls.length,
        );
      }

      for (const [type, listener] of registeredWindowListeners) {
        expect(
          windowRemove.mock.calls.some(
            ([removedType, removedListener]) =>
              removedType === type && removedListener === listener,
          ),
        ).toBe(true);
      }

      for (const [type, listener] of registeredDocumentListeners) {
        expect(
          documentRemove.mock.calls.some(
            ([removedType, removedListener]) =>
              removedType === type && removedListener === listener,
          ),
        ).toBe(true);
      }

      const attributesBefore = ROOT_ATTRIBUTES.map((attribute) => ROOT.getAttribute(attribute));

      const storageRead = vi.spyOn(Storage.prototype, "getItem");

      const storageWrite = vi.spyOn(Storage.prototype, "setItem");

      act(() => {
        browser.theme.setMatches(true);

        browser.motion.setMatches(true);

        browser.setViewport(1440);

        window.dispatchEvent(new Event("focus"));

        document.dispatchEvent(new Event("visibilitychange"));

        window.dispatchEvent(
          new StorageEvent("storage", {
            key: THEME_CONFIG.storageKey,
            newValue: "light",
            storageArea: window.localStorage,
          }),
        );
      });

      expect(ROOT_ATTRIBUTES.map((attribute) => ROOT.getAttribute(attribute))).toEqual(
        attributesBefore,
      );

      expect(storageRead).not.toHaveBeenCalled();

      expect(storageWrite).not.toHaveBeenCalled();

      storageRead.mockRestore();

      storageWrite.mockRestore();

      expectPersistedPreferences("system", "system", "expanded");
    });

    it("PI034: remount restores correct provider synchronization", () => {
      seedPreferences("dark", "system", "expanded");

      browser.setViewport(390);

      const first = renderProviders();

      click("theme light");

      click("animation disabled");

      click("sidebar collapsed");

      click("mobile open");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "disabled",
        motion: "disabled",
        sidebar: "collapsed",
        mobileOpen: true,
      });

      first.unmount();

      expect(browser.theme.modernListeners.size).toBe(0);

      expect(browser.motion.modernListeners.size).toBe(0);

      expect(browser.desktop.modernListeners.size).toBe(0);

      seedPreferences("system", "system", "expanded");

      browser.theme.setMatches(true);

      browser.motion.setMatches(true);

      const second = renderProviders();

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
      });

      expect(browser.theme.modernListeners.size).toBe(1);

      expect(browser.motion.modernListeners.size).toBe(1);

      expect(browser.desktop.modernListeners.size).toBe(1);

      act(() => {
        browser.theme.setMatches(false);

        browser.motion.setMatches(false);
      });

      expectState({
        theme: "system",
        resolvedTheme: "light",
      });

      dispatchStorageChange(NAVIGATION_CONFIG.storageKey, "collapsed");

      click("mobile open");

      expectState({
        theme: "system",
        resolvedTheme: "light",
        sidebar: "collapsed",
        mobileOpen: true,
      });

      act(() => {
        browser.setViewport(1440);
      });

      expectState({
        theme: "system",
        resolvedTheme: "light",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("system", "system", "collapsed");

      second.unmount();

      for (const media of [browser.theme, browser.motion, browser.desktop]) {
        expect(media.modernListeners.size).toBe(0);

        expect(media.legacyListeners.size).toBe(0);

        expect(media.addEventListener.mock.calls.length).toBe(
          media.removeEventListener.mock.calls.length,
        );
      }
    });
  });

  describe("PI-F: Advanced failure isolation", () => {
    it("PI035: media-query cleanup failure remains isolated", () => {
      seedPreferences("system", "system", "expanded");

      const view = renderProviders();

      browser.theme.removeEventListener.mockImplementationOnce(() => {
        throw new Error("Theme media-query cleanup failure");
      });

      view.unmount();

      expect(browser.theme.removeEventListener).toHaveBeenCalled();

      expect(browser.motion.modernListeners.size).toBe(0);

      expect(browser.desktop.modernListeners.size).toBe(0);

      const before = ROOT_ATTRIBUTES.map((attribute) => ROOT.getAttribute(attribute));

      act(() => {
        browser.theme.setMatches(true);
        browser.motion.setMatches(true);
        browser.setViewport(390);
      });

      expect(ROOT_ATTRIBUTES.map((attribute) => ROOT.getAttribute(attribute))).toEqual(before);

      expectPersistedPreferences("system", "system", "expanded");
    });

    it("PI036: stale media-query callbacks cannot affect remounted providers", () => {
      seedPreferences("system", "system", "expanded");

      const first = renderProviders();

      const staleCallbacks = [
        ...browser.theme.modernListeners,
        ...browser.motion.modernListeners,
        ...browser.desktop.modernListeners,
      ];

      expect(staleCallbacks).toHaveLength(3);

      first.unmount();

      browser.setViewport(390);

      renderProviders();

      click("mobile open");

      const themeEvent = vi.fn();
      const animationEvent = vi.fn();

      window.addEventListener("portfolio-theme-change", themeEvent);
      window.addEventListener(ANIMATION_CONFIG.changeEvent, animationEvent);

      try {
        act(() => {
          for (const callback of staleCallbacks) {
            callback();
          }
        });

        expect(themeEvent).not.toHaveBeenCalled();

        expect(animationEvent).not.toHaveBeenCalled();

        expectState({
          theme: "system",
          resolvedTheme: "light",
          mobileOpen: true,
        });

        act(() => {
          browser.theme.setMatches(true);
          browser.motion.setMatches(true);
          browser.setViewport(1440);
        });

        expectState({
          theme: "system",
          resolvedTheme: "dark",
          motion: "reduced",
        });
      } finally {
        window.removeEventListener("portfolio-theme-change", themeEvent);
        window.removeEventListener(ANIMATION_CONFIG.changeEvent, animationEvent);
      }
    });

    it("PI037: theme preference-event lifecycle failure", () => {
      const add = vi.spyOn(window, "addEventListener");

      const first = renderProviders();

      const registration = add.mock.calls.find(([type]) => type === "portfolio-theme-change");

      expect(registration).toBeDefined();

      if (!registration) {
        throw new Error("Theme event registration missing");
      }

      const stale = registration[1];

      const originalRemove = window.removeEventListener.bind(window);

      const remove = vi
        .spyOn(window, "removeEventListener")
        .mockImplementation((type, listener, options) => {
          if (type === "portfolio-theme-change" && listener === stale) {
            throw new Error("Theme preference-event removal failure");
          }

          originalRemove(type, listener, options);
        });

      try {
        first.unmount();

        remove.mockRestore();

        add.mockClear();

        renderProviders();

        const replacement = add.mock.calls.find(([type]) => type === "portfolio-theme-change");

        expect(replacement).toBeDefined();

        click("theme light");

        expectState({
          theme: "light",
          resolvedTheme: "light",
        });

        expect(replacement?.[1]).not.toBe(stale);
      } finally {
        remove.mockRestore();

        originalRemove("portfolio-theme-change", stale);

        add.mockRestore();
      }
    });

    it("PI038: theme storage-event lifecycle failure", () => {
      const add = vi.spyOn(window, "addEventListener");

      const first = renderProviders();

      const registration = add.mock.calls.find(([type]) => type === "storage");

      expect(registration).toBeDefined();

      if (!registration) {
        throw new Error("Theme storage registration missing");
      }

      const stale = registration[1];

      const originalRemove = window.removeEventListener.bind(window);

      const remove = vi
        .spyOn(window, "removeEventListener")
        .mockImplementation((type, listener, options) => {
          if (type === "storage" && listener === stale) {
            throw new Error("Storage listener removal failure");
          }

          originalRemove(type, listener, options);
        });

      try {
        first.unmount();

        remove.mockRestore();

        renderProviders();

        const event = new StorageEvent("storage", {
          key: THEME_CONFIG.storageKey,
          newValue: "light",
          storageArea: window.localStorage,
        });

        act(() => {
          if (typeof stale === "function") {
            stale.call(window, event);
          } else {
            stale.handleEvent(event);
          }
        });

        expectState();

        dispatchStorageChange(THEME_CONFIG.storageKey, "light");

        expectState({
          theme: "light",
          resolvedTheme: "light",
        });
      } finally {
        remove.mockRestore();

        originalRemove("storage", stale);

        add.mockRestore();
      }
    });

    it("PI039: partial window listener registration and recovery", () => {
      const originalAdd = window.addEventListener.bind(window);

      let injected = false;

      const add = vi
        .spyOn(window, "addEventListener")
        .mockImplementation((type, listener, options) => {
          originalAdd(type, listener, options);

          if (type === "portfolio-theme-change" && !injected) {
            injected = true;

            throw new Error("Partial theme registration failure");
          }
        });

      try {
        expect(() => renderProviders()).toThrow("Partial theme registration failure");

        expect(injected).toBe(true);
      } finally {
        add.mockRestore();

        cleanup();
      }

      renderProviders();

      expectState();

      click("theme light");
      click("animation reduced");
      click("sidebar collapsed");

      expectState({
        theme: "light",
        resolvedTheme: "light",
        animation: "reduced",
        motion: "reduced",
        sidebar: "collapsed",
      });

      expectPersistedPreferences("light", "reduced", "collapsed");

      expect(browser.theme.modernListeners.size).toBe(1);

      expect(browser.motion.modernListeners.size).toBe(1);

      expect(browser.desktop.modernListeners.size).toBe(1);
    });

    it("PI040: combined browser failures and subsequent provider recovery", () => {
      seedPreferences("system", "system", "expanded");

      browser.setViewport(390);

      vi.stubGlobal("matchMedia", undefined);

      const read = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("Storage read unavailable");
      });

      const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("Storage write unavailable");
      });

      try {
        const first = renderProviders();

        expectState({
          motion: "reduced",
        });

        click("theme light");
        click("animation disabled");
        click("sidebar collapsed");
        click("mobile open");

        expectState({
          theme: "light",
          resolvedTheme: "light",
          animation: "disabled",
          motion: "disabled",
          sidebar: "collapsed",
          mobileOpen: true,
        });

        first.unmount();
      } finally {
        read.mockRestore();

        write.mockRestore();

        browser.install();
      }

      refreshSidebarPreference();

      seedPreferences("system", "system", "expanded");

      refreshSidebarPreference();

      renderProviders();

      expectState({
        theme: "system",
        resolvedTheme: "light",
      });

      act(() => {
        browser.theme.setMatches(true);
        browser.motion.setMatches(true);
      });

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
      });

      click("mobile open");

      act(() => {
        browser.setViewport(1440);
      });

      expectState({
        theme: "system",
        resolvedTheme: "dark",
        motion: "reduced",
      });

      expectPersistedPreferences("system", "system", "expanded");
    });
  });
});
