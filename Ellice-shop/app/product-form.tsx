import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { theme } from "@/constants/theme";
import { config } from "@/constants/config";
import { useApp } from "@/contexts/AppContext";
import { useAlert } from "@/template";

export default function ProductFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const {
    t,
    lang,
    products,
    categories,
    brands,
    addProduct,
    updateProduct,
    getCategoryName,
    getUnitName,
  } = useApp();
  const { showAlert } = useAlert();

  const isEdit = Boolean(params.id);
  const existing = isEdit ? products.find((p) => p.id === params.id) : null;

  const [name, setName] = useState(existing?.name || "");
  const [brand, setBrand] = useState(existing?.brand || "");
  const [categoryId, setCategoryId] = useState(
    existing?.categoryId || categories[0]?.id || "",
  );
  const [unitId, setUnitId] = useState(existing?.unitId || "pcs");
  const [unitValue, setUnitValue] = useState(existing?.unitValue || "");
  const [purchasePrice, setPurchasePrice] = useState(
    existing ? String(existing.purchasePrice) : "",
  );
  const [salePrice, setSalePrice] = useState(
    existing ? String(existing.salePrice) : "",
  );
  const [stock, setStock] = useState(existing ? String(existing.stock) : "0");
  const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);

  const filteredBrands = brand.trim()
    ? brands.filter(
        (b) => b.toLowerCase().includes(brand.toLowerCase()) && b !== brand,
      )
    : brands;

  const handleSave = () => {
    if (!name.trim() || !purchasePrice || !salePrice) {
      showAlert(t("error"), t("fillAllFields"));
      return;
    }

    const data = {
      name: name.trim(),
      brand: brand.trim(),
      categoryId,
      unitId,
      unitValue: unitValue.trim(),
      purchasePrice: Number(purchasePrice),
      salePrice: Number(salePrice),
      stock: Number(stock) || 0,
      currency: "UZS",
    };

    if (isEdit && params.id) {
      updateProduct(params.id, data);
    } else {
      addProduct(data);
    }

    showAlert(t("success"), t("saved"));
    router.back();
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="close" size={22} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.title}>
          {isEdit ? t("editProduct") : t("addProduct")}
        </Text>
        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>{t("save")}</Text>
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Name */}
        <Text style={styles.label}>{t("name")} *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder={t("name")}
          placeholderTextColor={theme.textSecondary}
        />

        {/* Brand */}
        <Text style={styles.label}>{t("brand")}</Text>
        <TextInput
          style={styles.input}
          value={brand}
          onChangeText={(v) => {
            setBrand(v);
            setShowBrandSuggestions(true);
          }}
          onFocus={() => setShowBrandSuggestions(true)}
          placeholder={t("brand")}
          placeholderTextColor={theme.textSecondary}
        />
        {showBrandSuggestions && filteredBrands.length > 0 && (
          <View style={styles.suggestionsBox}>
            {filteredBrands.slice(0, 6).map((b) => (
              <Pressable
                key={b}
                style={styles.suggestionItem}
                onPress={() => {
                  setBrand(b);
                  setShowBrandSuggestions(false);
                }}
              >
                <Text style={styles.suggestionText}>{b}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Category */}
        <Text style={styles.label}>{t("category")}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 16 }}
          contentContainerStyle={{ gap: 8 }}
        >
          {categories.map((cat) => (
            <Pressable
              key={cat.id}
              style={[
                styles.optChip,
                categoryId === cat.id && styles.optChipActive,
              ]}
              onPress={() => setCategoryId(cat.id)}
            >
              <Text
                style={[
                  styles.optChipText,
                  categoryId === cat.id && styles.optChipTextActive,
                ]}
              >
                {getCategoryName(cat.id)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Unit + Volume */}
        <Text style={styles.label}>{t("unit")}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 8 }}
          contentContainerStyle={{ gap: 8 }}
        >
          {config.units.map((u) => (
            <Pressable
              key={u.id}
              style={[styles.optChip, unitId === u.id && styles.optChipActive]}
              onPress={() => setUnitId(u.id)}
            >
              <Text
                style={[
                  styles.optChipText,
                  unitId === u.id && styles.optChipTextActive,
                ]}
              >
                {lang === "ru" ? u.name_ru : u.name_uz}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Unit Value (volume/size) */}
        <Text style={styles.label}>{t("unitValue")}</Text>
        <View style={styles.unitValueRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            value={unitValue}
            onChangeText={setUnitValue}
            keyboardType="numeric"
            placeholder={t("unitValuePlaceholder")}
            placeholderTextColor={theme.textSecondary}
          />
          <View style={styles.unitBadge}>
            <Text style={styles.unitBadgeText}>{getUnitName(unitId)}</Text>
          </View>
        </View>
        {unitValue ? (
          <Text style={styles.unitPreview}>
            {unitValue} {getUnitName(unitId)}
          </Text>
        ) : null}
        <View style={{ height: 12 }} />

        {/* Prices */}
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{t("purchasePrice")} *</Text>
            <TextInput
              style={styles.input}
              value={purchasePrice}
              onChangeText={setPurchasePrice}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{t("salePrice")} *</Text>
            <TextInput
              style={styles.input}
              value={salePrice}
              onChangeText={setSalePrice}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
        </View>

        {/* Stock */}
        <Text style={styles.label}>{t("stock")}</Text>
        <TextInput
          style={styles.input}
          value={stock}
          onChangeText={setStock}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={theme.textSecondary}
        />

        {/* Margin Info */}
        {purchasePrice &&
        salePrice &&
        Number(salePrice) > Number(purchasePrice) ? (
          <View style={styles.marginInfo}>
            <MaterialIcons name="info" size={16} color={theme.success} />
            <Text style={styles.marginText}>
              {t("profit")}:{" "}
              {(
                ((Number(salePrice) - Number(purchasePrice)) /
                  Number(purchasePrice)) *
                100
              ).toFixed(1)}
              %
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.surface,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.background,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 17, fontWeight: "700", color: theme.textPrimary },
  saveBtn: {
    backgroundColor: theme.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: theme.radius.full,
  },
  saveBtnText: { color: "#FFF", fontSize: 14, fontWeight: "700" },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.textSecondary,
    marginBottom: 6,
    marginTop: 4,
  },
  input: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius.medium,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: theme.textPrimary,
    marginBottom: 12,
    includeFontPadding: false,
  },
  suggestionsBox: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius.medium,
    marginTop: -8,
    marginBottom: 12,
    overflow: "hidden",
  },
  suggestionItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  suggestionText: { fontSize: 14, fontWeight: "500", color: theme.textPrimary },
  row: { flexDirection: "row", gap: 12 },
  optChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  optChipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  optChipText: { fontSize: 13, fontWeight: "600", color: theme.textSecondary },
  optChipTextActive: { color: "#FFF" },
  marginInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    marginTop: 8,
    backgroundColor: theme.successLight,
    borderRadius: theme.radius.medium,
  },
  marginText: { fontSize: 13, fontWeight: "600", color: theme.success },
  unitValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  unitBadge: {
    backgroundColor: theme.primary + "18",
    paddingHorizontal: 14,
    height: 48,
    borderRadius: theme.radius.medium,
    alignItems: "center",
    justifyContent: "center",
  },
  unitBadgeText: { fontSize: 14, fontWeight: "700", color: theme.primary },
  unitPreview: {
    fontSize: 12,
    fontWeight: "500",
    color: theme.success,
    marginTop: 4,
    marginLeft: 2,
  },
});
