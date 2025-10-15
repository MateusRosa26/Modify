import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import React, { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";
import { SafeLayout } from "../components/SafeLayout";
import { AnalyticsConsentBanner } from "../components/AnalyticsConsentBanner";

import { supabase } from "../lib/supabase";
import {
  validateEmailForLogin,
  validatePasswordForLogin,
  useValidation,
} from "../utils/validation";

export default function Login() {
  const router = useRouter();
  const { t } = useTranslation();
  const { validateForm } = useValidation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<any>(null);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();

  // Funções para limpar erros quando o usuário digita
  const handleEmailChange = (value: string) => {
    setEmail(value);
    // Limpar erro apenas se existir
    if (formErrors.email) {
      setFormErrors((prev) => ({ ...prev, email: "" }));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    // Limpar erro apenas se existir
    if (formErrors.password) {
      setFormErrors((prev) => ({ ...prev, password: "" }));
    }
  };

  const handleLogin = async () => {
    setLoginError(null);
    setFormErrors({});

    // Validação dos campos
    const validationFields = {
      email: { value: email, validator: validateEmailForLogin },
      password: { value: password, validator: validatePasswordForLogin },
    };

    const { isValid, errors } = validateForm(validationFields);

    if (!isValid) {
      setFormErrors(errors);
      return;
    }

    setIsLoginLoading(true);
    try {
      const { error, data } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setLoginError(error);
        setIsLoginLoading(false);
        return;
      }

      // Verificar o tipo de usuário e validação na tabela users
      if (data.user) {
        const { data: userProfile, error: profileError } = await supabase
          .from("users")
          .select(`
            user_type, 
            is_verified,
            seller_profiles!left(
              id,
              seller_payment_credentials!left(
                id, 
                status, 
                token_expires_at
              )
            )
          `)
          .eq("id", data.user.id)
          .single();

        if (profileError) {
          console.warn("❌ ERRO ao buscar perfil:", profileError);
          // Se não conseguir buscar o perfil, verificar se é vendedor
          // Se for vendedor, redirecionar para step 3, senão para home
          if (userProfile?.user_type === "SELLER" || userProfile?.user_type === "DESIGNER") {
            console.warn("🏪 Vendedor com erro na query, redirecionando para step 3");
            router.push("/seller-signup?step=3");
          } else {
            console.warn("❌ Erro na query, redirecionando para home");
            router.push("/home");
          }
          return;
        }

        console.warn("📋 Query executada com sucesso!");
        console.warn("👤 Tipo de usuário:", userProfile?.user_type);
        console.warn("✅ Usuário verificado:", userProfile?.is_verified);

        // Verificar se o email foi validado
        if (!userProfile?.is_verified) {
          // Redirecionar para verificação de email
          router.push({
            pathname: "/verify-email",
            params: { email: email.trim() },
          });
          return;
        }

        // Redirecionar baseado no tipo de usuário
        console.warn("🔍 === DEBUG LOGIN ===");
        console.warn("👤 User type:", userProfile?.user_type);
        console.warn("📊 Seller profiles:", userProfile?.seller_profiles);
        
        if (userProfile?.user_type === "SELLER" || userProfile?.user_type === "DESIGNER") {
          console.warn("🏪 === VENDEDOR DETECTADO ===");
          
          // Acessar credenciais através do seller_profiles
          const sellerProfile = userProfile?.seller_profiles; // É um objeto, não array
          const paymentCredentials = sellerProfile?.seller_payment_credentials?.[0];
          
          console.warn("🏪 Seller profile:", sellerProfile);
          console.warn("💳 Payment credentials:", paymentCredentials);
          
          const hasValidPaymentCredentials = 
            paymentCredentials?.status === 'active' && 
            paymentCredentials?.token_expires_at > new Date().toISOString();

          console.warn("✅ Has valid payment credentials:", hasValidPaymentCredentials);

          if (!hasValidPaymentCredentials) {
            console.warn("❌ Vendedor sem MP conectado ou credenciais expiradas, redirecionando para conectar");
            router.push("/seller-signup?step=3");
            return;
          }
          // Se tem MP conectado e válido, ir para dashboard
          console.warn("✅ Vendedor com MP válido, redirecionando para dashboard");
          router.push("/seller-dashboard");
        } else {
          console.warn("❌ Usuário não é vendedor, redirecionando para home");
          router.push("/home");
        }
      } else {
        router.push("/home");
      }
    } catch (err) {
      setLoginError(err);
    } finally {
      setIsLoginLoading(false);
    }
  };

  return (
    <SafeLayout className="flex-1 bg-background-surface">
      <View className="flex-1 justify-start items-center px-8 pt-4 pb-8">
        <View className="w-full items-center mb-12">
          <Image
            source={require("../assets/images/logo-modify-green.png")}
            className="w-48 h-48 mb-8"
            resizeMode="contain"
            accessibilityLabel="Logo Modify"
          />
        </View>
        <Text className="text-3xl font-bold mb-8 text-center text-text-primary">
          {t("login.title").replace(
            /(\bempresa\b|\bapp\b|\bplataforma\b)/gi,
            "Modify"
          )}
        </Text>
        <View className="w-full max-w-md mb-5">
          <TextInput
            className={`w-full h-14 border-2 rounded-xl px-5 bg-background-surface text-base ${
              formErrors.email ? "border-error-500" : "border-neutral-200"
            }`}
            placeholder={t("login.email")}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={handleEmailChange}
          />
          {formErrors.email && (
            <Text className="text-error-500 text-sm mt-1 ml-1">
              {formErrors.email}
            </Text>
          )}
        </View>

        <View className="w-full max-w-md mb-5">
          <TextInput
            className={`w-full h-14 border-2 rounded-xl px-5 bg-background-surface text-base ${
              formErrors.password ? "border-error-500" : "border-neutral-200"
            }`}
            placeholder={t("login.password")}
            secureTextEntry
            value={password}
            onChangeText={handlePasswordChange}
          />
          {formErrors.password && (
            <Text className="text-error-500 text-sm mt-1 ml-1">
              {formErrors.password}
            </Text>
          )}
        </View>
        {loginError && (
          <Text style={{ color: "red", marginBottom: 8 }}>
            {loginError instanceof Error ? loginError.message : "Login failed"}
          </Text>
        )}
        <View className="w-full max-w-md items-end mb-6">
          <TouchableOpacity onPress={() => router.push("/forgot-password")}>
            <Text className="font-semibold text-lg text-brand-500">
              {t("login.forgot")}
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          className={`w-full max-w-md py-4 px-8 rounded-xl items-center mb-8 ${
            !email || !password || isLoginLoading ? "bg-neutral-300" : "bg-cta"
          }`}
          onPress={handleLogin}
          disabled={!email || !password || isLoginLoading}
        >
          {isLoginLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-bold text-lg">
              {t("login.button")}
            </Text>
          )}
        </TouchableOpacity>

        <View className="flex-row justify-center items-center mb-6">
          <View className="w-14 h-14 rounded-full overflow-hidden bg-background-surface mx-3 items-center justify-center shadow-md border border-neutral-100">
            <Image
              source={require("../assets/images/apple.png")}
              className="w-full h-full"
              resizeMode="contain"
            />
          </View>
          <View className="w-14 h-14 rounded-full overflow-hidden bg-background-surface mx-3 items-center justify-center shadow-md border border-neutral-100">
            <Image
              source={require("../assets/images/google.png")}
              className="w-full h-full"
              resizeMode="contain"
            />
          </View>
          <View className="w-14 h-14 rounded-full overflow-hidden bg-background-surface mx-3 items-center justify-center shadow-md border border-neutral-100">
            <Image
              source={require("../assets/images/facebook.png")}
              className="w-full h-full"
              resizeMode="contain"
            />
          </View>
        </View>
        <View className="flex-row items-center justify-center mt-4">
          <Text className="text-base text-text-muted">
            {t("login.noAccount").replace(
              /(\bempresa\b|\bapp\b|\bplataforma\b)/gi,
              "Modify"
            )}
          </Text>
          <TouchableOpacity onPress={() => router.push("/signup-type")}>
            <Text className="font-bold ml-2 text-lg text-brand-500">
              {t("login.signup")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Botão para continuar sem login */}
        <View className="mt-6">
          <TouchableOpacity
            onPress={() => router.push("/home")}
            className="py-3 items-center"
          >
            <Text className="text-text-muted font-medium text-base">
              Continuar sem login
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Banner de consentimento para analytics */}
      <AnalyticsConsentBanner />
    </SafeLayout>
  );
}
