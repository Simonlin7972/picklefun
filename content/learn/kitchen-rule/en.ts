import type { ArticleText } from "@/lib/learn";

/**
 * "Pickleball kitchen rule", the English edition. Rewritten for English readers from the
 * Traditional Chinese original (zh.ts), not translated line by line; same facts, same clips.
 * MDX: no backticks, dollar-brace or curly braces in it (see two-bounce-rule/zh.ts).
 */
export const KITCHEN_RULE_EN: ArticleText = {
  title: "Pickleball kitchen rule: step in anytime, just don't volley",
  description:
    "The pickleball kitchen rule explained: you can step into the non-volley zone anytime, you just can't volley there. 3D animations show line and momentum faults.",
  body: `
The pickleball **kitchen rule** is simple: you can stand in the kitchen any time you like, you just can't **volley** while you're touching it. The kitchen, officially the **non-volley zone (NVZ)**, is the area 7 feet (2.13 m) deep on each side of the net, and the kitchen line counts as part of it.

So the kitchen isn't off limits. Once the ball has bounced, you can walk in and play it. The only thing the rule forbids is hitting the ball out of the air while you're in there.

<Open3D title="See where your feet are on the 3D court" text="Switch between a volley from behind the line, a volley from inside the kitchen, momentum carrying you in, and stepping in after the bounce. Turn the court to check the feet yourself." />

## Where the kitchen is and how big it is

The kitchen runs 7 feet (2.13 m) back from the net and spans the full width of the court, 20 feet (6.1 m). There's one on each side of the net.

The line that marks it off is the **kitchen line**, and that line is part of the kitchen. Standing on the line is the same as standing in the kitchen.

## What counts as a kitchen fault

### The kitchen rule at a glance

| Situation | Call |
|---|---|
| Volley with both feet behind the kitchen line | Legal |
| Volley with your paddle reaching over the kitchen | Legal |
| Volley with a foot in the kitchen or on the line | Fault |
| Volley, then momentum carries you into the kitchen | Fault |
| Step into the kitchen after the ball bounces and hit it | Legal |

### Volleying with a foot in the kitchen

If any part of you is touching the kitchen or the kitchen line at the moment you volley, it's a fault. And it isn't just your feet. Anything you're wearing or holding counts too. If your paddle touches the kitchen surface, or your hat falls into the kitchen, that's a fault as well.

<Compare>
  <Loop clip="kitchen-behind" verdict="ok" caption="Both feet behind the kitchen line. Reaching over the kitchen with the paddle is fine." />
  <Loop clip="kitchen-inside" verdict="fault" caption="A foot in the kitchen during the volley. That loses the rally." />
</Compare>

What the rule looks at is **whether you, or something on you, touches the kitchen surface**, not where the paddle or the ball is. Standing behind the line and reaching out over the kitchen to volley is completely legal.

### Momentum carrying you in after a volley

This is the one people forget. Your feet were behind the line when you hit the volley, but you couldn't stop, and you stepped into the kitchen or onto the line afterward. That's still a fault, even if the ball has already bounced and the rally is over.

<Loop clip="kitchen-momentum" verdict="fault" caption="Feet behind the line for the volley, but momentum carries the player into the kitchen. Still a fault." />

Under the rules, a volley isn't finished until you've come to a stop and regained your balance. Anything that touches the kitchen before then counts. That includes your partner: if you bump into your partner during your volley and your partner is standing in the kitchen, it's a fault too.

### Volleying right after stepping out

Say you walked into the kitchen to get a short ball. Before you can volley again, **both feet have to be back outside the kitchen line**. Getting one foot out and volleying anyway still counts as volleying from the kitchen.

## When you can go into the kitchen

Any time you're not volleying, you can be in the kitchen. The most common case is a short ball dropped near the net: let it bounce, step in, hit it back, then get back behind the line. That's completely legal.

<Loop clip="kitchen-bounced" verdict="ok" caption="The ball bounces first, then the player steps into the kitchen to hit it. Legal." />

There's no limit on how long you can stay in the kitchen either. The catch is that while you're in there, you can't hit any ball that hasn't bounced yet. That's why most players step back behind the line after playing a short ball at the net and wait for the next shot there.

The 2027 rules also add a slightly funny one. While you're in the kitchen, you can't blow on a ball that's still in play, or fan it with your paddle or hat. Trying to change its path that way is a fault, even if it doesn't work. For the other changes, see [2027 rule changes](/learn/rule-changes).

## Why pickleball has a kitchen

Without a kitchen, everyone would crowd right up against the net and smash every ball that came over. Games would come down to who has the longer reach and the quicker hands.

With the kitchen, anyone who wants to volley has to stay 7 feet back from the net. If you keep the ball low and soft, your opponent can't attack it straight away. That's why pickleball has so many soft exchanges at the net, called [dinks](/learn/dink).

## Tips for staying out of trouble

### Set up just behind the kitchen line

When you're at the net waiting to volley, try keeping your toes a little behind the kitchen line. That small gap gives you room to stop, so leaning forward is less likely to put a foot on the line.

### Stop before you move after a volley

After a volley, get balanced first, then move sideways or back. Don't follow your swing forward. That alone will keep you clear of most momentum faults.

### The first two shots can't be volleyed anyway

Volleys have a timing rule as well as a position rule. The serve and the return each have to bounce before they're hit back, so the return of serve and the third shot can never be volleys. See the [two-bounce rule](/learn/two-bounce-rule) for the details.

<Open3D demo="momentum" clip="kitchen-momentum" title="Your turn: check the feet" text="Pause the 3D court at the moment of the volley and look from the side to see whether a foot touches the kitchen line." />
`,
  faq: [
    {
      q: "How big is the kitchen in pickleball?",
      a: "The kitchen, or non-volley zone, is 7 feet (2.13 m) deep on each side of the net and runs the full width of the court, 20 feet (6.1 m). The kitchen line counts as part of the kitchen.",
    },
    {
      q: "Can you step in the kitchen in pickleball?",
      a: "Yes. You can go into the kitchen any time you're not volleying, for example to hit a ball after it bounces. The only thing the rule forbids is volleying while you're touching the kitchen.",
    },
    {
      q: "Can you volley if your foot is on the kitchen line?",
      a: "No. The kitchen line is part of the kitchen, so volleying while your foot touches the line is a fault, the same as volleying with a foot inside the kitchen.",
    },
    {
      q: "Is it a fault if momentum carries you into the kitchen after the ball is dead?",
      a: "Yes. A volley isn't finished until you've stopped and regained your balance. If momentum from the volley carries you into the kitchen or onto the kitchen line before then, it's a fault, even if the ball has already bounced and the rally is over.",
    },
    {
      q: "Can your paddle go over the kitchen when you volley?",
      a: "Yes. The rule is about you, or anything you're wearing or holding, touching the kitchen surface. As long as your feet stay off the kitchen and the kitchen line, volleying with your paddle out over the kitchen is legal.",
    },
  ],
};
