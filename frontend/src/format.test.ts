import { capitalize, formatDate, formatMoney, formatMonth } from "./format";

describe("format", () => {
  it("formats decimal strings as currency", () => {
    expect(formatMoney("1234.5")).toBe("P1,234.50");
    expect(formatMoney(0)).toBe("P0.00");
    expect(formatMoney(-12.5)).toBe("-P12.50");
  });

  it("formats ISO dates without time-zone shifts", () => {
    expect(formatDate("2026-01-01")).toBe("Jan 1, 2026");
  });

  it("formats months and capitalises words", () => {
    expect(formatMonth("2026-03")).toBe("Mar 26");
    expect(capitalize("food")).toBe("Food");
  });
});
