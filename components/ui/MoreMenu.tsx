"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { CHANGELOG } from "@/lib/changelog";
import { useProgress } from "@/lib/progress";
import { useOnboarding } from "@/lib/onboarding";
import { SCENES } from "@/lib/scenes";
import { useSound } from "@/lib/sound";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { install, useInstall } from "../usePwa";
import { HELP_OK, HELP_TITLE, HelpRows } from "./Help";
import { CloseButton, focusForKeys, PRIMARY, showDialog, Switch, useFold, useLayout } from "./primitives";
import { Modal } from "./shared";
import { ArrowCounterClockwise, BookOpenText, ChevronRight, ClipboardText, DotsThree, DownloadSimple, FileText, HandTap, Info, MapPin, Play, Question, Ruler, SpeakerHigh, Sparkle } from "./icons";
import { formatDate, isChinese, pathFor, tr } from "@/lib/i18n";
import { articlesIn, learnPath } from "@/lib/learnMeta";
import { LEARN_COPY } from "../learn/copy";
import { track } from "@/lib/analytics";
import { useLang } from "../useLang";

const COPY = {
  more: { zh: "更多選項", en: "More options", ja: "その他のオプション", vi: "Thêm tùy chọn", es: "Más opciones" },
  latest: { zh: "最新", en: "Latest", ja: "最新", vi: "Mới nhất", es: "Lo último" },
  watchGame: { zh: "比賽模擬", en: "Simulated game", ja: "試合シミュレーション", vi: "Mô phỏng trận đấu", es: "Partido simulado" },
  scoreboard: { zh: "即時計分器", en: "Live scoreboard", ja: "ライブスコアボード", vi: "Bảng điểm trực tiếp", es: "Marcador en vivo" },
  fingerPickle: { zh: "手指匹克遊戲", en: "Finger Pickle game", ja: "「フィンガーピックル」ゲーム", vi: "Trò chơi Finger Pickle", es: "Juego Finger Pickle" },
  scene: { zh: "場景", en: "Location", ja: "場所", vi: "Địa điểm", es: "Lugar" },
  guide: { zh: "操作說明", en: "How to get around", ja: "操作方法", vi: "Hướng dẫn thao tác", es: "Cómo moverte" },
  dims: { zh: "顯示尺寸", en: "Show sizes", ja: "サイズを表示", vi: "Hiện kích thước", es: "Mostrar medidas" },
  sound: { zh: "擊球音效", en: "Ball sounds", ja: "打球音", vi: "Âm thanh đánh bóng", es: "Sonido de golpes" },
  about: { zh: "關於這裡", en: "About this site", ja: "このサイトについて", vi: "Giới thiệu", es: "Acerca del sitio" },
  changelog: { zh: "更新日誌", en: "What's new", ja: "更新履歴", vi: "Có gì mới", es: "Novedades" },
  changelogSub: { zh: "匹克坊最近加了什麼", en: "Recent changes to PickleFun", ja: "PickleFunの最近の更新", vi: "Những gì PickleFun mới thêm", es: "Lo nuevo en PickleFun" },
  close: { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar" },
  aboutTitle: { zh: "關於匹克坊", en: "About PickleFun", ja: "PickleFunについて", vi: "Về PickleFun", es: "Acerca de PickleFun" },
  aboutBody: {
    zh: "PickleFun 匹克坊是一個 3D 互動的匹克球入門模擬器。在照真實比例做的球場上，一步步認識場地、發球、雙彈跳、廚房規則和計分，再看一場模擬比賽，把規則串起來。",
    en: "PickleFun is an interactive 3D starter guide to pickleball. On a court built to real proportions, walk through the court, the serve, the two-bounce rule, the kitchen and scoring, then watch a simulated game to see the rules come together.",
    ja: "PickleFunは、3Dで操作できるピックルボール入門シミュレーターです。実際の比率でつくったコートで、コート、サーブ、ツーバウンドルール、キッチンのルール、スコアを一つずつ学び、最後に試合のシミュレーションを見て、ルールのつながりを確かめられます。",
    vi: "PickleFun là trình mô phỏng 3D tương tác giúp bạn làm quen với pickleball. Trên sân dựng đúng tỉ lệ thật, bạn sẽ lần lượt tìm hiểu sân, giao bóng, luật hai lần nảy, luật bếp và cách tính điểm, rồi xem một trận đấu mô phỏng để thấy các luật kết nối với nhau.",
    es: "PickleFun es un simulador interactivo en 3D para empezar en el pickleball. En una pista hecha a escala real, conoce paso a paso la pista, el saque, la regla del doble bote, las reglas de la cocina y la puntuación, y luego mira un partido simulado para ver cómo encajan las reglas.",
  },
  aboutTip: {
    zh: "拖曳旋轉視角、滾輪縮放，右上角可以換場景。",
    en: "Drag to rotate the view, scroll to zoom, and switch locations at the top right.",
    ja: "ドラッグで視点を回転、ホイールでズーム。右上で場所を切り替えられます。",
    vi: "Kéo để xoay góc nhìn, cuộn chuột để phóng to/thu nhỏ, đổi địa điểm ở góc trên bên phải.",
    es: "Arrastra para girar la vista, usa la rueda para hacer zoom y cambia de lugar arriba a la derecha.",
  },
  aboutKeys: {
    zh: "鍵盤：← → 換章，空白鍵播放／暫停。",
    en: "Keyboard: ← → changes chapter, Space plays or pauses.",
    ja: "キーボード：← → で章を切り替え、スペースで再生／一時停止。",
    vi: "Bàn phím: ← → để đổi chương, phím cách để phát / tạm dừng.",
    es: "Teclado: ← → cambia de capítulo; Espacio reproduce o pausa.",
  },
  aboutIos: {
    zh: "想像 App 一樣用？在 Safari 按「分享」→「加入主畫面」，沒網路也能看。",
    en: "Want it as an app? In Safari, tap Share → Add to Home Screen. It works offline too.",
    ja: "アプリのように使いたいですか？Safariで「共有」→「ホーム画面に追加」をタップしてください。オフラインでも見られます。",
    vi: "Muốn dùng như một ứng dụng? Trong Safari, chạm “Chia sẻ” → “Thêm vào MH chính”. Không có mạng vẫn xem được.",
    es: "¿Quieres usarlo como una app? En Safari, toca Compartir → Añadir a pantalla de inicio. También funciona sin conexión.",
  },
  install: { zh: "安裝成 App", en: "Install as an app", ja: "アプリとしてインストール", vi: "Cài như ứng dụng", es: "Instalar como app" },
  resetProgress: { zh: "重設學習進度", en: "Reset progress", ja: "学習の進捗をリセット", vi: "Đặt lại tiến độ học", es: "Reiniciar progreso" },
  rules: { zh: "規則術語速查", en: "Rules and terms", ja: "ルールと用語", vi: "Luật và thuật ngữ", es: "Reglas y términos" },
} satisfies Record<string, Bilingual>;

/** Jumps to the scoring chapter with its panel open and starts a whole simulated game from 0–0–2. */
function watchGame() {
  const app = useApp.getState();
  app.setChapter("score");
  app.setScenario("full");
  if (!useApp.getState().panelOpen) app.togglePanel();
}

function Dots() {
  return <DotsThree className="h-5 w-5" />;
}

const subscribeNothing = () => () => {};
/** An iPhone or iPad in the browser, where adding to the home screen is a manual step. */
const iosBrowser = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) && !(navigator as Navigator & { standalone?: boolean }).standalone;

