import { assertEquals } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { parseId } from "../../src/utils/parse_id.js";

describe("PARSE ID", () => {
  it("should parse a digits-only string into a number", () => {
    assertEquals(parseId("1"), 1);
    assertEquals(parseId("42"), 42);
    assertEquals(parseId("007"), 7);
  });

  it("should return a number unchanged when it is a whole number", () => {
    assertEquals(parseId(5), 5);
  });

  it("should return NaN for anything that is not digits only", () => {
    const invalid = ["1abc", "", " 7 ", "1.5", "-1", "0x10", "1e3"];

    invalid.forEach((raw) => assertEquals(Number.isNaN(parseId(raw)), true));
  });

  it("should return NaN for missing or non-id values", () => {
    [undefined, null, {}, [], true].forEach((raw) =>
      assertEquals(Number.isNaN(parseId(raw)), true)
    );
  });
});
