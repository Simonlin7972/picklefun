import { evaluate } from "@mdx-js/mdx";
import type { ComponentProps, ReactNode } from "react";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import { pathFor, tr, type Lang } from "@/lib/i18n";
import type { ArticleMeta as Article } from "@/lib/learnMeta";
import { CallPractice } from "./CallPractice";
import { LEARN_COPY } from "./copy";
import { Loop, type Verdict } from "./Loop";
import { Open3D } from "./Open3D";

type LoopProps = { clip: string; caption?: string; verdict?: Verdict };
type Open3DProps = { chapter?: string; demo?: string; clip?: string; title: string; text?: string };

/** The 3D course at a chapter, and one of its demonstrations, in a language. */
export function courseHref(lang: Lang, chapter: string, demo?: string) {
  const query = new URLSearchParams({ ch: chapter, ...(demo ? { demo } : {}) });
  return `${pathFor(lang)}?${query}`;
}

/**
 * What an article's MDX can use, in the page's language. Plain Markdown gets the site's
 * type; <Loop>, <Compare> and <Open3D> are the clips and the way into the 3D course, and
 * <CallPractice /> is the score-calling practice.
 */
function components(article: Article, lang: Lang) {
  const loop = ({ clip, caption, verdict }: LoopProps) => (
    <Loop
      clip={clip}
      caption={caption}
      verdict={verdict}
      verdictLabel={verdict ? tr(LEARN_COPY[verdict], lang) : undefined}
      playLabel={tr(LEARN_COPY.play, lang)}
      pauseLabel={tr(LEARN_COPY.pause, lang)}
    />
  );
  return {
    h2: (p: ComponentProps<"h2">) => <h2 className="mt-10 text-2xl font-bold leading-snug text-slate-950" {...p} />,
    h3: (p: ComponentProps<"h3">) => <h3 className="mt-7 text-lg font-bold leading-snug text-slate-950" {...p} />,
    p: (p: ComponentProps<"p">) => <p className="mt-4 text-[17px] leading-[1.85] text-slate-700" {...p} />,
    strong: (p: ComponentProps<"strong">) => <strong className="font-bold text-slate-950" {...p} />,
    // An article links another as /learn/<slug>, the rules card as /rules and the scoreboard as
    // /score: they are sent to the same language as this one.
    a: ({ href, ...p }: ComponentProps<"a">) => (
      <a
        href={href && /^\/(learn|rules|score)([/?#]|$)/.test(href) ? pathFor(lang, href) : href}
        className="font-semibold text-lime-700 underline decoration-lime-400 underline-offset-4 hover:text-lime-800"
        {...p}
      />
    ),
    ul: (p: ComponentProps<"ul">) => <ul className="mt-4 list-disc space-y-2 pl-6 text-[17px] leading-[1.8] text-slate-700 marker:text-lime-600" {...p} />,
    ol: (p: ComponentProps<"ol">) => <ol className="mt-4 list-decimal space-y-2 pl-6 text-[17px] leading-[1.8] text-slate-700 marker:font-bold" {...p} />,
    table: (p: ComponentProps<"table">) => (
      <div className="mt-6 overflow-x-auto rounded-2xl ring-1 ring-slate-200">
        <table className="w-full border-collapse text-left text-[15px] leading-relaxed" {...p} />
      </div>
    ),
    th: (p: ComponentProps<"th">) => <th className="bg-slate-100 px-4 py-3 font-bold text-slate-900" {...p} />,
    td: (p: ComponentProps<"td">) => <td className="border-t border-slate-200 px-4 py-3 align-top text-slate-700" {...p} />,
    Loop: loop,
    /** Two clips side by side: done right against the fault. */
    Compare: ({ children }: { children: ReactNode }) => <div className="my-6 grid gap-4 sm:grid-cols-2 [&>figure]:my-0">{children}</div>,
    CallPractice: () => <CallPractice lang={lang} from={article.slug} />,
    Open3D: ({ chapter = article.chapter, demo = article.demo, clip = article.cover, title, text }: Open3DProps) => (
      <Open3D
        href={courseHref(lang, chapter, demo)}
        clip={clip}
        title={title}
        text={text}
        button={tr(LEARN_COPY.open3d, lang)}
        newTab={tr(LEARN_COPY.newTab, lang)}
        from={article.slug}
        chapter={chapter}
        demo={demo}
      />
    ),
  };
}

/** An article's body, its MDX run on the server. */
export async function ArticleBody({ article, body, lang }: { article: Article; body: string; lang: Lang }) {
  const { default: Content } = await evaluate(body, { ...runtime, remarkPlugins: [remarkGfm] });
  return <Content components={components(article, lang)} />;
}
