import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const output = new URL('.showcase-output/', root);
const app = new URL('app/', output);
await cp(new URL('showcase/', root), output, { recursive: true });
await mkdir(app, { recursive: true });

const appAssets = [
  'index.html', 'app.js', 'styles.css', 'exercise.css', 'diet.css', 'sleep.css', 'composer.css',
  'exercise.js', 'exercise-data.js', 'exercise-demos.js', 'tracker.js', 'diet.js', 'sleep.js',
  'composer.js', 'proactive-banner.js', 'health-guidance.js', 'nutrition-config.js',
  'activity-card.js', 'adapters', 'assets', 'manifest.webmanifest', 'icon.svg', 'sw.js',
];
for (const asset of appAssets) {
  await cp(new URL(asset, root), new URL(asset, app), { recursive: true });
}

const entry = new URL('app.js', app);
const source = await readFile(entry, 'utf8');
if (!source.includes('  useApi: true,')) throw new Error('Review the static guidance adapter before deployment.');
await writeFile(entry, source.replace('  useApi: true,', `  useApi: false,
  demoMedical: {
    open: true,
    title: 'Review a screening result',
    detail: 'Example follow-up. Bring the result and your questions to your next appointment.',
  },`));
