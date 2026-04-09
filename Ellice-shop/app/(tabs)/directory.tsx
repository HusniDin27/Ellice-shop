import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  Platform,
  Modal,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { theme } from "@/constants/theme";
import { useApp } from "@/contexts/AppContext";
import { useAlert } from "@/template";

export default function DirectoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    t,
    products,
    suppliers,
    clients,
    categories,
    brands,
    addBrand,
    deleteBrand,
    getCategoryName,
    getUnitName,
    formatMoney,
  } = useApp();
  const { showAlert } = useAlert();
  const [search, setSearch] = useState("");
  const [activeBrand, setActiveBrand] = useState("all");
  const [showBrandModal, setShowBrandModal] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");

  const groupedProducts = useMemo(() => {
    let list = products;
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
    return categories
      .map((cat) => ({
        ...cat,
        products: list.filter((p) => p.categoryId === cat.id),
      }))
      .filter((group) => group.products.length > 0);
  }, [products, categories, search, activeBrand]);

  const handleAddBrand = () => {
    if (!newBrandName.trim()) return;
    const success = addBrand(newBrandName.trim());
    if (success) {
      showAlert(t("success"), t("brandAdded"));
      setNewBrandName("");
    } else {
      showAlert(t("error"), t("brandExists"));
    }
  };

  const handleDeleteBrand = (brandName: string) => {
    const productsWithBrand = products.filter((p) => p.brand === brandName);
    if (productsWithBrand.length > 0) {
      showAlert(
        t("error"),
        `${brandName}: ${productsWithBrand.length} ${t("products").toLowerCase()}`,
      );
      return;
    }
    showAlert(t("deleteBrand"), `${brandName}?`, [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("delete"),
        style: "destructive",
        onPress: () => {
          deleteBrand(brandName);
          if (activeBrand === brandName) setActiveBrand("all");
        },
      },
    ]);
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t("tabDirectory")}</Text>
        </View>

        {/* Search */}
        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={20} color={theme.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder={t("search")}
            placeholderTextColor={theme.textSecondary}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch("")}>
              <MaterialIcons
                name="close"
                size={18}
                color={theme.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>

        {/* Brand filter row with manage button */}
        <View style={styles.brandRow}>
          <View style={{ flex: 1, height: 38 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingLeft: 16,
                gap: 6,
                paddingRight: 8,
              }}
            >
              <Pressable
                style={[
                  styles.chip,
                  activeBrand === "all" && styles.chipActive,
                ]}
                onPress={() => setActiveBrand("all")}
              >
                <Text
                  style={[
                    styles.chipText,
                    activeBrand === "all" && styles.chipTextActive,
                  ]}
                >
                  {t("allBrands")}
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
          <Pressable
            style={styles.manageBrandsBtn}
            onPress={() => setShowBrandModal(true)}
          >
            <MaterialIcons name="edit" size={16} color={theme.primary} />
          </Pressable>
        </View>

        {/* Quick Links */}
        <View style={styles.quickLinks}>
          <Pressable
            style={styles.quickLink}
            onPress={() => router.push("/suppliers")}
          >
            <View
              style={[styles.qlIcon, { backgroundColor: theme.warningLight }]}
            >
              <MaterialIcons
                name="local-shipping"
                size={24}
                color={theme.warning}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.qlTitle}>{t("suppliers")}</Text>
              <Text style={styles.qlCount}>{suppliers.length}</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={22}
              color={theme.textSecondary}
            />
          </Pressable>
          <Pressable
            style={styles.quickLink}
            onPress={() => router.push("/clients")}
          >
            <View style={[styles.qlIcon, { backgroundColor: theme.infoLight }]}>
              <MaterialIcons name="people" size={24} color={theme.info} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.qlTitle}>{t("clients")}</Text>
              <Text style={styles.qlCount}>{clients.length}</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={22}
              color={theme.textSecondary}
            />
          </Pressable>
        </View>

        {/* Brands Section */}
        <View style={styles.sectionHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <MaterialIcons name="loyalty" size={20} color={theme.primary} />
            <Text style={styles.sectionTitle}>{t("brands")}</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{brands.length}</Text>
            </View>
          </View>
          <Pressable
            style={styles.addCatBtn}
            onPress={() => setShowBrandModal(true)}
          >
            <MaterialIcons name="add" size={18} color={theme.primary} />
            <Text style={styles.addCatText}>{t("addBrand")}</Text>
          </Pressable>
        </View>

        <View style={styles.brandsGrid}>
          {brands.map((b) => {
            const count = products.filter((p) => p.brand === b).length;
            return (
              <View key={b} style={styles.brandCard}>
                <View style={styles.brandIcon}>
                  <Text style={styles.brandIconText}>{b.charAt(0)}</Text>
                </View>
                <Text style={styles.brandCardName} numberOfLines={1}>
                  {b}
                </Text>
                <Text style={styles.brandCardCount}>
                  {count} {t("products").toLowerCase()}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Products by Category */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t("byCategory")}</Text>
          <Pressable
            style={styles.addCatBtn}
            onPress={() => router.push("/product-form")}
          >
            <MaterialIcons name="add" size={18} color={theme.primary} />
            <Text style={styles.addCatText}>{t("addProduct")}</Text>
          </Pressable>
        </View>

        {groupedProducts.map((group) => (
          <View key={group.id} style={styles.categoryGroup}>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryName}>
                {getCategoryName(group.id)}
              </Text>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>
                  {group.products.length}
                </Text>
              </View>
            </View>
            {group.products.map((product) => (
              <Pressable
                key={product.id}
                style={styles.productRow}
                onPress={() =>
                  router.push({
                    pathname: "/product-form",
                    params: { id: product.id },
                  })
                }
              >
                <View style={styles.productDot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>{product.name}</Text>
                  {product.brand ? (
                    <Text style={styles.productBrand}>{product.brand}</Text>
                  ) : null}
                  <Text style={styles.productVolume}>
                    {product.unitValue
                      ? `${product.unitValue} ${getUnitName(product.unitId)}`
                      : getUnitName(product.unitId)}
                  </Text>
                  <Text style={styles.productStock}>
                    {product.stock} {t("items")}
                  </Text>
                </View>
                <Text style={styles.productPrice}>
                  {formatMoney(product.salePrice)}
                </Text>
              </Pressable>
            ))}
          </View>
        ))}

        {groupedProducts.length === 0 && (
          <View style={styles.empty}>
            <MaterialIcons name="category" size={48} color={theme.border} />
            <Text style={styles.emptyText}>{t("noData")}</Text>
          </View>
        )}
      </ScrollView>

      {/* Brand Management Modal */}
      <Modal visible={showBrandModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { paddingBottom: insets.bottom + 16 }]}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t("manageBrands")}</Text>
              <Pressable
                style={styles.modalClose}
                onPress={() => setShowBrandModal(false)}
              >
                <MaterialIcons
                  name="close"
                  size={22}
                  color={theme.textPrimary}
                />
              </Pressable>
            </View>

            {/* Add Brand Input */}
            <View style={styles.addBrandRow}>
              <TextInput
                style={styles.addBrandInput}
                value={newBrandName}
                onChangeText={setNewBrandName}
                placeholder={t("brandName")}
                placeholderTextColor={theme.textSecondary}
              />
              <Pressable
                style={[
                  styles.addBrandBtn,
                  !newBrandName.trim() && { opacity: 0.5 },
                ]}
                onPress={handleAddBrand}
                disabled={!newBrandName.trim()}
              >
                <MaterialIcons name="add" size={20} color="#FFF" />
                <Text style={styles.addBrandBtnText}>{t("add")}</Text>
              </Pressable>
            </View>

            {/* Brand List */}
            <ScrollView
              style={{ flex: 1 }}
              showsVerticalScrollIndicator={false}
            >
              {brands.map((b, idx) => {
                const count = products.filter((p) => p.brand === b).length;
                return (
                  <View
                    key={b}
                    style={[
                      styles.brandListItem,
                      idx < brands.length - 1 && styles.brandListItemBorder,
                    ]}
                  >
                    <View style={styles.brandListIcon}>
                      <Text style={styles.brandListIconText}>
                        {b.charAt(0)}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.brandListName}>{b}</Text>
                      <Text style={styles.brandListCount}>
                        {count} {t("products").toLowerCase()}
                      </Text>
                    </View>
                    <Pressable
                      style={styles.brandDeleteBtn}
                      onPress={() => handleDeleteBrand(b)}
                    >
                      <MaterialIcons
                        name="delete-outline"
                        size={18}
                        color={theme.error}
                      />
                    </Pressable>
                  </View>
                );
              })}
              {brands.length === 0 ? (
                <View style={styles.empty}>
                  <MaterialIcons
                    name="loyalty"
                    size={40}
                    color={theme.border}
                  />
                  <Text style={styles.emptyText}>{t("noData")}</Text>
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: "700", color: theme.textPrimary },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    height: 44,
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
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  chipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  chipText: { fontSize: 12, fontWeight: "600", color: theme.textSecondary },
  chipTextActive: { color: "#FFF" },
  manageBrandsBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.primary + "15",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  quickLinks: { paddingHorizontal: 16, gap: 10, marginBottom: 8 },
  quickLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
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
  qlIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  qlTitle: { fontSize: 16, fontWeight: "700", color: theme.textPrimary },
  qlCount: { fontSize: 13, color: theme.textSecondary, marginTop: 2 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: theme.textPrimary },
  countBadge: {
    backgroundColor: theme.primary + "20",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: { fontSize: 12, fontWeight: "700", color: theme.primary },
  addCatBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  addCatText: { fontSize: 13, color: theme.primary, fontWeight: "600" },
  brandsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 4,
  },
  brandCard: {
    width: "30%",
    flexGrow: 1,
    minWidth: 100,
    maxWidth: 140,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    padding: 12,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 1 },
    }),
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.primary + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  brandIconText: { fontSize: 18, fontWeight: "700", color: theme.primary },
  brandCardName: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.textPrimary,
    textAlign: "center",
  },
  brandCardCount: { fontSize: 11, color: theme.textSecondary, marginTop: 2 },
  categoryGroup: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    overflow: "hidden",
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
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    backgroundColor: theme.primary + "08",
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  categoryName: { fontSize: 14, fontWeight: "700", color: theme.primary },
  categoryBadge: {
    backgroundColor: theme.primary + "20",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  categoryBadgeText: { fontSize: 12, fontWeight: "700", color: theme.primary },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  productDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.primary,
  },
  productName: { fontSize: 14, fontWeight: "600", color: theme.textPrimary },
  productBrand: {
    fontSize: 12,
    fontWeight: "500",
    color: theme.primary,
    marginTop: 1,
  },
  productVolume: {
    fontSize: 11,
    fontWeight: "500",
    color: theme.textSecondary,
    marginTop: 1,
  },
  productStock: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  productPrice: { fontSize: 14, fontWeight: "700", color: theme.textPrimary },
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyText: { fontSize: 15, color: theme.textSecondary },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: theme.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", color: theme.textPrimary },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  addBrandRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  addBrandInput: {
    flex: 1,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius.medium,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: theme.textPrimary,
    includeFontPadding: false,
  },
  addBrandBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.primary,
    paddingHorizontal: 16,
    borderRadius: theme.radius.medium,
    height: 48,
    justifyContent: "center",
  },
  addBrandBtnText: { color: "#FFF", fontSize: 14, fontWeight: "700" },
  brandListItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  brandListItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  brandListIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: theme.primary + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  brandListIconText: { fontSize: 18, fontWeight: "700", color: theme.primary },
  brandListName: { fontSize: 15, fontWeight: "600", color: theme.textPrimary },
  brandListCount: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  brandDeleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.errorLight,
    alignItems: "center",
    justifyContent: "center",
  },
});
