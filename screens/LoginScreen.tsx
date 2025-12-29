import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../AuthContext';
import { oktaConfig } from '../config';

export default function LoginScreen() {
  const { login, isAuthenticating } = useAuth();
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    // Check if Okta is configured
    const configured = 
      oktaConfig.clientId !== 'YOUR_CLIENT_ID' && 
      !oktaConfig.issuer.includes('YOUR_OKTA_DOMAIN');
    setIsConfigured(configured);
  }, []);

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      const errorMessage = error.message || 'Unable to authenticate with Okta. Please try again.';
      
      console.log('Login error details:', error);
      
      // Show different messages based on error type
      if (errorMessage.includes('not configured')) {
        Alert.alert(
          'Configuration Required',
          'Please update config.ts with your Okta domain and client ID.\n\nSee SETUP.md for detailed instructions.',
          [{ text: 'OK' }]
        );
      } else if (errorMessage.includes('cancelled')) {
        // User cancelled - don't show error, just log it
        console.log('Login cancelled by user');
      } else if (errorMessage.includes('Configuration error')) {
        Alert.alert(
          '400 Error - Configuration Issue',
          errorMessage + '\n\nSee TROUBLESHOOTING_400.md for detailed help.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Login Failed',
          errorMessage + '\n\nCheck the console logs for more details.',
          [{ text: 'OK' }]
        );
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.subtitle}>
          Sign in with Okta to continue
        </Text>

        {!isConfigured && (
          <View style={styles.warningContainer}>
            <Text style={styles.warningIcon}>⚠️</Text>
            <Text style={styles.warningText}>
              Okta not configured{'\n'}
              Update config.ts with your credentials
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.button, isAuthenticating && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={isAuthenticating}
        >
          {isAuthenticating ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Sign In with Okta</Text>
          )}
        </TouchableOpacity>

        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            🔐 Secure authentication with passkey support
          </Text>
          <Text style={styles.infoText}>
            👆 Optional biometric authentication
          </Text>
        </View>

        {!isConfigured && (
          <View style={styles.setupContainer}>
            <Text style={styles.setupTitle}>Quick Setup:</Text>
            <Text style={styles.setupStep}>1. Create Okta developer account</Text>
            <Text style={styles.setupStep}>2. Create Native Application</Text>
            <Text style={styles.setupStep}>3. Update config.ts</Text>
            <Text style={styles.setupStep}>4. Restart the app</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  warningContainer: {
    backgroundColor: '#FFF3CD',
    borderColor: '#FFC107',
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 320,
  },
  warningIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  warningText: {
    fontSize: 14,
    color: '#856404',
    flex: 1,
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonDisabled: {
    backgroundColor: '#A0C4FF',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#888',
    marginVertical: 4,
  },
  setupContainer: {
    marginTop: 40,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 16,
    maxWidth: 320,
  },
  setupTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 12,
  },
  setupStep: {
    fontSize: 14,
    color: '#1565C0',
    marginVertical: 4,
    paddingLeft: 8,
  },
});