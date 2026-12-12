"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { DIMS, labelRegistry, partnerAnchor, playerAnchor, scoreAnchor, type P } from "@/lib/labels";
import type { Ending } from "@/lib/match";
import type { Marker } from "@/lib/rally";
import { PLAYERS, playerName, roleOf, type Role } from "@/lib/scoring";
import { useApp, type AppState } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { ZONE_BY_ID } from "@/lib/zones";
import { englishBeside, tr } from "@/lib/i18n";
import { useLang } from "../useLang";

/** A DOM element pinned to a point in the 3D scene. */
function WorldLabel({ position, children }: { position: P; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    labelRegistry.set(el, position);
    return () => {
      labelRegistry.delete(el);
    };
  }, [position]);
  return (
    // Hidden until the scene has projected it once, so it never flashes at 0,0.
    <div ref={ref} className="absolute left-0 top-0 will-change-transform" style={{ visibility: "hidden" }}>
      {children}
    </div>
  );
}

function ZoneLabel() {
  const id = useApp((s) => s.hovered ?? s.selected);
  const lang = useLang();
  if (!id) return null;
  const zone = ZONE_BY_ID[id];
  // English is shown beside the Chinese term; the English interface is English only.
  const alt = englishBeside(zone.name, lang);
  return (
    <WorldLabel key={id} position={zone.label}>
      <div className="-translate-y-5 whitespace-nowrap rounded-full bg-glass-popover px-3.5 py-1.5 shadow-lg ring-1 ring-hairline-strong backdrop-blur">
        <span className="text-sm font-semibold text-accent-soft">{tr(zone.name, lang)}</span>
        {alt && <span className="ml-2 text-xs text-ink-secondary">{alt}</span>}
      </div>
    </WorldLabel>
  );
}

function DimensionLabels() {
  const show = useApp((s) => s.showDims);
  if (!show) return null;
  return DIMS.map((d) => (
    <WorldLabel key={d.label} position={d.labelAt}>
      <div className="whitespace-nowrap rounded-md bg-white/95 px-2 py-1 text-xs font-semibold tabular-nums text-slate-900 shadow">
        {d.label}
      </div>
    </WorldLabel>
  ));
}

const ROLE = {
  near: { zh: "發球員", en: "Server", ja: "サーバー", vi: "Người giao bóng", es: "Sacador", ko: "서버" },
  far: { zh: "接球員", en: "Receiver", ja: "レシーバー", vi: "Người đỡ giao bóng", es: "Restador", ko: "리시버" },
} as const;

const PARTNER_ROLE = {
  near: { zh: "發球員隊友", en: "Server's partner", ja: "サーバーのパートナー", vi: "Đồng đội người giao bóng", es: "Compañero del sacador", ko: "서버 파트너" },
  far: { zh: "接球員隊友", en: "Receiver's partner", ja: "レシーバーのパートナー", vi: "Đồng đội người đỡ giao bóng", es: "Compañero del restador", ko: "리시버 파트너" },
} as const;

const MARKER_STYLE: Record<Marker["kind"], string> = {
  bounce: "bg-white/95 text-slate-900",
  ok: "bg-accent text-on-accent",
  fault: "bg-danger text-ink",
};

function MarkerLabel({ marker }: { marker: Marker }) {
  // A bounce callout steps aside after the next step, so later callouts stay readable.
  const visible = useApp((s) => s.step >= marker.step && (marker.kind !== "bounce" || s.step <= marker.step + 1));
  const lang = useLang();
  if (!visible) return null;
  return (
    <WorldLabel position={marker.pos}>
      <div className={`-translate-y-7 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold shadow-lg max-md:text-[13px] ${MARKER_STYLE[marker.kind]}`}>
        {tr(marker.label, lang)}
      </div>
    </WorldLabel>
  );
}

