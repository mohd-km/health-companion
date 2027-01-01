# Health Companion

A phone-first PWA for workouts, habits, wearable sleep and activity summaries, medical records and longevity biomarker tracking, and nutrition. It pairs a 4-tab Nutrition Reference with a flattened 6-group What to Eat guide using single-value daily targets and everyday servings, a blood sugar and insulin simulator, a proactive banner with a 3-day cooldown, and a curved Ask / Modify composer toggle.

I originally built this app for myself and my parents to track daily health, exercise, lab trends, and diet in one simple place. This standalone open-source edition runs locally with zero package dependencies, or pairs cleanly with existing browser, chat, approval, and alert agents.

[Try the demo](https://fitness.mohammed-km.in) · [Mohammed KM Projects](https://www.mohammed-km.in/projects)

![Health Companion preview](docs/screenshot-desktop.png)

## What is inside

Use `#exercise` or `#diet` to open a tab directly, swipe horizontally between tabs on touch screens, or use the 40px iconless bottom navigation bar seated right above the Input Engine. Query links such as `?tab=diet` also work. Each tab opens its guidelines in a scrollable modal dialog with backdrop close and focus return.

### Proactive Health Banner
- **What to Do:** Exercise and Diet open current guidance based on the workout plan, wearable sleep and activity snapshot, and nutrition notes. Medical opens when `readMedicalFollowUp` or the local medical records store returns an open follow-up.
- **3-Day Cooldown and Isolated Health Channel:** `PROACTIVE_COOLDOWN_MS` enforces a 3-day cooldown between automated proactive nudges via `shouldEmitProactiveNudge`. Banner and alert payloads carry `channel: 'health'` so health updates stay isolated from general notifications.
- **Built-in Demo State Switcher:** Toggle `Auto`, `Info`, `Action`, and `Rest` directly in the banner header to preview every state with zero setup.

### Medical Records and Longevity Biomarker Tracking
- **Local Structured Records:** Powered by `adapters/medical-records-adapter.js` with `GET /api/medical/records` and `POST /api/medical/records`. Upload and store lab reports, consultations, imaging notes, and biomarker panels locally with deduplication and validation.
- **Longitudinal Blood Biomarker Trends:** Tracks HbA1c, fasting glucose, ApoB, LDL, HDL, hs-CRP, vitamin D, ferritin, TSH, eGFR, and biological age over time, classifying each reading (`optimal`, `watch`, `attention`, `recorded`) and computing deltas and direction across repeat panels.
- **Biological Age Summary:** Calculates biological age gap against chronological age and trend direction across stored panels.
- **Open Medical Follow-Ups:** Extracts open follow-ups sorted by due date and surfaces the next item directly inside the Medical / What to Do banner view.

### Exercise tab
- **Weekly Strength and Cardio Tracker:** Dual daily tick buttons for **Strength** (workout / 20 min) and **Cardio** (10k steps / 20 min), live streak counters, a Mon-Sat weekly strip, and completion popups, all persisted locally in `localStorage`.
- **Non-Sleep Wearable Activity and Vitals Card:** Powered by `adapters/wearable-activity-adapter.js` with a 6-hour cache (`ACTIVITY_CACHE_TTL_MS`) and `GET /api/wearables/activity`. Normalises steps, active minutes, heart-rate zone minutes (Fat burn, Cardio, Peak), workouts, resting heart rate, and VO2 max from **Android Health Connect**, **Google Health API**, and **Apple HealthKit**, with anonymised demo fixtures and an empty state.
- **Read-Only Sleep Score Card:** Colour-coded 0 to 100 Sleep Score (`>=80` green, `65-79` amber, `<65` coral/red), sleep duration, bedtime-to-wake window, 4-stage breakdown (Deep, REM, Light, Awake), resting heart rate and SpO2, 7-day mini strip, and a muted `-` empty state.
- **Health Stats Dashboard:** Tap **Health stats** to view 6 KPIs (Strength streak, Best streak, Total strength, Cardio streak, Total cardio, Since start), a 6-week Strength vs. Cardio SVG bar chart, and an interactive monthly calendar.
- **Three Training Splits:** Switch between **Push / Pull / Legs** (ordered Pull, Push, Legs and pre-selected automatically by weekday), **Upper / Lower**, and **Basic** (**Basic Upper** and **Basic Lower**, with tailored warm-up and cool-down mobility cards), all with auto-collapsing **Warm-up**, **Resistance**, and **Cool-down** sections, start/finish exercise photos, and lazy-mounted video demos.

### Diet tab
- **4-Tab Nutrition Reference:** Browse **Energy**, **Macros**, **Vitamins**, and **Minerals** in a tabbed reference card backed by single-value general-audience reference entries.
- **Flattened 6-Group What to Eat View:** Explore **Protein**, **Legumes**, **Fruits & veggies**, **Carbs**, **Fats**, and **Drinks**, each with a single-value daily target badge (zero vague ranges) and everyday visual plus gram/mL serving lines.
- **Live Eating-Window Advisor:** Checks your local time and shows whether you are in a meal window, digestion window, or night fasting window, with a one-tap refresh button.
- **6-Scenario Blood Sugar and Insulin Simulator:** Tap any habit (`Balanced plate`, `Frequent snacks`, `Walk after meal`, `White rice / fried`, `Sweet tea / juice`, `Late dinner 10 pm`) to compare illustrative blood sugar and insulin response curves.

### Ask / Modify Input Composer
Ask about the Exercise and Diet guides from the bottom dock using a single curved **Ask / Modify** pill inside the input box (resets to **Ask** when changing tabs). Choose **Auto** (default) or opt into **Fast** or **Think** response modes. Tap the **Stop** button at any time while a reply is generating to abort the in-flight request immediately. Open **History** to review messages, tap **Reply** on any message to quote it and continue its thread, tap **Edit** on a sent message to revise it and refresh its reply, or attach up to 3 plain-text files (`.txt`, `.md`, `.csv`, `.json`, up to 20 KB each). Delivery ticks show sending, sent, answered, and failed states, with one-tap **Retry** if a provider request fails. To clear all messages, tap the trash icon, then tap the checkmark.

### Optional VAPID Web Push Scaffold
`sw.js` handles `push` and `notificationclick` events (routing taps directly to `/#exercise`, `/#diet`, or `/`), paired with `push-scaffold.mjs` and `/api/push` (`GET` status, `POST` `subscribe`, `unsubscribe`, and `demo-notify`). When `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` are unset, `/api/push` stays cleanly optional in demo mode without errors.

## Quickstart

The app runs on Node 22 or later with zero package dependencies and no build step.

```bash
git clone https://github.com/mohd-km/health-companion.git
cd health-companion
npm run demo
```

Then open [Health Companion](http://127.0.0.1:4173) in your browser. Run `node server.mjs --help` for server options and `npm test` to run the full test suite with local test doubles.

## Configuration

Copy `.env.example` to `.env` and set only the options you need. Restart Health Companion after changing them.

- **`PORT`:** Local server port (defaults to `4173`).
- **`GEMINI_API_KEY` / `OPENAI_API_KEY`:** Optional API key for live composer replies. Optional `GEMINI_MODEL` and `OPENAI_MODEL` override the defaults (`gemini-2.5-flash` and `gpt-4.1-mini`). See the [Gemini API documentation](https://ai.google.dev/api/generate-content) and [OpenAI Responses API reference](https://developers.openai.com/api/reference/resources/responses/methods/create).
- **`HEALTH_AGENT_CMD`:** Optional trusted CLI command (reads prompt on stdin, prints reply on stdout). With no explicit command or key, the server checks for `claude`, `codex`, or `gemini` on PATH. Set `HEALTH_AGENT_AUTO=0` to stay in demo mode.
- **`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`:** Optional Web Push keys to switch `/api/push` from demo mode to live VAPID mode.
- **`BROWSER_BRIDGE_URL`:** Optional `https://` endpoint for [Agent Browser Bridge](https://github.com/mohd-km/agent-browser-bridge) (or any existing browser agent) to assist with doctor and lab appointment bookings.
- **`INPUT_ENGINE_URL`:** Optional `https://` endpoint for [Input Engine](https://github.com/mohd-km/input-engine) to route Ask / Modify composer turns through a shared gateway.
- **`MEMORY_HUB_URL`:** Optional `https://` endpoint for [Memory Hub](https://github.com/mohd-km/memory-hub) to surface shared review approvals.
- **`DISCORD_HEALTH_WEBHOOK`:** Optional `https://` endpoint for [Discord Agent Desk](https://github.com/mohd-km/discord-agent) isolated `#health` alerts with the 3-day cooldown applied.

## Interconnectivity

Health Companion works completely standalone on one machine, and pairs cleanly with 2 or more sibling open-source repos or your own existing agents via `createHealthIntegrations` in `health-hooks.js`:

- **[Agent Browser Bridge](https://github.com/mohd-km/agent-browser-bridge):** `browserBooking.requestAssist` prepares proactive doctor or lab appointment booking requests with `autoSubmit: false` and `requiresOwnerConfirmation: true`. Works with any existing browser agent that accepts JSON handoffs.
- **[Input Engine](https://github.com/mohd-km/input-engine):** `inputEngine.sendTurn` uses the shared composer contract (`Auto`, `Fast`, `Think`, `Ask` / `Modify`, Universal Stop, quoted replies, edit, and plain-text attachments).
- **[Memory Hub](https://github.com/mohd-km/memory-hub):** `memoryHub.submitApproval` sends flagged medical or booking review cards into a shared approval queue before any outward action.
- **[Discord Agent Desk](https://github.com/mohd-km/discord-agent):** `discordAlerts.sendAlert` and `routeHealthGuidance` in `health-guidance.js` route important clinical follow-ups that need a reply to the isolated `#health` channel without step counts and respecting the 3-day cooldown.
- **[Live Voice Assistant](https://github.com/mohd-km/live-voice-assistant):** Query `GET /api/proactive-banner`, `GET /api/medical/records`, and `GET /api/wearables/activity` as JSON tools during hands-free check-ins.

## Customising for yourself

- **Exercise splits and moves:** Edit `exercise.js` and `exercise-data.js`.
- **Diet guide and meal windows:** Edit `diet.js`, `nutrition-config.js`, and swap any illustrations in `assets/`.
- **Proactive banner rules:** Edit `proactive-banner.js` to adjust cooldown duration, sleep/activity snapshot text, and `info`/`action` states.
- **Medical records and biomarkers:** Extend `DEFAULT_BIOMARKER_SPECS` in `adapters/medical-records-adapter.js` or wire `persist` to your local storage file or database.
- **Wearable adapters:** Extend `adapters/wearable-sleep-adapter.js` (see [docs/sleep-ingestion.md](docs/sleep-ingestion.md)) and `adapters/wearable-activity-adapter.js` (6-hour cache).
- **Tracker storage:** Runs locally via `localStorage` (`hc-tracker-v1`), or wire `tracker.js` to your own backend endpoint for cross-device sync.

## License

MIT
