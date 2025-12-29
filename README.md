# Okta Expo Authentication App

A React Native mobile application built with Expo that demonstrates Okta authentication with passkey support and optional biometric authentication (Face ID/Touch ID).

## ⚠️ Security Notice

**This app requires Okta credentials that should NEVER be committed to version control.**

Before running:
1. Copy `.env.example` to `.env`
2. Fill in your actual Okta credentials in `.env`
3. Verify `.env` is in `.gitignore`

## Features

- ✅ Okta OAuth 2.0 authentication with PKCE
- 🔐 Hardware-backed passkey requirement
- 👆 Optional biometric authentication (Face ID/Touch ID)
- 📱 iOS and Android support
- 🔒 Secure token storage
- 🎨 Clean, modern UI

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v18 or later)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your iOS/Android device (for testing)
- An Okta developer account

## Okta Setup

### 1. Create an Okta Developer Account

1. Go to [https://developer.okta.com/signup/](https://developer.okta.com/signup/)
2. Sign up for a free developer account
3. Note your Okta domain (e.g., `dev-12345.okta.com`)

### 2. Create a Native Application

1. Log in to your Okta Admin Console
2. Navigate to **Applications** > **Applications**
3. Click **Create App Integration**
4. Select **OIDC - OpenID Connect**
5. Choose **Native Application**
6. Configure the application:
   - **App integration name**: Your app name (e.g., "Okta Expo App")
   - **Grant type**: Authorization Code
   - **Sign-in redirect URIs**: `oktaexpoapp:/callback`
   - **Sign-out redirect URIs**: `oktaexpoapp:/logout`
   - **Controlled access**: Allow everyone in your organization to access (or customize)
7. Click **Save**
8. Note your **Client ID**

### 3. Enable Passkey/WebAuthn (Optional but Recommended)

1. In your Okta Admin Console, navigate to **Security** > **Authenticators**
2. Click **Add Authenticator**
3. Select **Security Key or Biometric**
4. Configure and enable the authenticator
5. Update your authentication policies to require or allow WebAuthn

## Installation

1. Clone or download this project:

```bash
cd okta-expo-app
```

2. Install dependencies:

```bash
npm install
```

3. **Configure environment variables** (REQUIRED):

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your Okta credentials
# Never commit .env to version control!
```

4. Update `.env` with your Okta values:

```env
EXPO_PUBLIC_OKTA_ISSUER=https://your-domain.okta.com/oauth2/default
EXPO_PUBLIC_OKTA_CLIENT_ID=your_client_id_here
EXPO_PUBLIC_OKTA_REDIRECT_URI=oktaexpoapp:/callback
EXPO_PUBLIC_OKTA_LOGOUT_REDIRECT_URI=oktaexpoapp:/logout
```

## Running the App

### Development Mode

Start the Expo development server:

```bash
npm start
```

### Run on iOS

```bash
npm run ios
```

Note: You need a Mac with Xcode installed to run iOS builds locally. Alternatively, use the Expo Go app on your iPhone.

### Run on Android

```bash
npm run android
```

Or use the Expo Go app on your Android device.

### Using Expo Go

1. Install Expo Go on your device:
   - [iOS](https://apps.apple.com/app/expo-go/id982107779)
   - [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Run `npm start` and scan the QR code with:
   - iOS: Camera app
   - Android: Expo Go app

## Building for Production

### iOS

1. Update the bundle identifier in `app.json`:

```json
"ios": {
  "bundleIdentifier": "com.yourcompany.oktaexpoapp"
}
```

2. Build the iOS app:

```bash
eas build --platform ios
```

### Android

1. Update the package name in `app.json`:

```json
"android": {
  "package": "com.yourcompany.oktaexpoapp"
}
```

2. Build the Android app:

```bash
eas build --platform android
```

## Project Structure

```
okta-expo-app/
├── App.tsx                 # Main app component with navigation
├── AuthContext.tsx         # Authentication context and logic
├── config.ts              # Okta and biometric configuration
├── screens/
│   ├── LoginScreen.tsx    # Login screen with Okta sign-in
│   └── HomeScreen.tsx     # Home screen with user profile
├── app.json               # Expo configuration
├── package.json           # Dependencies
└── README.md             # This file
```

## How It Works

### Authentication Flow

1. **Initial Load**: App checks if user is authenticated
2. **Login**: User taps "Sign In with Okta" button
3. **Okta Browser**: Opens Okta login in a secure browser
4. **Passkey**: User authenticates with passkey (required)
5. **Redirect**: Browser redirects back to app with auth code
6. **Token Exchange**: App exchanges code for tokens
7. **User Data**: App fetches user profile
8. **Biometric Setup**: User can optionally enable biometric auth

### Biometric Authentication

- **Availability Check**: App checks if device supports Face ID/Touch ID
- **Enrollment Check**: Verifies if user has set up biometrics
- **Optional**: Users can enable/disable biometric auth in settings
- **Secure Storage**: Biometric preference stored in SecureStore
- **Session Validation**: If enabled, requires biometric on app launch

### Security Features

- **Hardware-backed Keys**: Passkey uses secure hardware (TEE/Secure Enclave)
- **Secure Storage**: Tokens stored in iOS Keychain/Android Keystore
- **PKCE**: Proof Key for Code Exchange for enhanced OAuth security
- **No Password Storage**: App never handles or stores passwords

## Configuration Options

### Biometric Settings

In `config.ts`, you can customize biometric behavior:

```typescript
export const biometricConfig = {
  enabled: true,                    // Enable biometric feature
  optional: true,                   // Make it optional vs required
  promptMessage: 'Authenticate to access your account',
  fallbackToPasscode: true,        // Allow device passcode as fallback
};
```

### Okta Settings

In `config.ts`, customize authentication:

```typescript
export const oktaConfig = {
  // ... other settings
  scopes: ['openid', 'profile', 'email', 'offline_access'],
  requireHardwareBackedKeyStore: true,  // Require passkey support
};
```

## Troubleshooting

### Common Issues

**Issue**: "Invalid redirect URI"
- **Solution**: Verify redirect URIs in Okta app match `config.ts`

**Issue**: Biometric not available
- **Solution**: Ensure device has Face ID/Touch ID and it's enrolled

**Issue**: Build fails on iOS
- **Solution**: Run `npx expo prebuild` and check bundle identifier

**Issue**: Authentication fails
- **Solution**: Check Okta domain and client ID are correct

### Debugging

Enable debug logging by adding this to `AuthContext.tsx`:

```typescript
console.log('Okta Config:', oktaConfig);
```

## Security Considerations

- **Never commit `.env` or `config.ts`** with real credentials to version control
- Use environment variables for all deployments
- For EAS builds, use: `eas secret:create --name EXPO_PUBLIC_OKTA_CLIENT_ID --value "your_client_id"`
- Implement certificate pinning for production apps
- Regularly rotate Okta client credentials
- Monitor Okta logs for suspicious activity
- Review `.gitignore` before every commit

## Next Steps

- Add refresh token rotation
- Implement multi-factor authentication
- Add device biometric enrollment check
- Create custom Okta sign-in page
- Add error boundary and retry logic
- Implement analytics tracking

## Resources

- [Okta Developer Documentation](https://developer.okta.com/docs/)
- [Okta React Native SDK](https://github.com/okta/okta-react-native)
- [Expo Documentation](https://docs.expo.dev/)
- [Expo Local Authentication](https://docs.expo.dev/versions/latest/sdk/local-authentication/)

## License

MIT

## Support

For issues related to:
- **Okta**: Check [Okta Developer Forums](https://devforum.okta.com/)
- **Expo**: Check [Expo Forums](https://forums.expo.dev/)
- **This App**: Open an issue in the repository
