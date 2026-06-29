import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { auditOAuthScopeDocs, formatReport, parseArgs } from '../src/index.js';

const good = readFileSync(new URL('../examples/good.md', import.meta.url), 'utf8');
const bad = readFileSync(new URL('../examples/bad.md', import.meta.url), 'utf8');

test('good OAuth scope docs score highly', () => {
  const report = auditOAuthScopeDocs(good, { minScore: 90 });
  assert.equal(report.passed, true);
  assert.ok(report.score >= 95);
});

test('bad docs fail with recommendations', () => {
  const report = auditOAuthScopeDocs(bad, { minScore: 80 });
  assert.equal(report.passed, false);
  assert.ok(report.score < 25);
  assert.ok(report.recommendations.some(r => r.includes('OAuth scope')));
});

test('warnings catch OAuth scope rough edges', () => {
  const report = auditOAuthScopeDocs('scopes write delete admin 403 insufficient', { minScore: 1 });
  assert.ok(report.warnings.length >= 3);
});

test('formats readable report', () => {
  assert.match(formatReport(auditOAuthScopeDocs(bad)), /api-oauth-scope-doctor score/);
});

test('parses args', () => {
  assert.deepEqual(parseArgs(['docs.md', '--min-score', '90', '--json']), { file: 'docs.md', minScore: 90, json: true, help: false, expectFail: false });
});
