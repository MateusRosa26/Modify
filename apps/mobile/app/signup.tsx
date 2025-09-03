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

// Função para aplicar máscara de CPF
const applyCPFMask = (value: string) => {
  const numbers = value.replace(/\D/g, '');
  return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

// Função para aplicar máscara de telefone
const applyPhoneMask = (value: string) => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 11) {
    return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }
  return value;
};

// Função para aplicar máscara de data
const applyDateMask = (value: string) => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 8) {
    return numbers.replace(/(\d{2})(\d{2})(\d{4})/, '$1/$2/$3');
  }
  return value;
};

// Função para validar CPF
const validateCPF = (cpf: string) => {
  const numbers = cpf.replace(/\D/g, '');
  if (numbers.length !== 11) return false;
  
  // Verificar se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(numbers)) return false;
  
  // Validar primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(numbers[i]) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(numbers[9])) return false;
  
  // Validar segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(numbers[i]) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(numbers[10])) return false;
  
  return true;
};

// Função para validar senha forte
const validatePassword = (password: string) => {
  if (password.length < 8) {
    return "Senha deve ter pelo menos 8 caracteres";
  }
  
  if (!/[A-Z]/.test(password)) {
    return "Senha deve conter pelo menos uma letra maiúscula";
  }
  
  if (!/[a-z]/.test(password)) {
    return "Senha deve conter pelo menos uma letra minúscula";
  }
  
  if (!/\d/.test(password)) {
    return "Senha deve conter pelo menos um número";
  }
  
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return "Senha deve conter pelo menos um símbolo (!@#$%^&*...)";
  }
  
  return "";
};

// Função para validar email
const validateEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Função para validar data de nascimento
const validateBirthDate = (date: string) => {
  // Converter formato DD/MM/AAAA para AAAA-MM-DD
  const parts = date.split('/');
  if (parts.length !== 3) return 0;
  
  const day = parseInt(parts[0]);
  const month = parseInt(parts[1]) - 1; // Mês começa em 0
  const year = parseInt(parts[2]);
  
  const birthDate = new Date(year, month, day);
  const today = new Date();
  
  // Verificar se a data é válida
  if (birthDate.getDate() !== day || birthDate.getMonth() !== month || birthDate.getFullYear() !== year) {
    return 0;
  }
  
  const age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    return age - 1;
  }
  return age;
};

export default function SignUp() {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams();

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

  // Função para validar campos
  const validateField = (field: string, value: string) => {
    switch (field) {
      case 'email':
        if (!value) return "E-mail é obrigatório";
        if (!validateEmail(value)) return "E-mail inválido";
        break;
      case 'fullName':
        if (!value) return "Nome completo é obrigatório";
        if (value.trim().split(' ').length < 2) return "Digite nome e sobrenome";
        break;
      case 'whatsapp':
        if (!value) return "WhatsApp é obrigatório";
        if (value.replace(/\D/g, '').length < 11) return "WhatsApp inválido";
        break;
      case 'cpf':
        if (!value) return "CPF é obrigatório";
        if (!validateCPF(value)) return "CPF inválido";
        break;
      case 'birthDate':
        if (!value) return "Data de nascimento é obrigatória";
        if (value.length < 10) return "Data de nascimento incompleta";
        const age = validateBirthDate(value);
        if (age < 18) return "Você deve ter pelo menos 18 anos";
        if (age > 120) return "Data de nascimento inválida";
        break;
      case 'password':
        if (!value) return "Senha é obrigatória";
        const passwordError = validatePassword(value);
        if (passwordError) return passwordError;
        break;
      case 'confirmPassword':
        if (!value) return "Confirme sua senha";
        if (value !== formData.password) return "Senhas não coincidem";
        break;
    }
    return "";
  };

  // Função para validar todo o formulário
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    Object.keys(formData).forEach(field => {
      const error = validateField(field, formData[field as keyof typeof formData]);
      if (error) {
        newErrors[field] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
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
