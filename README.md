# PickleFun

A 3D interactive site that teaches beginners the rules of pickleball, in Traditional Chinese and English.

匹克球規則 3D 互動教學：用可以轉動的球場、示範動畫和簡單操作，讓新手快速看懂規則與術語。

## Chapters

1. **Court tour** — click any zone or line to see what it is called and what it is for.
2. **Serve** — drag the landing point to see whether a serve counts, and why.
3. **Two-bounce rule** — step through a rally, done right and done wrong.

The court can be set in a park, under Tokyo Tower, beside the Sydney Opera House, next to Taipei 101 or below Mount Fuji.

## Stack

Next.js (App Router), React Three Fiber, drei, zustand and Tailwind CSS. Every texture and landmark is generated in code, so there are no downloaded assets.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

```bash
npm run lint
npm run build
```

## Layout

- `lib/` — court dimensions, rules, ball trajectories and the app store. No rendering code.
- `components/scene/` — the 3D scene: court, net, players, ball paths and the location backdrops.
- `components/ui/` — the panels and labels drawn over the scene.
