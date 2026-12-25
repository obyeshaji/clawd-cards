// Where claude-rpc keeps its settings and session state on each system.
import { readFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

export function configDir(platform = process.platform, env = process.env, home = homedir()) {
  if (platform === 'win32') return join(env.APPDATA || join(home, 'AppData', 'Roaming'), 'claude-rpc');
  if (platform === 'darwin') return join(home, 'Library', 'Application Support', 'claude-rpc');
  return join(env.XDG_CONFIG_HOME || join(home, '.config'), 'claude-rpc');
}

export const stateDir = () => join(tmpdir(), 'claude-rpc');

// A program started at login can get a different temp folder from one started in a
// terminal (Git Bash on Windows, for example), so also look where the installer saw it.
export function stateDirs(recordFile) {
  let recorded = '';
  try { recorded = readFileSync(recordFile, 'utf8').trim(); } catch { /* not recorded */ }
  return [...new Set([stateDir(), recorded].filter(Boolean))];
}
