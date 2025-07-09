import { Stack } from "expo-router";

export default function AddressesLayout() {
  // Stack dedicado para a área de endereços (/user/addresses)
  return <Stack screenOptions={{ headerShown: false }} />;
} 