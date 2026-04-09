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

export default function SuppliersScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, suppliers, formatMoney, deleteSupplier } = useApp();
  const [search, setSearch] = useState("");
  const [balanceFilter, setBalanceFilter] = useState<
    "all" | "positive" | "negative" | "zero"
  >("all");

  const filtered = useMemo(() => {
    let list = suppliers;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) => s.name.toLowerCase().includes(q) || s.phone.includes(q),
      );
    }
    if (balanceFilter === "positive") list = list.filter((s) => s.balance > 0);
    if (balanceFilter === "negative") list = list.filter((s) => s.balance < 0);
    if (balanceFilter === "zero") list = list.filter((s) => s.balance === 0);
    return list;
  }, [suppliers, search, balanceFilter]);

  const balanceOptions = [
    { id: "all" as const, label: t("all") },
    { id: "positive" as const, label: t("balancePositive") },
    { id: "negative" as const, label: t("balanceNegative") },
    { id: "zero" as const, label: t("balanceZero") },
  ];

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons
            name="arrow-back"
            size={22}
            color={theme.textPrimary}
          />
        </Pressable>
        <Text style={styles.title}>{t("suppliers")}</Text>
        <Pressable
          style={styles.addBtn}
          onPress={() => router.push("/supplier-form")}
        >
          <MaterialIcons name="add" size={22} color="#FFF" />
        </Pressable>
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
            <MaterialIcons name="close" size={18} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      {/* Balance filter */}
      <View style={{ height: 38, marginBottom: 8 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 6 }}
        >
          {balanceOptions.map((opt) => (
            <Pressable
              key={opt.id}
              style={[
                styles.chip,
                balanceFilter === opt.id && styles.chipActive,
              ]}
              onPress={() => setBalanceFilter(opt.id)}
            >
              <Text
                style={[
                  styles.chipText,
                  balanceFilter === opt.id && styles.chipTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <MaterialIcons
              name="local-shipping"
              size={48}
              color={theme.border}
            />
            <Text style={styles.emptyText}>{t("noData")}</Text>
          </View>
        ) : (
          filtered.map((supplier) => (
            <View key={supplier.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {supplier.name.charAt(0)}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{supplier.name}</Text>
                  <Text style={styles.phone}>{supplier.phone}</Text>
                </View>
                <View style={styles.actions}>
                  <Pressable
                    style={styles.actionBtn}
                    onPress={() =>
                      router.push({
                        pathname: "/supplier-form",
                        params: { id: supplier.id },
                      })
                    }
                  >
                    <MaterialIcons
                      name="edit"
                      size={16}
                      color={theme.primary}
                    />
                  </Pressable>
                  <Pressable
                    style={styles.actionBtn}
                    onPress={() => deleteSupplier(supplier.id)}
                  >
                    <MaterialIcons
                      name="delete-outline"
                      size={16}
                      color={theme.error}
                    />
                  </Pressable>
                </View>
              </View>
              <View style={styles.cardDetails}>
                <View style={styles.detailRow}>
                  <MaterialIcons
                    name="location-on"
                    size={14}
                    color={theme.textSecondary}
                  />
                  <Text style={styles.detailText}>
                    {supplier.address || "-"}
                  </Text>
                </View>
                <View style={styles.balanceRow}>
                  <Text style={styles.balanceLabel}>{t("balance")}:</Text>
                  <Text
                    style={[
                      styles.balanceValue,
                      {
                        color:
                          supplier.balance >= 0 ? theme.success : theme.error,
                      },
                    ]}
                  >
                    {formatMoney(supplier.balance)}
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
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 20, fontWeight: "700", color: theme.textPrimary },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },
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
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyText: { fontSize: 15, color: theme.textSecondary },
  card: {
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
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: theme.primary + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 18, fontWeight: "700", color: theme.primary },
  name: { fontSize: 15, fontWeight: "700", color: theme.textPrimary },
  phone: { fontSize: 13, color: theme.textSecondary, marginTop: 2 },
  actions: { flexDirection: "row", gap: 4 },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: theme.background,
    alignItems: "center",
    justifyContent: "center",
  },
  cardDetails: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  detailText: { fontSize: 13, color: theme.textSecondary },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  balanceLabel: { fontSize: 13, color: theme.textSecondary, fontWeight: "500" },
  balanceValue: { fontSize: 16, fontWeight: "700" },
});
