import fg from 'fast-glob';
import fs from 'fs';
import path from 'path';

export async function scanDirectory(root, config) {
  const patterns = config.extensions.map((ext) => `**/*${ext}`);

  const matches = await fg(patterns, {
    cwd: root,
    absolute: true,
    onlyFiles: true,
    caseSensitiveMatch: false
  });

  const maxBytes = config.maxFileSizeMB * 1024 * 1024;
  const files = [];

  for (const filePath of matches) {
    const size = fs.statSync(filePath).size;

    if (size > maxBytes) {
      console.log(`skipping ${path.basename(filePath)}, exceeds max file size`);
      continue;
    }

    files.push({ path: filePath, name: path.basename(filePath), size });
  }

  return files;
}
