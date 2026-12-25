import type { ArticleText } from "@/lib/learn";

/**
 * "Pickleball rules for beginners", the English edition of the article the rest hang off.
 * Rewritten for English readers from the zh original (pickleball-rules/zh.ts), not translated
 * line by line. MDX: no backticks, dollar-brace or curly braces in the body.
 */
export const PICKLEBALL_RULES_EN: ArticleText = {
  title: "Pickleball rules for beginners: learn doubles in 10 minutes",
  description:
    "Pickleball rules for beginners, in five ideas: the underhand serve, the two-bounce rule, the kitchen, scoring and faults, each shown in a 3D court animation.",
  body: `
Pickleball rules for beginners come down to five ideas: serve underhand into the diagonal service court, let the first two shots bounce, don't volley from the kitchen, score only when your team is serving, and count a ball on the line as in. Most games are doubles, played with solid paddles and a plastic ball with holes on a court the size of a badminton doubles court.

Pickleball borrows from tennis, badminton and table tennis, and the rules aren't hard. But a few of them don't exist in any other sport, and those are the ones new players get stuck on. This guide starts with the court and walks through one rally, from the serve to the last shot, with a 3D animation for each rule. Read it once and you should be able to join a game.

<Open3D title="Take a look around the 3D court" text="Tap each area of the court to see what it's called, how big it is, and which rule it belongs to." />

## The court: the size of a badminton doubles court

A pickleball court is 44 feet long and 20 feet wide (about 13.4 m by 6.1 m). The net is 36 inches (about 91 cm) high at the sidelines and 34 inches (about 86 cm) in the middle. For the full set of measurements, and how to play on a badminton court, see [pickleball court dimensions](/learn/court-dimensions).

These are the parts of the court that matter most:

| Area | Where it is | The rule that goes with it |
|---|---|---|
| Kitchen (non-volley zone, NVZ) | 7 feet (2.13 m) on each side of the net | You can't volley while you're standing in it |
| Service courts | Between the kitchen line and the baseline, split left and right by the centerline | The serve has to land in the diagonal service court |
| Baseline | The line at the very back of the court | You serve from behind it |

<Loop clip="court-zones" caption="Lighting up in turn: the kitchen, the right and left service courts, the baseline and the sidelines." />

## How a rally starts: the serve

Every rally starts with a serve. You hit it **underhand**, from behind the baseline, **diagonally** into your opponent's service court, and it has to clear the kitchen. Each server gets one try. If the serve clips the net and still lands in the right service court, play goes on.

<Loop clip="serve-in" verdict="ok" caption="Served from the right side into the diagonal service court, clearing the kitchen. A good serve." />

Where to stand, balls on the line, and the difference between a volley serve and a drop serve are all in [serve rules](/learn/serve-rules).

## Let the first two shots bounce: the two-bounce rule

After the serve, the receiving team has to let the ball bounce before hitting it, and then the serving team has to let the return bounce too. Once the ball has bounced once on each side, either team may volley, which means hitting the ball out of the air before it bounces. The rule stops the serving team from serving and rushing straight to the net, and it's one of the things that makes pickleball feel different from other sports.

<Loop clip="two-bounce-legal" verdict="ok" caption="The serve bounces, the return bounces, and the first volley comes after the third shot." />

For more examples and the two most common faults, see [the two-bounce rule](/learn/two-bounce-rule).

## No volleys in the kitchen

The kitchen, the 7 feet (2.13 m) on each side of the net, is where you can't volley. If your feet are in the kitchen or on the kitchen line and you hit the ball before it bounces, that's a fault. It's also a fault if your momentum carries you into the kitchen after a volley. Once the ball has bounced, though, you can step into the kitchen and play it whenever you like.

<Loop clip="kitchen-inside" verdict="fault" caption="Volleying with a foot inside the kitchen. That team loses the rally." />

When you can go into the kitchen, and whether touching the line counts, are covered in [kitchen rules](/learn/kitchen-rule).

## Scoring: only the serving team scores

Most games use side-out scoring, which means **only the serving team can score a point**. The first team to 11 points with a 2-point lead wins. In doubles, both players on a team get to serve, and the serve passes to the other team (a side out) only after both of them have lost a rally. Before each serve you call three numbers, like 4-2-1, and every game starts at 0-0-2.

This part can feel confusing the first time. It's easier to follow the opening example in [pickleball scoring](/learn/scoring) one serve at a time. Some clubs use [rally scoring](/learn/rally-scoring), where every rally is worth a point, and if you're playing one on one, see [singles rules](/learn/singles-rules).

## How you lose a rally

A rally ends when someone commits a fault. These are the most common ones:

- Hitting the ball out of bounds, or not getting it over the net
- Letting the ball bounce twice on your side before you hit it back
- Getting hit by the ball, on your body or clothing, before it bounces
- Touching the net or the net post while the ball is still in play
- Breaking the serve, two-bounce or kitchen rules

When you're calling the lines, remember that **a ball on the line is in**, except a serve that lands on the kitchen line. A ball you couldn't see clearly is also in.

<Loop clip="fault-on-the-line" verdict="ok" caption="The ball lands on the sideline. It's in, so play goes on." />

The full list is in [common pickleball faults](/learn/faults).

## One rally from start to finish

Put the rules together and a rally usually goes like this:

1. The server calls the score and serves underhand into the diagonal service court.
2. The receiving team lets the serve bounce, hits it back, and moves up toward the kitchen line.
3. The serving team lets the return bounce, hits the third shot, and then works its way forward.
4. From the fourth shot on, both teams may volley, as long as their feet stay out of the kitchen when they do.
5. Play goes on until someone faults. If the serving team wins the rally, it scores a point. If the receiving team wins, the serve passes to the next server or to the other team.

The steps new players forget most are 2 and 3: the serve and the return always have to bounce. If you hear a word on court you don't know, look it up in the [pickleball glossary](/learn/glossary). What changes in the rules each year is in [rule changes](/learn/rule-changes).

<Open3D chapter="quiz" title="Test yourself" text="Watch rallies on the 3D court and decide whether each one is good or a fault. After each answer you'll see why." />
`,
  faq: [
    {
      q: "Is pickleball played as singles or doubles?",
      a: "Both. The rules are almost the same, and doubles is the most common way to play. In singles, the score is called with two numbers instead of three, and the server serves from the right or the left depending on their own score.",
    },
    {
      q: "How big is a pickleball court?",
      a: "A pickleball court is 44 feet long and 20 feet wide (about 13.4 m by 6.1 m), the size of a badminton doubles court. The net is 36 inches (about 91 cm) high at the sidelines and 34 inches (about 86 cm) in the middle.",
    },
    {
      q: "How many points do you need to win a game of pickleball?",
      a: "Most pickleball games are played to 11 points, and you have to win by 2. Some events play games to 15 or 21 points instead.",
    },
    {
      q: "Can you volley in pickleball?",
      a: "Yes. You can volley in pickleball once the ball has bounced once on each side (the two-bounce rule), and as long as your feet are not touching the kitchen or the kitchen line when you hit it.",
    },
    {
      q: "What are the official pickleball rules based on?",
      a: "This guide follows the USA Pickleball 2026 rulebook, plus the changes that take effect on January 1, 2027. The basics of play are the same in both. Most clubs and tournaments use these rules, but some events add their own local rules on top of them.",
    },
  ],
};
