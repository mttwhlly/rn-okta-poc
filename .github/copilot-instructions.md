# Okta Expo App - AI Coding Instructions

## Project Overview

This is a React Native mobile app built with **Expo** that implements **Okta OAuth 2.0 authentication** with hardware-backed passkey requirements and optional biometric authentication (Face ID/Touch ID).

## Architecture & Key Components

### Authentication Flow (3-layer pattern)
1. **config.ts** - Okta OAuth configuration (issuer, clientId, redirectUri, scopes)
2. **AuthContext.tsx** - React Context managing auth state, token storage, and Okta integration
3. **Screens** (LoginScreen.tsx, HomeScreen.tsx) - UI components consuming AuthContext

### Critical Integration Points
- **Okta React Native SDK** (`@okta/okta-react-native`) - handles OAuth PKCE flow
- **Expo AuthSession** - manages secure browser redirect flow
- **Expo SecureStore** - persists tokens (iOS Keychain/Android Keystore)
- **Expo LocalAuthentication** - Face ID/Touch ID integration

### Security Architecture
- **Hardware-backed keys required** (`requireHardwareBackedKeyStore: true`)
- **PKCE flow** for native OAuth (no client secret in app)
- **Redirect URIs** use custom scheme `oktaexpoapp:/callback` and `oktaexpoapp:/logout`
- **Token storage** is always in secure hardware (never AsyncStorage)

## Key Workflows

### Development
```bash
npm start          # Start Expo dev server
npm run ios        # iOS simulator (requires macOS + Xcode)
npm run android    # Android emulator
```

### Production Builds
```bash
eas build --platform ios     # Requires EAS CLI setup
eas build --platform android
```

**Note**: Update bundle identifiers in `app.json` before building:
- iOS: `ios.bundleIdentifier`
- Android: `android.package`

## Project-Specific Conventions

### Configuration Pattern - CRITICAL SECURITY
- **NEVER commit real Okta credentials** - `config.ts` uses environment variables
- **Always use `.env` locally** - copy `.env.example` to `.env` and fill in values
- **For production**: Use EAS Secrets (`eas secret:create`) or CI/CD secrets
- OAuth scopes: Always include `['openid', 'profile', 'email', 'offline_access']` for refresh tokens
- Redirect URIs must match exactly between Okta Admin Console and environment variables

### Environment Variables (Required)
All Okta credentials must be in environment variables:
```bash
EXPO_PUBLIC_OKTA_ISSUER=https://your-domain.okta.com/oauth2/default
EXPO_PUBLIC_OKTA_CLIENT_ID=your_actual_client_id
EXPO_PUBLIC_OKTA_REDIRECT_URI=oktaexpoapp:/callback
EXPO_PUBLIC_OKTA_LOGOUT_REDIRECT_URI=oktaexpoapp:/logout
```

### Files That MUST Be in .gitignore
- `config.ts` (if it contains hardcoded credentials)
- `.env` and `.env.*` (except `.env.example`)
- Any file with `okta-credentials` or `okta-config` in the name

### Biometric Feature Pattern
- **Optional by default** (`biometricConfig.optional: true`)
- Check availability with `LocalAuthentication.hasHardwareAsync()`
- Check enrollment with `LocalAuthentication.isEnrolledAsync()`
- Store preference in SecureStore, never assume availability

### Error Handling
- Okta errors return in redirect URI query params (check `AuthSession.result.type`)
- Network failures during token exchange need retry logic
- Biometric cancellations should gracefully fall back to Okta login

## Integration Requirements

### Okta App Configuration (Admin Console)
1. **Application Type**: Native Application
2. **Grant Types**: Authorization Code only (PKCE implicit)
3. **Redirect URIs**: Must include `oktaexpoapp:/callback` and `oktaexpoapp:/logout`
4. **Authenticators**: Enable "Security Key or Biometric" for passkey support

### Expo Permissions (app.json)
- `ios.infoPlist.NSFaceIDUsageDescription` - Required for Face ID
- Custom scheme in `scheme` field must match redirect URI prefix

## Code Patterns to Follow

### Authentication Context Usage
```typescript
const { isAuthenticated, user, login, logout } = useAuth();
```

### Biometric Check Pattern
```typescript
const hasHardware = await LocalAuthentication.hasHardwareAsync();
const isEnrolled = await LocalAuthentication.isEnrolledAsync();
if (hasHardware && isEnrolled) {
  // Offer biometric option
}
```

### Secure Token Storage
```typescript
await SecureStore.setItemAsync('userToken', token);
const token = await SecureStore.getItemAsync('userToken');
```

## Common Pitfalls

- **Don't use `AsyncStorage`** for tokens - always use `SecureStore`
- **Redirect URIs are case-sensitive** - must match Okta exactly
- **Passkey requires HTTPS** in Okta issuer URL (no http://)
- **Biometric enrollment can change** - always check before authenticate
- **Expo Go has limitations** - some features require dev builds (`npx expo prebuild`)
- **Never commit credentials** - always use environment variables or EAS Secrets

## Security Checklist Before Public Commit

- [ ] `config.ts` uses environment variables (no hardcoded credentials)
- [ ] `.env` is in `.gitignore`
- [ ] `.env.example` exists with placeholder values only
- [ ] No Okta domain, client ID, or secrets in any committed file
- [ ] README.md has instructions for setting up `.env`
- [ ] `git log` doesn't contain credentials in history (use `git filter-branch` if needed)

## File References

- `config.ts` - OAuth and biometric configuration (environment variables)
- `.env.example` - Template for local environment setup
- `AuthContext.tsx` - All authentication logic and token management
- `screens/LoginScreen.tsx` - Okta sign-in button and flow initiation
- `screens/HomeScreen.tsx` - User profile display and biometric settings
- `app.json` - Bundle IDs, permissions, and custom URL scheme
