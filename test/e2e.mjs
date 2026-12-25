// Installs for real, plays a fake Claude Code session, and checks the card follows it.
// It changes the current user's claude-rpc settings, so it only runs in CI or in a
// throwaway home folder (CLAWD_CARDS_E2E=1).
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SCENES } from '../src/card-sync.mjs';
import { configDir, stateDir } from '../src/paths.mjs';

if (!process.env.CI && !process.env.CLAWD_CARDS_E2E) { console.log('SKIP e2e: set CLAWD_CARDS_E2E=1 with a throwaway HOME'); process.exit(0); }
const cli = fileURLToPath(new URL('../src/cli.mjs', import.meta.url));
const flags = process.argv.slice(2);
const run = (...args) => {
  const r = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
  console.log(`$ clawd-cards ${args.join(' ')}\n${(r.stdout + r.stderr).trimEnd()}`);
  return r;
};
const file = join(configDir(), 'config.json');
const config = () => JSON.parse(readFileSync(file, 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const state = (tool, toolBreakdown, command = '') => writeFileSync(join(stateDir(), 'state-e2e.json'), JSON.stringify({
  status: 'working', model: 'claude-opus-5-6', lastActivity: Date.now(), sessionStart: Date.now() - 60_000, currentTool: tool, lastBashCommand: command, toolBreakdown, cwd: '/secret-project', currentFile: 'secret-file.js',
}));
async function shows(activity) {
  const names = SCENES[activity].map((s) => s[1]);
  for (let i = 0; i < 60; i++) {
    let c; try { c = config(); } catch { await sleep(100); continue; }
    const image = c.statusAssets.working.match(/([\w-]+)\.gif$/)[1];
    if (names.includes(image)) {
      const text = SCENES[activity].find((s) => s[1] === image)[0];
      assert.equal(c.presence.byStatus.working.details, `${text} with {modelPretty}`, 'text and image must match');
      return console.log(`ok    ${activity} -> ${text} + ${image}.gif`);
    }
    await sleep(500);
  }
  run('status');
  assert.fail(`card never showed "${activity}"`);
}

assert.equal(run('install').status, 1, 'must refuse without claude-rpc settings');
mkdirSync(configDir(), { recursive: true });
mkdirSync(stateDir(), { recursive: true });
const original = { clientId: '123', presence: { byStatus: { working: { details: 'Working in {project}', state: 'x' } } } };
writeFileSync(file, JSON.stringify(original, null, 2));
state('Edit', { Edit: 1 });
assert.equal(run('install', ...flags).status, 0);
await shows('write');
state('WebSearch', { Edit: 1, WebSearch: 1 });
await shows('web');
state(null, { Edit: 1, WebSearch: 1, Read: 1 });
await shows('read');

// The copy started at login may get another temp folder. It must still follow the session.
const elsewhere = mkdtempSync(join(tmpdir(), 'other-temp-'));
const pidPath = join(configDir(), 'clawd-cards', 'sync.pid');
const old = readFileSync(pidPath, 'utf8');
spawn(process.execPath, [join(configDir(), 'clawd-cards', 'card-sync.mjs'), 'run'], { detached: true, stdio: 'ignore', env: { ...process.env, TMPDIR: elsewhere, TEMP: elsewhere, TMP: elsewhere } }).unref();
for (let i = 0; i < 40 && readFileSync(pidPath, 'utf8') === old; i++) await sleep(250);
assert.notEqual(readFileSync(pidPath, 'utf8'), old, 'a new copy must take over');
state('Agent', { Edit: 1, WebSearch: 1, Read: 1, Agent: 1 });
await shows('agents');

// Render through the real claude-rpc when it is available.
if (process.env.CLAUDE_RPC_DIR) {
  const load = (f) => import(pathToFileURL(join(process.env.CLAUDE_RPC_DIR, 'src', f)).href);
  const [{ buildVars, fillTemplate }, { loadConfig }, { pickFrames, resolveLargeImageKey }] = await Promise.all([load('format.js'), load('config.js'), load('presence.js')]);
  const merged = loadConfig({ path: file });
  const live = JSON.parse(readFileSync(join(stateDir(), 'state-e2e.json'), 'utf8'));
  for (const status of ['working', 'thinking', 'compacting', 'shipped', 'notification', 'idle']) {
    const s = { ...live, status, currentTool: 'Edit', justShippedSubject: 'secret-commit', justShippedKind: 'commit', justShippedBranch: 'secret-branch' };
    const vars = buildVars(s, merged, {});
    const { frames } = pickFrames(merged.presence, status);
    const text = frames.map((f) => `${fillTemplate(f.details, vars)} | ${fillTemplate(f.state || '', vars)}`);
    const image = fillTemplate(resolveLargeImageKey(merged, merged.presence, status, s.model), vars);
    assert.doesNotMatch(text.join() + image + fillTemplate(merged.presence.smallImageText, vars), /secret/);
    assert.match(image, /clawd-cards@.*\.gif$/);
    console.log(`ok    claude-rpc renders ${status}: ${text[0]}`);
  }
}

assert.equal(run('install', ...flags).status, 0, 'installing twice is fine');
assert.match(run('status').stdout, /ok {4}sync is running/);
const vbs = join(configDir(), 'clawd-cards', 'start.vbs');
if (existsSync(vbs)) { // Windows: prove the login entry really starts the sync
  const pidFile = join(configDir(), 'clawd-cards', 'sync.pid');
  const first = readFileSync(pidFile, 'utf8');
  const entry = spawnSync('reg', ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', '/v', 'ClawdCards'], { encoding: 'utf8' });
  assert.match(entry.stdout, /wscript\.exe/);
  spawnSync('wscript.exe', [vbs]);
  for (let i = 0; i < 40 && readFileSync(pidFile, 'utf8') === first; i++) await sleep(250);
  assert.notEqual(readFileSync(pidFile, 'utf8'), first, 'login entry must start the sync');
  console.log('ok    Windows login entry starts the sync');
}
const pid = Number(readFileSync(join(configDir(), 'clawd-cards', 'sync.pid'), 'utf8'));
assert.equal(run('uninstall').status, 0);
assert.deepEqual(config(), original, 'uninstall must restore the original card');
assert(!existsSync(join(configDir(), 'clawd-cards')));
await sleep(1000);
assert.throws(() => process.kill(pid, 0), 'the sync must have stopped');
console.log(`PASS e2e on ${process.platform}`);
