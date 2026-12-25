import assert from 'node:assert';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { classify, SCENES, FIXED, applyScene, pick, makeTracker, setup } from '../src/card-sync.mjs';
const cases = [['Edit', '', 'write'], ['Read', '', 'read'], ['Bash', 'npm test', 'test'], ['Bash', 'cargo test --all', 'test'], ['Bash', 'grep x y', 'read'],
  ['Bash', 'curl -s http://x', 'web'], ['Bash', 'node a.js', 'run'], ['WebSearch', '', 'web'], ['mcp__Claude_Browser__navigate', '', 'web'], ['Agent', '', 'agents'],
  ['mcp__gmail__search', '', 'other'], ['mcp__ccd_turn__update_plan', '', null], [null, '', null]];
for (const [t, c, want] of cases) assert.equal(classify(t, c), want, `${t} ${c}`);
const images = [...Object.values(SCENES).flat().map((s) => s[1]), ...Object.values(FIXED)];
for (const i of images) assert(existsSync(new URL(`../gifs/${i}.gif`, import.meta.url)), i);
for (let i = 0; i < 200; i++) assert.notEqual(pick('write', 'Forging edits')[0], 'Forging edits');
const cfg = { statusAssets: {}, presence: { byStatus: { working: { details: 'A with {modelPretty}', state: 's', rotation: [{ details: 'B with {modelPretty}', state: 'q' }, { details: 'custom' }] } } } };
applyScene(cfg, 'working', ['Surfing the web', 'surfing'], 'http://h');
assert.deepEqual(cfg.presence.byStatus.working.rotation.map((f) => f.details), ['Surfing the web with {modelPretty}', 'custom']);
assert.equal(cfg.statusAssets.working, 'http://h/surfing.gif');
const track = makeTracker();
track({ id: 'a', toolBreakdown: { Read: 1 } });
assert.equal(track({ id: 'a', toolBreakdown: { Read: 1, Edit: 1 } }), 'write');
assert.equal(track({ id: 'a', toolBreakdown: { Read: 1, Edit: 1 }, currentTool: 'WebSearch' }), 'web');
assert.equal(track({ id: 'a', toolBreakdown: { Read: 1, Edit: 1 } }), 'web');

// Setup works on a config that only holds overrides, and leaks nothing private.
const file = join(mkdtempSync(join(tmpdir(), 'clawd-cards-')), 'config.json');
const original = JSON.stringify({ clientId: '1', presence: { byStatus: { idle: { details: 'Idle in {project}', rotation: [{ details: '{topEditedFile}' }, { details: '{allHours}' }] } } } });
writeFileSync(file, original);
const backup = setup(file);
const done = JSON.parse(readFileSync(file, 'utf8'));
assert.equal(readFileSync(backup, 'utf8'), original);
assert.equal(done.clientId, '1');
assert.equal(done.presence.githubButton, false);
assert.equal(done.presence.byStatus.idle.rotation.length, 1);
assert(done.statusAssets.working.endsWith('/cooking.gif') && done.statusAssets.idle.endsWith('/sleeping.gif'));
assert.doesNotMatch(JSON.stringify(done.presence), /\{(project|currentFile|currentTool|lastCommit|topEdited|cwd|statusVerbose)/);
console.log(`PASS: ${cases.length} activity cases, ${new Set(images).size} animations all present`);
