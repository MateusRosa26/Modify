import { useRouter, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { SafeLayout } from "../components/SafeLayout";
import {
  validateEmail,
  validateFullName,
  validatePhone,
  validateCPF,
  validateBirthDateDDMMYYYY,
  validateStrongPassword,
  validatePasswordConfirmation,
  formatPhone,
  formatCPF,
  formatDateDDMMYYYY,
  useValidation
} from "../utils/validation";

// Funções de formatação (mantidas para compatibilidade)
const applyCPFMask = (value: string) => formatCPF(value);
const applyPhoneMask = (value: string) => formatPhone(value);
const applyDateMask = (value: string) => formatDateDDMMYYYY(value);

export default function SignUp() {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams();
  const { validateForm } = useValidation();

  // Estados do formulário
  const [formData, setFormData] = useState({
    email: "",
    fullName: "",
    whatsapp: "",
    cpf: "",
    birthDate: "",
    instagram: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const userType = "CLIENT"; // Focando apenas no cadastro de usuário por enquanto

  // Função para atualizar campos do formulário
  const handleInputChange = (field: string, value: string) => {
    let processedValue = value;

    // Aplicar máscaras
    if (field === 'cpf') {
      processedValue = applyCPFMask(value);
    } else if (field === 'whatsapp') {
      processedValue = applyPhoneMask(value);
    } else if (field === 'birthDate') {
      processedValue = applyDateMask(value);
    }

    setFormData(prev => ({ ...prev, [field]: processedValue }));
    
    // Limpar erro do campo quando usuário começa a digitar
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };


  // Função para validar todo o formulário
  const validateSignupForm = () => {
    const validationFields = {
      email: { value: formData.email, validator: validateEmail },
      fullName: { value: formData.fullName, validator: validateFullName },
      whatsapp: { value: formData.whatsapp, validator: validatePhone },
      cpf: { value: formData.cpf, validator: validateCPF },
      birthDate: { value: formData.birthDate, validator: validateBirthDateDDMMYYYY },
      password: { value: formData.password, validator: validateStrongPassword },
      confirmPassword: { 
        value: formData.confirmPassword, 
        validator: (value: string) => validatePasswordConfirmation(formData.password, value)
      },
    };

    const { isValid, errors } = validateForm(validationFields);
    setErrors(errors);
    return isValid;
  };

  const handleRegister = async () => {
    if (!validateSignupForm()) {
      Alert.alert("Erro", "Por favor, corrija os erros no formulário");
      return;
    }

    setIsRegisterLoading(true);
    try {
      // Separar nome completo em primeiro e último nome
      const nameParts = formData.fullName.trim().split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');

      // Converter data de nascimento para formato ISO
      const dateParts = formData.birthDate.split('/');
      const birthDateISO = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;

      console.log("Iniciando registro com email:", formData.email);

      const { error, data } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            username: formData.email,
            first_name: firstName,
            last_name: lastName,
            user_type: userType,
          },
        },
      });

      if (error) {
        console.log("Erro no signUp:", error);
        Alert.alert("Erro", error.message || "Erro ao criar conta");
        setIsRegisterLoading(false);
        return;
      }

      console.log("Usuário criado no Auth:", data.user?.id);

      // Sincronizar perfil na tabela users
      if (data.user) {
        const { id } = data.user;
        console.log("Tentando inserir na tabela users com ID:", id);

        const { error: insertError, data: insertData } = await supabase
          .from("users")
          .insert([
            {
              id,
              email: formData.email,
              username: formData.email,
              first_name: firstName,
              last_name: lastName,
              user_type: userType,
              phone: formData.whatsapp.replace(/\D/g, ''),
              cpf: formData.cpf,
              birth_date: birthDateISO,
              is_verified: false,
              is_email_verified: false,
              is_active: true,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          ])
          .select();

        if (insertError) {
          console.log("Erro ao inserir na tabela users:", insertError);
          Alert.alert("Erro", "Erro ao salvar dados do usuário");
          setIsRegisterLoading(false);
          return;
        }

        console.log("Usuário inserido com sucesso na tabela users:", insertData);
      }

      Alert.alert(
        "Sucesso!", 
        "Conta criada com sucesso! Verifique seu e-mail para confirmar a conta.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/home")
          }
        ]
      );

    } catch (err) {
      console.log("Erro inesperado:", err);
      Alert.alert("Erro", "Erro inesperado ao criar conta");
    } finally {
      setIsRegisterLoading(false);
    }
  };

  return (
    <SafeLayout className="flex-1 bg-background-surface">
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView 
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <View className="px-6">
            {/* Header */}
            <View className="items-center pt-4 pb-8">
          <Image
            source={require("../assets/images/logo-modify-green.png")}
            className="w-32 h-16 mb-4"
            resizeMode="contain"
            accessibilityLabel="Logo Modify"
          />
          <Text className="text-2xl font-bold text-center text-text-primary">
            Criar Conta de Usuário
          </Text>
          <Text className="text-sm text-text-muted text-center mt-2">
            Preencha seus dados para começar
          </Text>
        </View>

        {/* Formulário */}
        <View className="space-y-4">
          {/* E-mail */}
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Seu melhor e-mail <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 ${errors.email ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="text-base"
                placeholder="exemplo@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
              />
            </View>
            {errors.email && <Text className="text-error-500 text-sm mt-1">{errors.email}</Text>}
          </View>

          {/* Nome Completo */}
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Nome Completo <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 ${errors.fullName ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="text-base"
                placeholder="Nome e sobrenome"
                autoCapitalize="words"
                value={formData.fullName}
                onChangeText={(value) => handleInputChange('fullName', value)}
              />
            </View>
            {errors.fullName && <Text className="text-error-500 text-sm mt-1">{errors.fullName}</Text>}
          </View>

          {/* WhatsApp */}
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              WhatsApp <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 ${errors.whatsapp ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="text-base"
                placeholder="(11) 99999-9999"
                keyboardType="phone-pad"
                value={formData.whatsapp}
                onChangeText={(value) => handleInputChange('whatsapp', value)}
              />
            </View>
            {errors.whatsapp && <Text className="text-error-500 text-sm mt-1">{errors.whatsapp}</Text>}
          </View>

          {/* CPF */}
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              CPF <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 ${errors.cpf ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="text-base"
                placeholder="000.000.000-00"
                keyboardType="numeric"
                value={formData.cpf}
                onChangeText={(value) => handleInputChange('cpf', value)}
              />
            </View>
            {errors.cpf && <Text className="text-error-500 text-sm mt-1">{errors.cpf}</Text>}
          </View>

          {/* Data de Nascimento */}
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Data de Nascimento <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 ${errors.birthDate ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="text-base"
                placeholder="DD/MM/AAAA"
                keyboardType="numeric"
                value={formData.birthDate}
                onChangeText={(value) => handleInputChange('birthDate', value)}
              />
            </View>
            {errors.birthDate && <Text className="text-error-500 text-sm mt-1">{errors.birthDate}</Text>}
            <Text className="text-xs text-text-muted mt-1">
              Você deve ter pelo menos 18 anos para se cadastrar
            </Text>
          </View>

          {/* Instagram */}
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Instagram <Text className="text-text-muted">(Opcional)</Text>
            </Text>
            <View className="border border-neutral-300 rounded-lg px-4 py-3">
              <TextInput
                className="text-base"
                placeholder="@seu_usuario"
                autoCapitalize="none"
                value={formData.instagram}
                onChangeText={(value) => handleInputChange('instagram', value)}
              />
            </View>
          </View>

          {/* Senha */}
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Senha <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 flex-row items-center ${errors.password ? 'border-error-500' : 'border-neutral-300'}`}>
                             <TextInput
                 className="flex-1 text-base"
                 placeholder="Digite sua senha"
                 secureTextEntry={!showPassword}
                 value={formData.password}
                 onChangeText={(value) => handleInputChange('password', value)}
               />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text className="text-icon-neutral">
                  <Ionicons 
                    name={showPassword ? "eye-off" : "eye"} 
                    size={20} 
                    color="currentColor" 
                  />
                </Text>
              </TouchableOpacity>
                         </View>
             
                           {/* Indicador de força da senha */}
              {formData.password.length > 0 && (
                <View className="mt-2">
                  {/* Barra de força com cores corretas */}
                  <View className="flex-row space-x-1 mb-2">
                    {[1, 2, 3, 4, 5].map((segment) => {
                      const length = formData.password.length;
                      const hasUpperCase = /[A-Z]/.test(formData.password);
                      const hasLowerCase = /[a-z]/.test(formData.password);
                      const hasNumber = /\d/.test(formData.password);
                      const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password);
                      
                      // Calcular força real baseada em critérios
                      let strength = 0;
                      if (length >= 1) strength++;
                      if (length >= 3) strength++;
                      if (length >= 6) strength++;
                      if (length >= 8) strength++;
                      if (length >= 10) strength++;
                      if (hasUpperCase) strength++;
                      if (hasLowerCase) strength++;
                      if (hasNumber) strength++;
                      if (hasSymbol) strength++;
                      
                      // Limitar força máxima a 5
                      strength = Math.min(strength, 5);
                      
                      // Cores baseadas na força usando as cores do Tailwind config
                      let color = 'bg-neutral-200'; // Cinza visível padrão
                      if (segment <= strength) {
                        if (strength <= 2) color = 'bg-passwordStrength-veryWeak';      // Vermelho
                        else if (strength <= 3) color = 'bg-passwordStrength-weak';    // Laranja
                        else if (strength <= 4) color = 'bg-passwordStrength-fair';    // Amarelo
                        else if (strength <= 5) color = 'bg-passwordStrength-good';    // Verde
                        else color = 'bg-passwordStrength-strong';                     // Esmeralda
                      }
                      
                      return (
                        <View key={segment} className={`h-2 flex-1 rounded-full ${color}`} />
                      );
                    })}
                  </View>
                 
                  {/* Texto descritivo da força */}
                  <Text className="text-xs text-text-muted mb-1">
                    {(() => {
                      const length = formData.password.length;
                      const hasUpperCase = /[A-Z]/.test(formData.password);
                      const hasLowerCase = /[a-z]/.test(formData.password);
                      const hasNumber = /\d/.test(formData.password);
                      const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password);
                      
                      let strength = 0;
                      if (length >= 1) strength++;
                      if (length >= 3) strength++;
                      if (length >= 6) strength++;
                      if (length >= 8) strength++;
                      if (length >= 10) strength++;
                      if (hasUpperCase) strength++;
                      if (hasLowerCase) strength++;
                      if (hasNumber) strength++;
                      if (hasSymbol) strength++;
                      strength = Math.min(strength, 5);
                      
                      if (strength <= 2) return "Muito fraca";
                      if (strength <= 3) return "Fraca";
                      if (strength <= 4) return "Média";
                      if (strength === 5) return "Forte";
                      return "Muito forte";
                    })()}
                  </Text>
                 
                  {/* Texto de requisitos específicos */}
                  <Text className="text-xs text-text-muted">
                    {formData.password.length < 8 ? "Mínimo 8 caracteres" :
                     !/[A-Z]/.test(formData.password) ? "Adicione uma letra maiúscula" :
                     !/[a-z]/.test(formData.password) ? "Adicione uma letra minúscula" :
                     !/\d/.test(formData.password) ? "Adicione um número" :
                     !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password) ? "Adicione um símbolo" :
                     formData.password.length < 12 ? "Adicione mais caracteres para maior segurança" :
                     "Senha forte! ✅"}
                  </Text>
                </View>
              )}
             
             {errors.password && <Text className="text-error-500 text-sm mt-1">{errors.password}</Text>}
          </View>

          {/* Confirmar Senha */}
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Confirmar Senha <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 flex-row items-center ${errors.confirmPassword ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="flex-1 text-base"
                placeholder="Digite a senha novamente"
                secureTextEntry={!showConfirmPassword}
                value={formData.confirmPassword}
                onChangeText={(value) => handleInputChange('confirmPassword', value)}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Text className="text-icon-neutral">
                  <Ionicons 
                    name={showConfirmPassword ? "eye-off" : "eye"} 
                    size={20} 
                    color="currentColor" 
                  />
                </Text>
              </TouchableOpacity>
            </View>
            {errors.confirmPassword && <Text className="text-error-500 text-sm mt-1">{errors.confirmPassword}</Text>}
          </View>
        </View>

        {/* Botão de Cadastro */}
        <TouchableOpacity
          className={`mt-8 py-4 rounded-full items-center ${isRegisterLoading ? 'bg-neutral-400' : 'bg-cta'}`}
          onPress={handleRegister}
          disabled={isRegisterLoading}
        >
          {isRegisterLoading ? (
            <ActivityIndicator color="currentColor" />
          ) : (
            <Text className="text-white font-bold text-base">
              Criar Conta
            </Text>
          )}
        </TouchableOpacity>

        {/* Link para Login */}
        <View className="flex-row items-center justify-center mt-6">
          <Text className="text-sm text-text-muted">
            Já tem uma conta?
          </Text>
          <TouchableOpacity onPress={() => router.push("/login")}>
            <Text className="font-bold ml-1 text-sm text-brand-500">
              Fazer login
            </Text>
          </TouchableOpacity>
        </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeLayout>
    );
}
