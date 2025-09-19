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
import * as ImagePicker from "expo-image-picker";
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

// Opções de estilo para tags
const STYLE_TAGS = [
  "Casual", "Elegante", "Vintage", "Streetwear", "Feminino", 
  "Masculino", "Unissex", "Sustentável", "Luxo", "Esportivo"
];

export default function SellerSignUp() {
  const router = useRouter();
  const { validateForm } = useValidation();
  
  // Estados do formulário
  const [currentStep, setCurrentStep] = useState(1);
  const [tipoVendedor, setTipoVendedor] = useState<'PESSOA_FISICA' | 'PESSOA_JURIDICA'>('PESSOA_FISICA');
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

  // Função para selecionar imagem
  const pickImage = async (field: 'storePhoto' | 'coverPhoto') => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: field === 'storePhoto' ? [1, 1] : [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setFormData(prev => ({ ...prev, [field]: result.assets[0] }));
    }
  };

  // Função para alternar tags de estilo
  const toggleStyleTag = (tag: string) => {
    setFormData(prev => {
      const currentTags = prev.styleTags;
      if (currentTags.includes(tag)) {
        return { ...prev, styleTags: currentTags.filter(t => t !== tag) };
      } else if (currentTags.length < 2) {
        return { ...prev, styleTags: [...currentTags, tag] };
      }
      return prev;
    });
  };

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
    }

    const { isValid, errors } = validateForm(validationFields);
    setErrors(errors);
    return isValid;
  };

  // Função para próxima etapa
  const nextStep = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 2));
    }
  };

  // Função para etapa anterior
  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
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
           .from("designer_profiles")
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
              Criar Senha
            </Text>
            
            {/* Senha */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Senha <Text className="text-error-500">*</Text>
              </Text>
              <View className={`border rounded-lg px-4 py-3 ${errors.password ? 'border-error-500' : 'border-neutral-300'}`}>
                <TextInput
                  className="text-base"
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
              <View className={`border rounded-lg px-4 py-3 ${errors.confirmPassword ? 'border-error-500' : 'border-neutral-300'}`}>
                <TextInput
                  className="text-base"
                  placeholder="Digite a senha novamente"
                  secureTextEntry={!showConfirmPassword}
                  value={formData.confirmPassword}
                  onChangeText={(value) => handleInputChange('confirmPassword', value)}
                />
              </View>
              {errors.confirmPassword && <Text className="text-error-500 text-sm mt-1">{errors.confirmPassword}</Text>}
            </View>
          </View>
        );

      case 3:
        return (
          <View className="space-y-4">
            <Text className="text-lg font-bold text-text-primary mb-4">
              Dados da Loja
            </Text>
            
            {/* Foto da Loja */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Foto da Loja <Text className="text-text-muted">(Opcional)</Text>
              </Text>
              <TouchableOpacity
                onPress={() => pickImage('storePhoto')}
                className="border-2 border-dashed border-neutral-300 rounded-lg p-4 items-center"
              >
                {formData.storePhoto ? (
                  <Image source={{ uri: formData.storePhoto.uri }} className="w-20 h-20 rounded-lg" />
                ) : (
                  <View className="items-center">
                    <Text className="text-icon-neutral">
                      <Ionicons name="camera" size={24} color="currentColor" />
                    </Text>
                    <Text className="text-sm text-text-muted mt-2">Selecionar foto</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Foto de Capa */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Foto de Capa <Text className="text-text-muted">(Opcional)</Text>
              </Text>
              <TouchableOpacity
                onPress={() => pickImage('coverPhoto')}
                className="border-2 border-dashed border-neutral-300 rounded-lg p-4 items-center"
              >
                {formData.coverPhoto ? (
                  <Image source={{ uri: formData.coverPhoto.uri }} className="w-full h-20 rounded-lg" />
                ) : (
                  <View className="items-center">
                    <Text className="text-icon-neutral">
                      <Ionicons name="image" size={24} color="currentColor" />
                    </Text>
                    <Text className="text-sm text-text-muted mt-2">Selecionar foto de capa</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Descrição da Loja */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Descrição da Loja <Text className="text-text-muted">(Opcional)</Text>
              </Text>
              <View className="border border-neutral-300 rounded-lg px-4 py-3">
                <TextInput
                  className="text-base"
                  placeholder="Conte um pouco sobre sua loja..."
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  value={formData.storeDescription}
                  onChangeText={(value) => handleInputChange('storeDescription', value)}
                />
              </View>
            </View>

            {/* Tags de Estilo */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Tag de Estilo <Text className="text-text-muted">(Máximo 2 opções)</Text>
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {STYLE_TAGS.map((tag) => (
                  <TouchableOpacity
                    key={tag}
                    onPress={() => toggleStyleTag(tag)}
                    className={`px-3 py-2 rounded-full border ${
                      formData.styleTags.includes(tag)
                        ? 'bg-brand-500 border-brand-500'
                        : 'bg-cardBg-primary border-neutral-300'
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        formData.styleTags.includes(tag) ? 'text-white' : 'text-text-secondary'
                      }`}
                    >
                      {tag}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Valor de Pedido Mínimo */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Valor de Pedido Mínimo <Text className="text-text-muted">(Opcional)</Text>
              </Text>
              <View className="border border-neutral-300 rounded-lg px-4 py-3">
                <TextInput
                  className="text-base"
                  placeholder="R$ 0,00"
                  keyboardType="numeric"
                  value={formData.minimumOrder}
                  onChangeText={(value) => handleInputChange('minimumOrder', value)}
                />
              </View>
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
          </View>
        );

      case 4:
        return (
          <View className="space-y-4">
            <Text className="text-lg font-bold text-text-primary mb-4">
              Senha de Acesso
            </Text>
            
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
               
                                                                                               {/* Indicador de força da senha com cores corretas */}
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
        );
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
            Etapa {currentStep} de 2
          </Text>
        </View>

        {/* Indicador de Progresso */}
        <View className="flex-row mb-8">
          {[1, 2].map((step) => (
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
              {step < 2 && (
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
          
          {currentStep < 2 ? (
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
