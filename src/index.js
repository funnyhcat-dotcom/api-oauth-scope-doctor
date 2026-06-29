const CHECKS = [
  { id: 'scope-list', points: 10, message: 'Lists available scopes.', test: t => /(scope|scopes)/i.test(t) && /(read|write|admin|openid|profile|offline_access|:\w+)/i.test(t) },
  { id: 'endpoint-mapping', points: 10, message: 'Maps scopes to endpoints/actions.', test: t => /(endpoint|method|GET|POST|PATCH|DELETE|action|permission)/i.test(t) && /(scope|scopes|required)/i.test(t) },
  { id: 'least-privilege', points: 7, message: 'Explains least privilege.', test: t => /(least privilege|minimal scope|minimum scope|only request|narrow)/i.test(t) },
  { id: 'consent', points: 7, message: 'Documents consent screen/user meaning.', test: t => /(consent|user sees|permission prompt|grant|authorize screen|description)/i.test(t) },
  { id: 'tokens', points: 7, message: 'Covers access/refresh tokens.', test: t => /(access token|refresh token|offline_access|expires_in|token lifetime|rotation)/i.test(t) },
  { id: 'incremental-auth', points: 6, message: 'Mentions incremental authorization.', test: t => /(incremental|additional scope|re-authorize|step-up|upgrade)/i.test(t) },
  { id: 'errors', points: 8, message: 'Shows insufficient scope errors.', test: t => /(insufficient_scope|invalid_scope|403|401|error|WWW-Authenticate)/i.test(t) && /```json/i.test(t) },
  { id: 'examples', points: 10, message: 'Includes OAuth examples.', test: t => /(curl|```bash|```json|authorization URL|authorize\?|scope=|token endpoint)/i.test(t) && /(scope|oauth|Bearer)/i.test(t) },
  { id: 'sensitive-scopes', points: 8, message: 'Identifies sensitive/admin scopes.', test: t => /(sensitive|restricted|admin|dangerous|approval|review|write|delete)/i.test(t) },
  { id: 'revocation', points: 6, message: 'Documents revocation.', test: t => /(revoke|revocation|disconnect|remove access|deauthorize)/i.test(t) },
  { id: 'wildcards', points: 5, message: 'Explains wildcard/group scopes.', test: t => /(wildcard|\*|group|implies|includes|hierarchy|parent scope)/i.test(t) },
  { id: 'testing', points: 5, message: 'Mentions testing/dev apps.', test: t => /(test|testing|sandbox|development app|mock|fixture)/i.test(t) },
  { id: 'compatibility', points: 11, message: 'Mentions compatibility/versioning.', test: t => /(version|backward compatible|breaking|migration|deprecat|new scope|remove scope)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') { const n = Number(argv[++i]); if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100'); options.minScore = n; }
    else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditOAuthScopeDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(scope|scopes)/i.test(text) && !/(endpoint|GET|POST|required|permission)/i.test(text)) warnings.push('OAuth scope docs should map scopes to endpoints/actions.');
  if (/(write|delete|admin)/i.test(text) && !/(sensitive|restricted|least privilege|approval)/i.test(text)) warnings.push('Powerful scopes should be labeled sensitive and tied to least privilege guidance.');
  if (/(403|insufficient)/i.test(text) && !/(WWW-Authenticate|insufficient_scope|required scope)/i.test(text)) warnings.push('Insufficient-scope errors should show standard error codes and required scope hints.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'scope-list': 'List every OAuth scope with stable names.',
    'endpoint-mapping': 'Map each endpoint/action to required scopes.',
    'least-privilege': 'Explain least privilege and request only needed scopes.',
    consent: 'Document consent screen labels and user-facing meaning.',
    tokens: 'Explain access tokens, refresh tokens, offline_access, expiry, and rotation.',
    'incremental-auth': 'Explain incremental authorization / requesting additional scopes later.',
    errors: 'Show insufficient_scope/invalid_scope errors and required scope hints.',
    examples: 'Add OAuth authorization URL, token, and API call examples.',
    'sensitive-scopes': 'Label sensitive/admin scopes and review requirements.',
    revocation: 'Document revocation/disconnect behavior.',
    wildcards: 'Explain wildcard, grouped, parent, or implied scopes if any.',
    testing: 'Mention sandbox/dev app testing for scopes.',
    compatibility: 'Explain compatibility rules for adding/removing/changing scopes.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-oauth-scope-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
