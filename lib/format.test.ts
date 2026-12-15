import { describe, expect, it } from "vitest";
import { formatPrice } from "./format";

describe("formatPrice", () => {
  it("formats as USD with two decimals", () => {
    expect(formatPrice(109.95)).toBe("$109.95");
  });

  it("pads whole numbers to two decimals", () => {
    expect(formatPrice(15)).toBe("$15.00");
  });

  it("adds thousands separators", () => {
    expect(formatPrice(1234.5)).toBe("$1,234.50");
  });
});
