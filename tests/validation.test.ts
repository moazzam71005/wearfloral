import { describe, expect, it } from "vitest";
import { validateAddress, validateEmail, validatePhone } from "@/lib/validation";

describe("validatePhone", () => {
  it.each(["03001234567", "0300-1234567", "0300 1234567", "+92 300 1234567", "923001234567", "0092-300-1234567"])(
    "accepts %s",
    (phone) => expect(validatePhone(phone)).toBeNull()
  );

  it.each(["", "12345", "0421234567", "030012345678", "+44 7700 900123"])("rejects %j", (phone) =>
    expect(validatePhone(phone)).not.toBeNull()
  );
});

describe("checkout fields", () => {
  it("rejects malformed emails and short addresses", () => {
    expect(validateEmail("a@b.co")).toBeNull();
    expect(validateEmail("a@b")).not.toBeNull();
    expect(validateAddress("Lahore")).not.toBeNull();
    expect(validateAddress("House 4, Street 9, DHA")).toBeNull();
  });
});