/** The "about" popup, a native modal dialog so focus and Escape are handled for free. */
function About({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const ios = useSyncExternalStore(subscribeNothing, iosBrowser, () => false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) showDialog(d);
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the backdrop lands on the dialog itself, outside its content box.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="dialog-in m-auto w-[min(92vw,26rem)] rounded-2xl bg-glass-dialog p-0 text-ink shadow-2xl shadow-black/40 ring-1 ring-hairline backdrop:bg-scrim backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-2xl font-bold leading-tight tracking-tight">
              <span className="font-brand text-[1.75rem] font-extrabold leading-none">
                Pickle<span className="text-accent">Fun</span>
              </span>
              {isChinese(lang) && <span className="ml-2 text-lg font-semibold text-ink-secondary">匹克坊</span>}
            </p>
            <h2 id={titleId} className="mt-1 text-sm text-ink-caption">
              {tr(COPY.aboutTitle, lang)}
            </h2>
          </div>
          <CloseButton label={tr(COPY.close, lang)} onClick={onClose} className="-mt-2.5 -mr-2.5" />
        </div>
        <p className="text-sm leading-relaxed text-ink-body">{tr(COPY.aboutBody, lang)}</p>
        <div className="flex flex-col gap-1.5 text-sm leading-relaxed text-ink-caption">
          <p>{tr(COPY.aboutTip, lang)}</p>
          <p className="hidden pointer-fine:block">{tr(COPY.aboutKeys, lang)}</p>
          {ios && <p>{tr(COPY.aboutIos, lang)}</p>}
        </div>
        <p className="border-t border-hairline pt-4 text-sm text-ink-caption">
          Made by <span className="font-semibold text-accent">Simon Lin</span>
        </p>
      </div>
    </dialog>
  );
}

