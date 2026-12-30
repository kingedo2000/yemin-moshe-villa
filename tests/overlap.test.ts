import { describe, expect, it } from "vitest";
import { rangesOverlap } from "@/lib/dates";
import { isStayAvailable } from "@/lib/availability";

describe("concurrent overlap protection", () => {
  it("detects overlapping half-open stays and allows back-to-back turnovers", () => {
    expect(rangesOverlap("2026-04-10", "2026-04-14", "2026-04-13", "2026-04-16")).toBe(
      true,
    );
    expect(rangesOverlap("2026-04-10", "2026-04-14", "2026-04-14", "2026-04-17")).toBe(
      false,
    );
  });

  it("rejects a second hold on the same nights", () => {
    const holds = [
      {
        startDate: "2026-04-10",
        endDate: "2026-04-14",
        source: "direct" as const,
        id: "first",
      },
    ];
    expect(isStayAvailable("2026-04-12", "2026-04-16", holds)).toBe(false);
    expect(isStayAvailable("2026-04-14", "2026-04-17", holds)).toBe(true);
  });

  it("serializes two overlapping requests so only one hold is kept", async () => {
    const holds: Array<{ startDate: string; endDate: string; source: "direct"; id: string }> =
      [];
    let chain = Promise.resolve();
    const tryHold = (id: string, startDate: string, endDate: string) => {
      const run = chain.then(() => {
        if (!isStayAvailable(startDate, endDate, holds)) {
          return false;
        }
        holds.push({ id, startDate, endDate, source: "direct" });
        return true;
      });
      chain = run.then(() => undefined);
      return run;
    };

    const [a, b] = await Promise.all([
      tryHold("a", "2026-09-01", "2026-09-05"),
      tryHold("b", "2026-09-03", "2026-09-07"),
    ]);
    expect([a, b].filter(Boolean)).toHaveLength(1);
    expect(holds).toHaveLength(1);
  });
});
