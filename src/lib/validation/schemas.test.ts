import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkPhoto, MAX_PHOTO_BYTES } from "./photo";
import { commentSchema, occurrenceSchema, residentSchema } from "./schemas";

describe("residentSchema", () => {
  it("rejects a short name, a bad email and a phone with fewer than 8 digits", () => {
    const result = residentSchema.safeParse({
      fullName: "An",
      email: "nao-e-email",
      unit: "   ",
      phone: "123-45",
    });
    assert.equal(result.success, false);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path[0]);
      assert.ok(fields.includes("fullName"));
      assert.ok(fields.includes("email"));
      assert.ok(fields.includes("unit"));
      assert.ok(fields.includes("phone"));
    }
  });

  it("accepts a trimmed resident", () => {
    const result = residentSchema.safeParse({
      fullName: "  Ana Souza  ",
      email: "  ANA@condo.com ",
      unit: " Apt 402, Bloco C ",
      phone: " (11) 98888-7777 ",
    });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.fullName, "Ana Souza");
      assert.equal(result.data.unit, "Apt 402, Bloco C");
      assert.equal(result.data.phone, "(11) 98888-7777");
    }
  });
});

describe("occurrenceSchema", () => {
  it("rejects a category outside the three values and a title over 120", () => {
    const result = occurrenceSchema.safeParse({
      title: "a".repeat(121),
      description: "",
      category: "outros",
      location: "",
    });
    assert.equal(result.success, false);
  });
});

describe("commentSchema", () => {
  it("rejects an empty comment", () => {
    assert.equal(commentSchema.safeParse({ body: "   " }).success, false);
  });
});

describe("checkPhoto", () => {
  it("accepts a missing photo and rejects the wrong type, HEIC and a file over 5 MB", () => {
    assert.deepEqual(checkPhoto(null), { ok: true, file: null });
    const heic = checkPhoto({ type: "image/heic", size: 1000, name: "foto.heic" });
    assert.equal(heic.ok, false);
    const pdf = checkPhoto({ type: "application/pdf", size: 1000, name: "doc.pdf" });
    assert.equal(pdf.ok, false);
    const huge = checkPhoto({
      type: "image/jpeg",
      size: MAX_PHOTO_BYTES + 1,
      name: "grande.jpg",
    });
    assert.equal(huge.ok, false);
    const ok = checkPhoto({ type: "image/png", size: 20, name: "foto.png" });
    assert.equal(ok.ok, true);
  });
});
