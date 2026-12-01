import { describe, expect, it } from "vitest";
import { parseAmount } from "./stakingAmount";

describe("parseAmount", () => {
  it("converts decimal amounts exactly", () => {
    expect(parseAmount("1.01")).toBe(101n);
    expect(parseAmount(".5")).toBe(50n);
    expect(parseAmount(" 2. ")).toBe(200n);
    expect(parseAmount("0")).toBe(0n);
    expect(parseAmount("9007199254740993.01")).toBe(900719925474099301n);
  });
  it("rejects invalid or over-precise amounts", () => {
    for (const value of ["", "-1", "1.001", "1e3", "Infinity", "0x10", "."]) {
      expect(parseAmount(value)).toBeNull();
    }
  });
});
