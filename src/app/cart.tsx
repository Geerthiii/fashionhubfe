import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  TrashIcon,
  TruckIcon,
} from '@/components/header-icons';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';
import { formatINR } from '@/data/home-data';

const MAROON = '#6E0A21';

export default function CartScreen() {
  const { width } = useWindowDimensions();
  const { user, cartItems, cartCount, cartSubtotal, updateCartQty, removeFromCart, clearCart, showToast } = useStore();
  const isDesktop = Platform.OS === 'web' && width >= 900;
  const isMobile = Platform.OS !== 'web' || width < 680;

  useEffect(() => {
    if (!user) {
      router.replace('/login?redirect=/cart' as never);
    }
  }, [user]);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  const discount = appliedCoupon === 'SILK10' ? Math.round(cartSubtotal * 0.1) : 0;
  const freeShipping = cartSubtotal >= 999 || cartSubtotal === 0;
  const shipping = freeShipping ? 0 : 99;
  const total = Math.max(0, cartSubtotal - discount + shipping);

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === 'SILK10') {
      setAppliedCoupon('SILK10');
      showToast('Coupon SILK10 applied (10% off)!');
    } else {
      showToast('Invalid coupon. Try code SILK10');
    }
  };

  return (
    <ScreenShell>
      <View style={styles.banner}>
        <ThemedText style={styles.kicker}>YOUR SELECTION</ThemedText>
        <ThemedText style={[styles.title, isMobile && styles.titleMobile]}>
          Shopping Cart ({cartCount})
        </ThemedText>
      </View>

      <View style={[styles.container, isMobile && styles.containerMobile]}>
        {cartItems.length === 0 ? (
          <View style={styles.emptyBox}>
            <View style={styles.emptyCircle}>
              <ShoppingBagIcon size={32} color={MAROON} strokeWidth={1.7} />
            </View>
            <ThemedText style={styles.emptyTitle}>Your shopping cart is empty</ThemedText>
            <ThemedText style={styles.emptyBody}>
              Discover handcrafted Kanchipuram, Banarasi, and bridal sarees to fill your bag.
            </ThemedText>
            <Pressable onPress={() => router.push('/shop' as never)} style={styles.primaryBtn}>
              <ThemedText style={styles.primaryBtnText}>Start Shopping</ThemedText>
              <ArrowRightIcon size={15} color="#FFFFFF" />
            </Pressable>
          </View>
        ) : (
          <View style={[styles.layout, isDesktop && styles.layoutDesktop]}>
            {/* Cart Items List */}
            <View style={styles.itemsCol}>
              <View style={styles.shippingBanner}>
                <TruckIcon size={18} color={MAROON} />
                <ThemedText style={styles.shippingBannerText}>
                  {freeShipping
                    ? 'Complimentary shipping unlocked on your order!'
                    : `Add ${formatINR(999 - cartSubtotal)} more to unlock free shipping.`}
                </ThemedText>
              </View>

              {cartItems.map((item) => (
                <View key={item.key} style={styles.itemCard}>
                  <Pressable onPress={() => router.push(`/product/${item.productId}` as never)}>
                    <Image source={{ uri: item.image }} contentFit="cover" style={styles.itemImg} />
                  </Pressable>

                  <View style={styles.itemInfo}>
                    <Pressable onPress={() => router.push(`/product/${item.productId}` as never)}>
                      <ThemedText numberOfLines={2} style={styles.itemName}>
                        {item.name}
                      </ThemedText>
                    </Pressable>
                    {item.variantLabel && (
                      <ThemedText style={styles.itemVariant}>{item.variantLabel}</ThemedText>
                    )}
                    <ThemedText style={styles.unitPrice}>
                      {formatINR(item.price)} each
                    </ThemedText>

                    <View style={styles.itemBottomRow}>
                      <View style={styles.qtyControl}>
                        <Pressable onPress={() => updateCartQty(item.key, -1)} style={styles.qtyBtn}>
                          <MinusIcon size={13} color="#211915" />
                        </Pressable>
                        <ThemedText style={styles.qtyVal}>{item.quantity}</ThemedText>
                        <Pressable onPress={() => updateCartQty(item.key, 1)} style={styles.qtyBtn}>
                          <PlusIcon size={13} color="#211915" />
                        </Pressable>
                      </View>

                      <ThemedText style={styles.lineTotal}>
                        {formatINR(item.price * item.quantity)}
                      </ThemedText>

                      <Pressable onPress={() => removeFromCart(item.key)} style={styles.delBtn}>
                        <TrashIcon size={16} color="#9E2A35" />
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}

              <Pressable onPress={clearCart} style={styles.clearLinkWrap}>
                <ThemedText style={styles.clearLink}>Clear Entire Cart</ThemedText>
              </Pressable>
            </View>

            {/* Summary */}
            <View style={[styles.summaryCard, isDesktop && styles.summaryCardDesktop]}>
              <ThemedText style={styles.summaryTitle}>Order Summary</ThemedText>

              <View style={styles.couponRow}>
                <TextInput
                  value={couponInput}
                  onChangeText={setCouponInput}
                  autoCapitalize="characters"
                  placeholder="Coupon code (try SILK10)"
                  placeholderTextColor="#8B7E74"
                  style={[styles.couponInput, Platform.OS === 'web' && (styles.noOutline as object)]}
                />
                <Pressable onPress={applyCoupon} style={styles.applyBtn}>
                  <ThemedText style={styles.applyBtnText}>Apply</ThemedText>
                </Pressable>
              </View>

              {appliedCoupon && (
                <ThemedText style={styles.couponApplied}>
                  ✓ Code {appliedCoupon} applied — saved {formatINR(discount)}
                </ThemedText>
              )}

              <View style={styles.divider} />

              <View style={styles.row}>
                <ThemedText style={styles.label}>Subtotal ({cartCount} items)</ThemedText>
                <ThemedText style={styles.val}>{formatINR(cartSubtotal)}</ThemedText>
              </View>
              {discount > 0 && (
                <View style={styles.row}>
                  <ThemedText style={styles.label}>Discount (SILK10)</ThemedText>
                  <ThemedText style={styles.discountVal}>-{formatINR(discount)}</ThemedText>
                </View>
              )}
              <View style={styles.row}>
                <ThemedText style={styles.label}>Shipping</ThemedText>
                <ThemedText style={[styles.val, freeShipping && styles.freeVal]}>
                  {freeShipping ? 'FREE' : formatINR(shipping)}
                </ThemedText>
              </View>

              <View style={[styles.row, styles.totalRow]}>
                <ThemedText style={styles.totalLabel}>Total</ThemedText>
                <ThemedText style={styles.totalVal}>{formatINR(total)}</ThemedText>
              </View>

              <Pressable
                onPress={() =>
                   router.push(
                     user
                       ? ((appliedCoupon ? `/checkout?coupon=${appliedCoupon}` : '/checkout') as never)
                       : ('/login?redirect=/checkout' as never),
                   )
                }
                style={styles.checkoutBtn}>
                <ThemedText style={styles.checkoutBtnText}>Proceed to Checkout</ThemedText>
                <ArrowRightIcon size={15} color="#FFFFFF" />
              </Pressable>

              <Pressable
                onPress={() => router.push('/shop' as never)}
                style={styles.continueBtn}>
                <ThemedText style={styles.continueBtnText}>Continue Shopping</ThemedText>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#560718',
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  kicker: {
    color: '#F2CA85',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  title: { fontFamily: 'serif', fontSize: 32, fontWeight: '700', color: '#FFFFFF' },
  titleMobile: { fontSize: 25 },
  container: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  containerMobile: { paddingHorizontal: 14, paddingVertical: 18 },
  layout: { gap: 24 },
  layoutDesktop: { flexDirection: 'row', alignItems: 'flex-start', gap: 28 },
  itemsCol: { flex: 1.4, gap: 14 },
  shippingBanner: {
    backgroundColor: '#FBECE8',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  shippingBannerText: { color: MAROON, fontSize: 12.5, fontWeight: '700', flex: 1 },
  itemCard: {
    flexDirection: 'row',
    gap: 14,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFE4D6',
  },
  itemImg: { width: 92, height: 112, borderRadius: 12, backgroundColor: '#F3EAE0' },
  itemInfo: { flex: 1, justifyContent: 'space-between' },
  itemName: { fontFamily: 'serif', fontSize: 16, fontWeight: '700', color: '#211915' },
  itemVariant: { fontSize: 12, color: '#7A6D64', marginTop: 2 },
  unitPrice: { fontSize: 12, color: '#6E625B', marginTop: 2 },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 8,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DEC9AD',
    borderRadius: 999,
    backgroundColor: '#FFFDF9',
  },
  qtyBtn: { width: 30, height: 28, alignItems: 'center', justifyContent: 'center' },
  qtyVal: { minWidth: 24, textAlign: 'center', fontSize: 13, fontWeight: '700', color: '#211915' },
  lineTotal: { fontSize: 16, fontWeight: '800', color: MAROON },
  delBtn: { padding: 6 },
  clearLinkWrap: { alignSelf: 'flex-start', paddingVertical: 4 },
  clearLink: { color: '#9E2A35', fontSize: 12.5, fontWeight: '700' },
  summaryCard: {
    backgroundColor: '#FFF9F2',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EFE3D5',
    padding: 20,
    gap: 12,
  },
  summaryCardDesktop: { flex: 0.85 },
  summaryTitle: { fontFamily: 'serif', fontSize: 22, fontWeight: '700', color: '#211915' },
  couponRow: { flexDirection: 'row', gap: 8 },
  couponInput: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#DEC9AD',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    fontSize: 13,
    color: '#211915',
  },
  noOutline: { outlineWidth: 0, outlineColor: 'transparent' },
  applyBtn: {
    height: 42,
    borderRadius: 21,
    backgroundColor: '#211915',
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  couponApplied: { color: '#3F7D20', fontSize: 12, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#EAE0D4', marginVertical: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: '#6E625B', fontSize: 13.5 },
  val: { color: '#211915', fontSize: 13.5, fontWeight: '700' },
  discountVal: { color: '#3F7D20', fontSize: 13.5, fontWeight: '700' },
  freeVal: { color: '#3F7D20', fontWeight: '800' },
  totalRow: { paddingTop: 10, borderTopWidth: 1, borderTopColor: '#DFD0BF', marginTop: 4 },
  totalLabel: { color: '#211915', fontSize: 16, fontWeight: '800' },
  totalVal: { color: MAROON, fontSize: 22, fontWeight: '800' },
  checkoutBtn: {
    marginTop: 8,
    height: 48,
    borderRadius: 24,
    backgroundColor: MAROON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkoutBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  continueBtn: {
    height: 42,
    borderRadius: 21,
    borderWidth: 1.25,
    borderColor: MAROON,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  continueBtnText: { color: MAROON, fontSize: 13, fontWeight: '700' },
  emptyBox: { paddingVertical: 64, alignItems: 'center', gap: 12 },
  emptyCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FBECE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontFamily: 'serif', fontSize: 24, fontWeight: '700', color: '#211915' },
  emptyBody: { color: '#6E625B', fontSize: 13.5, textAlign: 'center', maxWidth: 320 },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: MAROON,
    borderRadius: 24,
    paddingHorizontal: 26,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
