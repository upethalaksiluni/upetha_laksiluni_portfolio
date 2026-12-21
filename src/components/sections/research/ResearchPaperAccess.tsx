import "server-only";

import Link from "next/link";
import { CONTACT_CONFIG } from "@/config/contact.config";

import {
  getResearchPaperAccess,
  getResearchPurchaseHref,
} from "@/content/research/paper-access.server";
import type { PublicResearchRecord } from "@/lib/research/research-publication";

import styles from "./ResearchEnhancements.module.css";

type Props = { readonly research: PublicResearchRecord };

/* This is the only paper-related element on the public research detail page. */
export function ResearchPaperLink({ research }: Props) {
  if (!getResearchPaperAccess(research.slug)) return null;

  return (
    <div className={styles.paperLinkBar}>
      <Link
        href={"/research/" + research.slug + "/paper"}
        prefetch={false}
        className="button-primary"
      >
        View research paper
      </Link>
    </div>
  );
}

/* Render only on the dedicated paper reader route. Never embed the full paper. */
export function ResearchPaperAccess({ research }: Props) {
  const access = getResearchPaperAccess(research.slug);
  if (!access) return null;

  const abstract = access.abstract?.trim() || research.abstract?.trim();
  const executiveSummary = access.executiveSummary?.trim();
  const introduction = access.introduction?.trim();
  const purchase = access.purchase;
  const href = getResearchPurchaseHref(purchase, research.title);

  const availabilityHref =
    "mailto:" +
    CONTACT_CONFIG.email.value +
    "?subject=" +
    encodeURIComponent("Research paper availability enquiry") +
    "&body=" +
    encodeURIComponent(
      "Hello Upetha, I would like to enquire about the availability and future purchase arrangements for: " +
        research.title,
    );

  return (
    <section
      id="research-paper-access"
      aria-labelledby="research-paper-access-title"
      className={styles.paperAccess}
      data-research-paper-access
    >
      <header className={styles.paperIntro}>
        <h2 id="research-paper-access-title">Research paper preview</h2>
        <p>
          Read the available free sections. Full-paper access is arranged directly with the author.
        </p>
      </header>

      <div className={styles.documentPage} data-research-document>
        {abstract && (
          <section className={styles.documentSection} aria-labelledby="paper-abstract">
            <h3 id="paper-abstract">Abstract</h3>
            <p>{abstract}</p>
          </section>
        )}
        <section className={styles.documentSection} aria-labelledby="paper-summary">
          <h3 id="paper-summary">
            {executiveSummary ? "Executive summary" : "Executive overview (preview)"}
          </h3>
          {!executiveSummary && (
            <p className={styles.previewNote}>
              Public research overview — not an extract from a completed paper.
            </p>
          )}
          <p>{executiveSummary || research.summary}</p>
        </section>
        <section className={styles.documentSection} aria-labelledby="paper-introduction">
          <h3 id="paper-introduction">
            {introduction ? "Introduction" : "Introduction (research preview)"}
          </h3>
          {!introduction && (
            <p className={styles.previewNote}>
              Public research description — not the paper&apos;s original introduction.
            </p>
          )}
          <p>{introduction || research.description}</p>
        </section>

        <section
          className={styles.lockedDocument}
          aria-labelledby="paper-locked-title"
          data-locked-document
        >
          {/* Abstract visual marks, not actual paper text or a private PDF. */}
          <div className={styles.documentBlur} aria-hidden="true">
            <div className={styles.lockedHeading} />
            <div className={styles.lockedLines} />
            <div className={styles.lockedLines} />
            <div className={styles.lockedLines} />
            <div className={styles.lockedLines} />
          </div>
          <div className={styles.documentGate}>
            <h3 id="paper-locked-title">Full research paper</h3>
            <p className={styles.availability}>Restricted full-paper access</p>
            <p className={styles.price}>Price negotiable</p>
            {purchase.status === "enquiry" && href ? (
              <>
                <p>{purchase.edition}</p>
                <p>Contact Upetha to agree on the price and delivery arrangements.</p>
                <a className="button-primary" href={href}>
                  Request purchase
                </a>
                <p className={styles.purchaseNote}>No payment is collected on this website.</p>
              </>
            ) : (
              <>
                <p>Not currently available for purchase</p>
                <a className="button-primary" href={availabilityHref}>
                  Enquire about availability
                </a>
                <p>
                  {purchase.status === "unavailable"
                    ? purchase.message
                    : "The purchase contact has not been configured."}
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
