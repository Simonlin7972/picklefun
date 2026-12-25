import type { ArticleText } from "@/lib/learn";

/** "Pickleball singles rules", the English edition, rewritten from zh.ts. MDX: no backticks, dollar-brace or curly braces. */
export const SINGLES_RULES_EN: ArticleText = {
  title: "Pickleball singles rules: scoring, serving and positions",
  description:
    "Pickleball singles rules: same court as doubles, two numbers in the score, no second server. Serve from the right on even scores and from the left on odd.",
  body: `
Pickleball singles rules are almost the same as doubles. The court is the same size, you serve the same way, and the two-bounce rule and the kitchen still apply. Only three things are different: **you call two numbers instead of three**, **losing one rally sends the serve straight to your opponent**, and **your own score tells you which side to serve from**.

It's easy to remember: **even score, serve from the right. Odd score, serve from the left.** If you already play doubles, the example below is probably all you need before your first game.

<Open3D title="See singles serves on the 3D court" text="Switch between serving from the right and from the left, and see which service court the ball has to land in." />

## Singles vs. doubles: what's different

| | Singles | Doubles |
|---|---|---|
| Court size | 20 × 44 feet (about 6.1 × 13.4 m) | Same |
| Score call | Two numbers, like 4-2 | Three numbers, like 4-2-1 |
| Starting score | 0-0 | 0-0-2 |
| Servers | One per turn. Lose the rally and it's a side out | Both partners have to lose a rally before the side out |
| Which side to serve from | Depends on your own score: even right, odd left | After a point, the partners switch sides and the same player keeps serving |
| How to win | First to 11, win by 2 | Same |

Unlike tennis and badminton, pickleball doesn't have a narrower court for singles. One player covers the same area that two players share in doubles, which is why singles is more tiring. For the details, see [court dimensions](/learn/court-dimensions).

## Which side to serve from: even right, odd left

In singles, look at **the server's own score**. On an even score (0, 2, 4), serve from the right. On an odd score (1, 3, 5), serve from the left. Either way, the ball still goes diagonally into the opposite service court, and it has to clear the kitchen.

<Compare>
  <Loop clip="serve-in" verdict="ok" caption="Your score is even: serve from the right, diagonally." />
  <Loop clip="serve-in-left" verdict="ok" caption="Your score is odd: serve from the left, diagonally." />
</Compare>

### Where the receiver stands

The receiver doesn't need to think about their own score. Just stand diagonally across from the server. If they serve from their right, you stand on your right. If they serve from their left, you stand on your left.

## How scoring works in singles

Most singles games use side-out scoring too, so **only the server can score**. If the server wins the rally, they get 1 point, move to the other side and serve again. If they lose, no point is lost, but the serve goes straight to the opponent. There's no second server.

Call the server's score first, then the opponent's. Here's how the start of a game might go:

| Score called | Who serves, and from where | What happens | Next serve |
|---|---|---|---|
| 0-0 | Jake, right side | Jake wins and scores 1 | Jake calls 1-0 and serves from the left |
| 1-0 | Jake, left side | Jake loses, side out | Emma calls 0-1 and serves from the right |
| 0-1 | Emma, right side | Emma wins and scores 1 | Emma calls 1-1 and serves from the left |
| 1-1 | Emma, left side | Emma loses, side out | Jake calls 1-1 and serves from the left |

The last row is the one that trips people up. When the serve comes back to Jake, his score is 1, which is odd, so he serves from the left. A side out doesn't mean you start again from the right.

Some singles events use [rally scoring](/learn/rally-scoring), where every rally is worth a point. The same idea applies: even right, odd left.

## Rules that are the same as doubles

### The two-bounce rule

The serve has to bounce before it's returned, and the return has to bounce before the server hits it. After one bounce on each side, you can volley. It's exactly the same as in doubles. See the [two-bounce rule](/learn/two-bounce-rule).

### The kitchen rule

You can't volley with your feet in the kitchen or on the kitchen line. Once the ball has bounced, you can step in and hit it. The details are in [kitchen rules](/learn/kitchen-rule).

## Tips for your first singles game

### Hit your serves and returns deep

There's a lot of open court in singles. Put the ball near the baseline and your opponent has to run farther, while you get a little more time to set up. So rather than hitting harder, you might practice hitting deeper first.

### Move back to the middle after each shot

It's easy to hit a shot and stand there watching it, but that leaves the other half of your court wide open. Get in the habit of drifting back toward the middle, then see where your opponent is going to hit.

### Move up after you return the serve

Once the receiver has hit the return, the two-bounce rule no longer holds them back. If your return is deep enough, use that time to move up behind the kitchen line. The server still has to let the return bounce, so it's safer for them to stay near the baseline.

If you'd rather not track the score and positions yourself, try the [PickleFun score keeper](/score). Choose singles at the start, tap who won each rally, and it tells you what score to call next and which side to serve from.

<Open3D chapter="bounce" demo="legal" clip="two-bounce-legal" title="Watch how a rally starts" text="On the 3D court, the serve and the return each bounce once, and the first volley comes after the third shot. You can pause it or slow it down." />
`,
  faq: [
    {
      q: "Is a pickleball singles court smaller than a doubles court?",
      a: "No. Singles and doubles use the same court, 20 × 44 feet (about 6.1 × 13.4 m). There are no separate singles sidelines like in tennis or badminton.",
    },
    {
      q: "How do you call the score in singles pickleball?",
      a: "Call two numbers: the server's score, then the opponent's score. A game starts at 0-0. There's no third number like in doubles.",
    },
    {
      q: "Which side do you serve from in singles pickleball?",
      a: "Look at the server's own score. Serve from the right when it's even (0, 2, 4) and from the left when it's odd (1, 3, 5). The receiver stands diagonally across.",
    },
    {
      q: "What happens if you miss your serve in singles?",
      a: "You don't lose a point, but the serve goes straight to your opponent, because there's no second server in singles.",
    },
    {
      q: "Does the two-bounce rule apply in singles pickleball?",
      a: "Yes. The serve and the return both have to bounce before they're hit. After one bounce on each side, either player can volley, the same as in doubles.",
    },
  ],
};
