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
import { useApp } from "@/contexts/AppContext";
import { useAlert } from "@/template";
import { PaymentMethod } from "@/services/mockData";

interface FormItem {
  productId: string;
  productName: string;
  quantity: string;
  price: string;
}

export default function TransactionFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ direction?: string }>();
  const {
    t,
    products,
    suppliers,
    clients,
    addTransaction,
    formatMoney,
    getUnitName,
  } = useApp();
  const { showAlert } = useAlert();

  const direction = params.direction || "incoming";
  const isIncoming = direction === "incoming";

  const typeOptions = isIncoming
    ? [
        { id: "incoming_supplier" as const, label: t("incomingFromSupplier") },
        { id: "incoming_return" as const, label: t("returnFromClient") },
      ]
    : [
        { id: "outgoing_sale" as const, label: t("saleToClient") },
        { id: "outgoing_return" as const, label: t("returnToSupplier") },
      ];

  const paymentMethods: { id: PaymentMethod; label: string; icon: string }[] = [
    { id: "cash", label: t("cash"), icon: "payments" },
    { id: "card", label: t("card"), icon: "credit-card" },
    { id: "credit", label: t("credit"), icon: "schedule" },
  ];

  const [type, setType] = useState(typeOptions[0].id);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [counterpartyId, setCounterpartyId] = useState("");
  const [note, setNote] = useState("");
  const [items, setItems] = useState<FormItem[]>([
    { productId: "", productName: "", quantity: "", price: "" },
  ]);
  const [showProductPicker, setShowProductPicker] = useState<number | null>(
    null,
  );
  const [showCounterpartyPicker, setShowCounterpartyPicker] = useState(false);

  const counterparties =
    type === "incoming_supplier" || type === "outgoing_return"
      ? suppliers
      : clients;
  const counterpartyType =
    type === "incoming_supplier" || type === "outgoing_return"
      ? "supplier"
      : "client";
  const selectedCounterparty = counterparties.find(
    (c) => c.id === counterpartyId,
  );

  const addItem = () => {
    setItems([
      ...items,
      { productId: "", productName: "", quantity: "", price: "" },
    ]);
  };

  const updateItem = (idx: number, field: keyof FormItem, value: string) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: value };
    setItems(updated);
  };

  const removeItem = (idx: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== idx));
    }
  };

  const selectProduct = (idx: number, product: (typeof products)[0]) => {
    const updated = [...items];
    updated[idx] = {
      ...updated[idx],
      productId: product.id,
      productName: product.name,
      price: isIncoming
        ? String(product.purchasePrice)
        : String(product.salePrice),
    };
    setItems(updated);
    setShowProductPicker(null);
  };

  const totalAmount = items.reduce((sum, item) => {
    const q = Number(item.quantity) || 0;
    const p = Number(item.price) || 0;
    return sum + q * p;
  }, 0);

  const handleSave = () => {
    if (
      !counterpartyId ||
      items.some((i) => !i.productId || !i.quantity || !i.price)
    ) {
      showAlert(t("error"), t("fillAllFields"));
      return;
    }

    addTransaction({
      type,
      date: new Date().toISOString().split("T")[0],
      counterpartyId,
      counterpartyName: selectedCounterparty?.name || "",
      items: items.map((i) => ({
        productId: i.productId,
        productName: i.productName,
        quantity: Number(i.quantity),
        price: Number(i.price),
      })),
      total: totalAmount,
      currency: "UZS",
      paymentMethod,
      note: note.trim(),
    });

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
          {isIncoming ? t("addIncoming") : t("addOutgoing")}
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
        {/* Type */}
        <Text style={styles.label}>{t("selectType")}</Text>
        <View style={styles.typeRow}>
          {typeOptions.map((opt) => (
            <Pressable
              key={opt.id}
              style={[
                styles.typeChip,
                type === opt.id && styles.typeChipActive,
              ]}
              onPress={() => {
                setType(opt.id);
                setCounterpartyId("");
              }}
            >
              <Text
                style={[
                  styles.typeChipText,
                  type === opt.id && styles.typeChipTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Payment Method */}
        <Text style={styles.label}>{t("paymentMethod")}</Text>
        <View style={styles.paymentRow}>
          {paymentMethods.map((pm) => (
            <Pressable
              key={pm.id}
              style={[
                styles.paymentChip,
                paymentMethod === pm.id && styles.paymentChipActive,
              ]}
              onPress={() => setPaymentMethod(pm.id)}
            >
              <MaterialIcons
                name={pm.icon as any}
                size={18}
                color={paymentMethod === pm.id ? "#FFF" : theme.textSecondary}
              />
              <Text
                style={[
                  styles.paymentChipText,
                  paymentMethod === pm.id && styles.paymentChipTextActive,
                ]}
              >
                {pm.label}
              </Text>
            </Pressable>
          ))}
        </View>
        {paymentMethod === "credit" ? (
          <View style={styles.creditWarning}>
            <MaterialIcons name="info" size={16} color="#F57C00" />
            <Text style={styles.creditWarningText}>
              {isIncoming ? t("ourDebt") : t("theyOweUs")}
            </Text>
          </View>
        ) : null}

        {/* Counterparty */}
        <Text style={styles.label}>
          {counterpartyType === "supplier"
            ? t("selectSupplier")
            : t("selectClient")}
        </Text>
        <Pressable
          style={styles.pickerBtn}
          onPress={() => setShowCounterpartyPicker(!showCounterpartyPicker)}
        >
          <Text
            style={[
              styles.pickerText,
              !selectedCounterparty && { color: theme.textSecondary },
            ]}
          >
            {selectedCounterparty?.name ||
              (counterpartyType === "supplier"
                ? t("selectSupplier")
                : t("selectClient"))}
          </Text>
          <MaterialIcons
            name={showCounterpartyPicker ? "expand-less" : "expand-more"}
            size={22}
            color={theme.textSecondary}
          />
        </Pressable>
        {showCounterpartyPicker ? (
          <View style={styles.pickerList}>
            {counterparties.map((cp) => (
              <Pressable
                key={cp.id}
                style={[
                  styles.pickerItem,
                  counterpartyId === cp.id && {
                    backgroundColor: theme.primary + "10",
                  },
                ]}
                onPress={() => {
                  setCounterpartyId(cp.id);
                  setShowCounterpartyPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{cp.name}</Text>
                <Text style={styles.pickerItemSub}>{cp.phone}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {/* Items */}
        <View style={styles.itemsHeader}>
          <Text style={styles.label}>{t("products")}</Text>
          <Pressable onPress={addItem} style={styles.addItemBtn}>
            <MaterialIcons name="add" size={16} color={theme.primary} />
            <Text style={styles.addItemText}>{t("add")}</Text>
          </Pressable>
        </View>

        {items.map((item, idx) => (
          <View key={idx} style={styles.itemCard}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemNum}>#{idx + 1}</Text>
              {items.length > 1 ? (
                <Pressable onPress={() => removeItem(idx)}>
                  <MaterialIcons name="close" size={18} color={theme.error} />
                </Pressable>
              ) : null}
            </View>

            {/* Product Picker */}
            <Pressable
              style={styles.pickerBtn}
              onPress={() =>
                setShowProductPicker(showProductPicker === idx ? null : idx)
              }
            >
              <Text
                style={[
                  styles.pickerText,
                  !item.productId && { color: theme.textSecondary },
                ]}
              >
                {item.productName || t("selectProduct")}
              </Text>
              <MaterialIcons
                name="expand-more"
                size={22}
                color={theme.textSecondary}
              />
            </Pressable>
            {showProductPicker === idx ? (
              <View style={styles.pickerList}>
                {products.map((p) => (
                  <Pressable
                    key={p.id}
                    style={styles.pickerItem}
                    onPress={() => selectProduct(idx, p)}
                  >
                    <Text style={styles.pickerItemText}>
                      {p.name}{" "}
                      {p.unitValue
                        ? `(${p.unitValue} ${getUnitName(p.unitId)})`
                        : ""}
                    </Text>
                    <Text style={styles.pickerItemSub}>
                      {t("stock")}: {p.stock} |{" "}
                      {formatMoney(isIncoming ? p.purchasePrice : p.salePrice)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.miniLabel}>{t("quantity")}</Text>
                <TextInput
                  style={styles.input}
                  value={item.quantity}
                  onChangeText={(v) => updateItem(idx, "quantity", v)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.miniLabel}>{t("price")}</Text>
                <TextInput
                  style={styles.input}
                  value={item.price}
                  onChangeText={(v) => updateItem(idx, "price", v)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>
            </View>

            {item.quantity && item.price ? (
              <Text style={styles.itemTotal}>
                {t("total")}:{" "}
                {formatMoney(Number(item.quantity) * Number(item.price))}
              </Text>
            ) : null}
          </View>
        ))}

        {/* Note */}
        <Text style={styles.label}>{t("note")}</Text>
        <TextInput
          style={[
            styles.input,
            { height: 60, textAlignVertical: "top", paddingTop: 12 },
          ]}
          value={note}
          onChangeText={setNote}
          placeholder={t("note")}
          placeholderTextColor={theme.textSecondary}
          multiline
        />

        {/* Total */}
        <View style={styles.totalBar}>
          <View>
            <Text style={styles.totalLabel}>{t("total")}</Text>
            <View style={styles.totalPaymentTag}>
              <MaterialIcons
                name={
                  (paymentMethods.find((p) => p.id === paymentMethod)
                    ?.icon as any) || "payments"
                }
                size={14}
                color={
                  paymentMethod === "credit" ? "#F57C00" : theme.textSecondary
                }
              />
              <Text
                style={[
                  styles.totalPaymentText,
                  paymentMethod === "credit" && { color: "#F57C00" },
                ]}
              >
                {paymentMethods.find((p) => p.id === paymentMethod)?.label}
              </Text>
            </View>
          </View>
          <Text
            style={[
              styles.totalValue,
              { color: isIncoming ? theme.success : theme.error },
            ]}
          >
            {formatMoney(totalAmount)}
          </Text>
        </View>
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
    marginTop: 8,
  },
  miniLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: theme.textSecondary,
    marginBottom: 4,
  },
  input: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius.medium,
    paddingHorizontal: 14,
    height: 44,
    fontSize: 15,
    color: theme.textPrimary,
    marginBottom: 8,
    includeFontPadding: false,
  },
  row: { flexDirection: "row", gap: 12 },
  typeRow: { flexDirection: "row", gap: 8, marginBottom: 4 },
  typeChip: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: theme.radius.medium,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  typeChipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  typeChipText: { fontSize: 12, fontWeight: "600", color: theme.textSecondary },
  typeChipTextActive: { color: "#FFF" },
  paymentRow: { flexDirection: "row", gap: 8, marginBottom: 4 },
  paymentChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: theme.radius.medium,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  paymentChipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  paymentChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.textSecondary,
  },
  paymentChipTextActive: { color: "#FFF" },
  creditWarning: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    backgroundColor: "#FFF3E0",
    borderRadius: theme.radius.medium,
    marginBottom: 4,
  },
  creditWarningText: { fontSize: 12, fontWeight: "600", color: "#F57C00" },
  pickerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius.medium,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 8,
  },
  pickerText: { fontSize: 14, color: theme.textPrimary, flex: 1 },
  pickerList: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius.medium,
    marginBottom: 8,
    maxHeight: 200,
    overflow: "hidden",
  },
  pickerItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  pickerItemText: { fontSize: 14, fontWeight: "600", color: theme.textPrimary },
  pickerItemSub: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  addItemBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  addItemText: { fontSize: 13, color: theme.primary, fontWeight: "600" },
  itemCard: {
    backgroundColor: theme.surface,
    borderRadius: theme.radius.medium,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  itemNum: { fontSize: 13, fontWeight: "700", color: theme.primary },
  itemTotal: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.textPrimary,
    textAlign: "right",
  },
  totalBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: theme.surface,
    borderRadius: theme.radius.large,
    marginTop: 12,
    marginBottom: 32,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 2 },
    }),
  },
  totalLabel: { fontSize: 16, fontWeight: "700", color: theme.textPrimary },
  totalValue: { fontSize: 22, fontWeight: "700" },
  totalPaymentTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  totalPaymentText: {
    fontSize: 12,
    fontWeight: "500",
    color: theme.textSecondary,
  },
});
