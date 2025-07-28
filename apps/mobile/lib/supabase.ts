// Utilitário para inicializar o cliente Supabase no Expo/React Native
// Documentação: https://supabase.com/docs/guides/auth/native-mobile-deep-linking

import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Teste rápido: buscar um registro da tabela 'users' e exibir no console
(async () => {
  try {
    const { data, error } = await supabase.from("users").select("*").limit(1);
    if (error) {
      console.log("Erro ao buscar usuários:", error.message);
    } else {
      console.log("Usuários encontrados:", data);
    }
  } catch (err) {
    console.log("Erro inesperado ao testar Supabase:", err);
  }
})();
