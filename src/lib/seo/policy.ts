export type DeploymentMode = "development" | "preview" | "staging" | "production";

export interface SeoPolicy {
  readonly mode: DeploymentMode;
  readonly origin: string | null;
  readonly mayIndex: boolean;
}

export interface SeoPolicyInput {
  readonly mode?: string;
  readonly runtime?: string;
  readonly hostingMode?: string;
  readonly productionOrigin?: string;
  readonly releaseApproved: boolean;
}

/** An operator-configured origin, never a request Host or preview URL. */
export function validateProductionOrigin(value?: string): string | null {
  if (!value || value !== value.trim()) return null;

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      url.pathname !== "/" ||
      url.search ||
      url.hash ||
      !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/u.test(hostname) ||
      /^(?:\d+\.)+\d+$/u.test(hostname) ||
      /(?:^|\.)(?:localhost|local|internal)$/u.test(hostname) ||
      !/^https:\/\/[a-z0-9.-]+\/?$/iu.test(value)
    ) {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

export function createSeoPolicy(input: SeoPolicyInput): SeoPolicy {
  const mode: DeploymentMode =
    input.runtime === "production" &&
    input.mode === "production" &&
    (!input.hostingMode || input.hostingMode === "production")
      ? "production"
      : input.mode === "staging"
        ? "staging"
        : input.mode === "preview" || input.hostingMode === "preview"
          ? "preview"
          : "development";
  const origin = mode === "production" ? validateProductionOrigin(input.productionOrigin) : null;
  return { mode, origin, mayIndex: Boolean(origin && input.releaseApproved) };
}

export function robotsFor(policy: SeoPolicy, eligible = true) {
  const allowed = policy.mayIndex && eligible;
  return { index: allowed, follow: allowed };
}

export function canonicalUrl(policy: SeoPolicy, path: string): string | undefined {
  if (!/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/u.test(path)) {
    throw new Error("Invalid canonical content path");
  }
  return policy.origin ? new URL(path, policy.origin).href : undefined;
}

export function sitemapUrls(
  policy: SeoPolicy,
  routes: readonly { readonly path: string; readonly eligible: boolean }[],
): string[] {
  const paths = new Set<string>();
  for (const route of routes) {
    canonicalUrl(policy, route.path);
    if (paths.has(route.path)) throw new Error("Duplicate canonical route: " + route.path);
    paths.add(route.path);
  }
  if (!policy.mayIndex) return [];
  return routes
    .filter(({ eligible }) => eligible)
    .map(({ path }) => {
      const url = canonicalUrl(policy, path);
      if (!url) throw new Error("Missing approved production origin");
      return url;
    });
}
