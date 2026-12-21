import { describe, expect, it } from "vitest";
import { shouldSkipIntroForConnection } from "@/lib/performance/connection";

describe("Intro network policy", () => {
  it.each([undefined, {}, { effectiveType: "4g" }, { effectiveType: "3g" }])(
    "preserves normal behaviour when bandwidth is not restricted: %j",
    (connection) => expect(shouldSkipIntroForConnection(connection)).toBe(false),
  );
  it.each([{ saveData: true }, { effectiveType: "2g" }, { effectiveType: "slow-2g" }])(
    "skips the optional 3D intro on a restricted connection: %j",
    (connection) => expect(shouldSkipIntroForConnection(connection)).toBe(true),
  );
});
