#!/usr/bin/env node
// clawd-cards: install, uninstall and check the card sync on macOS, Windows and Linux.
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BASE, FIXED, SCENES, SUFFIX, applyScene, updateConfig } from './card-sync.mjs';
import { configDir, stateDir, stateDirs } from './paths.mjs';

const SRC = dirname(fileURLToPath(import.meta.url));
const DIR = configDir();
const CONFIG = join(DIR, 'config.json');
const OURS = join(DIR, 'clawd-cards'); // everything we add lives here
const BACKUP = join(OURS, 'config-before.json');
const SCRIPT = join(OURS, 'card-sync.mjs');
const PID = join(OURS, 'sync.pid');
const STATE_DIR = join(OURS, 'state-dir');
const LABEL = 'clawd-cards.sync';
const RUN_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
const plist = join(homedir(), 'Library', 'LaunchAgents', `${LABEL}.plist`);
const linuxConfig = dirname(DIR);
const unit = join(linuxConfig, 'systemd', 'user', 'clawd-cards.service');
const desktop = join(linuxConfig, 'autostart', 'clawd-cards.desktop');
const vbs = join(OURS, 'start.vbs');
const tilde = (p) => p.replace(homedir(), '~');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const quiet = (cmd, args) => spawnSync(cmd, args, { stdio: 'ignore', windowsHide: true }).status === 0;
const read = (p) => JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));

// A path that survives Node upgrades: /opt/homebrew/bin/node, not .../Cellar/node/24.1.0/bin/node.
export function stableNode(env = process.env, exec = process.execPath) {
  if (process.platform === 'win32') return exec;
  const real = realpathSync(exec);
  for (const dir of (env.PATH || '').split(delimiter)) {
    const candidate = join(dir, 'node');
    if (!dir.startsWith('/') || /multishells|_npx|node_modules|\/tmp\//.test(dir)) continue;
    try { if (realpathSync(candidate) === real) return candidate; } catch { /* not here */ }
  }
  return exec;
}

const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const plistFor = (node, script) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array><string>${xml(node)}</string><string>${xml(script)}</string><string>run</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>ThrottleInterval</key><integer>30</integer>
  <key>ProcessType</key><string>Background</string>
</dict>
</plist>
`;
const unitArg = (s) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/%/g, '%%').replace(/\$/g, '$$$$')}"`;
export const unitFor = (node, script) => `[Unit]
Description=Clawd Cards: Discord card animations for Claude Code

[Service]
ExecStart=${unitArg(node)} ${unitArg(script)} run
Restart=on-failure
RestartSec=30

[Install]
WantedBy=default.target
`;
const desktopArg = (s) => `"${s.replace(/(["`$\\])/g, '\\\\$1').replace(/%/g, '%%')}"`;
export const desktopFor = (node, script) => `[Desktop Entry]
Type=Application
Name=Clawd Cards
Exec=${desktopArg(node)} ${desktopArg(script)} run
NoDisplay=true
`;
export const vbsFor = (node, script) => `CreateObject("WScript.Shell").Run """${node}"" ""${script}"" run", 0, False\r\n`;

function startNow() {
  spawn(process.execPath, [SCRIPT, 'run'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
}

function write(path, text, encoding) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text, encoding);
}

// Starts the sync now and at every login. Returns how, for the message.
function addAutostart(node) {
  if (process.platform === 'darwin') {
    write(plist, plistFor(node, SCRIPT));
    const domain = `gui/${process.getuid()}`;
    quiet('launchctl', ['bootout', `${domain}/${LABEL}`]);
    if (quiet('launchctl', ['bootstrap', domain, plist])) return 'login item';
  } else if (process.platform === 'win32') {
    write(vbs, '\uFEFF' + vbsFor(node, SCRIPT), 'utf16le'); // UTF-16 so any user name works
    const ok = quiet('reg', ['add', RUN_KEY, '/v', 'ClawdCards', '/t', 'REG_SZ', '/d', `wscript.exe "${vbs}"`, '/f']);
    startNow();
    return ok ? 'startup entry' : null;
  } else {
    write(unit, unitFor(node, SCRIPT));
    if (quiet('systemctl', ['--user', 'daemon-reload']) && quiet('systemctl', ['--user', 'enable', 'clawd-cards.service'])
      && quiet('systemctl', ['--user', 'restart', 'clawd-cards.service'])) return 'systemd user service';
    rmSync(unit, { force: true });
    write(desktop, desktopFor(node, SCRIPT));
    startNow();
    return 'desktop autostart entry';
  }
  startNow();
  return null;
}

