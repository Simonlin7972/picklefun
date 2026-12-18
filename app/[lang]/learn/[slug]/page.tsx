import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/learn/Article";
import { LEARN_COPY } from "@/components/learn/copy";
import { CLIP_SIZE, clipSrc } from "@/components/learn/clips";
import { ChevronLeft } from "@/components/ui/icons";
import { LanguageLinks } from "@/components/ui/LanguagePicker";
import { ServiceSwitcher } from "@/components/ui/ServiceSwitcher";
import { fill, formatDate, langOfSlug, localeOf, pathFor, tr, type Lang } from "@/lib/i18n";
import { articleAlternates, articleBySlug, articleLangs, articleText, learnPath, type ArticleMeta as Article } from "@/lib/learn";
import { ARTICLES } from "@/content/learn";
import { jsonLd, ORGANIZATION, SITE_URL, WEBSITE_REF } from "@/lib/schema";


export function generateStaticParams({ params }: { params: { lang: string } }) {
  const lang = langOfSlug(params.lang);
  const slugs = ARTICLES.filter((a) => lang && articleLangs(a).includes(lang)).map((a) => ({ slug: a.slug }));
  // Cache Components wants at least one per language. A language with no articles yet gets
  // one that is not written in it, which builds as its 404.
  return slugs.length ? slugs : [{ slug: ARTICLES[0].slug }];
}

async function load(params: PageProps<"/[lang]/learn/[slug]">["params"]) {
  const { lang: slug, slug: articleSlug } = await params;
  const lang = langOfSlug(slug);
  const article = articleBySlug(articleSlug);
  if (!lang || !article || !articleLangs(article).includes(lang)) return null;
  const text = articleText(article, lang);
  return text ? { lang, article, text } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/learn/[slug]">): Promise<Metadata> {
  const found = await load(params);
  if (!found) return {};
  const { lang, article, text } = found;
  const title = `${text.title} | PickleFun`;
  // The share picture is opengraph-image.tsx beside this page.
  return {
    title,
    description: text.description,
    alternates: articleAlternates(articleLangs(article), lang, learnPath(article.slug)),
    applicationName: "PickleFun",
    openGraph: {
      type: "article",
      title,
      description: text.description,
      locale: localeOf(lang).og,
      publishedTime: article.published,
      modifiedTime: article.updated,
    },
    twitter: { card: "summary_large_image", title, description: text.description },
  };
}

/** What search engines read beside the page: the article, its questions and where it sits in the site. */
function structuredData(article: Article, lang: Lang, title: string, description: string, faq: { q: string; a: string }[]) {
  const url = `${SITE_URL}${pathFor(lang, learnPath(article.slug))}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      inLanguage: localeOf(lang).html,
      image: `${SITE_URL}${clipSrc(article.cover, "jpg")}`,
      datePublished: article.published,
      dateModified: article.updated,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "PickleFun", url: SITE_URL },
      publisher: ORGANIZATION,
      isPartOf: WEBSITE_REF,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "PickleFun", item: `${SITE_URL}${pathFor(lang)}` },
        { "@type": "ListItem", position: 2, name: tr(LEARN_COPY.learn, lang), item: `${SITE_URL}${pathFor(lang, learnPath())}` },
        { "@type": "ListItem", position: 3, name: title, item: url },
      ],
    },
  ];
}

export default async function ArticlePage({ params }: PageProps<"/[lang]/learn/[slug]">) {
  const found = await load(params);
  if (!found) notFound();
  const { lang, article, text } = found;
  const langs = articleLangs(article);
  const data = structuredData(article, lang, text.title, text.description, text.faq);
  const related = article.related.flatMap((slug) => {
    const other = articleBySlug(slug);
    const otherText = other && articleLangs(other).includes(lang) ? articleText(other, lang) : undefined;
    return other && otherText ? [{ article: other, text: otherText }] : [];
  });

  return (
    <div className="min-h-dvh bg-slate-100 px-4 py-6 text-slate-900 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <nav className="mx-auto mb-4 flex max-w-3xl items-center gap-2 text-sm">
        {/* Its row for the articles leads back to the list; the 3D court is in the same menu. */}
        <ServiceSwitcher current="read" tone="paper" lang={lang} />
        <span className="flex-1" />
        {langs.length > 1 && <LanguageLinks lang={lang} langs={langs} path={learnPath(article.slug)} />}
      </nav>

      <main className="mx-auto max-w-3xl rounded-3xl bg-white px-5 py-8 shadow-sm ring-1 ring-slate-200 md:px-12 md:py-12">
        <article>
          {/* Back to the list, the same way the 3D tour goes back to its overview. */}
          <Link
            href={pathFor(lang, learnPath())}
            className="-ml-1 mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 pointer-coarse:min-h-11"
          >
            <ChevronLeft className="h-4 w-4" />
            {tr(LEARN_COPY.allArticles, lang)}
          </Link>
          <h1 className="text-[28px] font-bold leading-tight text-slate-950 md:text-4xl">{text.title}</h1>
          <p className="mt-3 text-sm text-slate-500">
            {tr(LEARN_COPY.updated, lang)} <time dateTime={article.updated}>{formatDate(article.updated, lang)}</time>
            {article.rules && <> · {fill(tr(LEARN_COPY.rules, lang), { rules: article.rules })}</>}
          </p>
          <ArticleBody article={article} body={text.body} lang={lang} />

          <section aria-labelledby="faq" className="mt-12 border-t border-slate-200 pt-8">
            <h2 id="faq" className="text-2xl font-bold text-slate-950">
              {tr(LEARN_COPY.faq, lang)}
            </h2>
            <dl className="mt-2">
              {text.faq.map(({ q, a }) => (
                <div key={q} className="mt-6">
                  <dt className="text-lg font-bold leading-snug text-slate-950">{q}</dt>
                  <dd className="mt-2 text-[17px] leading-[1.85] text-slate-700">{a}</dd>
                </div>
              ))}
            </dl>
          </section>

          {related.length > 0 && (
            <section aria-labelledby="related" className="mt-12 border-t border-slate-200 pt-8">
              <h2 id="related" className="text-2xl font-bold text-slate-950">
                {tr(LEARN_COPY.related, lang)}
              </h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {related.map(({ article: other, text: otherText }) => (
                  <li key={other.slug}>
                    <Link
                      href={pathFor(lang, learnPath(other.slug))}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl ring-2 ring-slate-200 transition hover:ring-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- a still from public/, already sized */}
                      <img src={clipSrc(other.cover, "jpg")} alt="" width={CLIP_SIZE.width} height={CLIP_SIZE.height} loading="lazy" className="aspect-video w-full object-cover" />
                      <span className="p-4 font-bold leading-snug text-slate-950 group-hover:text-lime-800">{otherText.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </main>
      <footer className="mx-auto mt-6 max-w-3xl px-2 text-xs text-slate-400">picklefun.app</footer>
    </div>
  );
}
