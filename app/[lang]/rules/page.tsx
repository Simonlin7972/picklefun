import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Glossary } from "@/components/rules/Glossary";
import { Logo } from "@/components/ui/Logo";
import { ServiceSwitcher } from "@/components/ui/ServiceSwitcher";
import { PrintButton } from "@/components/ui/PrintButton";
import { CARD_SUB, PAGE_TITLE, RULE_SECTIONS } from "@/lib/rulesCard";
import { LEARN_COPY } from "@/components/learn/copy";
import { articleFor, learnPath } from "@/lib/learnMeta";
import { alternatesFor, ENABLED_LOCALES, langOfSlug, localeOf, pathFor, switchPathFor, tr } from "@/lib/i18n";
import type { Bilingual } from "@/lib/zones";
import { graph, jsonLd, ORGANIZATION_REF, SITE_URL, WEBSITE_REF } from "@/lib/schema";

const COPY = {
  print: { zh: "列印／存成 PDF", en: "Print / save as PDF", ja: "印刷／PDFで保存", vi: "In / lưu PDF", es: "Imprimir / guardar PDF", ko: "인쇄 / PDF로 저장" },
  image: { zh: "下載圖片", en: "Download image", ja: "画像をダウンロード", vi: "Tải ảnh", es: "Descargar imagen", ko: "이미지 다운로드" },
  description: {
    zh: "一頁看懂匹克球雙打規則：發球、雙彈跳、廚房、計分、界線，加上常用術語。可以列印或存成圖片。",
    en: "Pickleball doubles rules on one page (serve, two-bounce rule, kitchen, scoring and lines) plus the common terms. Print it or save it as an image.",
    ja: "ピックルボールのダブルスのルールが1ページでわかります。サーブ、ツーバウンドルール、キッチン、スコア、ライン、そしてよく使う用語。印刷したり、画像で保存したりできます。",
    vi: "Hiểu luật pickleball đánh đôi trong một trang: giao bóng, luật hai lần nảy, bếp, tính điểm, các vạch sân, cùng các thuật ngữ thường dùng. Bạn có thể in hoặc lưu thành ảnh.",
    es: "Las reglas de dobles de pickleball en una página: saque, regla del doble bote, cocina, puntuación y líneas, más los términos más comunes. Puedes imprimirla o guardarla como imagen.",
    ko: "피클볼 복식 규칙을 한 페이지로: 서브, 더블 바운스 룰, 키친, 점수 계산, 라인, 그리고 자주 쓰는 용어까지. 인쇄하거나 이미지로 저장할 수 있어요.",
  },
} satisfies Record<string, Bilingual>;

export async function generateMetadata({ params }: PageProps<"/[lang]/rules">): Promise<Metadata> {
  const lang = langOfSlug((await params).lang);
  if (!lang) return {};
  const title = `${tr(PAGE_TITLE, lang)} | PickleFun`;
  const description = tr(COPY.description, lang);
  return {
    title,
    description,
    alternates: alternatesFor(lang, "/rules"),
    applicationName: "PickleFun",
    // The share picture is opengraph-image.tsx beside this page: the card laid over the court.
    openGraph: { title, description, locale: localeOf(lang).og },
    twitter: { card: "summary_large_image", title, description },
  };
}

const BUTTON =
  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-on-light";

export default async function RulesPage({ params }: PageProps<"/[lang]/rules">) {
  const lang = langOfSlug((await params).lang);
  if (!lang) notFound();
  const data = graph({
    "@type": "LearningResource",
    name: tr(PAGE_TITLE, lang),
    description: tr(COPY.description, lang),
    url: `${SITE_URL}${pathFor(lang, "/rules")}`,
    image: `${SITE_URL}${pathFor(lang, "/rules/card.png")}`,
    inLanguage: localeOf(lang).html,
    learningResourceType: "Cheat sheet",
    educationalLevel: "Beginner",
    about: "Pickleball rules",
    isAccessibleForFree: true,
    isPartOf: WEBSITE_REF,
    publisher: ORGANIZATION_REF,
  });

  // A light page: theme-paper turns its switcher, the switcher's menu and the marks to their light-page look.
  return (
    <div className="theme-paper min-h-dvh bg-paper px-4 py-6 text-paper-ink md:py-10 print:bg-paper-card print:p-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <nav className="mx-auto mb-4 flex max-w-4xl flex-wrap items-center gap-2 print:hidden">
        {/* The card belongs with the articles, which link to it; the switcher's menu leads back to the court. */}
        <ServiceSwitcher current="read" tone="paper" lang={lang} />
        <span className="flex-1" />
        <PrintButton label={tr(COPY.print, lang)} className={`${BUTTON} bg-paper-card text-paper-ink ring-1 ring-slate-300 hover:bg-slate-50`} />
        <a href={pathFor(lang, "/rules/card.png")} download={`picklefun-rules-${localeOf(lang).slug}.png`} className={`${BUTTON} bg-accent text-on-accent hover:bg-accent-soft`}>
          {tr(COPY.image, lang)}
        </a>
        {ENABLED_LOCALES.filter((l) => l.id !== lang).map((l) => (
          <a key={l.id} href={switchPathFor(l.id, "/rules")} lang={l.html} className={`${BUTTON} px-3 text-slate-600 hover:text-paper-ink`}>
            {l.name}
          </a>
        ))}
      </nav>

      <main className="mx-auto max-w-4xl rounded-3xl bg-paper-card p-6 shadow-sm ring-1 ring-paper-line md:p-10 print:max-w-none print:rounded-none print:p-0 print:shadow-none print:ring-0">
        <header className="flex items-center gap-4 border-b border-paper-line pb-5">
          <Logo className="h-12 w-12 shrink-0" />
          <div>
            <h1 className="text-2xl font-bold leading-tight md:text-3xl">{tr(PAGE_TITLE, lang)}</h1>
            <p className="mt-1 text-sm text-paper-muted">
              <span className="font-brand font-extrabold text-paper-body">
                Pickle<span className="text-accent-on-light">Fun</span>
              </span>{" "}
              · {tr(CARD_SUB, lang)}
            </p>
          </div>
        </header>

        <div className="mt-6 grid gap-6 md:grid-cols-2 print:grid-cols-2 print:gap-5">
          {RULE_SECTIONS.map((section) => (
            <section key={section.id} className="break-inside-avoid">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <span aria-hidden className="h-5 w-1.5 rounded-full" style={{ background: section.color }} />
                {tr(section.title, lang)}
              </h2>
              <ul className="mt-2 flex flex-col gap-1.5 text-[15px] leading-relaxed text-paper-body">
                {section.points.map((point) => (
                  <li key={point.en} className="flex gap-2">
                    <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: section.color }} />
                    {tr(point, lang)}
                  </li>
                ))}
              </ul>
              {/* The section's article, where there is one. The card is a page to read, so it opens in place. */}
              {(() => {
                const article = articleFor(section.id, lang);
                return (
                  article && (
                    <Link
                      href={pathFor(lang, learnPath(article.slug))}
                      className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-lime-700 underline decoration-lime-400 underline-offset-4 hover:text-lime-800 print:hidden"
                    >
                      {tr(LEARN_COPY.guide, lang)} →
                    </Link>
                  )
                );
              })()}
            </section>
          ))}
        </div>

        <Glossary lang={lang} />

        <footer className="mt-8 border-t border-paper-line pt-4 text-xs text-slate-400">picklefun.app</footer>
      </main>
    </div>
  );
}
