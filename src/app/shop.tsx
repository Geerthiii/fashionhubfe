import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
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
  AllGridIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CollectionsLayersIcon,
  CottonIcon,
  CrownIcon,
  DesignerIcon,
  FilterSlidersIcon,
  ListViewIcon,
  LotusIcon,
  MandalaWatermark,
  OrnamentalDivider,
  RefreshIcon,
} from '@/components/header-icons';
import { ProductCard } from '@/components/product-card';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';
import { PHOTOS } from '@/data/home-data';

const MAROON = '#6E0A21';
const CREAM = '#FFF9F2';
const CHARCOAL = '#211915';
const PAGE_SIZE = 6;

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price_asc', label: 'Price: Low to High' },
  { id: 'price_desc', label: 'Price: High to Low' },
  { id: 'rating', label: 'Top Rated' },
] as const;

export default function ShopScreen() {
  const params = useLocalSearchParams<{ category?: string; q?: string }>();
  const { width } = useWindowDimensions();
  const { products, categories, formatPrice } = useStore();

  const isWeb = Platform.OS === 'web';
  const isDesktop = isWeb && width >= 960;
  const isMobile = !isWeb || width < 680;

  // Filters & UI state
  const [selectedCategory, setSelectedCategory] = useState<string>(params.category ?? 'all');
  const [query, setQuery] = useState<string>(params.q ?? '');
  const [minPrice, setMinPrice] = useState(2000);
  const [maxPrice, setMaxPrice] = useState(25000);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedColours, setSelectedColours] = useState<string[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [selectedPatterns, setSelectedPatterns] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);

  const [sortBy, setSortBy] = useState<string>('featured');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMoreFabrics, setShowMoreFabrics] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    price: true,
    fabric: true,
    colour: false,
    occasion: false,
    pattern: false,
    availability: false,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toCategoryId = (name: string) => {
    const normalized = name.toLowerCase();
    if (normalized.includes('cotton')) return 'cotton';
    if (normalized.includes('designer')) return 'designer';
    if (normalized.includes('wedding')) return 'wedding';
    if (normalized.includes('silk')) return 'silk';
    if (normalized.includes('collection')) return 'collections';
    return name.toLowerCase().replace(/\s+/g, '-');
  };

  // const categoryTabs = [
  //   { id: 'all', label: 'All Sarees', Icon: AllGridIcon },
  //   ...categories.map((category) => {
  //     const id = category.id === 'all' ? 'all' : toCategoryId(category.name);
  //     const Icon =
  //       id === 'cotton' ? CottonIcon
  //         : id === 'designer' ? DesignerIcon
  //           : id === 'wedding' ? CrownIcon
  //             : id === 'collections' ? CollectionsLayersIcon
  //               : LotusIcon;
  //     return { id, label: category.name, Icon };
  //   }).filter((tab, index, list) =>
  //     tab.id === 'all'
  //       ? index === 0
  //       : list.findIndex((item) => item.id === tab.id) === index,
  //   ),
  // ];

  const fabricOptions = useMemo(() => {
    const values = new Set<string>();
    products.forEach((product) => {
      if (product.collection?.trim()) values.add(product.collection.trim());
      if (product.fabric?.trim()) values.add(product.fabric.trim());
    });
    return [...values].map((value) => ({ id: value, label: value }));
  }, [products]);

  const colourOptions = useMemo(
    () => [...new Set(products.flatMap((product) => product.colorOptions ?? []))],
    [products],
  );

  const occasionOptions = useMemo(
    () =>
      [...new Set(products.flatMap((product) =>
        (product.occasion ?? '').split(',').map((value) => value.trim()).filter(Boolean),
      ))],
    [products],
  );

  const patternOptions = useMemo(
    () =>
      [...new Set(products.flatMap((product) =>
        (product.weave ?? '').split(/[,/]/).map((value) => value.trim()).filter(Boolean),
      ))],
    [products],
  );

  const toggleFilterValue = (
    value: string,
    list: string[],
    setter: (next: string[]) => void,
  ) => {
    setCurrentPage(1);
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setQuery('');
    setMinPrice(2000);
    setMaxPrice(25000);
    setSelectedFabrics([]);
    setSelectedColours([]);
    setSelectedOccasions([]);
    setSelectedPatterns([]);
    setInStockOnly(false);
    setSortBy('featured');
    setCurrentPage(1);
  };

  const fabricCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const opt of fabricOptions) {
      counts[opt.id] = products.filter(
        (p) =>
          p.collection.toLowerCase().includes(opt.id.toLowerCase()) ||
          p.fabric.toLowerCase().includes(opt.id.toLowerCase()),
      ).length;
    }
    return counts;
  }, [fabricOptions, products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch =
        selectedCategory === 'all' ||
        selectedCategory === 'collections' ||
        p.category === selectedCategory;

      const qMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.occasion.toLowerCase().includes(q);

      const priceMatch = p.price >= minPrice && p.price <= maxPrice;

      const fabricMatch =
        selectedFabrics.length === 0 ||
        selectedFabrics.some(
          (f) =>
            p.collection.toLowerCase().includes(f.toLowerCase()) ||
            p.fabric.toLowerCase().includes(f.toLowerCase()) ||
            (f === 'Soft Silk' && p.fabric.toLowerCase().includes('soft')),
        );

      const colourMatch =
        selectedColours.length === 0 ||
        selectedColours.some((c) =>
          p.colorOptions.some((opt) => opt.toLowerCase().includes(c.toLowerCase())),
        );

      const occasionMatch =
        selectedOccasions.length === 0 ||
        selectedOccasions.some((occ) =>
          p.occasion.toLowerCase().includes(occ.toLowerCase()),
        );

      const patternMatch =
        selectedPatterns.length === 0 ||
        selectedPatterns.some((pat) =>
          p.weave.toLowerCase().includes(pat.toLowerCase()),
        );

      const stockMatch = !inStockOnly || p.stock > 0;

      return (
        catMatch &&
        qMatch &&
        priceMatch &&
        fabricMatch &&
        colourMatch &&
        occasionMatch &&
        patternMatch &&
        stockMatch
      );
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [
    inStockOnly,
    maxPrice,
    minPrice,
    products,
    query,
    selectedCategory,
    selectedColours,
    selectedFabrics,
    selectedOccasions,
    selectedPatterns,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const activeFilterCount =
    selectedFabrics.length +
    selectedColours.length +
    selectedOccasions.length +
    selectedPatterns.length +
    (inStockOnly ? 1 : 0) +
    (minPrice > 2000 || maxPrice < 25000 ? 1 : 0);

  const minPct = ((minPrice - 2000) / (25000 - 2000)) * 100;
  const maxPct = ((maxPrice - 2000) / (25000 - 2000)) * 100;

  const [trackWidth, setTrackWidth] = useState(210);
  const visibleFabrics = showMoreFabrics ? fabricOptions : fabricOptions.slice(0, 5);
  const currentSortLabel = SORT_OPTIONS.find((s) => s.id === sortBy)?.label ?? 'Featured';

  const handleTrackPress = (locationX: number) => {
    const ratio = Math.max(0, Math.min(1, locationX / Math.max(1, trackWidth)));
    const snapped = Math.round((2000 + ratio * (25000 - 2000)) / 500) * 500;
    const distMin = Math.abs(snapped - minPrice);
    const distMax = Math.abs(snapped - maxPrice);
    if (distMin <= distMax) {
      setMinPrice(Math.min(snapped, maxPrice - 1000));
    } else {
      setMaxPrice(Math.max(snapped, minPrice + 1000));
    }
    setCurrentPage(1);
  };

  const renderFilterContent = () => (
    <View style={styles.filterInner}>
      <View style={styles.filterHeader}>
        <FilterSlidersIcon size={18} color={MAROON} />
        <ThemedText style={styles.filterTitle}>Filter by</ThemedText>
      </View>

      {/* Price Range */}
      <View style={styles.accordion}>
        <Pressable onPress={() => toggleSection('price')} style={styles.accordionHead}>
          <ThemedText style={styles.accordionTitle}>Price Range</ThemedText>
          <View style={{ transform: [{ rotate: openSections.price ? '180deg' : '0deg' }] }}>
            <ChevronDownIcon size={14} color="#5A4F48" />
          </View>
        </Pressable>
        {openSections.price && (
          <View style={styles.accordionBody}>
            {/* <Pressable
              accessibilityRole="adjustable"
              accessibilityLabel="Price range slider"
              onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
              onPress={(e) => handleTrackPress(e.nativeEvent.locationX)}
              style={styles.rangeTrackHit}>
              <View style={styles.rangeTrack}>
                <View
                  style={[
                    styles.rangeFill,
                    { left: `${minPct}%`, width: `${Math.max(4, maxPct - minPct)}%` },
                  ]}
                />
                <View style={[styles.rangeKnob, { left: `${Math.min(92, minPct)}%` }]} />
                <View style={[styles.rangeKnob, { left: `${Math.max(4, Math.min(92, maxPct - 4))}%` }]} />
              </View>
            </Pressable> */}
            {/* <ThemedText style={styles.rangeLabel}>
              {formatPrice(minPrice)} – {formatPrice(maxPrice)}
            </ThemedText> */}
            {/* <View style={styles.manualRangeRow}>
              <View style={styles.manualBox}>
                <Pressable
                  onPress={() => { setMinPrice((v) => Math.max(2000, v - 1000)); setCurrentPage(1); }}
                  style={styles.manualBtn}>
                  <ThemedText style={styles.manualBtnText}>−</ThemedText>
                </Pressable>
                <ThemedText style={styles.manualVal}>{formatPrice(minPrice)}</ThemedText>
                <Pressable
                  onPress={() => { setMinPrice((v) => Math.min(maxPrice - 1000, v + 1000)); setCurrentPage(1); }}
                  style={styles.manualBtn}>
                  <ThemedText style={styles.manualBtnText}>+</ThemedText>
                </Pressable>
              </View>
              <View style={styles.manualBox}>
                <Pressable
                  onPress={() => { setMaxPrice((v) => Math.max(minPrice + 1000, v - 1000)); setCurrentPage(1); }}
                  style={styles.manualBtn}>
                  <ThemedText style={styles.manualBtnText}>−</ThemedText>
                </Pressable>
                <ThemedText style={styles.manualVal}>{formatPrice(maxPrice)}</ThemedText>
                <Pressable
                  onPress={() => { setMaxPrice((v) => Math.min(25000, v + 1000)); setCurrentPage(1); }}
                  style={styles.manualBtn}>
                  <ThemedText style={styles.manualBtnText}>+</ThemedText>
                </Pressable>
              </View>
            </View> */}
            <View style={styles.priceQuickRow}>
              {[
                { label: 'All', min: 2000, max: 25000 },
                { label: `< ${formatPrice(7000)}`, min: 2000, max: 7000 },
                { label: `${formatPrice(7000)}–${formatPrice(14000)}`, min: 7000, max: 14000 },
                { label: `${formatPrice(14000)}+`, min: 14000, max: 25000 },
              ].map((preset) => {
                const active = minPrice === preset.min && maxPrice === preset.max;
                return (
                  <Pressable
                    key={preset.label}
                    onPress={() => {
                      setMinPrice(preset.min);
                      setMaxPrice(preset.max);
                      setCurrentPage(1);
                    }}
                    style={[styles.priceChip, active && styles.priceChipActive]}>
                    <ThemedText style={[styles.priceChipText, active && styles.priceChipTextActive]}>
                      {preset.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </View>

      {/* Fabric */}
      <View style={styles.accordion}>
        <Pressable onPress={() => toggleSection('fabric')} style={styles.accordionHead}>
          <ThemedText style={styles.accordionTitle}>Fabric</ThemedText>
          <View style={{ transform: [{ rotate: openSections.fabric ? '180deg' : '0deg' }] }}>
            <ChevronDownIcon size={14} color="#5A4F48" />
          </View>
        </Pressable>
        {openSections.fabric && (
          <View style={styles.accordionBody}>
            {visibleFabrics.map((opt) => {
              const checked = selectedFabrics.includes(opt.id);
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => toggleFilterValue(opt.id, selectedFabrics, setSelectedFabrics)}
                  style={styles.checkRow}>
                  <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                    {checked && <ThemedText style={styles.checkMark}>✓</ThemedText>}
                  </View>
                  <ThemedText style={[styles.checkLabel, checked && styles.checkLabelActive]}>
                    {opt.label}
                  </ThemedText>
                  <ThemedText style={styles.checkCount}>({fabricCounts[opt.id] ?? 0})</ThemedText>
                </Pressable>
              );
            })}
            <Pressable onPress={() => setShowMoreFabrics((v) => !v)} style={{ paddingTop: 2 }}>
              <ThemedText style={styles.viewMoreText}>
                {showMoreFabrics ? '– View Less' : '+ View More'}
              </ThemedText>
            </Pressable>
          </View>
        )}
      </View>

      {/* Colour */}
      <View style={styles.accordion}>
        <Pressable onPress={() => toggleSection('colour')} style={styles.accordionHead}>
          <ThemedText style={styles.accordionTitle}>Colour</ThemedText>
          <View style={{ transform: [{ rotate: openSections.colour ? '180deg' : '0deg' }] }}>
            <ChevronDownIcon size={14} color="#5A4F48" />
          </View>
        </Pressable>
        {openSections.colour && (
          <View style={styles.accordionBody}>
            {colourOptions.map((c) => {
              const checked = selectedColours.includes(c);
              return (
                <Pressable
                  key={c}
                  onPress={() => toggleFilterValue(c, selectedColours, setSelectedColours)}
                  style={styles.checkRow}>
                  <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                    {checked && <ThemedText style={styles.checkMark}>✓</ThemedText>}
                  </View>
                  <ThemedText style={[styles.checkLabel, checked && styles.checkLabelActive]}>
                    {c}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* Occasion */}
      <View style={styles.accordion}>
        <Pressable onPress={() => toggleSection('occasion')} style={styles.accordionHead}>
          <ThemedText style={styles.accordionTitle}>Occasion</ThemedText>
          <View style={{ transform: [{ rotate: openSections.occasion ? '180deg' : '0deg' }] }}>
            <ChevronDownIcon size={14} color="#5A4F48" />
          </View>
        </Pressable>
        {openSections.occasion && (
          <View style={styles.accordionBody}>
            {occasionOptions.map((occ) => {
              const checked = selectedOccasions.includes(occ);
              return (
                <Pressable
                  key={occ}
                  onPress={() => toggleFilterValue(occ, selectedOccasions, setSelectedOccasions)}
                  style={styles.checkRow}>
                  <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                    {checked && <ThemedText style={styles.checkMark}>✓</ThemedText>}
                  </View>
                  <ThemedText style={[styles.checkLabel, checked && styles.checkLabelActive]}>
                    {occ}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* Pattern */}
      <View style={styles.accordion}>
        <Pressable onPress={() => toggleSection('pattern')} style={styles.accordionHead}>
          <ThemedText style={styles.accordionTitle}>Pattern</ThemedText>
          <View style={{ transform: [{ rotate: openSections.pattern ? '180deg' : '0deg' }] }}>
            <ChevronDownIcon size={14} color="#5A4F48" />
          </View>
        </Pressable>
        {openSections.pattern && (
          <View style={styles.accordionBody}>
            {patternOptions.map((pat) => {
              const checked = selectedPatterns.includes(pat);
              return (
                <Pressable
                  key={pat}
                  onPress={() => toggleFilterValue(pat, selectedPatterns, setSelectedPatterns)}
                  style={styles.checkRow}>
                  <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                    {checked && <ThemedText style={styles.checkMark}>✓</ThemedText>}
                  </View>
                  <ThemedText style={[styles.checkLabel, checked && styles.checkLabelActive]}>
                    {pat}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* Availability */}
      <View style={[styles.accordion, styles.accordionLast]}>
        <Pressable onPress={() => toggleSection('availability')} style={styles.accordionHead}>
          <ThemedText style={styles.accordionTitle}>Availability</ThemedText>
          <View style={{ transform: [{ rotate: openSections.availability ? '180deg' : '0deg' }] }}>
            <ChevronDownIcon size={14} color="#5A4F48" />
          </View>
        </Pressable>
        {openSections.availability && (
          <View style={styles.accordionBody}>
            <Pressable
              onPress={() => {
                setInStockOnly((v) => !v);
                setCurrentPage(1);
              }}
              style={styles.checkRow}>
              <View style={[styles.checkbox, inStockOnly && styles.checkboxChecked]}>
                {inStockOnly && <ThemedText style={styles.checkMark}>✓</ThemedText>}
              </View>
              <ThemedText style={[styles.checkLabel, inStockOnly && styles.checkLabelActive]}>
                In Stock Only
              </ThemedText>
            </Pressable>
          </View>
        )}
      </View>

      {/* Clear All Pill */}
      <Pressable onPress={clearAllFilters} style={styles.clearAllBtn}>
        <RefreshIcon size={14} color={MAROON} />
        <ThemedText style={styles.clearAllText}>Clear All</ThemedText>
      </Pressable>
    </View>
  );

  return (
    <ScreenShell showCategories={false}>
      <View style={[styles.pageWrap, isMobile && styles.pageWrapMobile]}>
        {/* 1. Rounded Hero Banner */}
        <View style={[styles.heroBanner, isMobile && styles.heroBannerMobile]}>
          <Image
            source={{ uri: PHOTOS.hero }}
            contentFit="cover"
            contentPosition="center"
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              styles.heroScrim,
              isWeb &&
                ({
                  backgroundImage:
                    'linear-gradient(90deg, rgba(64,6,18,0.88) 0%, rgba(92,10,28,0.72) 50%, rgba(64,6,18,0.88) 100%)',
                } as object),
            ]}
          />
          <View style={styles.heroContent}>
            <ThemedText style={styles.heroKicker}>EXPLORE OUR COLLECTION</ThemedText>
            <ThemedText style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>
              Shop All{' '}
              <ThemedText style={[styles.heroTitleItalic, isMobile && styles.heroTitleMobile]}>
                Sarees
              </ThemedText>
            </ThemedText>
            <View style={{ marginVertical: 8 }}>
              <OrnamentalDivider width={isMobile ? 140 : 190} color="#E8CA8C" />
            </View>
            <ThemedText style={[styles.heroSubtitle, isMobile && styles.heroSubtitleMobile]}>
              Discover pure Kanchipuram silk, Banarasi brocades, soft cottons, and bridal heirlooms.
            </ThemedText>
          </View>
        </View>

        {/* 2. Category Pill Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.categoryPillsRow,
            isDesktop && styles.categoryPillsDesktop,
          ]}>
          {/* {categoryTabs.map(({ id, label, Icon }) => {
            const active = selectedCategory === id;
            return (
              <Pressable
                key={id}
                onPress={() => {
                  setSelectedCategory(id);
                  setCurrentPage(1);
                }}
                style={[styles.catPill, active && styles.catPillActive]}>
                <Icon size={18} color={active ? '#FFFFFF' : MAROON} strokeWidth={1.7} />
                <ThemedText style={[styles.catPillText, active && styles.catPillTextActive]}>
                  {label}
                </ThemedText>
              </Pressable>
            );
          })} */}
        </ScrollView>

        {/* 3. Main 2-Column Layout */}
        <View style={[styles.mainRow, isDesktop && styles.mainRowDesktop]}>
          {/* Left Filter Sidebar (Desktop) */}
          {isDesktop && (
            <View style={styles.sidebarCard}>
              <View pointerEvents="none" style={styles.sidebarMandala}>
                <MandalaWatermark size={140} color="#DFC39D" opacity={0.32} />
              </View>
              {renderFilterContent()}
            </View>
          )}

          {/* Right Product Area */}
          <View style={styles.contentCol}>
            {/* Toolbar */}
            <View style={styles.toolbarRow}>
              <View style={styles.toolbarLeft}>
                {!isDesktop && (
                  <Pressable
                    onPress={() => setMobileFilterOpen(true)}
                    style={styles.mobileFilterBtn}>
                    <FilterSlidersIcon size={16} color={MAROON} />
                    <ThemedText style={styles.mobileFilterText}>
                      Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </ThemedText>
                  </Pressable>
                )}
                <ThemedText style={styles.showingText}>
                  Showing {paginatedProducts.length} of {filtered.length} sarees
                </ThemedText>
              </View>

              <View style={styles.toolbarRight}>
                {/* Sort Dropdown */}
                <View style={styles.sortWrap}>
                  <Pressable
                    onPress={() => setSortMenuOpen((o) => !o)}
                    style={styles.sortBtn}>
                    <ThemedText style={styles.sortLabel}>
                      Sort by: <ThemedText style={styles.sortBold}>{currentSortLabel}</ThemedText>
                    </ThemedText>
                    <ChevronDownIcon size={13} color={CHARCOAL} />
                  </Pressable>

                  {sortMenuOpen && (
                    <View style={styles.sortDropdown}>
                      {SORT_OPTIONS.map((opt) => (
                        <Pressable
                          key={opt.id}
                          onPress={() => {
                            setSortBy(opt.id);
                            setSortMenuOpen(false);
                          }}
                          style={[
                            styles.sortOption,
                            sortBy === opt.id && styles.sortOptionActive,
                          ]}>
                          <ThemedText
                            style={[
                              styles.sortOptionText,
                              sortBy === opt.id && styles.sortOptionTextActive,
                            ]}>
                            {opt.label}
                          </ThemedText>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>

                {/* Grid / List View Toggles */}
                <View style={styles.viewToggleGroup}>
                  <Pressable
                    accessibilityLabel="Grid view"
                    onPress={() => setViewMode('grid')}
                    style={[styles.viewBtn, viewMode === 'grid' && styles.viewBtnActive]}>
                    <AllGridIcon size={16} color={viewMode === 'grid' ? '#FFFFFF' : CHARCOAL} />
                  </Pressable>
                  <Pressable
                    accessibilityLabel="List view"
                    onPress={() => setViewMode('list')}
                    style={[styles.viewBtn, viewMode === 'list' && styles.viewBtnActive]}>
                    <ListViewIcon size={17} color={viewMode === 'list' ? '#FFFFFF' : CHARCOAL} />
                  </Pressable>
                </View>
              </View>
            </View>

            {/* Product Grid / List */}
            {paginatedProducts.length === 0 ? (
              <View style={styles.emptyBox}>
                <ThemedText style={styles.emptyTitle}>No sarees match these filters</ThemedText>
                <ThemedText style={styles.emptySub}>
                  Try clearing one or more filters to explore our full silk collection.
                </ThemedText>
                <Pressable onPress={clearAllFilters} style={styles.emptyResetBtn}>
                  <ThemedText style={styles.emptyResetText}>Clear All Filters</ThemedText>
                </Pressable>
              </View>
            ) : (
              <View style={styles.grid}>
                {paginatedProducts.map((product) => (
                  <View
                    key={product.id}
                    style={[
                      styles.gridItem,
                      viewMode === 'list'
                        ? { width: '100%' }
                        : isDesktop
                          ? { width: '33.3333%' }
                          : { width: '50%' },
                    ]}>
                    <ProductCard product={product} compact={isMobile} viewMode={viewMode} />
                  </View>
                ))}
              </View>
            )}

            {/* Pagination */}
            {filtered.length > 0 && (
              <View style={styles.paginationRow}>
                <Pressable
                  disabled={safePage <= 1}
                  onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  style={[styles.pageArrow, safePage <= 1 && styles.pageDisabled]}>
                  <ChevronLeftIcon size={15} color={CHARCOAL} />
                </Pressable>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  const active = page === safePage;
                  return (
                    <Pressable
                      key={page}
                      onPress={() => setCurrentPage(page)}
                      style={[styles.pageBtn, active && styles.pageBtnActive]}>
                      <ThemedText style={[styles.pageText, active && styles.pageTextActive]}>
                        {page}
                      </ThemedText>
                    </Pressable>
                  );
                })}

                <Pressable
                  disabled={safePage >= totalPages}
                  onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  style={[styles.pageArrow, safePage >= totalPages && styles.pageDisabled]}>
                  <ChevronRightIcon size={15} color={CHARCOAL} />
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Mobile / Tablet Filter Drawer Modal */}
      <Modal
        visible={mobileFilterOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setMobileFilterOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable onPress={() => setMobileFilterOpen(false)} style={StyleSheet.absoluteFill} />
          <View style={styles.modalSheet}>
            <View style={styles.modalTop}>
              <ThemedText style={styles.modalHeading}>Filters</ThemedText>
              <Pressable onPress={() => setMobileFilterOpen(false)} style={styles.modalClose}>
                <CloseIcon size={18} color={CHARCOAL} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              {renderFilterContent()}
            </ScrollView>
            <Pressable onPress={() => setMobileFilterOpen(false)} style={styles.applyModalBtn}>
              <ThemedText style={styles.applyModalText}>
                Show {filtered.length} Sarees
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pageWrap: {
    width: '100%',
    maxWidth: 1260,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 42,
    gap: 20,
  },
  pageWrapMobile: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 14,
  },

  /* Hero Banner */
  heroBanner: {
    height: 210,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#480614',
  },
  heroBannerMobile: {
    height: 176,
    borderRadius: 16,
  },
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(68, 6, 19, 0.72)',
  },
  heroContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
    zIndex: 2,
  },
  heroKicker: {
    color: '#F2CA85',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 6,
  },
  heroTitle: {
    fontFamily: 'serif',
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  heroTitleMobile: {
    fontSize: 29,
    lineHeight: 34,
  },
  heroTitleItalic: {
    fontFamily: 'serif',
    fontSize: 42,
    fontStyle: 'italic',
    fontWeight: '700',
    color: '#F2CA85',
  },
  heroSubtitle: {
    color: '#F6EAE2',
    fontSize: 13.5,
    textAlign: 'center',
    maxWidth: 560,
  },
  heroSubtitleMobile: {
    fontSize: 12,
    lineHeight: 17,
  },

  /* Category Pill Tabs */
  categoryPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 2,
  },
  categoryPillsDesktop: {
    width: '100%',
    justifyContent: 'center',
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6D8CA',
    shadowColor: '#4A1D12',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  catPillActive: {
    backgroundColor: MAROON,
    borderColor: MAROON,
  },
  catPillText: {
    color: CHARCOAL,
    fontSize: 13,
    fontWeight: '700',
  },
  catPillTextActive: {
    color: '#FFFFFF',
  },

  /* Main Layout */
  mainRow: {
    gap: 20,
  },
  mainRowDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  sidebarCard: {
    width: 262,
    backgroundColor: CREAM,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDE0D1',
    padding: 18,
    position: 'relative',
    overflow: 'hidden',
  },
  sidebarMandala: {
    position: 'absolute',
    left: -34,
    bottom: -34,
  },
  filterInner: {
    gap: 2,
  },
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EAE0D4',
  },
  filterTitle: {
    fontFamily: 'serif',
    fontSize: 19,
    fontWeight: '700',
    color: CHARCOAL,
  },
  accordion: {
    borderBottomWidth: 1,
    borderBottomColor: '#EAE0D4',
    paddingVertical: 12,
  },
  accordionLast: {
    borderBottomWidth: 0,
  },
  accordionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accordionTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: CHARCOAL,
  },
  accordionBody: {
    marginTop: 12,
    gap: 9,
  },
  rangeTrackHit: {
    paddingVertical: 10,
    justifyContent: 'center',
  },
  rangeTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E4D4C5',
    position: 'relative',
  },
  manualRangeRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  manualBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2D4C5',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 6,
    height: 28,
  },
  manualBtn: {
    width: 20,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  manualBtnText: {
    color: MAROON,
    fontSize: 13,
    fontWeight: '800',
  },
  manualVal: {
    fontSize: 10.5,
    fontWeight: '700',
    color: CHARCOAL,
  },
  rangeFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: MAROON,
    borderRadius: 2,
  },
  rangeKnob: {
    position: 'absolute',
    top: -6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: MAROON,
  },
  rangeLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#4A3F39',
    textAlign: 'center',
  },
  priceQuickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  priceChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2D4C5',
  },
  priceChipActive: {
    backgroundColor: MAROON,
    borderColor: MAROON,
  },
  priceChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#5A4F48',
  },
  priceChipTextActive: {
    color: '#FFFFFF',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.4,
    borderColor: '#CBB9A6',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: MAROON,
    borderColor: MAROON,
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    lineHeight: 12,
  },
  checkLabel: {
    fontSize: 12.5,
    color: '#4A3F39',
    flex: 1,
  },
  checkLabelActive: {
    color: MAROON,
    fontWeight: '700',
  },
  checkCount: {
    fontSize: 11.5,
    color: '#8D8078',
  },
  viewMoreText: {
    color: MAROON,
    fontSize: 12,
    fontWeight: '700',
  },
  clearAllBtn: {
    marginTop: 10,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EADAD3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  clearAllText: {
    color: MAROON,
    fontSize: 12.5,
    fontWeight: '700',
  },

  /* Right Content */
  contentCol: {
    flex: 1,
    gap: 16,
  },
  toolbarRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    zIndex: 30,
  },
  toolbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mobileFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: CREAM,
    borderWidth: 1,
    borderColor: '#DECBB7',
  },
  mobileFilterText: {
    color: MAROON,
    fontSize: 12.5,
    fontWeight: '700',
  },
  showingText: {
    color: '#5A4F48',
    fontSize: 13,
    fontWeight: '600',
  },
  toolbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sortWrap: {
    position: 'relative',
    zIndex: 40,
  },
  sortBtn: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3D5C7',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortLabel: {
    fontSize: 12.5,
    color: '#5A4F48',
  },
  sortBold: {
    color: CHARCOAL,
    fontWeight: '700',
  },
  sortDropdown: {
    position: 'absolute',
    top: 42,
    right: 0,
    minWidth: 185,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5D8C9',
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  sortOption: {
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  sortOptionActive: {
    backgroundColor: '#F8E8E5',
  },
  sortOptionText: {
    fontSize: 12.5,
    color: CHARCOAL,
  },
  sortOptionTextActive: {
    color: MAROON,
    fontWeight: '700',
  },
  viewToggleGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  viewBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3D5C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewBtnActive: {
    backgroundColor: MAROON,
    borderColor: MAROON,
  },

  /* Grid */
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -7,
  },
  gridItem: {
    paddingHorizontal: 7,
    marginBottom: 16,
  },

  /* Empty */
  emptyBox: {
    paddingVertical: 56,
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EFE4D6',
  },
  emptyTitle: {
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: CHARCOAL,
  },
  emptySub: {
    color: '#6E625B',
    fontSize: 13.5,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  emptyResetBtn: {
    marginTop: 6,
    backgroundColor: MAROON,
    borderRadius: 22,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  emptyResetText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  /* Pagination */
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  pageArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3D5C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageDisabled: {
    opacity: 0.4,
  },
  pageBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3D5C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBtnActive: {
    backgroundColor: MAROON,
    borderColor: MAROON,
  },
  pageText: {
    fontSize: 13,
    fontWeight: '700',
    color: CHARCOAL,
  },
  pageTextActive: {
    color: '#FFFFFF',
  },

  /* Mobile Filter Modal */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 8, 13, 0.52)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: CREAM,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '84%',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 20,
  },
  modalTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalHeading: {
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: CHARCOAL,
  },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3D5C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyModalBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: MAROON,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  applyModalText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
