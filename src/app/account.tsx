import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import {
  LogoutIcon,
  MapPinIcon,
  PackageIcon,
  TrashIcon,
  UserIcon,
} from '@/components/header-icons';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';
import { formatINR } from '@/data/home-data';

const MAROON = '#6E0A21';

export default function AccountScreen() {
  const { width } = useWindowDimensions();
  const {
    user,
    isAdmin,
    myOrders,
    wishlistCount,
    cartCount,
    logout,
    updateProfile,
    addAddress,
    removeAddress,
  } = useStore();
  const isMobile = Platform.OS !== 'web' || width < 680;

  const [tab, setTab] = useState<'orders' | 'profile' | 'addresses'>('orders');
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [addrLabel, setAddrLabel] = useState('Home');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  if (!user) {
    return (
      <ScreenShell>
        <View style={styles.authPrompt}>
          <View style={styles.avatarLg}>
            <UserIcon size={34} color={MAROON} />
          </View>
          <ThemedText style={styles.promptTitle}>Sign in to view your account</ThemedText>
          <ThemedText style={styles.promptSub}>
            Manage your orders, wishlist ({wishlistCount}), cart ({cartCount}), and delivery addresses.
          </ThemedText>
          <View style={styles.promptBtns}>
            <Pressable onPress={() => router.push('/login' as never)} style={styles.primaryBtn}>
              <ThemedText style={styles.primaryBtnText}>Sign In</ThemedText>
            </Pressable>
            <Pressable onPress={() => router.push('/register' as never)} style={styles.outlineBtn}>
              <ThemedText style={styles.outlineBtnText}>Register</ThemedText>
            </Pressable>
          </View>
        </View>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <View style={styles.banner}>
        <ThemedText style={styles.kicker}>{isAdmin ? 'ADMINISTRATOR' : 'MEMBER ACCOUNT'}</ThemedText>
        <ThemedText style={[styles.title, isMobile && styles.titleMobile]}>
          Hello, {user.name}
        </ThemedText>
        <ThemedText style={styles.emailText}>{user.email}</ThemedText>
      </View>

      <View style={[styles.container, isMobile && styles.containerMobile]}>
        {/* Quick Stats & Actions */}
        <View style={styles.statsRow}>
          <Pressable onPress={() => setTab('orders')} style={styles.statCard}>
            <ThemedText style={styles.statVal}>{myOrders.length}</ThemedText>
            <ThemedText style={styles.statLabel}>Orders</ThemedText>
          </Pressable>
          <Pressable onPress={() => router.push('/wishlist' as never)} style={styles.statCard}>
            <ThemedText style={styles.statVal}>{wishlistCount}</ThemedText>
            <ThemedText style={styles.statLabel}>Wishlist</ThemedText>
          </Pressable>
          <Pressable onPress={() => router.push('/cart' as never)} style={styles.statCard}>
            <ThemedText style={styles.statVal}>{cartCount}</ThemedText>
            <ThemedText style={styles.statLabel}>In Cart</ThemedText>
          </Pressable>
          <Pressable onPress={() => setTab('addresses')} style={styles.statCard}>
            <ThemedText style={styles.statVal}>{user.addresses.length}</ThemedText>
            <ThemedText style={styles.statLabel}>Addresses</ThemedText>
          </Pressable>
        </View>

        {isAdmin ? null : null}

        {/* Tabs */}
        <View style={styles.tabRow}>
          {(
            [
              { id: 'orders', label: 'My Orders' },
              { id: 'profile', label: 'Profile' },
              { id: 'addresses', label: 'Addresses' },
            ] as const
          ).map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setTab(item.id)}
              style={[styles.tabBtn, tab === item.id && styles.tabBtnActive]}>
              <ThemedText style={[styles.tabText, tab === item.id && styles.tabTextActive]}>
                {item.label}
              </ThemedText>
            </Pressable>
          ))}

          <Pressable
            onPress={() => {
              logout();
              router.push('/' as never);
            }}
            style={styles.logoutBtn}>
            <LogoutIcon size={16} color="#9E2A35" />
            <ThemedText style={styles.logoutText}>Sign Out</ThemedText>
          </Pressable>
        </View>

        {tab === 'orders' && (
          <View style={styles.panel}>
            {myOrders.length === 0 ? (
              <View style={styles.emptyBox}>
                <PackageIcon size={32} color="#C59B57" />
                <ThemedText style={styles.emptyTitle}>No orders yet</ThemedText>
                <Pressable onPress={() => router.push('/shop' as never)} style={styles.primaryBtn}>
                  <ThemedText style={styles.primaryBtnText}>Shop Sarees</ThemedText>
                </Pressable>
              </View>
            ) : (
              myOrders.map((order) => (
                <View key={order.id} style={styles.orderCard}>
                  <View style={styles.orderHead}>
                    <View>
                      <ThemedText style={styles.orderNo}>{order.orderNumber}</ThemedText>
                      <ThemedText style={styles.orderDate}>
                        Placed on {order.createdAt} · {order.paymentMethod}
                      </ThemedText>
                    </View>
                    <View style={styles.statusPill}>
                      <ThemedText style={styles.statusText}>{order.status}</ThemedText>
                    </View>
                  </View>
                  <View style={styles.orderBody}>
                    {order.items.map((item) => (
                      <ThemedText key={item.key} style={styles.orderLine}>
                        • {item.name} × {item.quantity} ({formatINR(item.price * item.quantity)})
                      </ThemedText>
                    ))}
                  </View>
                  <View style={styles.orderFoot}>
                    <ThemedText style={styles.orderPay}>{order.paymentStatus}</ThemedText>
                    <ThemedText style={styles.orderTotal}>{formatINR(order.total)}</ThemedText>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {tab === 'profile' && (
          <View style={styles.card}>
            <ThemedText style={styles.cardTitle}>Edit Profile</ThemedText>
            <View style={styles.field}>
              <ThemedText style={styles.label}>Full Name</ThemedText>
              <TextInput value={name} onChangeText={setName} style={styles.input} />
            </View>
            <View style={styles.field}>
              <ThemedText style={styles.label}>Mobile Number</ThemedText>
              <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.input} />
            </View>
            <Pressable
              onPress={() => updateProfile({ name: name.trim() || user.name, phone: phone.trim() })}
              style={styles.primaryBtn}>
              <ThemedText style={styles.primaryBtnText}>Save Profile</ThemedText>
            </Pressable>
          </View>
        )}

        {tab === 'addresses' && (
          <View style={styles.panel}>
            {user.addresses.map((addr) => (
              <View key={addr.id} style={styles.addrCard}>
                <MapPinIcon size={20} color={MAROON} />
                <View style={{ flex: 1 }}>
                  <ThemedText style={styles.addrLabel}>{addr.label ?? 'Address'} · {addr.fullName}</ThemedText>
                  <ThemedText style={styles.addrLine}>
                    {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                  </ThemedText>
                  <ThemedText style={styles.addrLine}>{addr.phone}</ThemedText>
                </View>
                <Pressable onPress={() => removeAddress(addr.id)} style={{ padding: 6 }}>
                  <TrashIcon size={16} color="#9E2A35" />
                </Pressable>
              </View>
            ))}

            <View style={styles.card}>
              <ThemedText style={styles.cardTitle}>Add New Address</ThemedText>
              <View style={styles.field}>
                <ThemedText style={styles.label}>Label</ThemedText>
                <TextInput value={addrLabel} onChangeText={setAddrLabel} placeholder="Home / Office" style={styles.input} />
              </View>
              <View style={styles.field}>
                <ThemedText style={styles.label}>Street Address</ThemedText>
                <TextInput value={street} onChangeText={setStreet} placeholder="Door No, Street" style={styles.input} />
              </View>
              <View style={isMobile ? { gap: 10 } : { flexDirection: 'row', gap: 12 }}>
                <View style={[styles.field, { flex: 1 }]}>
                  <ThemedText style={styles.label}>City</ThemedText>
                  <TextInput value={city} onChangeText={setCity} placeholder="Chennai" style={styles.input} />
                </View>
                <View style={[styles.field, { flex: 1 }]}>
                  <ThemedText style={styles.label}>PIN Code</ThemedText>
                  <TextInput value={pincode} onChangeText={setPincode} keyboardType="number-pad" placeholder="600017" style={styles.input} />
                </View>
              </View>
              <Pressable
                onPress={() => {
                  if (!street.trim() || !city.trim() || !pincode.trim()) return;
                  addAddress({
                    label: addrLabel.trim() || 'Home',
                    fullName: user.name,
                    phone: user.phone,
                    street: street.trim(),
                    city: city.trim(),
                    state: 'Tamil Nadu',
                    pincode: pincode.trim(),
                  });
                  setStreet('');
                  setCity('');
                  setPincode('');
                }}
                style={styles.primaryBtn}>
                <ThemedText style={styles.primaryBtnText}>Save Address</ThemedText>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  authPrompt: { paddingHorizontal: 20, paddingVertical: 72, alignItems: 'center', gap: 12 },
  avatarLg: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#FBECE8', alignItems: 'center', justifyContent: 'center' },
  promptTitle: { fontFamily: 'serif', fontSize: 26, fontWeight: '700', color: '#211915', textAlign: 'center' },
  promptSub: { color: '#6E625B', fontSize: 13.5, textAlign: 'center', maxWidth: 360 },
  promptBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  banner: { backgroundColor: '#560718', paddingVertical: 30, paddingHorizontal: 20, alignItems: 'center' },
  kicker: { color: '#F2CA85', fontSize: 10.5, fontWeight: '700', letterSpacing: 1.8, marginBottom: 4 },
  title: { fontFamily: 'serif', fontSize: 32, fontWeight: '700', color: '#FFFFFF' },
  titleMobile: { fontSize: 25 },
  emailText: { color: '#EEDFD4', fontSize: 13, marginTop: 4 },
  container: { width: '100%', maxWidth: 1040, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 26, gap: 18 },
  containerMobile: { paddingHorizontal: 14, paddingVertical: 18 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    flex: 1,
    minWidth: 120,
    backgroundColor: '#FFF9F2',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EFE3D5',
    paddingVertical: 16,
    alignItems: 'center',
  },
  statVal: { fontFamily: 'serif', fontSize: 26, fontWeight: '700', color: MAROON },
  statLabel: { color: '#6E625B', fontSize: 12, fontWeight: '600', marginTop: 2 },
  adminBanner: {
    backgroundColor: '#3A0713',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  adminBannerText: { color: '#F2CA85', fontSize: 14, fontWeight: '700' },
  tabRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  tabBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2D4C5' },
  tabBtnActive: { backgroundColor: MAROON, borderColor: MAROON },
  tabText: { color: '#4E413A', fontSize: 13, fontWeight: '700' },
  tabTextActive: { color: '#FFFFFF' },
  logoutBtn: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8 },
  logoutText: { color: '#9E2A35', fontSize: 12.5, fontWeight: '700' },
  panel: { gap: 14 },
  orderCard: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#EFE4D6', padding: 16, gap: 10 },
  orderHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderNo: { fontSize: 15, fontWeight: '800', color: '#211915' },
  orderDate: { fontSize: 12, color: '#7A6D64', marginTop: 2 },
  statusPill: { backgroundColor: '#FBECE8', paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  statusText: { color: MAROON, fontSize: 11.5, fontWeight: '700' },
  orderBody: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#F3EAE0', paddingVertical: 10, gap: 5 },
  orderLine: { color: '#3E332D', fontSize: 13 },
  orderFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderPay: { color: '#6E625B', fontSize: 12, fontWeight: '600' },
  orderTotal: { color: MAROON, fontSize: 17, fontWeight: '800' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#EFE4D6', padding: 20, gap: 12 },
  cardTitle: { fontFamily: 'serif', fontSize: 20, fontWeight: '700', color: '#211915' },
  field: { gap: 5 },
  label: { fontSize: 12, fontWeight: '700', color: '#4E413A' },
  input: { height: 43, borderRadius: 12, borderWidth: 1, borderColor: '#DEC9AD', backgroundColor: '#FFFDF9', paddingHorizontal: 13, color: '#211915', fontSize: 13.5 },
  addrCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EFE4D6', padding: 14 },
  addrLabel: { fontSize: 13.5, fontWeight: '700', color: '#211915' },
  addrLine: { fontSize: 12.5, color: '#6E625B', marginTop: 2 },
  emptyBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyTitle: { fontFamily: 'serif', fontSize: 21, fontWeight: '700', color: '#211915' },
  primaryBtn: { backgroundColor: MAROON, borderRadius: 24, paddingHorizontal: 24, height: 44, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  outlineBtn: { borderWidth: 1.5, borderColor: MAROON, borderRadius: 24, paddingHorizontal: 24, height: 44, alignItems: 'center', justifyContent: 'center' },
  outlineBtnText: { color: MAROON, fontSize: 13.5, fontWeight: '700' },
});
