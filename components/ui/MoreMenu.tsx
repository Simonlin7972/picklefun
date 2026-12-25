"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import { CHANGELOG } from "@/lib/changelog";
import { isInternal, setInternal } from "@/lib/analytics";
import { useProgress } from "@/lib/progress";
import { useOnboarding } from "@/lib/onboarding";
import { SCENES } from "@/lib/scenes";
import { useSound } from "@/lib/sound";
import { showSponsor, useSponsor } from "@/lib/sponsor";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { install, useInstall } from "../usePwa";
import { HELP_OK, HELP_TITLE, HelpRows } from "./Help";
import { DialogActions, DialogHeader, glassIconButton, Menu, MenuItem, MenuSeparator, PRIMARY, Switch, useLayout } from "./primitives";
import { SceneSheet } from "./ScenePicker";
import { serviceOf, type Service } from "./ServiceSwitcher";
import { Logo } from "./Logo";
import { articlesIn } from "@/lib/learnMeta";
import { Modal } from "./shared";
import { ArrowCounterClockwise, ChevronRight, Coffee, DotsThree, DownloadSimple, Info, MapPin, Play, Question, Ruler, SpeakerHigh, Sparkle } from "./icons";
import { formatDate, isChinese, tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  more: { zh: "更多選項", en: "More options", ja: "その他のオプション", vi: "Thêm tùy chọn", es: "Más opciones", ko: "더보기" },
  latest: { zh: "最新", en: "Latest", ja: "最新", vi: "Mới nhất", es: "Lo último", ko: "최신" },
  watchGame: { zh: "比賽模擬", en: "Simulated game", ja: "試合シミュレーション", vi: "Mô phỏng trận đấu", es: "Partido simulado", ko: "게임 시뮬레이션" },
  scene: { zh: "場景", en: "Location", ja: "場所", vi: "Địa điểm", es: "Lugar", ko: "장소" },
  guide: { zh: "操作說明", en: "How to get around", ja: "操作方法", vi: "Hướng dẫn thao tác", es: "Cómo moverte", ko: "조작 방법" },
  dims: { zh: "顯示尺寸", en: "Show sizes", ja: "サイズを表示", vi: "Hiện kích thước", es: "Mostrar medidas", ko: "크기 표시" },
  sound: { zh: "擊球音效", en: "Ball sounds", ja: "打球音", vi: "Âm thanh đánh bóng", es: "Sonido de golpes", ko: "타구음" },
  about: { zh: "關於這裡", en: "About this site", ja: "このサイトについて", vi: "Giới thiệu", es: "Acerca del sitio", ko: "이 사이트 소개" },
  coffee: { zh: "請我喝咖啡", en: "Buy me a coffee", ja: "コーヒーをおごる", vi: "Mời cà phê", es: "Invítame a un café", ko: "커피 한 잔 후원하기" },
  changelog: { zh: "更新日誌", en: "What's new", ja: "更新履歴", vi: "Có gì mới", es: "Novedades", ko: "새로운 소식" },
  changelogSub: { zh: "匹克坊最近加了什麼", en: "Recent changes to PickleFun", ja: "PickleFunの最近の更新", vi: "Những gì PickleFun mới thêm", es: "Lo nuevo en PickleFun", ko: "PickleFun의 최근 업데이트" },
  close: { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar", ko: "닫기" },
  aboutTitle: { zh: "關於匹克坊", en: "About PickleFun", ja: "PickleFunについて", vi: "Về PickleFun", es: "Acerca de PickleFun", ko: "PickleFun 소개" },
  aboutBody: {
    zh: "PickleFun 匹克坊是一個用 3D 互動模式學習匹克球的網站。在真實比例做的球場上，一步步帶你認識場地、發球、雙彈跳、廚房和計分等規則，你還可以看一場模擬比賽，把所有規則在腦中串起來。",
    en: "PickleFun teaches pickleball on an interactive 3D court. On a court built to real proportions, it walks you step by step through the court, the serve, the two-bounce rule, the kitchen and scoring, and you can watch a simulated game to tie all the rules together in your head.",
    ja: "PickleFunは、3Dのインタラクティブなコートでピックルボールを学べるサイトです。実際の比率でつくったコートで、コート、サーブ、ツーバウンドルール、キッチン、スコアなどのルールを一歩ずつ案内します。模擬試合を見れば、ルール全体が頭の中でつながります。",
    vi: "PickleFun là trang web học pickleball qua sân 3D tương tác. Trên sân dựng đúng tỉ lệ thật, bạn được dẫn từng bước qua sân, giao bóng, luật hai lần nảy, khu bếp và cách tính điểm, rồi có thể xem một trận đấu mô phỏng để kết nối mọi luật lại trong đầu.",
    es: "PickleFun es una web para aprender pickleball en una pista 3D interactiva. En una pista hecha a escala real te guía paso a paso por la pista, el saque, la regla del doble bote, la cocina y la puntuación, y puedes ver un partido simulado para que todas las reglas encajen en tu cabeza.",
    ko: "PickleFun은 인터랙티브 3D로 피클볼을 배우는 사이트예요. 실제 비율로 만든 코트에서 코트, 서브, 더블 바운스 룰, 키친, 점수 계산 같은 규칙을 차근차근 알려 드려요. 모의 경기를 보면서 모든 규칙을 머릿속에서 하나로 이어 볼 수도 있어요.",
  },
  aboutMore: {
    zh: "學會基本規則之後，你還可以體驗：",
    en: "Once you know the basics, there's more to try:",
    ja: "基本のルールを覚えたら、こちらもどうぞ。",
    vi: "Nắm được luật cơ bản rồi, bạn có thể thử thêm:",
    es: "Cuando ya sepas lo básico, también puedes probar:",
    ko: "기본 규칙을 익혔다면 이것도 해 보세요.",
  },
  aboutRead: {
    zh: "用文字和影片詳解規則與打法，每篇都能打開 3D 球場轉角度看，深入學習匹克球的知識。",
    en: "The rules and how to play, explained in words and video. Every article opens the 3D court so you can turn it to any angle and dig deeper into the game.",
    ja: "ルールとプレーを文章と動画でくわしく解説。どの記事も3Dコートを開いて好きな角度から見られ、ピックルボールをもっと深く学べます。",
    vi: "Giải thích luật và cách chơi bằng bài viết và video. Bài nào cũng mở được sân 3D để xoay xem từ mọi góc, giúp bạn hiểu pickleball sâu hơn.",
    es: "Las reglas y cómo jugar, explicadas con texto y vídeo. Cada artículo abre la pista 3D para girarla y verla desde cualquier ángulo, y así profundizar en el juego.",
    ko: "규칙과 플레이 방법을 글과 영상으로 자세히 설명해요. 글마다 3D 코트를 열어 원하는 각도로 돌려 볼 수 있어 피클볼을 더 깊이 배울 수 있어요.",
  },
  aboutScore: {
    zh: "在球場邊快速計分、可以幫你念出報分。揪團打球時還可以幫你排場配對，同時記下每個人的戰績。",
    en: "Keep score quickly at the side of the court, with the score called out loud for you. When a group gets together it sets up the games and pairings, and keeps everyone's record.",
    ja: "コートサイドですばやくスコアをつけ、コールも読み上げます。みんなで集まって打つときは、組み合わせを決めて一人ひとりの戦績も記録します。",
    vi: "Tính điểm nhanh ngay bên sân và đọc điểm giúp bạn. Khi rủ nhóm đi chơi, nó còn xếp sân, ghép cặp và ghi lại thành tích của từng người.",
    es: "Lleva el tanteo rápido desde el lateral de la pista y te canta el marcador en voz alta. Cuando quedáis en grupo, organiza los partidos y las parejas, y guarda el historial de cada uno.",
    ko: "코트 옆에서 빠르게 점수를 기록하고 스코어 콜도 읽어 줘요. 여럿이 모여 칠 때는 대진과 파트너를 짜 주고 모두의 전적도 기록해요.",
  },
  aboutGame: {
    zh: "超好玩的匹克球互動遊戲和比賽練習，手指一滑就可以把球打回去。練反應、記規則、學策略，玩完上場更熟悉！",
    en: "A seriously fun pickleball game, with match practice too: swipe to hit the ball back. Sharpen your reactions, learn the rules and pick up tactics, so the real court feels familiar!",
    ja: "指でスワイプしてボールを打ち返す、夢中になれるピックルボールゲーム。試合形式の練習もできます。反応を鍛え、ルールを覚え、戦術を身につければ、本番のコートでもぐっと慣れた気分に！",
    vi: "Trò chơi pickleball tương tác siêu vui, có cả luyện thi đấu: chỉ cần vuốt ngón tay là đánh bóng trở lại. Luyện phản xạ, nhớ luật, học chiến thuật, để khi ra sân bạn thấy quen thuộc hơn!",
    es: "Un juego de pickleball de lo más divertido, con práctica de partidos: desliza el dedo para devolver la pelota. Entrena los reflejos, aprende las reglas y la estrategia, ¡y llegarás a la pista con más soltura!",
    ko: "정말 재미있는 피클볼 게임에 경기 연습까지. 손가락으로 쓱 밀면 공을 받아쳐요. 반응 속도를 키우고 규칙과 전략을 익혀 두면 실제 코트가 훨씬 익숙해져요!",
  },
  aboutTip: {
    zh: "拖曳旋轉視角、滾輪縮放，右上角可以換場景。",
    en: "Drag to rotate the view, scroll to zoom, and switch locations at the top right.",
    ja: "ドラッグで視点を回転、ホイールでズーム。右上で場所を切り替えられます。",
    vi: "Kéo để xoay góc nhìn, cuộn chuột để phóng to/thu nhỏ, đổi địa điểm ở góc trên bên phải.",
    es: "Arrastra para girar la vista, usa la rueda para hacer zoom y cambia de lugar arriba a la derecha.",
    ko: "드래그해서 시점을 돌리고, 스크롤로 확대·축소해요. 오른쪽 위에서 장소를 바꿀 수 있어요.",
  },
  aboutKeys: {
    zh: "鍵盤：← → 換章，空白鍵播放／暫停。",
    en: "Keyboard: ← → changes chapter, Space plays or pauses.",
    ja: "キーボード：← → で章を切り替え、スペースで再生／一時停止。",
    vi: "Bàn phím: ← → để đổi chương, phím cách để phát / tạm dừng.",
    es: "Teclado: ← → cambia de capítulo; Espacio reproduce o pausa.",
    ko: "키보드: ← → 로 챕터 이동, 스페이스로 재생/일시정지.",
  },
  aboutIos: {
    zh: "想像 App 一樣用？在 Safari 按「分享」→「加入主畫面」，沒網路也能看。",
    en: "Want it as an app? In Safari, tap Share → Add to Home Screen. It works offline too.",
    ja: "アプリのように使いたいですか？Safariで「共有」→「ホーム画面に追加」をタップしてください。オフラインでも見られます。",
    vi: "Muốn dùng như một ứng dụng? Trong Safari, chạm “Chia sẻ” → “Thêm vào MH chính”. Không có mạng vẫn xem được.",
    es: "¿Quieres usarlo como una app? En Safari, toca Compartir → Añadir a pantalla de inicio. También funciona sin conexión.",
    ko: "앱처럼 쓰고 싶나요? Safari에서 ‘공유’ → ‘홈 화면에 추가’를 누르세요. 오프라인에서도 볼 수 있어요.",
  },
  install: { zh: "安裝成 App", en: "Install as an app", ja: "アプリとしてインストール", vi: "Cài như ứng dụng", es: "Instalar como app", ko: "앱으로 설치" },
  resetProgress: { zh: "重設學習進度", en: "Reset progress", ja: "学習の進捗をリセット", vi: "Đặt lại tiến độ học", es: "Reiniciar progreso", ko: "학습 진도 초기화" },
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

/** The other parts of PickleFun, in the switcher's order; the articles only where there are some in the reader's language. */
const ABOUT_SERVICES: [Service, Bilingual][] = [
  ["score", COPY.aboutScore],
  ["read", COPY.aboutRead],
  ["game", COPY.aboutGame],
];

/** Taps on the about popup's logo that leave our own browser out of the analytics, or count it again. */
const INTERNAL_TAPS = 7;

/**
 * The "about" popup. Its logo hides our own opt-out from the analytics, for the site on a home
 * screen, where there is no address bar to type `?internal=1` in (see lib/analytics.ts).
 */
function About({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useLang();
  const titleId = useId();
  const ios = useSyncExternalStore(subscribeNothing, iosBrowser, () => false);
  const internal = useSyncExternalStore(subscribeNothing, isInternal, () => false);
  // Nothing announces a change of the opt-out, so the logo's taps render again to read it.
  const [, reread] = useState(0);
  const taps = useRef(0);
  const tapLogo = () => {
    taps.current += 1;
    if (taps.current < INTERNAL_TAPS) return;
    taps.current = 0;
    setInternal(!isInternal());
    reread((n) => n + 1);
  };
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} size="md">
      <div className="flex flex-col gap-4 p-6">
        <DialogHeader
          id={titleId}
          title={
            <>
              <span onClick={tapLogo}>
                <Logo className="mr-2.5 inline-block h-8 w-8 align-[-0.3rem]" />
              </span>
              <span className="font-brand text-[1.75rem] font-extrabold leading-none">
                Pickle<span className="text-accent">Fun</span>
              </span>
              {isChinese(lang) && <span className="ml-2 text-lg font-semibold text-ink-secondary">匹克坊</span>}
            </>
          }
          sub={tr(COPY.aboutTitle, lang)}
          onClose={onClose}
          closeLabel={tr(COPY.close, lang)}
        />
        <p className="text-sm leading-relaxed text-ink-body">{tr(COPY.aboutBody, lang)}</p>
        <div className="text-sm leading-relaxed text-ink-body">
          <p>{tr(COPY.aboutMore, lang)}</p>
          <ul className="mt-2 flex flex-col gap-2">
            {ABOUT_SERVICES.filter(([id]) => id !== "read" || articlesIn(lang).length > 0).map(([id, text]) => {
              const { Mark, name } = serviceOf(id, lang);
              return (
                <li key={id} className="flex gap-3">
                  <Mark className="mt-0.5 h-6 w-6 shrink-0" />
                  <span>
                    <span className="font-semibold text-ink">{name}</span>
                    {isChinese(lang) ? "：" : ": "}
                    {tr(text, lang)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex flex-col gap-1.5 text-sm leading-relaxed text-ink-caption">
          <p>{tr(COPY.aboutTip, lang)}</p>
          <p className="hidden pointer-fine:block">{tr(COPY.aboutKeys, lang)}</p>
          {ios && <p>{tr(COPY.aboutIos, lang)}</p>}
        </div>
        <p className="border-t border-hairline pt-4 text-sm text-ink-caption">
          Made by{" "}
          <a href="https://blog.simonlin.design/about/" target="_blank" rel="noopener" className="font-semibold text-accent underline-offset-2 hover:underline">
            Simon Lin
          </a>
          {internal && <span role="status"> · This device is not counted in analytics</span>}
        </p>
      </div>
    </Modal>
  );
}

/** How to move around the court, as a popup: on a phone this takes the place of the ? button. */
function Guide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useLang();
  const titleId = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId}>
      <div className="flex flex-col gap-4 p-5">
        <DialogHeader id={titleId} title={tr(HELP_TITLE, lang)} />
        <HelpRows />
        <DialogActions>
          <button type="button" onClick={onClose} className={`${PRIMARY} h-11 px-5 text-sm`}>
            {tr(HELP_OK, lang)}
          </button>
        </DialogActions>
      </div>
    </Modal>
  );
}

/** The "what's new" popup: updates by day, newest first, scrolling under a fixed header. */
function Changelog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useLang();
  const titleId = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} size="lg">
      <div className="shrink-0 border-b border-hairline px-6 pb-4 pt-6">
        <DialogHeader id={titleId} title={tr(COPY.changelog, lang)} sub={tr(COPY.changelogSub, lang)} onClose={onClose} closeLabel={tr(COPY.close, lang)} />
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
            {day.shots && (
              <div className={`mt-3 grid gap-2 ${day.shots.length > 1 ? "grid-cols-2" : ""}`}>
                {day.shots.map((shot) => (
                  <figure key={shot.src} className="flex flex-col gap-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a still from public/, already sized; the caption below says what it shows */}
                    <img
                      src={shot.src}
                      alt=""
                      width={800}
                      height={500}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full rounded-xl bg-white/5 object-cover ring-1 ring-hairline"
                    />
                    <figcaption className="text-xs leading-snug text-ink-caption">{tr(shot.caption, lang)}</figcaption>
                  </figure>
                ))}
              </div>
            )}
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
 * The ⋯ menu at the top right: sizes on the court, sounds, and the about popup.
 * A phone's menu also holds the locations and the guide, which have their own buttons on a wide screen.
 * A wide screen drops it down from the button; a phone has it in a sheet from the bottom, where the thumb is.
 */
export function MoreMenu() {
  const lang = useLang();
  const phone = useLayout() !== "desk";
  const scene = useApp((s) => s.scene);
  const showDims = useApp((s) => s.showDims);
  const toggleDims = useApp((s) => s.toggleDims);
  const sound = useSound((s) => s.on);
  const toggleSound = useSound((s) => s.toggle);
  const installable = useInstall((s) => s.prompt !== null);
  const hasProgress = useProgress((s) => s.done.length > 0);
  const resetProgress = useProgress((s) => s.reset);
  const resetOnboarding = useOnboarding((s) => s.reset);
  const [guide, setGuide] = useState(false);
  const [about, setAbout] = useState(false);
  const [changelog, setChangelog] = useState(false);
  const [scenes, setScenes] = useState(false);
  const openSponsor = useSponsor((s) => s.open);

  // In the sheet on its side, a phone has the width for two columns of rows; a row never breaks across them.
  const row = "break-inside-avoid";
  // One of the rows that pair up on an upright phone, as small tiles with the name alone so the
  // English ones fit. An odd one out at the end takes the whole width. On its side a phone has them as rows again.
  const cell = `${row} max-md:justify-center max-md:bg-fill max-md:text-sm! max-md:last:odd:col-span-2 side:justify-start side:bg-transparent side:text-base!`;
  // A paired tile has no room for its picture.
  const cellIcon = "h-4 w-4 shrink-0 text-ink-caption max-md:hidden side:block";
  // Every row leads with its picture; the name takes the rest of the row, so a switch or a value sits at the end.
  const icon = "h-4 w-4 shrink-0 text-ink-caption";
  const label = "min-w-0 flex-1 truncate";
  // A tile's name is centred, as its picture is hidden.
  const cellLabel = `${label} max-md:text-center side:text-left`;

  return (
    <>
      <Menu
        label={tr(COPY.more, lang)}
        closeLabel={tr(COPY.close, lang)}
        sheetClassName="side:block side:columns-2 side:gap-x-3"
        button={(props, open) => (
          <button
            {...props}
            aria-label={tr(COPY.more, lang)}
            className={glassIconButton(open)}
          >
            <Dots />
          </button>
        )}
      >
        <MenuItem onSelect={watchGame} className={row}>
          <Play className={icon} />
          <span className={label}>{tr(COPY.watchGame, lang)}</span>
        </MenuItem>

        {/* A phone has no room for the location button in the top bar, so the locations are a sheet of their own. */}
        {phone && (
          <MenuItem opens onSelect={() => setScenes(true)} className={row}>
            <MapPin className={icon} />
            <span className={label}>{tr(COPY.scene, lang)}</span>
            <span className="flex min-w-0 items-center gap-1.5 text-ink-caption">
              <span className="truncate">{tr(SCENES[scene].name, lang)}</span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </span>
          </MenuItem>
        )}

        <MenuSeparator className="side:hidden" />

        <MenuItem checked={showDims} keepOpen onSelect={toggleDims} className={row}>
          <Ruler className={icon} />
          <span className={label}>{tr(COPY.dims, lang)}</span>
          <Switch on={showDims} />
        </MenuItem>

        <MenuItem checked={sound} keepOpen onSelect={toggleSound} className={row}>
          <SpeakerHigh className={icon} />
          <span className={label}>{tr(COPY.sound, lang)}</span>
          <Switch on={sound} />
        </MenuItem>

        <MenuSeparator className="side:hidden" />

        {/* Where to read more. An upright phone sets these to pairs, which keeps the sheet short; anywhere else they are rows like the rest. */}
        <div role="none" className="contents max-md:grid max-md:grid-cols-2 max-md:gap-1.5 side:contents">
          {installable && (
            <MenuItem onSelect={() => void install()} className={cell}>
              <DownloadSimple className={cellIcon} />
              <span className={cellLabel}>{tr(COPY.install, lang)}</span>
            </MenuItem>
          )}

          {hasProgress && (
            <MenuItem
              onSelect={() => {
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
            </MenuItem>
          )}

          {/* A wide screen has the ? button for this. */}
          {phone && (
            <MenuItem opens onSelect={() => setGuide(true)} className={cell}>
              <Question className={cellIcon} />
              <span className={cellLabel}>{tr(COPY.guide, lang)}</span>
            </MenuItem>
          )}

          {showSponsor(lang) && (
            <MenuItem opens onSelect={() => openSponsor("menu")} className={cell}>
              <Coffee className={cellIcon} />
              <span className={cellLabel}>{tr(COPY.coffee, lang)}</span>
            </MenuItem>
          )}

          <MenuItem opens onSelect={() => setChangelog(true)} className={cell}>
            <Sparkle className={cellIcon} />
            <span className={cellLabel}>{tr(COPY.changelog, lang)}</span>
          </MenuItem>

          <MenuItem opens onSelect={() => setAbout(true)} className={cell}>
            <Info className={cellIcon} />
            <span className={cellLabel}>{tr(COPY.about, lang)}</span>
          </MenuItem>
        </div>
      </Menu>

      {phone && <SceneSheet open={scenes} onClose={() => setScenes(false)} />}
      <Guide open={guide} onClose={() => setGuide(false)} />
      <Changelog open={changelog} onClose={() => setChangelog(false)} />
      <About open={about} onClose={() => setAbout(false)} />
    </>
  );
}
