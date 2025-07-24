import { Stack } from "expo-router";

export default function UserLayout() {
  // Envolve todas as rotas dentro de /user em um Native Stack
  return <Stack screenOptions={{ headerShown: false }} />;
} 