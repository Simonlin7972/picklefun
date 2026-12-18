"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowCounterClockwise, ArrowLeft, ArrowsLeftRight, Coffee, DotsThree, Export, Keyboard, PencilSimple, Question, SpeakerHigh, SpeakerSlash, StopCircle, Timer } from "@/components/ui/icons";
import { SponsorDialog } from "@/components/ui/Sponsor";
import { matchPicture, sharePicture } from "@/lib/shareImage";
import { GLASS_BUTTON, glassTrigger, Menu, MenuItem, MenuSeparator, Switch } from "@/components/ui/primitives";
import { track } from "@/lib/analytics";
import { showSponsor, useSponsor } from "@/lib/sponsor";
import { calledScore, gamePoint, otherTeam, serverOnRight, type Game, type Team } from "@/lib/scoring";
import { elapsed, lineup, type Match, type Setup } from "@/lib/scoreboard";
import { pathFor, type Lang } from "@/lib/i18n";
import { useLang } from "../useLang";
import { COMMON } from "./copy/common";
import { joinCall, ONE_RALLY, PLAY, RALLIES } from "./copy/play";
import { COURT_RATIO, CourtMini, TEAM_COLOR } from "./CourtMini";
import { RenameDialog, ScoreDialog } from "./Dialogs";
import { TimeoutClock, TimeoutPicker } from "./Timeout";
import { useNow } from "./hooks";
import { speechLang, teamName, textIn, useText, type T } from "./i18n";
import { Brand, Confirm, MENU_ICON, MENU_LABEL, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";

const TEAMS: Team[] = ["A", "B"];

/*
 * Below 700px of height everything shrinks a step; below 600px (an iPhone SE) the hints
 * give way to the buttons; a phone on its side (`side:`) also drops the court picture.
 * Tailwind finds classes by reading the source, so each is written out in full.
 */

type Props = {
  match: Match;
  game: Game;
  error: string | null;
  voice: boolean;
  onRally: (team: Team) => void;
  onUndo: () => void;
  onAbort: () => void;
  onNext: () => void;
  /** What the button after a finished match says: another match, or the rotation's next one. */
  nextLabel: string;
  onVoice: (on: boolean) => void;
  onEnterScore: (score: Record<Team, number>) => void;
  onFirstServing: (team: Team) => void;
  /** Absent for a rotation game, whose names come from tonight's list. */
  onRename?: (names: { teamNames: Record<Team, string>; players: Record<Team, [string, string]> }) => void;
  /** Mixer only: back to tonight's courts while this game goes on, to send the next four on. */
  onBack?: () => void;
  /** Drops a stopped game as if it never started: not kept, and in a rotation not counted. */
  onCancel: () => void;
  /** A team calls a time-out; the one under way ends; one called by mistake is taken back. */
  onTimeout: (team: Team) => void;
  onResume: () => void;
  onTimeoutMistake: () => void;
};

export function PlayView({ match, game, error, voice, onRally, onUndo, onAbort, onNext, nextLabel, onVoice, onEnterScore, onFirstServing, onRename, onBack, onCancel, onTimeout, onResume, onTimeoutMistake }: Props) {
  const { setup } = match;
  const [flipped, setFlipped] = useState(false);
  /** The teams left to right: the court picture and the buttons below follow it, upright or sideways. */
  const sides: Team[] = flipped ? ["B", "A"] : TEAMS;
  const [asking, setAsking] = useState(false);
  const running = match.status === "running";
  const now = useNow(running);
  const lastRally = match.rallies.at(-1);
  const [scoring, setScoring] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [pickingTimeout, setPickingTimeout] = useState(false);
  /** Until the first rally, the receiving team's button offers to make them serve first. */
  const canSwitch = running && match.rallies.length === 0;
  const onGamePoint = gamePoint(game);
  const server = setup.players[game.serving][game.server];
  const lang = useLang();
  const t = useText();
  const name = (team: Team) => teamName(setup.teamNames[team], team, lang);
  const serveSide = t(serverOnRight(game) ? PLAY.rightCourt : PLAY.leftCourt);

  const rows = (
    <>
      {onBack && running && (
        <MenuItem onSelect={onBack}>
          <ArrowLeft className={MENU_ICON} />
          <span className={MENU_LABEL}>{t(PLAY.backToRotation)}</span>
        </MenuItem>
      )}
      <MenuItem onSelect={() => setFlipped((f) => !f)}>
        <ArrowsLeftRight className={MENU_ICON} />
        <span className={MENU_LABEL}>{t(PLAY.flipCourt)}</span>
      </MenuItem>
      <MenuItem checked={voice} keepOpen onSelect={() => onVoice(!voice)}>
        <SpeakerHigh className={MENU_ICON} />
        <span className={MENU_LABEL}>{t(PLAY.readAloud)}</span>
        <Switch on={voice} />
      </MenuItem>
      {running && (
        <MenuItem opens onSelect={() => setPickingTimeout(true)}>
          <Timer className={MENU_ICON} />
          <span className={MENU_LABEL}>{t(PLAY.timeout)}</span>
        </MenuItem>
      )}
      {(running || match.final) && (
        <MenuItem opens onSelect={() => setScoring(true)}>
          <Keyboard className={MENU_ICON} />
          <span className={MENU_LABEL}>{t(match.final ? PLAY.editScore : PLAY.enterScore)}</span>
        </MenuItem>
      )}
      {onRename && (
        <MenuItem opens onSelect={() => setRenaming(true)}>
          <PencilSimple className={MENU_ICON} />
          <span className={MENU_LABEL}>{t(PLAY.rename)}</span>
        </MenuItem>
      )}
      <MenuItem href={`${pathFor(lang)}?ch=score`} onSelect={() => track("open_3d", { from: "score", chapter: "score", demo: "" })}>
        <Question className={MENU_ICON} />
        <span className={MENU_LABEL}>{t(PLAY.lesson)}</span>
      </MenuItem>
      {running && (
        <>
          <MenuSeparator />
          {/* The danger row's icon takes the row's red, not the caption grey. */}
          <MenuItem opens onSelect={() => setAsking(true)} className="text-error! hover:text-fault-soft!">
            <StopCircle className="h-4 w-4 shrink-0" />
            <span className={MENU_LABEL}>{t(PLAY.stopMatch)}</span>
          </MenuItem>
        </>
      )}
    </>
  );

  return (
    <div className={`h-dvh select-none ${PAGE}`}>
      <div className="mx-auto flex h-full w-full max-w-lg flex-col px-edge pt-edge pb-edge side:max-w-5xl">
        <header className="relative flex shrink-0 items-center gap-2">
          <Brand />
          <span className="absolute left-1/2 -translate-x-1/2 text-sm whitespace-nowrap text-ink-caption">
            {t(setup.singles ? PLAY.clockSingles : PLAY.clock, { n: setup.winAt })} <span className="font-semibold text-ink-body tabular-nums">{elapsed(match.startedAt, match.endedAt ?? now)}</span>
          </span>
          <Menu
            label={t(COMMON.more)}
            closeLabel={t(COMMON.close)}
            className="relative ml-auto"
            panelClassName="min-w-60"
            button={(props, open) => (
              <button {...props} aria-label={t(COMMON.more)} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${glassTrigger(open)}`}>
                <DotsThree className="h-5 w-5" />
              </button>
            )}
          >
            {rows}
          </Menu>
        </header>

        {/* A phone on its side while the game goes on: the pads below stand in for the call, the
            court and the buttons. */}
        {running && (
          <SidePads
            game={game}
            setup={setup}
            sides={sides}
            rallies={match.rallies.length}
            canSwitch={canSwitch}
            name={name}
            voice={voice}
            onRally={onRally}
            onFirstServing={onFirstServing}
            onUndo={lastRally ? onUndo : () => setScoring(true)}
            onFlip={() => setFlipped((f) => !f)}
            onVoice={onVoice}
          />
        )}

        {running ? (
          <>
            <ScoreCall game={game} lang={lang} />
            {/* As tall as the picture and no taller; it gives way first when the screen is short. */}
            <div className="relative mt-2 min-h-16 w-full shrink side:hidden" style={{ aspectRatio: COURT_RATIO }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <CourtMini game={game} setup={setup} leftTeam={sides[0]} />
              </div>
              {/* On the net, as the players change ends there. */}
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                aria-label={t(PLAY.flipCourt)}
                title={t(PLAY.flipCourt)}
                className={`${GLASS_BUTTON} absolute top-1/2 left-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2`}
              >
                <ArrowsLeftRight className="h-5 w-5" />
              </button>
            </div>
          </>
        ) : (
          <Result match={match} game={game} lang={lang} />
        )}

        {/* Only a failed save speaks up here: the score is not safe on this phone. */}
        {error && (
          <p role="alert" className="mt-2 shrink-0 text-center text-sm text-error">
            {error}
          </p>
        )}

        {running ? (
          // A tall phone's spare height goes here and to the call above, half each.
          <div className="mt-2 flex shrink-0 grow flex-col side:mt-auto side:hidden side:grow-0">
            {/* Each team's button also says who plays and who serves, so the call above is the only
                place the points appear. The button fills the block; what is drawn on it lets taps
                through, and the small "serve first" button sits beside it, not inside. */}
            <div role="group" aria-label={t(PLAY.whoWon)} className="grid min-h-32 grow grid-cols-2 gap-2 [@media(height<700px)]:min-h-28">
              {sides.map((team) => {
                const serving = team === game.serving;
                return (
                  <div
                    key={team}
                    className="relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-3 text-ink shadow-lg ring-1 shadow-black/20 ring-hairline-strong transition has-[>button:active]:scale-[0.97] has-[>button:active]:brightness-110 has-[>button:hover]:brightness-110"
                    style={{ background: TEAM_COLOR[team] }}
                  >
                    <button type="button" onClick={() => onRally(team)} aria-label={t(PLAY.padLabel, { team: name(team), n: game.score[team] })} className="absolute inset-0 rounded-[inherit]" />
                    {/* Pinned to the top, so the two buttons' lines stay level when it shows. */}
                    {serving && onGamePoint && (
                      <span className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-on-accent motion-safe:animate-[badge-pop_350ms_ease-out_both]">{t(PLAY.gamePoint)}</span>
                    )}
                    <span className="pointer-events-none relative line-clamp-2 max-w-full text-center text-xl leading-tight font-bold [overflow-wrap:anywhere] [word-break:auto-phrase]">{t(PLAY.teamWon, { team: name(team) })}</span>
                    <span className="pointer-events-none relative max-w-full truncate text-xs text-ink/85">{lineup(setup, team).join(" · ")}</span>
                    <div className="relative flex h-7 max-w-full items-center justify-center">
                      {serving ? (
                        <span className="pointer-events-none truncate rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-on-accent">{t(PLAY.servesFrom, { side: serveSide, player: server })}</span>
                      ) : canSwitch ? (
                        <button
                          type="button"
                          onClick={() => onFirstServing(team)}
                          aria-label={t(PLAY.serveFirstLabel, { team: name(team) })}
                          className="h-7 max-w-full truncate rounded-full bg-black/25 px-2.5 text-xs font-semibold ring-1 ring-white/40 transition hover:bg-black/35 active:scale-95"
                        >
                          {t(PLAY.serveFirst)}
                        </button>
                      ) : (
                        <span className="pointer-events-none text-xs font-medium text-ink/75">{t(PLAY.receivingSide)}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <button type="button" onClick={onNext} className={`${PRIMARY} mt-2 h-14 shrink-0 text-lg side:mt-auto`}>
            {nextLabel}
          </button>
        )}

        {/* Under the buttons it corrects, where the thumb already is. Before any rally there is
            nothing to undo, so the same place offers to skip scoring and type the result in. */}
        {match.status === "aborted" ? (
          <button type="button" onClick={onCancel} className={`${SECONDARY} mt-2 h-11 shrink-0 text-sm side:mt-1.5 side:h-9`}>
            {t(PLAY.cancelMatch)}
          </button>
        ) : lastRally ? (
            <button type="button" onClick={onUndo} className={`${SECONDARY} mt-2 flex h-11 shrink-0 items-center justify-center gap-2 text-sm side:mt-1.5 side:h-9 ${running ? "side:hidden" : ""}`}>
              <ArrowCounterClockwise className="h-5 w-5" />
              {t(game.winner ? PLAY.undoWinner : PLAY.undo, { team: name(lastRally) })}
            </button>
          ) : (
            <button type="button" onClick={() => setScoring(true)} className={`${SECONDARY} mt-2 flex h-11 shrink-0 items-center justify-center gap-2 px-4 text-sm side:mt-1.5 side:h-9 ${running ? "side:hidden" : ""}`}>
              <span className="truncate">{t(match.final ? PLAY.fixScore : PLAY.typeLater)}</span>
            </button>
          )}
      </div>

      <ScoreDialog open={scoring} setup={setup} start={match.final ?? (match.rallies.length ? game.score : null)} onSave={onEnterScore} onClose={() => setScoring(false)} />
      {onRename && <RenameDialog open={renaming} setup={setup} game={game} onSave={onRename} onClose={() => setRenaming(false)} />}

      <TimeoutPicker open={pickingTimeout} match={match} sides={sides} onPick={onTimeout} onClose={() => setPickingTimeout(false)} />
      {running && <TimeoutClock match={match} game={game} voice={voice} onResume={onResume} onMistake={onTimeoutMistake} />}

      <SponsorDialog />

      <Confirm open={asking} title={t(PLAY.stopTitle)} confirmLabel={t(PLAY.stop)} onConfirm={onAbort} onClose={() => setAsking(false)}>
        {t(PLAY.stopBody)}
      </Confirm>
    </div>
  );
}

/**
 * A phone on its side, while the game goes on: each team's pad in its own colour is the button
 * for "they won the rally", its score as large as the height allows; the call sits on the seam
 * between them; undo, swap sides and the voice run along the foot. The serving pad says who
 * serves from which side. Before the first rally the receiving pad carries a small button to
 * serve first instead.
 */
function SidePads({
  game,
  setup,
  sides,
  rallies,
  canSwitch,
  name,
  voice,
  onRally,
  onFirstServing,
  onUndo,
  onFlip,
  onVoice,
}: {
  game: Game;
  setup: Setup;
  sides: Team[];
  /** How many rallies so far: with none yet, undo turns into typing the score in. */
  rallies: number;
  canSwitch: boolean;
  name: (team: Team) => string;
  voice: boolean;
  onRally: (team: Team) => void;
  onFirstServing: (team: Team) => void;
  /** Takes back the last rally, or before the first one opens the score to type in. */
  onUndo: () => void;
  onFlip: () => void;
  onVoice: (on: boolean) => void;
}) {
  const t = useText();
  const lang = useLang();
  const call = calledScore(game);
  const server = setup.players[game.serving][game.server];
  const side = t(serverOnRight(game) ? PLAY.rightCourt : PLAY.leftCourt);
  const onGamePoint = gamePoint(game);
  const sideOut = useSideOutNotice(game, rallies);
  const [callRef, callWidth] = useWidth<HTMLSpanElement>();
  const [noteRef, noteWidth] = useWidth<HTMLSpanElement>();
  // As round as the pads above them, so the row reads as part of the same board.
  const BAR = `${SECONDARY} flex h-14 min-w-0 items-center justify-center gap-2 rounded-3xl! px-2 text-sm`;
  const glide = useGlide(sides);
  return (
    <div className="mt-2 hidden min-h-0 flex-1 flex-col side:flex">
      <div className="relative grid min-h-0 flex-1 grid-cols-2 gap-3">
        {sides.map((team) => {
          const serving = team === game.serving;
          return (
            <div
              key={team}
              ref={glide(team)}
              className="relative flex min-w-0 flex-col rounded-3xl p-4 text-ink transition [container-type:size] has-[>button:active]:scale-[0.98] has-[>button:active]:brightness-110"
              style={{ background: TEAM_COLOR[team] }}
            >
              {/* The whole pad is the button; what is drawn on it lets taps through. */}
              <button type="button" onClick={() => onRally(team)} aria-label={t(PLAY.padLabel, { team: name(team), n: game.score[team] })} className="absolute inset-0 rounded-[inherit]" />
              <div className="pointer-events-none relative flex min-w-0 items-baseline gap-2">
                <span className="shrink-0 text-lg font-bold">{name(team)}</span>
                {serving && onGamePoint && (
                  <span className="shrink-0 self-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-on-accent motion-safe:animate-[badge-pop_350ms_ease-out_both]">{t(PLAY.gamePoint)}</span>
                )}
                <span className="ml-auto truncate text-sm font-medium text-ink/85">{lineup(setup, team).join(" · ")}</span>
              </div>
              {/* As big as the pad leaves room for once the name row and the foot (4rem) are in. */}
              <div aria-hidden className="pointer-events-none relative flex min-h-0 flex-1 items-center justify-center text-[min(calc(100cqh-4rem),9rem)] leading-none font-extrabold tabular-nums">
                {game.score[team]}
              </div>
              {/* Kept as tall as the pill, so both scores sit at the same height. */}
              <div className="relative flex h-9 items-center justify-center">
                {serving ? (
                  <span className="pointer-events-none truncate rounded-full bg-accent px-3 py-1 text-sm font-semibold text-on-accent">
                    {t(PLAY.servesFrom, { side, player: server })}
                  </span>
                ) : canSwitch ? (
                  <button
                    type="button"
                    onClick={() => onFirstServing(team)}
                    aria-label={t(PLAY.serveFirstLabel, { team: name(team) })}
                    className="h-9 truncate rounded-full bg-black/25 px-3 text-sm font-semibold ring-1 ring-white/40 transition hover:bg-black/35 active:scale-95"
                  >
                    {t(PLAY.serveFirst)}
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
        {/* The call, on the seam between the pads; each number that a rally changes rolls to its new
            value. When a rally hands the serve over, it says so for a moment before the new call. */}
        <div
          aria-live="polite"
          aria-label={[sideOut && t(PLAY.sideOut), t(PLAY.callLabel, { call: joinCall(call, lang) }), onGamePoint && t(PLAY.gamePoint)].filter(Boolean).join(" · ")}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-page px-5 py-2 text-4xl leading-none font-extrabold tabular-nums ring-4 ring-page"
        >
          {/* As wide as whichever of the two is showing, and it eases between them. */}
          {/* One column exactly as wide as the box, so the wider layer overflows evenly on both sides
              and stays centred instead of pushing the narrower one off to the right. */}
          <div className="grid grid-cols-[minmax(0,1fr)] place-items-center transition-[width] duration-200 ease-out motion-reduce:transition-none" style={{ width: sideOut ? noteWidth : callWidth }}>
            <span ref={callRef} aria-hidden className={`flex w-max items-center gap-2 [grid-area:1/1] ${FADE} ${sideOut ? "-translate-y-3 opacity-0" : ""}`}>
              {call.map((n, i) => (
                <span key={i} className="flex items-center gap-2">
                  {i > 0 && <span className="h-[3px] w-3 rounded-full bg-ink-hint" />}
                  <RollingNumber value={n} className={i === 2 ? "text-accent" : undefined} />
                </span>
              ))}
            </span>
            <span ref={noteRef} aria-hidden className={`w-max text-2xl font-bold whitespace-nowrap [grid-area:1/1] ${FADE} ${sideOut ? "" : "translate-y-3 opacity-0"}`}>
              {t(PLAY.sideOut)}
            </span>
          </div>
        </div>
      </div>
      {/* The same gutter as between the pads, across and down. */}
      <div className="mt-3 grid shrink-0 grid-cols-3 gap-3">
        <button type="button" onClick={onUndo} className={BAR}>
          {rallies ? <ArrowCounterClockwise className="h-5 w-5 shrink-0" /> : <Keyboard className="h-5 w-5 shrink-0" />}
          <span className="truncate">{t(rallies ? PLAY.undoShort : PLAY.enterScore)}</span>
        </button>
        <button type="button" onClick={onFlip} className={BAR}>
          <ArrowsLeftRight className="h-5 w-5 shrink-0" />
          <span className="truncate">{t(PLAY.flipCourt)}</span>
        </button>
        <button type="button" aria-pressed={voice} onClick={() => onVoice(!voice)} className={`${BAR} ${voice ? "text-accent!" : ""}`}>
          {voice ? <SpeakerHigh className="h-5 w-5 shrink-0" /> : <SpeakerSlash className="h-5 w-5 shrink-0" />}
          <span className="truncate">{t(voice ? PLAY.voiceOn : PLAY.voiceOff)}</span>
        </button>
      </div>
    </div>
  );
}

/** An element's width as it is laid out, kept current as it changes. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const watch = new ResizeObserver(([entry]) => setWidth(entry.borderBoxSize[0].inlineSize));
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  return [ref, width] as const;
}

/** How the call and the side-out notice give way to each other in the sideways call. */
const FADE = "transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none";

/**
 * True for about a second after a rally that hands the serve to the other team, long enough to
 * read "side out" before the new call. Taking a rally back never shows it.
 */
function useSideOutNotice(game: Game, rallies: number) {
  const [seen, setSeen] = useState(rallies);
  const [showing, setShowing] = useState(false);
  if (seen !== rallies) {
    setSeen(rallies);
    setShowing(rallies > seen && game.event.kind === "sideOut");
  }
  useEffect(() => {
    if (!showing) return;
    const id = setTimeout(() => setShowing(false), 1000);
    return () => clearTimeout(id);
  }, [showing, rallies]);
  return showing;
}

/**
 * When the teams change ends, each one's block glides from where the other now stands to its own
 * place, so the eye follows its colour across the court. The ref goes on each team's block.
 */
function useGlide(sides: Team[]) {
  const blocks = useRef(new Map<Team, HTMLElement>());
  const before = useRef(sides);
  const order = sides.join();
  useLayoutEffect(() => {
    const was = before.current;
    before.current = sides;
    if (was.join() === order || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Where a team stood before is where the team that took its place stands now, which still
    // holds if the screen turned or resized in between.
    const at = new Map(sides.map((team) => [team, blocks.current.get(team)?.getBoundingClientRect()]));
    for (const [i, team] of was.entries()) {
      const block = blocks.current.get(team);
      const from = at.get(sides[i]);
      const to = at.get(team);
      if (!block || !from || !to || Math.abs(from.left - to.left) < 1) continue;
      block.animate([{ transform: `translateX(${from.left - to.left}px)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    }
    // Only a new order moves the blocks; `sides` itself is a fresh array on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);
  return (team: Team) => (block: HTMLElement | null) => {
    if (block) blocks.current.set(team, block);
    else blocks.current.delete(team);
  };
}

/**
 * A number that rolls to its new value, as on a digital clock: the old one slides out as the new
 * one slides in, upwards when it grows and downwards when a rally is taken back.
 */
function RollingNumber({ value, className = "" }: { value: number; className?: string }) {
  const [roll, setRoll] = useState<{ value: number; from: number | null }>({ value, from: null });
  if (roll.value !== value) setRoll({ value, from: roll.value });
  const { from } = roll;
  const up = from === null || value > from;
  return (
    // Only the new value takes up room: the old one slides out over it, so the width changes once.
    <span className={`relative inline-block overflow-y-clip ${className}`}>
      {from !== null && (
        <span key={`${from}>${value}`} className={`absolute top-0 left-1/2 [transform:translateX(-50%)] motion-reduce:hidden ${up ? "animate-[digit-out-up_260ms_ease-in_forwards]" : "animate-[digit-out-down_260ms_ease-in_forwards]"}`}>
          {from}
        </span>
      )}
      <span
        key={value}
        onAnimationEnd={() => setRoll((r) => (r.value === value ? { value, from: null } : r))}
        className={`inline-block ${from === null ? "" : up ? "motion-safe:animate-[digit-in-up_260ms_ease-out]" : "motion-safe:animate-[digit-in-down_260ms_ease-out]"}`}
      >
        {value}
      </span>
    </span>
  );
}

/** The upright call's digits: the biggest numbers on the screen, as the only place the score shows. */
const CALL_SIZE = "text-7xl [@media(height<700px)]:text-6xl";

/** The call before the serve, laid out as the 3D lessons show it: each number with what it means. */
function ScoreCall({ game, lang }: { game: Game; lang: Lang }) {
  const t = textIn(lang);
  const call = calledScore(game);
  const captions: { text: string; team?: Team }[] = [
    { text: t(PLAY.servingSide), team: game.serving },
    { text: t(PLAY.receivingSide), team: otherTeam(game.serving) },
    { text: t(PLAY.serverNumber) },
  ];
  return (
    <div className={`${PANEL} mt-3 flex shrink-0 grow flex-col p-3 side:hidden [@media(height<700px)]:mt-2`} aria-live="polite" aria-label={t(PLAY.callLabel, { call: joinCall(call, lang) })}>
      <div className="my-auto flex items-start justify-center gap-2" aria-hidden>
        {call.map((n, i) => {
          const team = captions[i].team;
          return (
            <div key={i} className="flex items-start gap-3">
              {/* A drawn dash, as tall as a digit line so it sits on the digits' middle. */}
              {i > 0 && (
                <span className={`flex h-[1em] items-center ${CALL_SIZE}`}>
                  <span className="h-1 w-4 rounded-full bg-ink-hint" />
                </span>
              )}
              <div className="flex min-w-16 flex-col items-center">
                <RollingNumber value={n} className={`leading-none font-extrabold tabular-nums ${CALL_SIZE} ${i === 2 ? "text-accent" : "text-ink"}`} />
                <span className="mt-1.5 flex items-center gap-1 text-xs font-medium whitespace-nowrap text-ink-secondary">
                  {team && <span className="h-2 w-2 rounded-full" style={{ background: TEAM_COLOR[team] }} />}
                  {captions[i].text}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** The finished match as a picture for the group chat. */
async function shareMatch(match: Match, game: Game, lang: Lang) {
  const { setup } = match;
  const t = textIn(lang);
  // The voice's tag is also the date's locale: zh-TW, zh-CN, en, ja…
  const date = new Date(match.startedAt).toLocaleString(speechLang(lang), { month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false });
  const note = match.final
    ? t(PLAY.shareNote, { n: setup.winAt })
    : t(PLAY.shareNoteLive, { n: setup.winAt, rallies: rallies(match, t), time: elapsed(match.startedAt, match.endedAt ?? match.startedAt) });
  const team = (team: Team) => ({ name: teamName(setup.teamNames[team], team, lang), players: lineup(setup, team).join("・") });
  const picture = await matchPicture({
    date,
    teams: { A: team("A"), B: team("B") },
    score: game.score,
    winner: game.winner,
    note,
    lang,
  });
  const outcome = await sharePicture(picture, t(PLAY.shareFile, { a: game.score.A, b: game.score.B }), t(PLAY.shareTitle));
  track("score_share", { what: "match", outcome });
}

/** How many rallies a match took, as {rallies} in a text. */
const rallies = (match: Match, t: T) => (match.rallies.length === 1 ? t(ONE_RALLY) : t(RALLIES, { n: match.rallies.length }));

function Result({ match, game, lang }: { match: Match; game: Game; lang: Lang }) {
  const { setup } = match;
  const t = textIn(lang);
  const openSponsor = useSponsor((s) => s.open);
  const winner = game.winner;
  return (
    // The panel takes the whole room between the header and the buttons, as the score call does.
    <div className="mt-3 flex flex-1 flex-col [@media(height<600px)]:mt-2" aria-live="polite">
      <div className={`${PANEL} flex w-full flex-1 flex-col items-center justify-center gap-1 px-4 py-6 text-center [@media(height<600px)]:py-3`}>
        {winner ? (
          <>
            <p className="text-xs font-medium text-ink-caption">{t(PLAY.over)}</p>
            <p className="flex items-center gap-2 text-2xl font-bold">
              <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: TEAM_COLOR[winner] }} />
              {t(PLAY.teamWins, { team: teamName(setup.teamNames[winner], winner, lang) })}
            </p>
            <p className="mt-1 text-6xl leading-none font-extrabold tabular-nums [@media(height<600px)]:text-5xl">
              {game.score[winner]}
              <span className="mx-2 text-ink-hint">–</span>
              {game.score[otherTeam(winner)]}
            </p>
            <p className="mt-1 text-sm text-ink-secondary">{lineup(setup, winner).join(" · ")}</p>
          </>
        ) : (
          <>
            <p className="text-xs font-medium text-ink-caption">{t(PLAY.noWinner)}</p>
            <p className="mt-1 text-6xl leading-none font-extrabold tabular-nums [@media(height<600px)]:text-5xl">
              {game.score.A}
              <span className="mx-2 text-ink-hint">–</span>
              {game.score.B}
            </p>
          </>
        )}
        <p className="mt-3 text-xs text-ink-caption">
          {match.final ? t(PLAY.typedIn) : t(PLAY.howLong, { rallies: rallies(match, t), time: elapsed(match.startedAt, match.endedAt ?? match.startedAt) })}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => void shareMatch(match, game, lang)} className={`${SECONDARY} flex h-10 items-center gap-2 px-4 text-sm`}>
            <Export className="h-4 w-4" />
            {t(PLAY.share)}
          </button>
          {/* Shown only where the reader's language has a way to pay, as elsewhere on the site. */}
          {showSponsor(lang) && (
            <button type="button" onClick={() => openSponsor("score")} className={`${SECONDARY} flex h-10 items-center gap-2 px-4 text-sm`}>
              <Coffee className="h-4 w-4" />
              {t(PLAY.coffee)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
