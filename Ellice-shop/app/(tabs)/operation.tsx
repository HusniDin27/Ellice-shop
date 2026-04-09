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

export default function OperationsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, transactions, formatMoney } = useApp();
  const [activeTab, setActiveTab] = useState<"all" | "incoming" | "outgoing">(
    "all",
  );
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<
    "all" | "today" | "week" | "month"
  >("all");
  const [paymentFilter, setPaymentFilter] = useState<
    "all" | "cash" | "card" | "credit"
  >("all");

  const filtered = useMemo(() => {
    let list = transactions;
    if (activeTab === "incoming")
      list = list.filter((tx) => tx.type.startsWith("incoming"));
    if (activeTab === "outgoing")
      list = list.filter((tx) => tx.type.startsWith("outgoing"));

    if (paymentFilter !== "all") {
      list = list.filter((tx) => tx.paymentMethod === paymentFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (tx) =>
          tx.counterpartyName.toLowerCase().includes(q) ||
          tx.items.some((i) => i.productName.toLowerCase().includes(q)),
      );
    }

    if (dateFilter !== "all") {
      const now = new Date();
      const today = now.toISOString().split("T")[0];
      if (dateFilter === "today") {
        list = list.filter((tx) => tx.date === today);
      } else if (dateFilter === "week") {
        const weekAgo = new Date(now.getTime() - 7 * 86400000)
          .toISOString()
          .split("T")[0];
        list = list.filter((tx) => tx.date >= weekAgo);
      } else if (dateFilter === "month") {
        const monthAgo = new Date(now.getTime() - 30 * 86400000)
          .toISOString()
          .split("T")[0];
        list = list.filter((tx) => tx.date >= monthAgo);
      }
    }
    return list;
  }, [transactions, activeTab, search, dateFilter, paymentFilter]);

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "incoming_supplier":
        return t("incomingFromSupplier");
      case "incoming_return":
        return t("returnFromClient");
      case "outgoing_sale":
        return t("saleToClient");
      case "outgoing_return":
        return t("returnToSupplier");
      default:
        return type;
    }
  };

  const getPaymentLabel = (method: string) => {
    switch (method) {
      case "cash":
        return t("paymentCash");
      case "card":
        return t("paymentCard");
      case "credit":
        return t("paymentCredit");
      default:
        return method;
    }
  };

  const getPaymentIcon = (method: string): any => {
    switch (method) {
      case "cash":
        return "payments";
      case "card":
        return "credit-card";
      case "credit":
        return "schedule";
      default:
        return "payments";
    }
  };

  const getTypeColor = (type: string) =>
    type.startsWith("incoming") ? theme.success : theme.error;
  const getTypeIcon = (type: string): any =>
    type.startsWith("incoming") ? "arrow-downward" : "arrow-upward";

  const tabs = [
    { id: "all" as const, label: t("all") },
    { id: "incoming" as const, label: t("incoming") },
    { id: "outgoing" as const, label: t("outgoing") },
  ];

  const dateFilters = [
    { id: "all" as const, label: t("all") },
    { id: "today" as const, label: t("today") },
    { id: "week" as const, label: t("thisWeek") },
    { id: "month" as const, label: t("thisMonth") },
  ];

  const paymentFilters = [
    { id: "all" as const, label: t("allPayments") },
    { id: "cash" as const, label: t("cash"), icon: "payments" },
    { id: "card" as const, label: t("card"), icon: "credit-card" },
    { id: "credit" as const, label: t("credit"), icon: "schedule" },
  ];

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t("operations")}</Text>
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

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <Pressable
          style={[styles.actionBtn, { backgroundColor: theme.successLight }]}
          onPress={() =>
            router.push({
              pathname: "/transaction-form",
              params: { direction: "incoming" },
            })
          }
        >
          <View style={[styles.actionIcon, { backgroundColor: theme.success }]}>
            <MaterialIcons name="arrow-downward" size={20} color="#FFF" />
          </View>
          <Text style={[styles.actionText, { color: theme.success }]}>
            {t("addIncoming")}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.actionBtn, { backgroundColor: theme.errorLight }]}
          onPress={() =>
            router.push({
              pathname: "/transaction-form",
              params: { direction: "outgoing" },
            })
          }
        >
          <View style={[styles.actionIcon, { backgroundColor: theme.error }]}>
            <MaterialIcons name="arrow-upward" size={20} color="#FFF" />
          </View>
          <Text style={[styles.actionText, { color: theme.error }]}>
            {t("addOutgoing")}
          </Text>
        </Pressable>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.id && styles.tabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Date filter */}
      <View style={{ height: 36, marginBottom: 6 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 6 }}
        >
          {dateFilters.map((df) => (
            <Pressable
              key={df.id}
              style={[
                styles.dateChip,
                dateFilter === df.id && styles.dateChipActive,
              ]}
              onPress={() => setDateFilter(df.id)}
            >
              <Text
                style={[
                  styles.dateChipText,
                  dateFilter === df.id && styles.dateChipTextActive,
                ]}
              >
                {df.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Payment method filter */}
      <View style={{ height: 36, marginBottom: 8 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 6 }}
        >
          {paymentFilters.map((pf) => (
            <Pressable
              key={pf.id}
              style={[
                styles.dateChip,
                paymentFilter === pf.id && styles.paymentChipActive,
              ]}
              onPress={() => setPaymentFilter(pf.id)}
            >
              <Text
                style={[
                  styles.dateChipText,
                  paymentFilter === pf.id && styles.paymentChipTextActive,
                ]}
              >
                {pf.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Transactions List */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <MaterialIcons name="receipt-long" size={48} color={theme.border} />
            <Text style={styles.emptyText}>{t("noData")}</Text>
          </View>
        ) : (
          filtered.map((txn) => (
            <View key={txn.id} style={styles.txnCard}>
              <View style={styles.txnHeader}>
                <View
                  style={[
                    styles.txnIcon,
                    { backgroundColor: getTypeColor(txn.type) + "18" },
                  ]}
                >
                  <MaterialIcons
                    name={getTypeIcon(txn.type)}
                    size={20}
                    color={getTypeColor(txn.type)}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txnType}>{getTypeLabel(txn.type)}</Text>
                  <Text style={styles.txnParty}>{txn.counterpartyName}</Text>
                  <View style={styles.paymentTag}>
                    <MaterialIcons
                      name={getPaymentIcon(txn.paymentMethod)}
                      size={12}
                      color={
                        txn.paymentMethod === "credit"
                          ? "#F57C00"
                          : theme.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.paymentTagText,
                        txn.paymentMethod === "credit" && {
                          color: "#F57C00",
                          fontWeight: "700",
                        },
                      ]}
                    >
                      {getPaymentLabel(txn.paymentMethod)}
                    </Text>
                  </View>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={[styles.txnTotal, { color: getTypeColor(txn.type) }]}
                  >
                    {txn.type.startsWith("incoming") ? "+" : "-"}
                    {formatMoney(txn.total)}
                  </Text>
                  <Text style={styles.txnDate}>{txn.date}</Text>
                </View>
              </View>
              <View style={styles.txnItems}>
                {txn.items.map((item, idx) => (
                  <View key={idx} style={styles.txnItemRow}>
                    <Text style={styles.txnItemName} numberOfLines={1}>
                      {item.productName}
                    </Text>
                    <Text style={styles.txnItemQty}>
                      {item.quantity} x {formatMoney(item.price)}
                    </Text>
                  </View>
                ))}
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
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: "700", color: theme.textPrimary },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 12,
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
  actionRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: theme.radius.large,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: { fontSize: 13, fontWeight: "700" },
  tabRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: theme.backgroundSecondary,
    borderRadius: theme.radius.medium,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: theme.radius.small,
  },
  tabActive: { backgroundColor: theme.surface },
  tabText: { fontSize: 13, fontWeight: "600", color: theme.textSecondary },
  tabTextActive: { color: theme.primary },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  dateChipActive: {
    backgroundColor: theme.primary + "15",
    borderColor: theme.primary,
  },
  dateChipText: { fontSize: 12, fontWeight: "600", color: theme.textSecondary },
  dateChipTextActive: { color: theme.primary },
  paymentChipActive: { backgroundColor: "#FFF3E0", borderColor: "#F57C00" },
  paymentChipTextActive: { color: "#F57C00" },
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyText: { fontSize: 15, color: theme.textSecondary },
  txnCard: {
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    padding: 14,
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
  txnHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  txnIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  txnType: { fontSize: 13, fontWeight: "700", color: theme.textPrimary },
  txnParty: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  paymentTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 3,
  },
  paymentTagText: {
    fontSize: 11,
    color: theme.textSecondary,
    fontWeight: "500",
  },
  txnTotal: { fontSize: 14, fontWeight: "700" },
  txnDate: { fontSize: 11, color: theme.textSecondary, marginTop: 2 },
  txnItems: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    gap: 4,
  },
  txnItemRow: { flexDirection: "row", justifyContent: "space-between" },
  txnItemName: {
    fontSize: 12,
    color: theme.textSecondary,
    flex: 1,
    marginRight: 8,
  },
  txnItemQty: { fontSize: 12, color: theme.textPrimary, fontWeight: "500" },
});
