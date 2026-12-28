# Health Companion

A phone-first PWA for workouts, habits, wearable sleep and activity summaries, and nutrition, with a 4-tab Nutrition Reference, a flattened 6-group What to Eat guide using single-value daily targets and everyday servings, a blood sugar and insulin simulator, and a curved Ask / Modify composer toggle.

I originally built this app for myself and my parents to track our daily health, exercise, and diet in one simple place. This standalone open-source edition brings together the core exercise, habit tracking, wearable adapters, and nutrition features from that setup with zero package dependencies so anyone can run or self-host it locally.

[Try the demo](https://fitness.mohammed-km.in) · [Mohammed KM Projects](https://www.mohammed-km.in/projects)

![Health Companion preview](docs/screenshot-desktop.png)

## What is inside

Use `#exercise` or `#diet` to open a tab directly, swipe horizontally between tabs on touch screens, or use the 40px iconless bottom navigation bar seated right above the Input Engine. Query links such as `?tab=diet` also work. Each tab opens its guidelines in a scrollable modal dialog with backdrop close and focus return.

### Proactive Health Banner
- **What to Do:** Exercise and Diet open current guidance based on the workout plan, wearable activity band, and nutrition notes. Medical opens when the configured `readMedicalFollowUp` adapter returns an open follow-up. The banner endpoint and static demo share the same guidance builder.
- **Built-in Demo State Switcher:** Toggle `Auto`, `Info`, `Action`, and `Rest` directly in the banner header to preview every state with zero setup.

### Exercise tab
- **Weekly Strength & Cardio Tracker:** Dual daily tick buttons for **Strength** (workout / 20 min) and **Cardio** (10k steps / 20 min), live streak counters, a Mon–Sat weekly strip, and completion popups, all persisted locally in `localStorage`.
- **Non-Sleep Wearable Activity & Vitals Card:** Powered by `adapters/wearable-activity-adapter.js` with a **6-hour cache** (`ACTIVITY_CACHE_TTL_MS`) and `GET /api/wearables/activity`. Normalizes steps, active minutes, heart-rate zone minutes (Fat burn, Cardio, Peak), workouts, resting heart rate, and VO2 max from **Android Health Connect**, **Google Health API**, and **Apple HealthKit**, with anonymized demo fixtures and an empty state.
- **Read-Only Sleep Score Card:** Color-coded 0–100 Sleep Score (`>=80` green, `65–79` amber, `<65` coral/red), sleep duration, bedtime–wake window, 4-stage breakdown (Deep, REM, Light, Awake), resting heart rate and SpO2, 7-day mini strip, and a muted `—` empty state.
- **Health Stats Dashboard:** Tap **Health stats** to view 6 KPIs (Strength streak, Best streak, Total strength, Cardio streak, Total cardio, Since start), a 6-week Strength vs. Cardio SVG bar chart, and an interactive monthly calendar.
- **Three Training Splits:** Switch between **Push / Pull / Legs** (ordered Pull, Push, Legs and pre-selected automatically by weekday), **Upper / Lower**, and **Basic** (**Basic Upper** and **Basic Lower**, with tailored warm-up and cool-down mobility cards), all with auto-collapsing **Warm-up**, **Resistance**, and **Cool-down** sections, start/finish exercise photos, and lazy-mounted video demos.

### Diet tab
- **4-Tab Nutrition Reference:** Browse **Energy**, **Macros**, **Vitamins**, and **Minerals** in a tabbed reference card backed by general-audience sample targets.
- **Flattened 6-Group What to Eat View:** Explore **Protein**, **Legumes**, **Fruits & veggies**, **Carbs**, **Fats**, and **Drinks**, each with a single-value daily target badge (no ranges) and tap-to-view everyday visual + gram/mL serving lines.
- **Live Eating-Window Advisor:** Checks your local time and shows whether you are in a meal window, digestion window, or night fasting window, with a one-tap refresh button.
- **6-Scenario Blood Sugar & Insulin Simulator:** Tap any habit (`Balanced plate`, `Frequent snacks`, `Walk after meal`, `White rice / fried`, `Sweet tea / juice`, `Late dinner 10 pm`) to compare blood sugar and insulin response curves.

### Ask / Modify Input Composer
Ask about the Exercise and Diet guides from the bottom dock using a single curved **Ask / Modify** pill inside the input box (resets to **Ask** when changing tabs). Choose **Auto** (default) or opt into **Fast** or **Think** response modes. Tap the **Stop** button at any time while a reply is generating to abort the in-flight request immediately. Open **History** to review messages, tap **Reply** on any message to quote it and continue its thread, tap **Edit** on a sent message to revise it and refresh its reply, or attach up to three plain-text files (`.txt`, `.md`, `.csv`, `.json`, up to 20 KB each). Delivery ticks show sending, sent, answered, and failed states, with one-tap **Retry** if a provider request fails. To clear all messages, tap the trash icon, then tap the checkmark.

### Optional VAPID Web Push Scaffold
`sw.js` handles `push` and `notificationclick` events (routing taps directly to `/#exercise`, `/#diet`, or `/`), paired with `push-scaffold.mjs` and `/api/push` (`GET` status, `POST` `subscribe`, `unsubscribe`, and `demo-notify`). When `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` are unset, `/api/push` stays cleanly optional in demo mode without errors.

## Run locally in 30 seconds

The app runs on Node 22 or later with zero package dependencies and no build step.

```bash
git clone https://github.com/mohd-km/health-companion.git
cd health-companion
npm run demo
```

Then open [Health Companion](http://127.0.0.1:4173) in your browser.

### Configure the Input Engine and optional Web Push

Copy `.env.example` to `.env` and choose one option. You can also set these environment variables before starting the server. Restart Health Companion after changing them.

- **API key:** Set `GEMINI_API_KEY` or `OPENAI_API_KEY`. Optional `GEMINI_MODEL` and `OPENAI_MODEL` override the default models, Gemini 2.5 Flash and GPT-4.1 mini. See the [Gemini API documentation](https://ai.google.dev/api/generate-content) and [OpenAI Responses API reference](https://developers.openai.com/api/reference/resources/responses/methods/create).
- **CLI agent:** Install and sign in to [Claude Code](https://code.claude.com/docs/en/cli-reference), [Codex](https://developers.openai.com/codex/cli/reference), or [Gemini CLI](https://geminicli.com/docs/cli/headless/). With no API key or explicit command, the server checks for those agents on PATH in that order. Set `HEALTH_AGENT_CMD` to pick a specific trusted command.
- **Demo:** Set `HEALTH_AGENT_AUTO=0` and leave keys and command empty to try demo replies, Auto/Fast/Think modes, Universal Stop, History, and Reply without calling a provider.
- **Optional Web Push:** Set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` to switch `/api/push` from demo mode to live VAPID mode.

Run `npm test` to run the full test suite with local test doubles.

## Connecting with sibling tools

Health Companion is built as a standalone PWA that also composes cleanly with sibling open-source tools from the same personal system:

- **[Input Engine](https://github.com/mohd-km/input-engine):** Uses the same shared composer contract (`Auto` default + opt-in `Fast` / `Think` modes, Universal Stop button, quoted thread replies, edit, plain-text attachments, and two-tap Clear). Swap `/api/chat` to point at an Input Engine gateway to share one routing backend across apps.
- **[Live Voice Assistant](https://github.com/mohd-km/live-voice-assistant):** Query `GET /api/proactive-banner` and `GET /api/wearables/activity` as lightweight JSON tools during hands-free workout or meal-prep voice sessions to read out today's split, eating window, steps, and resting heart rate without touching the phone.
- **Channel routing:** The Digital Brain uses the app banner and optional PWA push for important one-way nudges. A host can use `routeHealthGuidance` in `health-guidance.js` to send high-importance clinical follow-ups that need a reply to Discord `#health`. The routing result includes sanitized copy, and test fixtures run without credentials or network sends.

## Customizing for yourself

- **Exercise splits & moves:** Edit `exercise.js` and `exercise-data.js`.
- **Diet guide & meal windows:** Edit `diet.js` and swap any illustrations in `assets/`.
- **Proactive banner rules:** Edit `proactive-banner.js` to adjust `info`/`action` thresholds and meal windows.
- **Wearable adapters:** Extend `adapters/wearable-sleep-adapter.js` (see [docs/sleep-ingestion.md](docs/sleep-ingestion.md)) and `adapters/wearable-activity-adapter.js` (steps, active/zone minutes, workouts, resting HR, VO2 max, 6h cache).
- **Tracker storage:** Runs 100% locally via `localStorage` (`hc-tracker-v1`), or wire `tracker.js` to your own backend endpoint for cross-device sync.
- **Nutrition & meal schedule:** Edit `nutrition-config.js` to set local nutrition notes, optional meal windows, and proactive workout days and reminder hours. A fresh install has no fixed meal times or personal targets. The simulator uses illustrative scenarios.

## License

MIT
