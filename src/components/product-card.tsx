import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  HeartFilledIcon,
  HeartIcon,
  ShoppingCartIcon,
} from '@/components/header-icons';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';
import { ProductItem } from '@/data/home-data';

type ProductCardProps = {
  product: ProductItem;
  compact?: boolean;
  viewMode?: 'grid' | 'list';
};

const MAROON_BTN = '#6E0A21';
const CHARCOAL = '#211915';

export function ProductCard({ product, compact = false, viewMode = 'grid' }: ProductCardProps) {
  const { addToCart, isWishlisted, toggleWishlist, formatPrice } = useStore();
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const isList = viewMode === 'list';

  return (
    <View style={[styles.card, compact && styles.cardCompact, isList && styles.cardList]}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`View ${product.name}`}
        onPress={() => router.push(`/product/${product.id}` as never)}
        style={[
          styles.imgWrap,
          compact && styles.imgWrapCompact,
          isList && styles.imgWrapList,
        ]}>
        <Image
          source={{ uri: product.image }}
          contentFit="cover"
          contentPosition="top center"
          style={styles.fillImage}
          transition={220}
        />

        {product.badge && (
          <View
            style={[
              styles.badge,
              { backgroundColor: product.badgeColor ?? MAROON_BTN },
            ]}>
            <ThemedText
              style={[
                styles.badgeText,
                { color: product.badgeTextColor ?? '#FFFFFF' },
              ]}>
              {product.badge}
            </ThemedText>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${wishlisted ? 'Remove' : 'Add'} ${product.name} wishlist`}
          onPress={(e) => {
            e.stopPropagation?.();
            toggleWishlist(product);
          }}
          style={styles.wishBtn}>
          {wishlisted ? (
            <HeartFilledIcon size={17} color={MAROON_BTN} />
          ) : (
            <HeartIcon size={17} color="#5B413A" strokeWidth={1.85} />
          )}
        </Pressable>

        {outOfStock && (
          <View style={styles.outOfStockScrim}>
            <ThemedText style={styles.outOfStockText}>OUT OF STOCK</ThemedText>
          </View>
        )}
      </Pressable>

      <View style={[styles.body, compact && styles.bodyCompact, isList && styles.bodyList]}>
        <View style={styles.topBlock}>
          <View style={styles.metaRow}>
            <ThemedText numberOfLines={1} style={styles.collectionTitle}>
              {product.collection}
            </ThemedText>
          </View>

          <Pressable
            accessibilityRole="link"
            onPress={() => router.push(`/product/${product.id}` as never)}>
            <ThemedText numberOfLines={isList ? 2 : 1} style={[styles.name, compact && styles.nameCompact]}>
              {product.name}
            </ThemedText>
          </Pressable>

          {isList && (
            <ThemedText numberOfLines={2} style={styles.listDesc}>
              {product.fabric} · {product.weave} · {product.occasion}
            </ThemedText>
          )}
        </View>

        <View style={[styles.bottomBlock, isList && styles.bottomBlockList]}>
          <View style={styles.priceRow}>
            <ThemedText style={[styles.price, compact && styles.priceCompact]}>
              {formatPrice(product.price)}
            </ThemedText>
            <ThemedText style={styles.mrp}>{formatPrice(product.mrp)}</ThemedText>
            <ThemedText style={styles.discount}>({product.discountLabel})</ThemedText>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={outOfStock}
            onPress={() => addToCart(product)}
            style={({ pressed }) => [
              styles.cartBtn,
              isList && styles.cartBtnList,
              outOfStock && styles.cartBtnDisabled,
              pressed && !outOfStock && styles.cartBtnPressed,
            ]}>
            <ShoppingCartIcon size={15} color="#FFFFFF" />
            <ThemedText style={styles.cartBtnText}>
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFE4D7',
    shadowColor: '#4A1D12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardCompact: {
    borderRadius: 14,
  },
  cardList: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  imgWrap: {
    width: '100%',
    height: 218,
    position: 'relative',
    backgroundColor: '#F3EAE0',
  },
  imgWrapCompact: {
    height: 168,
  },
  imgWrapList: {
    width: 148,
    height: 168,
  },
  fillImage: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  wishBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  outOfStockScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(33, 25, 21, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    backgroundColor: '#5F081B',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  body: {
    padding: 13,
    flex: 1,
    justifyContent: 'space-between',
    gap: 8,
  },
  bodyCompact: {
    padding: 10,
    gap: 6,
  },
  bodyList: {
    padding: 14,
    justifyContent: 'space-between',
  },
  topBlock: {
    width: '100%',
    gap: 3,
  },
  metaRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  collectionTitle: {
    color: CHARCOAL,
    fontSize: 12.5,
    fontWeight: '800',
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    color: CHARCOAL,
    fontSize: 11.5,
    fontWeight: '700',
  },
  reviewCount: {
    color: '#7A6E66',
    fontWeight: '500',
  },
  name: {
    fontSize: 12.5,
    lineHeight: 17,
    fontWeight: '500',
    color: '#5B4F48',
  },
  nameCompact: {
    fontSize: 11.5,
    lineHeight: 15.5,
  },
  listDesc: {
    fontSize: 11.5,
    color: '#7A6D64',
    marginTop: 4,
  },
  bottomBlock: {
    width: '100%',
    gap: 9,
  },
  bottomBlockList: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 5,
  },
  price: {
    color: '#6E0A21',
    fontSize: 15.5,
    fontWeight: '800',
  },
  priceCompact: {
    fontSize: 14,
  },
  mrp: {
    color: '#958980',
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  discount: {
    color: '#B5202D',
    fontSize: 10.5,
    fontWeight: '700',
  },
  cartBtn: {
    width: '100%',
    height: 38,
    borderRadius: 19,
    backgroundColor: MAROON_BTN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  cartBtnList: {
    width: 'auto',
    paddingHorizontal: 18,
  },
  cartBtnDisabled: {
    backgroundColor: '#A99C95',
  },
  cartBtnPressed: {
    opacity: 0.88,
  },
  cartBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
});
