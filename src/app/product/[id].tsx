import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  ArrowRightIcon,
  ChevronLeftIcon,
  HeartFilledIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  TruckIcon,
} from '@/components/header-icons';
import { ProductCard } from '@/components/product-card';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';
import { formatINR } from '@/data/home-data';

const MAROON = '#6E0A21';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { width } = useWindowDimensions();
  const { user, products, getProductById, addToCart, isWishlisted, toggleWishlist, formatPrice } = useStore();

  const isDesktop = Platform.OS === 'web' && width >= 900;
  const isMobile = Platform.OS !== 'web' || width < 680;

  const product = (id && getProductById(id)) || products[0];
  if (!product) {
    return (
      <ScreenShell>
        <View style={[styles.container, { alignItems: 'center', justifyContent: 'center', minHeight: 420 }]}>
          <ThemedText style={styles.title}>Product not available</ThemedText>
        </View>
      </ScreenShell>
    );
  }
  const gallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];

  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colorOptions[0] ?? 'Standard');
  const [qty, setQty] = useState(1);

  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const related = products.filter((p) => p.id !== product.id).slice(0, 4);

  const handleBuyNow = () => {
    if (!user) {
      router.push('/login?redirect=/checkout' as never);
      return;
    }
    addToCart(product, {
      quantity: qty,
      variantLabel: `Colour: ${selectedColor}`,
    });
    router.push('/checkout' as never);
  };

  return (
    <ScreenShell>
      <View style={[styles.container, isMobile && styles.containerMobile]}>
        {/* Breadcrumb */}
        <Pressable onPress={() => router.back()} style={styles.backRow}>
          <ChevronLeftIcon size={16} color={MAROON} />
          <ThemedText style={styles.backText}>Back to Shopping</ThemedText>
        </Pressable>

        {/* Main Product Section */}
        <View style={[styles.mainCard, isDesktop && styles.mainCardDesktop]}>
          {/* Gallery */}
          <View style={[styles.galleryCol, isDesktop && styles.galleryColDesktop]}>
            <View style={[styles.mainImgWrap, isMobile && styles.mainImgMobile]}>
              <Image
                source={{ uri: gallery[activeImage] ?? product.image }}
                contentFit="cover"
                contentPosition="top center"
                style={styles.fillImage}
                transition={260}
              />
              {product.badge && (
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: product.badgeColor ?? MAROON },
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
            </View>

            {gallery.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbRow}>
                {gallery.map((uri, idx) => (
                  <Pressable
                    key={`${uri}-${idx}`}
                    onPress={() => setActiveImage(idx)}
                    style={[styles.thumb, idx === activeImage && styles.thumbActive]}>
                    <Image source={{ uri }} contentFit="cover" contentPosition="top center" style={styles.fillImage} />
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>

          {/* Details */}
          <View style={[styles.infoCol, isDesktop && styles.infoColDesktop]}>
            <View style={styles.topMeta}>
              <ThemedText style={styles.collectionKicker}>{product.collection.toUpperCase()}</ThemedText>
              <ThemedText style={styles.sku}>SKU: {product.sku}</ThemedText>
            </View>

            <ThemedText style={[styles.title, isMobile && styles.titleMobile]}>
              {product.name}
            </ThemedText>

            <View style={styles.ratingRow}>
              <View
                style={[
                  styles.stockPill,
                  outOfStock ? styles.stockOut : product.stock <= 5 ? styles.stockLow : styles.stockOk,
                ]}>
                <ThemedText
                  style={[
                    styles.stockText,
                    outOfStock ? styles.stockTextOut : product.stock <= 5 ? styles.stockTextLow : styles.stockTextOk,
                  ]}>
                  {outOfStock
                    ? 'Out of Stock'
                    : product.stock <= 5
                      ? `Only ${product.stock} left`
                      : `In Stock (${product.stock})`}
                </ThemedText>
              </View>
            </View>

            <View style={styles.priceRow}>
              <ThemedText style={styles.price}>{formatPrice(product.price)}</ThemedText>
              <ThemedText style={styles.mrp}>{formatPrice(product.mrp)}</ThemedText>
              <View style={styles.discountBadge}>
                <ThemedText style={styles.discountText}>{product.discountLabel}</ThemedText>
              </View>
            </View>
            <ThemedText style={styles.taxNote}>Inclusive of all taxes · Complimentary shipping above ₹999</ThemedText>

            <ThemedText style={styles.description}>{product.description}</ThemedText>

            {/* Colour Selector */}
            <View style={styles.block}>
              <ThemedText style={styles.blockLabel}>
                Colour: <ThemedText style={styles.blockVal}>{selectedColor}</ThemedText>
              </ThemedText>
              <View style={styles.colorRow}>
                {product.colorOptions.map((opt) => {
                  const active = opt === selectedColor;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => setSelectedColor(opt)}
                      style={[styles.colorChip, active && styles.colorChipActive]}>
                      <ThemedText style={[styles.colorChipText, active && styles.colorChipTextActive]}>
                        {opt}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Qty + Actions */}
            <View style={styles.actionsWrap}>
              <View style={styles.qtyControl}>
                <Pressable onPress={() => setQty((q) => Math.max(1, q - 1))} style={styles.qtyBtn}>
                  <MinusIcon size={15} color="#211915" />
                </Pressable>
                <ThemedText style={styles.qtyVal}>{qty}</ThemedText>
                <Pressable
                  onPress={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  style={styles.qtyBtn}>
                  <PlusIcon size={15} color="#211915" />
                </Pressable>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => toggleWishlist(product)}
                style={[styles.wishBtn, wishlisted && styles.wishBtnActive]}>
                {wishlisted ? (
                  <HeartFilledIcon size={20} color={MAROON} />
                ) : (
                  <HeartIcon size={20} color={MAROON} strokeWidth={1.85} />
                )}
              </Pressable>
            </View>

            <View style={[styles.ctaRow, isMobile && styles.ctaRowMobile]}>
              <Pressable
                disabled={outOfStock}
                onPress={() =>
                  addToCart(product, {
                    quantity: qty,
                    variantLabel: `Colour: ${selectedColor}`,
                  })
                }
                style={[styles.primaryBtn, outOfStock && styles.disabledBtn]}>
                <ShoppingCartIcon size={17} color="#FFFFFF" />
                <ThemedText style={styles.primaryBtnText}>
                  {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </ThemedText>
              </Pressable>

              <Pressable
                disabled={outOfStock}
                onPress={handleBuyNow}
                style={[styles.outlineBtn, outOfStock && styles.disabledOutline]}>
                <ThemedText style={styles.outlineBtnText}>Buy Now (COD)</ThemedText>
                <ArrowRightIcon size={15} color={MAROON} />
              </Pressable>
            </View>

            {/* Specs */}
            <View style={styles.specCard}>
              {[
                ['Fabric', product.fabric],
                ['Weave', product.weave],
                ['Occasion', product.occasion],
                ['Texture', product.texture],
                ['Care', product.care],
              ].map(([k, v]) => (
                <View key={k} style={styles.specRow}>
                  <ThemedText style={styles.specKey}>{k}</ThemedText>
                  <ThemedText style={styles.specVal}>{v}</ThemedText>
                </View>
              ))}
            </View>

            <View style={styles.assurances}>
              <View style={styles.assuranceItem}>
                <TruckIcon size={18} color={MAROON} />
                <ThemedText style={styles.assuranceText}>Free Shipping over ₹999</ThemedText>
              </View>
              <View style={styles.assuranceItem}>
                <ShieldCheckIcon size={18} color="#C59B57" />
                <ThemedText style={styles.assuranceText}>COD Available · Quality Checked</ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Related Products */}
        <View style={styles.relatedSection}>
          <ThemedText style={styles.relatedTitle}>You May Also Like</ThemedText>
          <View style={styles.relatedGrid}>
            {related.map((item) => (
              <View
                key={item.id}
                style={[styles.relatedItem, isMobile ? { width: '50%' } : { width: '25%' }]}>
                <ProductCard product={item} compact={isMobile} />
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  containerMobile: {
    paddingHorizontal: 14,
    paddingVertical: 16,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  backText: {
    color: MAROON,
    fontSize: 13,
    fontWeight: '700',
  },
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EFE4D6',
    padding: 18,
    gap: 24,
  },
  mainCardDesktop: {
    flexDirection: 'row',
    padding: 28,
    gap: 40,
  },
  galleryCol: {
    width: '100%',
    gap: 12,
  },
  galleryColDesktop: {
    flex: 1,
  },
  mainImgWrap: {
    height: 460,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F3EAE0',
  },
  mainImgMobile: {
    height: 360,
  },
  fillImage: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  thumbRow: {
    flexDirection: 'row',
    gap: 10,
  },
  thumb: {
    width: 72,
    height: 84,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#EAE0D4',
  },
  thumbActive: {
    borderColor: MAROON,
  },
  infoCol: {
    width: '100%',
  },
  infoColDesktop: {
    flex: 1.05,
  },
  topMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  collectionKicker: {
    color: '#A57E3B',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  sku: {
    color: '#8D8179',
    fontSize: 11.5,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    color: '#211915',
  },
  titleMobile: {
    fontSize: 23,
    lineHeight: 29,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    color: '#5A4F48',
    fontSize: 12.5,
    fontWeight: '600',
  },
  stockPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  stockOk: { backgroundColor: '#EDF7E8' },
  stockLow: { backgroundColor: '#FEF3C7' },
  stockOut: { backgroundColor: '#FEE2E2' },
  stockText: { fontSize: 11, fontWeight: '700' },
  stockTextOk: { color: '#3F7D20' },
  stockTextLow: { color: '#92400E' },
  stockTextOut: { color: '#991B1B' },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  price: {
    fontSize: 30,
    fontWeight: '800',
    color: MAROON,
  },
  mrp: {
    fontSize: 16,
    color: '#91857D',
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: '#C42632',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  taxNote: {
    color: '#7A6E66',
    fontSize: 12,
    marginTop: 4,
  },
  description: {
    color: '#514640',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 16,
  },
  block: {
    marginTop: 20,
    gap: 10,
  },
  blockLabel: {
    color: '#5A4F48',
    fontSize: 13,
    fontWeight: '600',
  },
  blockVal: {
    color: '#211915',
    fontWeight: '700',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.25,
    borderColor: '#DFD0BF',
    backgroundColor: '#FFFFFF',
  },
  colorChipActive: {
    backgroundColor: '#F8E8E5',
    borderColor: MAROON,
  },
  colorChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#3D322D',
  },
  colorChipTextActive: {
    color: MAROON,
    fontWeight: '700',
  },
  actionsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 22,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.25,
    borderColor: '#DEC9AD',
    borderRadius: 999,
    backgroundColor: '#FFFDF9',
    height: 44,
    paddingHorizontal: 6,
  },
  qtyBtn: {
    width: 34,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyVal: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    color: '#211915',
  },
  wishBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.25,
    borderColor: '#DEC9AD',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  wishBtnActive: {
    backgroundColor: '#F8E8E5',
    borderColor: MAROON,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  ctaRowMobile: {
    flexDirection: 'column',
  },
  primaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    backgroundColor: MAROON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  outlineBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: MAROON,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  outlineBtnText: {
    color: MAROON,
    fontSize: 14,
    fontWeight: '700',
  },
  disabledBtn: {
    backgroundColor: '#B5AAA3',
  },
  disabledOutline: {
    opacity: 0.5,
  },
  specCard: {
    marginTop: 22,
    borderRadius: 14,
    backgroundColor: '#FFF9F2',
    borderWidth: 1,
    borderColor: '#EFE4D6',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  specRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2E7DA',
    gap: 12,
  },
  specKey: {
    width: 84,
    color: '#73675F',
    fontSize: 12.5,
    fontWeight: '700',
  },
  specVal: {
    flex: 1,
    color: '#211915',
    fontSize: 12.5,
    lineHeight: 18,
  },
  assurances: {
    marginTop: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  assuranceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  assuranceText: {
    color: '#5A4F48',
    fontSize: 12,
    fontWeight: '600',
  },
  relatedSection: {
    marginTop: 42,
  },
  relatedTitle: {
    fontFamily: 'serif',
    fontSize: 26,
    fontWeight: '700',
    color: '#211915',
    textAlign: 'center',
    marginBottom: 22,
  },
  relatedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -7,
  },
  relatedItem: {
    paddingHorizontal: 7,
    marginBottom: 16,
  },
});
