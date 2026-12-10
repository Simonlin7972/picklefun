"use client";

import Link from "next/link";
import { SCENARIOS, SCENARIO_BY_ID } from "@/lib/matchScenarios";
import {
  callOf,
  otherTeam,
  playerName,
  receiverOf,
  serverOnRight,
  WIN_AT,
  WIN_BY,
  type Game,
} from "@/lib/scoring";
import { canContinue, useApp, type MatchLogEntry, type ScoreMode } from "@/lib/store";
import type { Bilingual, Lang } from "@/lib/zones";
import { TEAM } from "@/lib/teams";
import { MORE, More, Segmented } from "./shared";
import { ClipboardText, SkipForward } from "./icons";
import { ICON, IconButton } from "./Transport";
import { fill, tr } from "@/lib/i18n";
import { useLang } from "../useLang";

export { TEAM } from "@/lib/teams";

const COPY = {
  sim: { zh: "模擬比賽", en: "Watch a game", ja: "模擬試合", vi: "Trận mô phỏng", es: "Partido simulado" },
  manual: { zh: "自己決定", en: "You decide", ja: "自分で決める", vi: "Tự quyết định", es: "Tú decides" },
  manualHint: {
    zh: "按下面的按鈕決定誰贏這一球，球員會把這一球打出來。",
    en: "Choose who wins each rally below, and the players will play it out.",
    ja: "下のボタンでこのラリーの勝者を決めると、選手がそのとおりにプレーします。",
    vi: "Nhấn nút bên dưới để chọn ai thắng pha bóng này, các người chơi sẽ đánh đúng như vậy.",
    es: "Elige con los botones de abajo quién gana cada punto y los jugadores lo jugarán.",
  },
  call: { zh: "發球前報分", en: "Score call before the serve", ja: "サーブ前のスコアコール", vi: "Hô điểm trước khi giao", es: "Marcador antes del saque" },
  final: { zh: "最後比數", en: "Final score", ja: "最終スコア", vi: "Tỉ số cuối", es: "Resultado final" },
  servingScore: { zh: "發球方", en: "Serving", ja: "サーブ側", vi: "Đội giao", es: "Saque" },
  receivingScore: { zh: "接球方", en: "Receiving", ja: "レシーブ側", vi: "Đội đỡ", es: "Resto" },
  serverNo: { zh: "發球員", en: "Server", ja: "サーバー", vi: "Người giao", es: "Sacador" },
  serving: { zh: "發球", en: "Serving", ja: "サーブ中", vi: "Đang giao", es: "Al saque" },
  who: { zh: "誰贏這一球？", en: "Who wins this rally?", ja: "このラリーの勝者は？", vi: "Ai thắng pha bóng này?", es: "¿Quién gana este punto?" },
  wins: { zh: "{team}贏", en: "{team} wins", ja: "{team}の勝ち", vi: "{team} thắng", es: "Gana {team}" },
  asServing: { zh: "發球方", en: "serving team", ja: "サーブ側", vi: "đội giao bóng", es: "equipo que saca" },
  asReceiving: { zh: "接球方", en: "receiving team", ja: "レシーブ側", vi: "đội đỡ giao bóng", es: "equipo que resta" },
  play: { zh: "播放", en: "Play", ja: "再生", vi: "Phát", es: "Reproducir" },
  pause: { zh: "暫停", en: "Pause", ja: "一時停止", vi: "Tạm dừng", es: "Pausa" },
  next: { zh: "下一球", en: "Next rally", ja: "次のラリー", vi: "Pha tiếp theo", es: "Siguiente punto" },
  restart: { zh: "重新開始", en: "Start over", ja: "最初から", vi: "Bắt đầu lại", es: "Empezar de nuevo" },
  slow: { zh: "慢動作", en: "Slow motion", ja: "スロー再生", vi: "Quay chậm", es: "Cámara lenta" },
  undo: { zh: "上一步", en: "Undo", ja: "元に戻す", vi: "Hoàn tác", es: "Deshacer" },
  newGame: { zh: "新的一局", en: "New game", ja: "新しいゲーム", vi: "Ván mới", es: "Nuevo juego" },
  done: {
    zh: "這個情境播完了。換一個情境，或按重新開始再看一次。",
    en: "That is the whole situation. Pick another, or start over to watch it again.",
    ja: "この場面は終わりです。別の場面を選ぶか、「最初から」を押してもう一度見てください。",
    vi: "Tình huống này đã phát xong. Chọn tình huống khác, hoặc nhấn “Bắt đầu lại” để xem lần nữa.",
    es: "Esta situación terminó. Elige otra o pulsa “Empezar de nuevo” para verla otra vez.",
  },
  log: { zh: "比賽紀錄", en: "Rally by rally", ja: "試合の記録", vi: "Diễn biến trận đấu", es: "Punto a punto" },
  rules: { zh: "計分重點", en: "Scoring at a glance", ja: "スコアの要点", vi: "Tóm tắt cách tính điểm", es: "Puntuación en resumen" },
  scoreboard: {
    zh: "去球場打球？用計分器記一場",
    en: "Playing for real? Keep score with the scoreboard",
    ja: "実際にプレーするなら、スコアボードで1試合を記録できます",
    vi: "Ra sân chơi thật? Dùng bảng điểm để ghi một trận",
    es: "¿Vas a jugar de verdad? Lleva la cuenta con el marcador",
  },
} satisfies Record<string, Bilingual>;

