import { useRouter, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function SignUp() {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userType, setUserType] = useState<"CLIENT" | "SELLER">("CLIENT");
  const [registerError, setRegisterError] = useState<any>(null);
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);

  // Receber o tipo de usuário dos parâmetros da rota
  useEffect(() => {
    if (params.userType) {
      setUserType(params.userType as "CLIENT" | "SELLER");
    }
  }, [params.userType]);

  const handleRegister = async () => {
    setRegisterError(null);
    setIsRegisterLoading(true);
    try {
      console.log("Iniciando registro com email:", email, "tipo:", userType);

      const normalizedEmail = email.trim().toLowerCase();
      const { error, data } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            username: normalizedEmail,
            first_name: firstName,
            last_name: lastName,
            user_type: userType,
          },
        },
      });

      if (error) {
        console.log("Erro no signUp:", error);
        setRegisterError(error);
        setIsRegisterLoading(false);
        return;
      }

      console.log("Usuário criado no Auth:", data.user?.id);

      // Sincronizar perfil na tabela users
      if (data.user) {
        const { id } = data.user;
        console.log("Sincronizando perfil na tabela users com ID:", id);

        // UPSERT por ID para evitar duplicidade por email
        const upsertPayload = {
          id,
          email: normalizedEmail,
          username: normalizedEmail,
          first_name: firstName,
          last_name: lastName,
          user_type: userType,
          phone: "",
          birth_date: null,
          is_verified: false,
          is_phone_verified: false,
          is_email_verified: false,
          is_active: true,
          is_premium: false,
          premium_expires_at: null,
          last_active: new Date().toISOString(),
          preferred_language: "pt-br",
          preferred_currency: "BRL",
          timezone: "America/Sao_Paulo",
          email_notifications: true,
          sms_notifications: false,
          marketing_emails: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as const;

        const { error: upsertError, data: upsertData } = await supabase
          .from("users")
          .upsert(upsertPayload, { onConflict: "id" })
          .select();

        if (upsertError) {
          console.log("Erro ao upsert na tabela users:", upsertError);
          setRegisterError(upsertError);
          setIsRegisterLoading(false);
          return;
        }

        console.log(
          "Usuário sincronizado com sucesso na tabela users:",
          upsertData
        );

        // Se for SELLER, criar perfil do vendedor (seller_profiles)
        if (userType === "SELLER") {
          try {
            const { error: sellerErr } = await supabase
              .from("seller_profiles")
              .insert([
                {
                  user_id: id,
                  brand_name:
                    `${firstName} ${lastName}`.trim() || normalizedEmail,
                  bio: "",
                  specializations: [],
                  experience_level: "BEGINNER",
                  years_of_experience: 0,
                  profile_image: null,
                  portfolio_images: [],
                  website_url: null,
                  instagram_handle: null,
                  min_price_range: null,
                  max_price_range: null,
                  accepts_custom_orders: true,
                  accepts_upcycling: false,
                  lead_time_days: 14,
                  total_orders: 0,
                  completed_orders: 0,
                  average_rating: 0,
                  total_reviews: 0,
                  is_verified: false,
                  is_active: true,
                  is_accepting_orders: true,
                },
              ]);
            if (sellerErr) {
              console.log("Erro ao criar seller_profiles:", sellerErr);
            }
          } catch (e) {
            console.log(
              "Tabela seller_profiles ausente ou RLS bloqueando; seguir sem bloquear cadastro.",
              e
            );
          }
        }
      }

      // Redirecionar baseado no tipo de usuário
      if (userType === "SELLER") {
        router.replace("/seller-dashboard");
      } else {
        router.replace("/home");
      }
    } catch (err) {
      console.log("Erro inesperado:", err);
      setRegisterError(err);
    } finally {
      setIsRegisterLoading(false);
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
        {userType === "SELLER"
          ? "Criar Conta de Vendedor"
          : t("signup.title").replace(
              /(\bempresa\b|\bapp\b|\bplataforma\b)/gi,
              "Modify"
            )}
      </Text>

      {/* Indicador do tipo de conta selecionado */}
      <View className="w-full max-w-[340px] mb-[2vh]">
        <View className="bg-gray-100 rounded-[3vw] p-[2vh] items-center">
          <Text className="text-[4vw] font-medium text-gray-700">
            {userType === "CLIENT"
              ? "👤 Conta de Usuário"
              : "🏪 Conta de Vendedor"}
          </Text>
          <Text className="text-[3vw] text-gray-500 mt-1">
            {userType === "CLIENT"
              ? "Para comprar produtos"
              : "Para vender seus produtos"}
          </Text>
        </View>
      </View>

      <TextInput
        className="w-full max-w-[340px] h-[6vh] border-b border-black rounded-[3vw] px-[4vw] mb-[2vh] bg-white/80"
        placeholder={t("signup.name")}
        value={firstName}
        onChangeText={setFirstName}
      />
      <TextInput
        className="w-full max-w-[340px] h-[6vh] border-b border-black rounded-[3vw] px-[4vw] mb-[2vh] bg-white/80"
        placeholder={t("signup.surname") || "Sobrenome"}
        value={lastName}
        onChangeText={setLastName}
      />
      <TextInput
        className="w-full max-w-[340px] h-[6vh] border-b border-black rounded-[3vw] px-[4vw] mb-[2vh] bg-white/80"
        placeholder={t("signup.email")}
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        className="w-full max-w-[340px] h-[6vh] border-b border-black rounded-[3vw] px-[4vw] mb-[2vh] bg-white/80"
        placeholder={t("signup.password")}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        className="w-full max-w-[340px] h-[6vh] border-b border-black rounded-[3vw] px-[4vw] mb-[2vh] bg-white/80"
        placeholder={t("signup.confirmPassword")}
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />
      {registerError && (
        <Text style={{ color: "red", marginBottom: 8 }}>
          {registerError instanceof Error
            ? registerError.message
            : "Registration failed"}
        </Text>
      )}
      <TouchableOpacity
        className="max-w-[340px] bg-secondary py-[2vh] px-[8vw] rounded-[6vw] items-center mt-[1vh] mb-[2vh]"
        onPress={handleRegister}
        disabled={
          !firstName ||
          !lastName ||
          !email ||
          !password ||
          !confirmPassword ||
          password !== confirmPassword ||
          isRegisterLoading
        }
      >
        {isRegisterLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-bold text-[4vw]">
            {userType === "SELLER"
              ? "Criar Conta de Vendedor"
              : t("signup.button")}
          </Text>
        )}
      </TouchableOpacity>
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
          {t("signup.alreadyAccount").replace(
            /(\bempresa\b|\bapp\b|\bplataforma\b)/gi,
            "Modify"
          )}
        </Text>
        <TouchableOpacity onPress={() => router.push("/login")}>
          <Text className="font-bold ml-[1.5vw] text-[3.5vw]">
            {t("signup.login")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
