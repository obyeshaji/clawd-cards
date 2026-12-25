// Where claude-rpc keeps its settings and session state on each system.
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

export function configDir(platform = process.platform, env = process.env, home = homedir()) {
  if (platform === 'win32') return join(env.APPDATA || join(home, 'AppData', 'Roaming'), 'claude-rpc');
  if (platform === 'darwin') return join(home, 'Library', 'Application Support', 'claude-rpc');
  return join(env.XDG_CONFIG_HOME || join(home, '.config'), 'claude-rpc');
}

export const stateDir = () => process.env.CLAWD_CARDS_STATES || join(tmpdir(), 'claude-rpc');
