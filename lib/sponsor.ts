import { create } from "zustand";
import type { Lang } from "./i18n";

/*
 * "Buy me a coffee": where the money goes and which dialog is open. The plan, with the
 * fees and what still has to be checked, is in docs/donation-plan.md.
 *
 * Payments go through Stripe Payment Links on the Australian account, one link per
 * currency, each set to "customers choose what to pay". After paying, each link sends
 * the visitor back to https://picklefun.app/?sponsor=thanks&cur=<its currency>, which
 * shows the thank-you (components/ui/Sponsor.tsx). The plain address keeps the query
 * when proxy.ts moves a visitor on to their language.
 */

export type Currency = "twd" | "jpy" | "usd";

/** Paste each Payment Link here once it is made in Stripe. An empty one hides the way to pay in that currency. */
export const STRIPE_LINKS: Record<Currency, string> = {
  twd: "",
  jpy: "",
  usd: "",
};

/**
 * The JKoPay (街口) collection QR, as a picture in public/, or null until there is one.
 * Offered on Traditional Chinese pages only, as JKoPay is a Taiwanese wallet.
 */
export const JKOPAY_QR: string | null = null;

/** Each language pays in the currency its readers most likely hold. */
export function currencyFor(lang: Lang): Currency {
  if (lang === "zh") return "twd";
  if (lang === "ja") return "jpy";
  return "usd";
}

export const jkopayFor = (lang: Lang) => (lang === "zh" ? JKOPAY_QR : null);

/** Whether a reader in this language has any way to pay, so the ways in are worth showing. */
export const canSponsor = (lang: Lang) => Boolean(STRIPE_LINKS[currencyFor(lang)] || jkopayFor(lang));

/**
 * Whether to show the ways in at all. In development they always show, so the dialog can be
 * checked before the links exist; it then says which link is missing.
 */
export const showSponsor = (lang: Lang) => canSponsor(lang) || process.env.NODE_ENV === "development";

/** Where a visitor opened the dialog from, as reported in `sponsor_open` and `outbound`. */
export type SponsorFrom = "menu" | "course" | "score";

/** The one coffee dialog, opened from any of the ways in. */
export const useSponsor = create<{ from: SponsorFrom | null; open: (from: SponsorFrom) => void; close: () => void }>()((set) => ({
  from: null,
  open: (from) => set({ from }),
  close: () => set({ from: null }),
}));

/** The currency in the address Stripe sends a visitor back to, if it is one of ours. */
export function returnedCurrency(search: string): Currency | null | undefined {
  const params = new URLSearchParams(search);
  if (params.get("sponsor") !== "thanks") return undefined;
  const cur = params.get("cur");
  return cur === "twd" || cur === "jpy" || cur === "usd" ? cur : null;
}
