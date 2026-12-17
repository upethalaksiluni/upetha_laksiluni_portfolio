import type { Metadata } from "next";

import { EducationOverview } from "@/components/sections/education/EducationOverview";

export const metadata: Metadata = {
  title: "Education",
  description:
    "Explore Upetha Laksiluni's academic qualifications, computing studies and ongoing education in Business Information Systems.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function EducationPage() {
  return <EducationOverview />;
}
