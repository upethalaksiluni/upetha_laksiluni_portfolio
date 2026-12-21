import { staticPageMetadata } from "@/lib/seo/static-pages";

import GitHubSnapshot from "@/content/github/repositories.json";

import { GitHubOverview } from "@/components/sections/github/GitHubOverview";

import { readGitHubCache } from "@/lib/github/github-cache";

export const metadata = staticPageMetadata("/github");

export default function GitHubPage() {
  return <GitHubOverview cache={readGitHubCache(GitHubSnapshot)} />;
}
