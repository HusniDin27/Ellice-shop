import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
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

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    t,
    formatMoney,
    products,
    clients,
    suppliers,
    transactions,
    totalStockValue,
    totalRevenue,
    totalExpenses,
    lowStockProducts,
    ourDebt,
    theyOweUs,
  } = useApp();

  const profit = totalRevenue - totalExpenses;
  const recentTxns = transactions.slice(0, 5);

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

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brandName}>ELLICE-SHOP</Text>
            <Text style={styles.subtitle}>{t("dashboard")}</Text>
          </View>
          <Pressable
            onPress={() => router.push("/settings")}
            style={styles.settingsBtn}
          >
            <MaterialIcons
              name="settings"
              size={24}
              color={theme.textPrimary}
            />
          </Pressable>
        </View>

        {/* Stats Cards Row 1 — Revenue & Expense */}
        <View style={styles.statsRow}>
          <Pressable
            style={[styles.statCard, { backgroundColor: theme.successLight }]}
            onPress={() =>
              router.push({ pathname: "/reports", params: { type: "revenue" } })
            }
          >
            <View style={[styles.statIcon, { backgroundColor: theme.success }]}>
              <MaterialIcons name="trending-up" size={20} color="#FFF" />
            </View>
            <Text style={styles.statLabel}>{t("totalRevenue")}</Text>
            <Text style={[styles.statValue, { color: theme.success }]}>
              {formatMoney(totalRevenue)}
            </Text>
            <View style={styles.tapHint}>
              <MaterialIcons
                name="chevron-right"
                size={14}
                color={theme.success}
              />
            </View>
          </Pressable>
          <Pressable
            style={[styles.statCard, { backgroundColor: theme.errorLight }]}
            onPress={() =>
              router.push({ pathname: "/reports", params: { type: "expense" } })
            }
          >
            <View style={[styles.statIcon, { backgroundColor: theme.error }]}>
              <MaterialIcons name="trending-down" size={20} color="#FFF" />
            </View>
            <Text style={styles.statLabel}>{t("totalExpense")}</Text>
            <Text style={[styles.statValue, { color: theme.error }]}>
              {formatMoney(totalExpenses)}
            </Text>
            <View style={styles.tapHint}>
              <MaterialIcons
                name="chevron-right"
                size={14}
                color={theme.error}
              />
            </View>
          </Pressable>
        </View>

        {/* Stats Cards Row 2 — Profit & Stock */}
        <View style={styles.statsRow}>
          <Pressable
            style={[styles.statCard, { backgroundColor: "#F0EEFF" }]}
            onPress={() =>
              router.push({ pathname: "/reports", params: { type: "profit" } })
            }
          >
            <View style={[styles.statIcon, { backgroundColor: theme.primary }]}>
              <MaterialIcons
                name="account-balance-wallet"
                size={20}
                color="#FFF"
              />
            </View>
            <Text style={styles.statLabel}>{t("profit")}</Text>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {formatMoney(profit)}
            </Text>
            <View style={styles.tapHint}>
              <MaterialIcons
                name="chevron-right"
                size={14}
                color={theme.primary}
              />
            </View>
          </Pressable>
          <Pressable
            style={[styles.statCard, { backgroundColor: theme.infoLight }]}
            onPress={() =>
              router.push({ pathname: "/reports", params: { type: "stock" } })
            }
          >
            <View style={[styles.statIcon, { backgroundColor: theme.info }]}>
              <MaterialIcons name="inventory" size={20} color="#FFF" />
            </View>
            <Text style={styles.statLabel}>{t("stockValue")}</Text>
            <Text style={[styles.statValue, { color: theme.info }]}>
              {formatMoney(totalStockValue)}
            </Text>
            <View style={styles.tapHint}>
              <MaterialIcons
                name="chevron-right"
                size={14}
                color={theme.info}
              />
            </View>
          </Pressable>
        </View>

        {/* Debt Cards Row */}
        <View style={styles.statsRow}>
          <Pressable
            style={[styles.statCard, { backgroundColor: "#FFF3E0" }]}
            onPress={() =>
              router.push({
                pathname: "/reports",
                params: { type: "our_debt" },
              })
            }
          >
            <View style={[styles.statIcon, { backgroundColor: "#F57C00" }]}>
              <MaterialIcons name="arrow-upward" size={20} color="#FFF" />
            </View>
            <Text style={styles.statLabel}>{t("ourDebt")}</Text>
            <Text style={[styles.statValue, { color: "#F57C00" }]}>
              {formatMoney(ourDebt)}
            </Text>
            <View style={styles.tapHint}>
              <MaterialIcons name="chevron-right" size={14} color="#F57C00" />
            </View>
          </Pressable>
          <Pressable
            style={[styles.statCard, { backgroundColor: "#E8F5E9" }]}
            onPress={() =>
              router.push({
                pathname: "/reports",
                params: { type: "they_owe" },
              })
            }
          >
            <View style={[styles.statIcon, { backgroundColor: "#388E3C" }]}>
              <MaterialIcons name="arrow-downward" size={20} color="#FFF" />
            </View>
            <Text style={styles.statLabel}>{t("theyOweUs")}</Text>
            <Text style={[styles.statValue, { color: "#388E3C" }]}>
              {formatMoney(theyOweUs)}
            </Text>
            <View style={styles.tapHint}>
              <MaterialIcons name="chevron-right" size={14} color="#388E3C" />
            </View>
          </Pressable>
        </View>

        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <Pressable
            style={styles.quickStatItem}
            onPress={() => router.push("/(tabs)/warehouse")}
          >
            <View style={[styles.quickIcon, { backgroundColor: "#F0EEFF" }]}>
              <MaterialIcons
                name="inventory-2"
                size={22}
                color={theme.primary}
              />
            </View>
            <Text style={styles.quickNumber}>{products.length}</Text>
            <Text style={styles.quickLabel}>{t("totalProducts")}</Text>
          </Pressable>
          <Pressable
            style={styles.quickStatItem}
            onPress={() => router.push("/clients")}
          >
            <View
              style={[styles.quickIcon, { backgroundColor: theme.infoLight }]}
            >
              <MaterialIcons name="people" size={22} color={theme.info} />
            </View>
            <Text style={styles.quickNumber}>{clients.length}</Text>
            <Text style={styles.quickLabel}>{t("totalClients")}</Text>
          </Pressable>
          <Pressable
            style={styles.quickStatItem}
            onPress={() => router.push("/suppliers")}
          >
            <View
              style={[
                styles.quickIcon,
                { backgroundColor: theme.warningLight },
              ]}
            >
              <MaterialIcons
                name="local-shipping"
                size={22}
                color={theme.warning}
              />
            </View>
            <Text style={styles.quickNumber}>{suppliers.length}</Text>
            <Text style={styles.quickLabel}>{t("totalSuppliers")}</Text>
          </Pressable>
          <Pressable
            style={styles.quickStatItem}
            onPress={() =>
              router.push({ pathname: "/reports", params: { type: "stock" } })
            }
          >
            <View
              style={[styles.quickIcon, { backgroundColor: theme.errorLight }]}
            >
              <MaterialIcons name="warning" size={22} color={theme.error} />
            </View>
            <Text style={styles.quickNumber}>{lowStockProducts.length}</Text>
            <Text style={styles.quickLabel}>{t("lowStock")}</Text>
          </Pressable>
        </View>

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t("lowStock")}</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
            >
              {lowStockProducts.slice(0, 6).map((p) => (
                <View key={p.id} style={styles.lowStockCard}>
                  <View style={styles.lowStockBadge}>
                    <Text style={styles.lowStockBadgeText}>
                      {p.stock} {t("items")}
                    </Text>
                  </View>
                  <Text style={styles.lowStockName} numberOfLines={2}>
                    {p.name}
                  </Text>
                  <Text style={styles.lowStockPrice}>
                    {formatMoney(p.salePrice)}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </>
        ) : null}

        {/* Recent Operations */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t("recentOperations")}</Text>
          <Pressable onPress={() => router.push("/(tabs)/operations")}>
            <Text style={styles.viewAllBtn}>{t("viewAll")}</Text>
          </Pressable>
        </View>
        <View style={styles.txnList}>
          {recentTxns.map((txn) => (
            <View key={txn.id} style={styles.txnItem}>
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
              <View style={styles.txnInfo}>
                <Text style={styles.txnType}>{getTypeLabel(txn.type)}</Text>
                <Text style={styles.txnParty}>{txn.counterpartyName}</Text>
                <View style={styles.paymentBadge}>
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
                      styles.paymentBadgeText,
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
              <View style={styles.txnRight}>
                <Text
                  style={[styles.txnAmount, { color: getTypeColor(txn.type) }]}
                >
                  {txn.type.startsWith("incoming") ? "+" : "-"}
                  {formatMoney(txn.total)}
                </Text>
                <Text style={styles.txnDate}>{txn.date}</Text>
              </View>
            </View>
          ))}
        </View>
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
    paddingBottom: 16,
  },
  brandName: {
    fontSize: 24,
    fontWeight: "700",
    color: theme.primary,
    letterSpacing: 2,
  },
  subtitle: { fontSize: 13, color: theme.textSecondary, marginTop: 2 },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.surface,
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 2 },
    }),
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: theme.radius.large,
    position: "relative",
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statLabel: { fontSize: 12, color: theme.textSecondary, fontWeight: "500" },
  statValue: { fontSize: 15, fontWeight: "700", marginTop: 4 },
  tapHint: {
    position: "absolute",
    top: 12,
    right: 12,
  },
  quickStats: {
    flexDirection: "row",
    marginHorizontal: 16,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    padding: 16,
    gap: 8,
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
  quickStatItem: { flex: 1, alignItems: "center", gap: 6 },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  quickNumber: { fontSize: 18, fontWeight: "700", color: theme.textPrimary },
  quickLabel: {
    fontSize: 10,
    color: theme.textSecondary,
    textAlign: "center",
    fontWeight: "500",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: theme.textPrimary },
  viewAllBtn: { fontSize: 13, color: theme.primary, fontWeight: "600" },
  lowStockCard: {
    width: 140,
    padding: 12,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.medium,
    borderWidth: 1,
    borderColor: theme.error + "30",
  },
  lowStockBadge: {
    alignSelf: "flex-start",
    backgroundColor: theme.errorLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.small,
    marginBottom: 8,
  },
  lowStockBadgeText: { fontSize: 11, fontWeight: "700", color: theme.error },
  lowStockName: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.textPrimary,
    marginBottom: 4,
  },
  lowStockPrice: {
    fontSize: 12,
    color: theme.textSecondary,
    fontWeight: "500",
  },
  txnList: {
    marginHorizontal: 16,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    overflow: "hidden",
  },
  txnItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  txnIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  txnInfo: { flex: 1 },
  txnType: { fontSize: 13, fontWeight: "600", color: theme.textPrimary },
  txnParty: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  paymentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 3,
  },
  paymentBadgeText: {
    fontSize: 11,
    color: theme.textSecondary,
    fontWeight: "500",
  },
  txnRight: { alignItems: "flex-end" },
  txnAmount: { fontSize: 14, fontWeight: "700" },
  txnDate: { fontSize: 11, color: theme.textSecondary, marginTop: 2 },
});
