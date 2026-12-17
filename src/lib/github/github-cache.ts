import { z } from "zod";

export const GITHUB_USERNAME = "upethalaksiluni";

export const GITHUB_PROFILE = `https://github.com/${GITHUB_USERNAME}`;

const dateSchema = z
  .string()
  .refine(
    (value) => /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value)),
    "Invalid timestamp",
  );

const repositoryNameSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9_.-]+$/)
  .refine((value) => value !== "." && value !== "..");

export const repositorySchema = z
  .object({
    id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    name: repositoryNameSchema,
    description: z.string().max(1000).nullable(),
    language: z.string().max(100).nullable(),
    stars: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
    forks: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
    updatedAt: dateSchema,
    archived: z.boolean(),
    fork: z.boolean(),
  })
  .strict();

export const githubCacheSchema = z
  .object({
    version: z.literal(1),
    username: z.literal(GITHUB_USERNAME),
    fetchedAt: dateSchema.nullable(),
    repositories: z.array(repositorySchema),
  })
  .strict()
  .superRefine((cache, context) => {
    if (cache.fetchedAt === null && cache.repositories.length > 0) {
      context.addIssue({
        code: "custom",
        message: "An unsynchronized cache cannot contain repositories.",
      });
    }

    const ids = new Set<number>();
    const names = new Set<string>();

    for (const repository of cache.repositories) {
      const name = repository.name.toLowerCase();

      if (ids.has(repository.id) || names.has(name)) {
        context.addIssue({
          code: "custom",
          message: "Duplicate repository record.",
        });
      }

      ids.add(repository.id);
      names.add(name);
    }
  });

export type GitHubRepository = z.infer<typeof repositorySchema>;

export type GitHubCache = z.infer<typeof githubCacheSchema>;

export const EMPTY_GITHUB_CACHE: GitHubCache = {
  version: 1,
  username: GITHUB_USERNAME,
  fetchedAt: null,
  repositories: [],
};

export function readGitHubCache(input: unknown): GitHubCache {
  const parsed = githubCacheSchema.safeParse(input);

  return parsed.success ? parsed.data : EMPTY_GITHUB_CACHE;
}

const FEATURED_REPOSITORIES: Readonly<Record<string, string>> = {
  "skillbridgeai-backend": "Backend engineering",
  "skillbridge-ai-frontend": "Frontend engineering",
  "skillbridge-ai-python": "AI integration",
  "worksphere-rails-saas": "Full-stack engineering",
  "trello-whatsapp-automation": "Workflow automation",
  upetha_portfolio1: "Web development",
  ai_chat: "AI integration",
};

export function getRepositoryCategory(repository: GitHubRepository): string {
  return FEATURED_REPOSITORIES[repository.name.toLowerCase()] ?? "Other repositories";
}

export function isFeaturedRepository(repository: GitHubRepository): boolean {
  return Object.prototype.hasOwnProperty.call(FEATURED_REPOSITORIES, repository.name.toLowerCase());
}

export function getRepositoryURL(repository: GitHubRepository): string {
  return `${GITHUB_PROFILE}/${encodeURIComponent(repository.name)}`;
}

export function sortByUpdated(repositories: readonly GitHubRepository[]): GitHubRepository[] {
  return [...repositories].sort(
    (first, second) =>
      Date.parse(second.updatedAt) - Date.parse(first.updatedAt) ||
      first.name.localeCompare(second.name),
  );
}

export function splitRepositories(repositories: readonly GitHubRepository[]) {
  const sorted = sortByUpdated(repositories);

  return {
    active: sorted.filter((repository) => !repository.archived && !repository.fork),
    archived: sorted.filter((repository) => repository.archived),
    forks: sorted.filter((repository) => repository.fork && !repository.archived),
  };
}
