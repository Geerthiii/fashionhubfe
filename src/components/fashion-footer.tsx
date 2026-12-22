import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  MandalaWatermark,
  SocialFacebookIcon,
  SocialInstagramIcon,
  SocialPinterestIcon,
  SocialYoutubeIcon,
} from '@/components/header-icons';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';

const FOOTER_COLUMNS = [
  {
    heading: 'SHOP',
    links: [
      { label: 'All Sarees', href: '/shop' as const },
      { label: 'Silk Sarees', href: '/shop?category=silk' as const },
      { label: 'Cotton Sarees', href: '/shop?category=cotton' as const },
      { label: 'Designer', href: '/shop?category=designer' as const },
      { label: 'Wedding', href: '/shop?category=wedding' as const },
      { label: 'Collections', href: '/collections' as const },
    ],
  },
  {
    heading: 'ACCOUNT',
    links: [
      { label: 'My Account', href: '/account' as const },
      { label: 'Wishlist', href: '/wishlist' as const },
      { label: 'Shopping Cart', href: '/cart' as const },
      { label: 'Sign In', href: '/login' as const },
    ],
  },
  {
    heading: 'SUPPORT',
    links: [
      { label: 'Contact Us', href: '/contact' as const },
      { label: 'Search Sarees', href: '/search' as const },
      { label: 'Shipping & Returns', href: '/contact' as const },
      { label: 'Privacy Policy', href: '/contact' as const },
      { label: 'Terms & Conditions', href: '/contact' as const },
    ],
  },
];

export function FashionFooter() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { showToast } = useStore();

  const isDesktop = Platform.OS === 'web' && width >= 960;
  const isMobile = Platform.OS !== 'web' || width < 680;

  return (
    <View style={[styles.footer, { paddingBottom: Math.max(24, insets.bottom + 18) }]}>
      <View pointerEvents="none" style={styles.footerMandalaRight}>
        <MandalaWatermark size={160} color="#D89A56" opacity={0.22} />
      </View>

      <View style={[styles.footerInner, isDesktop && styles.footerInnerDesktop]}>
        <View style={[styles.footerBrand, isDesktop && styles.footerBrandDesktop]}>
          <Pressable accessibilityRole="link" onPress={() => router.push('/')} style={styles.footerLogoPlate}>
            <Image
              source={require('@/assets/images/fashionhub-logo.png')}
              contentFit="contain"
              accessibilityLabel="FashionHub"
              style={styles.footerLogo}
            />
          </Pressable>
          <ThemedText style={styles.footerTagline}>
            Discover Elegance. Celebrate Tradition.
          </ThemedText>
          <View style={styles.socialRow}>
            {[
              { label: 'Instagram', Icon: SocialInstagramIcon },
              { label: 'Facebook', Icon: SocialFacebookIcon },
              { label: 'Pinterest', Icon: SocialPinterestIcon },
              { label: 'YouTube', Icon: SocialYoutubeIcon },
            ].map(({ label, Icon }) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityLabel={label}
                onPress={() => showToast(`Follow FashionHub on ${label}`)}
                style={({ pressed }) => [styles.socialCircle, pressed && { opacity: 0.75 }]}>
                <Icon size={16} color="#E9C98E" />
              </Pressable>
            ))}
          </View>
        </View>

        {isDesktop && <View style={styles.footerVerticalDivider} />}

        <View style={[styles.footerCols, isMobile && styles.footerColsMobile]}>
          {FOOTER_COLUMNS.map((col) => (
            <View key={col.heading} style={styles.footerCol}>
              <ThemedText style={styles.footerHeading}>{col.heading}</ThemedText>
              {col.links.map((item) => (
                <Pressable
                  key={item.label}
                  accessibilityRole="link"
                  onPress={() => router.push(item.href as never)}>
                  <ThemedText style={styles.footerLink}>{item.label}</ThemedText>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.copyrightBar}>
        <ThemedText style={styles.copyrightText}>
          © 2026 FashionHub. All rights reserved.
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: '#560718',
    paddingTop: 38,
    paddingHorizontal: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  footerMandalaRight: {
    position: 'absolute',
    right: -52,
    bottom: -48,
  },
  footerInner: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    gap: 28,
  },
  footerInnerDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 40,
  },
  footerBrand: {
    alignItems: 'flex-start',
  },
  footerBrandDesktop: {
    width: 280,
  },
  footerLogoPlate: {
    backgroundColor: '#FFF9F2',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  footerLogo: {
    width: 170,
    height: 56,
  },
  footerTagline: {
    color: '#EFE0D5',
    fontSize: 12.5,
    marginTop: 10,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  socialCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(233, 201, 142, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerVerticalDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: 'rgba(233, 201, 142, 0.28)',
  },
  footerCols: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 20,
  },
  footerColsMobile: {
    flexWrap: 'wrap',
    gap: 24,
  },
  footerCol: {
    minWidth: 112,
    gap: 9,
  },
  footerHeading: {
    color: '#F2CA85',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  footerLink: {
    color: '#F4E8E1',
    fontSize: 12.5,
  },
  copyrightBar: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.16)',
    marginTop: 28,
    paddingTop: 14,
  },
  copyrightText: {
    color: '#E6D4CA',
    fontSize: 11.5,
    textAlign: 'center',
  },
});
