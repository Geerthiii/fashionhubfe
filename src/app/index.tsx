import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ComponentRef, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { FashionFooter } from '@/components/fashion-footer';
import { FashionHeader } from '@/components/fashion-header';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CrownIcon,
  DiamondGemIcon,
  HeartFilledIcon,
  HeartIcon,
  MailIcon,
  MandalaWatermark,
  OrnamentalDivider,
  ScissorsSwatchIcon,
  SearchIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  WeaveGridIcon,
} from '@/components/header-icons';
import { ThemedText } from '@/components/themed-text';
import { useStore } from '@/context/store-context';
import {
  COMPARISON_ROWS,
  formatINR,
  HERO_SLIDES,
  LOOK_SWATCHES,
  LOOKBOOK_ITEMS,
  PHOTOS,
} from '@/data/home-data';

const MAROON_BTN = '#6E0A21';
const GOLD = '#C59B57';
const GOLD_LIGHT = '#E8CA8C';
const CREAM = '#FFF9F2';
const CREAM_SOFT = '#FBF6EF';
const CHARCOAL = '#211915';
const MUTED = '#6E625B';

const emptySubscribe = () => () => {};

function useIsHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

const PROMISE_ITEMS = [
  {
    id: 'authentic',
    title: 'Authentic\nSilk Collections',
    body: 'A curated range of traditional and modern silks.',
    Icon: WeaveGridIcon,
  },
  {
    id: 'selected',
    title: 'Carefully\nSelected Designs',
    body: 'Distinctive patterns chosen with care.',
    Icon: ScissorsSwatchIcon,
  },
  {
    id: 'quality',
    title: 'Premium\nQuality',
    body: 'Fine fabrics with elegant finishes.',
    Icon: DiamondGemIcon,
  },
  {
    id: 'secure',
    title: 'Secure\nShopping',
    body: 'A safe, simple and reliable shopping experience.',
    Icon: ShieldCheckIcon,
  },
] as const;

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const mounted = useIsHydrated();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const productsYRef = useRef(0);
  const collectionsYRef = useRef(0);

  const {
    products: catalogProducts,
    categories: catalogCategories,
    cartCount,
    setCartOpen,
    addToCart: storeAddToCart,
    wishlistIds,
    isWishlisted,
    toggleWishlist,
    formatPrice,
    showToast,
  } = useStore();

  const isWeb = Platform.OS === 'web';
  const effectiveWidth = mounted ? width : 1280;
  const isDesktop = isWeb && effectiveWidth >= 960;
  const isTablet = effectiveWidth >= 680 && effectiveWidth < 960;
  const isMobile = !isWeb || effectiveWidth < 680;
  const isCompact = isMobile || isTablet;

  // Local UI state
  const [heroIndex, setHeroIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLook, setSelectedLook] = useState(0);
  const [selectedSwatch, setSelectedSwatch] = useState(0);
  const [email, setEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'error' | 'subscribed'>('idle');

  // Auto-rotate hero slides
  useEffect(() => {
    const id = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  const scrollToY = (y: number) => {
    scrollRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: true });
  };

  const addToCart = (
    product: { id: string; name: string; price: number; image: string },
    variantLabel?: string,
    openBag = false,
  ) => {
    storeAddToCart(product, { variantLabel, openModal: openBag });
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    if (categoryId === 'collections') {
      router.push('/collections' as never);
    } else if (categoryId !== 'all') {
      scrollToY(productsYRef.current);
    }
  };

  const handleSearchSubmit = () => {
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}` as never);
    } else {
      router.push('/search' as never);
    }
  };

  const handleJourneyPress = (stepId: 'explore' | 'occasion' | 'wishlist' | 'bag') => {
    if (stepId === 'explore') {
      router.push('/collections' as never);
    } else if (stepId === 'occasion') {
      router.push('/shop?category=wedding' as never);
    } else if (stepId === 'wishlist') {
      router.push('/wishlist' as never);
    } else {
      router.push('/cart' as never);
    }
  };

  const handleSubscribe = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setNewsletterState('error');
      return;
    }
    setNewsletterState('subscribed');
    setEmail('');
    showToast('Welcome to FashionHub notes!');
  };

  // Show featured 4 products on home (or filtered subset when filtering via category strip)
  const normalizedQuery = query.trim().toLowerCase();
  const baseProducts =
    selectedCategory === 'all' && !normalizedQuery
      ? catalogProducts.slice(0, 4)
      : catalogProducts;
  const filteredProducts = baseProducts.filter((product) => {
    const matchesCategory =
      selectedCategory === 'all' ||
      selectedCategory === 'collections' ||
      product.category === selectedCategory;
    const matchesQuery =
      !normalizedQuery ||
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.fabric.toLowerCase().includes(normalizedQuery) ||
      product.occasion.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  const activeSlide = HERO_SLIDES[heroIndex];
  const currentLook = LOOKBOOK_ITEMS[selectedLook];
  const currentSwatch = LOOK_SWATCHES[selectedSwatch];
  const homeCollections = catalogCategories
    .filter((collection) => collection.id !== 'all')
    .slice(0, 4);
  const featuredProduct = catalogProducts[0] ?? null;

  const isFiltered =
    (selectedCategory !== 'all' && selectedCategory !== 'collections') ||
    normalizedQuery.length > 0;
  void wishlistIds;

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        style={styles.page}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Header (Web + Android/Mobile responsive) */}
        <FashionHeader
          cartCount={cartCount}
          searchQuery={query}
          onSearchChange={setQuery}
          onSearchSubmit={handleSearchSubmit}
          selectedCategory={selectedCategory}
          onCategorySelect={handleCategorySelect}
          onCartPress={() => setCartOpen(true)}
          showSearchBar
        />

        {/* 1. HERO BANNER CAROUSEL */}
        <View style={[styles.heroOuter, isDesktop && styles.heroOuterDesktop]}>
          <View style={[styles.heroCard, isMobile && styles.heroCardMobile]}>
            <Image
              source={{ uri: activeSlide.image }}
              style={styles.heroImage}
              contentFit="cover"
              contentPosition="right center"
              transition={450}
              cachePolicy="memory-disk"
            />
            <View
              style={[
                styles.heroOverlay,
                isWeb &&
                  ({
                    backgroundImage: isMobile
                      ? 'linear-gradient(180deg, rgba(28,8,12,0.78) 0%, rgba(28,8,12,0.62) 60%, rgba(28,8,12,0.42) 100%)'
                      : 'linear-gradient(90deg, rgba(26,7,11,0.92) 0%, rgba(35,10,15,0.78) 44%, rgba(35,10,15,0.18) 76%, rgba(35,10,15,0.06) 100%)',
                  } as object),
              ]}
            />

            {/* Left Arrow */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous slide"
              onPress={() =>
                setHeroIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
              style={[
                styles.heroArrow,
                isMobile ? styles.heroArrowMobileLeft : styles.heroArrowLeft,
              ]}>
              <ChevronLeftIcon size={isMobile ? 16 : 20} color="#4A2029" />
            </Pressable>

            {/* Right Arrow */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next slide"
              onPress={() => setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
              style={[
                styles.heroArrow,
                isMobile ? styles.heroArrowMobileRight : styles.heroArrowRight,
              ]}>
              <ChevronRightIcon size={isMobile ? 16 : 20} color="#4A2029" />
            </Pressable>

            {/* Copy */}
            <View style={[styles.heroCopy, isMobile && styles.heroCopyMobile]}>
              <View style={styles.heroOrnamentRow}>
                <View style={styles.heroOrnamentLine} />
                <ThemedText style={styles.heroOrnamentDiamond}>◆</ThemedText>
                <View style={styles.heroOrnamentLine} />
              </View>

              <ThemedText style={[styles.heroTitleTop, isMobile && styles.heroTitleTopMobile]}>
                {activeSlide.titleTop}
              </ThemedText>
              <ThemedText
                style={[styles.heroTitleAccent, isMobile && styles.heroTitleAccentMobile]}>
                {activeSlide.titleAccent}
              </ThemedText>
              <ThemedText style={[styles.heroSubtitle, isMobile && styles.heroSubtitleMobile]}>
                {activeSlide.subtitle}
              </ThemedText>

              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/shop' as never)}
                style={({ pressed }) => [
                  styles.heroCta,
                  isMobile && styles.heroCtaMobile,
                  pressed && styles.btnPressed,
                ]}>
                <ThemedText style={styles.heroCtaText}>{activeSlide.ctaLabel}</ThemedText>
                <ArrowRightIcon size={15} color="#FFFFFF" strokeWidth={2.1} />
              </Pressable>
            </View>

            {/* Carousel Dots */}
            <View style={styles.heroDots}>
              {HERO_SLIDES.map((slide, index) => {
                const active = index === heroIndex;
                return (
                  <Pressable
                    key={slide.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Go to slide ${index + 1}`}
                    onPress={() => setHeroIndex(index)}
                    style={[styles.heroDot, active && styles.heroDotActive]}
                  />
                );
              })}
            </View>
          </View>
        </View>

        {/* 2. PROMISE SECTION — THE ART OF TIMELESS CRAFTSMANSHIP */}
        <View style={[styles.promiseSection, isMobile && styles.sectionPadMobile]}>
          <View style={styles.kickerRow}>
            <ThemedText style={styles.kickerDiamond}>◆</ThemedText>
            <ThemedText style={styles.kickerText}>THE FASHIONHUB PROMISE</ThemedText>
            <ThemedText style={styles.kickerDiamond}>◆</ThemedText>
          </View>
          <ThemedText style={[styles.displayTitle, isMobile && styles.displayTitleMobile]}>
            THE ART OF TIMELESS
          </ThemedText>
          <ThemedText
            style={[
              styles.displayTitle,
              styles.displayTitleItalic,
              isMobile && styles.displayTitleMobile,
            ]}>
            CRAFTSMANSHIP
          </ThemedText>

          <View style={[styles.promiseGrid, isMobile && styles.gridTwoCol]}>
            {PROMISE_ITEMS.map(({ id, title, body, Icon }) => (
              <View
                key={id}
                style={[styles.promiseCard, isMobile && styles.promiseCardMobile]}>
                <View style={styles.promiseIconBox}>
                  <Icon size={isMobile ? 30 : 38} color="#7A172B" />
                </View>
                <ThemedText
                  style={[styles.promiseTitle, isMobile && styles.promiseTitleMobile]}>
                  {title}
                </ThemedText>
                <ThemedText
                  style={[styles.promiseBody, isMobile && styles.promiseBodyMobile]}>
                  {body}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>

        {/* 3. JOURNEY BANNER — Your Silk Journey, Made Simple */}
        <View style={[styles.journeySection, isMobile && styles.journeySectionMobile]}>
          <View pointerEvents="none" style={styles.watermarkLayer}>
            <View style={styles.journeyMandalaLeft}>
              <MandalaWatermark size={190} color="#D89A56" opacity={0.28} />
            </View>
            <View style={styles.journeyMandalaRight}>
              <MandalaWatermark size={190} color="#D89A56" opacity={0.28} />
            </View>
          </View>

          <View style={styles.container}>
            <ThemedText style={styles.journeyEyebrow}>
              A WORLD OF SILK, WAITING TO BE DISCOVERED
            </ThemedText>
            <ThemedText style={[styles.journeyTitle, isMobile && styles.journeyTitleMobile]}>
              Your Silk Journey, Made Simple
            </ThemedText>

            <View style={[styles.journeyRow, isMobile && styles.journeyRowMobile]}>
              {(
                [
                  { id: 'explore', number: '01', label: 'Explore\nSignature Edits', Icon: SearchIcon },
                  { id: 'occasion', number: '02', label: 'Find\nOccasion-Ready Styles', Icon: CalendarIcon },
                  { id: 'wishlist', number: '03', label: 'Choose\nYour Favourite', Icon: HeartIcon },
                  { id: 'bag', number: '04', label: 'Shop\nat Your Pace', Icon: ShoppingBagIcon },
                ] as const
              ).map(({ id, number, label, Icon }, idx) => (
                <View
                  key={number}
                  style={[styles.journeySlot, isMobile && styles.journeySlotMobile]}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => handleJourneyPress(id)}
                    style={({ pressed }) => [
                      styles.journeyStep,
                      pressed && styles.stepPressed,
                    ]}>
                    <View style={styles.journeyNumberBadge}>
                      <ThemedText style={styles.journeyNumberText}>{number}</ThemedText>
                    </View>
                    <View style={styles.journeyIconWrap}>
                      <Icon size={24} color="#F3CA85" strokeWidth={1.75} />
                    </View>
                    <ThemedText style={styles.journeyStepLabel}>{label}</ThemedText>
                  </Pressable>

                  {!isMobile && idx < 3 && <View style={styles.journeyDivider} />}
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* 4. FEATURED SILK PRODUCT */}
        {featuredProduct && (
        <View style={[styles.featuredSection, isMobile && styles.sectionPadMobile]}>
          <View style={[styles.featuredCard, isDesktop && styles.featuredCardDesktop]}>
            <View style={[styles.featuredImageWrap, isDesktop && styles.featuredImageDesktop]}>
              <Image
                source={{ uri: featuredProduct.image }}
                contentFit="cover"
                contentPosition="top center"
                style={styles.fillImage}
                transition={300}
              />
            </View>

            <View style={[styles.featuredCopy, isDesktop && styles.featuredCopyDesktop]}>
              <ThemedText style={styles.featuredEyebrow}>FEATURED SILK</ThemedText>
              <ThemedText
                style={[styles.featuredTitle, isMobile && styles.featuredTitleMobile]}>
                TIMELESS BEAUTY,{'\n'}WOVEN IN SILK
              </ThemedText>
              <ThemedText style={styles.featuredBody}>
                A masterpiece in pure silk, where traditional craftsmanship meets enduring elegance.
              </ThemedText>

              <View style={styles.specBox}>
                <View style={styles.specCol}>
                  <ThemedText style={styles.specLine}>
                    <ThemedText style={styles.specKey}>Fabric : </ThemedText>
                    {featuredProduct.fabric}
                  </ThemedText>
                  <ThemedText style={styles.specLine}>
                    <ThemedText style={styles.specKey}>Occasion : </ThemedText>
                    {featuredProduct.occasion}
                  </ThemedText>
                </View>
                <View style={styles.specDivider} />
                <View style={styles.specCol}>
                  <ThemedText style={styles.specLine}>
                    <ThemedText style={styles.specKey}>Weave : </ThemedText>
                    {featuredProduct.weave}
                  </ThemedText>
                  <ThemedText style={styles.specLine}>
                    <ThemedText style={styles.specKey}>Texture : </ThemedText>
                    {featuredProduct.texture}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.priceRow}>
                <ThemedText style={styles.featuredPrice}>
                  {formatPrice(featuredProduct.price)}
                </ThemedText>
                <ThemedText style={styles.featuredMrp}>
                  {formatPrice(featuredProduct.mrp)}
                </ThemedText>
                <View style={styles.discountBadge}>
                  <ThemedText style={styles.discountBadgeText}>
                    {featuredProduct.discountLabel}
                  </ThemedText>
                </View>
              </View>

              <View style={[styles.featuredActions, isMobile && styles.featuredActionsMobile]}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => addToCart(featuredProduct)}
                  style={({ pressed }) => [
                    styles.primaryPillBtn,
                    isMobile && styles.actionBtnFlex,
                    pressed && styles.btnPressed,
                  ]}>
                  <ShoppingCartIcon size={17} color="#FFFFFF" />
                  <ThemedText style={styles.primaryPillText}>Add to Cart</ThemedText>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => addToCart(featuredProduct, undefined, true)}
                  style={({ pressed }) => [
                    styles.outlinePillBtn,
                    isMobile && styles.actionBtnFlex,
                    pressed && styles.outlineBtnPressed,
                  ]}>
                  <ThemedText style={styles.outlinePillText}>Buy Now</ThemedText>
                  <ArrowRightIcon size={15} color={MAROON_BTN} strokeWidth={2} />
                </Pressable>
              </View>
            </View>
          </View>
        </View>
        )}

        {/* 5. DISCOVER THE WORLD OF SILK — Collections */}
        {homeCollections.length > 0 ? (
        <View
          onLayout={(e) => {
            collectionsYRef.current = e.nativeEvent.layout.y;
          }}
          style={[styles.collectionsSection, isMobile && styles.sectionPadMobile]}>
          <View style={styles.kickerRow}>
            <ThemedText style={styles.kickerDot}>•</ThemedText>
            <ThemedText style={styles.kickerTextGold}>EXPLORE OUR COLLECTIONS</ThemedText>
            <ThemedText style={styles.kickerDot}>•</ThemedText>
          </View>
          <ThemedText style={[styles.sectionHeading, isMobile && styles.sectionHeadingMobile]}>
            DISCOVER THE WORLD OF SILK
          </ThemedText>
          <View style={styles.ornamentWrap}>
            <OrnamentalDivider width={isMobile ? 150 : 210} color={GOLD} />
          </View>

          <View style={[styles.fourColGrid, isCompact && styles.gridTwoCol]}>
            {homeCollections.map((collection) => (
              <Pressable
                key={collection.id}
                accessibilityRole="button"
                onPress={() => {
                  const name = collection.name.toLowerCase();
                  const category =
                    name.includes('wedding') ? 'wedding'
                      : name.includes('designer') ? 'designer'
                        : name.includes('cotton') ? 'cotton'
                          : name.includes('silk') ? 'silk'
                            : 'all';
                  handleCategorySelect(category);
                }}
                style={({ pressed }) => [
                  styles.collectionCard,
                  isCompact && styles.gridCardTwoCol,
                  pressed && styles.cardPressed,
                ]}>
                <View
                  style={[
                    styles.collectionImgWrap,
                    isMobile && styles.collectionImgWrapMobile,
                  ]}>
                  <Image
                    source={{ uri: collection.image }}
                    contentFit="cover"
                    contentPosition="top center"
                    style={styles.fillImage}
                    transition={250}
                  />
                </View>
                <View style={styles.collectionBody}>
                  <ThemedText style={styles.collectionTitle}>{collection.name}</ThemedText>
                  <ThemedText style={styles.collectionDesc}>
                    Curated from the FashionHub signature edit.
                  </ThemedText>
                  <View style={styles.collectionMiniDash} />
                  <View style={styles.collectionLinkRow}>
                    <ThemedText style={styles.collectionLink}>Explore Collection</ThemedText>
                    <ArrowRightIcon size={13} color={MAROON_BTN} strokeWidth={2} />
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
        ) : null}

        {/* 7. COMPARISON TABLE — FIND YOUR PERFECT SILK */}
        <View style={[styles.comparisonSection, isMobile && styles.sectionPadMobile]}>
          <ThemedText style={[styles.sectionHeading, isMobile && styles.sectionHeadingMobile]}>
            FIND YOUR PERFECT SILK
          </ThemedText>

          <View style={styles.tableWrap}>
            {/* Table Header */}
            <View style={styles.tableRow}>
              <View style={[styles.tableCell, styles.tableColFeature, styles.tableHeadLight]}>
                <ThemedText style={[styles.tableHeadTextDark, isMobile && styles.tableTextSm]}>
                  Feature
                </ThemedText>
              </View>
              <View style={[styles.tableCell, styles.tableColBrand, styles.tableHeadMaroon]}>
                <View style={styles.tableBrandHeader}>
                  <ThemedText
                    style={[styles.tableHeadTextLight, isMobile && styles.tableTextSm]}>
                    {isMobile ? 'FASHIONHUB' : 'FASHIONHUB Sarees'}
                  </ThemedText>
                  <CrownIcon size={isMobile ? 13 : 16} color="#F2C97D" strokeWidth={1.8} />
                </View>
              </View>
              <View style={[styles.tableCell, styles.tableColAlt, styles.tableHeadLight]}>
                <ThemedText style={[styles.tableHeadTextDark, isMobile && styles.tableTextSm]}>
                  {isMobile ? 'Others' : 'Alternative Sarees'}
                </ThemedText>
              </View>
            </View>

            {/* Rows */}
            {COMPARISON_ROWS.map((row, idx) => (
              <View
                key={row.feature}
                style={[
                  styles.tableRow,
                  idx % 2 === 1 && styles.tableRowStriped,
                  idx === COMPARISON_ROWS.length - 1 && styles.tableRowLast,
                ]}>
                <View style={[styles.tableCell, styles.tableColFeature]}>
                  <ThemedText style={[styles.featureCellText, isMobile && styles.tableCellTextSm]}>
                    {row.feature}
                  </ThemedText>
                </View>
                <View style={[styles.tableCell, styles.tableColBrand, styles.tableCellBrand]}>
                  <View style={styles.tableIconTextRow}>
                    <CheckCircleIcon size={isMobile ? 14 : 17} bgColor="#5F9E38" />
                    <ThemedText
                      style={[styles.brandCellText, isMobile && styles.tableCellTextSm]}>
                      {row.fashionHub}
                    </ThemedText>
                  </View>
                </View>
                <View style={[styles.tableCell, styles.tableColAlt]}>
                  <View style={styles.tableIconTextRow}>
                    <CheckCircleIcon size={isMobile ? 14 : 17} bgColor="#9FA3A7" />
                    <ThemedText style={[styles.altCellText, isMobile && styles.tableCellTextSm]}>
                      {row.alternative}
                    </ThemedText>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* 8. PRODUCT CARDS — THREE SILKS, ONE WEAVE */}
        {catalogProducts.length > 0 ? (
        <View
          onLayout={(e) => {
            productsYRef.current = e.nativeEvent.layout.y;
          }}
          style={[styles.productsSection, isMobile && styles.sectionPadMobile]}>
          <ThemedText style={[styles.sectionHeading, isMobile && styles.sectionHeadingMobile]}>
            THREE SILKS, ONE WEAVE
          </ThemedText>
          <ThemedText style={styles.sectionSubheading}>
            Handpicked favourites, crafted for every occasion.
          </ThemedText>

          {isFiltered && (
            <View style={styles.filterBanner}>
              <ThemedText style={styles.filterBannerText}>
                Showing {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'saree' : 'sarees'}
                {selectedCategory !== 'all' && selectedCategory !== 'collections'
                  ? ` in ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}`
                  : ''}
                {normalizedQuery ? ` matching "${query.trim()}"` : ''}
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setSelectedCategory('all');
                  setQuery('');
                }}
                style={styles.clearFilterBtn}>
                <ThemedText style={styles.clearFilterText}>Show All</ThemedText>
              </Pressable>
            </View>
          )}

          {filteredProducts.length === 0 ? (
            <View style={styles.noResultsBox}>
              <ThemedText style={styles.noResultsTitle}>No matching sarees found</ThemedText>
              <ThemedText style={styles.noResultsBody}>
                Try another keyword or clear filters to explore all featured weaves.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setSelectedCategory('all');
                  setQuery('');
                }}
                style={styles.primaryPillBtn}>
                <ThemedText style={styles.primaryPillText}>Reset Filters</ThemedText>
              </Pressable>
            </View>
          ) : (
            <View style={[styles.fourColGrid, isCompact && styles.gridTwoCol]}>
              {filteredProducts.map((product) => {
                const wishlisted = isWishlisted(product.id);
                return (
                  <View
                    key={product.id}
                    style={[styles.productCard, isCompact && styles.gridCardTwoCol]}>
                    <Pressable
                      accessibilityRole="link"
                      onPress={() => router.push(`/product/${product.id}` as never)}
                      style={[
                        styles.productImgWrap,
                        isMobile && styles.productImgWrapMobile,
                      ]}>
                      <Image
                        source={{ uri: product.image }}
                        contentFit="cover"
                        contentPosition="top center"
                        style={styles.fillImage}
                        transition={250}
                      />

                      {product.badge && (
                        <View
                          style={[
                            styles.productBadge,
                            { backgroundColor: product.badgeColor ?? MAROON_BTN },
                          ]}>
                          <ThemedText
                            style={[
                              styles.productBadgeText,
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
                        style={styles.wishlistBtn}>
                        {wishlisted ? (
                          <HeartFilledIcon size={17} color={MAROON_BTN} />
                        ) : (
                          <HeartIcon size={17} color="#5B413A" strokeWidth={1.85} />
                        )}
                      </Pressable>
                    </Pressable>

                    <View style={[styles.productBody, isMobile && styles.productBodyMobile]}>
                      <Pressable
                        accessibilityRole="link"
                        onPress={() => router.push(`/product/${product.id}` as never)}>
                        <ThemedText
                          numberOfLines={2}
                          style={[styles.productName, isMobile && styles.productNameMobile]}>
                          {product.name}
                        </ThemedText>
                      </Pressable>

                      <View style={styles.productPriceRow}>
                        <ThemedText
                          style={[styles.productPrice, isMobile && styles.productPriceMobile]}>
                          {formatPrice(product.price)}
                        </ThemedText>
                        <ThemedText style={styles.productMrp}>
                          {formatPrice(product.mrp)}
                        </ThemedText>
                        <ThemedText style={styles.productDiscount}>
                          ({product.discountLabel})
                        </ThemedText>
                      </View>

                      <Pressable
                        accessibilityRole="button"
                        onPress={() => addToCart(product)}
                        style={({ pressed }) => [
                          styles.productCartBtn,
                          pressed && styles.btnPressed,
                        ]}>
                        <ShoppingCartIcon size={15} color="#FFFFFF" />
                        <ThemedText style={styles.productCartBtnText}>Add to Cart</ThemedText>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
        ) : null}

        {/* 9. BRIDAL BANNER */}
        {catalogProducts.length > 0 ? (
        <View style={[styles.bridalOuter, isDesktop && styles.heroOuterDesktop]}>
          <View style={[styles.bridalCard, isMobile && styles.bridalCardMobile]}>
            <Image
              source={{ uri: PHOTOS.hero }}
              contentFit="cover"
              contentPosition="right top"
              style={styles.fillImage}
            />
            <View
              style={[
                styles.bridalOverlay,
                isWeb &&
                  ({
                    backgroundImage: isMobile
                      ? 'linear-gradient(180deg, rgba(46,7,16,0.82) 0%, rgba(46,7,16,0.68) 100%)'
                      : 'linear-gradient(90deg, rgba(50,7,16,0.92) 0%, rgba(65,10,22,0.72) 48%, rgba(65,10,22,0.12) 84%)',
                  } as object),
              ]}
            />
            <View style={[styles.bridalCopy, isMobile && styles.bridalCopyMobile]}>
              <ThemedText style={[styles.bridalTitle, isMobile && styles.bridalTitleMobile]}>
                THE BRIDAL{'\n'}COLLECTION
              </ThemedText>
              <ThemedText style={styles.bridalSubtitle}>
                Celebrate your special moments with timeless silk elegance.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/shop' as never)}
                style={({ pressed }) => [styles.bridalCta, pressed && styles.btnPressed]}>
                <ThemedText style={styles.heroCtaText}>Explore Bridal Collection</ThemedText>
                <ArrowRightIcon size={15} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
            </View>
          </View>
        </View>
        ) : null}

        {/* 10. NEWSLETTER */}
        <View style={[styles.newsletterSection, isMobile && styles.sectionPadMobile]}>
          {!isMobile && (
            <>
              <View pointerEvents="none" style={styles.newsMandalaLeft}>
                <MandalaWatermark size={150} color="#E0CAA9" opacity={0.35} />
              </View>
              <View pointerEvents="none" style={styles.newsMandalaRight}>
                <MandalaWatermark size={150} color="#E0CAA9" opacity={0.35} />
              </View>
            </>
          )}

          <View style={[styles.newsletterInner, isDesktop && styles.newsletterInnerDesktop]}>
            <View style={[styles.newsletterCopy, isMobile && styles.newsletterCopyMobile]}>
              <ThemedText style={[styles.newsTitle, isMobile && styles.newsTitleMobile]}>
                STAY INSPIRED BY SILK
              </ThemedText>
              <ThemedText style={[styles.newsSubtitle, isMobile && styles.newsSubtitleMobile]}>
                Get updates on new arrivals, exclusive collections and special offers.
              </ThemedText>
            </View>

            <View style={styles.newsFormWrap}>
              <View style={styles.newsForm}>
                <MailIcon size={18} color="#8D7C6E" />
                <TextInput
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (newsletterState !== 'idle') setNewsletterState('idle');
                  }}
                  onSubmitEditing={handleSubscribe}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  placeholderTextColor="#8B7E74"
                  accessibilityLabel="Email address"
                  style={[styles.newsInput, isWeb && styles.inputWebNoOutline]}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={handleSubscribe}
                  style={({ pressed }) => [
                    styles.subscribeBtn,
                    isMobile && styles.subscribeBtnMobile,
                    pressed && styles.btnPressed,
                  ]}>
                  <ThemedText style={styles.subscribeBtnText}>
                    {newsletterState === 'subscribed' ? 'Subscribed' : 'Subscribe'}
                  </ThemedText>
                  <ArrowRightIcon size={14} color="#FFFFFF" strokeWidth={2} />
                </Pressable>
              </View>

              {newsletterState === 'error' && (
                <ThemedText style={styles.newsError}>
                  Please enter a valid email address.
                </ThemedText>
              )}
              {newsletterState === 'subscribed' && (
                <ThemedText style={styles.newsSuccess}>
                  Thank you! You are subscribed to FashionHub updates.
                </ThemedText>
              )}
            </View>
          </View>
        </View>

        <FashionFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFDF9',
  },
  page: {
    flex: 1,
    backgroundColor: '#FFFDF9',
  },
  content: {
    paddingBottom: 0,
  },
  container: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
  },
  watermarkLayer: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  fillImage: {
    width: '100%',
    height: '100%',
  },
  sectionPadMobile: {
    paddingHorizontal: 14,
    paddingVertical: 32,
  },
  btnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  outlineBtnPressed: {
    backgroundColor: '#FBECE8',
  },
  cardPressed: {
    opacity: 0.92,
  },
  stepPressed: {
    opacity: 0.8,
  },
  inputWebNoOutline: {
    outlineWidth: 0,
    outlineColor: 'transparent',
  } as object,

  /* Shared Typography */
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  kickerDiamond: {
    color: GOLD,
    fontSize: 10,
  },
  kickerDot: {
    color: GOLD,
    fontSize: 11,
  },
  kickerText: {
    color: '#7A172B',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  kickerTextGold: {
    color: '#8D6933',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  displayTitle: {
    fontFamily: 'serif',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    color: CHARCOAL,
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  displayTitleMobile: {
    fontSize: 24,
    lineHeight: 30,
  },
  displayTitleItalic: {
    color: '#700F24',
    fontStyle: 'italic',
  },
  sectionHeading: {
    fontFamily: 'serif',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    color: CHARCOAL,
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  sectionHeadingMobile: {
    fontSize: 22,
    lineHeight: 28,
  },
  sectionSubheading: {
    color: MUTED,
    fontSize: 13.5,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
  },
  ornamentWrap: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 26,
  },

  /* Shared Grid Helpers */
  fourColGrid: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 18,
  },
  gridTwoCol: {
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  gridCardTwoCol: {
    flex: 0,
    flexBasis: '48.2%',
    maxWidth: '48.2%',
  },

  /* 1. Hero Banner Carousel */
  heroOuter: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 6,
    backgroundColor: '#FFFDF9',
  },
  heroOuterDesktop: {
    width: '100%',
    maxWidth: 1268,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingTop: 18,
  },
  heroCard: {
    height: 440,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    backgroundColor: '#2B0B12',
  },
  heroCardMobile: {
    height: 360,
    borderRadius: 16,
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(30, 8, 13, 0.56)',
  },
  heroArrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 250, 244, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 4,
  },
  heroArrowLeft: {
    left: 18,
  },
  heroArrowRight: {
    right: 18,
  },
  heroArrowMobileLeft: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginTop: -15,
    left: 8,
  },
  heroArrowMobileRight: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginTop: -15,
    right: 8,
  },
  heroCopy: {
    maxWidth: 500,
    paddingLeft: 86,
    paddingRight: 24,
    zIndex: 5,
  },
  heroCopyMobile: {
    paddingHorizontal: 46,
    alignItems: 'flex-start',
  },
  heroOrnamentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  heroOrnamentLine: {
    width: 42,
    height: 1,
    backgroundColor: 'rgba(232, 202, 140, 0.7)',
  },
  heroOrnamentDiamond: {
    color: GOLD_LIGHT,
    fontSize: 9,
  },
  heroTitleTop: {
    fontFamily: 'serif',
    fontSize: 38,
    lineHeight: 42,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  heroTitleTopMobile: {
    fontSize: 22,
    lineHeight: 26,
  },
  heroTitleAccent: {
    fontFamily: 'serif',
    fontSize: 54,
    lineHeight: 58,
    fontWeight: '700',
    fontStyle: 'italic',
    color: GOLD_LIGHT,
    marginTop: 2,
  },
  heroTitleAccentMobile: {
    fontSize: 32,
    lineHeight: 36,
  },
  heroSubtitle: {
    color: '#F5EDE4',
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 340,
    marginTop: 12,
    marginBottom: 24,
  },
  heroSubtitleMobile: {
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 16,
  },
  heroCta: {
    height: 44,
    borderRadius: 22,
    backgroundColor: '#7A0D25',
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },
  heroCtaMobile: {
    height: 38,
    paddingHorizontal: 18,
  },
  heroCtaText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  heroDots: {
    position: 'absolute',
    bottom: 18,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    zIndex: 8,
  },
  heroDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  heroDotActive: {
    width: 24,
    backgroundColor: '#FFF5E8',
  },

  /* 2. Promise Section */
  promiseSection: {
    backgroundColor: '#FFFDF9',
    paddingHorizontal: 24,
    paddingTop: 42,
    paddingBottom: 46,
    alignItems: 'center',
  },
  promiseGrid: {
    width: '100%',
    maxWidth: 1240,
    flexDirection: 'row',
    gap: 18,
    marginTop: 28,
  },
  promiseCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.25,
    borderColor: '#E1C792',
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    shadowColor: '#5B2B17',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  promiseCardMobile: {
    flex: 0,
    flexBasis: '48%',
    maxWidth: '48%',
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: 14,
  },
  promiseIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF8EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  promiseTitle: {
    fontFamily: 'serif',
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
    color: CHARCOAL,
    textAlign: 'center',
  },
  promiseTitleMobile: {
    fontSize: 14,
    lineHeight: 18,
  },
  promiseBody: {
    color: MUTED,
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 210,
  },
  promiseBodyMobile: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 6,
  },

  /* 3. Journey Section */
  journeySection: {
    backgroundColor: '#560718',
    paddingVertical: 42,
    paddingHorizontal: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  journeySectionMobile: {
    paddingVertical: 32,
    paddingHorizontal: 14,
  },
  journeyMandalaLeft: {
    position: 'absolute',
    left: -76,
    top: 30,
  },
  journeyMandalaRight: {
    position: 'absolute',
    right: -76,
    top: -30,
  },
  journeyEyebrow: {
    color: '#E7C88B',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginBottom: 6,
  },
  journeyTitle: {
    fontFamily: 'serif',
    fontStyle: 'italic',
    fontSize: 32,
    lineHeight: 38,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 30,
  },
  journeyTitleMobile: {
    fontSize: 24,
    lineHeight: 30,
    marginBottom: 22,
  },
  journeyRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  journeyRowMobile: {
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 20,
  },
  journeySlot: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  journeySlotMobile: {
    flex: 0,
    flexBasis: '48%',
    maxWidth: '48%',
    justifyContent: 'center',
  },
  journeyStep: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  journeyNumberBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFF5E8',
    borderWidth: 1.5,
    borderColor: '#E1C07A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  journeyNumberText: {
    fontFamily: 'serif',
    fontSize: 18,
    fontWeight: '700',
    color: '#5F081B',
  },
  journeyIconWrap: {
    marginBottom: 10,
  },
  journeyStepLabel: {
    color: '#FFF6EB',
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '600',
    textAlign: 'center',
  },
  journeyDivider: {
    width: 1,
    height: 92,
    backgroundColor: 'rgba(232, 202, 140, 0.3)',
  },

  /* 4. Featured Silk */
  featuredSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 54,
    paddingHorizontal: 24,
  },
  featuredCard: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    gap: 24,
  },
  featuredCardDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
  },
  featuredImageWrap: {
    width: '100%',
    height: 300,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#F3EAE0',
  },
  featuredImageDesktop: {
    flex: 1.05,
    height: 420,
  },
  featuredCopy: {
    width: '100%',
  },
  featuredCopyDesktop: {
    flex: 1,
  },
  featuredEyebrow: {
    color: '#B5893D',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginBottom: 8,
  },
  featuredTitle: {
    fontFamily: 'serif',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    color: CHARCOAL,
    marginBottom: 12,
  },
  featuredTitleMobile: {
    fontSize: 25,
    lineHeight: 31,
  },
  featuredBody: {
    color: MUTED,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 18,
  },
  specBox: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EDE4D9',
    paddingVertical: 14,
    marginBottom: 20,
    gap: 14,
  },
  specCol: {
    flex: 1,
    gap: 6,
  },
  specDivider: {
    width: 1,
    backgroundColor: '#E6DACB',
  },
  specLine: {
    fontSize: 12,
    lineHeight: 17,
    color: '#5A4F48',
  },
  specKey: {
    fontWeight: '700',
    color: CHARCOAL,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 22,
  },
  featuredPrice: {
    fontSize: 30,
    fontWeight: '700',
    color: '#6E0A21',
  },
  featuredMrp: {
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
  discountBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  featuredActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featuredActionsMobile: {
    gap: 10,
  },
  actionBtnFlex: {
    flex: 1,
    paddingHorizontal: 14,
  },
  primaryPillBtn: {
    minHeight: 46,
    borderRadius: 24,
    backgroundColor: MAROON_BTN,
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryPillText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  outlinePillBtn: {
    minHeight: 46,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: MAROON_BTN,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  outlinePillText: {
    color: MAROON_BTN,
    fontSize: 14,
    fontWeight: '700',
  },

  /* 5. Collections Section */
  collectionsSection: {
    backgroundColor: CREAM_SOFT,
    paddingVertical: 52,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  collectionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFE4D7',
    shadowColor: '#4A1D12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  collectionImgWrap: {
    width: '100%',
    height: 220,
    backgroundColor: '#F3EAE0',
  },
  collectionImgWrapMobile: {
    height: 155,
  },
  collectionBody: {
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 16,
    alignItems: 'center',
  },
  collectionTitle: {
    fontFamily: 'serif',
    fontSize: 17,
    fontWeight: '700',
    color: CHARCOAL,
    textAlign: 'center',
  },
  collectionDesc: {
    color: MUTED,
    fontSize: 11.5,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 4,
  },
  collectionMiniDash: {
    width: 18,
    height: 1.5,
    backgroundColor: GOLD,
    marginVertical: 10,
  },
  collectionLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  collectionLink: {
    color: MAROON_BTN,
    fontSize: 12,
    fontWeight: '700',
  },

  /* 6. Try the Look */
  trySection: {
    backgroundColor: '#FFFDF8',
    paddingVertical: 52,
    paddingHorizontal: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  tryMandalaRight: {
    position: 'absolute',
    right: -100,
    bottom: -30,
  },
  tryInner: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    gap: 26,
  },
  tryInnerDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
  },
  tryPhotoWrap: {
    width: '100%',
    height: 310,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F3EAE0',
  },
  tryPhotoDesktop: {
    flex: 1,
    height: 390,
  },
  tryPreviewBadge: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 250, 244, 0.94)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  tryBadgeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.12)',
  },
  tryBadgeText: {
    color: CHARCOAL,
    fontSize: 12,
    fontWeight: '700',
  },
  tryControls: {
    width: '100%',
  },
  tryControlsDesktop: {
    flex: 1,
  },
  tryHeading: {
    fontFamily: 'serif',
    fontSize: 30,
    fontWeight: '700',
    color: CHARCOAL,
  },
  trySubtitle: {
    color: MUTED,
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 18,
  },
  selectorLabel: {
    color: CHARCOAL,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  lookThumbsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  thumbArrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D8C9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lookThumbsList: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  lookThumb: {
    flex: 1,
    aspectRatio: 0.92,
    maxWidth: 92,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E4D8CA',
  },
  lookThumbActive: {
    borderColor: MAROON_BTN,
    shadowColor: MAROON_BTN,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 3,
  },
  swatchesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  swatchOuter: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  swatchIvoryBorder: {
    borderWidth: 1,
    borderColor: '#D6C8B5',
  },
  swatchNameText: {
    color: MUTED,
    fontSize: 12.5,
    fontWeight: '600',
    marginLeft: 4,
  },
  tryCtaBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: MAROON_BTN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  /* 7. Comparison Table */
  comparisonSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 50,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  tableWrap: {
    width: '100%',
    maxWidth: 1120,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8DFD4',
    marginTop: 22,
    backgroundColor: '#FFFFFF',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#EFE7DD',
    alignItems: 'stretch',
  },
  tableRowStriped: {
    backgroundColor: '#FFFCF8',
  },
  tableRowLast: {
    borderBottomWidth: 0,
  },
  tableCell: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    justifyContent: 'center',
  },
  tableColFeature: {
    flex: 0.9,
  },
  tableColBrand: {
    flex: 1.3,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#EFE3D6',
  },
  tableColAlt: {
    flex: 1,
  },
  tableHeadLight: {
    backgroundColor: '#F5EFE7',
    paddingVertical: 14,
  },
  tableHeadMaroon: {
    backgroundColor: '#63081C',
    paddingVertical: 14,
    borderColor: '#63081C',
  },
  tableBrandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tableHeadTextDark: {
    color: CHARCOAL,
    fontSize: 13.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  tableHeadTextLight: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  tableTextSm: {
    fontSize: 11,
  },
  tableCellBrand: {
    backgroundColor: '#FFFDF9',
  },
  tableIconTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  featureCellText: {
    color: CHARCOAL,
    fontSize: 13,
    fontWeight: '700',
  },
  brandCellText: {
    flex: 1,
    color: '#2F2622',
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 17,
  },
  altCellText: {
    flex: 1,
    color: '#736D69',
    fontSize: 12.5,
    lineHeight: 17,
  },
  tableCellTextSm: {
    fontSize: 10.5,
    lineHeight: 14,
  },

  /* 8. Product Cards */
  productsSection: {
    backgroundColor: CREAM,
    paddingVertical: 52,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  filterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
    backgroundColor: '#F8E8E5',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    marginBottom: 22,
  },
  filterBannerText: {
    color: MAROON_BTN,
    fontSize: 12.5,
    fontWeight: '700',
  },
  clearFilterBtn: {
    backgroundColor: MAROON_BTN,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  clearFilterText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  noResultsBox: {
    alignItems: 'center',
    paddingVertical: 36,
    gap: 10,
  },
  noResultsTitle: {
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: CHARCOAL,
  },
  noResultsBody: {
    color: MUTED,
    fontSize: 13.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  productCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFE4D7',
    shadowColor: '#4A1D12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  productImgWrap: {
    width: '100%',
    height: 230,
    position: 'relative',
    backgroundColor: '#F3EAE0',
  },
  productImgWrapMobile: {
    height: 170,
  },
  productBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  productBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  wishlistBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  productBody: {
    padding: 14,
    alignItems: 'center',
    flex: 1,
    justifyContent: 'space-between',
  },
  productBodyMobile: {
    padding: 10,
  },
  productName: {
    fontFamily: 'serif',
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: CHARCOAL,
    textAlign: 'center',
  },
  productNameMobile: {
    fontSize: 13,
    lineHeight: 17,
  },
  productPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 8,
    marginBottom: 12,
  },
  productPrice: {
    color: '#6E0A21',
    fontSize: 16,
    fontWeight: '800',
  },
  productPriceMobile: {
    fontSize: 14,
  },
  productMrp: {
    color: '#958980',
    fontSize: 11.5,
    textDecorationLine: 'line-through',
  },
  productDiscount: {
    color: '#B5202D',
    fontSize: 10.5,
    fontWeight: '700',
  },
  productCartBtn: {
    width: '100%',
    height: 38,
    borderRadius: 19,
    backgroundColor: MAROON_BTN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  productCartBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },

  /* 9. Bridal Banner */
  bridalOuter: {
    paddingHorizontal: 14,
    paddingTop: 22,
    paddingBottom: 12,
    backgroundColor: '#FFFDF9',
  },
  bridalCard: {
    height: 280,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    backgroundColor: '#360812',
  },
  bridalCardMobile: {
    height: 250,
    borderRadius: 16,
  },
  bridalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(48, 8, 17, 0.62)',
  },
  bridalCopy: {
    paddingHorizontal: 44,
    maxWidth: 500,
    zIndex: 5,
  },
  bridalCopyMobile: {
    paddingHorizontal: 22,
  },
  bridalTitle: {
    fontFamily: 'serif',
    fontSize: 40,
    lineHeight: 44,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  bridalTitleMobile: {
    fontSize: 28,
    lineHeight: 32,
  },
  bridalSubtitle: {
    color: '#F4EAE0',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 10,
    marginBottom: 20,
    maxWidth: 320,
  },
  bridalCta: {
    height: 42,
    borderRadius: 21,
    backgroundColor: '#8B102B',
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },

  /* 10. Newsletter */
  newsletterSection: {
    backgroundColor: CREAM_SOFT,
    paddingVertical: 44,
    paddingHorizontal: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  newsMandalaLeft: {
    position: 'absolute',
    left: -72,
    bottom: -36,
  },
  newsMandalaRight: {
    position: 'absolute',
    right: -72,
    bottom: -36,
  },
  newsletterInner: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    gap: 18,
    alignItems: 'center',
  },
  newsletterInnerDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 40,
  },
  newsletterCopy: {
    flex: 1,
  },
  newsletterCopyMobile: {
    alignItems: 'center',
  },
  newsTitle: {
    fontFamily: 'serif',
    fontSize: 28,
    fontWeight: '700',
    color: '#5F081B',
  },
  newsTitleMobile: {
    fontSize: 22,
    textAlign: 'center',
  },
  newsSubtitle: {
    color: MUTED,
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 4,
  },
  newsSubtitleMobile: {
    textAlign: 'center',
    fontSize: 12.5,
  },
  newsFormWrap: {
    width: '100%',
    maxWidth: 480,
  },
  newsForm: {
    height: 50,
    borderRadius: 25,
    borderWidth: 1.25,
    borderColor: '#DEC9AD',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 5,
    gap: 10,
  },
  newsInput: {
    flex: 1,
    height: '100%',
    color: CHARCOAL,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  subscribeBtn: {
    height: 40,
    borderRadius: 20,
    backgroundColor: MAROON_BTN,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  subscribeBtnMobile: {
    paddingHorizontal: 14,
  },
  subscribeBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  newsError: {
    color: '#B5202D',
    fontSize: 12,
    marginTop: 6,
    marginLeft: 16,
    fontWeight: '600',
  },
  newsSuccess: {
    color: '#467D24',
    fontSize: 12,
    marginTop: 6,
    marginLeft: 16,
    fontWeight: '600',
  },

  /* 11. Footer */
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
    minWidth: 110,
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

  /* Toast */
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#3A0813',
    borderWidth: 1,
    borderColor: 'rgba(232, 202, 140, 0.55)',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 6,
    zIndex: 999,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
  },
});
