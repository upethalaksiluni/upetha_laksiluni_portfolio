import "server-only";

/* Store only author-approved, public extracts here.
 * Keep complete papers, private paths and purchase records outside the website.
 * Enable contact-first sales after confirming distribution rights and readiness.
 */
export type ResearchPurchase =
  | { readonly status: "unavailable"; readonly message: string }
  | {
      readonly status: "enquiry";
      readonly email: string;
      readonly edition: string;
    };

export interface ResearchPaperAccessConfig {
  readonly abstract?: string;
  readonly executiveSummary?: string;
  readonly introduction?: string;
  readonly purchase: ResearchPurchase;
}

const PAPER_ACCESS: Readonly<Record<string, ResearchPaperAccessConfig>> = {
  "wearable-ballistic-protection": {
    purchase: {
      status: "unavailable",
      message:
        "This proposed research concept does not currently have a completed paper offered for sale.",
    },
  },
  "decoy-stego-cryptography": {
    purchase: {
      status: "unavailable",
      message: "This dissertation is ongoing. Full-paper sales are not currently available.",
    },
  },
  "ar-ai-residential-planning": {
    purchase: {
      status: "unavailable",
      message:
        "This proposed research concept does not currently have a completed paper offered for sale.",
    },
  },
};

export function getResearchPaperAccess(slug: string): ResearchPaperAccessConfig | undefined {
  return Object.prototype.hasOwnProperty.call(PAPER_ACCESS, slug) ? PAPER_ACCESS[slug] : undefined;
}

/* Purchase is an email enquiry only. No online payment or automatic delivery.
 * Set the approved public contact address when a paper is ready for purchase. */
export function getResearchPurchaseHref(purchase: ResearchPurchase, title: string): string | null {
  if (purchase.status === "unavailable" || !purchase.edition.trim()) return null;
  const address = purchase.email;
  if (!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(address)) return null;

  const subject = encodeURIComponent("Research paper purchase enquiry");
  const body = encodeURIComponent(
    'Hello Upetha, I would like to enquire about purchasing "' +
      title +
      '" (' +
      purchase.edition +
      "). Please let me know the available edition, negotiable price and delivery arrangements. Thank you.",
  );
  return "mailto:" + address + "?subject=" + subject + "&body=" + body;
}
