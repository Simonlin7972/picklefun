import { describe, expect, it } from "vitest";
import { addFriend, forgetFriend, lastNight, MAX_FRIENDS, remember, setFriendLevel, type Friend } from "./friends";

const MON = "2026-12-07T12:00:00.000Z";
const WED = "2026-12-09T12:00:00.000Z";

describe("people this phone has played with", () => {
  it("puts the most recent night first, regulars first within it, and counts nights", () => {
    let list: Friend[] = remember([], ["小明", "阿華", "Simon", "Kevin"], MON);
    list = remember(list, ["Amy", "小明", "Bob", "Kevin"], WED);
    expect(list.map((f) => f.name)).toEqual(["Kevin", "小明", "Amy", "Bob", "Simon", "阿華"]);
    expect(list.find((f) => f.name === "小明")).toEqual({ name: "小明", lastAt: WED, times: 2 });
    expect(lastNight(list).map((f) => f.name)).toEqual(["Kevin", "小明", "Amy", "Bob"]);
  });

  it("ignores blanks and repeats, forgets on request, and keeps only the most recent", () => {
    let list = remember([], ["  ", "小明", "小明 "], MON);
    expect(list).toHaveLength(1);
    list = forgetFriend(list, "小明");
    expect(list).toEqual([]);
    const many = Array.from({ length: MAX_FRIENDS }, (_, i) => `p${i}`);
    list = remember(remember([], many, MON), ["new"], WED);
    expect(list).toHaveLength(MAX_FRIENDS);
    expect(list[0].name).toBe("new");
  });

  it("keeps a level once given, until it is changed", () => {
    let list = remember([], ["小明", "阿華"], MON, { 小明: 3 });
    list = remember(list, ["小明", "阿華"], WED);
    expect(list.find((f) => f.name === "小明")!.level).toBe(3);
    list = setFriendLevel(list, "阿華", 1);
    expect(list.find((f) => f.name === "阿華")).toEqual({ name: "阿華", lastAt: WED, times: 2, level: 1 });
  });

  it("writes someone down by hand once, at the end, with no nights yet", () => {
    const list = remember([], ["Amy"], "2026-12-01T20:00:00Z");
    const added = addFriend(list, "  Ben ");
    expect(added.map((f) => f.name)).toEqual(["Amy", "Ben"]);
    expect(added[1]).toEqual({ name: "Ben", lastAt: "", times: 0 });
    expect(addFriend(added, "Ben")).toBe(added);
    expect(addFriend(added, " ")).toBe(added);
    expect(lastNight(added).map((f) => f.name)).toEqual(["Amy"]);
    expect(lastNight(addFriend([], "Ben"))).toEqual([]);
  });
});
