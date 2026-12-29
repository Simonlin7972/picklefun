"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { useBoot } from "@/lib/boot";
import { arrivedWithTarget, useOnboarding, type Intent } from "@/lib/onboarding";
import { useProgress } from "@/lib/progress";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { useRestored } from "../useAppState";
import { Logo } from "./Logo";
import { ChevronRight, ClipboardText, FileText, Sparkle, type Icon } from "./icons";
import { Modal, SECONDARY } from "./primitives";
import { pathFor, tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  /** {brand} is where the logo and the name go. */
  welcome: {
    zh: "歡迎來到 {brand}，",
    en: "Welcome to {brand}!",
    ja: "{brand} へようこそ！",
    vi: "Chào mừng đến với {brand}!",
    es: "¡Te damos la bienvenida a {brand}!",
    ko: "{brand}에 오신 걸 환영해요!",
  },
  question: {
    zh: "你今天想做什麼呢？",
    en: "What would you like to do today?",
    ja: "今日は何をしますか？",
    vi: "Hôm nay bạn muốn làm gì?",
    es: "¿Qué quieres hacer hoy?",
    ko: "오늘은 뭘 해 볼까요?",
  },
  sub: {
    zh: "選一個，我們帶你去對的地方。",
    en: "Pick one and we'll take you to the right place.",
    ja: "ひとつ選ぶと、ぴったりの場所へご案内します。",
    vi: "Chọn một mục, chúng tôi sẽ đưa bạn đến đúng chỗ.",
    es: "Elige una opción y te llevamos al lugar indicado.",
    ko: "하나를 고르면 딱 맞는 곳으로 안내해 드려요.",
  },
  newTitle: { zh: "完全沒打過", en: "I've never played", ja: "まったくの初めて", vi: "Tôi chưa chơi bao giờ", es: "Nunca he jugado", ko: "처음이에요" },
  newSub: {
    zh: "從認識球場開始，一章一章看",
    en: "Start with the court, one chapter at a time",
    ja: "コートを知るところから、一章ずつ",
    vi: "Bắt đầu từ sân, từng chương một",
    es: "Empieza por la pista, capítulo a capítulo",
    ko: "코트부터, 한 챕터씩 시작해요",
  },
  knowsTitle: { zh: "打過幾次，想弄懂規則", en: "I've played, I want the rules", ja: "何度か打った、ルールを知りたい", vi: "Đã chơi vài lần, muốn hiểu luật", es: "Ya he jugado, quiero entender las reglas", ko: "쳐 본 적 있어요, 규칙이 궁금해요" },
  knowsSub: {
    zh: "跳過場地介紹，從發球開始",
    en: "Skip the court tour and start with the serve",
    ja: "コート案内をとばして、サーブから",
    vi: "Bỏ qua phần giới thiệu sân, bắt đầu từ giao bóng",
    es: "Sáltate el recorrido y empieza por el saque",
    ko: "코트 둘러보기는 건너뛰고 서브부터",
  },
  scoreTitle: {
    zh: "我要現場計分",
    en: "I'm keeping score at a game",
    ja: "試合のスコアをその場でつけたい",
    vi: "Tôi cần tính điểm tại sân",
    es: "Quiero llevar el marcador en la pista",
    ko: "경기 점수를 기록하고 싶어요",
  },
  scoreSub: {
    zh: "打開即時計分器，會幫你念出報分",
    en: "Open the live scoreboard, which calls the score for you",
    ja: "ライブスコアボードを開く。コールも読み上げます",
    vi: "Mở bảng điểm trực tiếp, đọc điểm giúp bạn",
    es: "Abre el marcador en vivo, que canta el tanteo por ti",
    ko: "실시간 점수판을 열어요. 스코어 콜도 읽어 줘요",
  },
  skip: { zh: "先隨便看看", en: "Just look around", ja: "とりあえず見てみる", vi: "Cứ xem thử trước", es: "Solo quiero mirar", ko: "그냥 둘러볼게요" },
} satisfies Record<string, Bilingual>;

/** After the loading screen has gone, the court has the screen to itself this long before the welcome comes up. */
const WELCOME_DELAY_MS = 2000;

const ROW =
  "group flex w-full items-center gap-3 rounded-2xl bg-fill px-4 py-3 text-left ring-2 ring-hairline transition hover:bg-fill-strong hover:ring-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99]";

function Row({ icon: Glyph, title, sub }: { icon: Icon; title: Bilingual; sub: Bilingual }) {
  const lang = useLang();
  return (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15">
        <Glyph className="h-5 w-5 text-accent" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-ink">{tr(title, lang)}</span>
        <span className="block text-sm leading-snug text-ink-caption">{tr(sub, lang)}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-ink-hint transition group-hover:translate-x-0.5 group-hover:text-accent" />
    </>
  );
}

/** The name as the top bar shows it: the ball, then PickleFun in the brand's face. */
function Brand() {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap align-[-0.2em]">
      <Logo className="h-6 w-6 shrink-0" />
      <span className="font-brand text-[1.35rem] font-extrabold leading-none">
        Pickle<span className="text-accent">Fun</span>
      </span>
    </span>
  );
}

