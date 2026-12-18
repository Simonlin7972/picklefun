import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEARN_COPY } from "@/components/learn/copy";
import { CLIP_SIZE, clipSrc } from "@/components/learn/clips";
import { LanguageLinks } from "@/components/ui/LanguagePicker";
import { ServiceSwitcher } from "@/components/ui/ServiceSwitcher";
import { langOfSlug, localeOf, pathFor, tr, type Lang } from "@/lib/i18n";
import { articleAlternates, articlesIn, articleText, learnPath } from "@/lib/learn";
import { ENABLED_LOCALES } from "@/lib/i18n";
import { graph, jsonLd, ORGANIZATION_REF, SITE_URL, WEBSITE_REF } from "@/lib/schema";

/** The languages /learn is built in: those with at least one article. */
const indexLangs = (): Lang[] => ENABLED_LOCALES.map((l) => l.id).filter((l) => articlesIn(l).length > 0);

export async function generateMetadata({ params }: PageProps<"/[lang]/learn">): Promise<Metadata> {
  const lang = langOfSlug((await params).lang);
  if (!lang || !indexLangs().includes(lang)) return {};
  const title = `${tr(LEARN_COPY.learn, lang)} | PickleFun`;
  const description = tr(LEARN_COPY.learnDescription, lang);
  return {
    title,
    description,
    alternates: articleAlternates(indexLangs(), lang, learnPath()),
    applicationName: "PickleFun",
    openGraph: { title, description, locale: localeOf(lang).og },
  };
}

export default async function LearnIndex({ params }: PageProps<"/[lang]/learn">) {
  const lang = langOfSlug((await params).lang);
  if (!lang || !indexLangs().includes(lang)) notFound();
  const articles = articlesIn(lang);
  const data = graph({
    "@type": "CollectionPage",
    name: tr(LEARN_COPY.learn, lang),
    description: tr(LEARN_COPY.learnDescription, lang),
    url: `${SITE_URL}${pathFor(lang, learnPath())}`,
    inLanguage: localeOf(lang).html,
    isPartOf: WEBSITE_REF,
    publisher: ORGANIZATION_REF,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: articles.map((article, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}${pathFor(lang, learnPath(article.slug))}`,
        name: articleText(article, lang)!.title,
      })),
    },
  });

  return (
    <div className="min-h-dvh bg-slate-100 px-4 py-6 text-slate-900 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <nav className="mx-auto mb-4 flex max-w-3xl items-center gap-2 text-sm">
        <ServiceSwitcher current="read" tone="paper" lang={lang} />
        <span className="flex-1" />
        {indexLangs().length > 1 && <LanguageLinks lang={lang} langs={indexLangs()} path={learnPath()} />}
      </nav>
      <main className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-slate-950 md:text-4xl">{tr(LEARN_COPY.learn, lang)}</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-slate-600">{tr(LEARN_COPY.learnDescription, lang)}</p>
        <ul className="mt-8 grid gap-4">
          {articles.map((article) => {
            const text = articleText(article, lang)!;
            return (
              <li key={article.slug}>
                <Link
                  href={pathFor(lang, learnPath(article.slug))}
                  className="flex flex-col overflow-hidden rounded-2xl bg-white ring-2 ring-slate-200 transition hover:ring-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 sm:flex-row"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- a still from public/, already sized */}
                  <img src={clipSrc(article.cover, "jpg")} alt="" width={CLIP_SIZE.width} height={CLIP_SIZE.height} className="aspect-video w-full object-cover sm:w-56 sm:shrink-0" />
                  <span className="flex flex-col gap-2 p-5">
                    <span className="text-lg font-bold leading-snug text-slate-950">{text.title}</span>
                    <span className="text-[15px] leading-relaxed text-slate-600">{text.description}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        {/* The one-page rules card: printable, so it has a page of its own rather than an article. */}
        <Link
          href={pathFor(lang, "/rules")}
          className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-2 ring-slate-200 transition hover:ring-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600"
        >
          <span className="flex flex-col gap-1">
            <span className="text-lg font-bold leading-snug text-slate-950">{tr(LEARN_COPY.rulesCard, lang)}</span>
            <span className="text-[15px] leading-relaxed text-slate-600">{tr(LEARN_COPY.rulesCardSub, lang)}</span>
          </span>
          <span aria-hidden className="text-xl text-slate-400">→</span>
        </Link>
      </main>
    </div>
  );
}
