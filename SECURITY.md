# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it by emailing [matt@mattwhalley.com] or opening a private security advisory on GitHub.

## Secure Configuration

This application requires Okta OAuth credentials that **must never be committed to version control**.

### Setup Instructions

1. **Never commit** the following files:
   - `config.ts` with real credentials
   - `.env` files
   - Any file containing Okta domain, client ID, or secrets

2. **Always use** environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. **Verify before committing**:
   ```bash
   git status
   git diff --cached
   # Ensure no sensitive data is staged
   ```

## Known Sensitive Data

The following information should NEVER appear in commits:

- Okta domain (e.g., `trial-4652411.okta.com`)
- Client IDs (e.g., `0oayo7mlxpv85mFKx697`)
- Access tokens or refresh tokens
- API keys or secrets
- Custom redirect URI schemes that reveal Okta domain

## Production Deployment

For production builds:

1. Use EAS Secrets:
   ```bash
   eas secret:create --name EXPO_PUBLIC_OKTA_ISSUER --value "https://your-domain.okta.com/oauth2/default"
   eas secret:create --name EXPO_PUBLIC_OKTA_CLIENT_ID --value "your_client_id"
   ```

2. Or use your CI/CD platform's secret management (GitHub Actions Secrets, etc.)

## Security Best Practices

- ✅ Tokens stored in iOS Keychain / Android Keystore
- ✅ PKCE flow for OAuth (no client secret)
- ✅ Hardware-backed keys required for passkeys
- ✅ Biometric authentication optional
- ✅ HTTPS required for all Okta communication

## Compromised Credentials

If you accidentally commit credentials:

1. **Immediately rotate** them in Okta Admin Console
2. **Remove from git history**:
   ```bash
   git filter-branch --force --index-filter \
     'git rm --cached --ignore-unmatch config.ts' \
     --prune-empty --tag-name-filter cat -- --all
   git push origin --force --all
   ```
3. **Verify** with: `git log --all -- config.ts`
