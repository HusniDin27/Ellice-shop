import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  Platform,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { theme } from "@/constants/theme";
import { useApp } from "@/contexts/AppContext";

export default function WarehouseScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    t,
    products,
    getCategoryName,
    getUnitName,
    formatMoney,
    categories,
    brands,
    deleteProduct,
  } = useApp();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeBrand, setActiveBrand] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = products;
    if (activeCategory !== "all") {
      list = list.filter((p) => p.categoryId === activeCategory);
    }
    if (activeBrand !== "all") {
      list = list.filter((p) => p.brand === activeBrand);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q),
      );
    }
    return list;
  }, [products, activeCategory, activeBrand, search]);

  const totalItems = filtered.reduce((s, p) => s + p.stock, 0);
  const totalValue = filtered.reduce((s, p) => s + p.salePrice * p.stock, 0);
  const hasActiveFilters = activeCategory !== "all" || activeBrand !== "all";

  const resetFilters = () => {
    setActiveCategory("all");
    setActiveBrand("all");
    setSearch("");
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t("warehouse")}</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable
            style={[
              styles.filterToggle,
              hasActiveFilters && styles.filterToggleActive,
            ]}
            onPress={() => setShowFilters(!showFilters)}
          >
            <MaterialIcons
              name="filter-list"
              size={20}
              color={hasActiveFilters ? "#FFF" : theme.textPrimary}
            />
          </Pressable>
          <Pressable
            style={styles.addBtn}
            onPress={() => router.push("/product-form")}
          >
            <MaterialIcons name="add" size={22} color="#FFF" />
          </Pressable>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <MaterialIcons name="search" size={20} color={theme.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder={t("searchProducts")}
          placeholderTextColor={theme.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")}>
            <MaterialIcons name="close" size={18} color={theme.textSecondary} />
          </Pressable>
        )}
      </View>

      {/* Filters Panel */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.filterHeader}>
            <Text style={styles.filterTitle}>{t("filter")}</Text>
            {hasActiveFilters && (
              <Pressable onPress={resetFilters}>
                <Text style={styles.resetText}>{t("resetFilters")}</Text>
              </Pressable>
            )}
          </View>
          {/* Brand Filter */}
          <Text style={styles.filterLabel}>{t("brand")}</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6, paddingBottom: 4 }}
          >
            <Pressable
              style={[styles.chip, activeBrand === "all" && styles.chipActive]}
              onPress={() => setActiveBrand("all")}
            >
              <Text
                style={[
                  styles.chipText,
                  activeBrand === "all" && styles.chipTextActive,
                ]}
              >
                {t("all")}
              </Text>
            </Pressable>
            {brands.map((b) => (
              <Pressable
                key={b}
                style={[styles.chip, activeBrand === b && styles.chipActive]}
                onPress={() => setActiveBrand(b)}
              >
                <Text
                  style={[
                    styles.chipText,
                    activeBrand === b && styles.chipTextActive,
                  ]}
                >
                  {b}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{t("totalProducts")}</Text>
          <Text style={styles.summaryValue}>
            {filtered.length} ({totalItems} {t("items")})
          </Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{t("stockValue2")}</Text>
          <Text style={[styles.summaryValue, { color: theme.primary }]}>
            {formatMoney(totalValue)}
          </Text>
        </View>
      </View>

      {/* Categories */}
      <View style={{ height: 44 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        >
          <Pressable
            style={[styles.chip, activeCategory === "all" && styles.chipActive]}
            onPress={() => setActiveCategory("all")}
          >
            <Text
              style={[
                styles.chipText,
                activeCategory === "all" && styles.chipTextActive,
              ]}
            >
              {t("all")}
            </Text>
          </Pressable>
          {categories.map((cat) => (
            <Pressable
              key={cat.id}
              style={[
                styles.chip,
                activeCategory === cat.id && styles.chipActive,
              ]}
              onPress={() => setActiveCategory(cat.id)}
            >
              <Text
                style={[
                  styles.chipText,
                  activeCategory === cat.id && styles.chipTextActive,
                ]}
              >
                {getCategoryName(cat.id)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Product List */}
      <ScrollView
        style={{ flex: 1, marginTop: 12 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <MaterialIcons name="inventory-2" size={48} color={theme.border} />
            <Text style={styles.emptyText}>{t("noData")}</Text>
          </View>
        ) : (
          filtered.map((product) => (
            <View key={product.id} style={styles.productCard}>
              <View style={styles.productHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>{product.name}</Text>
                  {product.brand ? (
                    <Text style={styles.brandText}>{product.brand}</Text>
                  ) : null}
                  <View style={styles.tagRow}>
                    <View style={styles.tag}>
                      <Text style={styles.tagText}>
                        {getCategoryName(product.categoryId)}
                      </Text>
                    </View>
                    <Text style={styles.unitText}>
                      {product.unitValue ? `${product.unitValue} ` : ""}
                      {getUnitName(product.unitId)}
                    </Text>
                  </View>
                </View>
                <View style={styles.actionBtns}>
                  <Pressable
                    style={styles.iconBtn}
                    onPress={() =>
                      router.push({
                        pathname: "/product-form",
                        params: { id: product.id },
                      })
                    }
                  >
                    <MaterialIcons
                      name="edit"
                      size={18}
                      color={theme.primary}
                    />
                  </Pressable>
                  <Pressable
                    style={styles.iconBtn}
                    onPress={() => deleteProduct(product.id)}
                  >
                    <MaterialIcons
                      name="delete-outline"
                      size={18}
                      color={theme.error}
                    />
                  </Pressable>
                </View>
              </View>
              <View style={styles.productDetails}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>{t("purchasePrice")}</Text>
                  <Text style={styles.detailValue}>
                    {formatMoney(product.purchasePrice)}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>{t("salePrice")}</Text>
                  <Text style={[styles.detailValue, { color: theme.primary }]}>
                    {formatMoney(product.salePrice)}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>{t("stock")}</Text>
                  <Text
                    style={[
                      styles.detailValue,
                      product.stock <= 10 && { color: theme.error },
                    ]}
                  >
                    {product.stock} {t("items")}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>{t("stockValue2")}</Text>
                  <Text style={styles.detailValue}>
                    {formatMoney(product.salePrice * product.stock)}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: { fontSize: 24, fontWeight: "700", color: theme.textPrimary },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  filterToggle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.border,
  },
  filterToggleActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    height: 46,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.medium,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: theme.textPrimary,
    includeFontPadding: false,
  },
  filtersPanel: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    borderWidth: 1,
    borderColor: theme.border,
  },
  filterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  filterTitle: { fontSize: 14, fontWeight: "700", color: theme.textPrimary },
  resetText: { fontSize: 12, fontWeight: "600", color: theme.error },
  filterLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.textSecondary,
    marginBottom: 6,
  },
  summaryRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    padding: 12,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.medium,
    borderWidth: 1,
    borderColor: theme.border,
  },
  summaryLabel: { fontSize: 11, color: theme.textSecondary, fontWeight: "500" },
  summaryValue: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.textPrimary,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  chipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: theme.textSecondary },
  chipTextActive: { color: "#FFF" },
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyText: { fontSize: 15, color: theme.textSecondary },
  productCard: {
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    padding: 16,
    marginBottom: 10,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 1 },
    }),
  },
  productHeader: { flexDirection: "row", justifyContent: "space-between" },
  productName: { fontSize: 15, fontWeight: "700", color: theme.textPrimary },
  brandText: {
    fontSize: 13,
    fontWeight: "500",
    color: theme.primary,
    marginTop: 2,
  },
  tagRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  tag: {
    backgroundColor: theme.primary + "15",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: { fontSize: 11, fontWeight: "600", color: theme.primary },
  unitText: { fontSize: 12, color: theme.textSecondary },
  actionBtns: { flexDirection: "row", gap: 4 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: theme.background,
    alignItems: "center",
    justifyContent: "center",
  },
  productDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 12,
    gap: 0,
  },
  detailItem: { width: "50%", marginBottom: 8 },
  detailLabel: { fontSize: 11, color: theme.textSecondary, fontWeight: "500" },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.textPrimary,
    marginTop: 2,
  },
});
