import React, { createContext, useState, useContext, useEffect } from 'react';
import {
  createConfig,
  signIn,
  signOut,
  getUser,
  isAuthenticated,
  EventEmitter,
} from '@okta/okta-react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { oktaConfig, biometricConfig } from './config';

interface User {
  name?: string;
  email?: string;
  sub?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticating: boolean;
  biometricAvailable: boolean;
  biometricEnabled: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  enableBiometric: () => Promise<void>;
  disableBiometric: () => Promise<void>;
  authenticateWithBiometric: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';
const SESSION_VALID_KEY = 'session_valid';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      // Initialize Okta
      await createConfig({
        clientId: oktaConfig.clientId,
        redirectUri: oktaConfig.redirectUri,
        endSessionRedirectUri: oktaConfig.endSessionRedirectUri,
        discoveryUri: oktaConfig.issuer,
        scopes: oktaConfig.scopes,
        requireHardwareBackedKeyStore: oktaConfig.requireHardwareBackedKeyStore,
      });

      // Check biometric availability
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricAvailable(compatible && enrolled);

      // Check if biometric is enabled by user
      const biometricEnabledValue = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
      setBiometricEnabled(biometricEnabledValue === 'true');

      // Check authentication status
      try {
        const authenticated = await isAuthenticated();
        if (authenticated) {
          try {
            const userData = await getUser();
            setUser(userData);

            // If biometric is enabled and available, require biometric auth
            if (biometricEnabledValue === 'true' && compatible && enrolled) {
              const sessionValid = await SecureStore.getItemAsync(SESSION_VALID_KEY);
              if (!sessionValid) {
                // Require biometric authentication
                const biometricSuccess = await authenticateWithBiometric();
                if (biometricSuccess) {
                  await SecureStore.setItemAsync(SESSION_VALID_KEY, 'true');
                } else {
                  // If biometric fails and it's not optional, logout
                  if (!biometricConfig.optional) {
                    await logout();
                  }
                }
              }
            }
          } catch (userError) {
            // If we can't get user data, clear the auth state
            console.log('Could not fetch user data, clearing session');
            setUser(null);
            await SecureStore.deleteItemAsync(SESSION_VALID_KEY);
          }
        }
      } catch (authError) {
        // User is not authenticated, which is fine on first launch
        console.log('User not authenticated');
        setUser(null);
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async () => {
    try {
      // Check if Okta is configured
      if (oktaConfig.clientId === 'YOUR_CLIENT_ID' || oktaConfig.issuer.includes('YOUR_OKTA_DOMAIN')) {
        throw new Error('OKTA_NOT_CONFIGURED');
      }

      // Debug logging
      console.log('=== OKTA LOGIN ATTEMPT ===');
      console.log('Issuer:', oktaConfig.issuer);
      console.log('Client ID:', oktaConfig.clientId.substring(0, 10) + '...');
      console.log('Redirect URI:', oktaConfig.redirectUri);
      console.log('Scopes:', oktaConfig.scopes.join(', '));
      console.log('==========================');

      setIsAuthenticating(true);
      await signIn();
      
      console.log('✅ Sign in successful, fetching user data...');
      const userData = await getUser();
      setUser(userData);

      // Mark session as valid
      await SecureStore.setItemAsync(SESSION_VALID_KEY, 'true');
      console.log('✅ Login complete!');
    } catch (error: any) {
      console.error('❌ Login error:', error);
      
      // Re-throw with more context
      if (error.message === 'OKTA_NOT_CONFIGURED') {
        throw new Error('Okta is not configured. Please update config.ts with your Okta credentials.');
      } else if (error.code === '-1200') {
        // User cancelled - this is expected behavior
        throw new Error('Login was cancelled. Please try again.');
      } else if (error.code === '-100') {
        // Network/configuration error
        throw new Error('Configuration error. Check:\n1. Redirect URIs in Okta match: oktaexpoapp:/callback\n2. Issuer URL is correct\n3. Client ID is valid');
      } else {
        throw new Error(error.message || 'Authentication failed. Please check your Okta configuration.');
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const logout = async () => {
    try {
      await signOut();
      setUser(null);
      await SecureStore.deleteItemAsync(SESSION_VALID_KEY);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  const authenticateWithBiometric = async (): Promise<boolean> => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: biometricConfig.promptMessage,
        fallbackLabel: 'Use Passcode',
        disableDeviceFallback: !biometricConfig.fallbackToPasscode,
      });

      return result.success;
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return false;
    }
  };

  const enableBiometric = async () => {
    try {
      if (!biometricAvailable) {
        throw new Error('Biometric authentication is not available on this device');
      }

      // Authenticate first to enable
      const success = await authenticateWithBiometric();
      if (success) {
        await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, 'true');
        setBiometricEnabled(true);
      } else {
        throw new Error('Biometric authentication failed');
      }
    } catch (error) {
      console.error('Enable biometric error:', error);
      throw error;
    }
  };

  const disableBiometric = async () => {
    try {
      await SecureStore.deleteItemAsync(BIOMETRIC_ENABLED_KEY);
      setBiometricEnabled(false);
    } catch (error) {
      console.error('Disable biometric error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticating,
        biometricAvailable,
        biometricEnabled,
        login,
        logout,
        enableBiometric,
        disableBiometric,
        authenticateWithBiometric,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};