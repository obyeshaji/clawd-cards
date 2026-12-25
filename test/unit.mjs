import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { classify, SCENES, FIXED, applyScene, pick, makeTracker } from '../src/card-sync.mjs';
import { desktopFor, dress, plistFor, stableNode, undress, unitFor, vbsFor } from '../src/cli.mjs';
import { configDir } from '../src/paths.mjs';

const cases = [['Edit', '', 'write'], ['Read', '', 'read'], ['Bash', 'npm test', 'test'], ['Bash', 'cargo test --all', 'test'], ['Bash', 'grep x y', 'read'],
  ['Bash', 'curl -s http://x', 'web'], ['Bash', 'node a.js', 'run'], ['PowerShell', 'Get-Content a.txt', 'read'], ['PowerShell', 'dotnet test', 'test'], ['PowerShell', '', 'run'],
  ['WebSearch', '', 'web'], ['mcp__playwright__click', '', 'web'], ['Agent', '', 'agents'], ['mcp__mail__search', '', 'other'], ['TodoWrite', '', null], [null, '', null]];
for (const [tool, command, want] of cases) assert.equal(classify(tool, command), want, `${tool} ${command}`);

const images = new Set([...Object.values(SCENES).flat().map((s) => s[1]), ...Object.values(FIXED)]);
for (const i of images) assert(existsSync(new URL(`../gifs/${i}.gif`, import.meta.url)), `missing ${i}.gif`);
assert.equal(readdirSync(new URL('../gifs', import.meta.url)).length, images.size);
for (let i = 0; i < 200; i++) assert.notEqual(pick('write', 'Forging edits')[0], 'Forging edits');

const track = makeTracker();
track({ id: 'a', toolBreakdown: { Read: 1 } });
assert.equal(track({ id: 'a', toolBreakdown: { Read: 1, Edit: 1 } }), 'write');
assert.equal(track({ id: 'a', toolBreakdown: { Read: 1, Edit: 1 }, currentTool: 'WebSearch' }), 'web');

// Dressing works from an empty config, leaks nothing private, and undoes cleanly.
for (const before of [{}, { clientId: '1', statusAssets: { idle: 'x' }, presence: { byStatus: { idle: { details: 'Idle in {project}', rotation: [{ details: '{topEditedFile}' }, { details: '{allHours}' }] } } } }]) {
  const config = structuredClone(before);
  dress(config);
  assert.doesNotMatch(JSON.stringify(config), /\{(project|cwd|current|topEdited|lastCommit|justShipped|statusVerbose|fileLang)/);
  assert.equal(config.presence.githubButton, false);
  applyScene(config, 'working', SCENES.web[0]);
  const { details, rotation } = config.presence.byStatus.working;
  assert(rotation.every((f) => f.details === details) && details.startsWith('Surfing the web'));
  assert(config.statusAssets.working.endsWith('/surfing.gif'));
  config.addedLater = true;
  undress(config, before);
  assert.deepEqual(config, { ...before, addedLater: true });
}

// Paths with spaces, ampersands, percents and accents survive each startup format.
assert.match(plistFor('/a & b/node', '/x'), /<string>\/a &amp; b\/node<\/string>/);
assert.match(unitFor('/a b/100%/node', '/x y'), /ExecStart="\/a b\/100%%\/node" "\/x y" run/);
assert.match(desktopFor('/a b/node', '/x y'), /Exec="\/a b\/node" "\/x y" run/);
assert.equal(vbsFor('C:\\Program Files\\node.exe', 'C:\\José\\s.mjs'), 'CreateObject("WScript.Shell").Run """C:\\Program Files\\node.exe"" ""C:\\José\\s.mjs"" run", 0, False\r\n');
assert(existsSync(stableNode()));
assert(configDir('linux', { XDG_CONFIG_HOME: '/c' }, '/h').replace(/\\/g, '/') === '/c/claude-rpc');
assert(configDir('darwin', {}, '/h').replace(/\\/g, '/') === '/h/Library/Application Support/claude-rpc');
assert(configDir('win32', { APPDATA: '/r' }, '/h').replace(/\\/g, '/') === '/r/claude-rpc');
console.log(`PASS unit: ${cases.length} activity cases, ${images.size} animations`);
