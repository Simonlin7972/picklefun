/**
 * The live scoreboard at /score: one game, doubles or singles, kept on this phone.
 *
 * A match is stored as its setup plus the winner of every rally, in order. The score,
 * who serves and who stands where are never stored: they are worked out again by
 * replaying the rallies through the scoring engine, so they can never disagree.
 * Undo removes the last rally. (See docs/scoreboard-mvp-plan.md, decisions D-02, D-03.)
 *
 * A match can also be scored after the fact: the final score is typed in and stored as `final`,
 * with no rallies, for a game nobody had a free hand to keep.
 */
import { newGame, newSinglesGame, otherTeam, playerName as lessonName, rallyWon, type Game, type Slot, type Team } from "./scoring";
import { fill, tr, type Lang, type Text } from "./i18n";
import { TEAM } from "./teams";

export type Setup = {
  teamNames: Record<Team, string>;
  players: Record<Team, [string, string]>;
  firstServing: Team;
  /** Which player of each team starts in that team's right-hand court. */
  right: Record<Team, Slot>;
  /** Points to win, with a two-point lead. Matches saved before 7 existed load as 11. */
  winAt: WinAt;
  /**
   * One player a side. Each team keeps two names so every match has the same shape; only the
   * first plays, and `lineup` gives who is on court. Absent on doubles and older matches.
   */
  singles?: boolean;
};

export type WinAt = 7 | 11 | 15 | 21;
export const WIN_AT_OPTIONS: WinAt[] = [7, 11, 15, 21];

/** Who plays for a team: both names in doubles, the first only in singles. */
export const lineup = (setup: Pick<Setup, "players" | "singles">, team: Team): string[] =>
  setup.singles ? [setup.players[team][0]] : [...setup.players[team]];

/**
 * A time-out a team called, after `rally` rallies. One that is still running has no `endedAt`;
 * it ends early when the players are ready, or once its minute is up and someone says so.
 */
export type Timeout = { team: Team; at: string; rally: number; endedAt?: string };

/** USA Pickleball: a standard time-out is one minute. */
export const TIMEOUT_SECONDS = 60;
/** Two time-outs a team in a game to 11 or 15, three in a game to 21; a short game to 7 gets two. */
export const timeoutsAllowed = (winAt: WinAt) => (winAt >= 21 ? 3 : 2);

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
  /** Time-outs called, in order. Absent until the first one. */
  timeouts?: Timeout[];
};

const RULES: Text = {
  zh: "雙打・傳統計分・{n} 分・領先 2 分",
  en: "Doubles · side-out scoring · to {n} · win by 2",
  ja: "ダブルス・サイドアウト方式・{n}点・2点差",
  vi: "Đánh đôi · tính điểm truyền thống · {n} điểm · hơn 2 điểm",
  es: "Dobles · puntuación tradicional · a {n} · ganar por 2",
  ko: "복식 · 사이드아웃 방식 · {n}점 · 2점 차",
};

const RULES_SINGLES: Text = {
  zh: "單打・傳統計分・{n} 分・領先 2 分",
  en: "Singles · side-out scoring · to {n} · win by 2",
  ja: "シングルス・サイドアウト方式・{n}点・2点差",
  vi: "Đánh đơn · tính điểm truyền thống · {n} điểm · hơn 2 điểm",
  es: "Individuales · puntuación tradicional · a {n} · ganar por 2",
  ko: "단식 · 사이드아웃 방식 · {n}점 · 2점 차",
};

export const rulesLabel = (winAt: WinAt, lang: Lang = "zh", singles = false) => fill(tr(singles ? RULES_SINGLES : RULES, lang), { n: winAt });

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
  const { firstServing, right, winAt, singles } = match.setup;
  const start = singles ? newSinglesGame(firstServing, winAt) : newGame(firstServing, right, winAt);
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
export function scoreProblem(score: Record<Team, number>, winAt: number, lang: Lang = "zh"): { block: boolean; text: string } | null {
  const { A, B } = score;
  const say = (block: boolean, text: Text) => ({ block, text: fill(tr(text, lang), { n: winAt }) });
  if (![A, B].every((n) => Number.isInteger(n) && n >= 0 && n <= 99)) return say(true, PROBLEM.notNumber);
  if (A === B) return say(true, PROBLEM.tie);
  const high = Math.max(A, B);
  const lead = Math.abs(A - B);
  if (high < winAt) return say(false, PROBLEM.short);
  if (lead < 2) return say(false, PROBLEM.byTwo);
  if (high > winAt && lead !== 2) return say(false, PROBLEM.past);
  return null;
}

