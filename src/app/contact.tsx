import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import {
  ArrowRightIcon,
  CheckCircleIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from '@/components/header-icons';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';

const MAROON = '#6E0A21';

export default function ContactScreen() {
  const { width } = useWindowDimensions();
  const { submitContactMessage } = useStore();
  const isDesktop = Platform.OS === 'web' && width >= 900;
  const isMobile = Platform.OS !== 'web' || width < 680;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email, and message.');
      return;
    }
    setError(null);
    await submitContactMessage({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim() || 'General Inquiry',
      message: message.trim(),
    });
    setSent(true);
    setName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
  };

  return (
    <ScreenShell>
      <View style={styles.banner}>
        <ThemedText style={styles.kicker}>WE ARE HERE TO HELP</ThemedText>
        <ThemedText style={[styles.title, isMobile && styles.titleMobile]}>
          Contact FashionHub
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Questions about silk weaves, bridal styling, or an order? Reach out to our studio team.
        </ThemedText>
      </View>

      <View style={[styles.container, isMobile && styles.containerMobile]}>
        <View style={[styles.layout, isDesktop && styles.layoutDesktop]}>
          {/* Info Cards */}
          <View style={styles.infoCol}>
            {[
              {
                Icon: MapPinIcon,
                title: 'Flagship Boutique',
                line1: '42 Silk Heritage Road, T. Nagar',
                line2: 'Chennai, Tamil Nadu 600017',
              },
              {
                Icon: PhoneIcon,
                title: 'Call / WhatsApp',
                line1: '+91 98765 43210',
                line2: 'Mon – Sun · 10:00 AM to 8:00 PM IST',
              },
              {
                Icon: MailIcon,
                title: 'Email Support',
                line1: 'support@fashionhub.com',
                line2: 'Replies within 24 business hours',
              },
            ].map(({ Icon, title, line1, line2 }) => (
              <View key={title} style={styles.infoCard}>
                <View style={styles.iconCircle}>
                  <Icon size={20} color={MAROON} />
                </View>
                <View style={{ flex: 1 }}>
                  <ThemedText style={styles.infoTitle}>{title}</ThemedText>
                  <ThemedText style={styles.infoText}>{line1}</ThemedText>
                  <ThemedText style={styles.infoMuted}>{line2}</ThemedText>
                </View>
              </View>
            ))}
          </View>

          {/* Inquiry Form */}
          <View style={styles.formCard}>
            <ThemedText style={styles.formTitle}>Send us a Message</ThemedText>
            {sent ? (
              <View style={styles.sentBox}>
                <CheckCircleIcon size={44} bgColor="#5D9E38" />
                <ThemedText style={styles.sentTitle}>Thank you for reaching out!</ThemedText>
                <ThemedText style={styles.sentText}>
                  Your message has been received and is visible in our Admin Dashboard.
                </ThemedText>
                <Pressable onPress={() => setSent(false)} style={styles.outlineBtn}>
                  <ThemedText style={styles.outlineBtnText}>Send Another Message</ThemedText>
                </Pressable>
              </View>
            ) : (
              <>
                <View style={isMobile ? styles.stack : styles.row}>
                  <View style={styles.field}>
                    <ThemedText style={styles.label}>Full Name *</ThemedText>
                    <TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor="#958980" style={styles.input} />
                  </View>
                  <View style={styles.field}>
                    <ThemedText style={styles.label}>Phone</ThemedText>
                    <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+91 ..." placeholderTextColor="#958980" style={styles.input} />
                  </View>
                </View>

                <View style={isMobile ? styles.stack : styles.row}>
                  <View style={styles.field}>
                    <ThemedText style={styles.label}>Email *</ThemedText>
                    <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" placeholderTextColor="#958980" style={styles.input} />
                  </View>
                  <View style={styles.field}>
                    <ThemedText style={styles.label}>Subject</ThemedText>
                    <TextInput value={subject} onChangeText={setSubject} placeholder="Order / Bridal Inquiry" placeholderTextColor="#958980" style={styles.input} />
                  </View>
                </View>

                <View style={styles.field}>
                  <ThemedText style={styles.label}>Message *</ThemedText>
                  <TextInput
                    value={message}
                    onChangeText={setMessage}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    placeholder="How can we help you today?"
                    placeholderTextColor="#958980"
                    style={[styles.input, styles.textArea]}
                  />
                </View>

                {error && <ThemedText style={styles.errorText}>{error}</ThemedText>}

                <Pressable onPress={handleSubmit} style={styles.submitBtn}>
                  <ThemedText style={styles.submitBtnText}>Send Message</ThemedText>
                  <ArrowRightIcon size={15} color="#FFFFFF" />
                </Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#560718', paddingHorizontal: 20, paddingVertical: 34, alignItems: 'center' },
  kicker: { color: '#F2CA85', fontSize: 10.5, fontWeight: '700', letterSpacing: 1.8, marginBottom: 6 },
  title: { fontFamily: 'serif', fontSize: 34, fontWeight: '700', color: '#FFFFFF' },
  titleMobile: { fontSize: 26 },
  subtitle: { color: '#F2E5DC', fontSize: 13.5, textAlign: 'center', marginTop: 8, maxWidth: 500, lineHeight: 20 },
  container: { width: '100%', maxWidth: 1180, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 34 },
  containerMobile: { paddingHorizontal: 14, paddingVertical: 22 },
  layout: { gap: 22 },
  layoutDesktop: { flexDirection: 'row', alignItems: 'flex-start', gap: 30 },
  infoCol: { flex: 0.9, gap: 14 },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFF9F2',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EFE3D5',
    padding: 18,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FBECE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTitle: { fontFamily: 'serif', fontSize: 17, fontWeight: '700', color: '#211915' },
  infoText: { color: '#3E332D', fontSize: 13.5, fontWeight: '600', marginTop: 2 },
  infoMuted: { color: '#7A6D64', fontSize: 12, marginTop: 2 },
  formCard: {
    flex: 1.25,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EFE4D6',
    padding: 24,
    gap: 14,
  },
  formTitle: { fontFamily: 'serif', fontSize: 24, fontWeight: '700', color: '#211915' },
  row: { flexDirection: 'row', gap: 12 },
  stack: { gap: 12 },
  field: { flex: 1, gap: 5 },
  label: { fontSize: 12, fontWeight: '700', color: '#4E413A' },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DEC9AD',
    backgroundColor: '#FFFDF9',
    paddingHorizontal: 13,
    fontSize: 13.5,
    color: '#211915',
  },
  textArea: { height: 112, paddingTop: 12 },
  errorText: { color: '#B5202D', fontSize: 12.5, fontWeight: '700' },
  submitBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: MAROON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  sentBox: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  sentTitle: { fontFamily: 'serif', fontSize: 22, fontWeight: '700', color: '#211915' },
  sentText: { color: '#6E625B', fontSize: 13.5, textAlign: 'center', maxWidth: 340 },
  outlineBtn: { marginTop: 8, borderWidth: 1.5, borderColor: MAROON, borderRadius: 22, paddingHorizontal: 20, paddingVertical: 10 },
  outlineBtnText: { color: MAROON, fontSize: 13, fontWeight: '700' },
});
