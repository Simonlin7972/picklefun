import { describe, expect, it } from "vitest";
import { isCrawler, isFile } from "./visitor";

describe("isFile", () => {
  it("knows files and share pictures", () => {
    expect(isFile("/rules/card.png")).toBe(true);
    expect(isFile("/learn/scoring/opengraph-image/card")).toBe(true);
    expect(isFile("/twitter-image/card")).toBe(true);
  });
  it("leaves pages alone", () => {
    expect(isFile("/")).toBe(false);
    expect(isFile("/rules")).toBe(false);
    expect(isFile("/learn/two-bounce-rule")).toBe(false);
  });
});

describe("isCrawler", () => {
  it("knows the link preview and search bots", () => {
    for (const ua of [
      "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
      "facebookexternalhit/1.1;line-poker/1.0",
      "meta-externalagent/1.1",
      "Twitterbot/1.0",
      "WhatsApp/2.23.20.0",
      "TelegramBot (like TwitterBot)",
      "Slackbot-LinkExpanding 1.0",
      "Mozilla/5.0 (compatible; Discordbot/2.0)",
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    ])
      expect(isCrawler(ua), ua).toBe(true);
  });
  it("lets people through, in-app browsers too", () => {
    for (const ua of [
      null,
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Line/14.0.0",
      "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile Safari/537.36 [FBAN/FB4A;FBAV/450.0]",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Instagram 350.0",
    ])
      expect(isCrawler(ua), String(ua)).toBe(false);
  });
});
