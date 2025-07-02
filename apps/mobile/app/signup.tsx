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
import { useAuth } from "../hooks/use-auth";

export default function SignUp() {
  const router = useRouter();
  const { t } = useTranslation();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { register, isRegisterLoading, registerError } = useAuth();

  const handleRegister = async () => {
    try {
      await register({
        username: email,
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        user_type: "CLIENT",
      });
      router.push("/home");
    } catch (err) {
      // erro tratado pelo hook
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
        {t("signup.title").replace(
          /(\bempresa\b|\bapp\b|\bplataforma\b)/gi,
          "Modify"
        )}
      </Text>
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
            {t("signup.button")}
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
