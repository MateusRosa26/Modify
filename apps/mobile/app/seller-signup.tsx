// =====================================================
// VERSÃO SEGURA DO CADASTRO DE VENDEDOR
// Implementa validação prévia e rollback automático
// =====================================================

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { safeCreateUser } from '../utils/auth/safe-signup';

// Interface para dados do formulário
interface FormData {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  birthDate: string;
  cpf?: string;
  cnpj?: string;
  endereco_completo: string;
  cep: string;
  instagram?: string;
  nomeFantasia?: string;
}

// Componente principal
export default function SellerSignupSecure() {
  const router = useRouter();
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);
  const [tipoVendedor, setTipoVendedor] = useState<'PESSOA_FISICA' | 'PESSOA_JURIDICA'>('PESSOA_FISICA');
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    birthDate: '',
    cpf: '',
    cnpj: '',
    endereco_completo: '',
    cep: '',
    instagram: '',
    nomeFantasia: ''
  });

  // Função para atualizar dados do formulário
  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Função para validar etapa atual
  const validateCurrentStep = (): boolean => {
    // Validações básicas
    if (!formData.email || !formData.email.includes('@')) {
      Alert.alert('Erro', 'Email é obrigatório e deve ser válido');
      return false;
    }

    if (!formData.password || formData.password.length < 6) {
      Alert.alert('Erro', 'Senha deve ter pelo menos 6 caracteres');
      return false;
    }

    if (!formData.fullName || formData.fullName.trim().length < 2) {
      Alert.alert('Erro', 'Nome completo é obrigatório');
      return false;
    }

    if (!formData.phone || formData.phone.replace(/\D/g, '').length < 10) {
      Alert.alert('Erro', 'Telefone é obrigatório e deve ser válido');
      return false;
    }

    if (!formData.birthDate) {
      Alert.alert('Erro', 'Data de nascimento é obrigatória');
      return false;
    }

    if (!formData.endereco_completo || formData.endereco_completo.trim().length < 10) {
      Alert.alert('Erro', 'Endereço completo é obrigatório');
      return false;
    }

    if (!formData.cep || formData.cep.replace(/\D/g, '').length !== 8) {
      Alert.alert('Erro', 'CEP é obrigatório e deve ter 8 dígitos');
      return false;
    }

    // Validações específicas por tipo
    if (tipoVendedor === 'PESSOA_FISICA' && (!formData.cpf || formData.cpf.replace(/\D/g, '').length !== 11)) {
      Alert.alert('Erro', 'CPF é obrigatório e deve ter 11 dígitos');
      return false;
    }

    if (tipoVendedor === 'PESSOA_JURIDICA' && (!formData.cnpj || formData.cnpj.replace(/\D/g, '').length !== 14)) {
      Alert.alert('Erro', 'CNPJ é obrigatório e deve ter 14 dígitos');
      return false;
    }

    return true;
  };

  // Função para registrar vendedor - VERSÃO SEGURA
  const handleRegister = async () => {
    if (!validateCurrentStep()) {
      return;
    }

    setIsRegisterLoading(true);
    
    try {
      console.log("🔐 Iniciando registro seguro de vendedor com email:", formData.email);

      // Preparar dados para validação
      const signupData = {
        email: formData.email,
        password: formData.password,
        fullName: formData.fullName,
        phone: formData.phone,
        birthDate: formData.birthDate,
        cpf: formData.cpf,
        cnpj: formData.cnpj,
        endereco_completo: formData.endereco_completo,
        cep: formData.cep,
        instagram: formData.instagram,
        nomeFantasia: formData.nomeFantasia,
        tipoVendedor: tipoVendedor
      };

      // Criar usuário de forma segura (com validação prévia e rollback automático)
      const result = await safeCreateUser(signupData);

      if (!result.success) {
        console.log("❌ Falha na criação segura:", result.error);
        Alert.alert("Erro", result.error || "Erro ao criar conta");
        return;
      }

      console.log("✅ Usuário criado com sucesso:", result.userId);

      // Mostrar avisos se houver
      if (result.warnings && result.warnings.length > 0) {
        console.log("⚠️ Avisos:", result.warnings);
        Alert.alert("Aviso", result.warnings.join('\n'));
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
      console.error("❌ Erro inesperado:", err);
      Alert.alert("Erro", "Erro inesperado ao criar conta");
    } finally {
      setIsRegisterLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-background p-6">
      <Text className="text-2xl font-bold text-text-primary mb-6">
        Cadastro Seguro de Vendedor
      </Text>

      {/* Tipo de Vendedor */}
      <View className="mb-6">
        <Text className="text-lg font-bold text-text-primary mb-4">
          Tipo de Vendedor
        </Text>
        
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
      </View>

      {/* Formulário */}
      <View className="space-y-4">
        {/* Email */}
        <View>
          <Text className="text-sm font-medium text-text-secondary mb-2">
            E-mail de Cadastro <Text className="text-error-500">*</Text>
          </Text>
          <TextInput
            className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
            placeholder="exemplo@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
          />
        </View>

        {/* Senha */}
        <View>
          <Text className="text-sm font-medium text-text-secondary mb-2">
            Senha <Text className="text-error-500">*</Text>
          </Text>
          <TextInput
            className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
            placeholder="Mínimo 6 caracteres"
            secureTextEntry
            value={formData.password}
            onChangeText={(value) => handleInputChange('password', value)}
          />
        </View>

        {/* Nome Completo */}
        <View>
          <Text className="text-sm font-medium text-text-secondary mb-2">
            Nome Completo <Text className="text-error-500">*</Text>
          </Text>
          <TextInput
            className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
            placeholder="Seu nome completo"
            value={formData.fullName}
            onChangeText={(value) => handleInputChange('fullName', value)}
          />
        </View>

        {/* Telefone */}
        <View>
          <Text className="text-sm font-medium text-text-secondary mb-2">
            Telefone <Text className="text-error-500">*</Text>
          </Text>
          <TextInput
            className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
            placeholder="(11) 99999-9999"
            keyboardType="phone-pad"
            value={formData.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
          />
        </View>

        {/* Data de Nascimento */}
        <View>
          <Text className="text-sm font-medium text-text-secondary mb-2">
            Data de Nascimento <Text className="text-error-500">*</Text>
          </Text>
          <TextInput
            className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
            placeholder="DD/MM/AAAA"
            keyboardType="numeric"
            value={formData.birthDate}
            onChangeText={(value) => handleInputChange('birthDate', value)}
          />
        </View>

        {/* CPF ou CNPJ */}
        {tipoVendedor === 'PESSOA_FISICA' ? (
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              CPF <Text className="text-error-500">*</Text>
            </Text>
            <TextInput
              className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
              placeholder="000.000.000-00"
              keyboardType="numeric"
              value={formData.cpf}
              onChangeText={(value) => handleInputChange('cpf', value)}
            />
          </View>
        ) : (
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              CNPJ <Text className="text-error-500">*</Text>
            </Text>
            <TextInput
              className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
              placeholder="00.000.000/0000-00"
              keyboardType="numeric"
              value={formData.cnpj}
              onChangeText={(value) => handleInputChange('cnpj', value)}
            />
          </View>
        )}

        {/* Endereço */}
        <View>
          <Text className="text-sm font-medium text-text-secondary mb-2">
            Endereço Completo <Text className="text-error-500">*</Text>
          </Text>
          <TextInput
            className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
            placeholder="Rua, número, bairro, cidade"
            value={formData.endereco_completo}
            onChangeText={(value) => handleInputChange('endereco_completo', value)}
          />
        </View>

        {/* CEP */}
        <View>
          <Text className="text-sm font-medium text-text-secondary mb-2">
            CEP <Text className="text-error-500">*</Text>
          </Text>
          <TextInput
            className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
            placeholder="00000-000"
            keyboardType="numeric"
            value={formData.cep}
            onChangeText={(value) => handleInputChange('cep', value)}
          />
        </View>

        {/* Instagram */}
        <View>
          <Text className="text-sm font-medium text-text-secondary mb-2">
            Instagram (opcional)
          </Text>
          <TextInput
            className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
            placeholder="@seuusuario"
            value={formData.instagram}
            onChangeText={(value) => handleInputChange('instagram', value)}
          />
        </View>

        {/* Nome Fantasia (se pessoa jurídica) */}
        {tipoVendedor === 'PESSOA_JURIDICA' && (
          <View>
            <Text className="text-sm font-medium text-text-secondary mb-2">
              Nome Fantasia (opcional)
            </Text>
            <TextInput
              className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
              placeholder="Nome da sua marca"
              value={formData.nomeFantasia}
              onChangeText={(value) => handleInputChange('nomeFantasia', value)}
            />
          </View>
        )}
      </View>

      {/* Botão de Cadastro */}
      <View className="mt-8">
        <TouchableOpacity
          onPress={handleRegister}
          disabled={isRegisterLoading}
          className={`px-6 py-3 rounded-lg ${isRegisterLoading ? 'bg-neutral-400' : 'bg-cta'}`}
        >
          {isRegisterLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-medium text-center">
              Criar Conta Segura
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Informações de Segurança */}
      <View className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <Text className="text-sm text-green-800 font-medium mb-2">
          🔐 Cadastro Seguro
        </Text>
        <Text className="text-xs text-green-700">
          • Validação prévia de todos os dados{'\n'}
          • Verificação de duplicatas{'\n'}
          • Rollback automático em caso de erro{'\n'}
          • Nenhum usuário órfão será criado
        </Text>
      </View>
    </View>
  );
}
