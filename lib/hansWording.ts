import OpenCC from "opencc-js";

/**
 * Traditional to Simplified Chinese with mainland wording (影片 → 视频, 列印 → 打印),
 * done with OpenCC and its dictionaries. Only build-time code uses it: scripts/hans.mjs,
 * to write the tables lib/hans.ts converts the site's strings with, and the articles,
 * which convert their whole text on the server so it stays out of those tables.
 */

/** Wording OpenCC gets wrong for this site: Traditional on the left, what to write instead. */
export const OVERRIDES: Record<string, string> = {
  // "On the line", not "online": 廚房線上, 邊線上.
  線上: "线上",
  // Mainland sites say 离线 for offline; 脱机 reads as dated.
  離線: "离线",
  觸控: "触控",
  // Mainland units and place names.
  公尺: "米",
  公分: "厘米",
  雪梨: "悉尼",
  // The space bar.
  空白鍵: "空格键",
};

const opencc = OpenCC.Converter({ from: "twp", to: "cn" });

/** A whole piece of Traditional Chinese in Simplified, wording included, with the overrides kept out of OpenCC's hands. */
export function hansWording(s: string, keys = Object.keys(OVERRIDES)): string {
  if (!keys.length) return opencc(s);
  const [key, ...rest] = keys;
  return s
    .split(key)
    .map((part) => hansWording(part, rest))
    .join(OVERRIDES[key]);
}
