import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  ArrowRightIcon,
  CheckCircleIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  TrashIcon,
} from '@/components/header-icons';
import { ThemedText } from '@/components/themed-text';
import { CartItem, formatINR } from '@/data/home-data';

type CartModalProps = {
  visible: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
};

const MAROON = '#670A1F';
const CREAM = '#FFF9F2';
const CHARCOAL = '#211915';

export function CartModal({
  visible,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartModalProps) {
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === 'web' && width >= 640;
  const [orderPlaced, setOrderPlaced] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShipping = subtotal >= 999 || subtotal === 0;
  const shipping = freeShipping ? 0 : 99;
  const total = subtotal + shipping;

  const handleClose = () => {
    setOrderPlaced(false);
    onClose();
  };

  const handleCheckout = () => {
    onClose();
    router.push('/checkout' as never);
  };

  const handleViewFullCart = () => {
    onClose();
    router.push('/cart' as never);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close shopping bag"
          onPress={handleClose}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.sheet, isWide && styles.sheetWide]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <ShoppingBagIcon size={20} color={MAROON} strokeWidth={1.9} />
              <ThemedText style={styles.title}>Your Shopping Bag</ThemedText>
              {!orderPlaced && items.length > 0 && (
                <View style={styles.countPill}>
                  <ThemedText style={styles.countPillText}>
                    {items.reduce((sum, i) => sum + i.quantity, 0)}
                  </ThemedText>
                </View>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={handleClose}
              style={styles.closeBtn}>
              <CloseIcon size={20} color={CHARCOAL} />
            </Pressable>
          </View>

          {orderPlaced ? (
            <View style={styles.emptyState}>
              <CheckCircleIcon size={54} bgColor="#5D9E38" />
              <ThemedText style={styles.emptyTitle}>Order Request Confirmed</ThemedText>
              <ThemedText style={styles.emptySubtitle}>
                Thank you for shopping with FashionHub. Your silk selection has been reserved for checkout.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={handleClose}
                style={styles.checkoutBtn}>
                <ThemedText style={styles.checkoutBtnText}>Continue Exploring</ThemedText>
                <ArrowRightIcon size={15} color="#FFFFFF" />
              </Pressable>
            </View>
          ) : items.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <ShoppingBagIcon size={30} color={MAROON} strokeWidth={1.6} />
              </View>
              <ThemedText style={styles.emptyTitle}>Your bag is empty</ThemedText>
              <ThemedText style={styles.emptySubtitle}>
                Explore Kanchipuram, Banarasi, and bridal silk edits to add your favourites.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={handleClose}
                style={styles.checkoutBtn}>
                <ThemedText style={styles.checkoutBtnText}>Browse Sarees</ThemedText>
                <ArrowRightIcon size={15} color="#FFFFFF" />
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.shippingNote}>
                <ThemedText style={styles.shippingNoteText}>
                  {freeShipping
                    ? 'Complimentary shipping unlocked on your order!'
                    : `Add ${formatINR(999 - subtotal)} more for complimentary shipping.`}
                </ThemedText>
              </View>

              <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
                {items.map((item) => (
                  <View key={item.key} style={styles.itemRow}>
                    <Image
                      source={{ uri: item.image }}
                      contentFit="cover"
                      style={styles.itemImage}
                    />
                    <View style={styles.itemBody}>
                      <ThemedText numberOfLines={2} style={styles.itemName}>
                        {item.name}
                      </ThemedText>
                      {item.variantLabel && (
                        <ThemedText style={styles.itemVariant}>{item.variantLabel}</ThemedText>
                      )}
                      <ThemedText style={styles.itemPrice}>
                        {formatINR(item.price * item.quantity)}
                      </ThemedText>
                      <View style={styles.qtyBar}>
                        <View style={styles.qtyControl}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Decrease quantity of ${item.name}`}
                            onPress={() => onUpdateQty(item.key, -1)}
                            style={styles.qtyBtn}>
                            <MinusIcon size={13} color={CHARCOAL} />
                          </Pressable>
                          <ThemedText style={styles.qtyValue}>{item.quantity}</ThemedText>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Increase quantity of ${item.name}`}
                            onPress={() => onUpdateQty(item.key, 1)}
                            style={styles.qtyBtn}>
                            <PlusIcon size={13} color={CHARCOAL} />
                          </Pressable>
                        </View>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${item.name}`}
                          onPress={() => onRemoveItem(item.key)}
                          style={styles.removeBtn}>
                          <TrashIcon size={16} color="#9E2A35" />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                ))}
              </ScrollView>

              <View style={styles.footer}>
                <View style={styles.summaryRow}>
                  <ThemedText style={styles.summaryLabel}>Subtotal</ThemedText>
                  <ThemedText style={styles.summaryVal}>{formatINR(subtotal)}</ThemedText>
                </View>
                <View style={styles.summaryRow}>
                  <ThemedText style={styles.summaryLabel}>Shipping</ThemedText>
                  <ThemedText style={[styles.summaryVal, freeShipping && styles.freeText]}>
                    {freeShipping ? 'FREE' : formatINR(shipping)}
                  </ThemedText>
                </View>
                <View style={[styles.summaryRow, styles.totalRow]}>
                  <ThemedText style={styles.totalLabel}>Total</ThemedText>
                  <ThemedText style={styles.totalVal}>{formatINR(total)}</ThemedText>
                </View>
                <View style={{ gap: 8 }}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleCheckout}
                    style={styles.checkoutBtn}>
                    <ThemedText style={styles.checkoutBtnText}>Proceed to Checkout</ThemedText>
                    <ArrowRightIcon size={15} color="#FFFFFF" />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleViewFullCart}
                    style={[
                      styles.checkoutBtn,
                      {
                        backgroundColor: '#FFFFFF',
                        borderWidth: 1.5,
                        borderColor: MAROON,
                      },
                    ]}>
                    <ThemedText style={[styles.checkoutBtnText, { color: MAROON }]}>
                      View Full Cart Page
                    </ThemedText>
                  </Pressable>
                </View>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(28, 12, 16, 0.56)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxHeight: '86%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  sheetWide: {
    width: 480,
    maxHeight: '84%',
    marginBottom: 'auto',
    marginTop: 'auto',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#EADCCF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: CREAM,
    borderBottomWidth: 1,
    borderBottomColor: '#EFE4D6',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '700',
    color: CHARCOAL,
  },
  countPill: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: MAROON,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8DBD0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shippingNote: {
    backgroundColor: '#FBF0EC',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F0DFD8',
  },
  shippingNoteText: {
    color: MAROON,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  list: {
    flexGrow: 0,
  },
  listContent: {
    padding: 18,
    gap: 14,
  },
  itemRow: {
    flexDirection: 'row',
    gap: 12,
    padding: 10,
    borderRadius: 14,
    backgroundColor: '#FFFDF9',
    borderWidth: 1,
    borderColor: '#EFE6DA',
  },
  itemImage: {
    width: 78,
    height: 92,
    borderRadius: 10,
    backgroundColor: '#F2EAE0',
  },
  itemBody: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    color: CHARCOAL,
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 18,
  },
  itemVariant: {
    color: '#7B6D64',
    fontSize: 11.5,
    marginTop: 2,
  },
  itemPrice: {
    color: MAROON,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },
  qtyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DFD2C3',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  qtyBtn: {
    width: 28,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 12.5,
    fontWeight: '700',
    color: CHARCOAL,
  },
  removeBtn: {
    padding: 6,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 22,
    borderTopWidth: 1,
    borderTopColor: '#EFE4D6',
    backgroundColor: CREAM,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    color: '#6E625B',
    fontSize: 13,
  },
  summaryVal: {
    color: CHARCOAL,
    fontSize: 13,
    fontWeight: '600',
  },
  freeText: {
    color: '#467D24',
    fontWeight: '700',
  },
  totalRow: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5D8C9',
    marginBottom: 8,
  },
  totalLabel: {
    color: CHARCOAL,
    fontSize: 15,
    fontWeight: '700',
  },
  totalVal: {
    color: MAROON,
    fontSize: 18,
    fontWeight: '700',
  },
  checkoutBtn: {
    minHeight: 46,
    borderRadius: 24,
    backgroundColor: MAROON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
    gap: 8,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyState: {
    paddingHorizontal: 28,
    paddingVertical: 42,
    alignItems: 'center',
    gap: 12,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FBECE8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: CHARCOAL,
    textAlign: 'center',
  },
  emptySubtitle: {
    color: '#736760',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 320,
    marginBottom: 6,
  },
});
