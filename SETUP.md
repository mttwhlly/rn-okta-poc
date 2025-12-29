# Quick Setup Guide

Follow these steps to get your Okta Expo app running:

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Okta

### A. Create Okta Application

1. Go to https://developer.okta.com/signup/
2. Create a free account
3. In the Admin Console, go to **Applications** > **Create App Integration**
4. Select:
   - Sign-in method: **OIDC**
   - Application type: **Native Application**
5. Configure:
   - Name: "Okta Expo App"
   - Grant types: Check "Authorization Code"
   - Sign-in redirect URIs: `oktaexpoapp:/callback`
   - Sign-out redirect URIs: `oktaexpoapp:/logout`
6. Click **Save**
7. Copy your **Client ID**

### B. Update config.ts

Open `config.ts` and update:

```typescript
export const oktaConfig = {
  issuer: 'https://YOUR_OKTA_DOMAIN/oauth2/default', // e.g., 'https://dev-12345.okta.com/oauth2/default'
  clientId: 'YOUR_CLIENT_ID',                        // From step A.7
  // ... rest stays the same
};
```

## Step 3: Update App Identifiers

### iOS Bundle Identifier

In `app.json`, update:

```json
"ios": {
  "bundleIdentifier": "com.yourcompany.oktaexpoapp"  // Change to your domain
}
```

### Android Package Name

In `app.json`, update:

```json
"android": {
  "package": "com.yourcompany.oktaexpoapp"  // Change to match iOS
}
```

## Step 4: Enable Passkey in Okta (Recommended)

1. In Okta Admin Console, go to **Security** > **Authenticators**
2. Click **Add Authenticator**
3. Select **Security Key or Biometric**
4. Click **Add**
5. Set it to **Required** or **Optional** for your app
6. Go to **Security** > **Authentication Policies**
7. Edit your policy to include WebAuthn/Security Key

## Step 5: Run the App

### Option A: Development with Expo Go

```bash
npm start
```

Then:
- **iOS**: Open Camera app and scan QR code
- **Android**: Open Expo Go app and scan QR code

### Option B: Build for Device

**iOS:**
```bash
npx expo run:ios
```

**Android:**
```bash
npx expo run:android
```

## Testing the App

1. Launch the app
2. Tap "Sign In with Okta"
3. Enter your Okta credentials
4. Complete passkey authentication (if enabled)
5. You'll be redirected to the home screen
6. Enable biometric authentication (optional)
7. Close and reopen the app to test biometric auth

## Troubleshooting

### Issue: "Invalid redirect URI"

**Cause**: Redirect URI in Okta doesn't match the app
**Solution**: 
1. Check `config.ts` has `redirectUri: 'oktaexpoapp:/callback'`
2. Check Okta app has same URI in redirect URIs list

### Issue: "Biometric not available"

**Cause**: Device doesn't have Face ID/Touch ID or it's not enrolled
**Solution**:
1. Check device supports biometrics
2. Go to Settings and enroll Face ID/Touch ID
3. App will auto-detect availability

### Issue: App crashes on login

**Cause**: Missing or incorrect Okta configuration
**Solution**:
1. Verify `issuer` URL is correct (include `/oauth2/default`)
2. Verify `clientId` matches your Okta app
3. Check console logs for specific error

### Issue: Build fails

**Cause**: Missing native modules or configuration
**Solution**:
```bash
npx expo prebuild --clean
```

Then rebuild:
```bash
npx expo run:ios  # or run:android
```

## Next Steps

Once your app is running:

1. **Test Authentication**: Try signing in and out
2. **Enable Biometrics**: Go to home screen and toggle biometric auth
3. **Test Biometric Login**: Close app and reopen to test
4. **Customize UI**: Modify screens in `screens/` directory
5. **Add Features**: Extend functionality as needed

## Production Deployment

When ready for production:

1. Update bundle identifiers to your domain
2. Create production Okta app (separate from dev)
3. Enable proper error tracking (e.g., Sentry)
4. Add certificate pinning for API calls
5. Submit to App Store / Play Store

## Need Help?

- **Okta Issues**: https://devforum.okta.com/
- **Expo Issues**: https://forums.expo.dev/
- **React Native**: https://reactnative.dev/help

## Security Checklist

Before deploying to production:

- [ ] Environment variables are not hardcoded
- [ ] .env file is in .gitignore
- [ ] Using production Okta domain
- [ ] Certificate pinning enabled
- [ ] Error messages don't expose sensitive info
- [ ] Tokens are stored securely
- [ ] Refresh token rotation implemented
- [ ] Session timeout configured
- [ ] Biometric timeout configured
