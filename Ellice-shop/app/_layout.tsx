import { Stack } from "expo-router";
import { AlertProvider } from "@/template";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider } from "@/contexts/AppContext";

export default function RootLayout() {
  return (
    <AlertProvider>
      <SafeAreaProvider>
        <AppProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="product-form"
              options={{
                presentation: "modal",
                animation: "slide_from_bottom",
              }}
            />
            <Stack.Screen
              name="supplier-form"
              options={{
                presentation: "modal",
                animation: "slide_from_bottom",
              }}
            />
            <Stack.Screen
              name="client-form"
              options={{
                presentation: "modal",
                animation: "slide_from_bottom",
              }}
            />
            <Stack.Screen
              name="transaction-form"
              options={{
                presentation: "modal",
                animation: "slide_from_bottom",
              }}
            />
            <Stack.Screen
              name="suppliers"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="clients"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="reports"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="settings"
              options={{ animation: "slide_from_right" }}
            />
          </Stack>
        </AppProvider>
      </SafeAreaProvider>
    </AlertProvider>
  );
}
