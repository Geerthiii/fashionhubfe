import { Image } from 'expo-image';
import { Link, router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ComponentRef, useRef, useState, useSyncExternalStore } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AllGridIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  CloseIcon,
  CollectionsLayersIcon,
  CottonIcon,
  CrownIcon,
  DesignerIcon,
  HeartIcon,
  LotusIcon,
  MandalaWatermark,
  MenuIcon,
  SearchIcon,
  ShoppingBagIcon,
  SparkleIcon,
  TruckIcon,
  UserIcon,
} from '@/components/header-icons';
import { ThemedText } from '@/components/themed-text';
import { CurrencyCode, useStore } from '@/context/store-context';

const CURRENCY_OPTIONS: { code: CurrencyCode; label: string }[] = [
  { code: 'INR', label: 'INR ₹' },
  { code: 'LKR', label: 'LKR Rs.' },
  { code: 'USD', label: 'USD $' },
  { code: 'EUR', label: 'EUR €' },
  { code: 'GBP', label: 'GBP £' },
];

type NavKey = 'home' | 'shop' | 'collections' | 'contact';

const SHOP_DROPDOWN = [
  { label: 'All Sarees', href: '/shop' },
  { label: 'Silk Sarees', href: '/shop?category=silk' },
  { label: 'Cotton Sarees', href: '/shop?category=cotton' },
  { label: 'Designer Sarees', href: '/shop?category=designer' },
  { label: 'Wedding Edit', href: '/shop?category=wedding' },
];

const COLLECTIONS_DROPDOWN = [
  { label: 'All Collections', href: '/collections' },
  { label: 'Kanchipuram Silk', href: '/shop?category=silk' },
  { label: 'Banarasi Silk', href: '/shop?category=designer' },
  { label: 'Mysore Silk', href: '/shop?category=cotton' },
  { label: 'Bridal Collection', href: '/shop?category=wedding' },
];

export const HEADER_CATEGORIES = [
  { id: 'all', label: 'All', Icon: AllGridIcon },
  { id: 'silk', label: 'Silk Sarees', Icon: LotusIcon },
  { id: 'cotton', label: 'Cotton Sarees', Icon: CottonIcon },
  { id: 'designer', label: 'Designer', Icon: DesignerIcon },
  { id: 'wedding', label: 'Wedding', Icon: CrownIcon },
  { id: 'collections', label: 'Collections', Icon: CollectionsLayersIcon },
] as const;

export type FashionHeaderProps = {
  cartCount?: number;
  wishlistCount?: number;
  searchQuery?: string;
  onSearchChange?: (text: string) => void;
  onSearchSubmit?: () => void;
  selectedCategory?: string;
  onCategorySelect?: (categoryId: string) => void;
  onCartPress?: () => void;
  showAnnouncement?: boolean;
  showSearchBar?: boolean;
  showCategories?: boolean;
};

const MAROON = '#61071A';
const MAROON_ACCENT = '#6C1024';
const CREAM = '#FFF9F2';
const GOLD_BORDER = '#C4A05B';
const SOFT_BORDER = '#E2CFB9';
const BLUSH_PILL = '#F8E8E5';
const BLUSH_CIRCLE = '#FBECE8';
const CHARCOAL = '#1F1A18';

const emptySubscribe = () => () => {};

function useIsHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function FashionHeader({
  cartCount: cartCountProp,
  wishlistCount: wishlistCountProp,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  selectedCategory,
  onCategorySelect,
  onCartPress,
  showAnnouncement = true,
  showSearchBar = false,
  showCategories = false,
}: FashionHeaderProps = {}) {
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const mounted = useIsHydrated();
  const store = useStore();
  const cartCount = cartCountProp ?? store.cartCount;
  const wishlistCount = wishlistCountProp ?? store.wishlistCount;
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [openDropdownState, setOpenDropdownState] = useState<{
    path: string;
    name: 'shop' | 'collections';
  } | null>(null);
  const [internalQuery, setInternalQuery] = useState('');
  const [internalCategory, setInternalCategory] = useState('all');
  const [webSearchOpen, setWebSearchOpen] = useState(false);
  const searchInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const menuOpen = menuOpenPath === pathname;
  const openDropdown =
    openDropdownState?.path === pathname ? openDropdownState.name : null;

  const setMenuOpen = (open: boolean | ((prev: boolean) => boolean)) => {
    setMenuOpenPath((prev) => {
      const next = typeof open === 'function' ? open(prev === pathname) : open;
      return next ? pathname : null;
    });
  };

  const setOpenDropdown = (
    next:
      | 'shop'
      | 'collections'
      | null
      | ((curr: 'shop' | 'collections' | null) => 'shop' | 'collections' | null),
  ) => {
    setOpenDropdownState((prev) => {
      const current = prev?.path === pathname ? prev.name : null;
      const value = typeof next === 'function' ? next(current) : next;
      return value ? { path: pathname, name: value } : null;
    });
  };

  const isWeb = Platform.OS === 'web';
  const effectiveWidth = mounted ? width : 1280;
  const isMobile = !isWeb || effectiveWidth < 820;
  const isCompact = isWeb && effectiveWidth >= 820 && effectiveWidth < 1100;
  const isNarrowPhone = isMobile && effectiveWidth < 365;
  const mobileLogoWidth = Math.round(Math.min(200, Math.max(148, effectiveWidth * 0.49)));
  const mobileLogoHeight = Math.round(mobileLogoWidth / 3);

  const queryValue = searchQuery ?? internalQuery;
  const activeCategory = selectedCategory ?? internalCategory;
  const shouldShowSearchBar = showSearchBar && (isMobile || webSearchOpen);

  const activeNav: NavKey =
    pathname === '/contact'
      ? 'contact'
      : pathname === '/collections'
        ? 'collections'
        : pathname === '/shop' || pathname === '/explore' || pathname.startsWith('/product')
          ? 'shop'
          : 'home';

  const handleQueryChange = (text: string) => {
    if (onSearchChange) {
      onSearchChange(text);
    } else {
      setInternalQuery(text);
    }
  };

  const handleExplore = () => {
    setOpenDropdown(null);
    if (onSearchSubmit) {
      onSearchSubmit();
    } else if (queryValue.trim()) {
      router.push(`/search?q=${encodeURIComponent(queryValue.trim())}` as never);
    } else {
      router.push('/search' as never);
    }
  };

  const handleSearchIconPress = () => {
    setOpenDropdown(null);
    if (!showSearchBar) {
      router.push('/search' as never);
      return;
    }
    setWebSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 60);
      }
      return next;
    });
  };

  const handleCategoryPress = (categoryId: string) => {
    if (onCategorySelect) {
      onCategorySelect(categoryId);
    } else {
      setInternalCategory(categoryId);
      if (categoryId === 'collections') {
        router.push('/collections' as never);
      } else if (categoryId === 'all') {
        router.push('/shop' as never);
      } else {
        router.push(`/shop?category=${categoryId}` as never);
      }
    }
  };

  const handleDropdownItemPress = (href: string) => {
    setOpenDropdown(null);
    router.push(href as never);
  };

  return (
    <View style={[styles.headerRoot, isWeb && !showCategories && styles.headerSticky]}>
      {/* 1. Top Announcement Bar */}
      {showAnnouncement && (
        <View
          style={[
            styles.announcementBar,
            isMobile && styles.announcementBarMobile,
            !isWeb && { paddingTop: Math.max(insets.top, 8) + 6 },
          ]}>
          {!isWeb && <StatusBar style="light" />}
          {!isMobile && (
            <View pointerEvents="none" style={styles.watermarkLayer}>
              <View style={styles.announcementMandalaLeft}>
                <MandalaWatermark size={118} color="#DC9B5A" opacity={0.34} />
              </View>
              <View style={styles.announcementMandalaRight}>
                <MandalaWatermark size={118} color="#DC9B5A" opacity={0.34} />
              </View>
            </View>
          )}

          {isMobile ? (
            <View style={styles.announcementInnerMobile}>
              <View style={styles.announcementMobileLeft}>
                <TruckIcon size={21} color="#F3CA85" />
                <View style={styles.announcementStack}>
                  <ThemedText style={styles.announcementTextMobile}>
                    COMPLIMENTARY SHIPPING
                  </ThemedText>
                  <ThemedText style={styles.announcementTextMobile}>
                    ON ORDERS ABOVE ₹999
                  </ThemedText>
                </View>
              </View>

              <View style={styles.announcementDividerMobile} />

              <View style={styles.announcementMobileRight}>
                <SparkleIcon size={18} color="#F3CA85" />
                <View style={styles.announcementStack}>
                  <ThemedText style={styles.announcementTextMobile}>
                    NEW ARRIVALS,
                  </ThemedText>
                  <ThemedText style={styles.announcementTextMobile}>
                    EVERY WEEK.
                  </ThemedText>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.announcementInner}>
              <View style={styles.announcementItem}>
                <TruckIcon size={18} color="#F3CA85" />
                <ThemedText style={styles.announcementText}>
                  COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹999
                </ThemedText>
              </View>

              <View style={styles.announcementDivider} />
              <View style={styles.announcementItem}>
                <SparkleIcon size={15} color="#F3CA85" />
                <ThemedText style={styles.announcementText}>
                  NEW ARRIVALS, EVERY WEEK
                </ThemedText>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Switch currency"
                onPress={() => {
                  const idx = CURRENCY_OPTIONS.findIndex((c) => c.code === store.currency);
                  const next = CURRENCY_OPTIONS[(idx + 1) % CURRENCY_OPTIONS.length];
                  store.setCurrency(next.code);
                  store.showToast(`Currency: ${next.label}`);
                }}
                style={styles.currencyPill}>
                <ThemedText style={styles.currencyPillText}>
                  {CURRENCY_OPTIONS.find((c) => c.code === store.currency)?.label ?? 'INR ₹'} ▾
                </ThemedText>
              </Pressable>
            </View>
          )}
        </View>
      )}

      {/* 2. Cream Header Band (Main Navigation + Optional Search Bar) */}
      <View style={[styles.creamBand, showCategories && styles.creamBandBorder]}>
        <View pointerEvents="none" style={styles.watermarkLayer}>
          {!isMobile && (
            <>
              <View style={styles.headerMandalaLeft}>
                <MandalaWatermark size={190} color="#DCC4A6" opacity={0.34} />
              </View>
              <View style={styles.headerMandalaRight}>
                <MandalaWatermark size={190} color="#DCC4A6" opacity={0.34} />
              </View>
            </>
          )}
        </View>

        {/* Main Navigation Row */}
        <View
          style={[
            styles.mainNavRow,
            isCompact && styles.mainNavRowCompact,
            isMobile && styles.mainNavRowMobile,
          ]}>
          {isMobile && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={menuOpen ? 'Close menu' : 'Open menu'}
              onPress={() => setMenuOpen((prev) => !prev)}
              style={styles.mobileMenuBtn}>
              {menuOpen ? (
                <CloseIcon size={25} color={CHARCOAL} strokeWidth={1.9} />
              ) : (
                <MenuIcon size={25} color={CHARCOAL} strokeWidth={1.9} />
              )}
            </Pressable>
          )}

          {/* Brand Logo */}
          <Link href="/" asChild>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="FashionHub Home"
              style={StyleSheet.flatten([
                styles.logoWrap,
                isMobile && {
                  position: 'absolute',
                  left: '50%',
                  transform: [{ translateX: -mobileLogoWidth / 2 }],
                  alignItems: 'center',
                  zIndex: 1,
                },
              ])}>
              <Image
                source={require('@/assets/images/fashionhub-logo.png')}
                contentFit="contain"
                accessibilityLabel="FashionHub"
                style={[
                  styles.logo,
                  isCompact && styles.logoCompact,
                  isMobile && { width: mobileLogoWidth, height: mobileLogoHeight },
                ]}
              />
            </Pressable>
          </Link>

          {/* Center Desktop Nav Links */}
          {!isMobile && (
            <View style={[styles.navCenter, isCompact && styles.navCenterCompact]}>
              {/* Home */}
              <Link href="/" asChild>
                <Pressable
                  accessibilityRole="link"
                  style={StyleSheet.flatten([
                    styles.navLinkBtn,
                    activeNav === 'home' && styles.navLinkPillActive,
                    isCompact && styles.navLinkBtnCompact,
                  ])}>
                  <ThemedText
                    style={[
                      styles.navLinkText,
                      activeNav === 'home' && styles.navLinkTextActive,
                    ]}>
                    Home
                  </ThemedText>
                </Pressable>
              </Link>

              {/* Shop */}
              <Link href="/shop" asChild>
                <Pressable
                  accessibilityRole="link"
                  style={StyleSheet.flatten([
                    styles.navLinkBtn,
                    activeNav === 'shop' && styles.navLinkPillActive,
                    isCompact && styles.navLinkBtnCompact,
                  ])}>
                  <ThemedText
                    style={[
                      styles.navLinkText,
                      activeNav === 'shop' && styles.navLinkTextActive,
                    ]}>
                    Shop
                  </ThemedText>
                </Pressable>
              </Link>

              {/* Collections removed */}

              {/* Contact */}
              <Link href="/contact" asChild>
                <Pressable
                  accessibilityRole="link"
                  style={StyleSheet.flatten([
                    styles.navLinkBtn,
                    activeNav === 'contact' && styles.navLinkPillActive,
                    isCompact && styles.navLinkBtnCompact,
                  ])}>
                  <ThemedText
                    style={[
                      styles.navLinkText,
                      activeNav === 'contact' && styles.navLinkTextActive,
                    ]}>
                    Contact
                  </ThemedText>
                </Pressable>
              </Link>
            </View>
          )}

          {/* Right Action Icons */}
          <View style={[styles.actionsRow, isMobile && styles.actionsRowMobile]}>
            {!isMobile && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={webSearchOpen ? 'Close search' : 'Open search'}
                accessibilityState={{ expanded: webSearchOpen }}
                onPress={handleSearchIconPress}
                style={({ pressed }) => [
                  styles.circleIconBtn,
                  webSearchOpen && styles.circleIconBtnActive,
                  pressed && styles.iconBtnPressed,
                ]}>
                {webSearchOpen ? (
                  <CloseIcon size={17} color={MAROON_ACCENT} strokeWidth={2} />
                ) : (
                  <SearchIcon size={18} color={CHARCOAL} strokeWidth={1.9} />
                )}
              </Pressable>
            )}

            <Link href={'/wishlist' as never} asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Wishlist, ${wishlistCount} items`}
                style={({ pressed }) =>
                  StyleSheet.flatten([
                    styles.plainIconBtn,
                    styles.bagBtn,
                    isMobile && styles.plainIconBtnMobile,
                    pressed && styles.iconBtnPressed,
                  ])
                }>
                <HeartIcon size={isMobile ? 22 : 21} color={CHARCOAL} strokeWidth={1.8} />
                {wishlistCount > 0 && (
                  <View style={[styles.cartBadge, isMobile && styles.cartBadgeMobile]}>
                    <ThemedText
                      style={[
                        styles.cartBadgeText,
                        isMobile && styles.cartBadgeTextMobile,
                      ]}>
                      {wishlistCount}
                    </ThemedText>
                  </View>
                )}
              </Pressable>
            </Link>

            {!isMobile && <View style={styles.actionDivider} />}

            {onCartPress ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Shopping bag, ${cartCount} items`}
                onPress={onCartPress}
                style={({ pressed }) =>
                  StyleSheet.flatten([
                    styles.plainIconBtn,
                    styles.bagBtn,
                    isMobile && styles.plainIconBtnMobile,
                    pressed && styles.iconBtnPressed,
                  ])
                }>
                <ShoppingBagIcon
                  size={isMobile ? 22 : 21}
                  color={CHARCOAL}
                  strokeWidth={1.8}
                />
                {cartCount > 0 && (
                  <View style={[styles.cartBadge, isMobile && styles.cartBadgeMobile]}>
                    <ThemedText
                      style={[
                        styles.cartBadgeText,
                        isMobile && styles.cartBadgeTextMobile,
                      ]}>
                      {cartCount}
                    </ThemedText>
                  </View>
                )}
              </Pressable>
            ) : (
              <Link href={'/cart' as never} asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`Shopping bag, ${cartCount} items`}
                  style={({ pressed }) =>
                    StyleSheet.flatten([
                      styles.plainIconBtn,
                      styles.bagBtn,
                      isMobile && styles.plainIconBtnMobile,
                      pressed && styles.iconBtnPressed,
                    ])
                  }>
                  <ShoppingBagIcon
                    size={isMobile ? 22 : 21}
                    color={CHARCOAL}
                    strokeWidth={1.8}
                  />
                  {cartCount > 0 && (
                    <View style={[styles.cartBadge, isMobile && styles.cartBadgeMobile]}>
                      <ThemedText
                        style={[
                          styles.cartBadgeText,
                          isMobile && styles.cartBadgeTextMobile,
                        ]}>
                        {cartCount}
                      </ThemedText>
                    </View>
                  )}
                </Pressable>
              </Link>
            )}

            {!isMobile && (
              <Link href={(store.user ? '/account' : '/login') as never} asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Account"
                  style={({ pressed }) =>
                    StyleSheet.flatten([
                      styles.circleIconBtn,
                      store.user && styles.circleIconBtnActive,
                      pressed && styles.iconBtnPressed,
                    ])
                  }>
                  <UserIcon
                    size={20}
                    color={store.user ? MAROON_ACCENT : CHARCOAL}
                    strokeWidth={1.75}
                  />
                </Pressable>
              </Link>
            )}
          </View>
        </View>

        {/* Search Bar Row (always visible on mobile/Android, toggle on web desktop) */}
        {shouldShowSearchBar && (
          <View style={[styles.searchSection, isMobile && styles.searchSectionMobile]}>
            <View style={[styles.searchPill, isMobile && styles.searchPillMobile]}>
              <SearchIcon size={isMobile ? 20 : 19} color="#3D3430" strokeWidth={1.9} />
              <TextInput
                ref={searchInputRef}
                value={queryValue}
                onChangeText={handleQueryChange}
                onSubmitEditing={handleExplore}
                returnKeyType="search"
                placeholder="Search sarees, silks and collections..."
                placeholderTextColor="#7D746D"
                accessibilityLabel="Search sarees, silks and collections"
                style={[
                  styles.searchInput,
                  isMobile && styles.searchInputMobile,
                  isWeb && styles.searchInputWeb,
                ]}
              />
              {isMobile ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Search"
                  onPress={handleExplore}
                  style={({ pressed }) => [
                    styles.exploreIconBtnMobile,
                    pressed && styles.exploreBtnPressed,
                  ]}>
                  <SearchIcon size={19} color="#FFFFFF" strokeWidth={2.1} />
                </Pressable>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Explore Collection"
                  onPress={handleExplore}
                  style={({ pressed }) => [
                    styles.exploreBtn,
                    pressed && styles.exploreBtnPressed,
                  ]}>
                  <ThemedText style={styles.exploreBtnText}>
                    Explore Collection
                  </ThemedText>
                  <ArrowRightIcon size={15} color="#FFFFFF" strokeWidth={2} />
                </Pressable>
              )}
            </View>
          </View>
        )}

        {/* Mobile Overlay Drawer Menu (floats above page; tap outside to close) */}
        {isMobile && (
          <Modal
            visible={menuOpen}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={() => setMenuOpen(false)}>
            <View style={styles.drawerOverlay}>
              {/* Clicking anywhere outside closes the drawer */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu backdrop"
                onPress={() => setMenuOpen(false)}
                style={StyleSheet.absoluteFill}
              />

              <View
                style={[
                  styles.drawerPanel,
                  {
                    paddingTop: Math.max(insets.top, 16) + 8,
                    paddingBottom: Math.max(insets.bottom, 20),
                  },
                ]}>
                <View style={styles.drawerHeader}>
                  <Image
                    source={require('@/assets/images/fashionhub-logo.png')}
                    contentFit="contain"
                    accessibilityLabel="FashionHub"
                    style={styles.drawerLogo}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close menu"
                    onPress={() => setMenuOpen(false)}
                    style={styles.drawerCloseBtn}>
                    <CloseIcon size={20} color={CHARCOAL} strokeWidth={2} />
                  </Pressable>
                </View>

                <View style={styles.drawerLinks}>
                  {(
                    [
                      { label: 'Home', href: '/', active: activeNav === 'home' },
                      { label: 'Shop', href: '/shop', active: activeNav === 'shop' },
                      { label: 'Contact', href: '/contact', active: activeNav === 'contact' },
                      {
                        label: store.user ? 'My Account' : 'Sign In / Register',
                        href: store.user ? '/account' : '/login',
                        active: pathname === '/account' || pathname === '/login',
                      },
                    ] as const
                  ).map((item, idx, arr) => (
                    <Link key={item.href} href={item.href as never} asChild>
                      <Pressable
                        accessibilityRole="link"
                        onPress={() => setMenuOpen(false)}
                        style={StyleSheet.flatten([
                          styles.drawerItem,
                          item.active && styles.drawerItemActive,
                          idx === arr.length - 1 && styles.drawerItemLast,
                        ])}>
                        <ThemedText
                          style={[
                            styles.drawerItemText,
                            item.active && styles.drawerItemTextActive,
                          ]}>
                          {item.label}
                        </ThemedText>
                      </Pressable>
                    </Link>
                  ))}
                </View>

                <View style={styles.drawerFooter}>
                  <View style={styles.drawerCurrencyRow}>
                    {CURRENCY_OPTIONS.map((c) => {
                      const active = store.currency === c.code;
                      return (
                        <Pressable
                          key={c.code}
                          onPress={() => {
                            store.setCurrency(c.code);
                            store.showToast(`Currency: ${c.label}`);
                          }}
                          style={[
                            styles.drawerCurrencyChip,
                            active && { backgroundColor: MAROON_ACCENT, borderColor: MAROON_ACCENT },
                          ]}>
                          <ThemedText
                            style={[
                              styles.drawerCurrencyText,
                              active && { color: '#FFFFFF' },
                            ]}>
                            {c.code}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>
                  <ThemedText style={styles.drawerFooterText}>
                    Discover Elegance. Celebrate Tradition.
                  </ThemedText>
                </View>
              </View>
            </View>
          </Modal>
        )}
      </View>

      {/* 3. Category Icon Strip */}
      {showCategories && (
        <View style={[styles.categoryBar, isMobile && styles.categoryBarMobile]}>
          {isMobile ? (
            <View style={styles.categoryInnerMobile}>
              {HEADER_CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                const IconComponent = category.Icon;
                return (
                  <Pressable
                    key={category.id}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isActive }}
                    onPress={() => handleCategoryPress(category.id)}
                    style={({ pressed }) => [
                      styles.categoryBtnMobile,
                      pressed && styles.categoryBtnPressed,
                    ]}>
                    <View
                      style={[
                        styles.categoryCircle,
                        styles.categoryCircleMobile,
                        isNarrowPhone && styles.categoryCircleNarrow,
                        isActive && styles.categoryCircleActive,
                      ]}>
                      <IconComponent
                        size={isNarrowPhone ? 19 : 22}
                        color="#6E0A21"
                        strokeWidth={1.7}
                      />
                    </View>
                    <ThemedText
                      style={[
                        styles.categoryLabel,
                        styles.categoryLabelMobile,
                        isNarrowPhone && styles.categoryLabelNarrow,
                        isActive && styles.categoryLabelActive,
                      ]}>
                      {category.label}
                    </ThemedText>
                    {isActive && <View style={styles.categoryActiveBarMobile} />}
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={styles.categoryInner}>
              {HEADER_CATEGORIES.map((category, index) => {
                const isActive = activeCategory === category.id;
                const IconComponent = category.Icon;
                return (
                  <View key={category.id} style={styles.categorySlot}>
                    <Pressable
                      accessibilityRole="tab"
                      accessibilityState={{ selected: isActive }}
                      onPress={() => handleCategoryPress(category.id)}
                      style={({ pressed }) => [
                        styles.categoryBtn,
                        pressed && styles.categoryBtnPressed,
                      ]}>
                      <View
                        style={[
                          styles.categoryCircle,
                          isActive && styles.categoryCircleActive,
                        ]}>
                        <IconComponent size={23} color="#701125" strokeWidth={1.65} />
                      </View>
                      <ThemedText
                        style={[
                          styles.categoryLabel,
                          isActive && styles.categoryLabelActive,
                        ]}>
                        {category.label}
                      </ThemedText>
                      {isActive && <View style={styles.categoryActiveBar} />}
                    </Pressable>
                    {index < HEADER_CATEGORIES.length - 1 && (
                      <View style={styles.categoryDivider} />
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRoot: {
    width: '100%',
    zIndex: 100,
    backgroundColor: CREAM,
  },
  headerSticky: {
    position: 'sticky' as 'relative',
    top: 0,
  },

  /* Announcement Bar */
  announcementBar: {
    height: 40,
    backgroundColor: MAROON,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  announcementBarMobile: {
    height: 'auto',
    minHeight: 50,
    paddingVertical: 10,
  },
  watermarkLayer: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  announcementMandalaLeft: {
    position: 'absolute',
    left: -38,
    top: -40,
  },
  announcementMandalaRight: {
    position: 'absolute',
    right: -38,
    top: -40,
  },
  announcementInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  announcementInnerMobile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  announcementMobileLeft: {
    flex: 1.35,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  announcementMobileRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  announcementStack: {
    justifyContent: 'center',
  },
  announcementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  announcementText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  announcementTextMobile: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '700',
    lineHeight: 13,
    letterSpacing: 0.4,
  },
  announcementDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.36)',
    marginHorizontal: 26,
  },
  currencyPill: {
    position: 'absolute',
    right: 24,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(243, 202, 133, 0.5)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  currencyPillText: {
    color: '#F3CA85',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  drawerCurrencyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  drawerCurrencyChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#DEC9AD',
    backgroundColor: '#FFFFFF',
  },
  drawerCurrencyText: {
    color: CHARCOAL,
    fontSize: 11,
    fontWeight: '700',
  },
  announcementDividerMobile: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(243, 202, 133, 0.55)',
    marginHorizontal: 10,
  },

  /* Cream Band (Main Nav + Search) */
  creamBand: {
    backgroundColor: CREAM,
    position: 'relative',
    zIndex: 20,
  },
  creamBandBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#EFE4D6',
  },
  headerMandalaLeft: {
    position: 'absolute',
    left: -98,
    top: -12,
  },
  headerMandalaRight: {
    position: 'absolute',
    right: -98,
    top: -12,
  },

  /* Main Navigation Row */
  mainNavRow: {
    width: '100%',
    maxWidth: 1320,
    alignSelf: 'center',
    height: 92,
    paddingHorizontal: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 30,
  },
  mainNavRowCompact: {
    paddingHorizontal: 22,
    height: 84,
  },
  mainNavRowMobile: {
    height: 82,
    paddingHorizontal: 14,
  },
  mobileMenuBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  logoWrap: {
    justifyContent: 'center',
    flexShrink: 0,
  },
  logo: {
    width: 242,
    height: 80,
  },
  logoCompact: {
    width: 200,
    height: 66,
  },

  /* Center Navigation Links */
  navCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
    zIndex: 40,
  },
  navCenterCompact: {
    gap: 12,
  },
  navLinkBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLinkBtnCompact: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  navLinkPillActive: {
    backgroundColor: BLUSH_PILL,
    paddingHorizontal: 24,
  },
  navDropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navLinkText: {
    color: CHARCOAL,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  navLinkTextActive: {
    color: MAROON_ACCENT,
    fontWeight: '700',
  },

  /* Dropdown Menu */
  dropdownWrap: {
    position: 'relative',
    zIndex: 50,
  },
  dropdownPanel: {
    position: 'absolute',
    top: '100%',
    left: 0,
    marginTop: 8,
    minWidth: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EADCCF',
    paddingVertical: 6,
    shadowColor: '#3B0B15',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    zIndex: 999,
  },
  dropdownItem: {
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  dropdownItemPressed: {
    backgroundColor: BLUSH_PILL,
  },
  dropdownItemText: {
    color: CHARCOAL,
    fontSize: 14,
    fontWeight: '500',
  },

  /* Right Action Buttons */
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexShrink: 0,
  },
  actionsRowMobile: {
    gap: 8,
    zIndex: 2,
  },
  circleIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: SOFT_BORDER,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleIconBtnActive: {
    backgroundColor: BLUSH_PILL,
    borderColor: '#D6AFA7',
  },
  plainIconBtn: {
    width: 38,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plainIconBtnMobile: {
    width: 34,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnPressed: {
    opacity: 0.7,
  },
  actionDivider: {
    width: 1,
    height: 22,
    backgroundColor: SOFT_BORDER,
    marginHorizontal: 2,
  },
  bagBtn: {
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: 1,
    right: -1,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: '#750A22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeMobile: {
    top: -1,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12,
  },
  cartBadgeTextMobile: {
    fontSize: 11,
    lineHeight: 13,
  },

  /* Search Bar */
  searchSection: {
    width: '100%',
    maxWidth: 1320,
    alignSelf: 'center',
    paddingHorizontal: 36,
    paddingTop: 2,
    paddingBottom: 22,
    zIndex: 10,
  },
  searchSectionMobile: {
    paddingHorizontal: 14,
    paddingTop: 2,
    paddingBottom: 16,
  },
  searchPill: {
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.25,
    borderColor: GOLD_BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 6,
    gap: 12,
    shadowColor: '#5B1A22',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchPillMobile: {
    height: 50,
    borderRadius: 25,
    paddingLeft: 16,
    paddingRight: 5,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: CHARCOAL,
    fontSize: 14.5,
    height: '100%',
    paddingVertical: 0,
  },
  searchInputMobile: {
    fontSize: 13.5,
  },
  searchInputWeb: {
    outlineWidth: 0,
    outlineColor: 'transparent',
  } as object,
  exploreBtn: {
    height: 42,
    borderRadius: 21,
    backgroundColor: '#670A1F',
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  exploreIconBtnMobile: {
    width: 58,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6E0A21',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreBtnPressed: {
    backgroundColor: '#4E0717',
  },
  exploreBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: 0.2,
  },

  /* Mobile Overlay Drawer Menu */
  drawerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(26, 8, 13, 0.52)',
    flexDirection: 'row',
  },
  drawerPanel: {
    width: '78%',
    maxWidth: 320,
    height: '100%',
    backgroundColor: '#FFFDF9',
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 16,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EFE4D6',
  },
  drawerLogo: {
    width: 148,
    height: 49,
  },
  drawerCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: CREAM,
    borderWidth: 1,
    borderColor: '#E5D8C9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerLinks: {
    paddingHorizontal: 14,
    paddingTop: 12,
    gap: 4,
    flex: 1,
  },
  drawerItem: {
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EAE0',
  },
  drawerItemActive: {
    backgroundColor: BLUSH_PILL,
    borderBottomColor: 'transparent',
  },
  drawerItemLast: {
    borderBottomWidth: 0,
  },
  drawerItemText: {
    color: CHARCOAL,
    fontSize: 15,
    fontWeight: '600',
  },
  drawerItemTextActive: {
    color: MAROON_ACCENT,
    fontWeight: '700',
  },
  drawerFooter: {
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#EFE4D6',
  },
  drawerFooterText: {
    color: '#7D6E64',
    fontSize: 12,
    fontStyle: 'italic',
  },

  /* Category Bar */
  categoryBar: {
    backgroundColor: '#FFFCF8',
    borderBottomWidth: 1,
    borderBottomColor: '#EFE7DD',
    shadowColor: '#4A181F',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    zIndex: 5,
  },
  categoryBarMobile: {
    backgroundColor: '#FFFFFF',
  },
  categoryInner: {
    width: '100%',
    maxWidth: 1320,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: 24,
  },
  categoryInnerMobile: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  categorySlot: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 18,
    paddingBottom: 16,
    position: 'relative',
  },
  categoryBtnPressed: {
    opacity: 0.78,
  },
  categoryCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: BLUSH_CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryCircleMobile: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FCEEEB',
  },
  categoryCircleNarrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  categoryCircleActive: {
    backgroundColor: '#F9E3DE',
  },
  categoryLabel: {
    marginTop: 8,
    fontSize: 13.5,
    fontWeight: '600',
    color: '#231D1A',
    letterSpacing: 0.1,
  },
  categoryLabelMobile: {
    marginTop: 7,
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
    letterSpacing: 0,
  },
  categoryLabelNarrow: {
    fontSize: 10,
    lineHeight: 12.5,
  },
  categoryLabelActive: {
    color: MAROON_ACCENT,
    fontWeight: '700',
  },
  categoryActiveBar: {
    position: 'absolute',
    bottom: 0,
    width: 64,
    height: 3,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    backgroundColor: MAROON_ACCENT,
  },
  categoryActiveBarMobile: {
    position: 'absolute',
    bottom: 0,
    width: '76%',
    height: 3,
    borderRadius: 2,
    backgroundColor: '#6E0A21',
  },
  categoryDivider: {
    width: 1,
    height: 38,
    backgroundColor: '#E7DDD1',
  },
  categoryBtnMobile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 14,
    paddingBottom: 14,
    paddingHorizontal: 2,
    position: 'relative',
  },
});
