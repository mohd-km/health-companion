# Health Companion

> **Open-source edition:** This is a standalone MIT-licensed edition adapted from the more complex private health apps I run daily. My private setup includes personal account authentication, cloud sync, private health records, and family push reminders. I stripped those private integrations out and combined the best parts of both apps (weekly strength and cardio tracking, a 6-week stats dashboard, structured strength splits, and a metabolic nutrition guide) into one zero-dependency web app anyone can self-host.

Live interactive prototype: [fitness.mohammed-km.in](https://fitness.mohammed-km.in)

![Health Companion preview](docs/screenshot-desktop.png)

## What is inside

### Exercise tab
- **Weekly Strength & Cardio Tracker:** Dual daily tick buttons for **Strength** (workout / 20 min) and **Cardio** (10k steps / 20 min), live streak counters, a Mon–Sat weekly strip, and completion popups, all persisted locally in `localStorage`.
- **Health Stats Dashboard:** Tap **Health stats** to view 6 KPIs (Strength streak, Best streak, Total strength, Cardio streak, Total cardio, Since start), a 6-week Strength vs. Cardio SVG bar chart, and an interactive monthly calendar.
- **Three Training Splits with ACL & Balance:** Switch between **Push / Pull / Legs**, **Upper / Lower**, and **Home workout**, with auto-collapsing Warm-up, Resistance, ACL & Balance, and Cool-down cards, start/finish exercise photos, and lazy-mounted video demos.

### Diet tab
- **Live Eating-Window Advisor:** Checks your local time and shows whether you are in a meal window, digestion window, or night fasting window, with a one-tap refresh button.
- **6-Scenario Blood Sugar & Insulin Simulator:** Tap any habit (`Balanced plate`, `Frequent snacks`, `Walk after meal`, `White rice / fried`, `Sweet tea / juice`, `Late dinner 10 pm`) to compare blood sugar and insulin response curves.
- **Illustrated Food Guide:** Collapsible **Guidelines** (balanced plate diagram, glycaemic index explainer, daily nutrient table), **What to eat** (12 illustrated whole-food categories), and **What to avoid** (11 illustrated categories).

## Run locally in 30 seconds

Zero build step, zero API keys, zero external dependencies (Node 18+):

```bash
git clone https://github.com/mohd-km/health-companion.git
cd health-companion
npm run demo
```

Then open `http://localhost:4173` in your browser.

## Customizing for yourself

- **Exercise splits & moves:** Edit `exercise.js` and `exercise-data.js`.
- **Diet guide & meal windows:** Edit `diet.js` and swap any illustrations in `assets/`.
- **Tracker storage:** Runs 100% locally via `localStorage` (`hc-tracker-v1`), or wire `tracker.js` to your own backend endpoint if you want cross-device sync.

## License

MIT
