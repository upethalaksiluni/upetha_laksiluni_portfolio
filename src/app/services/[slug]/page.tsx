import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { detailStructuredData } from "@/lib/seo/structured-data";
import JsonLd from "@/components/seo/JsonLd";
import { notFound, permanentRedirect } from "next/navigation";
import { ServiceDetail } from "@/components/sections/services/ServiceDetail";
import {
  findService,
  resolveServiceSlug,
  LEGACY_SERVICE_ROUTES,
  SERVICES,
} from "@/content/services/catalogue";

interface PageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...SERVICES.map((service) => ({ slug: service.slug })),
    ...Object.keys(LEGACY_SERVICE_ROUTES).map((slug) => ({ slug })),
  ];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = findService(slug);
  if (!service) return { title: "Service not found", robots: { index: false, follow: false } };
  if (resolveServiceSlug(slug) !== slug) {
    return { title: service.title, robots: { index: false, follow: false } };
  }
  return buildPageMetadata({
    path: "/services/" + service.slug,
    title: service.title,
    description: service.summary,
    image: service.cover.caption?.startsWith("Third-party") ? undefined : service.cover,
  });
}

export default async function ServicePage({ params }: PageProps) {
  const { slug } = await params;
  const service = findService(slug);
  if (!service) notFound();
  const canonical = resolveServiceSlug(slug);
  if (canonical !== slug) permanentRedirect(`/services/${canonical}`);
  return (
    <>
      <JsonLd
        data={detailStructuredData(
          "Service",
          "/services/" + service.slug,
          service.title,
          service.summary,
        )}
      />
      <ServiceDetail service={service} />
    </>
  );
}
