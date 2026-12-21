/** Never assume the optional Network Information API is available. */
export function shouldSkipIntroForConnection(connection?: {
  readonly saveData?: boolean;
  readonly effectiveType?: string;
}): boolean {
  return (
    connection?.saveData === true ||
    connection?.effectiveType === "2g" ||
    connection?.effectiveType === "slow-2g"
  );
}
