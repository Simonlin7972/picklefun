import type { ArticleText } from "@/lib/learn";

/**
 * "How to keep score in pickleball", the English edition. Rewritten for English readers
 * from the Traditional Chinese original (zh.ts), not translated line by line. MDX: no
 * backticks, dollar-brace or curly braces (see two-bounce-rule/zh.ts).
 */
export const SCORING_EN: ArticleText = {
  title: "How to keep score in pickleball: what 4-2-1 and 0-0-2 mean",
  description:
    "How to keep score in pickleball: only the serving team scores, games go to 11 win by 2, and doubles calls three numbers. See it in 3D, with the 2027 changes.",
  body: `
Most pickleball games use **side-out scoring**: **only the serving team can score a point**, and a game usually goes to **11, win by 2**. In doubles, the server calls **three numbers** before every serve, like 4-2-1: the serving team's score, the receiving team's score, and whether server 1 or server 2 is serving.

If you heard someone call "4-2-1" on your first day and had no idea what it meant, you're not alone. Once you know what each number stands for and how the serve rotates, keeping score is much simpler than it sounds.

<Open3D title="Watch a simulated game on the 3D court" text="After every rally the scoreboard and the players' positions update, so you can see how the score, the server and the side switches move together." />

## How to call the score in doubles

The order of the three numbers never changes:

| Position | What it means | In "4-2-1" |
|---|---|---|
| First number | The serving team's score | The serving team has 4 |
| Second number | The receiving team's score | The receiving team has 2 |
| Third number | Which server on the serving team | Server 1 is serving |

So "4-2-1" means the serving team has 4 points, the other team has 2, and the serving team's first server is up. The serving team's score **always comes first**, so when the serve changes hands, the first two numbers flip. A 4-2 game becomes 2-4 when the other team serves.

Calling the score is the server's job. Say it out loud before every serve, then serve within 10 seconds of calling it. For the serve itself, see [serve rules](/learn/serve-rules).

## How the serve rotates: server 1, server 2 and side out

In doubles, both players on a team get to serve. When your team gets the serve, the player standing on the right serves first. That player is **server 1** for this turn. From there:

- Server 1 wins the rally: your team scores 1 point, server 1 switches sides with their partner and keeps serving.
- Server 1 loses the rally: no point is lost. The partner becomes **server 2** and serves from wherever they're standing.
- Server 2 wins the rally: your team scores 1 point, server 2 switches sides with their partner and keeps serving.
- Server 2 loses the rally too: the serve goes to the other team. This is called a **side out**.

In other words, a team keeps serving as long as it keeps winning. The serve only passes to the other side after both partners have lost a rally.

<Compare>
  <Loop clip="score-point" caption="The serving team wins the rally: 1 point, the partners switch sides, and the same player keeps serving." />
  <Loop clip="score-second-server" caption="Server 1 loses the rally: nobody switches sides. The partner becomes server 2 and serves from where they are." />
</Compare>

## Why doubles starts at 0-0-2

Under that rotation, each team gets two servers per turn. If the team that serves first also got two servers in its first turn, it would have a small head start. So in the first turn of every game, the team that serves first gets **only one server**. To keep the call consistent, that player is treated as server 2, and the game starts with "0-0-2." Once that server loses a rally, it's a side out, and from then on both teams rotate through server 1 and server 2 as usual.

<Loop clip="score-side-out" caption="The team that serves first loses a rally. It only has one server in that turn, so the serve goes straight to the other team." />

Here's how the opening of a game plays out:

| Score called before the rally | What happens | Next score called |
|---|---|---|
| 0-0-2 | Serving team wins, scores 1, server switches sides | 1-0-2 |
| 1-0-2 | Serving team loses. Only one server at the start, so side out | 0-1-1 |
| 0-1-1 | Serving team wins, scores 1, server switches sides | 1-1-1 |
| 1-1-1 | Serving team loses, server 2 takes over | 1-1-2 |
| 1-1-2 | Serving team loses, side out | 1-1-1 |

<CallPractice />

## Where to stand: even score on the right, odd on the left

Because the server switches sides with their partner after every point, it's easy to lose track of who belongs where. There's a simple check: look at the player who **started the game on the right** for each team. When that team's score is even (0, 2, 4...), that player should be on the right, in the even court. When the score is odd (1, 3, 5...), they should be on the left, in the odd court.

The receiving team never switches sides when points are won or lost. Only the serving team switches, and only when it scores. If the score and the positions don't match, someone is standing in the wrong spot. Fix it before the next serve.

What if it's the other team that has the wrong server, or someone in the wrong spot? From January 1, 2027, you have to stop play **before the return of serve is hit**. Stop it after that and the fault is on you. So if something looks off, it's best to ask before the serve.

## How to keep score in singles

Singles also uses side-out scoring, and games go to 11, win by 2. With one player per side, a few things change:

- You call only two numbers, the server's score and the receiver's score. A game starts at "0-0."
- When the server loses a rally, it's a side out right away. There is no server 2.
- Serve from the right when your own score is even, and from the left when it's odd.

For a full example and where to stand, see [singles rules](/learn/singles-rules).

## Rally scoring

Some tournaments and clubs use **rally scoring** instead. A point is scored on every rally, no matter who served, so games move faster and are easier to schedule.

Under the USA Pickleball rules, rally scoring is still a **provisional option** in 2027, and each event decides whether to use it. Games are commonly played to 11, 15 or 21. Since 2026, **the receiving team can also win the final point**. The old rule said the game-winning point could only be scored on your own serve. Now, whoever wins that rally wins the game, even if they were receiving. The serving order and positions are a little different from side-out scoring, and [rally scoring](/learn/rally-scoring) walks through them.

## What happens if someone calls the wrong score

What happens next depends on **whether the return of serve has been hit**:

- If you notice the wrong score before the return of serve is hit, you can stop play, and the rally is replayed with the correct score.
- If you stop play to correct the score but it was actually called correctly, the player who stopped play commits a fault.
- If you stop play after the return of serve has been hit, the player who stopped play also commits a fault.
- If you only notice the mistake after the rally is over, the result of that rally stands. Correct the score before the next serve.

And if the server **forgets to call the score** and just serves? The 2027 rules now cover that too. Stop play before the return is hit, and the score gets called and the rally is replayed. Stop it after the return, and the player who stopped play commits a fault. If nobody stops play, the result of the rally stands. The other changes are in [2027 rule changes](/learn/rule-changes).

If you'd rather not do the math in your head on court, try the [PickleFun score keeper](/score). Tap which team won each rally, and it works out the score, the server and the positions for you.

<Open3D demo="servers" clip="score-second-server" title="Your turn to call the score" text="On the 3D court, switch between the start of a game, server 1 and server 2. After each rally, call the score yourself, then check it against the scoreboard." />
`,
  faq: [
    {
      q: "How many points do you need to win a game of pickleball?",
      a: "Most games are played to 11, and you have to win by 2. A game can end 11-9, but at 10-10 you keep playing until one team leads by 2, such as 12-10. Some events play games to 15 or 21 instead.",
    },
    {
      q: "Can the receiving team score in pickleball?",
      a: "Not under side-out scoring, which most games use. When the receiving team wins a rally, the serve passes to the other server on the serving team or goes to the receiving team as a side out, but no point is scored. Only under rally scoring does one team score on every rally.",
    },
    {
      q: "Why does pickleball doubles start at 0-0-2?",
      a: "So the team that serves first doesn't get an extra advantage. In the first turn of the game, that team gets only one server instead of two, and that player is called server 2 to keep the score call consistent. When they lose a rally, it's a side out.",
    },
    {
      q: "What does the third number in a pickleball score mean?",
      a: "In doubles, the third number tells you which server on the serving team is serving. 1 means the first server of this turn and 2 means the second. When server 2 also loses a rally, the serve goes to the other team.",
    },
    {
      q: "How do you keep score in singles pickleball?",
      a: "In singles you call only two numbers, the server's score and then the receiver's score, starting at 0-0. Serve from the right when your score is even and from the left when it's odd. If the server loses a rally, the serve goes straight to the opponent.",
    },
  ],
};
