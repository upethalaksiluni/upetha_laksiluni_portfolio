import type { Metadata } from "next";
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
  return {
    title: service.title,
    description: service.summary,
    robots: { index: false, follow: false },
    openGraph: {
      title: service.title,
      description: service.summary,
      type: "website",
    },
  };
}

export default async function ServicePage({ params }: PageProps) {
  const { slug } = await params;
  const service = findService(slug);
  if (!service) notFound();
  const canonical = resolveServiceSlug(slug);
  if (canonical !== slug) permanentRedirect(`/services/${canonical}`);
  return <ServiceDetail service={service} />;
}
