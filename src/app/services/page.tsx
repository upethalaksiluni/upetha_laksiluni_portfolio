import { staticPageMetadata } from "@/lib/seo/static-pages";
import { ServicesDirectory } from "@/components/sections/services/ServicesDirectory";

export const metadata = staticPageMetadata("/services");

export default function ServicesPage() {
  return <ServicesDirectory />;
}
