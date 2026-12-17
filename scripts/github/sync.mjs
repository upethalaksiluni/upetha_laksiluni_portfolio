import { readFile, writeFile, rename, unlink } from "node:fs/promises";

import path from "node:path";

import { fileURLToPath, pathToFileURL } from "node:url";

import {
  GITHUB_USERNAME,
  githubCacheSchema,
  repositorySchema,
  sortByUpdated,
} from "../../src/lib/github/github-cache.ts";

const CACHE_PATH = fileURLToPath(
  new URL("../../src/content/github/repositories.json", import.meta.url),
);

const API = "https://api.github.com";

const PER_PAGE = 100;
const MAX_PAGES = 20;
const TIMEOUT = 10000;

function normalizeRepository(input) {
  if (
    typeof input !== "object" ||
    input === null ||
    input.private !== false ||
    input.owner?.login?.toLowerCase() !== GITHUB_USERNAME ||
    (input.visibility !== undefined && input.visibility !== "public")
  ) {
    throw new Error("GitHub returned a repository outside the public ownership boundary.");
  }

  return repositorySchema.parse({
    id: input.id,
    name: input.name,
    description: input.description,
    language: input.language,
    stars: input.stargazers_count,
    forks: input.forks_count,
    updatedAt: input.updated_at,
    archived: input.archived,
    fork: input.fork,
  });
}

export async function fetchRepositories({
  fetchImpl = globalThis.fetch,
  token = "",
  now = () => new Date(),
} = {}) {
  const repositories = [];
  const ids = new Set();
  const names = new Set();

  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2026-03-10",
    "User-Agent": "upetha-portfolio-repository-sync",
  };

  if (token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }

  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = new URL(`/users/${GITHUB_USERNAME}/repos`, API);

    url.searchParams.set("type", "owner");
    url.searchParams.set("sort", "updated");
    url.searchParams.set("direction", "desc");
    url.searchParams.set("per_page", String(PER_PAGE));
    url.searchParams.set("page", String(page));

    const response = await fetchImpl(url, {
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT),
    });

    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        throw new Error(
          `GitHub access/rate limit (${response.status}). Synchronization stopped; retry later.`,
        );
      }

      throw new Error(`GitHub API returned HTTP ${response.status}.`);
    }

    const payload = await response.json();

    if (!Array.isArray(payload)) {
      throw new Error("Invalid GitHub repository response.");
    }

    for (const item of payload) {
      const repository = normalizeRepository(item);
      const name = repository.name.toLowerCase();

      if (ids.has(repository.id) || names.has(name)) {
        throw new Error("Duplicate repository encountered during synchronization.");
      }

      ids.add(repository.id);
      names.add(name);
      repositories.push(repository);
    }

    const link = response.headers.get("link") ?? "";

    const hasNext = /rel\s*=\s*"next"/i.test(link);

    if (!hasNext) {
      return githubCacheSchema.parse({
        version: 1,
        username: GITHUB_USERNAME,
        fetchedAt: now().toISOString(),
        repositories: sortByUpdated(repositories),
      });
    }

    if (response.headers.get("x-ratelimit-remaining") === "0") {
      throw new Error("GitHub request quota exhausted before pagination completed.");
    }
  }

  throw new Error("Repository pagination exceeded its safety limit.");
}

export async function syncCache({
  cachePath = CACHE_PATH,
  fetchImpl = globalThis.fetch,
  token = "",
  now = () => new Date(),
} = {}) {
  // No existing cache is modified before the complete
  // API response has been retrieved and validated.

  const snapshot = await fetchRepositories({
    fetchImpl,
    token,
    now,
  });

  const tempPath = path.join(
    path.dirname(cachePath),
    `.${path.basename(cachePath)}.${process.pid}.${Date.now()}.tmp`,
  );

  try {
    await writeFile(tempPath, JSON.stringify(snapshot, null, 2) + "\n", {
      encoding: "utf8",
      flag: "wx",
    });

    const saved = githubCacheSchema.parse(JSON.parse(await readFile(tempPath, "utf8")));

    await rename(tempPath, cachePath);

    return saved;
  } finally {
    await unlink(tempPath).catch(() => {});
  }
}

async function main() {
  try {
    const snapshot = await syncCache({
      token: process.env.GITHUB_TOKEN ?? "",
    });

    console.log("GITHUB SYNCHRONIZATION PASSED");

    console.log(`Public repositories: ${snapshot.repositories.length}`);

    console.log(`Snapshot UTC: ${snapshot.fetchedAt}`);
  } catch {
    // Do not print arbitrary remote response bodies or
    // authentication headers into build logs.

    console.warn(
      "GitHub synchronization unavailable. Existing repository cache has been preserved.",
    );

    if (!process.argv.includes("--allow-offline")) {
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main();
}
