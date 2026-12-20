import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isValidEmail, normalizeEmail } from "./email";

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    assert.equal(normalizeEmail("  Maria@Condo.COM "), "maria@condo.com");
  });

  it("accepts a normalized address and rejects a malformed one", () => {
    assert.equal(isValidEmail("  Maria@Condo.COM "), true);
    assert.equal(isValidEmail("maria"), false);
    assert.equal(isValidEmail("   "), false);
  });
});
