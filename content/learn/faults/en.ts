import type { ArticleText } from "@/lib/learn";

/**
 * "Pickleball faults", the English edition. Rewritten for English readers from the
 * Traditional Chinese original (zh.ts), with the same clips and 3D links.
 * The body is MDX: keep backticks, dollar-brace and curly braces out of it.
 */
export const FAULTS_EN: ArticleText = {
  title: "Pickleball faults: line calls, double bounces and body hits",
  description:
    "Pickleball faults explained: why a ball on the line is in, who loses when the ball hits you, double bounces, net faults, and the 2027 rules on who calls a fault.",
  body: `
A **fault** in pickleball is any mistake that ends the rally, and the side that commits it loses the rally. The most common faults are hitting the ball out, letting it bounce twice on your side, touching the net, and getting hit by the ball before it bounces. A ball that touches any line is in, with one exception: a serve that lands on the kitchen line is a fault.

<Open3D title="See the common calls on a 3D court" text="Switch between a ball on the line, a double bounce and an out ball you should let go, and pause at the moment it lands." />

What happens after a fault depends on who made it. If the receiving side faults, the serving side wins a point. If the serving side faults, nobody scores and the serve passes to the partner or goes to the other team (a side out). The [scoring guide](/learn/scoring) walks through it.

Most faults fall into three groups:

- **Where the ball lands:** out, or on the line (which is in).
- **What the ball touches:** a player's body, the net, the net post, the ceiling.
- **Breaking a specific rule:** the serve, the two-bounce rule, the kitchen.

Let's start with the one that causes the most arguments on the court, the line call.

## A ball on the line is in

In pickleball, **a ball that touches the line is in**. That goes for the baseline, the sidelines, the centerline and the kitchen line. The only exception is the serve: a serve has to clear the kitchen, so a serve that lands on the kitchen line is a fault.

<Loop clip="fault-on-the-line" verdict="ok" caption="The ball looks like it's going out, but it lands on the sideline. It's in, so play on." />

### Who makes the line call, and how

When there's no referee, **the players on the side where the ball lands make the call**. A few principles apply:

- Only call a ball out if you clearly saw a gap between the ball and the line. If you aren't sure, it's in.
- In doubles, if one partner says out and the other says in, the ball is in.
- Call it out right away, by voice or hand signal. You can't wait to see whether your partner gets to it before deciding.
- The players on the court make the call. Don't leave it to the people watching.

There's also a time limit on out calls. If you hit the ball back, you need to call it out before your opponent hits it, or before the rally ends. Otherwise play continues. If you didn't hit it back, a prompt call still counts even if it comes out after the rally is over. And if you really couldn't see it and want to ask your opponents to make the call, from 2027 you have to ask before the score is called for the next serve.

## Hitting it out or into the net

This is the simplest fault of all. The ball lands outside the court, or hits the net and drops back on your side, and the rally is over. The same goes for serves.

<Compare>
  <Loop clip="serve-out" verdict="fault" caption="The serve lands outside the sideline: fault." />
  <Loop clip="serve-net" verdict="fault" caption="The serve hits the net and doesn't make it over: fault." />
</Compare>

## If the ball hits you, it's your fault

A lot of players think a ball that was clearly going out doesn't count if it hits them. It does. If the ball touches a player's body, clothing, or anything they're wearing or carrying, that player faults, and it counts **even before the ball bounces**. This is true even if they're standing outside the court and the ball was obviously going out. A paddle or hat that has already dropped on your side of the court is different: if the ball hits it, play continues.

So when a ball is clearly sailing long or wide, the smart move is to step aside and let it land out. That rally is yours.

<Loop clip="fault-let-it-go" verdict="ok" caption="The ball is sailing past the baseline. Step aside, don't touch it, and you win the rally when it lands out." />

The one exception is your paddle hand. If the ball hits the hand holding the paddle, anywhere below the wrist, it's treated as if the paddle hit the ball, so as long as it happened during a normal shot, play continues.

## Double bounce: the ball bounces twice on your side

Once the ball bounces on your side, you have to hit it back before it bounces a second time. Two bounces and you lose the rally. This is not the same thing as the [two-bounce rule](/learn/two-bounce-rule), which is about the ball bouncing once on each side at the start of a rally, not twice on one side.

<Loop clip="fault-double-bounce" verdict="fault" caption="The opponent hits it short, and the ball bounces twice on this side before the player gets there. Rally lost." />

## Net faults, the net post and reaching over

### Touching the net during a rally

While the rally is still live, touching the net or the net post with your body, clothing or paddle is a fault. A lot of players brush the net on their follow-through after a shot. But as long as your opponent still has a chance to hit the ball back, the rally isn't over, and touching the net is still a fault.

### The ball hits the net post

If your shot hits the net post before it lands, that's your fault: the net post sits outside the court, so it counts as out, not as part of the net. A different case is easy to mix up with this one: if the ball clears the net, bounces in your opponent's court, and only then hits the post because of spin or wind, your opponent failed to return it, and you win the rally.

### Your swing crosses over the net

Normally you have to wait for the ball to come over the net to your side before you hit it. But if you hit the ball on your side, your follow-through can carry your paddle over the net, as long as you don't touch the net. There's one more case. If the ball bounces on your side and then spin or wind carries it back over the net, you can reach over and hit it. The 2027 rules spell out that your opponent can't get in your way when you do.

### A shot around the net post is good

The ball doesn't have to go over the net. A shot that goes around the outside of the net post and lands in your opponent's court is good, and it doesn't need to be higher than the net.

## Double hits: touching the ball twice in one swing

The rules state that **one player touching the ball more than once during a single, continuous swing in one direction** is legal. But if the swing stops, changes direction, or both partners touch the ball, it's a fault.

## The ball hits the ceiling or another object

When you play indoors, if your shot hits the ceiling, a light or any other fixed object before it lands in your opponent's court, the player who hit it faults.

## Faults that break a specific rule

Beyond everything above, three rules catch new players more than any others. Each one has its own guide:

| Rule | Common faults | Read more |
|---|---|---|
| Serve | Stepping on the baseline, serving into the kitchen or onto the kitchen line, serving to the wrong service court | [Serve rules](/learn/serve-rules) |
| Two-bounce rule | Hitting the serve or the return before it bounces | [Two-bounce rule](/learn/two-bounce-rule) |
| Kitchen | Volleying with a foot in the kitchen, or your momentum carrying you into the kitchen after a volley | [Kitchen rule](/learn/kitchen-rule) |

The kitchen, also called the non-volley zone (NVZ), is the area that runs 7 feet (2.13 meters) back from the net on each side.

<Compare>
  <Loop clip="two-bounce-fault" verdict="fault" caption="Two-bounce rule: volleying the return before it bounces." />
  <Loop clip="kitchen-momentum" verdict="fault" caption="Kitchen: momentum carries the player in after a volley." />
</Compare>

## Who calls a fault, and when

Most games don't have a referee, so players call the faults themselves. This is also where the 2027 rules changed the most:

- **Faults by you or your partner:** you have to call them. The old wording said you should, and the 2027 rules say you must.
- **Opponents volleying from the kitchen or stepping on the line when they serve:** you can call these when there's no referee.
- **The deadline:** a fault has to be called **before the score is called for the next serve**. Once someone starts calling the score, the last rally can't be changed.

If the two teams disagree about a kitchen fault or a foot fault on the serve, the rules say to **replay the rally**. If two partners disagree with each other, the call goes in their opponents' favor. For any other fault, you can mention it once the rally is over, but the player who may have committed it makes the final decision. Most people are out there to have fun, after all.

<Open3D demo="double" clip="fault-double-bounce" title="Now you make the call" text="Pause and slow it down on the 3D court, and check from any angle whether the ball touched the line and how many times it bounced on one side." />
`,
  faq: [
    {
      q: "Is the line in or out in pickleball?",
      a: "A ball that touches any line is in. That includes the baseline, sidelines, centerline and kitchen line. The only exception is the serve: a serve that lands on the kitchen line is a fault.",
    },
    {
      q: "What happens if the ball hits you in pickleball?",
      a: "If the ball touches your body, clothing, or anything you're wearing or carrying, you fault and lose the rally, even if it hasn't bounced yet. That's true even if you're standing outside the court and the ball was going out, so let out balls drop instead of touching them.",
    },
    {
      q: "Is it a fault if the ball hits your paddle hand?",
      a: "No. If the ball hits the hand holding your paddle anywhere below the wrist, it's treated as if the paddle hit the ball. As long as it happened during a normal shot, play continues.",
    },
    {
      q: "What if you can't tell whether a pickleball was in or out?",
      a: "Call it in. You can only call a ball out if you clearly saw a gap between the ball and the line. In doubles, if you and your partner disagree on the call, the ball is in.",
    },
    {
      q: "Can your paddle go over the net in pickleball?",
      a: "Yes, if you hit the ball on your side of the net, your follow-through can carry your paddle over the net, as long as you don't touch the net. What you can't do is reach over to the other side to hit the ball before it has crossed the net.",
    },
  ],
};
