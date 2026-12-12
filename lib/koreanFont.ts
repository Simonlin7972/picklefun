import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * NanumSquareRound for the pictures drawn on the server (the rules card, the share pictures).
 * The site's Korean face is not on Google Fonts, so it is read from assets/fonts, as WOFF:
 * the picture renderer cannot read the WOFF2 the pages use. The regular face stands for 500
 * and ExtraBold for 800, as the pages draw bold Korean.
 */
export async function koreanFont(weight: 500 | 800): Promise<ArrayBuffer> {
  const file =
    weight === 500
      ? join(process.cwd(), "assets/fonts/NanumSquareRoundR.woff")
      : join(process.cwd(), "assets/fonts/NanumSquareRoundEB.woff");
  const data = await readFile(file);
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
}
