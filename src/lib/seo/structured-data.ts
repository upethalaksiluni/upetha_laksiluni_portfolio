import { SITE_CONFIG } from "@/config/site.config";
import { canonicalUrl, type SeoPolicy } from "./policy";
import { getSeoPolicy } from "./metadata";

type StructuredData = Readonly<Record<string, unknown>>;

export function serializeJsonLd(data: StructuredData): string {
  return JSON.stringify(data).replace(/</gu, "\\u003c");
}

export function profileStructuredData(policy: SeoPolicy): StructuredData | undefined {
  if (!policy.origin) return undefined;
  const home = canonicalUrl(policy, "/");
  if (!home) return undefined;
  const personId = home + "#person";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: SITE_CONFIG.identity.name,
        jobTitle: SITE_CONFIG.identity.professionalTitle,
        url: home,
        image: new URL(SITE_CONFIG.identity.profileImage, policy.origin).href,
        sameAs: [SITE_CONFIG.social.github.url, SITE_CONFIG.social.linkedin.url],
      },
      {
        "@type": "WebSite",
        "@id": home + "#website",
        name: SITE_CONFIG.application.name,
        url: home,
        inLanguage: SITE_CONFIG.application.language,
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": home + "#profile",
        url: home,
        name: SITE_CONFIG.metadata.defaultTitle,
        mainEntity: { "@id": personId },
        isPartOf: { "@id": home + "#website" },
      },
    ],
  };
}

export function detailStructuredData(
  type: "CreativeWork" | "Service",
  path: string,
  name: string,
  description: string,
  breadcrumb?: readonly { readonly path: string; readonly name: string }[],
  policy = getSeoPolicy(),
): StructuredData | undefined {
  if (!policy.origin) return undefined;
  const url = canonicalUrl(policy, path);
  const home = canonicalUrl(policy, "/");
  if (!url || !home) return undefined;
  const person = { "@id": home + "#person" };
  const graph: StructuredData[] = [
    {
      "@type": type,
      "@id": url + "#content",
      name,
      description,
      url,
      ...(type === "Service" ? { provider: person } : { creator: person }),
    },
  ];
  if (breadcrumb) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: breadcrumb.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: canonicalUrl(policy, item.path),
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
