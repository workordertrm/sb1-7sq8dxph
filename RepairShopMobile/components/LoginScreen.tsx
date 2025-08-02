import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const LoginScreen: React.FC = () => {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'admin' as 'admin' | 'service_writer' | 'technician'
  });

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      const success = await login(email, password);
      if (!success) {
        Alert.alert('Error', 'Invalid email or password');
      }
    } catch (error) {
      Alert.alert('Error', 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sendVerificationEmail = async (email: string, name: string) => {
    // Simulate sending verification email
    return new Promise(resolve => setTimeout(resolve, 1000));
  };

  const handleSignup = async () => {
    if (!signupData.name || !signupData.email || !signupData.password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (signupData.password !== signupData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (signupData.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      // Send verification email instead of immediately creating account
      await sendVerificationEmail(signupData.email, signupData.name);
      
      setVerificationEmail(signupData.email);
      setPendingVerification(true);
      
      // Reset form
      setSignupData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'admin'
      });
      
      Alert.alert(
        'Verification Email Sent',
        `Please check your email at ${signupData.email} and click the verification link to complete your account setup.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to send verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationComplete = async () => {
    setLoading(true);
    try {
      const userData = {
        name: 'New Shop Owner',
        email: verificationEmail,
        password: 'password',
        role: 'admin' as const
      };
      
      const success = await login(verificationEmail, 'password', userData);
      if (success) {
        setPendingVerification(false);
        setVerificationEmail('');
      } else {
        Alert.alert('Error', 'Account creation failed. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Account creation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Email verification pending screen
  if (pendingVerification) {
    return (
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.header}>
            <View style={[styles.iconContainer, { backgroundColor: '#d1fae5' }]}>
              <Ionicons name="mail" size={40} color="#059669" />
            </View>
            <Text style={styles.title}>Check Your Email</Text>
            <Text style={styles.subtitle}>
              We've sent a verification link to your email address
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.emailSentContainer}>
              <View style={styles.emailSentHeader}>
                <Ionicons name="mail" size={20} color="#2563eb" />
                <Text style={styles.emailSentLabel}>Email sent to:</Text>
              </View>
              <Text style={styles.emailSentAddress}>{verificationEmail}</Text>
            </View>

            <View style={styles.instructionsContainer}>
              <View style={styles.instructionItem}>
                <Text style={styles.instructionNumber}>1.</Text>
                <Text style={styles.instructionText}>Check your email inbox (and spam folder)</Text>
              </View>
              <View style={styles.instructionItem}>
                <Text style={styles.instructionNumber}>2.</Text>
                <Text style={styles.instructionText}>Click the verification link in the email</Text>
              </View>
              <View style={styles.instructionItem}>
                <Text style={styles.instructionNumber}>3.</Text>
                <Text style={styles.instructionText}>Your account will be activated automatically</Text>
              </View>
            </View>

            {/* Demo Mode */}
            <View style={styles.demoContainer}>
              <Text style={styles.demoTitle}>Demo Mode</Text>
              <Text style={styles.demoText}>
                In demo mode, tap the button below to simulate email verification and complete account creation.
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#059669' }, loading && styles.buttonDisabled]}
              onPress={handleVerificationComplete}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Creating Account...' : 'Simulate Email Verification'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchButton}
              onPress={() => {
                setPendingVerification(false);
                setVerificationEmail('');
                setShowSignup(false);
              }}
            >
              <Text style={styles.switchButtonText}>Back to sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="construct" size={40} color="#2563eb" />
          </View>
          <Text style={styles.title}>Repair Shop Manager</Text>
          <Text style={styles.subtitle}>
            {showSignup ? 'Create your account' : 'Sign in to your account'}
          </Text>
        </View>

        <View style={styles.form}>
          {showSignup ? (
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={signupData.name}
                  onChangeText={(text) => setSignupData({...signupData, name: text})}
                  placeholder="Enter your full name"
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  value={signupData.email}
                  onChangeText={(text) => setSignupData({...signupData, email: text})}
                  placeholder="Enter your email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Role</Text>
                <View style={styles.adminRoleContainer}>
                  <Text style={styles.adminRoleText}>Shop Administrator</Text>
                  <Text style={styles.adminRoleDescription}>
                    You will be the main administrator for your repair shop. You can add other users after creating your account.
                  </Text>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  value={signupData.password}
                  onChangeText={(text) => setSignupData({...signupData, password: text})}
                  placeholder="Enter your password"
                  secureTextEntry
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Confirm Password</Text>
                <TextInput
                  style={styles.input}
                  value={signupData.confirmPassword}
                  onChangeText={(text) => setSignupData({...signupData, confirmPassword: text})}
                  placeholder="Confirm your password"
                  secureTextEntry
                />
              </View>

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleSignup}
                disabled={loading}
              >
                <Text style={styles.buttonText}>
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter your email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  secureTextEntry
                />
              </View>

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleLogin}
                disabled={loading}
              >
                <Text style={styles.buttonText}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => setShowSignup(!showSignup)}
          >
            <Text style={styles.switchButtonText}>
              {showSignup ? 'Already have an account? Sign in' : 'New to the system? Create account'}
            </Text>
          </TouchableOpacity>

          {!showSignup && (
            <View style={styles.demoCredentials}>
              <Text style={styles.demoTitle}>Demo Credentials:</Text>
              <View style={styles.demoItem}>
                <Text style={styles.demoRole}>Admin:</Text>
                <Text style={styles.demoEmail}>admin@repairshop.com</Text>
              </View>
              <View style={styles.demoItem}>
                <Text style={styles.demoRole}>Service Writer:</Text>
                <Text style={styles.demoEmail}>writer@repairshop.com</Text>
              </View>
              <View style={styles.demoItem}>
                <Text style={styles.demoRole}>Technician:</Text>
                <Text style={styles.demoEmail}>tech@repairshop.com</Text>
              </View>
              <Text style={styles.demoPassword}>Password for all: password</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#dbeafe',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  form: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  roleContainer: {
    flexDirection: 'column',
    gap: 8,
  },
  roleButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  roleButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#dbeafe',
  },
  roleButtonText: {
    fontSize: 14,
    color: '#6b7280',
  },
  roleButtonTextActive: {
    color: '#2563eb',
    fontWeight: '600',
  },
  adminRoleContainer: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
  },
  adminRoleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  adminRoleDescription: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 16,
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  switchButton: {
    alignItems: 'center',
    padding: 8,
  },
  switchButtonText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '600',
  },
  demoCredentials: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  demoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  demoRole: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  demoEmail: {
    fontSize: 12,
    color: '#6b7280',
  },
  demoPassword: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  emailSentContainer: {
    backgroundColor: '#dbeafe',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  emailSentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  emailSentLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e40af',
    marginLeft: 8,
  },
  emailSentAddress: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e40af',
  },
  instructionsContainer: {
    marginBottom: 20,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  instructionNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2563eb',
    marginRight: 8,
    minWidth: 20,
  },
  instructionText: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  demoContainer: {
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#92400e',
    marginBottom: 8,
  },
  demoText: {
    fontSize: 12,
    color: '#92400e',
    lineHeight: 16,
  },
});

export default LoginScreen;