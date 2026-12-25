// Keeps the claude-rpc Discord card's text and Clawd animation in step with
// what Claude Code is doing. Text and image are always changed together.
// Only the kind of activity reaches the card: never file names, commands or projects.
//
//   node card-sync.mjs           keep the card in sync (runs until stopped)
//   node card-sync.mjs --setup   back up the claude-rpc config and add the scenes
import { copyFileSync, existsSync, readFileSync, writeFileSync, renameSync, unlinkSync, readdirSync, statSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = process.env.CARD_BASE || 'https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs';
const CONFIG = process.env.CARD_CONFIG || join(homedir(), 'Library/Application Support/claude-rpc/config.json');
const STATES = process.env.CARD_STATES || join(tmpdir(), 'claude-rpc');
const POLL_MS = 2000;
const MIN_HOLD_MS = 12_000; // shortest time one scene stays up
const MAX_HOLD_MS = 30_000; // swap to another scene for the same activity after this
const QUIET_MS = 10 * 60_000;
const SUFFIX = ' with {modelPretty}';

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
  if (/^(Read|Grep|Glob|LS|ToolSearch)$/.test(tool)) return 'read';
  if (/^Web|browser|chrome/i.test(tool)) return 'web';
  if (/^(Agent|Task|SendMessage|ListAgents)$/.test(tool)) return 'agents';
  if (tool === 'Bash') {
    if (/\b(pytest|jest|vitest|playwright|(npm|pnpm|yarn|bun|cargo|go|swift|make)( run)? test)\b/.test(command)) return 'test';
    if (/^\s*(curl|wget|gh)\b/.test(command)) return 'web';
    if (/^\s*(cat|head|tail|less|ls|find|grep|rg|sed -n|jq|wc)\b/.test(command)) return 'read';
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

export function applyScene(config, status, [text, image], base = BASE) {
  const block = config.presence?.byStatus?.[status];
  if (!block) return;
  for (const f of [block, ...(Array.isArray(block.rotation) ? block.rotation : [])]) {
    if (typeof f?.details === 'string' && f.details.endsWith(SUFFIX)) f.details = text + SUFFIX;
  }
  config.statusAssets = { ...config.statusAssets, [status]: `${base}/${image}.gif` };
}

// Saves only if nothing else changed the file in the meantime.
export function updateConfig(change, path = CONFIG) {
  const raw = readFileSync(path, 'utf8');
  const config = JSON.parse(raw);
  change(config);
  const next = JSON.stringify(config, null, 2) + '\n';
  if (next === raw) return false;
  const tmp = `${path}.sync-${process.pid}.tmp`;
  writeFileSync(tmp, next, { mode: statSync(path).mode & 0o777 });
  if (readFileSync(path, 'utf8') !== raw) { unlinkSync(tmp); return false; }
  renameSync(tmp, path);
  return true;
}

// Same rule as claude-rpc: stay on the shown session while it is active.
let shown = null;
function activeState() {
  const list = [];
  for (const f of readdirSync(STATES)) {
    if (!/^state-.+\.json$/.test(f)) continue;
    try { list.push({ id: f, ...JSON.parse(readFileSync(join(STATES, f), 'utf8')) }); } catch { /* mid-write */ }
  }
  const open = list.filter((s) => !s.claudeClosed).sort((a, b) => (b.lastActivity || 0) - (a.lastActivity || 0));
  const current = open.find((s) => s.id === shown && Date.now() - (s.lastActivity || 0) < 60_000);
  const state = current || open[0] || null;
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
      const used = Object.keys(now).filter((t) => now[t] > (before[t] || 0));
      for (const t of used) found = classify(t, state.lastBashCommand) || found;
    }
    if (found) activity = found;
    return activity;
  };
}

// Writes card text the sync can drive. Leaves out {project}, {currentFile},
// {lastCommit} and tool names so the card never shows what you are working on.
export function setup(path = CONFIG) {
  if (!existsSync(path)) throw new Error(`No claude-rpc config at ${path}. Run "npx claude-rpc setup" first.`);
  const backup = `${path}.before-clawd-cards`;
  if (!existsSync(backup)) copyFileSync(path, backup); // keep the original on reinstall
  const block = (scene, states) => {
    const [first, ...rest] = states.map((state) => ({ details: scene[0] + SUFFIX, state }));
    return { ...first, largeImageText: '{modelPretty}', rotation: rest };
  };
  updateConfig((config) => {
    const presence = (config.presence ??= {});
    const by = (presence.byStatus ??= {});
    by.working = block(SCENES.write[0], ['{todayTokensFmt} tokens today', '{allTokensFmt} tokens all-time', '{allToolsFmt} tool calls · {allSessionsLabel}', '{allHours} · {streakLabel}']);
    by.thinking = block(SCENES.thinking[0], ['{messagesLabel} · {tokensLabel}']);
    by.compacting = { ...by.compacting, details: 'Compacting context', largeImageText: '{modelPretty}' };
    by.shipped = { ...by.shipped, details: 'Shipped something', state: '{todayTokensFmt} tokens today', largeImageText: 'Just shipped' };
    by.notification = { ...by.notification, details: 'Waiting on you', largeImageText: '{modelPretty}' };
    by.idle = { ...by.idle, details: 'Idle in Claude Code' };
    if (Array.isArray(by.idle.rotation)) by.idle.rotation = by.idle.rotation.filter((f) => !/\{(topEdited|project|currentFile)/.test(JSON.stringify(f)));
    presence.smallImageText = '{modelPretty}';
    presence.githubButton = false; // it links to the repo you are working in
    presence.largeImageKey = `${BASE}/sleeping.gif`;
    applyScene(config, 'working', SCENES.write[0]);
    applyScene(config, 'thinking', SCENES.thinking[0]);
    for (const [status, image] of Object.entries(FIXED)) config.statusAssets[status] = `${BASE}/${image}.gif`;
  }, path);
  return backup;
}

function main() {
  const track = makeTracker();
  const slots = { working: { at: 0 }, thinking: { at: 0 } };
  const tick = () => {
    try {
      const state = activeState();
      if (!state || Date.now() - (state.lastActivity || 0) > QUIET_MS) return;
      const want = { working: track(state), thinking: 'thinking' };
      const due = [];
      for (const [status, slot] of Object.entries(slots)) {
        const age = Date.now() - slot.at;
        const changed = slot.activity !== want[status];
        if ((changed && age >= MIN_HOLD_MS) || age >= MAX_HOLD_MS) {
          const alone = !changed && SCENES[want[status]].length === 1;
          due.push([status, want[status], alone ? slot.scene : pick(want[status], slot.scene?.[0])]);
        }
      }
      if (!due.length) return;
      updateConfig((config) => {
        for (const [status, , scene] of due) applyScene(config, status, scene);
        for (const [status, image] of Object.entries(FIXED)) config.statusAssets[status] = `${BASE}/${image}.gif`;
      });
      for (const [status, activity, scene] of due) slots[status] = { at: Date.now(), activity, scene };
    } catch (e) { console.error(new Date().toISOString(), e.message); }
  };
  tick();
  setInterval(tick, POLL_MS);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--setup')) console.log(`Card updated. Previous config saved to ${setup()}`);
  else main();
}
