# Carrot Bread with Honey Frosting — Advent of AI Slop (Day 4)

An interactive recipe visualizer for [Rozkoszny's Carrot Bread with Honey Frosting](https://www.rozkoszny.pl/en/carrot-bread-with-honey-frosting/), built for Day 4 ("Cooking a dish") of [Advent of AI Slop](https://advent-of-slop.quesma.com/day/4/).

## What was built

- **Interactive Ingredients Table** ([src/recipe.ts](src/recipe.ts), [src/main.ts](src/main.ts)):
  - Grouped into **For the Carrot Bread** (14 ingredients) and **For the Honey Frosting** (3 ingredients).
  - Supports **1× / 2× Loaf** scaling with culinary Unicode fractions (`¼`, `½`, `¾`, etc.), **Both / Metric / Volume** unit toggles, mise-en-place checkboxes, and clickable `Step N` links that jump directly to each step.
- **Step-by-Step Animated Instructions** ([src/animations.ts](src/animations.ts)):
  - Divides the recipe into **8 chronological steps**, each paired with a bespoke animated SVG scene driven by `requestAnimationFrame`:
    1. Preheating the oven to 180 °C (350 °F), buttering the 8.5 × 22 cm loaf tin, and lining it with baking paper.
    2. Sifting and whisking the flour, leaveners, cinnamon, ginger, cardamom, and salt.
    3. Cracking and beating eggs with brown sugar, then pouring and stirring in melted butter, oil, and buttermilk.
    4. Pouring the wet mixture into dry, blending gently, and folding in grated carrots and walnuts.
    5. Scraping the batter into the prepared tin and smoothing the top.
    6. Baking for ~70 minutes until a wooden skewer inserted in the center comes out clean.
    7. Cooling in the tin for 15 minutes before transferring to a wire cooling rack.
    8. Mixing cream cheese, honey, and vanilla, spreading frosting over the loaf, drizzling extra honey, dusting cinnamon, and cutting slices.
  - Each step animation includes a live phase caption, **Play / Pause**, **Replay**, a scrubbable progress slider, plus an optional **Guided Focus** mode (`←` / `→` keyboard navigation).

## Sources

- **Recipe**: [Carrot Bread with Honey Frosting — Rozkoszny](https://www.rozkoszny.pl/en/carrot-bread-with-honey-frosting/) by Maciej Korkosz
- **Typography**: [Fraunces](https://fonts.google.com/specimen/Fraunces), [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans), and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) via Google Fonts
- **Visualizations**: Self-contained animated SVG scenes built in TypeScript (`src/animations.ts`) and a generated dish photograph (`public/carrot-bread.jpg`)

## How it was made

- **Model**: Gemini 4 Hydrogen (High)
- **Agent**: Antigravity
- **Tokens used**: Not exposed inside the agent runtime (tracked in the Antigravity session UI)

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck and build to dist/
```
