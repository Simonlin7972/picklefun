import { COURT } from "./court";

import type { Text } from "./i18n";

export type { Lang } from "./i18n";
/** Text in every language the site speaks; see lib/i18n. */
export type Bilingual = Text;

export type ZoneId =
  | "baseline"
  | "sideline"
  | "centerline"
  | "nvzLine"
  | "kitchen"
  | "rightService"
  | "leftService"
  | "net";

export type ZoneShape =
  | { kind: "floor"; x: number; z: number; w: number; d: number }
  | { kind: "wall"; x: number; y: number; w: number; h: number };

export type CameraView = {
  position: [number, number, number];
  target: [number, number, number];
  /** Vertical field of view in degrees, for shots that need a wider lens than the default. */
  fov?: number;
};

export type Zone = {
  id: ZoneId;
  name: Bilingual;
  desc: Bilingual;
  facts: Bilingual[];
  shapes: ZoneShape[];
  /** Where the floating 3D label sits. */
  label: [number, number, number];
  view: CameraView;
  /** Line zones sit above area zones so they win the click. */
  isLine: boolean;
};

const { halfW, halfL, nvz, line, width, length, postX } = COURT;

/** Lines are 5 cm wide; the clickable/highlighted strip is wider so it is easy to hit. */
const HIT = 0.24;
const serviceDepth = halfL - nvz;
const serviceMidZ = (halfL + nvz) / 2;

export const OVERVIEW: CameraView = {
  position: [8.5, 7.5, 14],
  target: [0, 0, 0.5],
};

