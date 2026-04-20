#!/usr/bin/env node
/**
 * Reads test-results/results.json (Playwright JSON reporter) and emits
 * test-results/summary.csv — drop-in import for the metrics tab of the
 * deliverable spreadsheet.
 *
 * Usage:
 *   node src/utils/export-results.js
 */
const fs = require('fs');
const path = require('path');

const INPUT = path.join(process.cwd(), 'test-results', 'results.json');
const OUTPUT = path.join(process.cwd(), 'test-results', 'summary.csv');

if (!fs.existsSync(INPUT)) {
  console.error(`Missing ${INPUT}. Run \`npm test\` first.`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(INPUT, 'utf-8'));

const rows = [['Suite', 'Test', 'Status', 'Duration (ms)', 'Project', 'Error']];

function walk(suite, parent = '') {
  const name = parent ? `${parent} > ${suite.title}` : suite.title;
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      const result = t.results?.[0];
      rows.push([
        name,
        spec.title,
        result?.status ?? 'unknown',
        String(result?.duration ?? 0),
        t.projectName ?? '',
        (result?.error?.message ?? '').replace(/\s+/g, ' ').slice(0, 200),
      ]);
    }
  }
  for (const child of suite.suites ?? []) walk(child, name);
}

for (const root of data.suites ?? []) walk(root);

const csv = rows
  .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
  .join('\n');
fs.writeFileSync(OUTPUT, csv);

const totals = rows.slice(1).reduce(
  (acc, r) => {
    acc.total++;
    acc[r[2]] = (acc[r[2]] ?? 0) + 1;
    return acc;
  },
  { total: 0 }
);

console.log(`Wrote ${OUTPUT}`);
console.log('Totals:', totals);
