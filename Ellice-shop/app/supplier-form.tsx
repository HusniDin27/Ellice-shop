import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { theme } from "@/constants/theme";
import { useApp } from "@/contexts/AppContext";
import { useAlert } from "@/template";

export default function SupplierFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { t, suppliers, addSupplier, updateSupplier } = useApp();
  const { showAlert } = useAlert();

  const isEdit = Boolean(params.id);
  const existing = isEdit ? suppliers.find((s) => s.id === params.id) : null;

  const [name, setName] = useState(existing?.name || "");
  const [phone, setPhone] = useState(existing?.phone || "");
  const [address, setAddress] = useState(existing?.address || "");
  const [note, setNote] = useState(existing?.note || "");

  const handleSave = () => {
    if (!name.trim()) {
      showAlert(t("error"), t("fillAllFields"));
      return;
    }

    const data = {
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      balance: existing?.balance || 0,
      note: note.trim(),
    };

    if (isEdit && params.id) {
      updateSupplier(params.id, data);
    } else {
      addSupplier(data);
    }

    showAlert(t("success"), t("saved"));
    router.back();
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="close" size={22} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.title}>
          {isEdit ? t("editSupplier") : t("addSupplier")}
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
        <Text style={styles.label}>{t("supplierName")} *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder={t("supplierName")}
          placeholderTextColor={theme.textSecondary}
        />

        <Text style={styles.label}>{t("phone")}</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="+998 XX XXX XX XX"
          placeholderTextColor={theme.textSecondary}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>{t("address")}</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
          placeholder={t("address")}
          placeholderTextColor={theme.textSecondary}
        />

        <Text style={styles.label}>{t("note")}</Text>
        <TextInput
          style={[
            styles.input,
            { height: 80, textAlignVertical: "top", paddingTop: 12 },
          ]}
          value={note}
          onChangeText={setNote}
          placeholder={t("note")}
          placeholderTextColor={theme.textSecondary}
          multiline
        />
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
});
