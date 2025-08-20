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
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../hooks/use-auth";
import { supabase } from "../lib/supabase";

export default function Login() {
  const router = useRouter();
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<any>(null);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleLogin = async () => {
    setLoginError(null);
    setIsLoginLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const { error, data } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (error) {
        setLoginError(error);
        setIsLoginLoading(false);
        return;
      }

      // Verificar o tipo de usuário na tabela users
      if (data.user) {
        const { data: userProfile, error: profileError } = await supabase
          .from("users")
          .select("user_type")
          .eq("id", data.user.id)
          .single();

        if (profileError) {
          console.log("Erro ao buscar perfil:", profileError);
          // Se não conseguir buscar o perfil, redireciona para home
          router.push("/home");
          return;
        }

        console.log("Tipo de usuário:", userProfile?.user_type);

        // Redirecionar baseado no tipo de usuário
        if (userProfile?.user_type === "SELLER") {
          router.push("/seller-dashboard");
        } else {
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
    <View className="flex-1 justify-center items-center p-[6vw] bg-white">
      <View className="w-full items-center">
        <Image
          source={require("../assets/images/logo-modify-green.png")}
          className="w-[32vw] h-[16vh] mb-[2vh]"
          resizeMode="contain"
          accessibilityLabel="Logo Modify"
        />
      </View>
      <Text className="text-[6vw] font-bold mb-[3vh] text-center">
        {t("login.title").replace(
          /(\bempresa\b|\bapp\b|\bplataforma\b)/gi,
          "Modify"
        )}
      </Text>
      <TextInput
        className="w-full max-w-[340px] h-[6vh] border-b rounded-[3vw] px-[4vw] mb-[2vh] bg-white/80"
        placeholder={t("login.email")}
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        className="w-full max-w-[340px] h-[6vh] border-b rounded-[3vw] px-[4vw] mb-[2vh] bg-white/80"
        placeholder={t("login.password")}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {loginError && (
        <Text style={{ color: "red", marginBottom: 8 }}>
          {loginError instanceof Error ? loginError.message : "Login failed"}
        </Text>
      )}
      <View className="w-full max-w-[340px] items-end mb-[1vh]">
        <TouchableOpacity onPress={() => router.push("/forgot-password")}>
          <Text className="font-bold text-[3.5vw]">{t("login.forgot")}</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        className="max-w-[340px] bg-secondary py-[2vh] px-[8vw] rounded-[6vw] items-center mt-[1vh] mb-[2vh]"
        onPress={handleLogin}
        disabled={!email || !password || isLoginLoading}
      >
        {isLoginLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-bold text-[4vw]">
            {t("login.button")}
          </Text>
        )}
      </TouchableOpacity>

      <View className="flex-row items-center justify-center">
        <Text className="text-[3.5vw]">
          {t("login.noAccount").replace(
            /(\bempresa\b|\bapp\b|\bplataforma\b)/gi,
            "Modify"
          )}
        </Text>
        <TouchableOpacity onPress={() => router.push("/signup-type")}>
          <Text className="font-bold ml-[1.5vw] text-[3.5vw]">
            {t("login.signup")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
