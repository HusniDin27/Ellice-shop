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

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, lang, setLang, currencies, categories, getCategoryName } =
    useApp();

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
        <Text style={styles.title}>{t("settings")}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Language */}
        <Text style={styles.sectionLabel}>{t("language")}</Text>
        <View style={styles.card}>
          <Pressable
            style={[
              styles.langOption,
              lang === "ru" && styles.langOptionActive,
            ]}
            onPress={() => setLang("ru")}
          >
            <Text style={styles.langFlag}>🇷🇺</Text>
            <Text
              style={[styles.langText, lang === "ru" && styles.langTextActive]}
            >
              {t("russian")}
            </Text>
            {lang === "ru" && (
              <MaterialIcons
                name="check-circle"
                size={20}
                color={theme.primary}
              />
            )}
          </Pressable>
          <View style={styles.separator} />
          <Pressable
            style={[
              styles.langOption,
              lang === "uz" && styles.langOptionActive,
            ]}
            onPress={() => setLang("uz")}
          >
            <Text style={styles.langFlag}>🇺🇿</Text>
            <Text
              style={[styles.langText, lang === "uz" && styles.langTextActive]}
            >
              {t("uzbek")}
            </Text>
            {lang === "uz" && (
              <MaterialIcons
                name="check-circle"
                size={20}
                color={theme.primary}
              />
            )}
          </Pressable>
        </View>

        {/* Currencies */}
        <Text style={styles.sectionLabel}>{t("currency")}</Text>
        <View style={styles.card}>
          {currencies.map((cur, idx) => (
            <View key={cur.code}>
              <View style={styles.currencyRow}>
                <View style={styles.currencyIcon}>
                  <Text style={styles.currencySymbol}>{cur.symbol}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.currencyName}>
                    {lang === "ru" ? cur.name_ru : cur.name_uz}
                  </Text>
                  <Text style={styles.currencyCode}>{cur.code}</Text>
                </View>
                {cur.code !== "UZS" && (
                  <Text style={styles.currencyRate}>
                    1 {cur.code} = {cur.rate.toLocaleString()}{" "}
                    {lang === "ru" ? "сум" : "so'm"}
                  </Text>
                )}
                {cur.code === "UZS" && (
                  <View style={styles.primaryBadge}>
                    <Text style={styles.primaryBadgeText}>
                      {t("primaryCurrency")}
                    </Text>
                  </View>
                )}
              </View>
              {idx < currencies.length - 1 && <View style={styles.separator} />}
            </View>
          ))}
        </View>

        {/* Categories */}
        <Text style={styles.sectionLabel}>{t("categories")}</Text>
        <View style={styles.card}>
          {categories.map((cat, idx) => (
            <View key={cat.id}>
              <View style={styles.catRow}>
                <View style={styles.catDot} />
                <Text style={styles.catName}>{getCategoryName(cat.id)}</Text>
              </View>
              {idx < categories.length - 1 && <View style={styles.separator} />}
            </View>
          ))}
        </View>

        {/* About */}
        <Text style={styles.sectionLabel}>{t("about")}</Text>
        <View style={styles.card}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>{t("appName")}</Text>
            <Text style={styles.aboutValue}>Ellice-Shop</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>{t("version")}</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>{t("description")}</Text>
            <Text style={styles.aboutValue}>
              {lang === "ru"
                ? "Управление магазином косметики для волос"
                : "Soch kosmetikasi do'konini boshqarish"}
            </Text>
          </View>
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
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 8,
  },
  card: {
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
  separator: { height: 1, backgroundColor: theme.border, marginHorizontal: 16 },
  langOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  langOptionActive: { backgroundColor: theme.primary + "08" },
  langFlag: { fontSize: 24 },
  langText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  langTextActive: { color: theme.primary },
  currencyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  currencyIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.primary + "12",
    alignItems: "center",
    justifyContent: "center",
  },
  currencySymbol: { fontSize: 16, fontWeight: "700", color: theme.primary },
  currencyName: { fontSize: 14, fontWeight: "600", color: theme.textPrimary },
  currencyCode: { fontSize: 12, color: theme.textSecondary },
  currencyRate: { fontSize: 12, color: theme.textSecondary, fontWeight: "500" },
  primaryBadge: {
    backgroundColor: theme.successLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  primaryBadgeText: { fontSize: 10, fontWeight: "700", color: theme.success },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  catDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.primary,
  },
  catName: { fontSize: 14, fontWeight: "600", color: theme.textPrimary },
  aboutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  aboutLabel: { fontSize: 14, color: theme.textSecondary },
  aboutValue: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.textPrimary,
    maxWidth: "60%",
    textAlign: "right",
  },
});
