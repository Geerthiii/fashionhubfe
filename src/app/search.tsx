import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { CloseIcon, SearchIcon } from '@/components/header-icons';
import { ProductCard } from '@/components/product-card';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';

const POPULAR_SEARCHES = [
  'Kanchipuram',
  'Banarasi',
  'Bridal',
  'Cotton',
  'Mysore',
  'Emerald',
  'Gold Zari',
];

export default function SearchScreen() {
  const params = useLocalSearchParams<{ q?: string }>();
  const { width } = useWindowDimensions();
  const { products } = useStore();

  const isWeb = Platform.OS === 'web';
  const isMobile = !isWeb || width < 680;
  const isTablet = width >= 680 && width < 1024;

  const [query, setQuery] = useState(params.q ?? '');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.occasion.toLowerCase().includes(q) ||
        p.weave.toLowerCase().includes(q),
    );
  }, [products, query]);

  return (
    <ScreenShell>
      <View style={styles.hero}>
        <ThemedText style={styles.kicker}>DISCOVER YOUR DRAPE</ThemedText>
        <ThemedText style={[styles.title, isMobile && styles.titleMobile]}>
          Search FashionHub
        </ThemedText>

        <View style={styles.searchPill}>
          <SearchIcon size={20} color="#5F081B" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoFocus={isWeb}
            placeholder="Search Kanchipuram, Banarasi, cotton, bridal..."
            placeholderTextColor="#8B7E74"
            style={[styles.input, isWeb && (styles.noOutline as object)]}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
              <CloseIcon size={17} color="#6E625B" />
            </Pressable>
          )}
        </View>

        <View style={styles.chipsWrap}>
          {POPULAR_SEARCHES.map((term) => (
            <Pressable
              key={term}
              onPress={() => setQuery(term)}
              style={[styles.chip, query.toLowerCase() === term.toLowerCase() && styles.chipActive]}>
              <ThemedText
                style={[
                  styles.chipText,
                  query.toLowerCase() === term.toLowerCase() && styles.chipTextActive,
                ]}>
                {term}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.container, isMobile && styles.containerMobile]}>
        <ThemedText style={styles.countText}>
          {query.trim()
            ? `${results.length} result${results.length === 1 ? '' : 's'} for "${query.trim()}"`
            : `All ${results.length} curated sarees`}
        </ThemedText>

        {results.length === 0 ? (
          <View style={styles.emptyBox}>
            <SearchIcon size={34} color="#C59B57" />
            <ThemedText style={styles.emptyTitle}>No sarees found</ThemedText>
            <ThemedText style={styles.emptyBody}>
              Try searching for &quot;Silk&quot;, &quot;Bridal&quot;, or &quot;Cotton&quot;.
            </ThemedText>
          </View>
        ) : (
          <View style={styles.grid}>
            {results.map((product) => (
              <View
                key={product.id}
                style={[
                  styles.gridItem,
                  isMobile ? { width: '50%' } : isTablet ? { width: '33.3333%' } : { width: '25%' },
                ]}>
                <ProductCard product={product} compact={isMobile} />
              </View>
            ))}
          </View>
        )}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: '#FFF9F2',
    borderBottomWidth: 1,
    borderBottomColor: '#EFE3D5',
    paddingHorizontal: 20,
    paddingVertical: 32,
    alignItems: 'center',
    gap: 12,
  },
  kicker: {
    color: '#A57E3B',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 32,
    fontWeight: '700',
    color: '#211915',
  },
  titleMobile: {
    fontSize: 25,
  },
  searchPill: {
    width: '100%',
    maxWidth: 640,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.4,
    borderColor: '#C59B57',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 10,
    marginTop: 6,
  },
  input: {
    flex: 1,
    height: '100%',
    color: '#211915',
    fontSize: 14.5,
  },
  noOutline: {
    outlineWidth: 0,
    outlineColor: 'transparent',
  },
  clearBtn: {
    padding: 4,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    maxWidth: 640,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#DFD0BF',
    backgroundColor: '#FFFFFF',
  },
  chipActive: {
    backgroundColor: '#6E0A21',
    borderColor: '#6E0A21',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4F423B',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  container: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  containerMobile: {
    paddingHorizontal: 14,
    paddingVertical: 20,
  },
  countText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#4E413A',
    marginBottom: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -7,
  },
  gridItem: {
    paddingHorizontal: 7,
    marginBottom: 16,
  },
  emptyBox: {
    paddingVertical: 56,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: '#211915',
  },
  emptyBody: {
    color: '#6E625B',
    fontSize: 13.5,
  },
});