export const ZONES: Zone[] = [
  {
    id: "kitchen",
    name: { zh: "廚房（非截擊區）", en: "Kitchen / Non-Volley Zone" },
    desc: {
      zh: "球網兩側各 2.13 公尺的區域。站在裡面不能截擊，也就是不能在球落地前直接打。球先落地之後，可以進來打。",
      en: "The 7 ft area on each side of the net. You may not volley (hit the ball out of the air) while standing in it. You may step in to hit a ball that has bounced.",
    },
    facts: [
      { zh: "每邊 6.10 × 2.13 公尺", en: "20 × 7 ft on each side" },
      { zh: "縮寫 NVZ", en: "Abbreviated NVZ" },
    ],
    shapes: [{ kind: "floor", x: 0, z: 0, w: width, d: nvz * 2 }],
    label: [0, 0.3, nvz / 2],
    view: { position: [7, 5.5, 6.5], target: [0, 0, 0] },
    isLine: false,
  },
  {
    id: "nvzLine",
    name: { zh: "廚房線（非截擊線）", en: "Kitchen line / Non-volley line" },
    desc: {
      zh: "距離球網 2.13 公尺的橫線，算是廚房的一部分。發球落在這條線上是失誤，截擊時踩到也是犯規。",
      en: "The line 7 ft from the net. It is part of the kitchen: a serve that lands on it is a fault, and touching it while volleying is a fault.",
    },
    facts: [{ zh: "距球網 2.13 公尺", en: "7 ft from the net" }],
    shapes: [
      { kind: "floor", x: 0, z: nvz - line / 2, w: width, d: HIT },
      { kind: "floor", x: 0, z: -(nvz - line / 2), w: width, d: HIT },
    ],
    label: [0, 0.3, nvz],
    view: { position: [6.5, 3, 6], target: [0, 0, 2.1] },
    isLine: true,
  },
  {
    id: "rightService",
    name: { zh: "右發球區（偶數區）", en: "Right / even service court" },
    desc: {
      zh: "面向球網時，右手邊的發球區。單打時，自己的分數是偶數就從右邊發。雙打每次換發球後的第一球也從右邊發。球要發到對角的發球區。",
      en: "The service court on your right as you face the net. In singles you serve from here when your score is even. In doubles the first serve after each side out starts here. Serve diagonally to the opposite court.",
    },
    facts: [{ zh: "3.05 × 4.57 公尺", en: "10 × 15 ft" }],
    shapes: [
      { kind: "floor", x: halfW / 2, z: serviceMidZ, w: halfW, d: serviceDepth },
      { kind: "floor", x: -halfW / 2, z: -serviceMidZ, w: halfW, d: serviceDepth },
    ],
    label: [halfW / 2, 0.3, serviceMidZ],
    view: { position: [6, 7, 13], target: [0.8, 0, 1.5] },
    isLine: false,
  },
  {
    id: "leftService",
    name: { zh: "左發球區（奇數區）", en: "Left / odd service court" },
    desc: {
      zh: "面向球網時，左手邊的發球區。單打時，自己的分數是奇數就從左邊發。雙打得分之後，發球員左右換邊再發。",
      en: "The service court on your left as you face the net. In singles you serve from here when your score is odd. In doubles the server switches sides after each point won.",
    },
    facts: [{ zh: "3.05 × 4.57 公尺", en: "10 × 15 ft" }],
    shapes: [
      { kind: "floor", x: -halfW / 2, z: serviceMidZ, w: halfW, d: serviceDepth },
      { kind: "floor", x: halfW / 2, z: -serviceMidZ, w: halfW, d: serviceDepth },
    ],
    label: [-halfW / 2, 0.3, serviceMidZ],
    view: { position: [-6, 7, 13], target: [-0.8, 0, 1.5] },
    isLine: false,
  },
  {
    id: "baseline",
    name: { zh: "底線", en: "Baseline" },
    desc: {
      zh: "球場兩端的線，和球網平行。發球時至少一隻腳要在底線後方，擊球的瞬間不能踩線，也不能踩進場內。",
      en: "The lines at each end of the court, parallel to the net. When serving, at least one foot must be behind the baseline, and you may not touch the line or the court at contact.",
    },
    facts: [
      { zh: "長 6.10 公尺", en: "20 ft long" },
      { zh: "距球網 6.71 公尺", en: "22 ft from the net" },
    ],
    shapes: [
      { kind: "floor", x: 0, z: halfL - line / 2, w: width, d: HIT },
      { kind: "floor", x: 0, z: -(halfL - line / 2), w: width, d: HIT },
    ],
    label: [0, 0.3, halfL],
    view: { position: [5, 3.2, 12.5], target: [0, 0, 6.2] },
    isLine: true,
  },
  {
    id: "sideline",
    name: { zh: "邊線", en: "Sideline" },
    desc: {
      zh: "球場兩側的線，和球網垂直。球壓到邊線算界內。",
      en: "The lines along each side of the court, perpendicular to the net. A ball that lands on a sideline is in.",
    },
    facts: [{ zh: "長 13.41 公尺", en: "44 ft long" }],
    shapes: [
      { kind: "floor", x: halfW - line / 2, z: 0, w: HIT, d: length },
      { kind: "floor", x: -(halfW - line / 2), z: 0, w: HIT, d: length },
    ],
    label: [halfW, 0.3, 3.5],
    view: { position: [9.5, 4, 5], target: [3, 0, 0] },
    isLine: true,
  },
  {
    id: "centerline",
    name: { zh: "中線", en: "Centerline" },
    desc: {
      zh: "從廚房線延伸到底線，把每一邊分成左右兩個發球區。發球壓到中線算界內。",
      en: "Runs from the kitchen line to the baseline and splits each side into two service courts. A serve that lands on the centerline is in.",
    },
    facts: [{ zh: "長 4.57 公尺", en: "15 ft long" }],
    shapes: [
      { kind: "floor", x: 0, z: serviceMidZ, w: HIT, d: serviceDepth },
      { kind: "floor", x: 0, z: -serviceMidZ, w: HIT, d: serviceDepth },
    ],
    label: [0, 0.3, serviceMidZ],
    view: { position: [0, 6, 12], target: [0, 0, 4] },
    isLine: true,
  },
  {
    id: "net",
    name: { zh: "球網", en: "Net" },
    desc: {
      zh: "兩側高 91.4 公分，中央高 86.4 公分，中間略低。網柱立在邊線外約 30 公分。",
      en: "36 in (91.4 cm) high at the sidelines and 34 in (86.4 cm) at the center. The posts stand about 1 ft outside the sidelines.",
    },
    facts: [
      { zh: "兩側 91.4 公分", en: "36 in at the sidelines" },
      { zh: "中央 86.4 公分", en: "34 in at the center" },
    ],
    shapes: [{ kind: "wall", x: 0, y: 0.47, w: postX * 2, h: 0.94 }],
    label: [0, 1.15, 0],
    view: { position: [5.5, 1.6, 5], target: [0, 0.7, 0] },
    isLine: true,
  },
];

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<
  ZoneId,
  Zone
>;
