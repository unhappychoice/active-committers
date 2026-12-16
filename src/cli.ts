import { appendFile } from 'node:fs/promises';
import { collect } from './collect/index.js';
import { renderSite } from './render/site.js';
import { loadStore, saveStore } from './store/index.js';
import type { Store } from './types.js';

const COMMANDS: Record<string, (store: Store, now: Date) => Promise<void>> = {
  collect: async (store, now) => {
    const result = await collect(store, now).finally(() => saveStore(store));
    console.log(`progressed ${result.progressed}, remaining ${result.remaining}`);
    await setOutput('changed', String(result.progressed > 0));
    await setOutput('remaining', String(result.remaining));
  },
  render: (store, now) => renderSite(store, now),
};

const setOutput = async (name: string, value: string): Promise<void> => {
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
};

const main = async (): Promise<void> => {
  const command = COMMANDS[process.argv[2] ?? ''];
  if (!command) throw new Error(`usage: cli.js <${Object.keys(COMMANDS).join('|')}>`);
  await command(await loadStore(), new Date());
};

await main();
