import { useRouter } from "expo-router";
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
import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { Ionicons } from "@expo/vector-icons";
// Removido - ImagePicker não é mais necessário
import {
  validateEmail,
  validateFullName,
  validatePhone,
  validateCNPJCPF,
  validateRazaoSocial,
  validateStoreName,
  validateStrongPassword,
  validatePasswordConfirmation,
  validateAddress,
  validateBirthDateDDMMYYYY,
  formatPhone,
  formatCNPJCPF,
  useValidation
} from "../utils/validation";

// Função para aplicar máscara de CNPJ/CPF (mantida para compatibilidade)
const applyCNPJCPFMask = (value: string) => {
  return formatCNPJCPF(value);
};

// Função para aplicar máscara de telefone (mantida para compatibilidade)
const applyPhoneMask = (value: string) => {
  return formatPhone(value);
};

// Removido - seller tags são configuradas na loja, não no cadastro

export default function SellerSignUp() {
  const router = useRouter();
  const { validateForm } = useValidation();
  
  // Estados do formulário
  const [currentStep, setCurrentStep] = useState(1);
  const [tipoVendedor, setTipoVendedor] = useState<'PESSOA_FISICA' | 'PESSOA_JURIDICA'>('PESSOA_FISICA');
  const [mercadoPagoAuthorized, setMercadoPagoAuthorized] = useState(false);
  const [formData, setFormData] = useState({
    // Etapa 1: Dados Pessoais/Empresa
    email: "",
    fullName: "",
    phone: "",
    address: "",
    birthDate: "", // Adicionar campo de data de nascimento
    
    // Documentos (condicionais)
    cpf: "",
    cnpj: "",
    razaoSocial: "",
    nomeFantasia: "",
    
    // Endereço (obrigatório)
    endereco_completo: "",
    cep: "",
    cidade: "",
    estado: "",
    
    // Instagram (opcional - uso interno)
    instagram: "",
    
    // Senha
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Função para atualizar campos do formulário
  const handleInputChange = (field: string, value: string) => {
    let processedValue = value;

    // Aplicar máscaras
    if (field === 'cpf' || field === 'cnpj') {
      processedValue = applyCNPJCPFMask(value);
    } else if (field === 'phone') {
      processedValue = applyPhoneMask(value);
    } else if (field === 'cep') {
      // Máscara de CEP
      processedValue = value.replace(/\D/g, '').replace(/(\d{5})(\d)/, '$1-$2');
    } else if (field === 'birthDate') {
      // Máscara de data DD/MM/AAAA
      processedValue = value.replace(/\D/g, '').replace(/(\d{2})(\d{2})(\d{4})/, '$1/$2/$3');
    }

    setFormData(prev => ({ ...prev, [field]: processedValue }));
    
    // Limpar erro do campo quando usuário começa a digitar
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  // Função para buscar CEP
  const fetchCEP = async (cep: string) => {
    const cleanCEP = cep.replace(/\D/g, '');
    if (cleanCEP.length !== 8) return;
    
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
      const data = await response.json();
      
      if (data.erro) {
        Alert.alert('Erro', 'CEP não encontrado');
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        endereco_completo: `${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`,
        cep: data.cep
      }));
    } catch (error) {
      Alert.alert('Erro', 'Erro ao buscar CEP');
    }
  };

  // Removido - seleção de imagens movida para configuração da loja

  // Removido - seller tags são configuradas na loja

  // Função para validar campos da etapa atual
  const validateCurrentStep = () => {
    let validationFields: Record<string, { value: string; validator: (value: string) => any }> = {};
    
    switch (currentStep) {
      case 1:
        validationFields = {
          email: { value: formData.email, validator: validateEmail },
          fullName: { value: formData.fullName, validator: validateFullName },
          phone: { value: formData.phone, validator: validatePhone },
          birthDate: { value: formData.birthDate, validator: validateBirthDateDDMMYYYY },
          cep: { value: formData.cep, validator: (value: string) => value.length >= 8 ? null : "CEP deve ter 8 dígitos" },
          endereco_completo: { value: formData.endereco_completo, validator: validateAddress },
        };
        
        // Adicionar validação específica para CPF ou CNPJ
        if (tipoVendedor === 'PESSOA_FISICA') {
          validationFields.cpf = { value: formData.cpf, validator: validateCNPJCPF };
        } else {
          validationFields.cnpj = { value: formData.cnpj, validator: validateCNPJCPF };
          if (formData.nomeFantasia) {
            validationFields.nomeFantasia = { value: formData.nomeFantasia, validator: validateRazaoSocial };
          }
        }
        break;
        
      case 2:
        validationFields = {
          password: { value: formData.password, validator: validateStrongPassword },
          confirmPassword: { 
            value: formData.confirmPassword, 
            validator: (value: string) => validatePasswordConfirmation(formData.password, value)
          },
        };
        break;
        
      case 3:
        // Validação da terceira fase: autorização do Mercado Pago obrigatória
        if (!mercadoPagoAuthorized) {
          setErrors({ mercadoPago: "É necessário autorizar a integração com o Mercado Pago para continuar" });
          return false;
        }
        break;
    }

    const { isValid, errors } = validateForm(validationFields);
    setErrors(errors);
    return isValid;
  };

  // Função para próxima etapa
  const nextStep = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  // Função para etapa anterior
  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  // Função para autorização do Mercado Pago (placeholder para implementação futura)
  const handleMercadoPagoAuthorization = async () => {
    // TODO: Implementar integração real com Mercado Pago
    // Esta função será implementada pela pessoa responsável pela integração
    console.log("Iniciando autorização Mercado Pago...");
    // setMercadoPagoAuthorized(true); // Será chamado após sucesso da autorização
  };

  // Função para registrar vendedor
  const handleRegister = async () => {
    if (!validateCurrentStep()) {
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

      console.log("Iniciando registro de vendedor com email:", formData.email);

      const { error, data } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            username: formData.email,
            first_name: firstName,
            last_name: lastName,
            user_type: "DESIGNER", // Usando DESIGNER no backend
          },
        },
      });

      if (error) {
        console.log("Erro no signUp:", error);
        Alert.alert("Erro", error.message || "Erro ao criar conta");
        setIsRegisterLoading(false);
        return;
      }

      console.log("Vendedor criado no Auth:", data.user?.id);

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
              user_type: "DESIGNER",
              phone: formData.phone.replace(/\D/g, ''),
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

        console.log("Vendedor inserido com sucesso na tabela users:", insertData);

                 // Criar perfil de designer/vendedor
         const { error: profileError } = await supabase
           .from("seller_profiles")
           .insert([
             {
               user_id: id,
               brand_name: formData.nomeFantasia || formData.fullName,
               razao_social: formData.fullName,
               nome_fantasia: formData.nomeFantasia,
               store_address: formData.endereco_completo,
               bio: "",
               specializations: [],
               experience_level: "BEGINNER",
               tipo_vendedor: tipoVendedor,
               cpf: tipoVendedor === 'PESSOA_FISICA' ? formData.cpf : null,
               cnpj: tipoVendedor === 'PESSOA_JURIDICA' ? formData.cnpj : null,
               endereco_completo: formData.endereco_completo,
               cep: formData.cep,
               instagram_handle: formData.instagram,
               profile_image: null,
               cover_image: null,
               portfolio_images: [],
               min_price_range: null,
               is_verified: false,
               is_active: true,
               created_at: new Date().toISOString(),
               updated_at: new Date().toISOString(),
             },
           ]);

        if (profileError) {
          console.log("Erro ao criar perfil de designer:", profileError);
          Alert.alert("Erro", "Erro ao criar perfil de vendedor");
          setIsRegisterLoading(false);
          return;
        }
      }

      Alert.alert(
        "Sucesso!", 
        "Conta de vendedor criada com sucesso! Verifique seu e-mail para confirmar a conta.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/seller-dashboard")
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

  // Renderizar etapa atual
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View className="space-y-4">
            <Text className="text-lg font-bold text-text-primary mb-4">
              Tipo de Vendedor
            </Text>
            
            {/* Seleção de Tipo */}
            <View className="space-y-3">
              <TouchableOpacity 
                onPress={() => setTipoVendedor('PESSOA_FISICA')}
                className={`p-4 border rounded-lg ${tipoVendedor === 'PESSOA_FISICA' ? 'border-primary-500 bg-primary-50' : 'border-neutral-300'}`}
              >
                <Text className="font-medium text-base">Pessoa Física (CPF)</Text>
                <Text className="text-sm text-neutral-600 mt-1">Vendedor individual</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                onPress={() => setTipoVendedor('PESSOA_JURIDICA')}
                className={`p-4 border rounded-lg ${tipoVendedor === 'PESSOA_JURIDICA' ? 'border-primary-500 bg-primary-50' : 'border-neutral-300'}`}
              >
                <Text className="font-medium text-base">Pessoa Jurídica (CNPJ)</Text>
                <Text className="text-sm text-neutral-600 mt-1">Empresa ou MEI</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-lg font-bold text-text-primary mb-4 mt-6">
              Dados {tipoVendedor === 'PESSOA_FISICA' ? 'Pessoais' : 'Empresariais'}
            </Text>
            
            {/* E-mail */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                E-mail de Cadastro <Text className="text-error-500">*</Text>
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

            {/* Nome Completo / Razão Social */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                {tipoVendedor === 'PESSOA_FISICA' ? 'Nome Completo' : 'Razão Social'} <Text className="text-error-500">*</Text>
              </Text>
              <View className={`border rounded-lg px-4 py-3 ${errors.fullName ? 'border-error-500' : 'border-neutral-300'}`}>
                <TextInput
                  className="text-base"
                  placeholder={tipoVendedor === 'PESSOA_FISICA' ? 'Nome e sobrenome' : 'Razão social da empresa'}
                  autoCapitalize="words"
                  value={formData.fullName}
                  onChangeText={(value) => handleInputChange('fullName', value)}
                />
              </View>
              {errors.fullName && <Text className="text-error-500 text-sm mt-1">{errors.fullName}</Text>}
            </View>

            {/* CPF / CNPJ */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                {tipoVendedor === 'PESSOA_FISICA' ? 'CPF' : 'CNPJ'} <Text className="text-error-500">*</Text>
              </Text>
              <View className={`border rounded-lg px-4 py-3 ${errors.cpf || errors.cnpj ? 'border-error-500' : 'border-neutral-300'}`}>
                <TextInput
                  className="text-base"
                  placeholder={tipoVendedor === 'PESSOA_FISICA' ? '000.000.000-00' : '00.000.000/0000-00'}
                  keyboardType="numeric"
                  value={tipoVendedor === 'PESSOA_FISICA' ? formData.cpf : formData.cnpj}
                  onChangeText={(value) => handleInputChange(tipoVendedor === 'PESSOA_FISICA' ? 'cpf' : 'cnpj', value)}
                />
              </View>
              {(errors.cpf || errors.cnpj) && <Text className="text-error-500 text-sm mt-1">{errors.cpf || errors.cnpj}</Text>}
            </View>

            {/* Nome Fantasia (só para PJ) */}
            {tipoVendedor === 'PESSOA_JURIDICA' && (
              <View>
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Nome Fantasia <Text className="text-text-muted">(Opcional)</Text>
                </Text>
                <View className="border border-neutral-300 rounded-lg px-4 py-3">
                  <TextInput
                    className="text-base"
                    placeholder="Nome fantasia da empresa"
                    autoCapitalize="words"
                    value={formData.nomeFantasia}
                    onChangeText={(value) => handleInputChange('nomeFantasia', value)}
                  />
                </View>
              </View>
            )}

            {/* Telefone */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Telefone Celular <Text className="text-error-500">*</Text>
              </Text>
              <View className={`border rounded-lg px-4 py-3 ${errors.phone ? 'border-error-500' : 'border-neutral-300'}`}>
                <TextInput
                  className="text-base"
                  placeholder="(11) 99999-9999"
                  keyboardType="phone-pad"
                  value={formData.phone}
                  onChangeText={(value) => handleInputChange('phone', value)}
                />
              </View>
              {errors.phone && <Text className="text-error-500 text-sm mt-1">{errors.phone}</Text>}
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

            {/* CEP */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                CEP <Text className="text-error-500">*</Text>
              </Text>
              <View className="flex-row space-x-2">
                <View className={`flex-1 border rounded-lg px-4 py-3 ${errors.cep ? 'border-error-500' : 'border-neutral-300'}`}>
                  <TextInput
                    className="text-base"
                    placeholder="00000-000"
                    keyboardType="numeric"
                    value={formData.cep}
                    onChangeText={(value) => handleInputChange('cep', value)}
                  />
                </View>
                <TouchableOpacity 
                  onPress={() => fetchCEP(formData.cep)}
                  className="px-4 py-3 bg-primary-500 rounded-lg"
                >
                  <Text className="text-white font-medium">Buscar</Text>
                </TouchableOpacity>
              </View>
              {errors.cep && <Text className="text-error-500 text-sm mt-1">{errors.cep}</Text>}
            </View>

            {/* Endereço Completo */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Endereço Completo <Text className="text-error-500">*</Text>
              </Text>
              <View className={`border rounded-lg px-4 py-3 ${errors.endereco_completo ? 'border-error-500' : 'border-neutral-300'}`}>
                <TextInput
                  className="text-base"
                  placeholder="Endereço completo"
                  autoCapitalize="words"
                  value={formData.endereco_completo}
                  onChangeText={(value) => handleInputChange('endereco_completo', value)}
                />
              </View>
              {errors.endereco_completo && <Text className="text-error-500 text-sm mt-1">{errors.endereco_completo}</Text>}
            </View>

            {/* Instagram (opcional) */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Instagram <Text className="text-text-muted">(Opcional - uso interno)</Text>
              </Text>
              <View className="border border-neutral-300 rounded-lg px-4 py-3">
                <TextInput
                  className="text-base"
                  placeholder="@seuusuario"
                  autoCapitalize="none"
                  value={formData.instagram}
                  onChangeText={(value) => handleInputChange('instagram', value)}
                />
              </View>
            </View>
          </View>
        );

      case 2:
        return (
          <View className="space-y-4">
            <Text className="text-lg font-bold text-text-primary mb-4">
              Finalizar Cadastro
            </Text>
            
            {/* Senha */}
            <View>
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
              </View>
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
        );

      case 3:
        return (
          <View className="space-y-6">
            <Text className="text-lg font-bold text-text-primary mb-4">
              Integração com Mercado Pago
            </Text>
            
            {/* Explicação dos benefícios */}
            <View className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
              <View className="flex-row items-center mb-3">
                <Ionicons name="card" size={24} color="#10B981" />
                <Text className="text-lg font-bold text-primary-700 ml-2">
                  Receba pagamentos automaticamente
                </Text>
              </View>
              
              <Text className="text-sm text-primary-600 mb-3">
                Conecte sua conta do Mercado Pago para:
              </Text>
              
              <View className="space-y-2">
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  <Text className="text-sm text-primary-600 ml-2">
                    Receber pagamentos automaticamente
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  <Text className="text-sm text-primary-600 ml-2">
                    Relatórios financeiros integrados
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  <Text className="text-sm text-primary-600 ml-2">
                    Processamento automático de comissões
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  <Text className="text-sm text-primary-600 ml-2">
                    Split de pagamentos seguro
                  </Text>
                </View>
              </View>
            </View>

            {/* Status da autorização */}
            {mercadoPagoAuthorized ? (
              <View className="bg-success-50 border border-success-200 rounded-lg p-4 mb-6">
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                  <Text className="text-lg font-bold text-success-700 ml-2">
                    Mercado Pago Autorizado
                  </Text>
                </View>
                <Text className="text-sm text-success-600 mt-2">
                  Sua conta está conectada e pronta para receber pagamentos!
                </Text>
              </View>
            ) : (
              <View className="bg-warning-50 border border-warning-200 rounded-lg p-4 mb-6">
                <View className="flex-row items-center">
                  <Ionicons name="warning" size={24} color="#F59E0B" />
                  <Text className="text-lg font-bold text-warning-700 ml-2">
                    Autorização Necessária
                  </Text>
                </View>
                <Text className="text-sm text-warning-600 mt-2">
                  É obrigatório conectar sua conta do Mercado Pago para finalizar o cadastro.
                </Text>
              </View>
            )}

            {/* Botão de autorização */}
            <TouchableOpacity
              onPress={handleMercadoPagoAuthorization}
              disabled={mercadoPagoAuthorized}
              className={`py-4 px-6 rounded-lg flex-row items-center justify-center ${
                mercadoPagoAuthorized 
                  ? 'bg-success-500' 
                  : 'bg-primary-500'
              }`}
            >
              <Ionicons 
                name={mercadoPagoAuthorized ? "checkmark-circle" : "card"} 
                size={20} 
                color="white" 
              />
              <Text className="text-white font-bold ml-2">
                {mercadoPagoAuthorized ? 'Mercado Pago Conectado' : 'Conectar com Mercado Pago'}
              </Text>
            </TouchableOpacity>

            {/* Informações de segurança */}
            <View className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
              <View className="flex-row items-center mb-2">
                <Ionicons name="shield-checkmark" size={20} color="#6B7280" />
                <Text className="text-sm font-bold text-neutral-700 ml-2">
                  Segurança Garantida
                </Text>
              </View>
              <Text className="text-xs text-neutral-600">
                Suas informações são protegidas com criptografia de ponta a ponta. 
                O Mercado Pago é uma plataforma segura e confiável para processamento de pagamentos.
              </Text>
            </View>

            {/* Erro de validação */}
            {errors.mercadoPago && (
              <Text className="text-error-500 text-sm mt-2">{errors.mercadoPago}</Text>
            )}
          </View>
        );

      // Removido - dados da loja são configurados após o cadastro

      // Removido - campos de senha movidos para etapa 2
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background-surface"
    >
      <ScrollView 
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <View className="items-center pt-12 pb-8">
          <Image
            source={require("../assets/images/logo-modify-green.png")}
            className="w-32 h-16 mb-4"
            resizeMode="contain"
            accessibilityLabel="Logo Modify"
          />
          <Text className="text-2xl font-bold text-center text-text-primary">
            Criar Conta de Vendedor
          </Text>
          <Text className="text-sm text-text-muted text-center mt-2">
            Etapa {currentStep} de 3
          </Text>
        </View>

        {/* Indicador de Progresso */}
        <View className="flex-row mb-8">
          {[1, 2, 3].map((step) => (
            <View key={step} className="flex-1 flex-row items-center">
              <View
                className={`w-8 h-8 rounded-full items-center justify-center ${
                  step <= currentStep ? 'bg-brand-500' : 'bg-neutral-300'
                }`}
                style={{ borderRadius: 16 }}
              >
                <Text
                  className={`text-sm font-bold ${
                    step <= currentStep ? 'text-white' : 'text-text-muted'
                  }`}
                >
                  {step}
                </Text>
              </View>
              {step < 3 && (
                <View
                  className={`flex-1 h-1 mx-2 ${
                    step < currentStep ? 'bg-brand-500' : 'bg-neutral-300'
                  }`}
                />
              )}
            </View>
          ))}
        </View>

        {/* Formulário da Etapa Atual */}
        {renderStep()}

        {/* Botões de Navegação */}
        <View className="flex-row justify-between mt-8">
          {currentStep > 1 && (
            <TouchableOpacity
              onPress={prevStep}
              className="px-6 py-3 border border-neutral-300 rounded-lg"
            >
              <Text className="text-text-secondary font-medium">Anterior</Text>
            </TouchableOpacity>
          )}
          
          {currentStep < 3 ? (
            <TouchableOpacity
              onPress={nextStep}
              className="px-6 py-3 bg-cta rounded-lg ml-auto"
            >
              <Text className="text-white font-medium">Próximo</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={handleRegister}
              disabled={isRegisterLoading}
              className={`px-6 py-3 rounded-lg ml-auto ${isRegisterLoading ? 'bg-neutral-400' : 'bg-cta'}`}
            >
              {isRegisterLoading ? (
                <ActivityIndicator color="currentColor" />
              ) : (
                <Text className="text-white font-medium">Criar Conta</Text>
              )}
            </TouchableOpacity>
          )}
        </View>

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
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
