import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import {
  ArrowRightIcon,
  DashboardIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
} from '@/components/header-icons';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';

const MAROON = '#6E0A21';

export default function AdminLoginScreen() {
  const { isAdmin, login, apiConnected } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isAdmin) {
    return <Redirect href={'/admin' as never} />;
  }

  const handleAdminLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await login(email, password, 'admin');
      if (res.ok) {
        router.replace('/admin' as never);
      } else {
        setError(res.error ?? 'Invalid administrator credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.page}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <DashboardIcon size={28} color={MAROON} />
        </View>
        <ThemedText style={styles.kicker}>FASHIONHUB PORTAL</ThemedText>
        <ThemedText style={styles.title}>Admin Sign In</ThemedText>
        <ThemedText style={styles.subtitle}>
          Restricted access for FashionHub store administrators only.
        </ThemedText>

        <View style={styles.statusBadge}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: apiConnected ? '#22C55E' : '#D97706' },
            ]}
          />
          <ThemedText style={styles.statusText}>
            {apiConnected ? 'MongoDB Atlas API Connected' : 'Local Store Mode'}
          </ThemedText>
        </View>

        <View style={styles.field}>
          <ThemedText style={styles.label}>Admin Email</ThemedText>
          <View style={styles.inputRow}>
            <MailIcon size={17} color="#7A6D64" />
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="admin@fashionhub.com"
              placeholderTextColor="#958980"
              onSubmitEditing={handleAdminLogin}
              style={[styles.input, Platform.OS === 'web' && (styles.noOutline as object)]}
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
              placeholder="Enter admin password"
              placeholderTextColor="#958980"
              onSubmitEditing={handleAdminLogin}
              style={[styles.input, Platform.OS === 'web' && (styles.noOutline as object)]}
            />
            <Pressable onPress={() => setShowPwd((v) => !v)} style={styles.eyeBtn}>
              {showPwd ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
            </Pressable>
          </View>
        </View>

        {error && <ThemedText style={styles.error}>{error}</ThemedText>}

        <Pressable
          disabled={loading}
          onPress={handleAdminLogin}
          style={[styles.primaryBtn, loading && { opacity: 0.7 }]}>
          <ThemedText style={styles.primaryBtnText}>
            {loading ? 'Verifying...' : 'Sign In to Dashboard'}
          </ThemedText>
          <ArrowRightIcon size={15} color="#FFFFFF" />
        </Pressable>

        <Pressable onPress={() => router.replace('/')} style={styles.backLink}>
          <ThemedText style={styles.backLinkText}>← Return to Storefront</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#3A0713',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  card: {
    width: '100%',
    maxWidth: 430,
    backgroundColor: '#FFFDF9',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E8D5BE',
    padding: 28,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FBECE8',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    color: '#A57E3B',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
    textAlign: 'center',
  },
  title: {
    fontFamily: 'serif',
    fontSize: 28,
    fontWeight: '700',
    color: '#211915',
    textAlign: 'center',
  },
  subtitle: {
    color: '#6E625B',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#FFF8EC',
    borderWidth: 1,
    borderColor: '#ECD5A6',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    color: '#7A5618',
    fontSize: 11.5,
    fontWeight: '600',
  },
  field: { gap: 6 },
  label: { color: '#4E413A', fontSize: 12.5, fontWeight: '700' },
  inputRow: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DEC9AD',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    gap: 10,
  },
  input: { flex: 1, height: '100%', fontSize: 13.5, color: '#211915' },
  noOutline: { outlineWidth: 0, outlineColor: 'transparent' },
  eyeBtn: { padding: 4 },
  error: { color: '#B5202D', fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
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
  backLink: { alignSelf: 'center', marginTop: 6, paddingVertical: 4 },
  backLinkText: { color: '#7A6D64', fontSize: 12.5, fontWeight: '600' },
});
