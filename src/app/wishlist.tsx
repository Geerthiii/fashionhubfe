import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  ArrowRightIcon,
  HeartIcon,
  ShoppingCartIcon,
  TrashIcon,
} from '@/components/header-icons';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';
import { formatINR } from '@/data/home-data';

const MAROON = '#6E0A21';

export default function WishlistScreen() {
  const { width } = useWindowDimensions();
  const { wishlistProducts, toggleWishlist, addToCart, clearWishlist, formatPrice } = useStore();
  const isMobile = Platform.OS !== 'web' || width < 680;
  const isTablet = width >= 680 && width < 1024;

  return (
    <ScreenShell>
      <View style={styles.banner}>
        <ThemedText style={styles.kicker}>SAVED FAVOURITES</ThemedText>
        <ThemedText style={[styles.title, isMobile && styles.titleMobile]}>
          My Wishlist ({wishlistProducts.length})
        </ThemedText>
      </View>

      <View style={[styles.container, isMobile && styles.containerMobile]}>
        {wishlistProducts.length === 0 ? (
          <View style={styles.emptyBox}>
            <View style={styles.emptyCircle}>
              <HeartIcon size={32} color={MAROON} strokeWidth={1.7} />
            </View>
            <ThemedText style={styles.emptyTitle}>Your wishlist is empty</ThemedText>
            <ThemedText style={styles.emptyBody}>
              Tap the heart icon on any saree to save it here for later.
            </ThemedText>
            <Pressable onPress={() => router.push('/shop' as never)} style={styles.primaryBtn}>
              <ThemedText style={styles.primaryBtnText}>Explore Sarees</ThemedText>
              <ArrowRightIcon size={15} color="#FFFFFF" />
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.topBar}>
              <ThemedText style={styles.countText}>
                {wishlistProducts.length} saved {wishlistProducts.length === 1 ? 'item' : 'items'}
              </ThemedText>
              <Pressable onPress={clearWishlist}>
                <ThemedText style={styles.clearText}>Clear Wishlist</ThemedText>
              </Pressable>
            </View>

            <View style={styles.grid}>
              {wishlistProducts.map((product) => (
                <View
                  key={product.id}
                  style={[
                    styles.gridItem,
                    isMobile ? { width: '50%' } : isTablet ? { width: '33.3333%' } : { width: '25%' },
                  ]}>
                  <View style={styles.card}>
                    <Pressable
                      onPress={() => router.push(`/product/${product.id}` as never)}
                      style={[styles.imgWrap, isMobile && styles.imgWrapMobile]}>
                      <Image
                        source={{ uri: product.image }}
                        contentFit="cover"
                        contentPosition="top center"
                        style={styles.fillImage}
                      />
                      <Pressable
                        accessibilityLabel={`Remove ${product.name}`}
                        onPress={(e) => {
                          e.stopPropagation?.();
                          toggleWishlist(product);
                        }}
                        style={styles.removeBtn}>
                        <TrashIcon size={15} color="#9E2A35" />
                      </Pressable>
                    </Pressable>

                    <View style={styles.body}>
                      <ThemedText numberOfLines={2} style={styles.name}>
                        {product.name}
                      </ThemedText>
                      <View style={styles.priceRow}>
                        <ThemedText style={styles.price}>{formatPrice(product.price)}</ThemedText>
                        <ThemedText style={styles.mrp}>{formatPrice(product.mrp)}</ThemedText>
                      </View>
                      <Pressable
                        onPress={() => {
                          addToCart(product);
                          toggleWishlist(product);
                        }}
                        style={styles.moveBtn}>
                        <ShoppingCartIcon size={14} color="#FFFFFF" />
                        <ThemedText style={styles.moveBtnText}>Move to Cart</ThemedText>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </>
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
  title: {
    fontFamily: 'serif',
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  titleMobile: { fontSize: 25 },
  container: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  containerMobile: { paddingHorizontal: 14, paddingVertical: 20 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  countText: { color: '#4E413A', fontSize: 13.5, fontWeight: '700' },
  clearText: { color: '#9E2A35', fontSize: 12.5, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -7 },
  gridItem: { paddingHorizontal: 7, marginBottom: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFE4D7',
  },
  imgWrap: { height: 220, position: 'relative', backgroundColor: '#F3EAE0' },
  imgWrapMobile: { height: 165 },
  fillImage: { width: '100%', height: '100%' },
  removeBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: 12, alignItems: 'center', gap: 8 },
  name: {
    fontFamily: 'serif',
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700',
    color: '#211915',
    textAlign: 'center',
  },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { color: MAROON, fontSize: 15, fontWeight: '800' },
  mrp: { color: '#958980', fontSize: 11.5, textDecorationLine: 'line-through' },
  moveBtn: {
    width: '100%',
    height: 36,
    borderRadius: 18,
    backgroundColor: MAROON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  moveBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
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
