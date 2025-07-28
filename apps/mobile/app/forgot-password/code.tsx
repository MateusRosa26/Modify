import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { supabase } from "../../lib/supabase";
import * as Linking from "expo-linking";

export default function VerificationCodeScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useLocalSearchParams();
  const { t } = useTranslation();

  useEffect(() => {
    // Aguardar um pouco para o Supabase processar a sessão
    const timer = setTimeout(() => {
      checkAuthStatus();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const checkAuthStatus = async () => {
    try {
      console.log("🔍 Verificando status de autenticação...");

      // Verificar se o usuário está autenticado (token já foi processado)
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        console.log("❌ Erro ao verificar usuário:", userError);
        setError("Erro ao verificar autenticação");
        setIsLoading(false);
        return;
      }

      if (user) {
        console.log("✅ Usuário autenticado para reset de senha:", user.id);

        // Verificar se é realmente um processo de recovery
        const { data: session } = await supabase.auth.getSession();
        console.log(
          "📱 Sessão atual:",
          session?.session?.access_token ? "Ativa" : "Inativa"
        );

        // Redirecionar para tela de nova senha
        setIsLoading(false);
        router.replace("/forgot-password/new-password");
      } else {
        console.log("❌ Usuário não autenticado");

        // Tentar capturar parâmetros da URL como fallback
        await handleURLParams();
      }
    } catch (err) {
      console.log("❌ Erro inesperado ao verificar auth:", err);
      setError("Erro inesperado. Tente novamente.");
      setIsLoading(false);
    }
  };

  const handleURLParams = async () => {
    try {
      // Verificar URL inicial
      const initialURL = await Linking.getInitialURL();
      console.log("🔗 URL inicial:", initialURL);

      if (initialURL && initialURL.includes("token=")) {
        parseURLAndProcess(initialURL);
      } else if (searchParams.token && searchParams.type) {
        // Fallback para parâmetros de navegação
        processResetToken(
          searchParams.token as string,
          searchParams.type as string
        );
      } else {
        setError(
          "Token de recuperação não encontrado. Tente solicitar um novo link."
        );
        setIsLoading(false);
      }
    } catch (err) {
      console.log("❌ Erro ao processar URL:", err);
      setError("Erro ao processar link de recuperação");
      setIsLoading(false);
    }
  };

  const parseURLAndProcess = (url: string) => {
    try {
      const parsedURL = Linking.parse(url);
      console.log("📋 URL parseada:", parsedURL);

      const token = parsedURL.queryParams?.token as string;
      const type = parsedURL.queryParams?.type as string;

      if (token && type) {
        processResetToken(token, type);
      } else {
        setError("Parâmetros inválidos no link");
        setIsLoading(false);
      }
    } catch (err) {
      console.log("❌ Erro ao fazer parse da URL:", err);
      setError("Link malformado");
      setIsLoading(false);
    }
  };

  const processResetToken = async (token: string, type: string) => {
    console.log("🔍 Processando token manualmente:", { token, type });

    if (type !== "recovery") {
      setError("Tipo de token inválido");
      setIsLoading(false);
      return;
    }

    try {
      setError(null);

      // Verificar o token de recuperação com Supabase
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: "recovery",
      });

      if (verifyError) {
        console.log("❌ Erro ao verificar token:", verifyError);
        setError("Token inválido ou expirado");
        setIsLoading(false);
        return;
      }

      console.log("✅ Token verificado manualmente:", data.user?.id);
      router.replace("/forgot-password/new-password");
    } catch (err) {
      console.log("❌ Erro ao processar token:", err);
      setError("Erro ao processar token");
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    router.push("/login");
  };

  const handleRequestNewLink = () => {
    router.push("/forgot-password");
  };

  if (isLoading) {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: "#fff" }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={{
            flex: 1,
            padding: 24,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" color="#111" />
          <Text style={{ marginTop: 16, color: "#555", textAlign: "center" }}>
            {t("forgotPassword.verifyingToken") ||
              "Verificando token de recuperação..."}
          </Text>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#fff" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text
          style={{
            fontWeight: "bold",
            fontSize: 20,
            marginBottom: 16,
            textAlign: "center",
          }}
        >
          ❌ Erro na Verificação
        </Text>

        <Text style={{ color: "#555", marginBottom: 32, textAlign: "center" }}>
          {error}
        </Text>

        <TouchableOpacity
          style={{
            backgroundColor: "#007AFF",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
            marginBottom: 16,
          }}
          onPress={handleRequestNewLink}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            Solicitar Novo Link
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
          }}
          onPress={handleBackToLogin}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            {t("forgotPassword.backToLogin") || "Voltar ao Login"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
