# Health Companion

A phone-first app for workouts, habits and nutrition, with strength and cardio tracking and a blood sugar and insulin simulator.

I originally built this app for myself and my parents to track our daily health, exercise, and diet in one simple place. This standalone open-source edition brings together the core exercise, habit tracking, and nutrition features from that setup with zero package dependencies so anyone can run or self-host it locally.

[Try the demo](https://fitness.mohammed-km.in) · [Mohammed KM Projects](https://www.mohammed-km.in/projects)

![Health Companion preview](docs/screenshot-desktop.png)

## What is inside

Use `#exercise` or `#diet` to open a tab directly. Query links such as `?tab=diet` also work. Each tab opens its guidelines in a scrollable window.

### Exercise tab
- **Weekly Strength & Cardio Tracker:** Dual daily tick buttons for **Strength** (workout / 20 min) and **Cardio** (10k steps / 20 min), live streak counters, a Mon–Sat weekly strip, and completion popups, all persisted locally in `localStorage`.
- **Read-Only Sleep Score Card:** Color-coded 0–100 Sleep Score (`>=80` green, `65–79` amber, `<65` coral/red), sleep duration, bedtime–wake window, 4-stage breakdown (Deep, REM, Light, Awake), resting heart rate and SpO2, 7-day mini strip, and a muted `—` empty state. Switch between anonymized demo payloads from **Android Health Connect**, **Google Health API**, **Apple HealthKit**, or **No data**.
- **Health Stats Dashboard:** Tap **Health stats** to view 6 KPIs (Strength streak, Best streak, Total strength, Cardio streak, Total cardio, Since start), a 6-week Strength vs. Cardio SVG bar chart, and an interactive monthly calendar.
- **Three Training Splits:** Switch between **Push / Pull / Legs** (ordered Pull, Push, Legs and pre-selected automatically by weekday), **Upper / Lower**, and **Basic** (**Basic Upper** and **Basic Lower**, with tailored warm-up and cool-down mobility cards), all with auto-collapsing **Warm-up**, **Resistance**, and **Cool-down** sections, start/finish exercise photos, and lazy-mounted video demos.

### Diet tab
- **Live Eating-Window Advisor:** Checks your local time and shows whether you are in a meal window, digestion window, or night fasting window, with a one-tap refresh button.
- **6-Scenario Blood Sugar & Insulin Simulator:** Tap any habit (`Balanced plate`, `Frequent snacks`, `Walk after meal`, `White rice / fried`, `Sweet tea / juice`, `Late dinner 10 pm`) to compare blood sugar and insulin response curves.
- **Illustrated Food Guide:** **Guidelines** (balanced plate diagram, glycaemic index explainer, daily nutrient table), **What to eat** (12 illustrated whole-food categories), and **What to avoid** (11 illustrated categories).

### Input Engine

Ask about the Exercise and Diet guides from the bottom dock. Open **History** to review messages, tap **Reply** on any message to quote it and continue its thread, tap **Edit** on a sent message to revise it and refresh its reply, or attach up to three plain-text files (`.txt`, `.md`, `.csv`, `.json`, up to 20 KB each). Delivery ticks show sending, sent, answered, and failed states, with one-tap **Retry** if a provider request fails. To clear all messages, tap the trash icon, then tap the checkmark.

## Run locally in 30 seconds

The app runs on Node 22 or later with zero package dependencies and no build step.

```bash
git clone https://github.com/mohd-km/health-companion.git
cd health-companion
npm run demo
```

Then open [Health Companion](http://127.0.0.1:4173) in your browser.

### Configure the Input Engine

Copy `.env.example` to `.env` and choose one option. You can also set these environment variables before starting the server. Restart Health Companion after changing them.

- **API key.** Set `GEMINI_API_KEY` or `OPENAI_API_KEY`. Optional `GEMINI_MODEL` and `OPENAI_MODEL` override the default models, Gemini 2.5 Flash and GPT-4.1 mini. See the [Gemini API documentation](https://ai.google.dev/api/generate-content) and [OpenAI Responses API reference](https://developers.openai.com/api/reference/resources/responses/methods/create).
- **CLI agent.** Install and sign in to [Claude Code](https://code.claude.com/docs/en/cli-reference), [Codex](https://developers.openai.com/codex/cli/reference), or [Gemini CLI](https://geminicli.com/docs/cli/headless/). With no API key or explicit command, the server checks for those agents on PATH in that order. Set `HEALTH_AGENT_CMD` to pick a specific trusted command. It receives the prompt on standard input and writes its answer to standard output. For example, `HEALTH_AGENT_CMD="claude -p --tools '' --no-session-persistence"`. The command runs with your local account's permissions.
- **Demo.** Set `HEALTH_AGENT_AUTO=0` and leave the keys and command empty to try the setup reply, History and Reply without calling a provider.

An explicit command takes priority, followed by Gemini API, OpenAI API, and automatic CLI detection. The server listens on loopback. Keep keys in your untracked `.env`. Your selected provider receives your question and quoted conversation context. The app keeps the latest 100 messages per browser session in server memory for up to 24 hours, or until the server restarts or you clear History. Provider retention follows your account settings.

Run `npm test` to check chat with local test doubles.

## Customizing for yourself

- **Exercise splits & moves:** Edit `exercise.js` and `exercise-data.js`.
- **Diet guide & meal windows:** Edit `diet.js` and swap any illustrations in `assets/`.
- **Tracker storage:** Runs 100% locally via `localStorage` (`hc-tracker-v1`), or wire `tracker.js` to your own backend endpoint if you want cross-device sync.
- **Unified wearable sleep ingestion:** `adapters/wearable-sleep-adapter.js` normalizes sleep sessions and vitals from **Android Health Connect Webhook** (JSON POST / Changes API), **Google Health API** (OAuth REST), and **Apple HealthKit** (on-device / Shortcuts / companion export) with idempotent deduplication and deterministic Sleep Score calculation. See [docs/sleep-ingestion.md](docs/sleep-ingestion.md).

## License

MIT
