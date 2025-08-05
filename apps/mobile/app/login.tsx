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
import { currentUser as mockClientUser } from "../mock/data/user";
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

  // Usuário mock para vendedor
  const mockSellerUser = {
    ...mockClientUser,
    id: "seller_001",
    name: "Maria Vendedora",
  } as typeof mockClientUser;

  const handleLogin = async () => {
    setLoginError(null);
    setIsLoginLoading(true);
    try {
      const { error, data } = await supabase.auth.signInWithPassword({
        email,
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

  const handleMockLogin = async (type: "client" | "seller") => {
    const user = type === "client" ? mockClientUser : mockSellerUser;

    // Armazena token fake para simular sessão ativa
    await AsyncStorage.setItem("modify_token", "mock-token");

    // Preenche cache com dados do usuário
    queryClient.setQueryData(["auth", "user"], user);

    // Redireciona conforme papel
    router.push(type === "client" ? "/home" : "/seller-dashboard");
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

      {/* Botões de acesso rápido usando dados mock */}
      <View className="w-full max-w-[340px] flex-col gap-y-[1vh] mb-[2vh]">
        <TouchableOpacity
          className="bg-primary/90 py-[2vh] px-[8vw] rounded-[6vw] items-center"
          onPress={() => handleMockLogin("client")}
        >
          <Text className="text-white font-bold text-[4vw]">
            Entrar como Usuário
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-primary py-[2vh] px-[8vw] rounded-[6vw] items-center"
          onPress={() => handleMockLogin("seller")}
        >
          <Text className="text-white font-bold text-[4vw]">
            Entrar como Vendedor
          </Text>
        </TouchableOpacity>
      </View>
      <View className="flex-row justify-center items-center mb-[2vh]">
        <View className="w-[10vw] h-[10vw] rounded-full overflow-hidden bg-white mx-[2vw] items-center justify-center">
          <Image
            source={require("../assets/images/apple.png")}
            className="w-full h-full"
            resizeMode="contain"
          />
        </View>
        <View className="w-[10vw] h-[10vw] rounded-full overflow-hidden bg-white mx-[2vw] items-center justify-center">
          <Image
            source={require("../assets/images/google.png")}
            className="w-full h-full"
            resizeMode="contain"
          />
        </View>
        <View className="w-[10vw] h-[10vw] rounded-full overflow-hidden bg-white mx-[2vw] items-center justify-center">
          <Image
            source={require("../assets/images/facebook.png")}
            className="w-full h-full"
            resizeMode="contain"
          />
        </View>
      </View>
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
