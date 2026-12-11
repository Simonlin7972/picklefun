/**
 * The live scoreboard at /score: one doubles game kept on this phone.
 *
 * A match is stored as its setup plus the winner of every rally, in order. The score,
 * who serves and who stands where are never stored: they are worked out again by
 * replaying the rallies through the scoring engine, so they can never disagree.
 * Undo removes the last rally. (See docs/scoreboard-mvp-plan.md, decisions D-02, D-03.)
 *
 * A match can also be scored after the fact: the final score is typed in and stored as `final`,
 * with no rallies, for a game nobody had a free hand to keep.
 */
import { newGame, otherTeam, playerName as lessonName, rallyWon, type Game, type Slot, type Team } from "./scoring";
import { TEAM } from "./teams";

export type Setup = {
  teamNames: Record<Team, string>;
  players: Record<Team, [string, string]>;
  firstServing: Team;
  /** Which player of each team starts in that team's right-hand court. */
  right: Record<Team, Slot>;
  /** Points to win, with a two-point lead. Matches saved before 7 existed load as 11. */
  winAt: WinAt;
};

export type WinAt = 11 | 7;
export const WIN_AT_OPTIONS: WinAt[] = [11, 7];

export type MatchStatus = "running" | "completed" | "aborted";

export type Match = {
  id: string;
  setup: Setup;
  /** Who won each rally, in order. */
  rallies: Team[];
  startedAt: string;
  endedAt: string | null;
  status: MatchStatus;
  /** The final score, typed in after the game; such a match has no rallies. */
  final?: Record<Team, number>;
};

export const rulesLabel = (winAt: WinAt) => `雙打・傳統計分・${winAt} 分・領先 2 分`;

const NAME_MAX = 40;

// The same teams and players as the 3D scoring lesson: orange A and B, blue C and D.
export const DEFAULT_TEAM_NAMES: Record<Team, string> = { A: TEAM.A.name.zh, B: TEAM.B.name.zh };
export const DEFAULT_PLAYERS: Record<Team, [string, string]> = {
  A: [lessonName("A", 0), lessonName("A", 1)],
  B: [lessonName("B", 0), lessonName("B", 1)],
};

export const defaultSetup = (): Setup => ({
  teamNames: { ...DEFAULT_TEAM_NAMES },
  players: { A: [...DEFAULT_PLAYERS.A], B: [...DEFAULT_PLAYERS.B] },
  firstServing: "A",
  right: { A: 0, B: 0 },
  winAt: 11,
});

/** Trims a typed name, keeps it to 40 characters, and falls back to the default when blank. */
export function cleanName(value: string, fallback: string): string {
  const trimmed = Array.from(value.trim()).slice(0, NAME_MAX).join("");
  return trimmed || fallback;
}

export function replay(match: Pick<Match, "setup" | "rallies" | "final">): Game {
  const { firstServing, right, winAt } = match.setup;
  const start = newGame(firstServing, right, winAt);
  if (match.final) {
    const { A, B } = match.final;
    return { ...start, score: { A, B }, winner: A === B ? null : A > B ? "A" : "B" };
  }
  return match.rallies.reduce(rallyWon, start);
}

/**
 * What looks wrong with a typed final score: `block` when it cannot be saved (a tie, or not a
 * number), otherwise a warning the players may overrule, since some groups play their own rules.
 */
export function scoreProblem(score: Record<Team, number>, winAt: number): { block: boolean; text: string } | null {
  const { A, B } = score;
  if (![A, B].every((n) => Number.isInteger(n) && n >= 0 && n <= 99)) return { block: true, text: "比分要是 0–99 的整數" };
  if (A === B) return { block: true, text: "同分沒辦法分勝負" };
  const high = Math.max(A, B);
  const lead = Math.abs(A - B);
  if (high < winAt) return { block: false, text: `打 ${winAt} 分，贏的一隊應該至少 ${winAt} 分` };
  if (lead < 2) return { block: false, text: "要領先 2 分才算贏" };
  if (high > winAt && lead !== 2) return { block: false, text: `超過 ${winAt} 分時，應該剛好贏 2 分` };
  return null;
}

/** Ends a match with a score typed in after the game. Also corrects a score typed earlier. */
export function enterScore(match: Match, score: Record<Team, number>, now: string): Match {
  if (match.status === "aborted" || scoreProblem(score, match.setup.winAt)?.block) return match;
  if (match.status === "completed" && !match.final) return match;
  return { ...match, rallies: [], final: { A: score.A, B: score.B }, status: "completed", endedAt: match.endedAt ?? now };
}

/** Before the first rally, the other team can serve first instead. */
export function setFirstServing(match: Match, team: Team): Match {
  if (match.status !== "running" || match.rallies.length > 0 || match.setup.firstServing === team) return match;
  return { ...match, setup: { ...match.setup, firstServing: team } };
}

/** Puts in or corrects names at any time; blank ones go back to the defaults. */
export function rename(match: Match, names: { teamNames: Record<Team, string>; players: Record<Team, [string, string]> }): Match {
  const team = (t: Team) => cleanName(names.teamNames[t], DEFAULT_TEAM_NAMES[t]);
  const player = (t: Team, slot: Slot) => cleanName(names.players[t][slot], DEFAULT_PLAYERS[t][slot]);
  return {
    ...match,
    setup: {
      ...match.setup,
      teamNames: { A: team("A"), B: team("B") },
      players: { A: [player("A", 0), player("A", 1)], B: [player("B", 0), player("B", 1)] },
    },
  };
}

export const playerName = (setup: Setup, team: Team, slot: Slot) => setup.players[team][slot];

