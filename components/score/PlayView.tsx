"use client";

import { useState } from "react";
import { ArrowCounterClockwise, Coffee, DotsThree, Export, Question } from "@/components/ui/icons";
import { SponsorDialog } from "@/components/ui/Sponsor";
import { matchPicture, sharePicture } from "@/lib/shareImage";
import { glassTrigger, Menu, MenuItem, MenuSeparator, Switch } from "@/components/ui/primitives";
import { track } from "@/lib/analytics";
import { showSponsor, useSponsor } from "@/lib/sponsor";
import { callOf, otherTeam, type Game, type Team } from "@/lib/scoring";
import { elapsed, type Match } from "@/lib/scoreboard";
import { COURT_RATIO, CourtMini, TEAM_COLOR } from "./CourtMini";
import { RenameDialog, ScoreDialog } from "./Dialogs";
import { useNow } from "./hooks";
import { Brand, Confirm, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";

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
};

export function PlayView({ match, game, error, voice, onRally, onUndo, onAbort, onNext, nextLabel, onVoice, onEnterScore, onFirstServing, onRename, onBack }: Props) {
  const { setup } = match;
  const [flipped, setFlipped] = useState(false);
  const [asking, setAsking] = useState(false);
  const running = match.status === "running";
  const now = useNow(running);
  const lastRally = match.rallies.at(-1);
  const [scoring, setScoring] = useState(false);
  const [renaming, setRenaming] = useState(false);
  /** Until the first rally, tapping the other team's card makes them serve first. */
  const canSwitch = running && match.rallies.length === 0;

  const rows = (
    <>
      {onBack && running && <MenuItem onSelect={onBack}>回到輪流頁，這場繼續記</MenuItem>}
      <MenuItem onSelect={() => setFlipped((f) => !f)}>翻轉球場圖</MenuItem>
      <MenuItem checked={voice} keepOpen onSelect={() => onVoice(!voice)} className="justify-between">
        念出報分
        <Switch on={voice} />
      </MenuItem>
      {(running || match.final) && (
        <MenuItem opens onSelect={() => setScoring(true)}>
          {match.final ? "改比分" : "直接輸入比分"}
        </MenuItem>
      )}
      {onRename && (
        <MenuItem opens onSelect={() => setRenaming(true)}>
          改名字
        </MenuItem>
      )}
      <MenuItem href="/?ch=score" onSelect={() => track("open_3d", { from: "score", chapter: "score", demo: "" })} className="justify-between">
        看不懂報分？看 3D 計分教學
        <Question className="h-4 w-4 shrink-0 text-ink-caption" />
      </MenuItem>
      {running && (
        <>
          <MenuSeparator />
          <MenuItem opens onSelect={() => setAsking(true)} className="text-error! hover:text-fault-soft!">
            中止這場
          </MenuItem>
        </>
      )}
    </>
  );

  return (
    <div className={`h-dvh select-none ${PAGE}`}>
      <div className="mx-auto flex h-full w-full max-w-lg flex-col px-edge pt-edge pb-edge side:max-w-3xl">
        <header className="relative flex shrink-0 items-center gap-2">
          <Brand />
          <span className="absolute left-1/2 -translate-x-1/2 text-xs whitespace-nowrap text-ink-caption">
            打 {setup.winAt} 分・經過 <span className="font-semibold text-ink-body tabular-nums">{elapsed(match.startedAt, match.endedAt ?? now)}</span>
          </span>
          <Menu
            label="更多"
            closeLabel="關閉"
            className="relative ml-auto"
            panelClassName="min-w-60"
            button={(props, open) => (
              <button {...props} aria-label="更多" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${glassTrigger(open)}`}>
                <DotsThree className="h-5 w-5" />
              </button>
            )}
          >
            {rows}
          </Menu>
        </header>

        <div className="mt-3 grid shrink-0 grid-cols-2 gap-2 side:mt-2">
          {TEAMS.map((team) => {
            const isServing = running && team === game.serving;
            const won = game.winner === team;
            const lit = isServing || won;
            const switchable = canSwitch && !isServing;
            const Card = switchable ? "button" : "section";
            return (
              <Card
                key={team}
                {...(switchable ? { type: "button" as const, onClick: () => onFirstServing(team) } : {})}
                aria-label={switchable ? `改由${setup.teamNames[team]}先發球` : `${setup.teamNames[team]} ${game.score[team]} 分${isServing ? "，發球中" : ""}`}
                className={`rounded-2xl px-3 pt-2.5 pb-2 text-left ring-1 transition side:py-1.5 ${lit ? "bg-fill-strong ring-accent/60" : "bg-fill ring-hairline"} ${switchable ? "hover:bg-fill-strong" : ""}`}
              >
                <div className="flex items-center gap-1.5">
                  <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                  <span className="truncate text-sm font-semibold">{setup.teamNames[team]}</span>
                  {lit && (
                    <span className="ml-auto shrink-0 rounded-full bg-accent px-1.5 py-0.5 text-3xs font-bold text-on-accent">{won ? "獲勝" : "發球"}</span>
                  )}
                  {switchable && <span className="ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-3xs font-medium text-ink-secondary ring-1 ring-hairline-strong">點這裡改先發</span>}
                </div>
                <div className={`mt-1 text-center text-7xl leading-none font-extrabold tabular-nums [@media(height<700px)]:text-6xl side:text-5xl!`}>{game.score[team]}</div>
                <div className="mt-1 truncate text-center text-xs text-ink-caption side:hidden">{setup.players[team].join(" · ")}</div>
              </Card>
            );
          })}
        </div>

        {running ? (
          <>
            <ScoreCall game={game} />
            {/* As tall as the picture and no taller; it gives way first when the screen is short. */}
            <div className="relative mt-2 min-h-16 w-full shrink side:hidden" style={{ aspectRatio: COURT_RATIO }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <CourtMini game={game} setup={setup} leftTeam={flipped ? "B" : "A"} />
              </div>
            </div>
          </>
        ) : (
          <Result match={match} game={game} />
        )}

        {/* Only a failed save speaks up here: the score is not safe on this phone. */}
        {error && (
          <p role="alert" className="mt-2 shrink-0 text-center text-sm text-error">
            {error}
          </p>
        )}

        {running ? (
          // A tall phone's spare height goes here and to the call above, half each.
          <div className="mt-2 flex shrink-0 grow flex-col side:mt-auto side:grow-0">
            <div role="group" aria-label="誰贏這一球？" className={`grid min-h-28 grow grid-cols-2 gap-2 [@media(height<700px)]:min-h-24 side:h-16! side:min-h-0! side:grow-0`}>
              {TEAMS.map((team) => (
                <button
                  key={team}
                  type="button"
                  onClick={() => onRally(team)}
                  className="flex min-w-0 flex-col items-center justify-center rounded-2xl px-2 text-ink shadow-lg ring-1 shadow-black/20 ring-hairline-strong transition hover:brightness-110 active:scale-[0.97] active:brightness-110"
                  style={{ background: TEAM_COLOR[team] }}
                >
                  <span className="line-clamp-2 max-w-full text-xl leading-tight font-bold break-all side:text-lg">{setup.teamNames[team]}贏</span>
                  <span className="text-xs text-ink/85">{game.serving === team ? "發球方" : "接球方"}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button type="button" onClick={onNext} className={`${PRIMARY} mt-2 h-14 shrink-0 text-lg side:mt-auto`}>
            {nextLabel}
          </button>
        )}

        {/* Under the buttons it corrects, where the thumb already is. Before any rally there is
            nothing to undo, so the same place offers to skip scoring and type the result in. */}
        {match.status !== "aborted" &&
          (lastRally ? (
            <button type="button" onClick={onUndo} className={`${SECONDARY} mt-2 flex h-11 shrink-0 items-center justify-center gap-2 text-sm side:mt-1.5 side:h-9`}>
              <ArrowCounterClockwise className="h-5 w-5" />
              撤銷{game.winner ? "致勝球" : ""}：{setup.teamNames[lastRally]}贏球
            </button>
          ) : (
            <button type="button" onClick={() => setScoring(true)} className={`${SECONDARY} mt-2 flex h-11 shrink-0 items-center justify-center gap-2 text-sm side:mt-1.5 side:h-9`}>
              {match.final ? "比分打錯了？改比分" : "沒空邊打邊記？打完直接輸入比分"}
            </button>
          ))}
      </div>

      <ScoreDialog open={scoring} setup={setup} start={match.final ?? (match.rallies.length ? game.score : null)} onSave={onEnterScore} onClose={() => setScoring(false)} />
      {onRename && <RenameDialog open={renaming} setup={setup} game={game} onSave={onRename} onClose={() => setRenaming(false)} />}

      <SponsorDialog />

      <Confirm open={asking} title="中止這場比賽？" confirmLabel="中止" onConfirm={onAbort} onClose={() => setAsking(false)}>
        比分會保存成「未完賽」，不判勝負。
      </Confirm>
    </div>
  );
}

/** The call before the serve, laid out as the 3D lessons show it: each number with what it means. */
function ScoreCall({ game }: { game: Game }) {
  const call = callOf(game);
  const captions: { text: string; team?: Team }[] = [
    { text: "發球方", team: game.serving },
    { text: "接球方", team: otherTeam(game.serving) },
    { text: "第幾發球員" },
  ];
  return (
    <div className={`${PANEL} mt-3 flex shrink-0 grow flex-col px-3 pt-2 pb-2.5 side:grow-0 [@media(height<700px)]:mt-2 [@media(height<700px)]:pt-1.5 side:mt-1.5! side:pt-1! side:pb-1.5`} aria-live="polite" aria-label={`報分 ${call.join("、")}`}>
      <p className={`text-xs font-medium text-ink-caption [@media(height<700px)]:sr-only`}>發球前報分</p>
      <div className="my-auto flex items-start justify-center gap-2" aria-hidden>
        {call.map((n, i) => {
          const team = captions[i].team;
          return (
            <div key={i} className="flex items-start gap-2">
              {i > 0 && <span className={`pt-1 text-4xl leading-none font-bold text-ink-hint [@media(height<700px)]:text-3xl side:text-2xl!`}>–</span>}
              <div className="flex min-w-16 flex-col items-center">
                <span className={`text-5xl leading-none font-extrabold tabular-nums [@media(height<700px)]:text-4xl side:text-3xl! ${i === 2 ? "text-accent" : "text-ink"}`}>{n}</span>
                <span className="mt-1 flex items-center gap-1 text-2xs font-medium whitespace-nowrap text-ink-secondary">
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
async function shareMatch(match: Match, game: Game) {
  const { setup } = match;
  const date = new Date(match.startedAt).toLocaleString("zh-TW", { month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false });
  const note = match.final ? `打 ${setup.winAt} 分` : `打 ${setup.winAt} 分・共 ${match.rallies.length} 球・經過 ${elapsed(match.startedAt, match.endedAt ?? match.startedAt)}`;
  const picture = matchPicture({
    date,
    teams: { A: { name: setup.teamNames.A, players: setup.players.A.join("・") }, B: { name: setup.teamNames.B, players: setup.players.B.join("・") } },
    score: game.score,
    winner: game.winner,
    note,
  });
  const outcome = await sharePicture(picture, `匹克坊比分-${game.score.A}比${game.score.B}`, "比分");
  track("score_share", { what: "match", outcome });
}

function Result({ match, game }: { match: Match; game: Game }) {
  const { setup } = match;
  const openSponsor = useSponsor((s) => s.open);
  const winner = game.winner;
  return (
    // The panel takes the whole room between the score cards and the buttons, as the score call does.
    <div className="mt-3 flex flex-1 flex-col [@media(height<600px)]:mt-2" aria-live="polite">
      <div className={`${PANEL} flex w-full flex-1 flex-col items-center justify-center gap-1 px-4 py-6 text-center [@media(height<600px)]:py-3`}>
        {winner ? (
          <>
            <p className="text-xs font-medium text-ink-caption">比賽結束</p>
            <p className="flex items-center gap-2 text-2xl font-bold">
              <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: TEAM_COLOR[winner] }} />
              {setup.teamNames[winner]}獲勝
            </p>
            <p className="mt-1 text-6xl leading-none font-extrabold tabular-nums [@media(height<600px)]:text-5xl">
              {game.score[winner]}
              <span className="mx-2 text-ink-hint">–</span>
              {game.score[otherTeam(winner)]}
            </p>
            <p className="mt-1 text-sm text-ink-secondary">{setup.players[winner].join(" · ")}</p>
          </>
        ) : (
          <>
            <p className="text-xs font-medium text-ink-caption">未完賽・不判勝負</p>
            <p className="mt-1 text-6xl leading-none font-extrabold tabular-nums [@media(height<600px)]:text-5xl">
              {game.score.A}
              <span className="mx-2 text-ink-hint">–</span>
              {game.score.B}
            </p>
          </>
        )}
        <p className="mt-3 text-xs text-ink-caption">
          {match.final ? "打完後輸入的比分" : `共 ${match.rallies.length} 球・經過 ${elapsed(match.startedAt, match.endedAt ?? match.startedAt)}（含中斷）`}
        </p>
        <p className="mt-2 rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent-soft ring-1 ring-accent/40">已存在這台手機</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => void shareMatch(match, game)} className={`${SECONDARY} flex h-10 items-center gap-2 px-4 text-sm`}>
            <Export className="h-4 w-4" />
            分享比分
          </button>
          {/* The scoreboard is in Traditional Chinese only, so it always pays in NT$. */}
          {showSponsor("zh") && (
            <button type="button" onClick={() => openSponsor("score")} className={`${SECONDARY} flex h-10 items-center gap-2 px-4 text-sm`}>
              <Coffee className="h-4 w-4" />
              請我喝咖啡
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
