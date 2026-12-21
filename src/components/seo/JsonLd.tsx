import { serializeJsonLd } from "@/lib/seo/structured-data";

export default function JsonLd({ data }: { readonly data?: Readonly<Record<string, unknown>> }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
