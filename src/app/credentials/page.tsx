import { staticPageMetadata } from "@/lib/seo/static-pages";

import { CredentialsCatalogue } from "@/components/sections/credentials/CredentialsCatalogue";

export const metadata = staticPageMetadata("/credentials");

export default function CredentialsPage() {
  return <CredentialsCatalogue />;
}
