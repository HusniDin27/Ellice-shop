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
import { useRouter, useLocalSearchParams } from "expo-router";
import { theme } from "@/constants/theme";
import { useApp } from "@/contexts/AppContext";

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string }>();
  const {
    t,
    formatMoney,
    transactions,
    products,
    clients,
    suppliers,
    getCategoryName,
    totalRevenue,
    totalExpenses,
    ourDebt,
    theyOweUs,
    ourDebtDetails,
    theyOweUsDetails,
  } = useApp();

  const reportType = params.type || "sales";

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [periodFilter, setPeriodFilter] = useState<
    "all" | "today" | "week" | "month" | "year" | "custom"
  >("all");
  const [paymentFilter, setPaymentFilter] = useState<
    "all" | "cash" | "card" | "credit"
  >("all");

  const getDateRange = useMemo(() => {
    const now = new Date();
    const today = now.toISOString().split("T")[0];
    switch (periodFilter) {
      case "today":
        return { from: today, to: today };
      case "week":
        return {
          from: new Date(now.getTime() - 7 * 86400000)
            .toISOString()
            .split("T")[0],
          to: today,
        };
      case "month":
        return {
          from: new Date(now.getTime() - 30 * 86400000)
            .toISOString()
            .split("T")[0],
          to: today,
        };
      case "year":
        return { from: `${now.getFullYear()}-01-01`, to: today };
      case "custom":
        return { from: dateFrom || "2000-01-01", to: dateTo || "2099-12-31" };
      default:
        return { from: "", to: "" };
    }
  }, [periodFilter, dateFrom, dateTo]);

  const filteredTransactions = useMemo(() => {
    let list = transactions;
    if (periodFilter !== "all") {
      list = list.filter(
        (tx) => tx.date >= getDateRange.from && tx.date <= getDateRange.to,
      );
    }
    if (paymentFilter !== "all") {
      list = list.filter((tx) => tx.paymentMethod === paymentFilter);
    }
    return list;
  }, [transactions, periodFilter, getDateRange, paymentFilter]);

  const reportTitle = useMemo(() => {
    switch (reportType) {
      case "sales":
        return t("salesReport");
      case "products":
        return t("productsReport");
      case "clients":
        return t("clientsReport");
      case "suppliers":
        return t("suppliersReport");
      case "profit":
        return t("profitReport");
      case "stock":
        return t("stockReport");
      case "custom":
        return t("customReport");
      case "revenue":
        return t("revenueReport");
      case "expense":
        return t("expenseReport");
      case "our_debt":
        return t("ourDebts");
      case "they_owe":
        return t("debtsToUs");
      default:
        return t("reports");
    }
  }, [reportType, t]);

  const periodOptions = [
    { id: "all" as const, label: t("all") },
    { id: "today" as const, label: t("today") },
    { id: "week" as const, label: t("thisWeek") },
    { id: "month" as const, label: t("thisMonth") },
    { id: "year" as const, label: t("thisYear") },
    { id: "custom" as const, label: t("customPeriod") },
  ];

  const paymentOptions = [
    { id: "all" as const, label: t("allPayments") },
    { id: "cash" as const, label: t("cash") },
    { id: "card" as const, label: t("card") },
    { id: "credit" as const, label: t("credit") },
  ];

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

  const showPaymentFilter = [
    "sales",
    "revenue",
    "expense",
    "custom",
    "clients",
    "suppliers",
  ].includes(reportType);

  const renderPeriodFilter = () => (
    <View style={styles.periodSection}>
      <View style={{ height: 36, marginBottom: 8 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6 }}
        >
          {periodOptions.map((opt) => (
            <Pressable
              key={opt.id}
              style={[
                styles.periodChip,
                periodFilter === opt.id && styles.periodChipActive,
              ]}
              onPress={() => setPeriodFilter(opt.id)}
            >
              <Text
                style={[
                  styles.periodChipText,
                  periodFilter === opt.id && styles.periodChipTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      {showPaymentFilter ? (
        <View style={{ height: 36, marginBottom: 8 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6 }}
          >
            {paymentOptions.map((opt) => (
              <Pressable
                key={opt.id}
                style={[
                  styles.periodChip,
                  paymentFilter === opt.id && styles.paymentFilterActive,
                ]}
                onPress={() => setPaymentFilter(opt.id)}
              >
                <Text
                  style={[
                    styles.periodChipText,
                    paymentFilter === opt.id && styles.paymentFilterTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
      {periodFilter === "custom" ? (
        <View style={styles.dateInputs}>
          <View style={{ flex: 1 }}>
            <Text style={styles.dateLabel}>{t("dateFrom")}</Text>
            <TextInput
              style={styles.dateInput}
              value={dateFrom}
              onChangeText={setDateFrom}
              placeholder="2026-01-01"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.dateLabel}>{t("dateTo")}</Text>
            <TextInput
              style={styles.dateInput}
              value={dateTo}
              onChangeText={setDateTo}
              placeholder="2026-12-31"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
        </View>
      ) : null}
      {periodFilter !== "all" && periodFilter !== "custom" ? (
        <Text style={styles.periodInfo}>
          {getDateRange.from} — {getDateRange.to}
        </Text>
      ) : null}
    </View>
  );

  const renderSalesReport = () => {
    const sales = filteredTransactions.filter(
      (tx) => tx.type === "outgoing_sale",
    );
    const totalSales = sales.reduce((s, tx) => s + tx.total, 0);
    return (
      <>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{t("totalRevenue")}</Text>
          <Text style={[styles.summaryBig, { color: theme.success }]}>
            {formatMoney(totalSales)}
          </Text>
          <Text style={styles.summaryCount}>
            {sales.length} {t("operations").toLowerCase()}
          </Text>
        </View>
        {renderTransactionList(sales)}
      </>
    );
  };

  const renderRevenueReport = () => {
    const sales = filteredTransactions.filter(
      (tx) => tx.type === "outgoing_sale",
    );
    const totalSales = sales.reduce((s, tx) => s + tx.total, 0);
    const byCash = sales
      .filter((tx) => tx.paymentMethod === "cash")
      .reduce((s, tx) => s + tx.total, 0);
    const byCard = sales
      .filter((tx) => tx.paymentMethod === "card")
      .reduce((s, tx) => s + tx.total, 0);
    const byCredit = sales
      .filter((tx) => tx.paymentMethod === "credit")
      .reduce((s, tx) => s + tx.total, 0);
    return (
      <>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{t("totalRevenue")}</Text>
          <Text style={[styles.summaryBig, { color: theme.success }]}>
            {formatMoney(totalSales)}
          </Text>
          <Text style={styles.summaryCount}>
            {sales.length} {t("operations").toLowerCase()}
          </Text>
        </View>
        <View style={styles.breakdownRow}>
          <View style={[styles.breakdownItem, { backgroundColor: "#E8F5E9" }]}>
            <MaterialIcons name="payments" size={18} color={theme.success} />
            <Text style={styles.breakdownLabel}>{t("cash")}</Text>
            <Text style={[styles.breakdownValue, { color: theme.success }]}>
              {formatMoney(byCash)}
            </Text>
          </View>
          <View
            style={[styles.breakdownItem, { backgroundColor: theme.infoLight }]}
          >
            <MaterialIcons name="credit-card" size={18} color={theme.info} />
            <Text style={styles.breakdownLabel}>{t("card")}</Text>
            <Text style={[styles.breakdownValue, { color: theme.info }]}>
              {formatMoney(byCard)}
            </Text>
          </View>
          <View style={[styles.breakdownItem, { backgroundColor: "#FFF3E0" }]}>
            <MaterialIcons name="schedule" size={18} color="#F57C00" />
            <Text style={styles.breakdownLabel}>{t("credit")}</Text>
            <Text style={[styles.breakdownValue, { color: "#F57C00" }]}>
              {formatMoney(byCredit)}
            </Text>
          </View>
        </View>
        {renderTransactionList(sales)}
      </>
    );
  };

  const renderExpenseReport = () => {
    const purchases = filteredTransactions.filter(
      (tx) => tx.type === "incoming_supplier",
    );
    const totalPurchases = purchases.reduce((s, tx) => s + tx.total, 0);
    const byCash = purchases
      .filter((tx) => tx.paymentMethod === "cash")
      .reduce((s, tx) => s + tx.total, 0);
    const byCard = purchases
      .filter((tx) => tx.paymentMethod === "card")
      .reduce((s, tx) => s + tx.total, 0);
    const byCredit = purchases
      .filter((tx) => tx.paymentMethod === "credit")
      .reduce((s, tx) => s + tx.total, 0);
    return (
      <>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{t("totalExpense")}</Text>
          <Text style={[styles.summaryBig, { color: theme.error }]}>
            {formatMoney(totalPurchases)}
          </Text>
          <Text style={styles.summaryCount}>
            {purchases.length} {t("operations").toLowerCase()}
          </Text>
        </View>
        <View style={styles.breakdownRow}>
          <View style={[styles.breakdownItem, { backgroundColor: "#E8F5E9" }]}>
            <MaterialIcons name="payments" size={18} color={theme.success} />
            <Text style={styles.breakdownLabel}>{t("cash")}</Text>
            <Text style={[styles.breakdownValue, { color: theme.success }]}>
              {formatMoney(byCash)}
            </Text>
          </View>
          <View
            style={[styles.breakdownItem, { backgroundColor: theme.infoLight }]}
          >
            <MaterialIcons name="credit-card" size={18} color={theme.info} />
            <Text style={styles.breakdownLabel}>{t("card")}</Text>
            <Text style={[styles.breakdownValue, { color: theme.info }]}>
              {formatMoney(byCard)}
            </Text>
          </View>
          <View style={[styles.breakdownItem, { backgroundColor: "#FFF3E0" }]}>
            <MaterialIcons name="schedule" size={18} color="#F57C00" />
            <Text style={styles.breakdownLabel}>{t("credit")}</Text>
            <Text style={[styles.breakdownValue, { color: "#F57C00" }]}>
              {formatMoney(byCredit)}
            </Text>
          </View>
        </View>
        {renderTransactionList(purchases)}
      </>
    );
  };

  const renderOurDebtReport = () => (
    <>
      <View style={[styles.summaryCard, { backgroundColor: "#FFF3E0" }]}>
        <Text style={styles.summaryLabel}>{t("ourDebt")}</Text>
        <Text style={[styles.summaryBig, { color: "#F57C00" }]}>
          {formatMoney(ourDebt)}
        </Text>
        <Text style={styles.summaryCount}>
          {ourDebtDetails.length} {t("suppliers").toLowerCase()}
        </Text>
      </View>
      {ourDebtDetails.map((d) => (
        <View key={d.counterpartyId} style={styles.debtCard}>
          <View style={styles.debtHeader}>
            <View style={[styles.debtAvatar, { backgroundColor: "#FFF3E0" }]}>
              <Text style={[styles.debtAvatarText, { color: "#F57C00" }]}>
                {d.counterpartyName.charAt(0)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.debtName}>{d.counterpartyName}</Text>
              <Text style={styles.debtCount}>
                {d.transactions.length} {t("operations").toLowerCase()}
              </Text>
            </View>
            <Text style={[styles.debtAmount, { color: "#F57C00" }]}>
              {formatMoney(d.amount)}
            </Text>
          </View>
          {d.transactions.map((tx) => (
            <View key={tx.id} style={styles.debtTxRow}>
              <Text style={styles.debtTxDate}>{tx.date}</Text>
              <Text style={styles.debtTxProducts} numberOfLines={1}>
                {tx.items.map((i) => i.productName).join(", ")}
              </Text>
              <Text style={styles.debtTxAmount}>{formatMoney(tx.total)}</Text>
            </View>
          ))}
        </View>
      ))}
      {ourDebtDetails.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="check-circle" size={48} color={theme.success} />
          <Text style={styles.emptyStateText}>{t("noData")}</Text>
        </View>
      ) : null}
    </>
  );

  const renderTheyOweReport = () => (
    <>
      <View style={[styles.summaryCard, { backgroundColor: "#E8F5E9" }]}>
        <Text style={styles.summaryLabel}>{t("theyOweUs")}</Text>
        <Text style={[styles.summaryBig, { color: "#388E3C" }]}>
          {formatMoney(theyOweUs)}
        </Text>
        <Text style={styles.summaryCount}>
          {theyOweUsDetails.length} {t("clients").toLowerCase()}
        </Text>
      </View>
      {theyOweUsDetails.map((d) => (
        <View key={d.counterpartyId} style={styles.debtCard}>
          <View style={styles.debtHeader}>
            <View style={[styles.debtAvatar, { backgroundColor: "#E8F5E9" }]}>
              <Text style={[styles.debtAvatarText, { color: "#388E3C" }]}>
                {d.counterpartyName.charAt(0)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.debtName}>{d.counterpartyName}</Text>
              <Text style={styles.debtCount}>
                {d.transactions.length} {t("operations").toLowerCase()}
              </Text>
            </View>
            <Text style={[styles.debtAmount, { color: "#388E3C" }]}>
              {formatMoney(d.amount)}
            </Text>
          </View>
          {d.transactions.map((tx) => (
            <View key={tx.id} style={styles.debtTxRow}>
              <Text style={styles.debtTxDate}>{tx.date}</Text>
              <Text style={styles.debtTxProducts} numberOfLines={1}>
                {tx.items.map((i) => i.productName).join(", ")}
              </Text>
              <Text style={styles.debtTxAmount}>{formatMoney(tx.total)}</Text>
            </View>
          ))}
        </View>
      ))}
      {theyOweUsDetails.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="check-circle" size={48} color={theme.success} />
          <Text style={styles.emptyStateText}>{t("noData")}</Text>
        </View>
      ) : null}
    </>
  );

  const renderTransactionList = (txns: typeof transactions) => (
    <>
      {txns.map((tx) => {
        const isIn = tx.type.startsWith("incoming");
        return (
          <View key={tx.id} style={styles.row}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: (isIn ? theme.success : theme.error) + "18",
                },
              ]}
            >
              <MaterialIcons
                name={isIn ? "arrow-downward" : "arrow-upward"}
                size={18}
                color={isIn ? theme.success : theme.error}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{tx.counterpartyName}</Text>
              <Text style={styles.rowSub}>
                {tx.date} | {tx.items.length} {t("products").toLowerCase()}
              </Text>
              <View style={styles.paymentTag}>
                <MaterialIcons
                  name={getPaymentIcon(tx.paymentMethod)}
                  size={11}
                  color={
                    tx.paymentMethod === "credit"
                      ? "#F57C00"
                      : theme.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.paymentTagText,
                    tx.paymentMethod === "credit" && {
                      color: "#F57C00",
                      fontWeight: "700",
                    },
                  ]}
                >
                  {getPaymentLabel(tx.paymentMethod)}
                </Text>
              </View>
            </View>
            <Text
              style={[
                styles.rowValue,
                { color: isIn ? theme.success : theme.error },
              ]}
            >
              {isIn ? "+" : "-"}
              {formatMoney(tx.total)}
            </Text>
          </View>
        );
      })}
    </>
  );

  const renderProductsReport = () => {
    const sorted = [...products].sort(
      (a, b) => b.salePrice * b.stock - a.salePrice * a.stock,
    );
    return (
      <>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{t("totalProducts")}</Text>
          <Text style={[styles.summaryBig, { color: theme.primary }]}>
            {products.length}
          </Text>
          <Text style={styles.summaryCount}>
            {products.reduce((s, p) => s + p.stock, 0)} {t("items")}
          </Text>
        </View>
        {sorted.map((p) => (
          <View key={p.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{p.name}</Text>
              <Text style={styles.rowSub}>
                {p.brand ? `${p.brand} | ` : ""}
                {getCategoryName(p.categoryId)} | {t("stock")}: {p.stock}
              </Text>
            </View>
            <Text style={styles.rowValue}>
              {formatMoney(p.salePrice * p.stock)}
            </Text>
          </View>
        ))}
      </>
    );
  };

  const renderClientsReport = () => {
    const clientSales = clients
      .map((c) => {
        const sales = filteredTransactions.filter(
          (tx) => tx.type === "outgoing_sale" && tx.counterpartyId === c.id,
        );
        const creditSales = sales.filter((tx) => tx.paymentMethod === "credit");
        return {
          ...c,
          totalSales: sales.reduce((s, tx) => s + tx.total, 0),
          txCount: sales.length,
          creditTotal: creditSales.reduce((s, tx) => s + tx.total, 0),
        };
      })
      .sort((a, b) => b.totalSales - a.totalSales);

    return (
      <>
        {clientSales.map((c) => (
          <View key={c.id} style={styles.row}>
            <View
              style={[styles.avatar, { backgroundColor: theme.info + "18" }]}
            >
              <Text style={[styles.avatarText, { color: theme.info }]}>
                {c.name.charAt(0)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{c.name}</Text>
              <Text style={styles.rowSub}>
                {c.txCount} {t("operations").toLowerCase()}
              </Text>
              {c.creditTotal > 0 ? (
                <Text style={styles.debtTag}>
                  {t("credit")}: {formatMoney(c.creditTotal)}
                </Text>
              ) : null}
            </View>
            <Text style={[styles.rowValue, { color: theme.success }]}>
              {formatMoney(c.totalSales)}
            </Text>
          </View>
        ))}
      </>
    );
  };

  const renderSuppliersReport = () => {
    const supplierData = suppliers
      .map((s) => {
        const purchases = filteredTransactions.filter(
          (tx) => tx.type === "incoming_supplier" && tx.counterpartyId === s.id,
        );
        const creditPurchases = purchases.filter(
          (tx) => tx.paymentMethod === "credit",
        );
        return {
          ...s,
          totalPurchases: purchases.reduce((sum, tx) => sum + tx.total, 0),
          txCount: purchases.length,
          creditTotal: creditPurchases.reduce((s2, tx) => s2 + tx.total, 0),
        };
      })
      .sort((a, b) => b.totalPurchases - a.totalPurchases);

    return (
      <>
        {supplierData.map((s) => (
          <View key={s.id} style={styles.row}>
            <View
              style={[styles.avatar, { backgroundColor: theme.warning + "18" }]}
            >
              <Text style={[styles.avatarText, { color: theme.warning }]}>
                {s.name.charAt(0)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{s.name}</Text>
              <Text style={styles.rowSub}>
                {s.txCount} {t("operations").toLowerCase()}
              </Text>
              {s.creditTotal > 0 ? (
                <Text style={styles.debtTag}>
                  {t("credit")}: {formatMoney(s.creditTotal)}
                </Text>
              ) : null}
            </View>
            <Text style={styles.rowValue}>{formatMoney(s.totalPurchases)}</Text>
          </View>
        ))}
      </>
    );
  };

  const renderProfitReport = () => {
    const revenue = filteredTransactions
      .filter((t) => t.type === "outgoing_sale")
      .reduce((s, t) => s + t.total, 0);
    const expenses = filteredTransactions
      .filter((t) => t.type === "incoming_supplier")
      .reduce((s, t) => s + t.total, 0);
    const profit = revenue - expenses;
    return (
      <>
        <View style={styles.profitGrid}>
          <View
            style={[styles.profitItem, { backgroundColor: theme.successLight }]}
          >
            <Text style={styles.profitLabel}>{t("totalRevenue")}</Text>
            <Text style={[styles.profitValue, { color: theme.success }]}>
              {formatMoney(revenue)}
            </Text>
          </View>
          <View
            style={[styles.profitItem, { backgroundColor: theme.errorLight }]}
          >
            <Text style={styles.profitLabel}>{t("totalExpense")}</Text>
            <Text style={[styles.profitValue, { color: theme.error }]}>
              {formatMoney(expenses)}
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor:
                profit >= 0 ? theme.successLight : theme.errorLight,
            },
          ]}
        >
          <Text style={styles.summaryLabel}>{t("profit")}</Text>
          <Text
            style={[
              styles.summaryBig,
              { color: profit >= 0 ? theme.success : theme.error },
            ]}
          >
            {formatMoney(profit)}
          </Text>
        </View>
      </>
    );
  };

  const renderStockReport = () => {
    const grouped = products.reduce(
      (acc, p) => {
        const cat = getCategoryName(p.categoryId);
        if (!acc[cat]) acc[cat] = { items: [], totalValue: 0, totalCount: 0 };
        acc[cat].items.push(p);
        acc[cat].totalValue += p.salePrice * p.stock;
        acc[cat].totalCount += p.stock;
        return acc;
      },
      {} as Record<
        string,
        { items: typeof products; totalValue: number; totalCount: number }
      >,
    );

    return (
      <>
        {Object.entries(grouped).map(([cat, data]) => (
          <View key={cat} style={styles.stockGroup}>
            <View style={styles.stockHeader}>
              <Text style={styles.stockCat}>{cat}</Text>
              <Text style={styles.stockTotal}>
                {formatMoney(data.totalValue)}
              </Text>
            </View>
            {data.items.map((p) => (
              <View key={p.id} style={styles.stockRow}>
                <Text style={styles.stockName} numberOfLines={1}>
                  {p.brand ? `${p.brand} - ` : ""}
                  {p.name}
                </Text>
                <Text style={styles.stockQty}>{p.stock}</Text>
                <Text style={styles.stockVal}>
                  {formatMoney(p.salePrice * p.stock)}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </>
    );
  };

  const renderCustomReport = () => {
    const incoming = filteredTransactions.filter((tx) =>
      tx.type.startsWith("incoming"),
    );
    const outgoing = filteredTransactions.filter((tx) =>
      tx.type.startsWith("outgoing"),
    );
    const totalIn = incoming.reduce((s, tx) => s + tx.total, 0);
    const totalOut = outgoing.reduce((s, tx) => s + tx.total, 0);
    const net = totalOut - totalIn;

    return (
      <>
        <View style={styles.profitGrid}>
          <View
            style={[styles.profitItem, { backgroundColor: theme.successLight }]}
          >
            <Text style={styles.profitLabel}>{t("incomingTotal")}</Text>
            <Text style={[styles.profitValue, { color: theme.success }]}>
              {formatMoney(totalIn)}
            </Text>
            <Text style={styles.profitCount}>{incoming.length}</Text>
          </View>
          <View
            style={[styles.profitItem, { backgroundColor: theme.errorLight }]}
          >
            <Text style={styles.profitLabel}>{t("outgoingTotal")}</Text>
            <Text style={[styles.profitValue, { color: theme.error }]}>
              {formatMoney(totalOut)}
            </Text>
            <Text style={styles.profitCount}>{outgoing.length}</Text>
          </View>
        </View>

        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: net >= 0 ? theme.successLight : theme.errorLight,
            },
          ]}
        >
          <Text style={styles.summaryLabel}>{t("netResult")}</Text>
          <Text
            style={[
              styles.summaryBig,
              { color: net >= 0 ? theme.success : theme.error },
            ]}
          >
            {formatMoney(net)}
          </Text>
          <Text style={styles.summaryCount}>
            {t("totalOperations")}: {filteredTransactions.length}
          </Text>
        </View>

        {renderTransactionList(filteredTransactions)}
      </>
    );
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons
            name="arrow-back"
            size={22}
            color={theme.textPrimary}
          />
        </Pressable>
        <Text style={styles.title}>{reportTitle}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {reportType !== "our_debt" && reportType !== "they_owe"
          ? renderPeriodFilter()
          : null}

        {reportType === "sales" ? renderSalesReport() : null}
        {reportType === "revenue" ? renderRevenueReport() : null}
        {reportType === "expense" ? renderExpenseReport() : null}
        {reportType === "products" ? renderProductsReport() : null}
        {reportType === "clients" ? renderClientsReport() : null}
        {reportType === "suppliers" ? renderSuppliersReport() : null}
        {reportType === "profit" ? renderProfitReport() : null}
        {reportType === "stock" ? renderStockReport() : null}
        {reportType === "custom" ? renderCustomReport() : null}
        {reportType === "our_debt" ? renderOurDebtReport() : null}
        {reportType === "they_owe" ? renderTheyOweReport() : null}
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
  title: { fontSize: 18, fontWeight: "700", color: theme.textPrimary },
  periodSection: { marginBottom: 16 },
  periodChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  periodChipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  periodChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.textSecondary,
  },
  periodChipTextActive: { color: "#FFF" },
  paymentFilterActive: { backgroundColor: "#FFF3E0", borderColor: "#F57C00" },
  paymentFilterTextActive: { color: "#F57C00" },
  dateInputs: { flexDirection: "row", gap: 12, marginTop: 8 },
  dateLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.textSecondary,
    marginBottom: 4,
  },
  dateInput: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius.medium,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 14,
    color: theme.textPrimary,
    includeFontPadding: false,
  },
  periodInfo: {
    fontSize: 12,
    color: theme.textSecondary,
    marginTop: 6,
    fontWeight: "500",
  },
  summaryCard: {
    padding: 20,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    marginBottom: 16,
    alignItems: "center",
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
  summaryLabel: { fontSize: 13, color: theme.textSecondary, fontWeight: "500" },
  summaryBig: { fontSize: 28, fontWeight: "700", marginTop: 4 },
  summaryCount: { fontSize: 13, color: theme.textSecondary, marginTop: 4 },
  breakdownRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  breakdownItem: {
    flex: 1,
    padding: 12,
    borderRadius: theme.radius.medium,
    alignItems: "center",
    gap: 4,
  },
  breakdownLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.textSecondary,
  },
  breakdownValue: { fontSize: 13, fontWeight: "700" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.medium,
    marginBottom: 8,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 16, fontWeight: "700" },
  rowTitle: { fontSize: 14, fontWeight: "600", color: theme.textPrimary },
  rowSub: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  rowValue: { fontSize: 14, fontWeight: "700", color: theme.textPrimary },
  paymentTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  paymentTagText: {
    fontSize: 11,
    color: theme.textSecondary,
    fontWeight: "500",
  },
  debtTag: { fontSize: 11, fontWeight: "700", color: "#F57C00", marginTop: 2 },
  profitGrid: { flexDirection: "row", gap: 12, marginBottom: 12 },
  profitItem: {
    flex: 1,
    padding: 16,
    borderRadius: theme.radius.large,
    alignItems: "center",
  },
  profitLabel: { fontSize: 12, color: theme.textSecondary, fontWeight: "500" },
  profitValue: { fontSize: 18, fontWeight: "700", marginTop: 4 },
  profitCount: { fontSize: 11, color: theme.textSecondary, marginTop: 2 },
  stockGroup: {
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    marginBottom: 12,
    overflow: "hidden",
  },
  stockHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: theme.primary + "08",
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  stockCat: { fontSize: 14, fontWeight: "700", color: theme.primary },
  stockTotal: { fontSize: 14, fontWeight: "700", color: theme.textPrimary },
  stockRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  stockName: { flex: 1, fontSize: 13, color: theme.textPrimary },
  stockQty: {
    width: 40,
    fontSize: 13,
    fontWeight: "600",
    color: theme.textSecondary,
    textAlign: "center",
  },
  stockVal: {
    width: 100,
    fontSize: 13,
    fontWeight: "600",
    color: theme.textPrimary,
    textAlign: "right",
  },
  // Debt report styles
  debtCard: {
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    marginBottom: 12,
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
  debtHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  debtAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  debtAvatarText: { fontSize: 18, fontWeight: "700" },
  debtName: { fontSize: 15, fontWeight: "700", color: theme.textPrimary },
  debtCount: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  debtAmount: { fontSize: 16, fontWeight: "700" },
  debtTxRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    gap: 8,
  },
  debtTxDate: { fontSize: 12, color: theme.textSecondary, width: 80 },
  debtTxProducts: { flex: 1, fontSize: 12, color: theme.textPrimary },
  debtTxAmount: { fontSize: 13, fontWeight: "600", color: theme.textPrimary },
  emptyState: { alignItems: "center", paddingTop: 48, gap: 12 },
  emptyStateText: { fontSize: 15, color: theme.textSecondary },
});
