# Unified Wearable Sleep Ingestion

Health Companion keeps sleep tracking read-only and provider-agnostic. Instead of coupling the UI to one wearable vendor, `adapters/wearable-sleep-adapter.js` normalizes incoming payloads into a single schema, deduplicates overlapping deliveries, and computes a deterministic 0–100 Sleep Score.

## Supported providers

| Provider | Ingestion path | Stage mapping | Vitals mapping |
|---|---|---|---|
| **Android Health Connect** | Webhook JSON POST / Changes API (`SleepSession`) | Numeric codes (`1`–`6`) and `STAGE_TYPE_*` constants -> `deep`, `rem`, `light`, `awake` | `restingHeartRate.beatsPerMinute`, `oxygenSaturation.percentage` |
| **Google Health API** | OAuth REST (`sleepSessions[]`) | `DEEP`, `REM`, `LIGHT` / `SLEEPING`, `AWAKE` / `OUT_OF_BED` | `biometrics.restingHeartRate`, `biometrics.oxygenSaturationPct` |
| **Apple HealthKit** | On-device / Shortcuts / companion JSON export | `HKCategoryValueSleepAnalysisAsleepDeep`, `AsleepREM`, `AsleepCore`, `Awake` | `vitals.restingHeartRate`, `vitals.oxygenSaturation` (`0–1` or `0–100`) |

## Unified record schema (`v1.0`)

```json
{
  "schemaVersion": "1.0",
  "recordId": "health-connect:session-2026-12-06",
  "provider": "health-connect",
  "providerLabel": "Android Health Connect",
  "date": "2026-12-06",
  "startTime": "2026-12-05T22:42:00.000Z",
  "endTime": "2026-12-06T06:54:00.000Z",
  "durationMin": 468,
  "score": 95,
  "band": "good",
  "stagesPct": { "deep": 23, "rem": 25, "light": 47, "awake": 5 },
  "vitals": { "restingHrBpm": 56, "spo2Pct": 98 },
  "updatedAt": "2026-12-06T06:54:00.000Z"
}
```

## Sleep Score bands

- **80–100 (`good`, green):** Restorative sleep (strong duration, deep + REM ratio, low wake time, steady vitals).
- **65–79 (`fair`, amber):** Moderate recovery.
- **0–64 (`low`, coral/red):** Short or fragmented sleep.
- **No data (`empty`, muted):** Displays clean `—` placeholders across score, duration, stages, vitals, and the 7-day strip.

## Idempotent deduplication

Wearable webhooks and periodic REST polls often deliver the same night more than once (for example, an early coarse session followed by a later staged session). `deduplicateSleepRecords(existing, incoming)` keys records by `provider:date`, keeps stage-enriched payloads over coarse ones, and breaks ties by the latest `updatedAt` timestamp.

## Quick usage

```js
import {
  normalizeWearablePayload,
  deduplicateSleepRecords
} from './adapters/wearable-sleep-adapter.js';

const normalized = normalizeWearablePayload(incomingJson);
const merged = deduplicateSleepRecords(existingRecords, normalized);
```
