import { useRouter, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Alert,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { SafeLayout } from "../components/SafeLayout";
import { supabase } from "../lib/supabase";

export default function VerifyEmail() {
  const router = useRouter();
  const { t } = useTranslation();
  const { email, token: urlToken } = useLocalSearchParams<{ email: string; token: string }>();
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Processar token automaticamente se vier do link
  useEffect(() => {
    if (urlToken && urlToken.trim()) {
      setToken(urlToken.trim());
      // Verificar automaticamente se veio do link
      const verifyFromLink = async () => {
        setIsLoading(true);
        setError(null);

        try {
          const { data, error } = await supabase.rpc(
            "verify_email_confirmation_token",
            {
              token: urlToken.trim(),
            }
          );

          if (error) {
            console.error("Erro na verificação:", error);
            setError(error.message || "Erro ao verificar código");
            return;
          }

          if (data && data.length > 0) {
            const result = data[0];
            console.log("📧 Resultado da verificação (link):", result);
            
            if (result.is_valid) {
              setSuccess(true);
              
              // Verificar tipo de usuário para redirecionar corretamente
              const { data: userData, error: userDataError } = await supabase
                .from('users')
                .select('user_type')
                .eq('id', result.user_id)
                .single();
              
              if (userDataError) {
                console.error("❌ Erro ao buscar tipo de usuário:", userDataError);
                setError("Erro ao verificar tipo de usuário. Tente fazer login.");
                return;
              }
              
              const userType = userData?.user_type;
              
              if (userType === 'SELLER') {
                Alert.alert(
                  "Email verificado!",
                  "Seu email foi verificado com sucesso. Agora você pode conectar com o Mercado Pago.",
                  [
                    {
                      text: "OK",
                      onPress: () => router.push("/seller-signup?step=3"),
                    },
                  ]
                );
              } else {
                Alert.alert(
                  "Email verificado!",
                  "Seu email foi verificado com sucesso. Você pode fazer login agora.",
                  [
                    {
                      text: "OK",
                      onPress: () => router.push("/login"),
                    },
                  ]
                );
              }
            } else {
              // Código inválido - NÃO redirecionar, apenas mostrar erro
              console.error("❌ Código inválido (link):", result.message);
              setError(result.message || "Código inválido. Por favor, verifique o código e tente novamente.");
              setSuccess(false);
              // NÃO redirecionar - deixar usuário na tela para tentar novamente
            }
          } else {
            // Nenhum resultado retornado - NÃO redirecionar
            console.error("❌ Nenhum resultado retornado da verificação (link)");
            setError("Código inválido. Por favor, verifique o código e tente novamente.");
            setSuccess(false);
            // NÃO redirecionar - deixar usuário na tela para tentar novamente
          }
        } catch (err) {
          console.error("Erro na verificação:", err);
          setError("Erro ao verificar código");
        } finally {
          setIsLoading(false);
        }
      };

      verifyFromLink();
    }
  }, [urlToken, router]);

  // Função para obter os últimos 6 dígitos do ID do usuário
  const getUserIdLastDigits = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        return user.id.slice(-6);
      }
      return null;
    } catch (error) {
      console.error("Erro ao obter ID do usuário:", error);
      return null;
    }
  };

  const handleVerifyToken = useCallback(async () => {
    if (!token.trim()) {
      setError("Por favor, digite o código de verificação");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Usar a função RPC para verificar o token
      const { data, error } = await supabase.rpc(
        "verify_email_confirmation_token",
        {
          token: token.trim(),
        }
      );

      if (error) {
        console.error("Erro na verificação:", error);
        setError(error.message || "Erro ao verificar código");
        return;
      }

      if (data && data.length > 0) {
        const result = data[0];
        console.log("📧 Resultado da verificação:", result);
        
        if (result.is_valid) {
          setSuccess(true);
          
          // Verificar tipo de usuário para redirecionar corretamente
          const { data: userData, error: userDataError } = await supabase
            .from('users')
            .select('user_type')
            .eq('id', result.user_id)
            .single();
          
          if (userDataError) {
            console.error("❌ Erro ao buscar tipo de usuário:", userDataError);
            setError("Erro ao verificar tipo de usuário. Tente fazer login.");
            return;
          }
          
          const userType = userData?.user_type;
          
          if (userType === 'SELLER') {
            Alert.alert(
              "Email verificado!",
              "Seu email foi verificado com sucesso. Agora você pode conectar com o Mercado Pago.",
              [
                {
                  text: "OK",
                  onPress: () => router.push("/seller-signup?step=3"),
                },
              ]
            );
          } else {
            Alert.alert(
              "Email verificado!",
              "Seu email foi verificado com sucesso. Você pode fazer login agora.",
              [
                {
                  text: "OK",
                  onPress: () => router.push("/login"),
                },
              ]
            );
          }
        } else {
          // Código inválido - NÃO redirecionar, apenas mostrar erro
          console.error("❌ Código inválido:", result.message);
          setError(result.message || "Código inválido. Por favor, verifique o código e tente novamente.");
          setSuccess(false);
          // NÃO redirecionar - deixar usuário na tela para tentar novamente
        }
      } else {
        // Nenhum resultado retornado - NÃO redirecionar
        console.error("❌ Nenhum resultado retornado da verificação");
        setError("Código inválido. Por favor, verifique o código e tente novamente.");
        setSuccess(false);
        // NÃO redirecionar - deixar usuário na tela para tentar novamente
      }
    } catch (err) {
      console.error("Erro na verificação:", err);
      setError("Erro ao verificar código");
    } finally {
      setIsLoading(false);
    }
  }, [token, router]);

  const handleResendCode = async () => {
    if (!email) {
      setError("Email não encontrado");
      return;
    }

    setIsResending(true);
    setError(null);

    try {
      const { data, error } = await supabase.rpc("request_email_verification", {
        p_email: email,
      });

      if (error) {
        console.error("Erro ao reenviar:", error);
        setError(error.message || "Erro ao reenviar código");
        return;
      }

      Alert.alert(
        "Código reenviado",
        "Um novo código de verificação foi enviado para seu email."
      );
    } catch (err) {
      console.error("Erro ao reenviar:", err);
      setError("Erro ao reenviar código");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <SafeLayout className="flex-1 bg-background-surface">
      <View className="flex-1 justify-start items-center px-8 pt-4 pb-8">
        <View className="w-full items-center mb-8">
          <Image
            source={require("../assets/images/logo-modify-green.png")}
            className="w-32 h-32 mb-6"
            resizeMode="contain"
            accessibilityLabel="Logo Modify"
          />
        </View>

        <Text className="text-2xl font-bold mb-4 text-center text-text-primary">
          Verificar Email
        </Text>

        <Text className="text-base text-text-muted text-center mb-8 px-4">
          Digite o código de verificação que enviamos para:
        </Text>

        <Text className="text-sm text-text-muted text-center mb-4 px-4">
          Se não recebeu o email, use os últimos 6 dígitos do seu ID de usuário
        </Text>

        <Text className="text-base font-semibold text-brand-500 mb-8">
          {email}
        </Text>

        <View className="w-full max-w-md mb-6">
          <TextInput
            className="w-full h-14 border-2 rounded-xl px-5 bg-background-surface text-lg text-center font-mono border-neutral-200"
            placeholder="Digite o código"
            value={token}
            onChangeText={setToken}
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
          />
        </View>

        {error && (
          <Text className="text-error-500 text-sm mb-4 text-center px-4">
            {error}
          </Text>
        )}

        <TouchableOpacity
          className={`w-full max-w-md py-4 px-8 rounded-xl items-center mb-6 ${
            !token.trim() || isLoading ? "bg-neutral-300" : "bg-cta"
          }`}
          onPress={handleVerifyToken}
          disabled={!token.trim() || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-bold text-lg">
              Verificar Email
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="py-3 items-center mb-4"
          onPress={handleResendCode}
          disabled={isResending}
        >
          {isResending ? (
            <ActivityIndicator color="#666" />
          ) : (
            <Text className="text-brand-500 font-semibold text-base">
              Reenviar código
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="py-3 items-center mb-4"
          onPress={async () => {
            const lastDigits = await getUserIdLastDigits();
            if (lastDigits) {
              Alert.alert(
                "Código de Fallback",
                `Use os últimos 6 dígitos do seu ID: ${lastDigits}`,
                [{ text: "OK" }]
              );
            } else {
              Alert.alert("Erro", "Não foi possível obter o ID do usuário");
            }
          }}
        >
          <Text className="text-brand-500 font-medium text-base">
            Não recebeu o email? Clique aqui
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="py-3 items-center"
          onPress={() => router.push("/login")}
        >
          <Text className="text-text-muted font-medium text-base">
            Voltar para o Login
          </Text>
        </TouchableOpacity>
      </View>
    </SafeLayout>
  );
}
