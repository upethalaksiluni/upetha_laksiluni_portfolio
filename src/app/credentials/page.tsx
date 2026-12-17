import type { Metadata } from "next";

import { CredentialsCatalogue } from "@/components/sections/credentials/CredentialsCatalogue";

export const metadata: Metadata = {
  title: "Credentials",
  description:
    "Explore Upetha Laksiluni's academic qualifications, AWS Academy professional training and continuing technical learning.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CredentialsPage() {
  return <CredentialsCatalogue />;
}
