#!/usr/bin/env node
import { loadConfig } from './src/config.js';
import { run } from './src/uploader.js';

const targetDir = process.argv[2];
const targetWorkspace = process.argv[3];

if (!targetDir) {
  console.error('usage: node index.js <folder> [optional-workspace-name]');
  process.exit(1);
}

const config = loadConfig();

run(targetDir, targetWorkspace, config).catch((err) => {
  console.error(err.message);
  process.exit(1);
});
