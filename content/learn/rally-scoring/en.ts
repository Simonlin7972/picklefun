import type { ArticleText } from "@/lib/learn";

/** "Rally scoring in pickleball", the English edition, rewritten from zh.ts. MDX: no backticks, dollar-brace or curly braces. */
export const RALLY_SCORING_EN: ArticleText = {
  title: "Pickleball rally scoring: how points and serves work",
  description:
    "In pickleball rally scoring, whoever wins the rally gets a point, no matter who served. See how it compares with side-out scoring and how the serve rotates.",
  body: `
**Rally scoring** in pickleball means that **whoever wins the rally gets 1 point, no matter who served**. Some people call it rally point scoring. The big difference from side-out scoring, which most games use, is that the receiving team can score too.

Because someone scores on every rally, it's easier to predict how long a game will take. That's why some tournaments use it, and some clubs with a lot of people waiting to rotate in. In doubles, the score call, the serving order and the positions change a little as well, and that's the part people tend to mix up.

<Open3D title="Get to know side-out scoring first" text="On the 3D court, watch how the serving team scores, how server 2 takes over, and how a side out works. Rally scoring is much easier to follow after that." />

## Rally scoring vs. side-out scoring

| | Side-out scoring | Rally scoring |
|---|---|---|
| Who can score | Only the serving team | Whoever wins the rally |
| Score call in doubles | Three numbers, like 4-2-1 | Two numbers, like 4-2 |
| Starting score in doubles | 0-0-2 | 0-0 |
| Servers per turn | Two (only one in the first turn of the game) | One. Lose the rally and the serve changes teams |
| Points in a game | Usually 11 | 11, 15 or 21, depending on the event |
| How to win | Win by 2 | Win by 2 |

If you show up at a court and nobody says otherwise, you'll most likely be playing side-out scoring. The score call and rotation for that are in [how to keep score](/learn/scoring).

## Serving order in doubles

With rally scoring, **there's no server 2 in doubles**. Each time a team gets the serve, only one player serves, and when they lose a rally, the serve goes to the other team. It works like this:

- The serving team wins the rally: they get 1 point, the partners switch sides, and the same player keeps serving.
- The receiving team wins the rally: **the receiving team gets 1 point**, and it's now their serve.
- After the serve changes hands, the new serving team lines up according to its new score, and **the player on the right** serves.

### How to know which side you belong on

It works the same way as in side-out scoring. Each team remembers **who started the game on the right**. When your team's score is even, that player is on the right. When it's odd, they're on the left. Their partner takes the other side.

What's different is that the receiving team also scores when it wins a rally. So at the moment you win the serve back, your score changes, and your positions change with it. That's the part first-timers forget most.

## An example, rally by rally

Say Jake starts on the right for the red team, with Ben as his partner. Emma starts on the right for the blue team, with Mia as her partner. Red serves first:

| Score called | Server | What happens | New score and positions |
|---|---|---|---|
| 0-0 | Jake (red), right side | Red wins | Red 1, Blue 0. Red switches sides |
| 1-0 | Jake (red), left side | Blue wins | Red 1, Blue 1. Blue's score is odd, so Emma is on the left and Mia is on the right |
| 1-1 | Mia (blue), right side | Blue wins | Red 1, Blue 2. Blue switches sides |
| 2-1 | Mia (blue), left side | Red wins | Red 2, Blue 2. Red's score is even, so Jake is back on the right |
| 2-2 | Jake (red), right side | Play continues | |

The second row is the situation from the last section. Blue wins the serve back and scores 1 point at the same time, so the player on the right, who serves first, is now Mia, not Emma, who started the game there.

## How the last point is won

Under the 2025 rules, the game-winning point could only be scored on your own serve. Scores would often get stuck one point from the end while the serve went back and forth. Since 2026, **the receiving team can win the final point too**. Win that rally with a 2-point lead and the game is over.

Some clubs and leagues still play the old way, where you have to be serving to win the last point, so it's best to ask before you start.

## When rally scoring is used

In the USA Pickleball rules, it's still a **provisional option** in 2027. Events can choose whether to use it, but doubles in double-elimination brackets and the national championships still use side-out scoring.

For everyday players, you're most likely to run into it in these situations:

- There aren't many courts and there are a lot of people, and you want every game to take about the same time.
- A team event or round robin has to stay on schedule all day.
- New players find the three-number score too complicated.

The downside is probably that it's harder to come back from behind. A missed serve hands the other team a point, so a reliable [serve](/learn/serve-rules) matters even more.

## Rally scoring in singles

Singles is even simpler. Whoever wins the rally gets 1 point and serves next. The server serves from the right when their own score is even and from the left when it's odd, the same idea as in [singles rules](/learn/singles-rules).

One note: the [PickleFun score keeper](/score) currently uses side-out scoring and can't be switched to rally scoring yet. For now, you'll have to keep track of a rally scoring game yourself.

<Open3D demo="servers" clip="score-second-server" title="Watch how two servers take turns" text="Side-out scoring has server 1 and server 2. Rally scoring has just one server per turn. See it once on the 3D court and you won't mix them up." />
`,
  faq: [
    {
      q: "What is the difference between rally scoring and side-out scoring?",
      a: "In side-out scoring, only the serving team can score. In rally scoring, whoever wins the rally scores. Rally scoring in doubles also uses a two-number score call and only one server per turn.",
    },
    {
      q: "How many numbers do you call in rally scoring?",
      a: "Two: the serving team's score, then the receiving team's score. There's only one server per turn, so there's no need for a third number.",
    },
    {
      q: "What score do you play to in pickleball rally scoring?",
      a: "It depends on the event. Games to 11, 15 or 21 are common, and you usually have to win by 2.",
    },
    {
      q: "Can the receiving team win the last point in rally scoring?",
      a: "Yes, under the USA Pickleball rules since 2026. If the receiving team wins that rally, it wins the game. Some leagues and clubs still require you to be serving to win the last point.",
    },
    {
      q: "Which scoring system should we use for casual games?",
      a: "Most courts and clubs use side-out scoring. If you have a big group and want to keep games to a similar length, you could agree to use rally scoring before you start.",
    },
  ],
};
