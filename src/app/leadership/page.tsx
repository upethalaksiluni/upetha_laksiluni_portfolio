import type { Metadata } from "next";

import { LeadershipOverview } from "@/components/sections/leadership/LeadershipOverview";

export const metadata: Metadata = {
  title: "Leadership and Activities",
  description:
    "Explore Upetha Laksiluni's academic leadership, student coordination, BIS Batch 25 representation and student society participation.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LeadershipPage() {
  return <LeadershipOverview />;
}
