// Keeps the claude-rpc Discord card's text and Clawd animation in step with
// what Claude Code is doing. Text and image are always changed together.
// Only the kind of activity reaches the card: never file names, commands or projects.
//
// `clawd-cards install` copies this file and paths.mjs into a clawd-cards folder
// beside the claude-rpc config and runs it from there. It has no dependencies.
import { existsSync, readFileSync, writeFileSync, renameSync, rmSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stateDirs } from './paths.mjs';

export const BASE = 'https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs';
export const SUFFIX = ' with {modelPretty}';
const POLL_MS = 2000;
const MIN_HOLD_MS = Number(process.env.CLAWD_CARDS_HOLD_MS) || 12_000; // shortest time one scene stays up
const MAX_HOLD_MS = 30_000; // then swap to another scene for the same activity
const QUIET_MS = 10 * 60_000;

// activity: [text, animation]
export const SCENES = {
  write: [['Cooking up code', 'cooking'], ['Forging edits', 'forging'], ['Crafting code', 'crafting'], ['Brewing code', 'brewing']],
  read: [['Spelunking files', 'spelunking'], ['Perusing files', 'perusing'], ['Deciphering code', 'deciphering']],
  run: [['Tinkering', 'tinkering'], ['Conjuring commands', 'conjuring'], ['Whirring', 'whirring']],
  test: [['Percolating tests', 'percolating']],
  web: [['Surfing the web', 'surfing'], ['Orbiting the web', 'orbiting']],
  agents: [['Herding agents', 'herding']],
  other: [['Noodling', 'noodling'], ['Juggling tools', 'juggling'], ['Moonwalking', 'moonwalking']],
  thinking: [['Pondering', 'pondering'], ['Galaxy-braining', 'galaxy-braining'], ['Puzzling', 'puzzling']],
};
export const FIXED = { compacting: 'compacting', notification: 'waiting', shipped: 'shipping', idle: 'sleeping', stale: 'sleeping' };

export function classify(tool, command = '') {
  if (!tool || /update_plan|TodoWrite|Task(Create|Update|List|Get)$/.test(tool)) return null;
  if (/^(Edit|Write|NotebookEdit|MultiEdit)$/.test(tool)) return 'write';
  if (/^(Read|Grep|Glob|LS|LSP|NotebookRead|ToolSearch)$/.test(tool)) return 'read';
  if (/^Web|browser|chrome|playwright|puppeteer/i.test(tool)) return 'web';
  if (/^(Agent|Task|SendMessage|ListAgents)$/.test(tool)) return 'agents';
  if (/^(Bash|PowerShell)$/.test(tool)) {
    if (/\b(pytest|jest|vitest|playwright|(npm|pnpm|yarn|bun|cargo|go|swift|make|dotnet|mvn|gradle)( run)? test)\b/.test(command)) return 'test';
    if (/^\s*(curl|wget|gh|Invoke-WebRequest|iwr)\b/i.test(command)) return 'web';
    if (/^\s*(cat|head|tail|less|ls|dir|find|grep|rg|sed -n|jq|wc|Get-Content|Get-ChildItem|Select-String)\b/i.test(command)) return 'read';
    return 'run';
  }
  return 'other';
}

export function pick(activity, previous, rand = Math.random) {
  const options = SCENES[activity];
  const fresh = options.filter(([text]) => text !== previous);
  const from = fresh.length ? fresh : options;
  return from[Math.floor(rand() * from.length)];
}

export function applyScene(config, status, [text, image]) {
  const block = config.presence?.byStatus?.[status];
  if (!block) return;
  for (const f of [block, ...(Array.isArray(block.rotation) ? block.rotation : [])]) {
    if (typeof f?.details === 'string' && f.details.endsWith(SUFFIX)) f.details = text + SUFFIX;
  }
  config.statusAssets = { ...config.statusAssets, [status]: `${BASE}/${image}.gif` };
}

