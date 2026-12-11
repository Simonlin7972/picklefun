// Tells Bing (and the other IndexNow engines: Yandex, Naver, Seznam) which pages changed,
// so they crawl them now instead of whenever. ChatGPT search and Copilot read Bing's index.
//
//   npm run indexnow                       every page in the live sitemap
//   npm run indexnow -- /learn/scoring     only these paths (after an edit)
//
// Run it after a deploy: the key file below must already be live at picklefun.app.
const SITE = "https://picklefun.app";
const KEY = "32f6f2208b6505744d7e387090e42e5e"; // public/32f6f2208b6505744d7e387090e42e5e.txt holds the same value

async function urls() {
  const paths = process.argv.slice(2);
  if (paths.length) return paths.map((p) => new URL(p, SITE).href);
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const urlList = await urls();
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
// 200 and 202 both mean accepted; 403 means the key file is not live yet.
console.log(`IndexNow: ${res.status} ${res.statusText}, ${urlList.length} URLs`);
if (!res.ok) process.exitCode = 1;
