import type { Level } from "./rotation";

/**
 * People this phone has played with, so tonight's list can be picked instead of typed. Kept on
 * this phone only. A name is remembered when a rotation night starts with it or someone joins one.
 */

export type Friend = {
  name: string;
  /** When they last played with this phone, as an ISO time. */
  lastAt: string;
  /** Nights they have come to. */
  times: number;
  /** How well they play, when someone said. */
  level?: Level;
};

export const MAX_FRIENDS = 100;

/** Most recent night first; within a night, those who come most often. */
const order = (a: Friend, b: Friend) => b.lastAt.localeCompare(a.lastAt) || b.times - a.times || a.name.localeCompare(b.name);

/**
 * Notes that these people played now, with their level when one was given (otherwise the one
 * remembered stays). The list keeps the most recent MAX_FRIENDS.
 */
export function remember(list: Friend[], names: string[], now: string, levels: Record<string, Level> = {}): Friend[] {
  const met = new Set(names.map((n) => n.trim()).filter(Boolean));
  const kept = list.filter((f) => !met.has(f.name));
  const seen = [...met].map((name): Friend => {
    const before = list.find((f) => f.name === name);
    const level = levels[name] ?? before?.level;
    return { name, lastAt: now, times: (before?.times ?? 0) + 1, ...(level ? { level } : {}) };
  });
  return [...seen, ...kept].sort(order).slice(0, MAX_FRIENDS);
}

/** Remembers how well someone plays, without counting a night. */
export function setFriendLevel(list: Friend[], name: string, level: Level): Friend[] {
  return list.map((f) => (f.name === name ? { ...f, level } : f));
}

/**
 * Writes someone down by hand, before they have played with this phone: they go at the end, with
 * no nights yet. The list stays as it is when the name is already there or it is full.
 */
export function addFriend(list: Friend[], name: string): Friend[] {
  const n = name.trim();
  if (!n || list.some((f) => f.name === n) || list.length >= MAX_FRIENDS) return list;
  return [...list, { name: n, lastAt: "", times: 0 }];
}

export function forgetFriend(list: Friend[], name: string): Friend[] {
  return list.filter((f) => f.name !== name);
}

/** Those who came to the most recent night, in the order they are listed. */
export function lastNight(list: Friend[]): Friend[] {
  const latest = list[0]?.lastAt;
  return latest ? list.filter((f) => f.lastAt === latest) : [];
}

// ---------------------------------------------------------------------------
// Saving on this phone

const KEY = "picklefun-friends";
const SCHEMA_VERSION = 1;

const isFriend = (f: unknown): f is Friend =>
  !!f && typeof (f as Friend).name === "string" && typeof (f as Friend).lastAt === "string" && Number.isInteger((f as Friend).times);

/** The valid people in a list read from elsewhere, such as a backup file. */
export function parseFriends(raw: unknown): Friend[] {
  return Array.isArray(raw) ? raw.filter(isFriend) : [];
}

/** Everyone from both lists once: the later visit, the higher count, and the level known here first. */
export function mergeFriends(here: Friend[], more: Friend[]): Friend[] {
  const byName = new Map(here.map((f) => [f.name, f]));
  for (const f of more) {
    const mine = byName.get(f.name);
    if (!mine) byName.set(f.name, f);
    else {
      const level = mine.level ?? f.level;
      byName.set(f.name, { name: f.name, lastAt: mine.lastAt > f.lastAt ? mine.lastAt : f.lastAt, times: Math.max(mine.times, f.times), ...(level ? { level } : {}) });
    }
  }
  return [...byName.values()].sort(order).slice(0, MAX_FRIENDS);
}

export function loadFriends(): Friend[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (data?.schemaVersion !== SCHEMA_VERSION || !Array.isArray(data.friends)) return [];
    return data.friends.filter(isFriend).sort(order);
  } catch {
    return [];
  }
}

/** Returns false when the browser refused. */
export function saveFriends(list: Friend[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, friends: list }));
    return true;
  } catch {
    return false;
  }
}
