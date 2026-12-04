# Health Companion

A phone-first app for workouts, habits and nutrition, with strength and cardio tracking and a blood sugar and insulin simulator.

I originally built this app for myself and my parents to track our daily health, exercise, and diet in one simple place. This standalone open-source edition brings together the core exercise, habit tracking, and nutrition features from that setup with zero package dependencies so anyone can run or self-host it locally.

[Try the demo](https://fitness.mohammed-km.in) · [Mohammed KM Projects](https://www.mohammed-km.in/projects)

![Health Companion preview](docs/screenshot-desktop.png)

## What is inside

### Exercise tab
- **Weekly Strength & Cardio Tracker:** Dual daily tick buttons for **Strength** (workout / 20 min) and **Cardio** (10k steps / 20 min), live streak counters, a Mon–Sat weekly strip, and completion popups, all persisted locally in `localStorage`.
- **Health Stats Dashboard:** Tap **Health stats** to view 6 KPIs (Strength streak, Best streak, Total strength, Cardio streak, Total cardio, Since start), a 6-week Strength vs. Cardio SVG bar chart, and an interactive monthly calendar.
- **Three Training Splits:** Switch between **Push / Pull / Legs**, **Upper / Lower**, and **Home workout**, with auto-collapsing **Warm-up**, **Resistance**, and **Cool-down** cards, start/finish exercise photos, and lazy-mounted video demos.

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
