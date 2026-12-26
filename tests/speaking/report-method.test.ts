import { describe, expect, test } from "bun:test";

import { translate } from "@/lib/i18n";
import { cefrForBand } from "@/lib/report-utils";

describe("CEFR mapping", () => {
  test("uses one band-to-CEFR rule with clear boundaries", () => {
    expect(cefrForBand(0)).toBe("A1");
    expect(cefrForBand(2)).toBe("A1");
    expect(cefrForBand(2.5)).toBe("A2");
    expect(cefrForBand(3.5)).toBe("A2");
    expect(cefrForBand(4)).toBe("B1");
    expect(cefrForBand(5)).toBe("B1");
    expect(cefrForBand(5.5)).toBe("B2");
    expect(cefrForBand(6.5)).toBe("B2");
    expect(cefrForBand(7)).toBe("C1");
    expect(cefrForBand(8)).toBe("C1");
    expect(cefrForBand(8.5)).toBe("C2");
    expect(cefrForBand(9)).toBe("C2");
  });

  test("the report CEFR rule text matches the mapping", () => {
    for (const lang of ["en", "vi"] as const) {
      const rule = translate(lang, "report.cefrRule");
      expect(rule).not.toBe("report.cefrRule");
      expect(rule).toContain("8.5");
      expect(rule).toContain("7.0");
      expect(rule).toContain("5.5");
      expect(rule).toContain("4.0");
      expect(rule).toContain("2.5");
      expect(rule).toMatch(/0[.,]5/);
    }
  });
});

describe("pronunciation method note", () => {
  test("the report explains that pronunciation is an estimate from delivery signals", () => {
    const en = translate("en", "report.pronunciationMethod");
    const vi = translate("vi", "report.pronunciationMethod");
    expect(en).not.toBe("report.pronunciationMethod");
    expect(en).toContain("estimated");
    expect(en).toContain("speech-recognition confidence");
    expect(en).toContain("does not analyse the sounds");
    expect(vi).not.toBe("report.pronunciationMethod");
    expect(vi).toContain("ước lượng");
    expect(vi).not.toBe(en);
  });

  test("typed or short answers get the not-scored note", () => {
    const en = translate("en", "report.pronunciationSkipped");
    const vi = translate("vi", "report.pronunciationSkipped");
    expect(en).not.toBe("report.pronunciationSkipped");
    expect(en).toContain("Typed answers");
    expect(vi).not.toBe("report.pronunciationSkipped");
    expect(vi).toContain("gõ chữ");
  });
});
