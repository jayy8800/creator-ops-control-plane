import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dollars, sampleBatch, sampleClips, sampleCsv } from "./sampleDesk";

describe("landing desk sample", () => {
  it("uses two copies of the exact same upload for the duplicate example", () => {
    const [clip, repeat] = sampleClips.map(row => readFileSync("public" + row.src + ".mp4"));
    expect(clip.equals(repeat)).toBe(true);
  });

  it.each([false, true])("reconciles the ready total and both exports, approved=%s", approved => {
    const sum = sampleBatch(approved).total;
    expect(dollars(sum)).toBe(approved ? "$1,490.00" : "$1,240.00");
    const wise = sampleCsv("Wise", approved);
    const dots = sampleCsv("Dots", approved);
    expect(wise.includes("devon@example.test")).toBe(approved);
    expect(dots).toContain("kai@example.test");
    expect(wise + dots).not.toMatch(/kyle|maya/i);
    const total = [wise, dots].flatMap((csv, i) => {
      const [header, ...rows] = csv.trim().split("\r\n");
      const col = header.split(",").indexOf("amount");
      expect(col).toBe(i === 0 ? 4 : 1);
      return rows.map(row => Number(row.split(",")[col]) * 100);
    }).reduce((a, b) => a + b, 0);
    expect(total).toBe(sum);
  });
});
