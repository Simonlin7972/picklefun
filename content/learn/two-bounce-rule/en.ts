import type { ArticleText } from "@/lib/learn";

/**
 * "Two-bounce rule in pickleball", the English edition. Rewritten for English readers
 * from the Traditional Chinese original (zh.ts), not translated line by line; the facts,
 * clips and 3D links are the same.
 * The body is MDX: Markdown, plus <Loop>, <Compare> and <Open3D> (components/learn).
 * Keep backticks and dollar-brace out of it.
 */
export const TWO_BOUNCE_EN: ArticleText = {
  title: "Two-bounce rule in pickleball, explained with 3D animations",
  description:
    "The pickleball two-bounce rule: the serve and the return must each bounce before anyone volleys. See a legal rally and the two common faults in 3D animations.",
  body: `
The **two-bounce rule** in pickleball (also called the double-bounce rule) says the ball must bounce once on each side before anyone may volley. The receiving side has to let the serve bounce before returning it, and the serving side has to let the return bounce before hitting the third shot. After those two bounces, both sides can volley or let the ball bounce, in singles and doubles alike.

In other words, the first two shots of every rally, the serve and the return of serve, are always hit after a bounce. Once the third shot crosses the net, each side decides for itself whether to wait for the bounce or hit the ball out of the air.

<Open3D title="Watch the two-bounce rule on a 3D court" text="The serve bounces, the return bounces, and only after the third shot comes the first volley. Pause it, slow it down, or turn the court to any angle." />

## What is the two-bounce rule?

If you remember one thing, make it this: **one bounce on each side, then you can volley.** The clip below is the textbook start of a rally. The serve lands in the diagonal service court and bounces. The return comes back and bounces on the serving side. Only after the third shot does the first volley happen.

<Loop clip="two-bounce-legal" verdict="ok" caption="The serve bounces, the return bounces, and when the third shot comes over, the receiver volleys it from behind the kitchen line (green circle)." />

Broken down shot by shot, only the second and third shots are actually tied down by the rule:

| Shot | Who hits it | The rule |
|---|---|---|
| 1. Serve | Serving side | Hit underhand into the diagonal service court |
| 2. Return of serve | Receiving side | Must let the ball bounce first |
| 3. Third shot | Serving side | Must let the ball bounce first |
| 4 and after | Both sides | Volley it or let it bounce, your choice |

The two bounces are **one on each side**, not two on the same side. If the ball bounces twice on your side before you hit it, you lose the rally anyway. That is a different rule from the two-bounce rule.

## The two most common two-bounce faults

Nearly every two-bounce fault comes from the same thing: someone is in a hurry to get forward. Each side is held back for exactly one shot, so the faults come in two kinds. For every other way to lose a rally, see [pickleball faults](/learn/faults).

### Receiving side: hitting the serve before it bounces

If the receiver stands too far into the court, it is easy to reach out and block the serve on instinct. Hitting the serve before it bounces is a fault by the receiving side, and they lose the rally. The same is true if the serve touches a receiving player or their paddle before it bounces.

<Loop clip="two-bounce-receiver-fault" verdict="fault" caption="The receiver stands inside the court and hits the serve back before it bounces (red circle). The rally is lost." />

### Serving side: volleying the return before it bounces

This is the one beginners make most often. After serving, you feel you should get to the net, so you rush forward. The return arrives right in front of you and you volley it without thinking. But the ball had not bounced yet, so it is a fault by the serving side.

<Compare>
  <Loop clip="two-bounce-legal" verdict="ok" caption="The server stays near the baseline and lets the return bounce before hitting the third shot." />
  <Loop clip="two-bounce-fault" verdict="fault" caption="The server runs forward and volleys the return before it bounces (red circle)." />
</Compare>

## Why is there a two-bounce rule?

A pickleball court is small, and there is not much room in front of the net. Without this rule, the server could serve, run straight to the net and volley whatever came back. Whoever served would have a big edge, and most rallies would be over in two or three shots.

With the rule, the serving side has to stay back and wait for the return to bounce, while the receiving side can use that time to move up to the kitchen line. That evens things out. It is also why pickleball rallies tend to last longer, and why beginners and experienced players can enjoy playing together.

## How to play with the two-bounce rule

### When you serve: stay back after the serve

After you serve, a good habit is to stay near the baseline, let the return bounce, hit your third shot, and then work your way forward. Many players use a [third shot drop](/learn/third-shot-drop) here: a soft shot that lands in the opponents' kitchen and gives you time to get to the net. It is one of the signature shots of pickleball.

### When you return: move up after the return

The receiving side has to let the serve bounce, but once the return is hit, there are no more limits. So after you return, you can walk straight up to the kitchen line and wait at the net for the next ball. Just remember that you cannot volley while standing in the [kitchen](/learn/kitchen-rule), the non-volley zone (NVZ), and stepping on the kitchen line counts as being in it.

<Open3D demo="receiverFault" clip="two-bounce-receiver-fault" title="Now watch the faults up close" text="On the 3D court, switch between the legal rally, the receiver's fault and the server's fault. Pause at the moment of contact and check from any angle whether the ball really bounced." />
`,
  faq: [
    {
      q: "Does the two-bounce rule apply in singles?",
      a: "Yes. In singles and doubles alike, the receiver must let the serve bounce before hitting it, and the server must let the return bounce before hitting it. Once the ball has bounced once on each side, either side may volley.",
    },
    {
      q: "When can you start volleying in pickleball?",
      a: "Once the ball has bounced once on each side, after the serve and after the return, both sides may volley. You still cannot volley while standing in the kitchen, the non-volley zone that extends 7 feet (2.13 m) from each side of the net, and stepping on the kitchen line counts as being in it.",
    },
    {
      q: "What happens if you break the two-bounce rule?",
      a: "It is a fault, and the side that commits it loses the rally. If the receiving side faults, the serving side scores a point. If the serving side faults, under traditional side-out scoring the other side does not score, but the serve passes to the server's partner or over to the other side.",
    },
    {
      q: "What if the serve hits the receiver before it bounces?",
      a: "It is a fault by the receiving side, and the serving side scores a point. A serve that touches a receiving player, their clothing or their paddle before it bounces counts the same as hitting the ball before it bounces.",
    },
    {
      q: "Does the two-bounce rule mean the ball bounces twice on one side?",
      a: "No. The two bounces are one on each side: one after the serve and one after the return. If the ball bounces twice on your own side before you hit it, you simply lose the rally, which is a separate rule.",
    },
  ],
};
