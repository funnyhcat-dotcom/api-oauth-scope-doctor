# api-oauth-scope-doctor

A tiny zero-dependency CLI that grades API OAuth scope documentation quality. It helps teams document scope lists, endpoint mappings, least privilege, consent screens, access/refresh tokens, incremental authorization, insufficient-scope errors, sensitive scopes, revocation, wildcard scopes, testing, and compatibility.

## Why people use it

OAuth scope docs should answer:

- Which scopes exist and what do they allow?
- Which endpoint or action requires which scope?
- What will the user see on the consent screen?
- Which scopes are sensitive, admin-only, or restricted?
- How do access tokens, refresh tokens, and `offline_access` behave?
- How do apps request more scopes later?
- What error does the API return for missing scopes?

`api-oauth-scope-doctor` turns those questions into a repeatable score.

## Run

```bash
npx api-oauth-scope-doctor docs/oauth-scopes.md
npx api-oauth-scope-doctor README.md --min-score 90
npx api-oauth-scope-doctor docs/oauth-scopes.md --json
```

No dependencies. Node.js 18+.

## What it checks

- Available OAuth scopes
- Endpoint/action to required-scope mapping
- Least privilege guidance
- Consent screen/user-facing meaning
- Access tokens, refresh tokens, `offline_access`, expiry, rotation
- Incremental authorization
- `insufficient_scope` / `invalid_scope` errors
- OAuth flow and Bearer token examples
- Sensitive/admin scope labeling
- Revocation/disconnect behavior
- Wildcard/group/implied scopes
- Sandbox/testing guidance
- Compatibility/versioning for scope changes

## CLI

```text
api-oauth-scope-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]
```

Exit codes:

- `0` passes the minimum score
- `1` fails the minimum score
- `2` invalid CLI usage or unreadable file

## Development

```bash
npm test
npm run check
```

## License

MIT
