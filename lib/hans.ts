import { HANS, HANT, PHRASES } from "./hans.generated";

const CHARS = new Map([...HANT].map((c, i) => [c, HANS[i]]));

/**
 * Simplified Chinese for a Traditional Chinese string from the source. Strings written
 * in the source convert whole, wording included; text put together at run time
 * converts character by character.
 */
export function toHans(s: string): string {
  return PHRASES[s] ?? Array.from(s, (c) => CHARS.get(c) ?? c).join("");
}
