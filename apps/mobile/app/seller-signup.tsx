import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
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
  Modal,
} from "react-native";
import { WebView } from 'react-native-webview';
import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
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
import { useMPOAuth } from "@/hooks/mercado-pago/use-mp-oauth";
import { EmailService } from "../utils/email";
import { TermosDeUsoVendedorModal } from "../components/TermosDeUsoVendedorModal";

// Função para aplicar máscara de CNPJ/CPF (mantida para compatibilidade)
const applyCNPJCPFMask = (value: string) => {
  return formatCNPJCPF(value);
};

// Função para aplicar máscara de telefone (mantida para compatibilidade)
const applyPhoneMask = (value: string) => {
  return formatPhone(value);
};

// Removido - seller tags são configuradas na loja, não no cadastro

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

export default function SellerSignUp() {
  const router = useRouter();
  const { validateForm } = useValidation();
  const { getMPOAuthURL } = useMPOAuth();
  const { step } = useLocalSearchParams<{ step?: string }>();
  
  // Estados do formulário
  const [currentStep, setCurrentStep] = useState(1);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const alertShownRef = React.useRef(false); // Ref para evitar alerta duplicado

  // Função para verificar se email foi confirmado
  const checkEmailVerification = useCallback(async () => {
    try {
      console.log("🔍 Verificando status de verificação de email...");
      
      // Verificar se há sessão ativa primeiro
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error("❌ Erro ao buscar sessão:", sessionError);
        setIsEmailVerified(false);
        return;
      }
      
      if (!session?.user) {
        console.log("⚠️ Nenhuma sessão ativa");
        setIsEmailVerified(false);
        return;
      }
      
      const userId = session.user.id;
      console.log("👤 Usuário da sessão:", userId);
      console.log("📧 email_confirmed_at:", session.user.email_confirmed_at);
      
      // Verificar se email foi confirmado no Auth
      const emailConfirmed = session.user.email_confirmed_at !== null;
      console.log("✅ Email confirmado no Auth:", emailConfirmed);
      
      // Também verificar na tabela users
      const { data: userData, error: userDataError } = await supabase
        .from('users')
        .select('is_email_verified, is_verified')
        .eq('id', userId)
        .single();
      
      if (userDataError) {
        console.error("❌ Erro ao buscar dados do usuário:", userDataError);
      } else {
        console.log("📊 Dados da tabela users:", {
          is_email_verified: userData?.is_email_verified,
          is_verified: userData?.is_verified
        });
      }
      
      // Considerar verificado se estiver confirmado no Auth OU na tabela users
      const wasVerified = isEmailVerified;
      const isVerified = emailConfirmed || userData?.is_email_verified || userData?.is_verified || false;
      console.log("🎯 Status final de verificação:", isVerified);
      console.log("📊 Estado anterior:", wasVerified, "Estado novo:", isVerified, "Alerta já mostrado:", alertShownRef.current);
      
      // Resetar flag de alerta se o email não está mais verificado (nova conta)
      if (!isVerified) {
        alertShownRef.current = false;
      }
      
      setIsEmailVerified(isVerified);
      
      // Mostrar alerta se o email foi verificado agora (mudou de false para true) e ainda não foi mostrado
      if (!wasVerified && isVerified && !alertShownRef.current) {
        console.log("🔔 Mostrando alerta de email verificado");
        alertShownRef.current = true; // Marcar que o alerta foi mostrado
        Alert.alert(
          "✅ Email Verificado!",
          "Seu email foi confirmado com sucesso! Agora você pode conectar sua conta do Mercado Pago.",
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      console.error("❌ Erro ao verificar email:", error);
      setIsEmailVerified(false);
    }
  }, [isEmailVerified]);

  // Definir step inicial baseado no parâmetro da URL
  useEffect(() => {
    if (step) {
      const stepNumber = parseInt(step, 10);
      if (stepNumber >= 1 && stepNumber <= 3) {
        console.warn("🎯 Redirecionamento para step:", stepNumber);
        setCurrentStep(stepNumber);
        
        // Se for step 3, verificar email
        if (stepNumber === 3) {
          checkEmailVerification();
        }
      }
    }
  }, [step, checkEmailVerification]);

  // Verificar email quando entrar no step 3
  useEffect(() => {
    if (currentStep === 3) {
      console.log("📧 Step 3 ativado - verificando email...");
      checkEmailVerification();
      
      // Listener para atualizar quando email for confirmado
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        console.log("🔄 Auth state changed:", event);
        if (session?.user) {
          console.log("📧 email_confirmed_at no evento:", session.user.email_confirmed_at);
          if (session.user.email_confirmed_at) {
            console.log("✅ Email confirmado detectado no evento!");
            // Atualizar estado, mas não mostrar alerta aqui (será mostrado no checkEmailVerification)
            setIsEmailVerified(true);
            // Chamar checkEmailVerification para garantir consistência e mostrar alerta se necessário
            await checkEmailVerification();
          } else {
            // Se não estiver confirmado no Auth, verificar na tabela users
            await checkEmailVerification();
          }
        }
      });
      
      return () => {
        console.log("🧹 Limpando listener de auth state change");
        subscription.unsubscribe();
      };
    }
  }, [currentStep, checkEmailVerification]);

  // Verificar email quando a tela voltar ao foco (após verificar email)
  useFocusEffect(
    useCallback(() => {
      if (currentStep === 3) {
        console.log("📧 Tela em foco no step 3 - verificando email novamente...");
        checkEmailVerification();
      }
    }, [currentStep, checkEmailVerification])
  );

  const [tipoVendedor, setTipoVendedor] = useState<'PESSOA_FISICA' | 'PESSOA_JURIDICA'>('PESSOA_FISICA');
  const [formData, setFormData] = useState({
    // Passo 1: Email + Senha + Verificação
    email: "",
    password: "",
    confirmPassword: "",
    
    // Passo 2: Dados Completos + Inscrição
    fullName: "",
    phone: "",
    birthDate: "",
    
    // Documentos (condicionais)
    cpf: "",
    cnpj: "",
    razaoSocial: "",
    nomeFantasia: "",
    inscricao_estadual_municipal: "", // Nova campo para inscrição
    
    // Endereço (obrigatório)
    endereco_completo: "",
    cep: "",
    cidade: "",
    estado: "",
    
    // Instagram (opcional - uso interno)
    instagram: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [mercadoPagoAuthorized, setMercadoPagoAuthorized] = useState(false);
  const [showWebView, setShowWebView] = useState(false);
  const [webViewUrl, setWebViewUrl] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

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
    try {
      console.log("🔍 Iniciando validateCurrentStep - Step:", currentStep);
      let validationFields: Record<string, { value: string; validator: (value: string) => any }> = {};
      
      switch (currentStep) {
        case 1:
          console.log("🔍 Validando Step 1...");
          // Passo 1: Email + Senha + Verificação
          validationFields = {
            email: { value: formData.email, validator: validateEmail },
            password: { value: formData.password, validator: validateStrongPassword },
            confirmPassword: { 
              value: formData.confirmPassword, 
              validator: (value: string) => validatePasswordConfirmation(formData.password, value)
            },
          };
          break;
          
        case 2:
          console.log("🔍 Validando Step 2...");
          console.log("🔍 tipoVendedor:", tipoVendedor);
          console.log("🔍 formData:", {
            fullName: formData.fullName,
            phone: formData.phone,
            birthDate: formData.birthDate,
            cep: formData.cep,
            endereco_completo: formData.endereco_completo,
            cpf: formData.cpf,
            cnpj: formData.cnpj,
            nomeFantasia: formData.nomeFantasia,
            inscricao_estadual_municipal: formData.inscricao_estadual_municipal,
          });
          
          // Passo 2: Dados Completos + Inscrição
          validationFields = {
            fullName: { value: formData.fullName, validator: validateFullName },
            phone: { value: formData.phone, validator: validatePhone },
            birthDate: { value: formData.birthDate, validator: validateBirthDateDDMMYYYY },
            cep: { 
              value: formData.cep, 
              validator: (value: string) => {
                const cleanCep = value.replace(/\D/g, '');
                if (cleanCep.length >= 8) {
                  return { isValid: true };
                }
                return { isValid: false, error: "CEP deve ter 8 dígitos" };
              }
            },
            endereco_completo: { value: formData.endereco_completo, validator: validateAddress },
          };
          
          // Adicionar validação específica para CPF ou CNPJ
          if (tipoVendedor === 'PESSOA_FISICA') {
            console.log("🔍 Adicionando validação de CPF...");
            validationFields.cpf = { value: formData.cpf, validator: validateCNPJCPF };
          } else {
            console.log("🔍 Adicionando validação de CNPJ...");
            validationFields.cnpj = { value: formData.cnpj, validator: validateCNPJCPF };
            if (formData.nomeFantasia) {
              validationFields.nomeFantasia = { value: formData.nomeFantasia, validator: validateRazaoSocial };
            }
            // Inscrição obrigatória para CNPJ
            if (!formData.inscricao_estadual_municipal) {
              console.log("❌ Inscrição estadual/municipal faltando para CNPJ");
              setErrors({ inscricao_estadual_municipal: "Inscrição estadual ou municipal é obrigatória para CNPJ" });
              return false;
            }
          }
          
          // Validar aceite dos termos de uso
          if (!acceptedTerms) {
            console.log("❌ Termos de uso não aceitos");
            setErrors(prev => ({ ...prev, terms: "Você deve aceitar os termos de uso para continuar" }));
            return false;
          }
          break;
          
        case 3:
          console.log("🔍 Validando Step 3...");
          // Passo 3: Mercado Pago
          // TODO: implementar validação
          break;
      }

      console.log("🔍 Chamando validateForm com campos:", Object.keys(validationFields));
      const { isValid, errors } = validateForm(validationFields);
      console.log("🔍 Resultado da validação - isValid:", isValid, "errors:", errors);
      console.log("🔍 Erros detalhados:", JSON.stringify(errors, null, 2));
      setErrors(errors);
      console.log("🔍 setErrors chamado com:", errors);
      return isValid;
    } catch (error) {
      console.error("❌ ERRO na validateCurrentStep:", error);
      console.error("❌ Stack:", error instanceof Error ? error.stack : "N/A");
      return false;
    }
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


  // Função para processar cada passo
  const handleStepAction = async () => {
    console.log("🔵 handleStepAction chamado - Step:", currentStep);
    console.log("🔵 isRegisterLoading:", isRegisterLoading);
    
    // Validar etapa atual
    const isValid = validateCurrentStep();
    console.log("🔵 Validação do step:", isValid);
    
    if (!isValid) {
      // Aguardar um pouco para garantir que o estado foi atualizado
      setTimeout(() => {
        console.log("❌ Validação falhou, erros após timeout:", errors);
      }, 100);
      console.log("❌ Validação falhou, erros:", errors);
      Alert.alert("Erro", "Por favor, corrija os erros no formulário. Verifique os campos destacados em vermelho.");
      return;
    }

    console.log("✅ Validação passou, iniciando processamento...");
    setIsRegisterLoading(true);
    
    try {
      if (currentStep === 1) {
        console.log("📝 Processando Step 1...");
        // Passo 1: Criar usuário básico + verificação de email
        await handleStep1();
      } else if (currentStep === 2) {
        console.log("📝 Processando Step 2...");
        // Passo 2: Atualizar dados completos
        await handleStep2();
      } else if (currentStep === 3) {
        console.log("📝 Processando Step 3...");
        // Passo 3: Conectar Mercado Pago
        await handleStep3();
      }
    } catch (err) {
      console.error("❌ Erro inesperado:", err);
      Alert.alert("Erro", "Erro inesperado ao processar etapa");
    } finally {
      setIsRegisterLoading(false);
      console.log("🔵 handleStepAction finalizado");
    }
  };

  // Passo 1: Apenas validar e armazenar dados (NÃO criar nada no banco)
  const handleStep1 = async () => {
    console.log("Passo 1: Validando dados de email e senha");
    
    // Apenas validar - não criar nada no banco ainda
    // Os dados já estão validados em validateCurrentStep()
    // Avançar para próxima etapa
    setCurrentStep(2);
  };

  // Passo 2: Validar tudo e criar tudo de uma vez (ATÔMICO via Edge Function)
  const handleStep2 = async () => {
    console.log("🔵 ========== INÍCIO handleStep2 ==========");
    console.log("Passo 2: Criando usuário completo de forma atômica via Edge Function");
    console.log("📧 Email:", formData.email);
    console.log("👤 Nome:", formData.fullName);

    // Preparar dados
    // Converter data de nascimento de DD/MM/YYYY para YYYY-MM-DD
    const dateParts = formData.birthDate.split('/');
    const birthDateISO = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
    console.log("📅 Data de nascimento convertida:", birthDateISO);

    try {
      // Obter URL do Supabase e chave anon
      const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
      const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey;
      
      console.log("🔧 Supabase URL:", supabaseUrl ? "✅ Configurado" : "❌ Não configurado");
      console.log("🔧 Supabase Anon Key:", supabaseAnonKey ? "✅ Configurado" : "❌ Não configurado");
      
      if (!supabaseUrl || !supabaseAnonKey) {
        console.error("❌ Configuração do Supabase não encontrada");
        Alert.alert("Erro", "Configuração do Supabase não encontrada");
        return;
      }

      // Chamar Edge Function para criar conta de forma atômica
      console.log("🔐 Chamando Edge Function create-seller-account...");
      
      const response = await fetch(`${supabaseUrl}/functions/v1/create-seller-account`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'apikey': supabaseAnonKey,
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          fullName: formData.fullName,
          phone: formData.phone,
          birthDate: birthDateISO,
          tipoVendedor: tipoVendedor,
          cpf: tipoVendedor === 'PESSOA_FISICA' ? formData.cpf : undefined,
          cnpj: tipoVendedor === 'PESSOA_JURIDICA' ? formData.cnpj : undefined,
          nomeFantasia: formData.nomeFantasia || undefined,
          inscricao_estadual_municipal: tipoVendedor === 'PESSOA_JURIDICA' ? formData.inscricao_estadual_municipal : undefined,
          endereco_completo: formData.endereco_completo,
          cep: formData.cep,
          instagram: formData.instagram || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.log("❌ Erro na Edge Function:", result);
        Alert.alert("Erro", result.error || "Erro ao criar conta. Tente novamente.");
        return;
      }

      console.log("✅ Conta criada com sucesso via Edge Function:", result);

      // Fazer login automático após criação bem-sucedida
      console.log("🔐 Fazendo login automático...");
      const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (loginError) {
        console.log("⚠️ Erro ao fazer login automático:", loginError);
        // Não é crítico - usuário pode fazer login manualmente depois
      } else {
        console.log("✅ Login automático realizado com sucesso");
      }

      // Solicitar verificação de email usando sistema próprio
      console.log("📧 Solicitando envio de email de verificação...");
      try {
        const { error: emailError } = await supabase.rpc("request_email_verification", {
          p_email: formData.email,
        });

        if (emailError) {
          console.log("⚠️ Erro ao solicitar verificação de email:", emailError);
        } else {
          console.log("✅ Email de verificação solicitado com sucesso");
          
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
              console.log("✅ Email enviado com sucesso");
            } else {
              console.log("⚠️ Erro ao enviar email");
            }
          } catch (emailSendErr) {
            console.log("⚠️ Erro ao enviar email:", emailSendErr);
          }
        }
      } catch (emailErr) {
        console.log("⚠️ Erro ao solicitar verificação de email:", emailErr);
      }

      // 4. SUCESSO - Usuário criado completamente
      Alert.alert(
        "Sucesso!",
        "Conta criada com sucesso! Verifique seu email para confirmar antes de conectar com o Mercado Pago.",
        [
          {
            text: "OK",
            onPress: () => {
              // Redirecionar para página de verificação de email
              router.push({
                pathname: "/verify-email",
                params: { email: formData.email }
              });
            }
          }
        ]
      );

    } catch (error) {
      console.error("❌ ========== ERRO INESPERADO NO handleStep2 ==========");
      console.error("❌ Erro:", error);
      console.error("❌ Stack:", error instanceof Error ? error.stack : "N/A");
      Alert.alert("Erro", "Erro inesperado ao criar conta. Tente novamente.");
    }
    console.log("🔵 ========== FIM handleStep2 ==========");
  };

  // Passo 3: Conectar Mercado Pago (após confirmação de email)
  const handleStep3 = async () => {
    console.log("Passo 3: Verificando email antes de conectar Mercado Pago");
    
    // Verificar se email foi confirmado
    await checkEmailVerification();
    
    if (!isEmailVerified) {
      Alert.alert(
        "Email não confirmado",
        "Por favor, confirme seu email antes de conectar com o Mercado Pago. Verifique sua caixa de entrada e clique no link de confirmação.",
        [
          {
            text: "Reenviar email",
            onPress: async () => {
              try {
                const { error } = await supabase.auth.resend({
                  type: 'signup',
                  email: formData.email,
                });
                if (error) {
                  Alert.alert("Erro", "Erro ao reenviar email de confirmação");
                } else {
                  Alert.alert("Sucesso", "Email de confirmação reenviado! Verifique sua caixa de entrada.");
                }
              } catch (err) {
                Alert.alert("Erro", "Erro ao reenviar email de confirmação");
              }
            }
          },
          {
            text: "Verificar novamente",
            onPress: () => checkEmailVerification()
          }
        ]
      );
      return;
    }

    // Email confirmado - prosseguir com Mercado Pago
    console.log("✅ Email confirmado, conectando Mercado Pago");
    const mpOAuthURL = await getMPOAuthURL();
    console.log("mpOAuthURL:", mpOAuthURL);

    if (mpOAuthURL) {
      setWebViewUrl(mpOAuthURL);
      setShowWebView(true);
    } else {
      Alert.alert("Erro", "Não foi possível obter a URL de autorização do Mercado Pago");
    }
  };

  // Handler para quando a WebView carrega
  const handleWebViewLoad = () => {
    console.log("WebView carregada");
  };

  // Handler para mudanças de navegação na WebView
  const handleWebViewNavigationStateChange = (navState: any) => {
    console.log("Navegação WebView:", navState.url);
    
    // Verificar se a URL contém indicadores de sucesso ou erro
    if (navState.url.includes('success') || navState.url.includes('authorized')) {
      // Sucesso na autorização
      setShowWebView(false);
      setMercadoPagoAuthorized(true);
      
      // Atualizar mp_connected = true
      updateMercadoPagoConnection(true);
    } else if (navState.url.includes('error') || navState.url.includes('denied')) {
      // Erro na autorização
      setShowWebView(false);
      Alert.alert("Erro", "Autorização do Mercado Pago foi negada ou ocorreu um erro");
    }
  };

  // Handler para fechar a WebView
  const handleCloseWebView = () => {
    setShowWebView(false);
  };

  // Função para atualizar conexão do Mercado Pago
  const updateMercadoPagoConnection = async (connected: boolean) => {
    const { error } = await supabase
      .from("users")
      .update({
        mp_connected: connected,
        updated_at: new Date().toISOString(),
      })
      .eq('email', formData.email);

    if (error) {
      console.log("Erro ao atualizar MP:", error);
      Alert.alert("Erro", "Erro ao conectar Mercado Pago");
      return;
    }

    if (connected) {
      Alert.alert(
        "Sucesso!", 
        "Mercado Pago conectado! Sua conta está ativa.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/seller-dashboard")
          }
        ]
      );
    }
  };

  // Renderizar etapa atual
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View>
            <Text className="text-lg font-bold text-text-primary mb-6">
              Passo 1: Email e Senha
            </Text>
            
            {/* E-mail */}
            <View className="mb-5">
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
                  <Ionicons 
                    name={showPassword ? "eye-off" : "eye"} 
                    size={20} 
                    color="#666" 
                  />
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
                  <Ionicons 
                    name={showConfirmPassword ? "eye-off" : "eye"} 
                    size={20} 
                    color="#666" 
                  />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && <Text className="text-error-500 text-sm mt-1">{errors.confirmPassword}</Text>}
            </View>
          </View>
        );

      case 2:
        return (
          <View>
            <Text className="text-lg font-bold text-text-primary mb-6">
              Passo 2: Dados Completos
            </Text>

            {/* Tipo de Vendedor */}
            <View className="mb-5">
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Tipo de Vendedor
              </Text>
              <View className="space-y-3">
                <TouchableOpacity 
                  onPress={() => setTipoVendedor('PESSOA_FISICA')}
                  className={`p-4 border rounded-lg ${tipoVendedor === 'PESSOA_FISICA' ? 'border-primary-500 bg-primary-50' : 'border-neutral-300'}`}
                >
                  <Text className="font-medium text-base">Pessoa Física (CPF)</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  onPress={() => setTipoVendedor('PESSOA_JURIDICA')}
                  className={`p-4 border rounded-lg ${tipoVendedor === 'PESSOA_JURIDICA' ? 'border-primary-500 bg-primary-50' : 'border-neutral-300'}`}
                >
                  <Text className="font-medium text-base">Pessoa Jurídica (CNPJ)</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Nome Completo / Razão Social */}
            <View className="mb-5">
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
            <View className="mb-5">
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
              <View className="mb-5">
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

            {/* Inscrição Estadual/Municipal (só para CNPJ) */}
            {tipoVendedor === 'PESSOA_JURIDICA' && (
              <View className="mb-5">
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Inscrição Estadual ou Municipal <Text className="text-error-500">*</Text>
                </Text>
                <View className={`border rounded-lg px-4 py-3 ${errors.inscricao_estadual_municipal ? 'border-error-500' : 'border-neutral-300'}`}>
                  <TextInput
                    className="text-base"
                    placeholder="Inscrição estadual ou municipal"
                    autoCapitalize="characters"
                    value={formData.inscricao_estadual_municipal}
                    onChangeText={(value) => handleInputChange('inscricao_estadual_municipal', value)}
                  />
                </View>
                {errors.inscricao_estadual_municipal && <Text className="text-error-500 text-sm mt-1">{errors.inscricao_estadual_municipal}</Text>}
              </View>
            )}

            {/* Telefone */}
            <View className="mb-5">
              <Text className="text-sm font-medium text-text-secondary mb-2">
                WhatsApp <Text className="text-error-500">*</Text>
              </Text>
              <View className={`border rounded-lg px-4 py-3 ${errors.phone ? 'border-error-500' : 'border-neutral-300'}`}>
                <TextInput
                  className="text-base"
                  placeholder="(11) 99999-9999"
                  keyboardType="phone-pad"
                  value={formData.phone}
                  onChangeText={(value) => handleInputChange('phone', value)}
                  maxLength={15}
                />
              </View>
              {errors.phone && <Text className="text-error-500 text-sm mt-1">{errors.phone}</Text>}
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

            {/* CEP */}
            <View className="mb-5">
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
            <View className="mb-5">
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
            <View className="mb-5">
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

            {/* Checkbox de Termos de Uso */}
            <View className="mb-5 mt-4">
              <View className="flex-row items-start">
                <TouchableOpacity
                  onPress={() => {
                    setAcceptedTerms(!acceptedTerms);
                    // Limpar erro quando aceitar os termos
                    if (errors.terms) {
                      setErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.terms;
                        return newErrors;
                      });
                    }
                  }}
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
          </View>
        );

      case 3:
        return (
          <View>
            <Text className="text-lg font-bold text-text-primary mb-2">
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

            {/* Status do Mercado Pago - apenas quando autorizado */}
            {mercadoPagoAuthorized && (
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
            )}

            {/* Botão de autorização */}
            <TouchableOpacity
              onPress={handleStep3}
              disabled={mercadoPagoAuthorized || !isEmailVerified}
              className={`py-4 px-6 rounded-lg flex-row items-center justify-center ${
                mercadoPagoAuthorized 
                  ? 'bg-success-500' 
                  : !isEmailVerified
                  ? 'bg-neutral-400'
                  : 'bg-primary-500'
              }`}
            >
              <Ionicons 
                name={mercadoPagoAuthorized ? "checkmark-circle" : "card"} 
                size={20} 
                color="white" 
              />
              <Text className="text-white font-bold ml-2">
                {mercadoPagoAuthorized 
                  ? 'Mercado Pago Conectado' 
                  : !isEmailVerified
                  ? 'Confirme seu Email Primeiro'
                  : 'Conectar com Mercado Pago'}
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
    <>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-background-surface"
      >
      <ScrollView 
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        {/* Header */}
        <View className="items-center pb-8">
          <Image
            source={require("../assets/images/logo-modify-green.png")}
            className="w-32 h-16 mb-5"
            resizeMode="contain"
            accessibilityLabel="Logo Modify"
          />
          <Text className="text-2xl font-bold text-center text-text-primary mb-2">
            Conta de vendedor
          </Text>
          <Text className="text-sm text-text-muted text-center">
            Etapa {currentStep} de 3
          </Text>
        </View>

        {/* Indicador de Progresso */}
        <View className="flex-row justify-center items-center mb-8">
          {[1, 2, 3].map((step) => (
            <View key={step} className="flex-row items-center">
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
                  className={`w-12 h-1 mx-2 ${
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
        <View className={`flex-row ${currentStep > 1 ? 'justify-between' : 'justify-center'} mt-6 mb-4`}>
          {currentStep > 1 && (
            <TouchableOpacity
              onPress={prevStep}
              className="px-6 py-3 border border-neutral-300 rounded-lg"
            >
              <Text className="text-text-secondary font-medium">Anterior</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            onPress={() => {
              console.log("🟢 BOTÃO CLICADO - Step:", currentStep);
              console.log("🟢 isRegisterLoading:", isRegisterLoading);
              console.log("🟢 isEmailVerified:", isEmailVerified);
              handleStepAction();
            }}
            disabled={isRegisterLoading || (currentStep === 3 && !isEmailVerified)}
            className={`px-6 py-3 rounded-lg ${currentStep > 1 ? 'ml-auto' : ''} ${
              isRegisterLoading || (currentStep === 3 && !isEmailVerified)
                ? 'bg-neutral-400' 
                : 'bg-cta'
            }`}
          >
            {isRegisterLoading ? (
              <ActivityIndicator color="currentColor" />
            ) : (
              <Text className="text-white font-medium">
                {currentStep === 1 ? 'Continuar' : 
                 currentStep === 2 ? 'Criar Conta' : 
                 'Conectar Mercado Pago'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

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
      </ScrollView>
    </KeyboardAvoidingView>

    {/* Modal com WebView para autorização do Mercado Pago */}
    <Modal
      visible={showWebView}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleCloseWebView}
    >
      <View className="flex-1 bg-background-surface">
        {/* Header do Modal */}
        <View className="flex-row items-center justify-between p-4 border-b border-neutral-200 bg-background-surface">
          <Text className="text-lg font-bold text-text-primary">
            Autorizar Mercado Pago
          </Text>
          <TouchableOpacity
            onPress={handleCloseWebView}
            className="p-2"
          >
            <Ionicons name="close" size={24} color="#737373" />
          </TouchableOpacity>
        </View>

        {/* WebView */}
        <WebView
          source={{ uri: webViewUrl }}
          onLoad={handleWebViewLoad}
          onNavigationStateChange={handleWebViewNavigationStateChange}
          style={{ flex: 1 }}
          startInLoadingState={true}
          renderLoading={() => (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color="#10B981" />
              <Text className="text-text-secondary mt-4">
                Carregando autorização...
              </Text>
            </View>
          )}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.log('Erro na WebView:', nativeEvent);
            Alert.alert("Erro", "Erro ao carregar a página de autorização");
          }}
        />
      </View>
    </Modal>

    {/* Modal de Termos de Uso do Vendedor */}
    <TermosDeUsoVendedorModal
      visible={showTermsModal}
      onClose={() => setShowTermsModal(false)}
    />
    </>
  );
}
