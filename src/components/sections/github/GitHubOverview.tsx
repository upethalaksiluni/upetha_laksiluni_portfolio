import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Code2 } from "lucide-react";

import {
  splitRepositories,
  type GitHubCache,
  type GitHubRepository,
} from "@/lib/github/github-cache";

import { GitHubRepositoryExplorer } from "./GitHubRepositoryExplorer";
import { GitHubSnapshotMetrics } from "./GitHubSnapshotMetrics";
import styles from "./GitHubOverview.module.css";

const PROFILE_URL = "https://github.com/upethalaksiluni";

const FEATURED = [
  ["skillbridgeai-backend", "Backend engineering"],
  ["worksphere-rails-saas", "Full-stack engineering"],
  ["upetha_portfolio1", "Web development"],
  ["ai_chat", "AI application development"],
] as const;

function repositoryHref(repository: GitHubRepository) {
  return `${PROFILE_URL}/${encodeURIComponent(repository.name)}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function formatSnapshot(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

function EngineeringImage({
  src,
  alt,
  caption,
  kind,
  eager = false,
}: {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  readonly kind: string;
  readonly eager?: boolean;
}) {
  return (
    <figure className={styles.media} data-portfolio-illustration={kind}>
      <div className={styles.mediaFrame}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 85vw, (min-width: 1150px) 38vw, 85vw"
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
        />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function GitHubOverview({ cache }: { readonly cache: GitHubCache }) {
  const repositories = cache.repositories;
  const hasSnapshot = Boolean(cache.fetchedAt);
  const groups = splitRepositories(repositories);
  const counts = new Map<string, number>();

  for (const repository of repositories) {
    if (repository.language) {
      counts.set(repository.language, (counts.get(repository.language) ?? 0) + 1);
    }
  }

  const languages = Array.from(counts).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "en"),
  );
  const knownLanguageCount = languages.reduce((sum, [, count]) => sum + count, 0);
  const recent = [...repositories]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt) || a.id - b.id)
    .slice(0, 3);

  const featured = FEATURED.flatMap(([name, category]) => {
    const repository = repositories.find((candidate) => candidate.name.toLowerCase() === name);
    return repository ? [{ repository, category }] : [];
  });

  return (
    <div className={styles.page} data-github-page>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.heroIcon}>
            <Code2 aria-hidden="true" size={28} />
          </span>
          <h1>GitHub &amp; Engineering Activity</h1>
          <p>
            Explore my public software repositories, technical projects and the technologies used
            across my development work.
          </p>
          <div className={styles.actions}>
            <a href={PROFILE_URL} className="button-primary">
              View GitHub profile <ArrowUpRight aria-hidden="true" size={16} />
            </a>
            <Link href="/projects" className="button-secondary">
              Explore projects <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>
        <EngineeringImage
          src="/images/github/github-workspace.jpg"
          alt="Illustrative cinematic developer workspace with blue lighting"
          caption="Concept illustration of a developer workspace."
          kind="github-hero"
          eager
        />
      </header>

      {hasSnapshot ? (
        <section
          className={styles.panel}
          data-github-snapshot
          aria-labelledby="repository-overview"
        >
          <div className={styles.sectionHeading}>
            <div>
              <h2 id="repository-overview">Repository overview</h2>
              <p className={styles.muted}>
                Snapshot captured {cache.fetchedAt && formatSnapshot(cache.fetchedAt)} UTC. Figures
                reflect the last synchronization.
              </p>
            </div>
            <a href={`${PROFILE_URL}?tab=repositories`} className={styles.textLink}>
              Browse on GitHub <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
          <GitHubSnapshotMetrics
            key={cache.fetchedAt}
            total={repositories.length}
            active={groups.active.length}
            archived={groups.archived.length}
            forked={groups.forks.length}
            languages={languages}
            knownLanguageCount={knownLanguageCount}
          />
        </section>
      ) : (
        <section className={styles.panel} data-github-offline>
          <h2>Repository snapshot unavailable</h2>
          <p>
            No synchronized repository data is available. Visit my GitHub profile for current public
            activity.
          </p>
        </section>
      )}

      <div className={styles.highlights}>
        <section
          className={styles.highlight}
          aria-labelledby="featured-repositories"
          data-github-featured
        >
          <EngineeringImage
            src="/images/github/github-devops.jpg"
            alt="Illustrative isometric software delivery and DevOps pipeline"
            caption="Concept illustration of a software delivery workflow."
            kind="github-featured"
          />
          <div className={styles.highlightBody}>
            <h2 id="featured-repositories">Featured repositories</h2>
            <p className={styles.muted}>
              Selected public repositories associated with portfolio work.
            </p>
            {featured.length > 0 ? (
              <ul className={styles.miniList}>
                {featured.map(({ repository, category }) => (
                  <li key={repository.id}>
                    <a className={styles.textLink} href={repositoryHref(repository)}>
                      {repository.name} <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                    <span>{category}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>
                No matching featured repositories in the current snapshot.
              </p>
            )}
          </div>
        </section>
        <section className={styles.highlight} aria-labelledby="recent-repositories">
          <EngineeringImage
            src="/images/github/github-collaboration.jpg"
            alt="Illustrative software developers collaborating in a neon-lit office"
            caption="Concept illustration of collaborative software engineering."
            kind="github-recent"
          />
          <div className={styles.highlightBody}>
            <h2 id="recent-repositories">Recently updated</h2>
            <p className={styles.muted}>Latest recorded repository updates.</p>
            {recent.length > 0 ? (
              <ul className={styles.miniList}>
                {recent.map((repository) => (
                  <li key={repository.id}>
                    <a className={styles.textLink} href={repositoryHref(repository)}>
                      {repository.name} <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                    <time dateTime={repository.updatedAt}>{formatDate(repository.updatedAt)}</time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>
                No repository updates available in the current snapshot.
              </p>
            )}
          </div>
        </section>
      </div>

      {hasSnapshot && <GitHubRepositoryExplorer repositories={repositories} />}

      <section className={styles.related}>
        <div>
          <h2>Explore the engineering behind the code</h2>
          <p>Read my software project case studies and development context.</p>
        </div>
        <Link href="/projects" className="button-secondary">
          Explore project case studies <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </section>
    </div>
  );
}
