import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { FashionFooter } from '@/components/fashion-footer';
import { FashionHeader } from '@/components/fashion-header';

type ScreenShellProps = {
  children: ReactNode;
  showHeader?: boolean;
  showSearchBar?: boolean;
  showCategories?: boolean;
  selectedCategory?: string;
  onCategorySelect?: (categoryId: string) => void;
  searchQuery?: string;
  onSearchChange?: (text: string) => void;
  onSearchSubmit?: () => void;
};

export function ScreenShell({
  children,
  showHeader = true,
  showSearchBar = false,
  showCategories = false,
  selectedCategory,
  onCategorySelect,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
}: ScreenShellProps) {
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {showHeader && (
        <FashionHeader
          showSearchBar={showSearchBar}
          showCategories={showCategories}
          selectedCategory={selectedCategory}
          onCategorySelect={onCategorySelect}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onSearchSubmit={onSearchSubmit}
        />
      )}
      <View style={styles.main}>{children}</View>
      <FashionFooter />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFFDF9',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  main: {
    flex: 1,
    width: '100%',
  },
});
