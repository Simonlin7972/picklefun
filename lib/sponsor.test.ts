import { describe, expect, it } from "vitest";
import { currencyFor, returnedCurrency, walletFor } from "./sponsor";

describe("currencyFor", () => {
  it("pays in NT$ on Traditional Chinese pages, yen on Japanese, US$ elsewhere", () => {
    expect(currencyFor("zh")).toBe("twd");
    expect(currencyFor("ja")).toBe("jpy");
    expect(currencyFor("zh-Hans")).toBe("usd");
    expect(currencyFor("en")).toBe("usd");
    expect(currencyFor("vi")).toBe("usd");
    expect(currencyFor("es")).toBe("usd");
  });
});

describe("walletFor", () => {
  it("offers JKoPay on Traditional Chinese pages, WeChat Pay on Simplified, and no QR elsewhere", () => {
    expect(walletFor("zh")?.id).toBe("jkopay");
    expect(walletFor("zh-Hans")?.id).toBe("wechat");
    for (const lang of ["en", "ja", "vi", "es", "ko"] as const) expect(walletFor(lang)).toBeNull();
  });
});

describe("returnedCurrency", () => {
  it("is undefined when the address is not Stripe's way back", () => {
    expect(returnedCurrency("")).toBeUndefined();
    expect(returnedCurrency("?chapter=serve")).toBeUndefined();
    expect(returnedCurrency("?sponsor=other&cur=twd")).toBeUndefined();
  });

  it("reads the currency of the link that was paid", () => {
    expect(returnedCurrency("?sponsor=thanks&cur=twd")).toBe("twd");
    expect(returnedCurrency("?cur=jpy&sponsor=thanks")).toBe("jpy");
  });

  it("still thanks a payment whose currency is missing or unknown", () => {
    expect(returnedCurrency("?sponsor=thanks")).toBeNull();
    expect(returnedCurrency("?sponsor=thanks&cur=eur")).toBeNull();
  });
});
