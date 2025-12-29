// filepath: /Users/mattwhalley/Projects/rn-okta-poc/okta-expo-app/config.example.ts
// Copy this to config.ts and fill in your values
export const oktaConfig = {
  clientId: 'YOUR_CLIENT_ID',
  redirectUri: 'oktaexpoapp:/callback',
  endSessionRedirectUri: 'oktaexpoapp:/callback',
  issuer: 'https://YOUR_OKTA_DOMAIN/oauth2/default',
  scopes: ['openid', 'profile', 'email', 'offline_access'],
  requireHardwareBackedKeyStore: false,
};

export const biometricConfig = {
  promptMessage: 'Authenticate to access your account',
  fallbackToPasscode: true,
  optional: false,
};