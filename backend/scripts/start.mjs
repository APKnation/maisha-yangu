// Runs the gateway and every service together. `--watch` rebuilds on change.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const watch = process.argv.includes('--watch');
const entries = [
  'auth',
  'sessions',
  'bankroll',
  'daybook',
  'stats',
  'finance',
  'household',
  'health',
  'transport',
  'business',
  'learning',
  'social',
  'assets',
  'time',
  'goals',
]
  .map((name) => `dist/${name}/main.js`)
  .concat('dist/main.js');
const envArgs = existsSync('.env') ? ['--env-file=.env'] : [];
const children = [];

const stop = (code = 0) => {
  for (const child of children) child.kill('SIGTERM');
  process.exitCode = code;
};

const run = (args) => {
  const child = spawn(process.execPath, args, { stdio: 'inherit' });
  child.on('exit', (code) => {
    // Without watch mode, one crashed service takes the stack down visibly.
    if (!watch && code) stop(code);
  });
  children.push(child);
};

if (watch) {
  const tsc = 'node_modules/typescript/bin/tsc';
  const args = [tsc, '-p', 'tsconfig.build.json'];
  if (spawnSync(process.execPath, args, { stdio: 'inherit' }).status) {
    process.exit(1);
  }
  run([...args, '--watch', '--preserveWatchOutput']);
}

for (const entry of entries) {
  run([...envArgs, ...(watch ? ['--watch'] : []), entry]);
}

process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