function removeAutostart() {
  if (process.platform === 'darwin') {
    if (existsSync(plist)) quiet('launchctl', ['bootout', `gui/${process.getuid()}/${LABEL}`]);
    rmSync(plist, { force: true });
  } else if (process.platform === 'win32') {
    quiet('reg', ['delete', RUN_KEY, '/v', 'ClawdCards', '/f']);
    rmSync(vbs, { force: true });
  } else {
    if (existsSync(unit)) {
      quiet('systemctl', ['--user', 'disable', '--now', 'clawd-cards.service']);
      rmSync(unit, { force: true });
      quiet('systemctl', ['--user', 'daemon-reload']);
    }
    rmSync(desktop, { force: true });
  }
}

function alive(pidFile) {
  try { return process.kill(Number.parseInt(readFileSync(pidFile, 'utf8'), 10), 0); } catch (e) { return e.code === 'EPERM'; }
}
const running = () => alive(PID);

// Card text the sync can drive, without {project}, {currentFile}, {lastCommit} or tool names.
export function dress(config) {
  const block = (scene, states) => {
    const [first, ...rest] = states.map((state) => ({ details: scene[0] + SUFFIX, state }));
    return { ...first, largeImageText: '{modelPretty}', rotation: rest };
  };
  const leaky = /\{(project|cwd|currentFile|currentTool|topEdited|lastCommit|justShipped|statusVerbose|concurrentList|fileLang)/;
  const presence = (config.presence ??= {});
  const by = (presence.byStatus ??= {});
  by.working = block(SCENES.write[0], ['{todayTokensFmt} tokens today', '{allTokensFmt} tokens all-time', '{allToolsFmt} tool calls · {allSessionsLabel}', '{allHours} · {streakLabel}']);
  by.thinking = block(SCENES.thinking[0], ['{messagesLabel} · {tokensLabel}']);
  by.compacting = { details: 'Compacting context', state: '{modelPretty} · {messagesLabel}', largeImageText: '{modelPretty}' };
  by.shipped = { details: 'Shipped something', state: '{todayTokensFmt} tokens today', largeImageText: 'Just shipped' };
  by.notification = { details: 'Waiting on you', state: '{modelPretty} · {messagesLabel}', largeImageText: '{modelPretty}' };
  const idle = Array.isArray(by.idle?.rotation) ? by.idle.rotation : [
    { details: 'This week · {weekHours}', state: '{weekPromptsLabel} · {weekTokensFmt} tokens', requires: ['weekActiveMs'] },
    { details: '{allHours} on Claude all-time', state: '{allSessionsLabel} · {allMessagesFmt} prompts', requires: ['allSessions'] },
  ];
  by.idle = { details: 'Idle in Claude Code', state: '{modelPretty} · {todayHours} today', largeImageText: '{modelPretty}', rotation: idle.filter((f) => !leaky.test(JSON.stringify(f))) };
  presence.smallImageText = '{modelPretty}';
  presence.largeImageText = '{modelPretty}';
  presence.githubButton = false; // it links to the repo you are working in
  presence.largeImageKey = `${BASE}/sleeping.gif`;
  applyScene(config, 'working', SCENES.write[0]);
  applyScene(config, 'thinking', SCENES.thinking[0]);
  for (const [status, image] of Object.entries(FIXED)) config.statusAssets[status] = `${BASE}/${image}.gif`;
}

// Puts back only what `dress` changed, so later claude-rpc settings are kept.
export function undress(config, before) {
  for (const key of ['presence', 'statusAssets']) {
    if (before[key] === undefined) delete config[key]; else config[key] = before[key];
  }
}

async function save(change) {
  for (let i = 0; i < 10; i++) {
    try { if (updateConfig(CONFIG, change)) return; } catch (e) { if (!/^E(PERM|BUSY|ACCES)$/.test(e.code)) throw e; }
    await sleep(300);
  }
  throw new Error(`Could not save ${tilde(CONFIG)}. Close anything that has it open and try again.`);
}

async function install({ autostart }) {
  if (!existsSync(CONFIG)) {
    console.error('claude-rpc is not set up yet. Run this first, then try again:\n\n  npx claude-rpc setup\n');
    process.exit(1);
  }
  read(CONFIG); // stop here if the settings file is damaged
  mkdirSync(OURS, { recursive: true });
  if (!existsSync(BACKUP)) copyFileSync(CONFIG, BACKUP);
  await save(dress);
  copyFileSync(join(SRC, 'card-sync.mjs'), SCRIPT);
  copyFileSync(join(SRC, 'paths.mjs'), join(OURS, 'paths.mjs'));
  writeFileSync(STATE_DIR, stateDir());
  rmSync(PID, { force: true });
  let how = 'started for now only';
  if (autostart) how = addAutostart(stableNode()) || 'started, but could not be added to login';
  else startNow();
  for (let i = 0; i < 20 && !running(); i++) await sleep(250);
  console.log(running() ? `Clawd is on your card (${how}).` : 'Installed, but the sync did not start. Run "status" for details.');
  console.log('Use Claude Code with the Discord desktop app open to see it.');
  if (!running()) process.exit(1);
}

async function uninstall() {
  removeAutostart();
  let pid = 0;
  try { pid = Number(readFileSync(PID, 'utf8')); } catch { /* not running */ }
  rmSync(PID, { force: true }); // the sync stops itself when this is gone
  for (let i = 0; pid && i < 20; i++) { try { process.kill(pid, 0); } catch { break; } await sleep(250); }
  if (existsSync(BACKUP) && existsSync(CONFIG)) {
    const before = read(BACKUP);
    await save((config) => undress(config, before));
    console.log('Removed. Your previous card is back.');
  } else console.log('Removed.');
  rmSync(OURS, { recursive: true, force: true });
}

async function status() {
  let ok = true;
  const line = (good, label, hint = '') => { ok &&= good; console.log(`${good ? 'ok  ' : 'FAIL'}  ${label}${good || !hint ? '' : `\n      ${hint}`}`); };
  console.log(`clawd-cards ${read(join(SRC, '..', 'package.json')).version}, Node ${process.versions.node}, ${process.platform} ${process.arch}`);
  line(existsSync(CONFIG), `claude-rpc settings (${tilde(CONFIG)})`, 'Run: npx claude-rpc setup');
  let config = {};
  try { config = read(CONFIG); } catch { /* reported above */ }
  line(String(config.statusAssets?.working).startsWith(BASE), 'card uses the Clawd animations', 'Run the install command again.');
  line(running(), 'sync is running', 'Run the install command again.');
  line(stateDirs(STATE_DIR).some((d) => alive(join(d, 'daemon.pid'))), 'claude-rpc is running', 'Run: claude-rpc start');
  let reach = false;
  try { reach = (await fetch(`${BASE}/cooking.gif`, { method: 'HEAD', signal: AbortSignal.timeout(8000) })).ok; } catch { /* offline */ }
  line(reach, 'images are reachable', 'cdn.jsdelivr.net may be blocked on this network.');
  try { console.log(`last sync error: ${tilde(readFileSync(join(OURS, 'sync.log'), 'utf8').trim())}`); } catch { /* none */ }
  if (!ok) process.exitCode = 1;
}

async function main() {
  const [command, ...flags] = process.argv.slice(2);
  if (Number(process.versions.node.split('.')[0]) < 18) throw new Error('Node 18 or newer is required.');
  if (command === 'install') return install({ autostart: !flags.includes('--no-autostart') });
  if (command === 'uninstall') return uninstall();
  if (command === 'status') return status();
  console.log(`Clawd animations for your Discord card, synced to what Claude Code is doing.

  node clawd-cards install                  add them to your claude-rpc card
  node clawd-cards install --no-autostart   same, but only until you log out
  node clawd-cards status                   check that everything is working
  node clawd-cards uninstall                go back to your previous card`);
  if (command && !/^(-h|--help|help)$/.test(command)) process.exitCode = 1;
}

// True for `node src/cli.mjs`, for `node path/to/clawd-cards`, and through npm's links.
const started = process.argv[1] && existsSync(process.argv[1]) ? realpathSync(process.argv[1]) : '';
if (started && [started, join(started, 'src', 'cli.mjs')].some((f) => pathToFileURL(f).href === import.meta.url)) {
  main().catch((e) => { console.error(`Error: ${e.message}`); process.exit(1); });
}
