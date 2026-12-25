import type { ArticleText } from "@/lib/learn";

/**
 * Pickleball serve rules, the English edition. Rewritten for English readers from the
 * Traditional Chinese original (zh.ts), not translated line by line. Same clips and
 * 3D links; keep backticks and dollar-brace out of the MDX body.
 */
export const SERVE_RULES_EN: ArticleText = {
  title: "Pickleball serve rules 2027: feet, lines and the net",
  description:
    "Pickleball serve rules for 2027: serve underhand from behind the baseline, diagonally past the kitchen. See line calls, net serves and what's new, in 3D.",
  body: `
The pickleball serve rules come down to four things: **stand behind the baseline**, **hit the ball underhand**, **send it to the diagonally opposite service court**, and **clear the kitchen**. You get one serve per turn, with no second serve. A serve that clips the net and lands in the correct service court is in play, so there is no let and no replay.

<Open3D title="See where the serve lands on a 3D court" text="Switch between a good serve, one on the baseline, one in the kitchen, one on the kitchen line and one in the wrong court, and see how each is called." />

## Where to stand when you serve

When you hit the serve, at least one foot has to be on the ground behind the baseline. Neither foot may touch the baseline or the court, and neither may be outside the imaginary extensions of the sideline and the centerline. Put simply, you serve from behind the baseline on your own half of the court. Step on the baseline and it's a fault.

The other three players have much more freedom. Your partner and both players on the receiving team can stand anywhere on their own side, in the court or outside it.

Which side you serve from depends on the score and on whose turn it is. Each time your team gets the serve, the player standing on the right serves first. After you win a point, you and your partner switch sides. The full order is in [how pickleball scoring works](/learn/scoring).

## Where the serve has to land

The serve has to go to the **diagonally opposite** service court, and it must clear the other team's kitchen, the non-volley zone that covers the 7 feet (2.13 meters) in front of the net. Clipping the net is fine, as long as the ball ends up in the right service court.

<Loop clip="serve-in" verdict="ok" caption="Served from the right side to the diagonal service court, landing past the kitchen: a good serve." />

Lines are where most people get confused. In pickleball, a ball that touches a line is in, and that holds for the serve too: landing on the baseline, a sideline or the centerline is good. The one exception is the **kitchen line**. The kitchen line counts as part of the kitchen, so a serve that lands on it has landed in the kitchen, and that's a fault.

<Compare>
  <Loop clip="serve-baseline" verdict="ok" caption="On the baseline: good serve." />
  <Loop clip="serve-kitchen-line" verdict="fault" caption="On the kitchen line: fault." />
</Compare>

Here are the common landing spots and how each is called:

| Where the serve lands | Call |
|---|---|
| Inside the diagonal service court | In |
| On the baseline, a sideline or the centerline | In |
| Clips the net, then lands in the diagonal service court | In, keep playing |
| In the kitchen, or on the kitchen line | Fault |
| In the service court straight across the net | Fault |
| Out of bounds, or doesn't clear the net | Fault |

<Compare>
  <Loop clip="serve-kitchen" verdict="fault" caption="Too short, landing in the kitchen: fault." />
  <Loop clip="serve-wrong-court" verdict="fault" caption="Served straight ahead instead of diagonally: fault." />
</Compare>

## Volley serve vs. drop serve

There are two legal ways to serve. In a **volley serve** you hit the ball out of the air without letting it bounce. In a **drop serve** you let the ball bounce first and then hit it. Both are allowed in a match, and you can choose either one every time you serve.

The volley serve has more rules. At the moment you hit the ball, all three of these must be true:

- Your paddle is clearly moving in an upward arc
- The highest part of the paddle head is clearly not above your wrist
- You make contact clearly below the waist

In 2026, the rules added the word "clearly" to all three, and the 2027 edition keeps it. Your motion should be obviously legal at a glance. A serve that sits in the gray zone, one that looks like it's turning into a sidearm swing, is more likely to be called a fault in a refereed match.

The drop serve is much simpler. Just let go of the ball and let it fall on its own, without throwing it down or tossing it up, then hit it after it bounces. The swing direction and contact height rules above don't apply, which is why many beginners find the drop serve easier to learn.

With either serve, you can't put spin on the ball with your hand or paddle when you release it. Spin from the paddle at the moment of contact is allowed, and the rules spell this out.

## Net serves, one serve per turn and calling the score

A serve that touched the net used to be replayed as a let, but that rule was dropped in 2021. Now a serve that clips the net and lands in the correct service court is good, and the receiving team has to play it. It's only a fault if it lands in the wrong place or doesn't make it over. Note that this applies to the net itself. A serve that hits the net post is a fault.

Each time it's your turn to serve, you get one try. There is no second serve like in tennis. Before you serve, call the score, then serve within 10 seconds of calling it.

Two small things change here on January 1, 2027. The first is **serving without calling the score**. If someone stops play before the return is hit, the score is called and the serve is replayed. Stop play after the return has been hit, and the fault is on whoever stopped it. If nobody stops play, the result of the rally stands. The second is **taking longer than 10 seconds to serve**. In matches with a referee, the first time now gets a verbal warning instead of an immediate fault.

A service fault doesn't cost the serving team a point. Instead, the serve passes to your partner or to the other team, which is covered in full in [pickleball scoring](/learn/scoring).

## Common serve mistakes beginners make

### Stepping on the baseline

Plenty of players step forward without thinking as they serve, and their toes land on the baseline. Try starting a little farther back so your weight has room to move forward.

### Serving short, into the kitchen or onto the kitchen line

Beginners often worry about hitting long, so they ease off, and the ball drops into the kitchen. A deep serve that lands near the baseline is better. It's harder for the other team to return with a strong shot, and it keeps you well away from the kitchen line.

### Rushing forward after the serve

The return of serve has to bounce before you can hit it, so stay near the baseline after you serve, and only move up after the third shot. That's the [two-bounce rule](/learn/two-bounce-rule).

<Open3D demo="kitchenLine" clip="serve-kitchen-line" title="Make the call yourself" text="On the 3D court, switch between a good serve, the baseline, the kitchen line, the wrong court, out of bounds and the net, and pause at the moment the ball lands." />
`,
  faq: [
    {
      q: "Is a pickleball serve that hits the net a let?",
      a: "No. The let rule on serves was removed in 2021. A serve that clips the net and lands in the diagonally opposite service court is good, and play continues. It's only a fault if it lands in the wrong place or doesn't clear the net.",
    },
    {
      q: "Can a pickleball serve land on the line?",
      a: "Yes, a serve that lands on the baseline, a sideline or the centerline is in. A serve that lands on the kitchen line is a fault, because the kitchen line is part of the kitchen and the serve has to clear the kitchen.",
    },
    {
      q: "Can you serve overhand in pickleball?",
      a: "No. A volley serve must be hit with an upward arc, with the paddle head no higher than your wrist, and with contact below the waist. A drop serve, where you let the ball bounce before hitting it, has no limits on swing direction or contact height.",
    },
    {
      q: "How many serves do you get in pickleball?",
      a: "One per turn. There is no second serve. A service fault doesn't lose a point; the serve passes to your partner or to the other team. The team that serves first in each game gets only one server for that first turn.",
    },
    {
      q: "Can you put spin on a pickleball serve?",
      a: "Not on the release. You can't spin the ball with your hand or paddle as you let go of it, but the paddle may put spin on the ball at the moment of contact. The rules state this clearly.",
    },
  ],
};
