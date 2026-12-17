import type { Metadata } from "next";

import GitHubSnapshot from "@/content/github/repositories.json";

import { GitHubOverview } from "@/components/sections/github/GitHubOverview";

import { readGitHubCache } from "@/lib/github/github-cache";

export const metadata: Metadata = {
  title: "GitHub & Engineering Activity",
  description:
    "Explore Upetha Laksiluni's public GitHub repositories, software projects, programming languages and engineering activity.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function GitHubPage() {
  return <GitHubOverview cache={readGitHubCache(GitHubSnapshot)} />;
}
