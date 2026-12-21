import { staticPageMetadata } from "@/lib/seo/static-pages";

import { ResumeCatalogue } from "@/components/sections/resume/ResumeCatalogue";
import { getResumeDocuments } from "@/lib/resumes/resumes.server";

export const metadata = staticPageMetadata("/resume");

export const dynamic = "force-static";

export default function ResumePage() {
  return <ResumeCatalogue documents={getResumeDocuments()} />;
}
