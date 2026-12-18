import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSeed } from './seed.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = process.env.DATA_DIR || path.join(root, 'data');
const dbFile = process.env.DB_FILE || path.join(dataDir, 'bodendip.json');
let writeQueue = Promise.resolve();

async function writeData(data) {
  await fs.mkdir(dataDir, { recursive: true });
  const temporary = `${dbFile}.${process.pid}.tmp`;
  await fs.writeFile(temporary, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(temporary, dbFile);
}

export async function initStore() {
  try {
    const existing = JSON.parse(await fs.readFile(dbFile, 'utf8'));
    if (!Array.isArray(existing.properties) || !Array.isArray(existing.leads)) {
      throw new Error('Invalid data structure');
    }
  } catch (error) {
    if (error.code !== 'ENOENT' && error.message !== 'Invalid data structure') {
      console.warn('Store initialization:', error.message);
    }
    await writeData(createSeed());
  }
}

export async function readData() {
  return JSON.parse(await fs.readFile(dbFile, 'utf8'));
}

export function updateData(mutator) {
  const operation = writeQueue.then(async () => {
    const data = await readData();
    const result = await mutator(data);
    await writeData(data);
    return result;
  });
  writeQueue = operation.catch(() => {});
  return operation;
}
