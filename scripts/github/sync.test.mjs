import assert from "node:assert/strict";

import { test } from "node:test";

import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";

import os from "node:os";
import path from "node:path";

import { fetchRepositories, syncCache } from "./sync.mjs";

function repository(overrides = {}) {
  return {
    id: 1,
    name: "sample-repository",
    description: "Sample test record",
    language: "TypeScript",
    stargazers_count: 2,
    forks_count: 1,
    updated_at: "2026-12-01T12:00:00Z",
    archived: false,
    fork: false,
    private: false,
    visibility: "public",
    owner: {
      login: "upethalaksiluni",
    },
    ...overrides,
  };
}

function response(items, headers = {}) {
  return new Response(JSON.stringify(items), {
    status: 200,
    headers,
  });
}

test("retrieves and validates multiple repository pages", async () => {
  let requests = 0;

  const cache = await fetchRepositories({
    fetchImpl: async (url) => {
      requests++;

      assert.equal(url.hostname, "api.github.com");

      if (requests === 1) {
        return response([repository()], {
          link: '<https://api.github.com/example?page=2>; rel="next"',
        });
      }

      return response([
        repository({
          id: 2,
          name: "second-repository",
        }),
      ]);
    },
  });

  assert.equal(requests, 2);
  assert.equal(cache.repositories.length, 2);
});

test("rejects private repository records", async () => {
  await assert.rejects(
    fetchRepositories({
      fetchImpl: async () =>
        response([
          repository({
            private: true,
          }),
        ]),
    }),
  );
});

test("rejects duplicate repository records", async () => {
  await assert.rejects(
    fetchRepositories({
      fetchImpl: async () => response([repository(), repository()]),
    }),
  );
});

test("rejects repositories belonging to a different account", async () => {
  await assert.rejects(
    fetchRepositories({
      fetchImpl: async () =>
        response([
          repository({
            owner: {
              login: "unrelated-account",
            },
          }),
        ]),
    }),
  );
});

test("stops immediately on a rate-limit response", async () => {
  let requests = 0;

  await assert.rejects(
    fetchRepositories({
      fetchImpl: async () => {
        requests++;

        return new Response(null, {
          status: 429,
        });
      },
    }),
  );

  assert.equal(requests, 1);
});

test("preserves the existing cache when synchronization fails", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "github-cache-test-"));

  const cachePath = path.join(directory, "repositories.json");

  try {
    const original = JSON.stringify({
      version: 1,
      username: "upethalaksiluni",
      fetchedAt: null,
      repositories: [],
    });

    await writeFile(cachePath, original, "utf8");

    await assert.rejects(
      syncCache({
        cachePath,
        fetchImpl: async () => {
          throw new Error("Network unavailable");
        },
      }),
    );

    assert.equal(await readFile(cachePath, "utf8"), original);
  } finally {
    await rm(directory, {
      recursive: true,
      force: true,
    });
  }
});

test("writes a validated snapshot after successful synchronization", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "github-cache-success-"));

  const cachePath = path.join(directory, "repositories.json");

  try {
    await syncCache({
      cachePath,
      fetchImpl: async () => response([repository()]),
    });

    const saved = JSON.parse(await readFile(cachePath, "utf8"));

    assert.equal(saved.repositories.length, 1);

    assert.equal(saved.repositories[0].name, "sample-repository");

    assert.equal(saved.repositories[0].private, undefined);

    assert.equal(saved.repositories[0].owner, undefined);

    assert.ok(saved.fetchedAt);
  } finally {
    await rm(directory, {
      recursive: true,
      force: true,
    });
  }
});