// Replaces the file in one step, and only if nothing else saved it meanwhile.
export function updateConfig(path, change) {
  const raw = readFileSync(path, 'utf8');
  const config = JSON.parse(raw.replace(/^\uFEFF/, ''));
  change(config);
  const next = JSON.stringify(config, null, 2) + '\n';
  if (next === raw) return true;
  const tmp = `${path}.clawd-${process.pid}.tmp`;
  try {
    writeFileSync(tmp, next);
    if (readFileSync(path, 'utf8') !== raw) return false;
    renameSync(tmp, path); // Windows can refuse while the file is open; the next tick retries
    return true;
  } finally { rmSync(tmp, { force: true }); }
}

// Same rule as claude-rpc: stay on the shown session while it is active.
let shown = null;
function activeState(dirs) {
  const list = [];
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    let files = readdirSync(dir).filter((f) => /^state-.+\.json$/.test(f));
    if (!files.length) files = ['state.json']; // older claude-rpc versions
    for (const f of files) {
      try { list.push({ id: join(dir, f), ...JSON.parse(readFileSync(join(dir, f), 'utf8')) }); } catch { /* missing or mid-write */ }
    }
  }
  const open = list.filter((s) => !s.claudeClosed).sort((a, b) => (b.lastActivity || 0) - (a.lastActivity || 0));
  const state = open.find((s) => s.id === shown && Date.now() - (s.lastActivity || 0) < 60_000) || open[0] || null;
  shown = state?.id ?? null;
  return state;
}

export function makeTracker() {
  const counts = new Map();
  let activity = 'run';
  return (state) => {
    const before = counts.get(state.id);
    const now = state.toolBreakdown || {};
    counts.set(state.id, { ...now });
    let found = classify(state.currentTool, state.lastBashCommand);
    if (!found && before) {
      for (const t of Object.keys(now)) if (now[t] > (before[t] || 0)) found = classify(t, state.lastBashCommand) || found;
    }
    if (found) activity = found;
    return activity;
  };
}

function run(dir) {
  const config = join(dir, '..', 'config.json');
  const pidFile = join(dir, 'sync.pid');
  writeFileSync(pidFile, String(process.pid));
  // One copy at a time: a newer copy takes over the pid file, uninstall deletes it.
  // Any other read error is temporary (Windows virus scanners lock new files), so keep going.
  const current = () => { try { return readFileSync(pidFile, 'utf8') === String(process.pid); } catch (e) { return e.code !== 'ENOENT'; } };
  const log = join(dir, 'sync.log'); // the latest problem, shown by `clawd-cards status`
  const dirs = stateDirs(join(dir, 'state-dir'));
  const track = makeTracker();
  const slots = { working: { at: 0 }, thinking: { at: 0 } };
  let lastError = '';
  const tick = () => {
    if (!current()) process.exit(0);
    try {
      const state = activeState(dirs);
      if (!state || Date.now() - (state.lastActivity || 0) > QUIET_MS) return;
      const want = { working: track(state), thinking: 'thinking' };
      const due = [];
      for (const [status, slot] of Object.entries(slots)) {
        const age = Date.now() - slot.at;
        const changed = slot.activity !== want[status];
        if ((changed && age >= MIN_HOLD_MS) || age >= MAX_HOLD_MS) {
          const only = !changed && SCENES[want[status]].length === 1;
          due.push([status, want[status], only ? slot.scene : pick(want[status], slot.scene?.[0])]);
        }
      }
      if (!due.length) return;
      const saved = updateConfig(config, (c) => {
        for (const [status, , scene] of due) applyScene(c, status, scene);
        for (const [status, image] of Object.entries(FIXED)) c.statusAssets = { ...c.statusAssets, [status]: `${BASE}/${image}.gif` };
      });
      if (saved) for (const [status, activity, scene] of due) slots[status] = { at: Date.now(), activity, scene };
      lastError = '';
    } catch (e) {
      if (e.message === lastError) return;
      lastError = e.message;
      try { writeFileSync(log, `${new Date().toISOString()} ${lastError}\n`); } catch { /* nothing more to do */ }
    }
  };
  tick();
  setInterval(tick, POLL_MS);
}

if (process.argv[2] === 'run') run(dirname(fileURLToPath(import.meta.url)));
