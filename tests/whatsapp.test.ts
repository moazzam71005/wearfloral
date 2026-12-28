import { describe, expect, it } from "vitest";
import { buildWhatsAppOrderUrl, getWhatsAppDigits } from "@/lib/whatsapp";

describe("WhatsApp links", () => {
  it("normalises Pakistani numbers for wa.me", () => {
    expect(getWhatsAppDigits("0319 8555335")).toBe("923198555335");
    expect(getWhatsAppDigits("+92 319 8555335")).toBe("923198555335");
  });

  it("puts the order, items and total in the message", () => {
    const url = buildWhatsAppOrderUrl({
      orderId: "ORD-1",
      items: [
        {
          productId: "p1",
          name: "Lawn & chiffon",
          imageUrl: "",
          displayPrice: 6000,
          discountPrice: 4500,
          productCode: "WF-1",
          brand: "Sapphire",
        },
      ],
      subtotal: 4500,
      shipping: 250,
      total: 4750,
      customerName: "Test",
      customerEmail: "test@example.com",
      customerPhone: "03001234567",
      address: "House 1, Street 1",
      city: "Lahore",
    });
    const text = new URL(url).searchParams.get("text") ?? "";
    expect(text).toContain("Order ID: ORD-1");
    expect(text).toContain("Lawn & chiffon (WF-1)");
    expect(text).toMatch(/Total: Rs\s?4,750/);
  });
});
