import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import {
  ArrowRightIcon,
  CheckCircleIcon,
  CreditCardIcon,
  WalletIcon,
} from '@/components/header-icons';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';
import { formatINR, OrderItemRecord } from '@/data/home-data';

const MAROON = '#6E0A21';

export default function CheckoutScreen() {
  const params = useLocalSearchParams<{ coupon?: string }>();
  const { width } = useWindowDimensions();
  const { user, cartItems, cartSubtotal, placeCodOrder, showToast } = useStore();
  const isDesktop = Platform.OS === 'web' && width >= 900;
  const isMobile = Platform.OS !== 'web' || width < 680;

  useEffect(() => {
    if (!user) {
      router.replace('/login?redirect=/checkout' as never);
    }
  }, [user]);

  if (!user) return null;

  const savedAddr = user?.addresses[0];
  const [fullName, setFullName] = useState(savedAddr?.fullName ?? user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(savedAddr?.phone ?? user?.phone ?? '');
  const [street, setStreet] = useState(savedAddr?.street ?? '');
  const [city, setCity] = useState(savedAddr?.city ?? '');
  const [stateName, setStateName] = useState(savedAddr?.state ?? 'Tamil Nadu');
  const [pincode, setPincode] = useState(savedAddr?.pincode ?? '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderItemRecord | null>(null);

  const couponCode = params.coupon?.toUpperCase() === 'SILK10' ? 'SILK10' : undefined;
  const discount = couponCode ? Math.round(cartSubtotal * 0.1) : 0;
  const shipping = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 99;
  const total = Math.max(0, cartSubtotal - discount + shipping);

  const handlePlaceOrder = async () => {
    if (!fullName.trim() || !email.trim() || !phone.trim() || !street.trim() || !city.trim() || !pincode.trim()) {
      setError('Please fill in all shipping address fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const order = await placeCodOrder({
        customerEmail: email.trim().toLowerCase(),
        couponCode,
        discount,
        shippingAddress: {
          id: `addr-${Date.now()}`,
          fullName: fullName.trim(),
          phone: phone.trim(),
          street: street.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pincode: pincode.trim(),
        },
      });
      setConfirmedOrder(order);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <ScreenShell>
        <View style={styles.confirmWrap}>
          <CheckCircleIcon size={64} bgColor="#5D9E38" />
          <ThemedText style={styles.confirmTitle}>Order Placed Successfully!</ThemedText>
          <ThemedText style={styles.confirmSub}>
            Order <ThemedText style={styles.bold}>{confirmedOrder.orderNumber}</ThemedText> has been confirmed with{' '}
            <ThemedText style={styles.bold}>Cash on Delivery (COD)</ThemedText>.
          </ThemedText>

          <View style={styles.confirmCard}>
            <View style={styles.row}>
              <ThemedText style={styles.label}>Payment Method</ThemedText>
              <ThemedText style={styles.val}>Cash on Delivery (COD)</ThemedText>
            </View>
            <View style={styles.row}>
              <ThemedText style={styles.label}>Deliver To</ThemedText>
              <ThemedText style={[styles.val, { flex: 1, textAlign: 'right' }]}>
                {confirmedOrder.shippingAddress.fullName}, {confirmedOrder.shippingAddress.city} - {confirmedOrder.shippingAddress.pincode}
              </ThemedText>
            </View>
            <View style={styles.row}>
              <ThemedText style={styles.label}>Total Payable on Delivery</ThemedText>
              <ThemedText style={styles.totalVal}>{formatINR(confirmedOrder.total)}</ThemedText>
            </View>
          </View>

          <View style={styles.confirmActions}>
            <Pressable onPress={() => router.push('/account' as never)} style={styles.primaryBtn}>
              <ThemedText style={styles.primaryBtnText}>View My Orders</ThemedText>
              <ArrowRightIcon size={15} color="#FFFFFF" />
            </Pressable>
            <Pressable onPress={() => router.push('/shop' as never)} style={styles.outlineBtn}>
              <ThemedText style={styles.outlineBtnText}>Continue Shopping</ThemedText>
            </Pressable>
          </View>
        </View>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <View style={styles.banner}>
        <ThemedText style={styles.kicker}>SECURE CHECKOUT</ThemedText>
        <ThemedText style={[styles.title, isMobile && styles.titleMobile]}>Checkout</ThemedText>
      </View>

      <View style={[styles.container, isMobile && styles.containerMobile]}>
        {cartItems.length === 0 ? (
          <View style={styles.emptyBox}>
            <ThemedText style={styles.emptyTitle}>Nothing to checkout yet</ThemedText>
            <Pressable onPress={() => router.push('/shop' as never)} style={styles.primaryBtn}>
              <ThemedText style={styles.primaryBtnText}>Browse Sarees</ThemedText>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.layout, isDesktop && styles.layoutDesktop]}>
            {/* Shipping + Payment Form */}
            <View style={styles.formCol}>
              <View style={styles.card}>
                <ThemedText style={styles.cardTitle}>1. Shipping Address</ThemedText>

                <View style={isMobile ? styles.fieldStack : styles.fieldRow}>
                  <View style={styles.field}>
                    <ThemedText style={styles.fieldLabel}>Full Name</ThemedText>
                    <TextInput value={fullName} onChangeText={setFullName} placeholder="Priya Krishnan" placeholderTextColor="#958980" style={styles.input} />
                  </View>
                  <View style={styles.field}>
                    <ThemedText style={styles.fieldLabel}>Phone Number</ThemedText>
                    <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+91 98401 22334" placeholderTextColor="#958980" style={styles.input} />
                  </View>
                </View>

                <View style={styles.field}>
                  <ThemedText style={styles.fieldLabel}>Email Address</ThemedText>
                  <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" placeholderTextColor="#958980" style={styles.input} />
                </View>

                <View style={styles.field}>
                  <ThemedText style={styles.fieldLabel}>Street Address / Door No.</ThemedText>
                  <TextInput value={street} onChangeText={setStreet} placeholder="18 Lotus Avenue, RS Puram" placeholderTextColor="#958980" style={styles.input} />
                </View>

                <View style={isMobile ? styles.fieldStack : styles.fieldRow}>
                  <View style={styles.field}>
                    <ThemedText style={styles.fieldLabel}>City</ThemedText>
                    <TextInput value={city} onChangeText={setCity} placeholder="Chennai" placeholderTextColor="#958980" style={styles.input} />
                  </View>
                  <View style={styles.field}>
                    <ThemedText style={styles.fieldLabel}>State</ThemedText>
                    <TextInput value={stateName} onChangeText={setStateName} placeholder="Tamil Nadu" placeholderTextColor="#958980" style={styles.input} />
                  </View>
                  <View style={styles.field}>
                    <ThemedText style={styles.fieldLabel}>PIN Code</ThemedText>
                    <TextInput value={pincode} onChangeText={setPincode} keyboardType="number-pad" placeholder="600017" placeholderTextColor="#958980" style={styles.input} />
                  </View>
                </View>
              </View>

              {/* Payment Method */}
              <View style={styles.card}>
                <ThemedText style={styles.cardTitle}>2. Payment Method</ThemedText>

                {/* Active: COD */}
                <View style={[styles.paymentOption, styles.paymentActive]}>
                  <View style={styles.radioOuter}>
                    <View style={styles.radioInner} />
                  </View>
                  <WalletIcon size={22} color={MAROON} />
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.paymentTitle}>Cash on Delivery (COD)</ThemedText>
                    <ThemedText style={styles.paymentDesc}>
                      Pay in cash or UPI when your saree is delivered at your doorstep.
                    </ThemedText>
                  </View>
                  <View style={styles.availableBadge}>
                    <ThemedText style={styles.availableBadgeText}>AVAILABLE</ThemedText>
                  </View>
                </View>

                {/* Disabled: Online Payments / Card — Coming Soon */}
                <Pressable
                  onPress={() => showToast('Online card & UPI payments are coming soon!')}
                  style={[styles.paymentOption, styles.paymentDisabled]}>
                  <View style={[styles.radioOuter, { borderColor: '#C5B9B0' }]} />
                  <CreditCardIcon size={22} color="#8D8078" />
                  <View style={{ flex: 1 }}>
                    <ThemedText style={[styles.paymentTitle, { color: '#6E625B' }]}>
                      Online Payments / Credit & Debit Card
                    </ThemedText>
                    <ThemedText style={styles.paymentDesc}>
                      UPI, Razorpay, Visa & Mastercard integration launching soon.
                    </ThemedText>
                  </View>
                  <View style={styles.comingBadge}>
                    <ThemedText style={styles.comingBadgeText}>COMING SOON</ThemedText>
                  </View>
                </Pressable>
              </View>

              {error && <ThemedText style={styles.errorText}>{error}</ThemedText>}
            </View>

            {/* Order Summary */}
            <View style={[styles.summaryCard, isDesktop && styles.summaryDesktop]}>
              <ThemedText style={styles.cardTitle}>Order Summary</ThemedText>
              <View style={styles.summaryItems}>
                {cartItems.map((item) => (
                  <View key={item.key} style={styles.miniItem}>
                    <Image source={{ uri: item.image }} contentFit="cover" style={styles.miniImg} />
                    <View style={{ flex: 1 }}>
                      <ThemedText numberOfLines={1} style={styles.miniName}>{item.name}</ThemedText>
                      <ThemedText style={styles.miniMeta}>Qty {item.quantity}</ThemedText>
                    </View>
                    <ThemedText style={styles.miniPrice}>{formatINR(item.price * item.quantity)}</ThemedText>
                  </View>
                ))}
              </View>

              <View style={styles.divider} />
              <View style={styles.row}>
                <ThemedText style={styles.label}>Subtotal</ThemedText>
                <ThemedText style={styles.val}>{formatINR(cartSubtotal)}</ThemedText>
              </View>
              {discount > 0 && (
                <View style={styles.row}>
                  <ThemedText style={styles.label}>Coupon ({couponCode})</ThemedText>
                  <ThemedText style={styles.greenVal}>-{formatINR(discount)}</ThemedText>
                </View>
              )}
              <View style={styles.row}>
                <ThemedText style={styles.label}>Shipping</ThemedText>
                <ThemedText style={[styles.val, shipping === 0 && styles.greenVal]}>
                  {shipping === 0 ? 'FREE' : formatINR(shipping)}
                </ThemedText>
              </View>
              <View style={[styles.row, styles.totalRow]}>
                <ThemedText style={styles.totalLabel}>Total Payable</ThemedText>
                <ThemedText style={styles.totalVal}>{formatINR(total)}</ThemedText>
              </View>

              <Pressable
                disabled={submitting}
                onPress={handlePlaceOrder}
                style={[styles.primaryBtn, submitting && { opacity: 0.7 }]}>
                <ThemedText style={styles.primaryBtnText}>
                  {submitting ? 'Placing Order...' : `Place COD Order · ${formatINR(total)}`}
                </ThemedText>
                <ArrowRightIcon size={15} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#560718', paddingVertical: 28, alignItems: 'center' },
  kicker: { color: '#F2CA85', fontSize: 10.5, fontWeight: '700', letterSpacing: 1.8, marginBottom: 4 },
  title: { fontFamily: 'serif', fontSize: 32, fontWeight: '700', color: '#FFFFFF' },
  titleMobile: { fontSize: 25 },
  container: { width: '100%', maxWidth: 1200, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 28 },
  containerMobile: { paddingHorizontal: 14, paddingVertical: 18 },
  layout: { gap: 22 },
  layoutDesktop: { flexDirection: 'row', alignItems: 'flex-start', gap: 28 },
  formCol: { flex: 1.4, gap: 18 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 1, borderColor: '#EFE4D6', padding: 20, gap: 14 },
  cardTitle: { fontFamily: 'serif', fontSize: 20, fontWeight: '700', color: '#211915' },
  fieldRow: { flexDirection: 'row', gap: 12 },
  fieldStack: { gap: 12 },
  field: { flex: 1, gap: 5 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#4E413A' },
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
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.25,
  },
  paymentActive: { borderColor: MAROON, backgroundColor: '#FFF8F6' },
  paymentDisabled: { borderColor: '#E5DBD0', backgroundColor: '#F8F5F1', opacity: 0.85 },
  radioOuter: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: MAROON, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 9, height: 9, borderRadius: 4.5, backgroundColor: MAROON },
  paymentTitle: { fontSize: 13.5, fontWeight: '700', color: '#211915' },
  paymentDesc: { fontSize: 11.5, color: '#6E625B', marginTop: 2, lineHeight: 16 },
  availableBadge: { backgroundColor: '#E7F5E1', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  availableBadgeText: { color: '#3F7D20', fontSize: 9.5, fontWeight: '800' },
  comingBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  comingBadgeText: { color: '#92400E', fontSize: 9.5, fontWeight: '800' },
  errorText: { color: '#B5202D', fontSize: 13, fontWeight: '700' },
  summaryCard: { backgroundColor: '#FFF9F2', borderRadius: 18, borderWidth: 1, borderColor: '#EFE3D5', padding: 20, gap: 12 },
  summaryDesktop: { flex: 0.85 },
  summaryItems: { gap: 10 },
  miniItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  miniImg: { width: 48, height: 56, borderRadius: 8 },
  miniName: { fontSize: 12.5, fontWeight: '700', color: '#211915' },
  miniMeta: { fontSize: 11, color: '#7A6D64' },
  miniPrice: { fontSize: 13, fontWeight: '700', color: MAROON },
  divider: { height: 1, backgroundColor: '#E8DDD0', marginVertical: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  label: { color: '#6E625B', fontSize: 13 },
  val: { color: '#211915', fontSize: 13, fontWeight: '700' },
  greenVal: { color: '#3F7D20', fontSize: 13, fontWeight: '700' },
  totalRow: { paddingTop: 10, borderTopWidth: 1, borderTopColor: '#DFD0BF' },
  totalLabel: { fontSize: 15.5, fontWeight: '800', color: '#211915' },
  totalVal: { fontSize: 20, fontWeight: '800', color: MAROON },
  primaryBtn: {
    marginTop: 6,
    height: 48,
    borderRadius: 24,
    backgroundColor: MAROON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  outlineBtn: {
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: MAROON,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: { color: MAROON, fontSize: 13.5, fontWeight: '700' },
  emptyBox: { paddingVertical: 56, alignItems: 'center', gap: 14 },
  emptyTitle: { fontFamily: 'serif', fontSize: 24, fontWeight: '700', color: '#211915' },
  confirmWrap: { maxWidth: 560, width: '100%', alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 52, alignItems: 'center', gap: 14 },
  confirmTitle: { fontFamily: 'serif', fontSize: 28, fontWeight: '700', color: '#211915', textAlign: 'center' },
  confirmSub: { color: '#5A4F48', fontSize: 14, lineHeight: 21, textAlign: 'center' },
  bold: { fontWeight: '700', color: MAROON },
  confirmCard: { width: '100%', backgroundColor: '#FFF9F2', borderRadius: 16, borderWidth: 1, borderColor: '#EFE3D5', padding: 18, gap: 12, marginTop: 6 },
  confirmActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 8 },
});