const PROBLEM = {
  notNumber: { zh: "比分要是 0–99 的整數", en: "Scores are whole numbers from 0 to 99", ja: "スコアは0〜99の整数で入力してください", vi: "Điểm phải là số nguyên từ 0 đến 99", es: "Los puntos son números enteros del 0 al 99", ko: "점수는 0~99 사이의 정수여야 해요" },
  tie: { zh: "同分沒辦法分勝負", en: "A tie can't decide a winner", ja: "同点では勝敗がつきません", vi: "Hòa thì không phân được thắng thua", es: "Un empate no decide ganador", ko: "동점이면 승패를 가릴 수 없어요" },
  short: { zh: "打 {n} 分，贏的一隊應該至少 {n} 分", en: "Playing to {n}, the winners should have at least {n}", ja: "{n}点マッチなので、勝ったチームは{n}点以上のはずです", vi: "Chơi {n} điểm thì đội thắng phải có ít nhất {n} điểm", es: "Jugando a {n}, el ganador debería tener al menos {n}", ko: "{n}점 경기면 이긴 팀은 최소 {n}점이어야 해요" },
  byTwo: { zh: "要領先 2 分才算贏", en: "A game is won by 2 points", ja: "2点差をつけないと勝ちになりません", vi: "Phải hơn 2 điểm mới thắng", es: "Hay que ganar por 2 puntos", ko: "2점 차로 앞서야 이겨요" },
  past: { zh: "超過 {n} 分時，應該剛好贏 2 分", en: "Past {n}, the winners should be exactly 2 ahead", ja: "{n}点を超えたら、ちょうど2点差のはずです", vi: "Quá {n} điểm thì đội thắng phải hơn đúng 2 điểm", es: "Pasados los {n}, el ganador debería sacar justo 2", ko: "{n}점을 넘기면 정확히 2점 차여야 해요" },
} satisfies Record<string, Text>;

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

/** How many time-outs a team has left in this game. */
export const timeoutsLeft = (match: Match, team: Team) =>
  Math.max(0, timeoutsAllowed(match.setup.winAt) - (match.timeouts ?? []).filter((t) => t.team === team).length);

/** The time-out under way, if one is. */
export function activeTimeout(match: Match): Timeout | null {
  const last = match.timeouts?.at(-1);
  return last && !last.endedAt ? last : null;
}

/** A team calls a time-out: only while the game runs, one at a time, and while it has some left. */
export function callTimeout(match: Match, team: Team, now: string): Match {
  if (match.status !== "running" || activeTimeout(match) || timeoutsLeft(match, team) === 0) return match;
  return { ...match, timeouts: [...(match.timeouts ?? []), { team, at: now, rally: match.rallies.length }] };
}

/** The time-out under way is over: play goes on. */
export function endTimeout(match: Match, now: string): Match {
  const active = activeTimeout(match);
  if (!active) return match;
  return { ...match, timeouts: [...match.timeouts!.slice(0, -1), { ...active, endedAt: now }] };
}

/** Takes back a time-out called by mistake: it is as if it never happened, and does not count. */
export function cancelTimeout(match: Match): Match {
  if (!activeTimeout(match)) return match;
  const timeouts = match.timeouts!.slice(0, -1);
  const rest: Match = { ...match, timeouts };
  if (!timeouts.length) delete rest.timeouts;
  return rest;
}

export function abortMatch(match: Match, now: string): Match {
  if (match.status !== "running") return match;
  const stopped = endTimeout(match, now);
  return { ...stopped, status: "aborted", endedAt: now };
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

function isTimeout(v: unknown): v is Timeout {
  const t = v as Timeout;
  return !!t && isTeam(t.team) && typeof t.at === "string" && Number.isInteger(t.rally) && (t.endedAt === undefined || typeof t.endedAt === "string");
}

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
    (s.singles === undefined || typeof s.singles === "boolean") &&
    (m.timeouts === undefined || (Array.isArray(m.timeouts) && m.timeouts.every(isTimeout))) &&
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