/** How to move around the court, as a popup: on a phone this takes the place of the ? button. */
function Guide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useLang();
  const titleId = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} className="m-auto w-[min(92vw,22rem)] rounded-2xl bg-glass-dialog p-0">
      <div className="flex flex-col gap-4 p-5">
        <h2 id={titleId} className="text-base font-bold">
          {tr(HELP_TITLE, lang)}
        </h2>
        <HelpRows />
        <button
          type="button"
          onClick={onClose}
          className={`${PRIMARY} h-11 self-end px-5 text-sm`}
        >
          {tr(HELP_OK, lang)}
        </button>
      </div>
    </Modal>
  );
}

/** The "what's new" popup: updates by day, newest first, scrolling under a fixed header. */
function Changelog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useLang();
  const titleId = useId();
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      className="m-auto w-[min(92vw,30rem)] rounded-2xl bg-glass-dialog p-0 open:flex open:max-h-[min(85dvh,40rem)] open:flex-col"
    >
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-hairline px-6 pb-4 pt-6">
        <div>
          <h2 id={titleId} className="text-xl font-bold leading-tight tracking-tight">
            {tr(COPY.changelog, lang)}
          </h2>
          <p className="mt-1 text-sm text-ink-caption">{tr(COPY.changelogSub, lang)}</p>
        </div>
        <CloseButton label={tr(COPY.close, lang)} onClick={onClose} className="-mt-2.5 -mr-2.5" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6">
        {CHANGELOG.map((day, i) => (
          <section key={day.date} className="pt-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-accent">
              <time dateTime={day.date}>{formatDate(day.date, lang)}</time>
              {i === 0 && (
                <span className="rounded-full bg-accent/15 px-2 py-0.5 text-2xs font-semibold uppercase tracking-wide text-accent-soft">
                  {tr(COPY.latest, lang)}
                </span>
              )}
            </h3>
            <ul className="mt-2.5 flex flex-col gap-2.5">
              {day.items.map((item) => (
                <li key={item.en} className="flex gap-2.5 text-sm leading-relaxed text-ink-body">
                  <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" aria-hidden />
                  <span>{tr(item, lang)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Modal>
  );
}

/**
 * A phone's lesson sheet, as the menu sees it: whether the menu is showing there, where its rows
 * go, how to show or hide it, and how to turn to its page of locations.
 */
export type MenuSheet = { open: boolean; slot: HTMLElement | null; show: (open: boolean) => void; scenes: () => void };

/**
 * The ⋯ menu at the top right: sizes on the court, sounds, and the about popup.
 * A phone's menu also holds the locations and the guide, which have their own buttons on a wide screen.
 * A wide screen drops it down from the button. A phone has no room for that, so there the rows
 * go into the lesson's sheet, which the thumb can reach.
 */
export function MoreMenu({ sheet }: { sheet?: MenuSheet }) {
  const lang = useLang();
  const scene = useApp((s) => s.scene);
  const [guide, setGuide] = useState(false);
  const showDims = useApp((s) => s.showDims);
  const toggleDims = useApp((s) => s.toggleDims);
  const sound = useSound((s) => s.on);
  const toggleSound = useSound((s) => s.toggle);
  const installable = useInstall((s) => s.prompt !== null);
  const hasProgress = useProgress((s) => s.done.length > 0);
  const resetProgress = useProgress((s) => s.reset);
  const resetOnboarding = useOnboarding((s) => s.reset);
  const [dropped, setDropped] = useState(false);
  const inSheet = sheet !== undefined;
  const side = useLayout() === "side";
  const open = sheet ? sheet.open : dropped;
  const setOpen = (next: boolean) => (sheet ? sheet.show(next) : setDropped(next));
  // The dropdown folds back into the button; in the sheet the rows simply go.
  const fold = useFold(dropped);
  const [about, setAbout] = useState(false);
  const [changelog, setChangelog] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  const items = () => Array.from(menu.current?.querySelectorAll<HTMLButtonElement>("[role^=menuitem]") ?? []);

  // Open on the first item for the keyboard; close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    focusForKeys(items()[0]);
    // In the sheet the rows are outside this element, and a tap on the dimmed court is what closes them.
    // The sheet keeps its scroller between visits, so each one starts from the top.
    if (inSheet) return void menu.current?.parentElement?.scrollTo({ top: 0 });
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setDropped(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, inSheet]);

  // However the sheet's menu was closed, the keyboard goes back to the button that opened it.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (inSheet && wasOpen.current && !open) focusForKeys(trigger.current);
    wasOpen.current = open;
  }, [open, inSheet]);

  const close = () => {
    setOpen(false);
    focusForKeys(trigger.current);
  };

  const onMenuKey = (e: KeyboardEvent) => {
    const list = items();
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    const move = (i: number) => list[(i + list.length) % list.length]?.focus();
    if (e.key === "ArrowDown" || e.key === "ArrowRight") move(at + 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") move(at - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(list.length - 1);
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") {
      // A dropdown closes behind the keyboard; in the sheet Tab carries on to the close button.
      if (!inSheet) setOpen(false);
      return;
    } else return;
    e.preventDefault();
  };

  const line =
    "flex h-10 w-full shrink-0 break-inside-avoid items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 text-left text-sm font-medium text-ink-body outline-none transition hover:bg-fill-strong hover:text-ink focus-visible:bg-fill-strong focus-visible:ring-2 focus-visible:ring-accent/70 pointer-coarse:h-11 max-md:h-11";
  const row = `${line} max-md:text-base`;
  // One of the rows that pair up on an upright phone, as small tiles with the name alone so the
  // English ones fit. An odd one out at the end takes the whole width. On its side a phone has them as rows again.
  const cell = `${line} max-md:justify-center max-md:bg-fill max-md:last:odd:col-span-2 side:justify-between side:bg-transparent side:text-base`;
  // A paired tile has no room for its picture.
  const cellIcon = "h-4 w-4 shrink-0 text-ink-caption max-md:hidden side:block";
  // Every row leads with its picture; the name takes the rest of the row, so a switch or a value sits at the end.
  const icon = "h-4 w-4 shrink-0 text-ink-caption";
  const label = "min-w-0 flex-1 truncate";
  // A tile's name is centred, as its picture is hidden.
  const cellLabel = `${label} max-md:text-center side:text-left`;

  const list = (inSheet ? open : fold.shown) && (
    <div
      ref={menu}
      inert={!inSheet && fold.closing}
      onAnimationEnd={inSheet ? undefined : fold.onAnimationEnd}
      id={`${id}-menu`}
      role="menu"
      aria-label={tr(COPY.more, lang)}
      onKeyDown={onMenuKey}
      className={
        inSheet
          ? // The sheet scrolls and has the backing. On its side a phone has the width for two columns of rows.
            "flex flex-col gap-0.5 side:block side:columns-2 side:gap-x-3"
          : `${fold.fold} absolute right-0 top-full z-40 mt-2 origin-top-right flex max-h-[calc(100dvh-6rem-env(safe-area-inset-top))] min-w-56 flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-2xl bg-glass-popover p-1.5 shadow-xl shadow-black/30 ring-1 ring-hairline backdrop-blur-md`
      }
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          setOpen(false);
          watchGame();
        }}
        className={row}
      >
        <Play className={icon} />
        <span className={label}>{tr(COPY.watchGame, lang)}</span>
      </button>

      {/* The other services are in the brand's menu in the corner; a phone on its side has no room for that, so they are here. */}
      {side && (
        <>
          <Link href="/score" role="menuitem" onClick={() => setOpen(false)} className={row}>
            <ClipboardText className={icon} />
            <span className={label}>{tr(COPY.scoreboard, lang)}</span>
          </Link>

          <Link href="/game" role="menuitem" onClick={() => setOpen(false)} className={row}>
            <HandTap className={icon} />
            <span className={label}>{tr(COPY.fingerPickle, lang)}</span>
          </Link>
        </>
      )}

      {/* A phone has no room for the location button in the top bar, so the locations are a page of their own in the sheet. */}
      {sheet && (
        <button type="button" role="menuitem" aria-haspopup="menu" data-scenes onClick={sheet.scenes} className={row}>
          <MapPin className={icon} />
          <span className={label}>{tr(COPY.scene, lang)}</span>
          <span className="flex min-w-0 items-center gap-1.5 text-ink-caption">
            <span className="truncate">{tr(SCENES[scene].name, lang)}</span>
            <ChevronRight className="h-4 w-4 shrink-0" />
          </span>
        </button>
      )}

      <div className="mx-2 my-1 h-px shrink-0 bg-fill-strong side:hidden" role="separator" />

      <button type="button" role="menuitemcheckbox" aria-checked={showDims} onClick={toggleDims} className={row}>
        <Ruler className={icon} />
        <span className={label}>{tr(COPY.dims, lang)}</span>
        <Switch on={showDims} />
      </button>

      <button type="button" role="menuitemcheckbox" aria-checked={sound} onClick={toggleSound} className={row}>
        <SpeakerHigh className={icon} />
        <span className={label}>{tr(COPY.sound, lang)}</span>
        <Switch on={sound} />
      </button>

      <div className="mx-2 my-1 h-px shrink-0 bg-fill-strong side:hidden" role="separator" />

      {/* Where to read more. An upright phone sets these two to a row, which keeps the sheet short; anywhere else they are rows like the rest. */}
      <div role="none" className="contents max-md:grid max-md:grid-cols-2 max-md:gap-1.5 side:contents">
        {installable && (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              void install();
            }}
            className={cell}
          >
            <DownloadSimple className={cellIcon} />
            <span className={cellLabel}>{tr(COPY.install, lang)}</span>
          </button>
        )}

        {/* A page of its own, so it can be printed or opened on its own. */}
        <a href={pathFor(lang, "/rules")} role="menuitem" onClick={() => setOpen(false)} className={cell}>
          <FileText className={cellIcon} />
          <span className={cellLabel}>{tr(COPY.rules, lang)}</span>
        </a>

        {/* The articles, once there are any in the reader's language. A new tab, so the court keeps its place. */}
        {articlesIn(lang).length > 0 && (
          <a
            href={pathFor(lang, learnPath())}
            target="_blank"
            rel="noopener"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              track("open_article", { from: "menu", slug: "" });
            }}
            className={cell}
          >
            <BookOpenText className={cellIcon} />
            <span className={cellLabel}>{tr(LEARN_COPY.learn, lang)}</span>
          </a>
        )}

        {hasProgress && (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              // A part of the court still open would tick the tour off again straight away.
              useApp.setState({ selected: null });
              resetProgress();
              // Starting over is a first visit again: the welcome asks once more and the court hints come back.
              resetOnboarding();
            }}
            className={cell}
          >
            <ArrowCounterClockwise className={cellIcon} />
            <span className={cellLabel}>{tr(COPY.resetProgress, lang)}</span>
          </button>
        )}

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            setOpen(false);
            setGuide(true);
          }}
          className={`${cell} md:hidden`}
        >
          <Question className={cellIcon} />
          <span className={cellLabel}>{tr(COPY.guide, lang)}</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            setOpen(false);
            setChangelog(true);
          }}
          className={cell}
        >
          <Sparkle className={cellIcon} />
          <span className={cellLabel}>{tr(COPY.changelog, lang)}</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            setOpen(false);
            setAbout(true);
          }}
          className={cell}
        >
          <Info className={cellIcon} />
          <span className={cellLabel}>{tr(COPY.about, lang)}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        aria-label={tr(COPY.more, lang)}
        className={`flex h-10 w-10 items-center justify-center rounded-full text-ink ring-1 backdrop-blur-md transition pointer-coarse:h-11 pointer-coarse:w-11 ${
          open ? "bg-glass-hover ring-hairline-strong" : "bg-glass ring-hairline hover:bg-glass-hover"
        }`}
      >
        <Dots />
      </button>

      {sheet ? list && sheet.slot && createPortal(list, sheet.slot) : list}

      <Guide
        open={guide}
        onClose={() => {
          setGuide(false);
          focusForKeys(trigger.current);
        }}
      />

      <Changelog
        open={changelog}
        onClose={() => {
          setChangelog(false);
          focusForKeys(trigger.current);
        }}
      />

      <About
        open={about}
        onClose={() => {
          setAbout(false);
          focusForKeys(trigger.current);
        }}
      />
    </div>
  );
}
