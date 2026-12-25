import type { ArticleText } from "@/lib/learn";

/** "Pickleball glossary", the English edition, rewritten from zh.ts. The terms follow lib/glossary.ts. MDX: no backticks, dollar-brace or curly braces. */
export const GLOSSARY_EN: ArticleText = {
  title: "Pickleball terms: what dink, kitchen and side out mean",
  description:
    "A glossary of pickleball terms you'll hear on court, from dink, kitchen and side out to Erne and ATP, explained in plain English with 3D animations.",
  body: `
Three pickleball terms come up more than any others. The **kitchen** is the area in front of the net where you can't volley. A **dink** is a soft shot that drops into your opponents' kitchen. And a **side out** is when the serve goes to the other team.

When you're new, it's normal to go blank when someone shouts one of these. But there are only a couple dozen terms you'll hear all the time. They're sorted below into court, shots, rules and scoring. You don't have to learn them all at once. Just come back and look one up when you need it.

<Open3D title="Match the names to the court in 3D" text="Tap any area of the court to see its name and the rules that go with it." />

## Court terms

| Term | Meaning |
|---|---|
| Kitchen, non-volley zone (NVZ) | The area 7 feet (2.13 m) deep on each side of the net. You can't volley while you're standing in it |
| Kitchen line, NVZ line | The edge of the kitchen. The line counts as part of the kitchen |
| Baseline | The line at the very back of the court. You serve from behind it |
| Sideline | The lines down the left and right of the court |
| Centerline | The line that splits the back of the court into two service courts |
| Service court | The left and right boxes between the kitchen line and the baseline. The right one is also called the even court, and the left one the odd court |

<Loop clip="court-zones" caption="Lighting up in turn: the kitchen, the right and left service courts, the baseline and the sidelines." />

Nobody knows for sure why it's called the kitchen. The rulebook always calls it the non-volley zone. For the size of each area, see [court dimensions](/learn/court-dimensions).

## Shot terms

| Term | Meaning |
|---|---|
| Serve | The first shot of every rally, hit underhand into the diagonal service court |
| Drop serve | A serve where you let the ball drop and bounce, then hit it |
| Return of serve | The shot that sends the serve back. You have to let the serve bounce first |
| Volley | Hitting the ball out of the air, before it bounces |
| Dink | A soft shot hit from near the net that lands in your opponents' kitchen |
| Drop | A shot hit in an arc from the middle or back of the court that lands in your opponents' kitchen |
| Drive | A hard, flat shot, usually aimed deep |
| Lob | A high shot over your opponents' heads that lands deep in the court |
| Smash, overhead | Hitting a high ball down from above your head |
| Third shot drop | A drop hit as the serving team's third shot, to buy time to get to the net |

### Dink vs. drop

Both are soft shots that land in the kitchen on the other side. The difference is where you hit them from. From the kitchen line, it's a dink. From midcourt or near the baseline, it's a drop.

<Compare>
  <Loop clip="stroke-dink" caption="Dink: from the kitchen line, softly over the net." />
  <Loop clip="stroke-drop" caption="Drop: an arc from the back of the court into the kitchen." />
</Compare>

Each has its own guide: [how to dink](/learn/dink) and [the third shot drop](/learn/third-shot-drop).

## Rules terms

| Term | Meaning |
|---|---|
| Two-bounce rule | The serve and the return both have to bounce before they're hit. After that, you can volley |
| Fault | A mistake that ends the rally |
| Rally | Everything from the serve until the ball is dead |
| In, out | A ball on the line is in. The only exception is a serve that lands on the kitchen line |
| Momentum fault | Not stopping in time after a volley and stepping into the kitchen |
| Dead ball | The rally is over, and nothing that happens afterward changes the result |
| Replay, let | The rally doesn't count and is played again |

The one people mix up most is the two-bounce rule. It means the ball bounces **once on each side**, not twice on the same side. See the [two-bounce rule](/learn/two-bounce-rule). How each fault is called is covered in [common faults](/learn/faults).

## Scoring terms

| Term | Meaning |
|---|---|
| Side-out scoring | Only the serving team can score |
| Rally scoring | Whoever wins the rally scores |
| First server, second server | The two partners on a doubles team, who take turns serving |
| Side out | The serve goes to the other team |
| Game point | Win one more rally and you win the game |

<Loop clip="score-side-out" caption="Side out: the serving team loses the rally and has no server left, so the other team serves." />

When you hear someone call "4-2-1," the three numbers are the serving team's score, the receiving team's score and which server is up. The full explanation is in [how to keep score](/learn/scoring).

## Pickleball slang you'll hear on court

You won't find most of these in the rulebook, but you'll hear them a lot when you play:

- **Open play**: whoever is at the courts gets mixed and rotated into games, so you don't have to find four people yourself.
- **Paddle tap**: after a game, all four players meet at the net, tap paddles and say thanks.
- **Pickled**: losing a game without scoring a point. Hopefully it never happens to you.
- **Banger**: a player who likes to hit every ball hard.
- **Stacking**: a way of lining up in doubles so both partners can stay on the side they play best.
- **ATP**: short for around the post. The ball goes around the outside of the net post instead of over the net, and it's legal.
- **Erne**: a volley hit close to the net from just outside the side of the kitchen. It looks like a fault, but it's legal as long as your feet don't touch the kitchen.

If you'd like a version to take to the court, here's a [printable rules and terms card](/rules).

<Open3D chapter="strokes" demo="dink" clip="stroke-dink" title="See what each shot looks like" text="Switch between the dink, drive, drop, lob and smash on the 3D court, and watch the swing and the path of the ball." />
`,
  faq: [
    {
      q: "What does kitchen mean in pickleball?",
      a: "The kitchen is the non-volley zone, the area 7 feet (2.13 m) deep on each side of the net. You can't hit the ball before it bounces while you're standing in it.",
    },
    {
      q: "What does dink mean in pickleball?",
      a: "A dink is a soft shot hit near the net that just clears it and lands in your opponents' kitchen, so they can't smash it.",
    },
    {
      q: "What is a side out in pickleball?",
      a: "A side out is when the serve goes to the other team. In doubles, it usually happens after both partners have lost a rally on their serve.",
    },
    {
      q: "What does NVZ stand for in pickleball?",
      a: "NVZ stands for non-volley zone. It's the same area as the kitchen.",
    },
    {
      q: "What is the difference between a drop and a dink?",
      a: "Both are soft shots that land in your opponents' kitchen. You hit a dink from near the kitchen line and a drop from midcourt or near the baseline, so a drop travels farther and has a higher arc.",
    },
  ],
};
