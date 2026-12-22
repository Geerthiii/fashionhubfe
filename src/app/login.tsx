import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
} from '@/components/header-icons';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';

const MAROON = '#6E0A21';

export default function LoginScreen() {
  const { login, apiConnected } = useStore();
  const params = useLocalSearchParams<{ redirect?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await login(email, password, 'customer');
      if (res.ok) {
        router.replace((params.redirect || '/account') as never);
      } else {
        setError(res.error ?? 'Unable to sign in.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell>
      <View style={styles.wrap}>
        <View style={styles.card}>
          <ThemedText style={styles.kicker}>WELCOME BACK</ThemedText>
          <ThemedText style={styles.title}>Sign In to FashionHub</ThemedText>
          <ThemedText style={styles.subtitle}>
            Access your orders, wishlist, saved addresses, and exclusive silk edits.
          </ThemedText>
{/* 
          <View style={styles.modeBadge}>
            <ThemedText style={styles.modeText}>
              {apiConnected
                ? 'Connected to Express + MongoDB Backend'
                : 'Demo Mode active (ready for MongoDB Atlas backend)'}
            </ThemedText>
          </View> */}

          <View style={styles.field}>
            <ThemedText style={styles.label}>Email Address</ThemedText>
            <View style={styles.inputRow}>
              <MailIcon size={17} color="#7A6D64" />
              <TextInput
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@example.com"
                placeholderTextColor="#958980"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Password</ThemedText>
            <View style={styles.inputRow}>
              <LockIcon size={17} color="#7A6D64" />
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPwd}
                placeholder="Enter password"
                placeholderTextColor="#958980"
                style={styles.input}
              />
              <Pressable onPress={() => setShowPwd((v) => !v)} style={styles.eyeBtn}>
                {showPwd ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
              </Pressable>
            </View>
          </View>

          {error && <ThemedText style={styles.error}>{error}</ThemedText>}

          <Pressable
            disabled={loading}
            onPress={handleLogin}
            style={[styles.primaryBtn, loading && { opacity: 0.7 }]}>
            <ThemedText style={styles.primaryBtnText}>
              {loading ? 'Signing In...' : 'Sign In'}
            </ThemedText>
            <ArrowRightIcon size={15} color="#FFFFFF" />
          </Pressable>

          {/* Quick Demo Helper (Customer only) */}
          <View style={styles.demoBox}>
            <ThemedText style={styles.demoTitle}>Quick Demo Fill</ThemedText>
            <View style={styles.demoRow}>
              <Pressable
                onPress={() => {
                  setEmail('priya@fashionhub.com');
                  setPassword('priya123');
                  setError(null);
                }}
                style={styles.demoBtn}>
                <ThemedText style={styles.demoBtnText}>Fill Customer Demo</ThemedText>
              </Pressable>
            </View>
          </View>

          <View style={styles.switchRow}>
            <ThemedText style={styles.switchText}>New to FashionHub? </ThemedText>
            <Pressable onPress={() => router.push('/register' as never)}>
              <ThemedText style={styles.switchLink}>Create an Account</ThemedText>
            </Pressable>
          </View>
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingVertical: 46, alignItems: 'center' },
  card: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EFE4D6',
    padding: 26,
    gap: 14,
    shadowColor: '#4A1D12',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  kicker: { color: '#A57E3B', fontSize: 10.5, fontWeight: '700', letterSpacing: 1.6, textAlign: 'center' },
  title: { fontFamily: 'serif', fontSize: 28, fontWeight: '700', color: '#211915', textAlign: 'center' },
  subtitle: { color: '#6E625B', fontSize: 13, textAlign: 'center', lineHeight: 19 },
  modeBadge: { backgroundColor: '#FFF8EC', borderWidth: 1, borderColor: '#ECD5A6', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 12 },
  modeText: { color: '#8A6320', fontSize: 11.5, fontWeight: '600', textAlign: 'center' },
  field: { gap: 6 },
  label: { color: '#4E413A', fontSize: 12.5, fontWeight: '700' },
  inputRow: {
    height: 46,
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
  eyeBtn: { padding: 4 },
  error: { color: '#B5202D', fontSize: 12.5, fontWeight: '700' },
  primaryBtn: {
    marginTop: 4,
    height: 48,
    borderRadius: 24,
    backgroundColor: MAROON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  demoBox: { marginTop: 6, backgroundColor: '#FFF9F2', borderRadius: 12, padding: 12, gap: 8, borderWidth: 1, borderColor: '#EFE3D5' },
  demoTitle: { fontSize: 11.5, fontWeight: '700', color: '#6E625B', textAlign: 'center' },
  demoRow: { flexDirection: 'row', gap: 10 },
  demoBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D6B995',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  demoBtnText: { color: MAROON, fontSize: 12, fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 6 },
  switchText: { color: '#6E625B', fontSize: 13 },
  switchLink: { color: MAROON, fontSize: 13, fontWeight: '700' },
});