const RULES: Bilingual[] = [
  {
    zh: "只有發球方贏球才得分。接球方贏球，只是把發球權搶過來。",
    en: "Only the serving team scores. When the receiving team wins a rally, it only takes away a serve.",
    ja: "サーブ側がラリーに勝ったときだけ得点します。レシーブ側が勝っても、サーブ権を取り返すだけです。",
    vi: "Chỉ khi đội giao bóng thắng pha bóng mới được điểm. Đội đỡ giao bóng thắng thì chỉ giành lại quyền giao bóng.",
    es: "Solo el equipo que saca suma puntos. Si gana el equipo que resta, solo recupera el saque.",
  },
  {
    zh: `先到 ${WIN_AT} 分而且領先 ${WIN_BY} 分的隊伍獲勝。`,
    en: `The first team to ${WIN_AT} points with a ${WIN_BY}-point lead wins.`,
    ja: `先に ${WIN_AT} 点に達し、かつ ${WIN_BY} 点差をつけたチームの勝ちです。`,
    vi: `Đội nào đạt ${WIN_AT} điểm trước và dẫn cách ${WIN_BY} điểm sẽ thắng.`,
    es: `Gana el primer equipo que llegue a ${WIN_AT} puntos con ${WIN_BY} puntos de ventaja.`,
  },
  {
    zh: "報分順序：發球方得分、接球方得分、第幾發球員。",
    en: "Call the score in this order: serving team, receiving team, server number.",
    ja: "スコアコールの順番：サーブ側の得点、レシーブ側の得点、何番目のサーバーか。",
    vi: "Thứ tự hô điểm: điểm đội giao bóng, điểm đội đỡ giao bóng, người giao bóng số mấy.",
    es: "Orden para cantar el marcador: puntos del equipo que saca, puntos del que resta y número de sacador.",
  },
  {
    zh: "每次拿到發球權，由站在右邊的人先發（1 號），輸了換隊友（2 號），再輸才換邊。",
    en: "Each time a team gets the serve, the player on the right serves first (server 1). When that server loses, the partner serves (server 2). When both have lost, the serve goes over.",
    ja: "サーブ権を得るたびに、右側に立つ人が先にサーブします（1番目のサーバー）。失点したらパートナー（2番目のサーバー）に替わり、さらに失点したらサイドアウトです。",
    vi: "Mỗi lần giành quyền giao bóng, người đứng bên phải giao trước (số 1), thua thì đổi sang đồng đội (số 2), thua tiếp mới đổi giao bóng sang đội kia.",
    es: "Cada vez que un equipo recupera el saque, saca primero quien está a la derecha (sacador 1); si pierde, saca su compañero (sacador 2), y si vuelve a perder, el saque pasa al otro equipo.",
  },
  {
    zh: "發球方得分後，兩個人左右交換位置。接球方永遠不換位置。",
    en: "After scoring, the serving partners swap courts. The receiving team never swaps.",
    ja: "サーブ側が得点したら、2人は左右の位置を入れ替えます。レシーブ側は決して入れ替えません。",
    vi: "Sau khi đội giao bóng ghi điểm, hai người đổi chỗ trái phải. Đội đỡ giao bóng không bao giờ đổi chỗ.",
    es: "Cuando el equipo que saca gana un punto, los dos se cambian de lado. El equipo que resta nunca cambia de posición.",
  },
  {
    zh: "例外：開局的隊伍只有一位發球員，所以從「0–0–2」開始。",
    en: "The exception: the team that serves first in a game gets only one server, so the game starts at 0–0–2.",
    ja: "例外：最初にサーブするチームはサーバーが1人だけなので、「0–0–2」から始まります。",
    vi: "Ngoại lệ: đội giao bóng đầu trận chỉ có một người giao bóng, nên bắt đầu từ “0–0–2”.",
    es: "Excepción: el equipo que saca primero en el juego solo tiene un sacador, así que se empieza en “0–0–2”.",
  },
  {
    zh: "自己隊的分數是偶數時，開局的發球員會站在右邊；奇數時在左邊。",
    en: "When your team's score is even, your starting server is in the right-hand court; when it is odd, the left.",
    ja: "自分のチームの得点が偶数のときは最初のサーバーが右側、奇数のときは左側に立ちます。",
    vi: "Khi điểm của đội bạn là số chẵn, người giao bóng đầu tiên đứng bên phải; số lẻ thì đứng bên trái.",
    es: "Cuando la puntuación de tu equipo es par, tu sacador inicial está a la derecha; cuando es impar, a la izquierda.",
  },
];

