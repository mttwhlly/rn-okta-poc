# Pre-Commit Security Checklist

Before every commit, verify:

## 🔒 Sensitive Data Check

- [ ] No real Okta credentials in any file
- [ ] `config.ts` uses environment variables only
- [ ] `.env` is in `.gitignore`
- [ ] `.env.example` has placeholder values only

## 🔍 Git Status Verification

```bash
# Check what will be committed
git status

# View staged changes
git diff --cached

# Search for sensitive patterns in staged files
git diff --cached | grep -i "trial-4652411"  # Your Okta domain
git diff --cached | grep -i "0oayo7mlx"      # Your client ID
```

## 🚨 Quick Scan Commands

Run these before `git push`:

```bash
# Check for hardcoded domains
git grep -i "okta.com" $(git diff --cached --name-only)

# Check for client IDs (20-char alphanumeric)
git grep -E "[0-9a-zA-Z]{20}" $(git diff --cached --name-only)

# Verify config.ts uses env vars
git diff --cached config.ts | grep "process.env"
```

## ✅ Safe to Commit If:

- `config.ts` contains `process.env.EXPO_PUBLIC_OKTA_*`
- `.env.example` has `YOUR_OKTA_DOMAIN` placeholders
- No files with real credentials are staged
- `.gitignore` includes `.env` and `config.ts`

## ❌ DO NOT Commit If:

- You see actual Okta domains or client IDs
- `config.ts` has hardcoded strings
- `.env` is staged for commit
- Any credential files are in `git status`

## 🆘 If You Accidentally Committed Secrets

1. **Stop** - don't push!
2. **Undo** the commit: `git reset --soft HEAD~1`
3. **Fix** the files
4. **Verify** with checklist again
5. **Commit** safely

If already pushed, see `SECURITY.md` for credential rotation steps.
