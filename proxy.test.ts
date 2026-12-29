import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { ENABLED_LOCALES, pathFor } from "./lib/i18n";
import { proxy } from "./proxy";

const PERSON = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1";
const GOOGLE = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

/** What the proxy does with a request: where it sends the visitor, or what it serves in place. */
function visit(path: string, headers: Record<string, string> = {}) {
  const response = proxy(new NextRequest(`https://picklefun.app${path}`, { headers: { "user-agent": PERSON, ...headers } }));
  const inside = (name: string) => {
    const value = response.headers.get(name);
    return value ? value.replace("https://picklefun.app", "") : null;
  };
  return { to: inside("location"), serves: inside("x-middleware-rewrite"), next: response.headers.has("x-middleware-next"), lang: response.cookies.get("lang")?.value };
}

describe("the scoreboard's addresses", () => {
  it("serves each language's own, and remembers it", () => {
    for (const l of ENABLED_LOCALES) {
      if (l.id === "zh") continue;
      expect(visit(pathFor(l.id, "/score")), l.id).toEqual({ to: null, serves: null, next: true, lang: l.id });
    }
  });

  it("serves Traditional Chinese at the plain address, and sends /zh-hant there", () => {
    expect(visit("/score", { "accept-language": "zh-TW" }).serves).toBe("/zh-hant/score");
    expect(visit("/zh-hant/score?x=1").to).toBe("/score?x=1");
  });

  it("takes an old /score link to the visitor's language, chosen before or their browser's", () => {
    expect(visit("/score?from=x", { cookie: "lang=ja", "accept-language": "zh-TW" }).to).toBe("/ja/score?from=x");
    expect(visit("/score", { "accept-language": "en-US,en;q=0.9" }).to).toBe("/en/score");
  });

  it("gives a crawler the address it asked for", () => {
    expect(visit("/score", { "user-agent": GOOGLE, "accept-language": "en" }).serves).toBe("/zh-hant/score");
    expect(visit("/en/score", { "user-agent": GOOGLE }).next).toBe(true);
  });

  it("does not take the service worker's fetches for a choice of language", () => {
    expect(visit("/ko/score", { "x-sw-precache": "1" }).lang).toBeUndefined();
  });
});

describe("the game", () => {
  it("still has one address in every language", () => {
    expect(visit("/game", { cookie: "lang=en" }).serves).toBe("/en/game");
    expect(visit("/en/game").to).toBe("/game");
  });
});
