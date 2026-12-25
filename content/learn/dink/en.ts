import type { ArticleText } from "@/lib/learn";

/** "What is a dink in pickleball", the English edition, rewritten from zh.ts. MDX: no backticks, dollar-brace or curly braces. */
export const DINK_EN: ArticleText = {
  title: "What is a dink in pickleball? How to hit and practice it",
  description:
    "A dink in pickleball is a soft shot from the kitchen line that lands in your opponent's kitchen. Learn the stance, swing, common mistakes and easy drills.",
  body: `
A **dink** in pickleball is a soft shot at the net. You stand near the kitchen line and **send the ball gently over the net so it lands in your opponent's kitchen**. The ball is low and soft, and your opponent can't volley from inside the kitchen, so they have to let it bounce and hit up on it. That means no smash.

The first time you watch pickleball, it can look strange. Why are four people standing at the net, gently pushing the ball back and forth, instead of hitting it hard? They're waiting. As soon as someone hits one too high, the other side attacks. Dinking looks gentle, but it's actually the tensest part of the game.

<Open3D title="Watch the dink on the 3D court" text="The camera follows behind the player. Slow it down to see the paddle face, the arm and the path of the ball." />

## Why dink at all?

Without the [kitchen](/learn/kitchen-rule), you could just smash everything at the net. But in pickleball you have to stay 7 feet (2.13 m) back to volley. As long as the ball is low once it crosses the net, your opponent has no angle to hit down on it.

And when all four players are at the kitchen line, hitting hard is actually risky. You're so close that your opponent only has to hold up a paddle to block it, and the ball comes right back at you fast. So players trade dinks until someone leaves a ball a little high, and then they put it away.

<Loop clip="dink-rally" verdict="ok" caption="Both sides are at the kitchen line, and the ball drops softly into the other side's kitchen. Whoever hits one too high first is in trouble." />

## How to hit a dink

### Stance: just behind the kitchen line, staying low

Stand with both feet a little behind the kitchen line, bend your knees and hold your paddle in front of you. Many people bend at the waist instead of the knees. That puts your eyes farther from the ball, and makes it easier to tip forward onto the kitchen line.

### Swing: push from the shoulder, keep your wrist firm

Open the paddle face slightly and lift the ball gently from low to high. It should feel more like a push than a hit. Keep your wrist as still as you can and let your shoulder move your arm. Make contact in front of your body, and don't let the paddle finish very high.

<Loop clip="stroke-dink" caption="A gentle lift from low to high with a firm wrist. The ball starts to drop after it crosses the net." />

### Target: dropping as it crosses the net

Ideally, the ball reaches its highest point on your side, is already on its way down when it crosses the net, and lands in your opponent's kitchen. When you're starting out, aim to clear the net by about a foot (30 cm), then bring it lower once you have a feel for it. If you try to skim the net from day one, a lot of balls will end up in it.

## Crosscourt or straight ahead?

| Direction | Why it's good | What to watch for |
|---|---|---|
| Crosscourt | A longer distance and a lower net in the middle give you more room for error | Your opponent also has more angle to pull you wide |
| Straight ahead | You can suddenly change direction | It's a short distance, so a little too much power sends it high |
| Down the middle | Your opponents may hesitate over who should take it | If it's high, either of them can attack |

If you're just learning, you might start with crosscourt dinks. You'll make a lot more of them.

## Common dinking mistakes

### Hitting it too high

If the ball crosses the net too high, your opponent can hit down on it out of the air. This is probably how most people lose a dink rally. Keeping every ball low matters more than finding clever spots.

### Attacking too soon

Your opponent sends you a low ball, you try to hit it hard anyway, and it goes into the net or out. Here's a simple test: if the ball is below the top of the net, keep dinking. Only think about attacking when it's above the net.

### Forgetting to step back out

You'll often need to step into the kitchen to reach a dink, and that's completely legal. But get back behind the line right after you hit it. If you're still in there when the next ball comes straight at you, you can't volley it.

<Compare>
  <Loop clip="kitchen-bounced" verdict="ok" caption="Once the ball has bounced, you can step into the kitchen to hit it." />
  <Loop clip="kitchen-inside" verdict="fault" caption="Still in the kitchen and hitting a ball that hasn't bounced: fault." />
</Compare>

## Dinking drills

- **On your own**: put a strip of tape on a wall about 34 inches (86 cm) up, as your net. Stand about 7 feet (2 m) away and softly hit the ball just above the tape.
- **With a partner**: stand at opposite kitchen lines and dink crosscourt only. Count how many you can hit in a row, and aim for 20 to start.
- **With four players**: play a game using only the kitchen as the court. Anything that lands outside the kitchen is out. Play to 7, and you'll quickly learn to control your power.

Once your dinks feel solid, the next shot to work on is the [third shot drop](/learn/third-shot-drop), where you drop the ball into the kitchen from the back of the court. The motion is very similar. The distance is just longer.

<Open3D chapter="cases" demo="dink" clip="dink-rally" title="Watch a dink rally" text="See it from the side on the 3D court: how high the ball crosses the net and where the players stand. You can slow it down too." />
`,
  faq: [
    {
      q: "What does dink mean in pickleball?",
      a: "A dink is a soft shot at the net. You hit it gently from near the kitchen line so it lands in your opponent's kitchen, where they can't smash it.",
    },
    {
      q: "Can you volley a dink?",
      a: "Yes. As long as your feet aren't touching the kitchen or the kitchen line, you can hit a dink back before it bounces. If the ball is very low, though, letting it bounce is usually safer.",
    },
    {
      q: "What is the difference between a dink and a drop?",
      a: "Both land in your opponent's kitchen. You hit a dink from near the kitchen line and a drop from midcourt or near the baseline, so a drop travels farther.",
    },
    {
      q: "Can you step in the kitchen to hit a dink?",
      a: "Yes, once the ball has bounced. It's only a fault if you volley from the kitchen. Just remember to get back behind the kitchen line after you hit it.",
    },
    {
      q: "When should you stop dinking and attack?",
      a: "When your opponent's ball is above the net and you're balanced. If the ball is still below the top of the net, it's safer to keep dinking.",
    },
  ],
};
