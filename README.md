# Health Companion

> **Open-source edition:** This is a standalone open-source version adapted from the private health app I run daily. My personal version is tied into private authentication, personal health documents, and family reminders, so I stripped out the private layers and packaged the core exercise, ACL recovery, and nutrition interface here so anyone can run it locally or deploy it cleanly.

Health Companion is a fast, zero-dependency Progressive Web App built for phone-first gym and kitchen use. It organizes illustrated strength training splits, knee-friendly ACL recovery and daily balance progressions, a live time-of-day eating window guide, and an interactive 6-scenario blood sugar and insulin simulator into one clean offline-ready interface.

Live interactive showcase: [fitness.mohammed-km.in](https://fitness.mohammed-km.in)

## Preview

![Desktop preview](docs/screenshot-desktop.png)

## What is included

- **Three training splits:** Push / Pull / Legs, Upper / Lower, and Home workout (Home A / Home B) with concise one-tap session switching.
- **Integrated ACL recovery and daily balance:** Knee-safe progressions, posture cues, and 3 to 5 minute daily balance drills built directly into Leg day, Lower body, and Home sessions with clear tags.
- **Illustrated move cards with lazy-loaded demos:** Start/finish photo pairs, key form cues, common mistakes to avoid, and YouTube demonstrations that mount only when a card opens.
- **Live eating window advisor:** Deterministic time-of-day guidance showing when to anchor meals with protein and fibre, when to let insulin settle, and when to close the evening eating window.
- **Interactive 6-scenario blood sugar and insulin simulator:** Tap between Balanced plate, Frequent snacks, Walk after meal, White rice / fried, Sweet tea / juice, and Late dinner to compare glucose and insulin curves side by side.
- **Illustrated nutrition and meal preparation reference:** Balanced plate diagram, GI bands, smart swaps, daily meal templates, and step-by-step recipes.
- **Zero-latency offline PWA:** Pure HTML, CSS, and vanilla ES modules with cache-first asset caching, stale-while-revalidate shell, and tab-wide accordion auto-collapse.

## Run locally in 10 seconds (zero dependencies)

```bash
git clone https://github.com/mohd-km/health-companion.git
cd health-companion
npm run demo
```

Then open `http://127.0.0.1:4173` in your browser. No API keys, database, or build step required.

## Deploy anywhere

Because the app is 100% static HTML, CSS, JavaScript, and WebP assets, you can deploy the folder directly to Vercel, Netlify, Cloudflare Pages, or GitHub Pages without a build step.

## Disclaimer

All exercise progressions and nutrition references are for general educational use. If you are recovering from an ACL injury or managing a medical condition, follow your physiotherapist or doctor's clearance for load, depth, and timing.

## License

MIT
