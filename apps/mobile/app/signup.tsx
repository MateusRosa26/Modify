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
import { EmailService } from "../utils/email";
import { applyCEPMask, validateCEP } from "../utils/address-validation";
import { validateStrongPassword, validatePasswordConfirmation } from "../utils/validation";
import { TermosDeUsoModal } from "../components/TermosDeUsoModal";

// Função para aplicar máscara de CPF
const applyCPFMask = (value: string) => {
  const numbers = value.replace(/\D/g, '');
  return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

// Função para aplicar máscara de telefone
const applyPhoneMask = (value: string) => {
  const numbers = value.replace(/\D/g, '');
  // Limitar a 11 dígitos (DDD + 8 ou 9 dígitos)
  const limitedNumbers = numbers.slice(0, 11);
  
  if (limitedNumbers.length === 11) {
    // Celular: (XX) 9XXXX-XXXX
    return limitedNumbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (limitedNumbers.length === 10) {
    // Fixo: (XX) XXXX-XXXX
    return limitedNumbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  } else if (limitedNumbers.length > 0) {
    // Formatação parcial durante a digitação
    if (limitedNumbers.length <= 2) {
      return `(${limitedNumbers}`;
    } else if (limitedNumbers.length <= 7) {
      return limitedNumbers.replace(/(\d{2})(\d+)/, '($1) $2');
    } else if (limitedNumbers.length <= 10) {
      return limitedNumbers.replace(/(\d{2})(\d{4})(\d+)/, '($1) $2-$3');
    }
  }
  
  return limitedNumbers;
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

// Função para verificar requisitos da senha individualmente
const checkPasswordRequirements = (password: string) => {
  return {
    minLength: password.length >= 8,
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  };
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
    gender: "" as "" | "MASCULINO" | "FEMININO" | "PREFIRO_NAO_INFORMAR",
    instagram: "",
    password: "",
    confirmPassword: "",
    // Campos de endereço
    addressType: "" as "" | "HOME" | "WORK" | "OTHER",
    cep: "",
    street_address: "",
    address_number: "",
    address_line_2: "",
    city: "",
    state: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoadingCEP, setIsLoadingCEP] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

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
    } else if (field === 'cep') {
      processedValue = applyCEPMask(value);
    }

    setFormData(prev => ({ ...prev, [field]: processedValue }));
    
    // Limpar erro do campo quando usuário começa a digitar
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }

    // Buscar CEP automaticamente quando completo
    if (field === 'cep' && processedValue.replace(/\D/g, '').length === 8) {
      fetchCEP(processedValue);
    }
  };

  // Função para buscar CEP via ViaCEP
  const fetchCEP = async (cep: string) => {
    const cleanCEP = cep.replace(/\D/g, '');
    if (cleanCEP.length !== 8) return;
    
    setIsLoadingCEP(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
      const data = await response.json();
      
      if (data.erro) {
        setErrors(prev => ({ ...prev, cep: "CEP não encontrado" }));
        setIsLoadingCEP(false);
        return;
      }
      
      // Preencher campos automaticamente
      setFormData(prev => ({
        ...prev,
        street_address: data.logradouro || "",
        city: data.localidade || "",
        state: data.uf || "",
        cep: data.cep || prev.cep,
      }));
      
      // Limpar erro de CEP se existir
      if (errors.cep) {
        setErrors(prev => ({ ...prev, cep: "" }));
      }
    } catch (error) {
      console.log("Erro ao buscar CEP:", error);
      setErrors(prev => ({ ...prev, cep: "Erro ao buscar CEP" }));
    } finally {
      setIsLoadingCEP(false);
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
      case 'gender':
        if (!value) return "Gênero é obrigatório";
        break;
      case 'password':
        if (!value) return "Senha é obrigatória";
        const passwordValidation = validateStrongPassword(value);
        if (!passwordValidation.isValid) return passwordValidation.error || "Senha inválida";
        break;
      case 'confirmPassword':
        if (!value) return "Confirme sua senha";
        const confirmValidation = validatePasswordConfirmation(formData.password, value);
        if (!confirmValidation.isValid) return confirmValidation.error || "Senhas não coincidem";
        break;
      case 'addressType':
        if (!value) return "Tipo de endereço é obrigatório";
        break;
      case 'cep':
        if (!value) return "CEP é obrigatório";
        if (!validateCEP(value)) return "CEP inválido";
        break;
      case 'street_address':
        if (!value) return "Endereço é obrigatório";
        if (value.trim().length < 3) return "Endereço deve ter pelo menos 3 caracteres";
        break;
      case 'address_number':
        if (!value) return "Número é obrigatório";
        break;
      case 'city':
        if (!value) return "Cidade é obrigatória";
        break;
      case 'state':
        if (!value) return "Estado é obrigatório";
        break;
    }
    return "";
  };

  // Função para validar todo o formulário
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    Object.keys(formData).forEach(field => {
      const value = formData[field as keyof typeof formData];
      const error = validateField(field, String(value || ''));
      if (error) {
        newErrors[field] = error;
      }
    });

    // Validar aceite dos termos
    if (!acceptedTerms) {
      newErrors.terms = "Você deve aceitar os termos de uso para continuar";
    }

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
          // Removido emailRedirectTo - usando sistema próprio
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
              gender: formData.gender || null,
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

        // Salvar endereço do usuário
        try {
          const addressType = formData.addressType === "OTHER" ? "HOME" : formData.addressType;
          const addressLabel = formData.addressType === "OTHER" ? "Outro" : 
                              formData.addressType === "HOME" ? "Casa" : "Trabalho";

          // Concatenar número ao endereço se fornecido
          const fullStreetAddress = formData.address_number
            ? `${formData.street_address}, ${formData.address_number}`.trim()
            : formData.street_address;

          const { error: addressError } = await supabase
            .from("addresses")
            .insert({
              user_id: id,
              address_type: addressType as "HOME" | "WORK",
              label: addressLabel,
              street_address: fullStreetAddress,
              address_line_2: formData.address_line_2 || null,
              city: formData.city,
              state: formData.state,
              postal_code: formData.cep.replace(/\D/g, ''),
              country: "Brasil",
              is_default: true, // Primeiro endereço é sempre padrão
              is_active: true,
            });

          if (addressError) {
            console.log("Erro ao salvar endereço:", addressError);
            // Não bloquear o cadastro se o endereço falhar, apenas logar o erro
          } else {
            console.log("Endereço salvo com sucesso");
          }
        } catch (addressErr) {
          console.log("Erro ao salvar endereço:", addressErr);
          // Não bloquear o cadastro se o endereço falhar
        }
      }

      // Verificar se o email já foi verificado permanentemente
      try {
        const { data: isVerified } = await supabase.rpc("is_email_permanently_verified", {
          p_email: formData.email,
        });

        if (isVerified) {
          console.log("Email já foi verificado permanentemente, pulando verificação");
          
          // Marcar como verificado se não estiver
          await supabase.rpc("mark_email_permanently_verified", {
            p_email: formData.email,
          });
          
          Alert.alert(
            "Sucesso!", 
            "Conta criada com sucesso! Seu email já foi verificado anteriormente.",
            [
              {
                text: "OK",
                onPress: () => router.push("/login")
              }
            ]
          );
          return;
        }
      } catch (verifyErr) {
        console.log("Erro ao verificar status de verificação:", verifyErr);
      }

      // Solicitar verificação de email usando sistema próprio
      try {
        const { error: emailError } = await supabase.rpc("request_email_verification", {
          p_email: formData.email,
        });

        if (emailError) {
          console.log("Erro ao solicitar verificação de email:", emailError);
        } else {
          console.log("Email de verificação solicitado com sucesso");
          
          // Enviar email usando sistema próprio
          try {
            const emailService = EmailService.getInstance();
            // Obter token real da função RPC
            const { data: tokenData } = await supabase.rpc("get_user_confirmation_token", {
              p_email: formData.email
            });
            
            const emailSent = await emailService.sendVerificationEmail(
              formData.email,
              tokenData?.token || "generated-token",
              tokenData?.fallback_code || "123456"
            );

            if (emailSent) {
              console.log("Email enviado com sucesso");
            } else {
              console.log("Erro ao enviar email");
            }
          } catch (emailSendErr) {
            console.log("Erro ao enviar email:", emailSendErr);
          }
        }
      } catch (emailErr) {
        console.log("Erro ao solicitar verificação de email:", emailErr);
      }

      Alert.alert(
        "Sucesso!", 
        "Conta criada com sucesso! Verifique seu e-mail para confirmar a conta.",
        [
          {
            text: "OK",
            onPress: () => router.push({
              pathname: "/verify-email",
              params: { email: formData.email }
            })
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
          contentContainerStyle={{ paddingBottom: 60 }}
        >
          <View className="px-6 pt-6">
            {/* Header */}
            <View className="items-center pb-8">
          <Image
            source={require("../assets/images/logo-modify-green.png")}
            className="w-32 h-16 mb-5"
            resizeMode="contain"
            accessibilityLabel="Logo Modify"
          />
          <Text className="text-2xl font-bold text-center text-text-primary mb-2">
            Conta de usuário
          </Text>
          <Text className="text-sm text-text-muted text-center">
            Preencha seus dados para começar
          </Text>
        </View>

        {/* Formulário */}
        <View>
          {/* E-mail */}
          <View className="mb-5">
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
          <View className="mb-5">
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
          <View className="mb-5">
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
                maxLength={15}
              />
            </View>
            {errors.whatsapp && <Text className="text-error-500 text-sm mt-1">{errors.whatsapp}</Text>}
          </View>

          {/* CPF */}
          <View className="mb-5">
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
          <View className="mb-5">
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

          {/* Gênero */}
          <View className="mb-5">
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Gênero <Text className="text-error-500">*</Text>
            </Text>
            <View className="flex-row flex-wrap gap-2">
              <TouchableOpacity
                onPress={() => handleInputChange('gender', 'MASCULINO')}
                className={`px-4 py-3 rounded-lg border ${
                  formData.gender === 'MASCULINO'
                    ? 'border-cta bg-cta/10'
                    : errors.gender
                    ? 'border-error-500 bg-white'
                    : 'border-neutral-300 bg-white'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  formData.gender === 'MASCULINO' ? 'text-cta' : 'text-text-primary'
                }`}>
                  Masculino
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleInputChange('gender', 'FEMININO')}
                className={`px-4 py-3 rounded-lg border ${
                  formData.gender === 'FEMININO'
                    ? 'border-cta bg-cta/10'
                    : errors.gender
                    ? 'border-error-500 bg-white'
                    : 'border-neutral-300 bg-white'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  formData.gender === 'FEMININO' ? 'text-cta' : 'text-text-primary'
                }`}>
                  Feminino
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleInputChange('gender', 'PREFIRO_NAO_INFORMAR')}
                className={`px-4 py-3 rounded-lg border ${
                  formData.gender === 'PREFIRO_NAO_INFORMAR'
                    ? 'border-cta bg-cta/10'
                    : errors.gender
                    ? 'border-error-500 bg-white'
                    : 'border-neutral-300 bg-white'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  formData.gender === 'PREFIRO_NAO_INFORMAR' ? 'text-cta' : 'text-text-primary'
                }`}>
                  Prefiro não informar
                </Text>
              </TouchableOpacity>
            </View>
            {errors.gender && <Text className="text-error-500 text-sm mt-1">{errors.gender}</Text>}
          </View>

          {/* Instagram */}
          <View className="mb-5">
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
          <View className="mb-5">
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Senha <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 flex-row items-center ${errors.password ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="flex-1 text-base"
                placeholder="Mínimo 8 caracteres"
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
            {errors.password && <Text className="text-error-500 text-sm mt-1">{errors.password}</Text>}
            
            {/* Validação Visual da Senha */}
            {formData.password.length > 0 && (
              <View className="mt-3 bg-neutral-50 rounded-lg p-3 border border-neutral-200">
                <Text className="text-xs font-medium text-text-secondary mb-2">
                  Requisitos da senha:
                </Text>
                {(() => {
                  const requirements = checkPasswordRequirements(formData.password);
                  const allValid = Object.values(requirements).every(v => v);
                  
                  return (
                    <View>
                      <View className="flex-row items-center mb-1.5">
                        <Ionicons 
                          name={requirements.minLength ? "checkmark-circle" : "close-circle"} 
                          size={16} 
                          color={requirements.minLength ? "#10b981" : "#ef4444"} 
                        />
                        <Text className={`text-xs ml-2 ${requirements.minLength ? 'text-emerald-600' : 'text-red-500'}`}>
                          Pelo menos 8 caracteres
                        </Text>
                      </View>
                      <View className="flex-row items-center mb-1.5">
                        <Ionicons 
                          name={requirements.hasUpperCase ? "checkmark-circle" : "close-circle"} 
                          size={16} 
                          color={requirements.hasUpperCase ? "#10b981" : "#ef4444"} 
                        />
                        <Text className={`text-xs ml-2 ${requirements.hasUpperCase ? 'text-emerald-600' : 'text-red-500'}`}>
                          Uma letra maiúscula
                        </Text>
                      </View>
                      <View className="flex-row items-center mb-1.5">
                        <Ionicons 
                          name={requirements.hasLowerCase ? "checkmark-circle" : "close-circle"} 
                          size={16} 
                          color={requirements.hasLowerCase ? "#10b981" : "#ef4444"} 
                        />
                        <Text className={`text-xs ml-2 ${requirements.hasLowerCase ? 'text-emerald-600' : 'text-red-500'}`}>
                          Uma letra minúscula
                        </Text>
                      </View>
                      <View className="flex-row items-center mb-1.5">
                        <Ionicons 
                          name={requirements.hasNumber ? "checkmark-circle" : "close-circle"} 
                          size={16} 
                          color={requirements.hasNumber ? "#10b981" : "#ef4444"} 
                        />
                        <Text className={`text-xs ml-2 ${requirements.hasNumber ? 'text-emerald-600' : 'text-red-500'}`}>
                          Um número
                        </Text>
                      </View>
                      <View className="flex-row items-center">
                        <Ionicons 
                          name={requirements.hasSpecialChar ? "checkmark-circle" : "close-circle"} 
                          size={16} 
                          color={requirements.hasSpecialChar ? "#10b981" : "#ef4444"} 
                        />
                        <Text className={`text-xs ml-2 ${requirements.hasSpecialChar ? 'text-emerald-600' : 'text-red-500'}`}>
                          Um caractere especial (!@#$%^&*...)
                        </Text>
                      </View>
                      {allValid && (
                        <View className="mt-2 pt-2 border-t border-emerald-200">
                          <View className="flex-row items-center">
                            <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                            <Text className="text-xs font-semibold text-emerald-600 ml-2">
                              Senha válida e segura!
                            </Text>
                          </View>
                        </View>
                      )}
                    </View>
                  );
                })()}
              </View>
            )}
          </View>

          {/* Confirmar Senha */}
          <View className="mb-5">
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

          {/* Divisor */}
          <View className="mt-8 mb-6">
            <View className="border-t border-neutral-200 mb-5" />
            <Text className="text-lg font-bold text-text-primary">
              Endereço
            </Text>
          </View>

          {/* Tipo de Endereço */}
          <View className="mb-5">
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Tipo de Endereço <Text className="text-error-500">*</Text>
            </Text>
            <View className="flex-row flex-wrap gap-2">
              <TouchableOpacity
                onPress={() => handleInputChange('addressType', 'HOME')}
                className={`px-4 py-3 rounded-lg border ${
                  formData.addressType === 'HOME'
                    ? 'border-cta bg-cta/10'
                    : errors.addressType
                    ? 'border-error-500 bg-white'
                    : 'border-neutral-300 bg-white'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  formData.addressType === 'HOME' ? 'text-cta' : 'text-text-primary'
                }`}>
                  Casa
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleInputChange('addressType', 'WORK')}
                className={`px-4 py-3 rounded-lg border ${
                  formData.addressType === 'WORK'
                    ? 'border-cta bg-cta/10'
                    : errors.addressType
                    ? 'border-error-500 bg-white'
                    : 'border-neutral-300 bg-white'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  formData.addressType === 'WORK' ? 'text-cta' : 'text-text-primary'
                }`}>
                  Trabalho
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleInputChange('addressType', 'OTHER')}
                className={`px-4 py-3 rounded-lg border ${
                  formData.addressType === 'OTHER'
                    ? 'border-cta bg-cta/10'
                    : errors.addressType
                    ? 'border-error-500 bg-white'
                    : 'border-neutral-300 bg-white'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  formData.addressType === 'OTHER' ? 'text-cta' : 'text-text-primary'
                }`}>
                  Outro
                </Text>
              </TouchableOpacity>
            </View>
            {errors.addressType && <Text className="text-error-500 text-sm mt-1">{errors.addressType}</Text>}
          </View>

          {/* CEP */}
          <View className="mb-5">
            <Text className="text-sm font-medium text-text-secondary mb-2">
              CEP <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 flex-row items-center ${errors.cep ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="flex-1 text-base"
                placeholder="00000-000"
                keyboardType="numeric"
                value={formData.cep}
                onChangeText={(value) => handleInputChange('cep', value)}
                maxLength={9}
              />
              {isLoadingCEP && (
                <ActivityIndicator size="small" color="#FFA368" />
              )}
            </View>
            {errors.cep && <Text className="text-error-500 text-sm mt-1">{errors.cep}</Text>}
            <Text className="text-xs text-text-muted mt-1">
              O endereço será preenchido automaticamente
            </Text>
          </View>

          {/* Endereço */}
          <View className="mb-5">
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Endereço <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 ${errors.street_address ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="text-base"
                placeholder="Rua, avenida, logradouro"
                value={formData.street_address}
                onChangeText={(value) => handleInputChange('street_address', value)}
                editable={!isLoadingCEP}
              />
            </View>
            {errors.street_address && <Text className="text-error-500 text-sm mt-1">{errors.street_address}</Text>}
          </View>

          {/* Número */}
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Número <Text className="text-error-500">*</Text>
            </Text>
            <View className={`border rounded-lg px-4 py-3 ${errors.address_number ? 'border-error-500' : 'border-neutral-300'}`}>
              <TextInput
                className="text-base"
                placeholder="123"
                value={formData.address_number}
                onChangeText={(value) => handleInputChange('address_number', value)}
                keyboardType="default"
              />
            </View>
            {errors.address_number && <Text className="text-error-500 text-sm mt-1">{errors.address_number}</Text>}
          </View>

          {/* Complemento */}
          <View className="mb-5">
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Complemento <Text className="text-text-muted">(Opcional)</Text>
            </Text>
            <View className="border border-neutral-300 rounded-lg px-4 py-3">
              <TextInput
                className="text-base"
                placeholder="Apartamento, bloco, referência..."
                value={formData.address_line_2}
                onChangeText={(value) => handleInputChange('address_line_2', value)}
              />
            </View>
          </View>
        </View>

        {/* Checkbox de Termos de Uso */}
        <View className="mb-6 mt-4">
          <View className="flex-row items-start">
            <TouchableOpacity
              onPress={() => setAcceptedTerms(!acceptedTerms)}
              className="mr-3 mt-0.5"
              activeOpacity={0.7}
            >
              <View className={`w-5 h-5 rounded border-2 items-center justify-center ${
                acceptedTerms 
                  ? 'bg-cta border-cta' 
                  : errors.terms 
                    ? 'border-error-500' 
                    : 'border-neutral-300'
              }`}>
                {acceptedTerms && (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                )}
              </View>
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-sm text-text-primary leading-5">
                Eu li e aceito os{' '}
                <Text 
                  className="text-cta font-semibold underline"
                  onPress={() => setShowTermsModal(true)}
                >
                  termos de uso
                </Text>
                {' '}da plataforma <Text className="text-error-500">*</Text>
              </Text>
            </View>
          </View>
          {errors.terms && (
            <Text className="text-error-500 text-sm mt-1 ml-8">{errors.terms}</Text>
          )}
        </View>

        {/* Botão de Cadastro */}
        <TouchableOpacity
          className={`mt-6 mb-4 py-4 rounded-full items-center ${isRegisterLoading ? 'bg-neutral-400' : 'bg-cta'}`}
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
        <View className="flex-row items-center justify-center mb-6">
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

        {/* Modal de Termos de Uso */}
        <TermosDeUsoModal
          visible={showTermsModal}
          onClose={() => setShowTermsModal(false)}
        />
      </SafeLayout>
    );
}
