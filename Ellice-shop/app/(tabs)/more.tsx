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

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useApp();

  const menuItems = [
    {
      section: t("reports"),
      items: [
        {
          icon: "bar-chart",
          label: t("salesReport"),
          route: "/reports",
          params: { type: "sales" },
          color: theme.primary,
        },
        {
          icon: "inventory-2",
          label: t("productsReport"),
          route: "/reports",
          params: { type: "products" },
          color: theme.info,
        },
        {
          icon: "people",
          label: t("clientsReport"),
          route: "/reports",
          params: { type: "clients" },
          color: theme.success,
        },
        {
          icon: "local-shipping",
          label: t("suppliersReport"),
          route: "/reports",
          params: { type: "suppliers" },
          color: theme.warning,
        },
        {
          icon: "account-balance-wallet",
          label: t("profitReport"),
          route: "/reports",
          params: { type: "profit" },
          color: "#9B59B6",
        },
        {
          icon: "assessment",
          label: t("stockReport"),
          route: "/reports",
          params: { type: "stock" },
          color: "#E67E22",
        },
        {
          icon: "date-range",
          label: t("customReport"),
          route: "/reports",
          params: { type: "custom" },
          color: "#16A085",
        },
        {
          icon: "arrow-upward",
          label: t("ourDebts"),
          route: "/reports",
          params: { type: "our_debt" },
          color: "#F57C00",
        },
        {
          icon: "arrow-downward",
          label: t("debtsToUs"),
          route: "/reports",
          params: { type: "they_owe" },
          color: "#388E3C",
        },
      ],
    },
    {
      section: t("admin"),
      items: [
        {
          icon: "settings",
          label: t("settings"),
          route: "/settings",
          params: {},
          color: theme.textSecondary,
        },
      ],
    },
  ];

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t("tabMore")}</Text>
        </View>

        {menuItems.map((section, sIdx) => (
          <View key={sIdx}>
            <Text style={styles.sectionLabel}>{section.section}</Text>
            <View style={styles.menuGroup}>
              {section.items.map((item, idx) => (
                <Pressable
                  key={idx}
                  style={[
                    styles.menuItem,
                    idx < section.items.length - 1 && styles.menuItemBorder,
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: item.route as any,
                      params: item.params,
                    })
                  }
                >
                  <View
                    style={[
                      styles.menuIcon,
                      { backgroundColor: item.color + "18" },
                    ]}
                  >
                    <MaterialIcons
                      name={item.icon as any}
                      size={22}
                      color={item.color}
                    />
                  </View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <MaterialIcons
                    name="chevron-right"
                    size={20}
                    color={theme.textSecondary}
                  />
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>ELLICE-SHOP</Text>
          <Text style={styles.appVersion}>{t("version")} 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: "700", color: theme.textPrimary },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 8,
  },
  menuGroup: {
    marginHorizontal: 16,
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
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: theme.border },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  appInfo: { alignItems: "center", paddingTop: 32 },
  appName: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.primary,
    letterSpacing: 2,
  },
  appVersion: { fontSize: 12, color: theme.textSecondary, marginTop: 4 },
});
