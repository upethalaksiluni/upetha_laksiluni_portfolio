// Build-time owner-controlled release lock, false unless explicitly enabled.
export const PUBLIC_RELEASE_APPROVED =
  process.env.NEXT_PUBLIC_PORTFOLIO_RELEASE_APPROVED === "true";