export type Said = { title: string; desc: string; tone: "ok" | "fault" | "plain" };

const callText = (g: Game) => callOf(g).join("–");

/**
 * The sentences the score panel builds as the game goes, with {placeholders} for the
 * players, teams and numbers.
 */
const SAY = {
  startTitle: { zh: "開局：0–0–2", en: "The game starts at 0–0–2", ja: "試合開始：0–0–2", vi: "Bắt đầu trận: 0–0–2", es: "Empieza el partido: 0–0–2" },
  startDesc: {
    zh: "{serving}先發球，由站在右邊的 {server} 發。開局的發球方只有一位發球員，所以從 2 號開始：輸掉這一球就直接換對方發球。",
    en: "{serving} serves first, with {server} in the right-hand court. The first serving team gets only one server, so it starts on server 2: lose this rally and the serve goes straight to the other team.",
    ja: "{serving}が先にサーブし、右側に立つ {server} が打ちます。最初にサーブするチームはサーバーが1人だけなので、2番目のサーバーから始まります。このラリーを落とすと、すぐに相手のサーブになります。",
    vi: "{serving} giao bóng trước, do {server} đứng bên phải giao. Đội giao bóng đầu trận chỉ có một người giao bóng, nên bắt đầu từ số 2: thua pha này là quyền giao bóng sang đội kia ngay.",
    es: "{serving} saca primero, con {server} en el cuadro derecho. El primer equipo que saca solo tiene un sacador, así que empieza como segundo sacador: si pierde este punto, el saque pasa directamente al otro equipo.",
  },
  setupTitle: { zh: "比數 {score}", en: "The score is {score}", ja: "スコア {score}", vi: "Tỉ số {score}", es: "El marcador es {score}" },
  setupDesc: {
    zh: "{serving}剛拿回發球權，由站在右邊的 {server} 當 1 號發球員。",
    en: "{serving} has just won the serve back, so {server}, in the right-hand court, is server 1.",
    ja: "{serving}がサーブ権を取り戻したので、右側に立つ {server} が1番目のサーバーです。",
    vi: "{serving} vừa giành lại quyền giao bóng, nên {server} đứng bên phải là người giao bóng số 1.",
    es: "{serving} acaba de recuperar el saque, así que {server}, en el cuadro derecho, es el primer sacador.",
  },
  pointTitle: { zh: "{serving}得 1 分", en: "{serving} scores a point", ja: "{serving}に1点", vi: "{serving} ghi 1 điểm", es: "{serving} suma un punto" },
  pointDesc: {
    zh: "發球方贏球才有分。{server} 繼續發球，但要和隊友左右交換位置，這次從{side}邊發。",
    en: "The serving team won the rally, so it scores. {server} keeps serving but swaps courts with the partner, and now serves from the {side}.",
    ja: "得点できるのはサーブ側がラリーに勝ったときだけです。{server} がサーブを続けますが、パートナーと左右を入れ替わり、今度は{side}側から打ちます。",
    vi: "Chỉ đội giao bóng thắng pha bóng mới được điểm. {server} tiếp tục giao bóng nhưng đổi bên với đồng đội, lần này giao từ bên {side}.",
    es: "Solo suma el equipo que saca cuando gana el punto. {server} sigue sacando, pero cambia de lado con su compañero y ahora saca desde la {side}.",
  },
  notYet: {
    zh: " 已經 {mine} 分，但只領先 {lead} 分，還不算贏。",
    en: " That makes {mine}, but the lead is only {lead}, so the game goes on.",
    ja: " {mine}点になりましたが、リードは{lead}点だけなので、まだ勝ちではありません。",
    vi: " Đã có {mine} điểm, nhưng chỉ dẫn {lead} điểm nên chưa thắng.",
    es: " Ya van {mine}, pero la ventaja es solo de {lead}, así que el partido sigue.",
  },
  right: { zh: "右", en: "right", ja: "右", vi: "phải", es: "derecha" },
  left: { zh: "左", en: "left", ja: "左", vi: "trái", es: "izquierda" },
  secondTitle: { zh: "沒有人得分，換 2 號發球", en: "No point: second server", ja: "得点なし：2番目のサーバーへ", vi: "Không có điểm: đến người giao bóng số 2", es: "Sin punto: segundo sacador" },
  secondDesc: {
    zh: "發球方輸了這一球，但{serving}還有一次機會。換隊友 {server} 發球，兩個人都不換位置。",
    en: "The serving team lost the rally, but {serving} still has one server left. The partner, {server}, serves next, and nobody changes courts.",
    ja: "サーブ側がラリーを落としましたが、{serving}にはもう1回チャンスがあります。パートナーの {server} がサーブし、2人とも位置は変えません。",
    vi: "Đội giao bóng thua pha này, nhưng {serving} vẫn còn một lượt. Đồng đội {server} giao tiếp, cả hai không đổi vị trí.",
    es: "El equipo que saca perdió el punto, pero a {serving} le queda un sacador. Ahora saca su compañero, {server}, y nadie cambia de lado.",
  },
  sideOutTitle: { zh: "換發球：輪到{serving}", en: "Side out: {serving} serves", ja: "サイドアウト：{serving}のサーブ", vi: "Đổi giao bóng: đến lượt {serving}", es: "Cambio de saque: saca {serving}" },
  sideOutOpening: {
    zh: "開局只有一位發球員",
    en: "The first serving team had only one server",
    ja: "最初のサーブ側はサーバーが1人だけでした",
    vi: "Đầu trận, đội giao bóng chỉ có một người giao bóng",
    es: "El primer equipo en sacar solo tenía un sacador",
  },
  sideOutSecond: { zh: "2 號發球員也輸了", en: "The second server lost too", ja: "2番目のサーバーも失点しました", vi: "Người giao bóng số 2 cũng thua", es: "El segundo sacador también perdió" },
  sideOutDesc: {
    zh: "{why}，所以發球權換給{serving}，沒有人得分。站在右邊的 {server} 是 1 號發球員。",
    en: "{why}, so the serve goes to {serving} and nobody scores. {server}, in the right-hand court, is server 1.",
    ja: "{why}。そのためサーブ権は{serving}に移り、得点はありません。右側に立つ {server} が1番目のサーバーです。",
    vi: "{why}, nên quyền giao bóng chuyển sang {serving} và không ai ghi điểm. {server} đứng bên phải là người giao bóng số 1.",
    es: "{why}, así que el saque pasa a {serving} y nadie suma. {server}, en el cuadro derecho, es el primer sacador.",
  },
  winTitle: { zh: "{team}獲勝", en: "{team} wins the game", ja: "{team}の勝ち", vi: "{team} thắng", es: "{team} gana el partido" },
  winDesc: {
    zh: "先到 {to} 分而且領先 {by} 分。最後比數 {final}。",
    en: "First to {to} with a {by}-point lead. Final score {final}.",
    ja: "先に{to}点に到達し、{by}点差をつけました。最終スコア {final}。",
    vi: "Đạt {to} điểm trước và dẫn {by} điểm. Tỉ số cuối {final}.",
    es: "Primero en llegar a {to} con {by} puntos de ventaja. Marcador final {final}.",
  },
  serveTitle: { zh: "第 {n} 球：{server} 發球", en: "Rally {n}: {server} serves", ja: "第{n}ラリー：{server} のサーブ", vi: "Pha {n}: {server} giao bóng", es: "Punto {n}: saca {server}" },
  serveDesc: {
    zh: "{server} 從{side}邊發給對角的 {receiver}。發球前先報分：{score}。",
    en: "{server} serves from the {side} court to {receiver}, diagonally across. First the score is called: {score}.",
    ja: "{server} が{side}側から対角の {receiver} へサーブします。サーブの前にスコアをコール：{score}。",
    vi: "{server} giao từ bên {side} sang {receiver} ở ô chéo đối diện. Trước khi giao, hô điểm: {score}.",
    es: "{server} saca desde la {side} hacia {receiver}, en diagonal. Antes de sacar se canta el marcador: {score}.",
  },
  netServe: { zh: "{by} 發球掛網", en: "{by} serves into the net", ja: "{by} のサーブがネットにかかる", vi: "{by} giao bóng vào lưới", es: "{by} saca a la red" },
  net: { zh: "{by} 把球打到網上", en: "{by} hits the ball into the net", ja: "{by} の打球がネットにかかる", vi: "{by} đánh bóng vào lưới", es: "{by} manda la bola a la red" },
  outServe: { zh: "{by} 發球出界", en: "{by}'s serve lands out", ja: "{by} のサーブがアウト", vi: "{by} giao bóng ra ngoài", es: "el saque de {by} sale fuera" },
  out: { zh: "{by} 的球打出界", en: "{by}'s shot lands out", ja: "{by} の打球がアウト", vi: "bóng của {by} ra ngoài", es: "el golpe de {by} sale fuera" },
  ace: { zh: "{by} 發球直接得分，對手沒碰到", en: "{by} serves an ace", ja: "{by} のサービスエース", vi: "{by} giao bóng ăn điểm trực tiếp", es: "{by} hace un ace" },
  smash: {
    zh: "對手把球挑高，{by} 高壓殺球得分",
    en: "the ball pops up and {by} smashes it away",
    ja: "浮いたボールを {by} がスマッシュで決める",
    vi: "bóng bị bổng lên và {by} đập bóng ghi điểm",
    es: "la bola sube y {by} la remata",
  },
  winner: { zh: "{by} 打出致勝球，對手沒接到", en: "{by} hits a winner", ja: "{by} のウィナー", vi: "{by} đánh một cú ăn điểm", es: "{by} pega un golpe ganador" },
  shots: { zh: "來回 {shots} 拍，", en: "After {shots} shots, ", ja: "{shots}球のラリーの末、", vi: "Sau {shots} lần chạm bóng, ", es: "Tras {shots} golpes, " },
  rally: {
    zh: "{shots}{how}，{team}贏這一球。",
    en: "{shots}{how}. {team} wins the rally.",
    ja: "{shots}{how}。{team}がこのラリーを取りました。",
    vi: "{shots}{how}. {team} thắng pha này.",
    es: "{shots}{how}. {team} gana el punto.",
  },
} satisfies Record<string, Bilingual>;