/** Role tags over the players and callouts where the ball bounced or a call was made. */
function RallyLabels() {
  const rally = useApp((s) => s.rally);
  const lang = useLang();
  if (!rally) return null;
  return (
    <>
      {(["near", "far"] as const).map((side) => {
        if (!rally.players[side]) return null;
        const role = rally.roles?.[side] ?? ROLE[side];
        return (
          <WorldLabel key={side} position={playerAnchor[side]}>
            <div className="whitespace-nowrap rounded-full bg-glass-popover px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-hairline-strong max-md:text-[13px]">
              {/* A name tag over a player: the reader's language only, so it stays small over the court. */}
              {tr(role, lang)}
            </div>
          </WorldLabel>
        );
      })}
      {(["near", "far"] as const).map((side) => {
        if (!rally.partners?.[side]) return null;
        const role = PARTNER_ROLE[side];
        return (
          <WorldLabel key={`partner-${side}`} position={partnerAnchor[side]}>
            <div className="whitespace-nowrap rounded-full bg-glass-popover px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-hairline-strong max-md:text-[13px]">
              {/* A name tag over a player: the reader's language only, so it stays small over the court. */}
              {tr(role, lang)}
            </div>
          </WorldLabel>
        );
      })}
      {rally.markers.map((m, i) => (
        <MarkerLabel key={i} marker={m} />
      ))}
    </>
  );
}

const SCORE_ROLE: Record<Role, Bilingual | null> = {
  server: { zh: "發球員", en: "Server", ja: "サーバー", vi: "Người giao bóng", es: "Sacador", ko: "서버" },
  receiver: { zh: "接球員", en: "Receiver", ja: "レシーバー", vi: "Người đỡ giao bóng", es: "Restador", ko: "리시버" },
  serverPartner: null,
  receiverPartner: null,
};

const SCORE_STYLE: Record<Role, string> = {
  server: "bg-accent text-on-accent",
  receiver: "bg-white text-on-accent",
  serverPartner: "bg-glass-popover text-ink ring-1 ring-hairline-strong",
  receiverPartner: "bg-glass-popover text-ink ring-1 ring-hairline-strong",
};

const ENDING: Record<Ending, Bilingual> = {
  net: { zh: "掛網", en: "Into the net", ja: "ネット", vi: "Vào lưới", es: "A la red", ko: "네트" },
  out: { zh: "出界", en: "Out", ja: "アウト", vi: "Ra ngoài", es: "Fuera", ko: "아웃" },
  winner: { zh: "致勝球", en: "Winner", ja: "ウィナー", vi: "Cú ghi điểm", es: "Golpe ganador", ko: "위너" },
};

/** The scoring chapter and the score-calling practice both show the four-player game. */
const showsGame = (s: AppState) => s.chapter === "score" || (s.chapter === "quiz" && s.quizMode === "call");

const SMASH: Bilingual = { zh: "殺球得分", en: "Smash winner", ja: "スマッシュで得点", vi: "Đập bóng ghi điểm", es: "Remate ganador", ko: "스매시 득점" };

/** A callout where the rally was decided, naming who hit the deciding shot. */
function EndingLabel() {
  const rally = useApp((s) => (showsGame(s) && s.rallyEnded ? s.matchRally : null));
  const lang = useLang();
  if (!rally) return null;
  const { kind, by, pos, smash } = rally.ending;
  return (
    <WorldLabel key={rally.id} position={pos}>
      <div
        className={`-translate-y-7 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold shadow-lg max-md:text-[13px] ${
          kind === "winner" ? "bg-accent text-on-accent" : "bg-danger text-ink"
        }`}
      >
        {by} · {tr(smash ? SMASH : ENDING[kind], lang)}
      </div>
    </WorldLabel>
  );
}

/** Name tags over the four players in the scoring chapter, with who serves to whom. */
function ScoreLabels() {
  const show = useApp(showsGame);
  // In practice the server number is the answer, so the tag leaves it out.
  const practice = useApp((s) => s.chapter === "quiz");
  const game = useApp((s) => s.game);
  const lang = useLang();
  if (!show) return null;
  return PLAYERS.map(({ team, slot }) => {
    const name = playerName(team, slot);
    const role = roleOf(game, team, slot);
    const text = game.winner ? null : SCORE_ROLE[role];
    return (
      <WorldLabel key={name} position={scoreAnchor[name]}>
        <div className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold shadow-lg max-md:text-[13px] ${SCORE_STYLE[game.winner ? "serverPartner" : role]}`}>
          {name}
          {text && <span className="ml-1.5 font-medium">{tr(text, lang)}</span>}
          {text && role === "server" && !practice && <span className="ml-1 tabular-nums">{game.serverNumber}</span>}
        </div>
      </WorldLabel>
    );
  });
}

/** Sits between the canvas and the HUD, so labels never cover the panels. */
export function Labels() {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none overflow-hidden">
      <DimensionLabels />
      <RallyLabels />
      <ScoreLabels />
      <EndingLabel />
      <ZoneLabel />
    </div>
  );
}
