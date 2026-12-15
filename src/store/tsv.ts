import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export const readTsv = async (path: string): Promise<string[][]> =>
  (await readOr(path, ''))
    .split('\n')
    .filter((line) => line.length > 0)
    .map((line) => line.split('\t'));

export const writeTsv = async (path: string, rows: string[][]): Promise<void> => {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, rows.map((row) => row.map(clean).join('\t')).join('\n').concat('\n'));
};

export const listFiles = (dir: string, extension: string): Promise<string[]> =>
  readdir(dir)
    .then((files) => files.filter((file) => file.endsWith(extension)).sort())
    .catch(() => []);

export const readOr = (path: string, fallback: string): Promise<string> =>
  readFile(path, 'utf8').catch(() => fallback);

const clean = (value: string): string => value.replace(/[\t\r\n]+/g, ' ');
