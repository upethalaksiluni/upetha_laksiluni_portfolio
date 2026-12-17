import type { Metadata } from "next";
import { ServicesDirectory } from "@/components/sections/services/ServicesDirectory";

export const metadata: Metadata = {
  title: "Professional Services",
  description:
    "Explore software engineering, AI and data, cloud and quality, business analysis, research and ICT education services by Upetha Laksiluni.",
  robots: { index: false, follow: false },
};

export default function ServicesPage() {
  return <ServicesDirectory />;
}
