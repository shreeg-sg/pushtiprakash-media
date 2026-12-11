#!/usr/bin/env node
/**
 * Generates src/assets/mock/content_versions.json with short SHA-256 content hashes
 * for all JSON files under src/assets/mock/.
 *
 * Usage (from your media repo/folder root):
 *   node generate-versions.js
 *
 * Optional custom base folder:
 *   node generate-versions.js path/to/mock
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const BASE_DIR = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, 'src', 'assets', 'mock');

if (!fs.existsSync(BASE_DIR)) {
  console.error(`Error: Directory not found: ${BASE_DIR}`);
  process.exit(1);
}

const versions = {};

function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scan(fullPath);
    } else if (entry.name.endsWith('.json') && entry.name !== 'content_versions.json') {
      const relPath = path.relative(BASE_DIR, fullPath).replace(/\\/g, '/');
      const hash = crypto
        .createHash('sha256')
        .update(fs.readFileSync(fullPath))
        .digest('hex')
        .slice(0, 12);
      versions[relPath] = hash;
    }
  }
}

scan(BASE_DIR);

const sorted = Object.fromEntries(
  Object.entries(versions).sort(([a], [b]) => a.localeCompare(b))
);
const outPath = path.join(BASE_DIR, 'content_versions.json');
fs.writeFileSync(outPath, JSON.stringify(sorted, null, 2) + '\n', 'utf8');
console.log(`Updated ${outPath} with ${Object.keys(sorted).length} JSON files.`);
