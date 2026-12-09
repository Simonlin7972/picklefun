import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Glossary } from "@/components/rules/Glossary";
import { Logo } from "@/components/ui/Logo";
import { PrintButton } from "@/components/ui/PrintButton";
import { CARD_SUB, PAGE_TITLE, RULE_SECTIONS } from "@/lib/rulesCard";
import type { Bilingual, Lang } from "@/lib/zones";

const COPY = {
  print: { zh: "列印／存成 PDF", en: "Print / save as PDF" },
  image: { zh: "下載圖片", en: "Download image" },
  other: { zh: "English", en: "中文" },
  back: { zh: "回到 3D 球場", en: "Back to the 3D court" },
  description: {
    zh: "一頁看懂匹克球雙打規則：發球、雙彈跳、廚房、計分、界線，加上常用術語。可以列印或存成圖片。",
    en: "Pickleball doubles rules on one page (serve, two-bounce rule, kitchen, scoring and lines) plus the common terms. Print it or save it as an image.",
  },
} satisfies Record<string, Bilingual>;

const LANGS: Lang[] = ["zh", "en"];
const isLang = (v: string): v is Lang => (LANGS as string[]).includes(v);

// Both languages are built ahead of time; any other one is not found.
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: PageProps<"/rules/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const title = `${PAGE_TITLE[lang]} | PickleFun`;
  return {
    title,
    description: COPY.description[lang],
    alternates: { languages: { "zh-Hant": "/rules/zh", en: "/rules/en" } },
    // Everything the home page sets in Chinese is set again, so the English card says nothing in Chinese.
    applicationName: lang === "zh" ? "PickleFun | 匹克坊" : "PickleFun",
    openGraph: { title, description: COPY.description[lang], images: [`/rules/${lang}/card.png`] },
    twitter: { card: "summary_large_image", title, description: COPY.description[lang], images: [`/rules/${lang}/card.png`] },
  };
}

const BUTTON =
  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600";

export default async function RulesPage({ params }: PageProps<"/rules/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const other: Lang = lang === "zh" ? "en" : "zh";

  return (
    <div lang={lang === "zh" ? "zh-Hant" : "en"} className="min-h-dvh bg-slate-100 px-4 py-6 text-slate-900 md:py-10 print:bg-white print:p-0">
      <nav className="mx-auto mb-4 flex max-w-4xl flex-wrap items-center gap-2 print:hidden">
        <Link href={`/?lang=${lang}`} className={`${BUTTON} bg-slate-900 text-white hover:bg-slate-700`}>
          ← {COPY.back[lang]}
        </Link>
        <span className="flex-1" />
        <PrintButton label={COPY.print[lang]} className={`${BUTTON} bg-white text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50`} />
        <a href={`/rules/${lang}/card.png`} download={`picklefun-rules-${lang}.png`} className={`${BUTTON} bg-lime-300 text-slate-950 hover:bg-lime-200`}>
          {COPY.image[lang]}
        </a>
        <Link href={`/rules/${other}`} className={`${BUTTON} text-slate-600 hover:text-slate-900`} lang={other === "zh" ? "zh-Hant" : "en"}>
          {COPY.other[lang]}
        </Link>
      </nav>

      <main className="mx-auto max-w-4xl rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 md:p-10 print:max-w-none print:rounded-none print:p-0 print:shadow-none print:ring-0">
        <header className="flex items-center gap-4 border-b border-slate-200 pb-5">
          <Logo className="h-12 w-12 shrink-0" />
          <div>
            <h1 className="text-2xl font-bold leading-tight md:text-3xl">{PAGE_TITLE[lang]}</h1>
            <p className="mt-1 text-sm text-slate-500">
              <span className="font-brand font-extrabold text-slate-700">
                Pickle<span className="text-lime-600">Fun</span>
              </span>{" "}
              · {CARD_SUB[lang]}
            </p>
          </div>
        </header>

        <div className="mt-6 grid gap-6 md:grid-cols-2 print:grid-cols-2 print:gap-5">
          {RULE_SECTIONS.map((section) => (
            <section key={section.id} className="break-inside-avoid">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <span aria-hidden className="h-5 w-1.5 rounded-full" style={{ background: section.color }} />
                {section.title[lang]}
              </h2>
              <ul className="mt-2 flex flex-col gap-1.5 text-[15px] leading-relaxed text-slate-700">
                {section.points.map((point) => (
                  <li key={point.en} className="flex gap-2">
                    <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: section.color }} />
                    {point[lang]}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <Glossary lang={lang} />

        <footer className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-400">picklefun.vercel.app</footer>
      </main>
    </div>
  );
}