/** The status a match should have after its rallies changed. */
function settle(match: Match, now: string): Match {
  if (match.status === "aborted") return match;
  const game = replay(match);
  if (game.winner) return { ...match, status: "completed", endedAt: match.endedAt ?? now };
  return { ...match, status: "running", endedAt: null };
}

export function startMatch(setup: Setup, now: string, id: string): Match {
  return { id, setup, rallies: [], startedAt: now, endedAt: null, status: "running" };
}

export function addRally(match: Match, winner: Team, now: string): Match {
  if (match.status !== "running") return match;
  if (replay(match).winner) return match;
  return settle({ ...match, rallies: [...match.rallies, winner] }, now);
}

/** Takes back the last rally, the winning one included. */
export function undoRally(match: Match, now: string): Match {
  if (match.status === "aborted" || match.rallies.length === 0) return match;
  return settle({ ...match, rallies: match.rallies.slice(0, -1), status: "running", endedAt: null }, now);
}

export function abortMatch(match: Match, now: string): Match {
  if (match.status !== "running") return match;
  return { ...match, status: "aborted", endedAt: now };
}

/** A short line about what the last rally changed, or null when nothing worth saying did. */
export const receivingTeam = (game: Game) => otherTeam(game.serving);

// ---------------------------------------------------------------------------
// Saving on this phone

const KEY = "picklefun-score";
const SCHEMA_VERSION = 1;
/** Enough for a season of weekly games, for the record page; a match is about 1 KB. */
export const HISTORY_MAX = 100;

export type Saved = {
  /** The match on screen: running, or finished and not yet replaced by a new one. */
  current: Match | null;
  /** Finished and stopped matches, newest first. */
  history: Match[];
};

const isTeam = (v: unknown): v is Team => v === "A" || v === "B";
const isSlot = (v: unknown): v is Slot => v === 0 || v === 1;
const isName = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 200;

function isMatch(v: unknown): v is Match {
  if (!v || typeof v !== "object") return false;
  const m = v as Match;
  const s = m.setup;
  return (
    typeof m.id === "string" &&
    !!s &&
    isName(s.teamNames?.A) &&
    isName(s.teamNames?.B) &&
    Array.isArray(s.players?.A) &&
    Array.isArray(s.players?.B) &&
    s.players.A.length === 2 &&
    s.players.B.length === 2 &&
    [...s.players.A, ...s.players.B].every(isName) &&
    isTeam(s.firstServing) &&
    isSlot(s.right?.A) &&
    isSlot(s.right?.B) &&
    (s.winAt === undefined || WIN_AT_OPTIONS.includes(s.winAt)) &&
    Array.isArray(m.rallies) &&
    m.rallies.every(isTeam) &&
    typeof m.startedAt === "string" &&
    (m.endedAt === null || typeof m.endedAt === "string") &&
    ["running", "completed", "aborted"].includes(m.status) &&
    (m.final === undefined || (Number.isInteger(m.final?.A) && Number.isInteger(m.final?.B)))
  );
}

/** Fills in what older saves lack: every match before 12/9 was an 11-point game. */
const withDefaults = (m: Match): Match => ({ ...m, setup: { ...m.setup, winAt: m.setup.winAt ?? 11 } });

/** The valid matches in a list read from elsewhere, such as a backup file. */
export function parseHistory(raw: unknown): Match[] {
  return Array.isArray(raw) ? raw.filter(isMatch).map(withDefaults) : [];
}

/** Both lists' matches, each once, newest first, up to HISTORY_MAX. Those already here win. */
export function mergeHistory(here: Match[], more: Match[]): Match[] {
  const ids = new Set(here.map((m) => m.id));
  return [...here, ...more.filter((m) => !ids.has(m.id))].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, HISTORY_MAX);
}

/** A name typed by someone, not one of the stand-ins (A, B, C, D) a match gets when none is typed. */
export const isTypedName = (name: string) => ![...DEFAULT_PLAYERS.A, ...DEFAULT_PLAYERS.B].includes(name);

export function load(): Saved {
  const empty: Saved = { current: null, history: [] };
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return empty;
  }
  if (!raw) return empty;
  try {
    const data = JSON.parse(raw);
    if (data?.schemaVersion !== SCHEMA_VERSION) return empty;
    return {
      current: isMatch(data.current) ? withDefaults(data.current) : null,
      history: Array.isArray(data.history) ? data.history.filter(isMatch).slice(0, HISTORY_MAX).map(withDefaults) : [],
    };
  } catch {
    return empty;
  }
}

/** Writes everything at once. Returns false when the browser refused, so the screen is not updated. */
export function save(saved: Saved): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, ...saved, history: saved.history.slice(0, HISTORY_MAX) }));
    return true;
  } catch {
    return false;
  }
}

/** Moves the current match into the history, unless it never got a rally. */
export function archive(saved: Saved, now: string): Saved {
  const { current } = saved;
  if (!current) return saved;
  const keep = current.rallies.length > 0 || current.status !== "running";
  const finished = current.status === "running" ? { ...current, status: "aborted" as const, endedAt: current.endedAt ?? now } : current;
  return { current: null, history: keep ? [finished, ...saved.history.filter((m) => m.id !== current.id)] : saved.history };
}

/** Deletes one match from the history; the match on screen is never touched. */
export function forget(saved: Saved, id: string): Saved {
  return { ...saved, history: saved.history.filter((m) => m.id !== id) };
}

/** How long a match has run, interruptions included, as m:ss or h:mm:ss. */
export function elapsed(from: string, to: string | number): string {
  const ms = Math.max(0, new Date(to).getTime() - new Date(from).getTime());
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, "0");
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
