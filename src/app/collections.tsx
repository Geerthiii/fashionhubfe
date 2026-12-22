import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ArrowRightIcon, OrnamentalDivider } from '@/components/header-icons';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { COLLECTIONS } from '@/data/home-data';

export default function CollectionsScreen() {
  const { width } = useWindowDimensions();
  const isMobile = Platform.OS !== 'web' || width < 680;
  const isDesktop = Platform.OS === 'web' && width >= 980;

  return (
    <ScreenShell selectedCategory="collections">
      <View style={styles.banner}>
        <ThemedText style={styles.kicker}>SIGNATURE EDITS</ThemedText>
        <ThemedText style={[styles.title, isMobile && styles.titleMobile]}>
          Our Silk Collections
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Every region weaves its own story. Explore handpicked heritage drapes curated for weddings, festivals, and timeless grace.
        </ThemedText>
      </View>

      <View style={[styles.container, isMobile && styles.containerMobile]}>
        <View style={styles.ornament}>
          <OrnamentalDivider width={isMobile ? 160 : 220} color="#C59B57" />
        </View>

        <View style={styles.grid}>
          {COLLECTIONS.map((col) => (
            <View
              key={col.id}
              style={[
                styles.gridItem,
                isDesktop ? styles.col3 : isMobile ? styles.col1 : styles.col2,
              ]}>
              <Pressable
                accessibilityRole="link"
                onPress={() => router.push(`/shop?category=${col.category}` as never)}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.92 }]}>
                <View style={[styles.imgWrap, isMobile && styles.imgWrapMobile]}>
                  <Image
                    source={{ uri: col.image }}
                    contentFit="cover"
                    contentPosition="top center"
                    style={styles.fillImage}
                    transition={280}
                  />
                  <View style={styles.countBadge}>
                    <ThemedText style={styles.countText}>{col.countLabel}</ThemedText>
                  </View>
                </View>

                <View style={styles.body}>
                  <ThemedText style={styles.name}>{col.name}</ThemedText>
                  <ThemedText style={styles.desc}>{col.description}</ThemedText>
                  <View style={styles.ctaRow}>
                    <ThemedText style={styles.ctaText}>Explore Collection</ThemedText>
                    <ArrowRightIcon size={14} color="#6E0A21" strokeWidth={2.1} />
                  </View>
                </View>
              </Pressable>
            </View>
          ))}
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#560718',
    paddingHorizontal: 20,
    paddingVertical: 38,
    alignItems: 'center',
  },
  kicker: {
    color: '#F2CA85',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginBottom: 8,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  titleMobile: {
    fontSize: 27,
  },
  subtitle: {
    color: '#F2E5DC',
    fontSize: 13.5,
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 540,
    lineHeight: 20,
  },
  container: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  containerMobile: {
    paddingHorizontal: 14,
  },
  ornament: {
    alignItems: 'center',
    marginVertical: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -9,
  },
  gridItem: {
    paddingHorizontal: 9,
    marginBottom: 20,
  },
  col1: { width: '100%' },
  col2: { width: '50%' },
  col3: { width: '33.3333%' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EDE1D2',
    shadowColor: '#4A1D12',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  imgWrap: {
    height: 250,
    position: 'relative',
    backgroundColor: '#F3EAE0',
  },
  imgWrapMobile: {
    height: 210,
  },
  fillImage: {
    width: '100%',
    height: '100%',
  },
  countBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 250, 244, 0.94)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  countText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#6E0A21',
  },
  body: {
    padding: 18,
    alignItems: 'center',
  },
  name: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '700',
    color: '#211915',
    textAlign: 'center',
  },
  desc: {
    fontSize: 13,
    color: '#6E625B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  ctaRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F2E7DB',
    width: '100%',
    justifyContent: 'center',
  },
  ctaText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6E0A21',
  },
});