/** A sentence from SAY in a language, with its placeholders filled. */
const say = (key: keyof typeof SAY, lang: Lang, vars: Record<string, string | number> = {}) => fill(tr(SAY[key], lang), vars);

/** What the last rally did to the score, in words. */
export function explain(g: Game, lang: Lang): Said {
  const e = g.event;
  const server = playerName(g.serving, g.server);
  const serving = tr(TEAM[g.serving].name, lang);
  switch (e.kind) {
    case "start":
      return { tone: "plain", title: say("startTitle", lang), desc: say("startDesc", lang, { serving, server }) };
    case "setup":
      return {
        tone: "plain",
        title: say("setupTitle", lang, { score: callText(g) }),
        desc: say("setupDesc", lang, { serving, server }),
      };
    case "point": {
      const side = say(serverOnRight(g) ? "right" : "left", lang);
      const mine = g.score[e.team];
      const theirs = g.score[otherTeam(e.team)];
      const notYet = mine >= WIN_AT ? say("notYet", lang, { mine, lead: mine - theirs }) : "";
      return {
        tone: "ok",
        title: say("pointTitle", lang, { serving }),
        desc: say("pointDesc", lang, { server, side }) + notYet,
      };
    }
    case "secondServer":
      return { tone: "fault", title: say("secondTitle", lang), desc: say("secondDesc", lang, { serving, server }) };
    case "sideOut":
      return {
        tone: "fault",
        title: say("sideOutTitle", lang, { serving }),
        desc: say("sideOutDesc", lang, { why: say(e.opening ? "sideOutOpening" : "sideOutSecond", lang), serving, server }),
      };
    case "win":
      return {
        tone: "ok",
        title: say("winTitle", lang, { team: tr(TEAM[e.team].name, lang) }),
        desc: say("winDesc", lang, { to: WIN_AT, by: WIN_BY, final: `${g.score[e.team]}–${g.score[otherTeam(e.team)]}` }),
      };
  }
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** How a rally was won, in words. */
function rallyLine(entry: MatchLogEntry, lang: Lang): string {
  const { kind, by, serve, shots, smash } = entry.ending;
  const team = tr(TEAM[entry.winner].name, lang);
  const how =
    kind === "net"
      ? say(serve ? "netServe" : "net", lang, { by })
      : kind === "out"
        ? say(serve ? "outServe" : "out", lang, { by })
        : say(serve ? "ace" : smash ? "smash" : "winner", lang, { by });
  return capitalize(say("rally", lang, { shots: shots > 1 ? say("shots", lang, { shots }) : "", how, team }));
}

/** Who is about to serve to whom, said while the rally plays. */
function serveLine(g: Game, n: number, lang: Lang): Said {
  const server = playerName(g.serving, g.server);
  const receiver = playerName(otherTeam(g.serving), receiverOf(g));
  const side = say(serverOnRight(g) ? "right" : "left", lang);
  return {
    tone: "plain",
    title: say("serveTitle", lang, { n, server }),
    desc: say("serveDesc", lang, { server, side, receiver, score: callText(g) }),
  };
}

const TONE_CLASS = {
  ok: "bg-lime-300/15 ring-lime-300/40",
  fault: "bg-amber-300/15 ring-amber-300/40",
  plain: "bg-white/5 ring-white/10",
};

export function ScoreCall({ game }: { game: Game }) {
  const lang = useLang();
  const won = game.winner;
  const call = won ? [game.score[won], game.score[otherTeam(won)]] : callOf(game);
  const captions = won
    ? [TEAM[won].name, TEAM[otherTeam(won)].name]
    : [COPY.servingScore, COPY.receivingScore, COPY.serverNo];
  return (
    <div className="rounded-xl bg-white/5 p-2 ring-1 ring-white/10 md:p-3">
      <p className="text-xs font-medium text-slate-400">{tr(won ? COPY.final : COPY.call, lang)}</p>
      <div className="flex items-start justify-center gap-2 md:mt-1">
        {call.map((n, i) => (
          <div key={i} className="flex items-start gap-2">
            {i > 0 && <span className="text-3xl font-bold text-slate-500 md:pt-1">–</span>}
            <div className="flex w-16 flex-col items-center">
              <span className={`text-4xl font-bold leading-none tabular-nums md:text-5xl ${i === 2 ? "text-lime-300" : "text-white"}`}>{n}</span>
              <span className="mt-1 text-center text-[11px] leading-tight text-slate-400">{tr(captions[i], lang)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Scoreboard({ game }: { game: Game }) {
  const lang = useLang();
  return (
    <div className="hidden grid-cols-2 gap-2 md:grid">
      {(["A", "B"] as const).map((team) => {
        const serving = game.serving === team && !game.winner;
        return (
          <div key={team} className={`rounded-xl p-2.5 ring-1 ${serving ? "bg-white/10 ring-lime-300/60" : "bg-white/5 ring-white/10"}`}>
            <div className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: TEAM[team].color }} />
              <span className="min-w-0 truncate text-sm font-semibold text-white">{tr(TEAM[team].name, lang)}</span>
              {serving && (
                <span className="ml-auto shrink-0 whitespace-nowrap rounded-full bg-lime-300 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                  {tr(COPY.serving, lang)}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="text-xs text-slate-400">
                {playerName(team, 0)} · {playerName(team, 1)}
              </span>
              <span className="text-2xl font-bold tabular-nums text-white">{game.score[team]}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The commentary: who serves while a rally plays, then how it was won and what that did to the score. */
function Commentary() {
  const lang = useLang();
  const game = useApp((s) => s.game);
  const phase = useApp((s) => s.matchPhase);
  const log = useApp((s) => s.matchLog);
  const mode = useApp((s) => s.scoreMode);
  const finished = useApp((s) => !canContinue(s));
  const last = log[log.length - 1];
  let said: Said;
  if (phase === "playing") said = serveLine(game, log.length + 1, lang);
  else if (last) {
    const effect = explain(last.after, lang);
    said = { ...effect, desc: `${rallyLine(last, lang)} ${effect.desc}` };
  } else said = explain(game, lang);
  return (
    <div className={`rounded-xl p-3 ring-1 ${TONE_CLASS[said.tone]}`} aria-live="polite">
      <p className="text-base font-bold leading-snug text-white">{said.title}</p>
      <p className="mt-1 text-sm leading-relaxed text-slate-100">{said.desc}</p>
      {mode === "manual" && !last && phase !== "playing" && <p className="mt-1.5 text-sm text-slate-300">{tr(COPY.manualHint, lang)}</p>}
      {mode === "sim" && finished && !game.winner && <p className="mt-1.5 text-sm text-slate-300">{tr(COPY.done, lang)}</p>}
    </div>
  );
}

function SimControls() {
  const lang = useLang();
  // Once the scenario has nothing left to play, the button offers to play it again.
  const playing = useApp((s) => s.playing && (canContinue(s) || s.matchPhase === "playing"));
  const slow = useApp((s) => s.slow);
  const toggleMatchPlay = useApp((s) => s.toggleMatchPlay);
  const skipRally = useApp((s) => s.skipRally);
  const restartMatch = useApp((s) => s.restartMatch);
  const toggleSlow = useApp((s) => s.toggleSlow);
  return (
    <div className="flex items-center gap-2">
      <IconButton label={tr(COPY.restart, lang)} icon={ICON.restart} onClick={restartMatch} />
      <IconButton label={tr(playing ? COPY.pause : COPY.play, lang)} icon={playing ? ICON.pause : ICON.play} onClick={toggleMatchPlay} primary />
      <IconButton label={tr(COPY.next, lang)} icon={ICON.next} onClick={skipRally} />
      <button
        type="button"
        onClick={toggleSlow}
        aria-pressed={slow}
        className={`ml-auto h-11 rounded-full px-4 text-sm font-medium transition ${
          slow ? "bg-lime-300 text-slate-950" : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        {tr(COPY.slow, lang)}
      </button>
    </div>
  );
}

function ScenarioPicker() {
  const lang = useLang();
  const scenarioId = useApp((s) => s.scenarioId);
  const setScenario = useApp((s) => s.setScenario);
  return (
    <>
      <ul className="flex shrink-0 flex-wrap gap-1.5">
        {SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          return (
            <li key={sc.id}>
              <button
                type="button"
                onClick={() => setScenario(sc.id)}
                aria-pressed={active}
                className={`h-9 whitespace-nowrap rounded-lg px-2.5 text-sm font-medium transition pointer-coarse:h-11 pointer-coarse:px-3.5 ${
                  active ? "bg-white text-slate-950" : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {tr(sc.label, lang)}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-sm leading-relaxed text-slate-300">{tr(SCENARIO_BY_ID[scenarioId].blurb, lang)}</p>
    </>
  );
}

function ManualControls({ game }: { game: Game }) {
  const lang = useLang();
  const busy = useApp((s) => s.matchPhase === "playing");
  const canUndo = useApp((s) => s.gameHistory.length > 0 && s.matchPhase !== "playing");
  const startRally = useApp((s) => s.startRally);
  const skipRally = useApp((s) => s.skipRally);
  const undoRally = useApp((s) => s.undoRally);
  const restartMatch = useApp((s) => s.restartMatch);
  const small = "h-10 flex-1 rounded-full px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:h-11";
  return (
    <>
      {!game.winner && (
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-400">{tr(COPY.who, lang)}</p>
          <div className="grid grid-cols-2 gap-2">
            {(["A", "B"] as const).map((team) => (
              <button
                key={team}
                type="button"
                onClick={() => startRally(team)}
                disabled={busy}
                className="flex min-h-12 flex-col items-center justify-center rounded-xl px-2 py-1.5 text-white ring-1 ring-white/20 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                style={{ background: TEAM[team].color }}
              >
                <span className="text-base font-bold leading-tight">{tr(COPY.wins, lang).replace("{team}", tr(TEAM[team].name, lang))}</span>
                <span className="text-xs text-white/85">{tr(game.serving === team ? COPY.asServing : COPY.asReceiving, lang)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex gap-2">
        {busy ? (
          <button type="button" onClick={skipRally} className={`${small} inline-flex items-center justify-center gap-1.5 bg-white/10 text-white hover:bg-white/20`}>
            {tr(COPY.next, lang)}
            <SkipForward className="h-4 w-4" />
          </button>
        ) : (
          <button type="button" onClick={undoRally} disabled={!canUndo} className={`${small} bg-white/10 text-white hover:bg-white/20`}>
            {tr(COPY.undo, lang)}
          </button>
        )}
        <button
          type="button"
          onClick={restartMatch}
          className={`${small} ${game.winner ? "bg-lime-300 font-semibold text-slate-950 hover:bg-lime-200" : "bg-white/10 text-white hover:bg-white/20"}`}
        >
          {tr(COPY.newGame, lang)}
        </button>
      </div>
    </>
  );
}

/** Every rally so far, newest first, with the score it left. */
function MatchLog() {
  const lang = useLang();
  const log = useApp((s) => s.matchLog);
  if (log.length === 0) return null;
  return (
    <details className={`border-t border-white/10 pt-3 pointer-coarse:pt-0 ${MORE}`}>
      <summary className="cursor-pointer text-sm font-semibold text-white pointer-coarse:py-3">
        {tr(COPY.log, lang)} <span className="font-normal text-slate-400">({log.length})</span>
      </summary>
      <ol className="mt-2 flex flex-col gap-1">
        {log
          .map((entry, i) => ({ entry, n: i + 1 }))
          .reverse()
          .map(({ entry, n }) => (
            <li key={n} className="flex items-baseline gap-2 rounded-lg bg-white/5 px-2.5 py-1.5 text-sm">
              <span className="w-5 shrink-0 text-xs tabular-nums text-slate-500">{n}</span>
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: TEAM[entry.winner].color }} />
              <span className="min-w-0 flex-1 text-slate-200">{explain(entry.after, lang).title}</span>
              <span className="shrink-0 font-semibold tabular-nums text-white">
                {entry.after.winner
                  ? `${entry.after.score[entry.after.winner]}–${entry.after.score[otherTeam(entry.after.winner)]}`
                  : callText(entry.after)}
              </span>
            </li>
          ))}
      </ol>
    </details>
  );
}

export function ScorePanel() {
  const lang = useLang();
  const mode = useApp((s) => s.scoreMode);
  const game = useApp((s) => s.game);
  const setScoreMode = useApp((s) => s.setScoreMode);
  return (
    <>
      {/* On a phone the mode and the situation wait until the sheet is pulled up; the score and the controls lead. */}
      <More>
        <Segmented<ScoreMode>
          value={mode}
          onChange={setScoreMode}
          options={[
            { value: "sim", label: tr(COPY.sim, lang) },
            { value: "manual", label: tr(COPY.manual, lang) },
          ]}
        />
        {mode === "sim" && <ScenarioPicker />}
      </More>
      <ScoreCall game={game} />
      {mode === "sim" ? <SimControls /> : <ManualControls game={game} />}
      <Commentary />
      <Scoreboard game={game} />
      <MatchLog />
      <details className={`border-t border-white/10 pt-3 pointer-coarse:pt-0 ${MORE}`}>
        <summary className="cursor-pointer text-sm font-semibold text-white pointer-coarse:py-3">{tr(COPY.rules, lang)}</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-200">
          {RULES.map((r) => (
            <li key={r.en}>{tr(r, lang)}</li>
          ))}
        </ul>
      </details>
      {/* The lesson's call, on a real court: the scoreboard keeps it for you, rally by rally. */}
      <Link
        href="/score"
        className={`flex min-h-11 items-center justify-center gap-2 rounded-full bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20 active:scale-[0.98] ${MORE}`}
      >
        <ClipboardText className="h-5 w-5 shrink-0 text-lime-300" />
        {tr(COPY.scoreboard, lang)}
      </Link>
    </>
  );
}