/** The welcome's first line, with the logo where the language puts the name. */
function Greeting() {
  const lang = useLang();
  const [before, after = ""] = tr(COPY.welcome, lang).split("{brand}");
  return (
    <span className="block">
      {before}
      <Brand />
      {after}
    </span>
  );
}

/**
 * Whether the welcome is up, or waiting its turn to come up: on a first visit to the plain
 * address. Anyone who arrived at a particular chapter, or has already finished one, is let be;
 * someone who reset their progress is starting over, and is asked again wherever they are.
 */
export function useWelcomeOpen() {
  const loaded = useOnboarding((s) => s.loaded);
  const intent = useOnboarding((s) => s.intent);
  const restored = useRestored();
  const restarted = useOnboarding((s) => s.restarted);
  const started = useProgress((s) => s.done.length > 0);
  return loaded && restored && !intent && (restarted || (!started && !arrivedWithTarget()));
}

/**
 * Asks a first-time visitor what they came for and sends them there: the course from the
 * start, the course from the serve, or the scoreboard. Closing it in any way counts as
 * "just look around", so it never comes back.
 */
export function Welcome() {
  const lang = useLang();
  const open = useWelcomeOpen();
  const revealed = useBoot((s) => s.revealed);
  const choose = useOnboarding((s) => s.choose);
  const setChapter = useApp((s) => s.setChapter);
  const id = useId();
  const reported = useRef(false);
  const [settled, setSettled] = useState(false);
  const shown = open && settled;
  // Whether the dialog was up as of this render. It is read when the dialog closes, which the
  // dialog does after this is updated, so a close the page made is not taken for the visitor's.
  const shownNow = useRef(false);
  useLayoutEffect(() => {
    shownNow.current = shown;
  });

  useEffect(() => {
    useOnboarding.getState().load();
  }, []);

  // While the welcome is due, the lesson panel is folded away: the visitor first sees the whole
  // court, then has only the question to answer. It stays folded until the visitor does
  // something the panel explains, which opens it: a tap on a part of the court, or a move to
  // another chapter (as the answer "I've played" makes, to the serve). Once the visitor opens
  // or folds it themselves, it is theirs.
  const autoFolded = useRef(false);
  useEffect(() => {
    if (!open) return;
    autoFolded.current = true;
    useApp.setState({ panelOpen: false });
  }, [open]);
  useEffect(
    () =>
      useApp.subscribe((s, prev) => {
        if (!autoFolded.current) return;
        if (s.panelOpen) {
          autoFolded.current = false;
          return;
        }
        if ((s.selected && s.selected !== prev.selected) || s.chapter !== prev.chapter) {
          autoFolded.current = false;
          useApp.setState({ panelOpen: true });
        }
      }),
    [],
  );

  // It comes up a moment after the loading screen has gone, once the court has been seen whole.
  useEffect(() => {
    if (!open || !revealed) return;
    const id = setTimeout(() => {
      setSettled(true);
      if (reported.current) return;
      reported.current = true;
      track("welcome_shown");
    }, WELCOME_DELAY_MS);
    return () => clearTimeout(id);
  }, [open, revealed]);

  const pick = (intent: Intent) => {
    track("welcome_pick", { intent });
    choose(intent);
    // Someone starting over may be anywhere in the course, so each answer goes to its chapter.
    if (intent === "new") setChapter("tour");
    if (intent === "knows") setChapter("serve");
  };

  return (
    <Modal
      open={shown}
      onClose={() => {
        // Escape or a click beside it: the same as skipping, unless a choice was already made.
        if (shownNow.current && !useOnboarding.getState().intent) pick("skip");
      }}
      labelledBy={`${id}-title`}
      size="md"
    >
      <div className="p-5 md:p-6">
        <h2 id={`${id}-title`} className="text-xl font-bold leading-snug">
          <Greeting />
          <span className="block">{tr(COPY.question, lang)}</span>
        </h2>
        <p className="mt-1 text-sm text-ink-caption">{tr(COPY.sub, lang)}</p>
        <div className="mt-4 flex flex-col gap-2">
          <button type="button" autoFocus onClick={() => pick("new")} className={ROW}>
            <Row icon={Sparkle} title={COPY.newTitle} sub={COPY.newSub} />
          </button>
          <button type="button" onClick={() => pick("knows")} className={ROW}>
            <Row icon={FileText} title={COPY.knowsTitle} sub={COPY.knowsSub} />
          </button>
          <Link href={pathFor(lang, "/score")} onClick={() => pick("score")} className={ROW}>
            <Row icon={ClipboardText} title={COPY.scoreTitle} sub={COPY.scoreSub} />
          </Link>
        </div>
        <button type="button" onClick={() => pick("skip")} className={`${SECONDARY} mt-3 h-11 w-full px-5 text-sm`}>
          {tr(COPY.skip, lang)}
        </button>
      </div>
    </Modal>
  );
}
