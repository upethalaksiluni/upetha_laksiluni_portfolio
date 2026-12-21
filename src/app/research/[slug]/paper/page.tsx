import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ResearchPaperAccess } from "@/components/sections/research/ResearchPaperAccess";
import styles from "@/components/sections/research/ResearchEnhancements.module.css";
import { getResearchPaperAccess } from "@/content/research/paper-access.server";
import { getPublicResearchCatalogue } from "@/content/research/public.server";

type PageProps = { readonly params: Promise<{ readonly slug: string }> };

export const dynamicParams = false;

function getAvailablePapers() {
  return getPublicResearchCatalogue().filter((research) => getResearchPaperAccess(research.slug));
}

export function generateStaticParams() {
  return getAvailablePapers().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const research = getAvailablePapers().find((item) => item.slug === slug);
  if (!research) notFound();

  return buildPageMetadata({
    path: "/research/" + research.slug + "/paper",
    title: "Paper preview | " + research.title,
    description: "Public preview and full-paper access information for " + research.title + ".",
    eligible: false,
    image: research.coverImage,
  });
}

export default async function ResearchPaperPage({ params }: PageProps) {
  const { slug } = await params;
  const research = getAvailablePapers().find((item) => item.slug === slug);
  if (!research) notFound();

  return (
    <article className={styles.paperReader} aria-labelledby="paper-reader-title">
      <Link href={"/research/" + research.slug} prefetch={false} className={styles.backToResearch}>
        Back to research details
      </Link>
      <header className={styles.readerHeader}>
        <h1 id="paper-reader-title">{research.title}</h1>
        <p>Upetha Laksiluni</p>
      </header>
      <ResearchPaperAccess research={research} />
    </article>
  );
}
