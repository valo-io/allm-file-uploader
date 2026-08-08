import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const defaults = {
  extensions: ['.md'],
  maxFileSizeMB: 50,
  requestsPerSecond: 2,
  timeoutMs: 30000,
  maxRetries: 3,
  retryDelayMs: 2000,
  disableCustomFolder: false,
  markDoneFiles: true,
  doneSuffix: '.done'
};

export function loadConfig() {
  const configPath = path.join(rootDir, 'config.json');
  const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  const config = { ...defaults, ...raw };

  if (!config.apiUrl) throw new Error('config.json is missing apiUrl');
  if (!config.apiKey || config.apiKey === 'YOUR-API-KEY-HERE') {
    throw new Error('config.json is missing a valid apiKey');
  }

  return config;
}
