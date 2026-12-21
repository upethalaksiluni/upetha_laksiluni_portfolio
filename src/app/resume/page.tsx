import type { Metadata } from "next";

import { ResumeCatalogue } from "@/components/sections/resume/ResumeCatalogue";
import { getResumeDocuments } from "@/lib/resumes/resumes.server";

export const metadata: Metadata = {
  title: "Resume & CVs",
  description: "Download Upetha Laksiluni's general CV and available role-specific resumes.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-static";

export default function ResumePage() {
  return <ResumeCatalogue documents={getResumeDocuments()} />;
}
