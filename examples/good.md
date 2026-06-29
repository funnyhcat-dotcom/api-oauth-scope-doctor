# OAuth scopes

Use the narrowest scope that allows the action your app needs. Apps should follow least privilege and request additional scopes only when a user reaches a feature that needs them.

## Scope list and consent text

| Scope | Consent screen description | Sensitivity |
|---|---|---|
| `customers:read` | View customer records | normal |
| `customers:write` | Create and update customer records | sensitive write scope |
| `payments:read` | View payments | normal |
| `payments:write` | Create refunds and payment adjustments | restricted, requires review |
| `admin:users` | Manage workspace users and roles | admin, requires approval |
| `offline_access` | Keep access when the user is offline | sensitive refresh token scope |

Wildcard scopes such as `customers:*` are available only to first-party apps. `customers:*` implies `customers:read` and `customers:write`; third-party apps must request explicit scopes.

## Endpoint mapping

| Method | Endpoint | Required scope |
|---|---|---|
| GET | `/v1/customers` | `customers:read` |
| POST | `/v1/customers` | `customers:write` |
| PATCH | `/v1/customers/{id}` | `customers:write` |
| GET | `/v1/payments` | `payments:read` |
| POST | `/v1/payments/{id}/refunds` | `payments:write` |
| DELETE | `/v1/users/{id}` | `admin:users` |

## Authorization example

```bash
open 'https://auth.example.com/oauth/authorize?response_type=code&client_id=cli_123&redirect_uri=https%3A%2F%2Fapp.example.com%2Fcallback&scope=customers%3Aread%20payments%3Aread&state=random'
```

```bash
curl -X POST 'https://auth.example.com/oauth/token' \
  -d 'grant_type=authorization_code' \
  -d 'code=AUTH_CODE' \
  -d 'redirect_uri=https://app.example.com/callback'
```

```bash
curl 'https://api.example.com/v1/customers' \
  -H 'Authorization: Bearer ACCESS_TOKEN'
```

Access tokens expire in 1 hour. Refresh tokens are issued only when `offline_access` is granted and rotate on every use.

## Incremental authorization and revocation

If an app later needs `payments:write`, redirect the user through incremental authorization with only the additional scope. Users can revoke or disconnect an app from account settings. Revocation immediately invalidates access tokens and refresh tokens.

## Errors

Missing or invalid scopes return `403 insufficient_scope` and include a `WWW-Authenticate` header with the required scope.

```json
{
  "error": {
    "code": "insufficient_scope",
    "message": "This endpoint requires payments:write",
    "details": [
      { "required_scope": "payments:write", "granted_scopes": ["payments:read"] }
    ]
  }
}
```

## Testing and compatibility

Use sandbox apps to test consent prompts, token lifetime, and missing-scope errors. Adding a new optional scope is backward compatible. Removing a scope, changing endpoint mappings, broadening a scope silently, or changing `offline_access` refresh token behavior is a breaking authorization change requiring migration notes and a deprecation window.
