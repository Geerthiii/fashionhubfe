import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import {
  ArrowRightIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  UserIcon,
} from '@/components/header-icons';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';

const MAROON = '#6E0A21';

export default function RegisterScreen() {
  const { register } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      setError('Fill all fields and use a password of at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      if (res.ok) {
        router.push('/account' as never);
      } else {
        setError(res.error ?? 'Could not create account.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell>
      <View style={styles.wrap}>
        <View style={styles.card}>
          <ThemedText style={styles.kicker}>JOIN FASHIONHUB</ThemedText>
          <ThemedText style={styles.title}>Create Your Account</ThemedText>
          <ThemedText style={styles.subtitle}>
            Save your favourite sarees, track COD orders, and check out faster.
          </ThemedText>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Full Name</ThemedText>
            <View style={styles.inputRow}>
              <UserIcon size={17} color="#7A6D64" />
              <TextInput value={name} onChangeText={setName} placeholder="Priya Krishnan" placeholderTextColor="#958980" style={styles.input} />
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Email Address</ThemedText>
            <View style={styles.inputRow}>
              <MailIcon size={17} color="#7A6D64" />
              <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" placeholderTextColor="#958980" style={styles.input} />
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Mobile Number</ThemedText>
            <View style={styles.inputRow}>
              <PhoneIcon size={17} color="#7A6D64" />
              <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+91 98401 22334" placeholderTextColor="#958980" style={styles.input} />
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Password</ThemedText>
            <View style={styles.inputRow}>
              <LockIcon size={17} color="#7A6D64" />
              <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Min 6 characters" placeholderTextColor="#958980" style={styles.input} />
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Confirm Password</ThemedText>
            <View style={styles.inputRow}>
              <LockIcon size={17} color="#7A6D64" />
              <TextInput value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry placeholder="Re-enter password" placeholderTextColor="#958980" style={styles.input} />
            </View>
          </View>

          {error && <ThemedText style={styles.error}>{error}</ThemedText>}

          <Pressable
            disabled={loading}
            onPress={handleRegister}
            style={[styles.primaryBtn, loading && { opacity: 0.7 }]}>
            <ThemedText style={styles.primaryBtnText}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </ThemedText>
            <ArrowRightIcon size={15} color="#FFFFFF" />
          </Pressable>

          <View style={styles.switchRow}>
            <ThemedText style={styles.switchText}>Already have an account? </ThemedText>
            <Pressable onPress={() => router.push('/login' as never)}>
              <ThemedText style={styles.switchLink}>Sign In</ThemedText>
            </Pressable>
          </View>
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingVertical: 40, alignItems: 'center' },
  card: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EFE4D6',
    padding: 26,
    gap: 13,
    shadowColor: '#4A1D12',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  kicker: { color: '#A57E3B', fontSize: 10.5, fontWeight: '700', letterSpacing: 1.6, textAlign: 'center' },
  title: { fontFamily: 'serif', fontSize: 28, fontWeight: '700', color: '#211915', textAlign: 'center' },
  subtitle: { color: '#6E625B', fontSize: 13, textAlign: 'center', lineHeight: 19 },
  field: { gap: 5 },
  label: { color: '#4E413A', fontSize: 12.5, fontWeight: '700' },
  inputRow: {
    height: 45,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DEC9AD',
    backgroundColor: '#FFFDF9',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    gap: 10,
  },
  input: { flex: 1, height: '100%', fontSize: 13.5, color: '#211915' },
  error: { color: '#B5202D', fontSize: 12.5, fontWeight: '700' },
  primaryBtn: {
    marginTop: 6,
    height: 48,
    borderRadius: 24,
    backgroundColor: MAROON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
  switchText: { color: '#6E625B', fontSize: 13 },
  switchLink: { color: MAROON, fontSize: 13, fontWeight: '700' },
});
