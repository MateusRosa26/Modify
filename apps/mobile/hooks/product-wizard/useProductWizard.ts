// =====================================================
// HOOK PRINCIPAL DO WIZARD DE PRODUTOS
// =====================================================

import { useState, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { WizardState, WizardData, Gender, ExclusivityType, QualityLevel } from '../../types/product-wizard';
import { useSellerProducts } from '../products/seller-products';
import { useInventoryManagement } from '../inventory/use-inventory-management';
import { useProductQuality } from '../products/product-quality';
import { useAuthSupabase } from '../use-auth-supabase';
import { supabase } from '../../lib/supabase';

const INITIAL_DATA: WizardData = {
  gender: null,
  categoryId: null,
  categoryName: null,
  subcategoryId: null,
  subcategoryName: null,
  name: '',
  description: '',
  price: 0,
  salePrice: undefined,
  images: [],
  coverImageIndex: 0, // Primeira imagem como capa por padrão
  sku: undefined,
  slug: undefined,
  cuidadosConservacao: undefined,
  tipoEstampa: undefined,
  selectedSizes: [],
  sizeTableId: undefined,
  subcategorySizeTableId: undefined,
  customSizeTableId: undefined,
  selectedColors: [],
  customColors: [],
  colorImages: [],
  colorVariants: [],
  inventory: [],
  stock: {},
  stock_quantity: 0,
  
  // Campos de envio (mapeados para banco)
  weight: null,                    // products.weight
  packageLength: null,           // products.package_length  
  packageWidth: null,            // products.package_width
  packageHeight: null,           // products.package_height
  packageType: '',               // products.package_type
  fragility: '',                 // products.fragility
  exclusivityType: null,
  exclusivityData: {},
  exclusivityMetadata: {},
  exclusivityId: undefined,
  qualityLevel: null,
  fabricId: null,
  finishingIds: [],
  performanceIds: [],
  constructionIds: [],
  grammage: null,
  
  // Cover Image
  coverImageIndex: undefined,
  
  status: 'DRAFT',
  publishDate: undefined,
  isFeatured: false,
  trackInventory: true,
  totalVariations: 0,
  totalStock: 0,
  isInStock: false,
  skus: [],
};

  const TOTAL_STEPS = 12;

export function useProductWizard(initialData?: Partial<WizardData>, productId?: string) {
  // =====================================================
  // INTEGRAÇÃO COM HOOKS EXISTENTES DO PROJETO
  // =====================================================
  const queryClient = useQueryClient();
  const sellerProducts = useSellerProducts();
  const createProduct = sellerProducts.createProduct;
  const updateProduct = sellerProducts.updateProduct;
  const { user } = useAuthSupabase();
  const [currentProductId, setCurrentProductId] = useState<string | null>(productId || null);
  
  // Inicializar dados com initialData se fornecido
  const initialWizardData: WizardData = initialData 
    ? { ...INITIAL_DATA, ...initialData }
    : INITIAL_DATA;
  
  const [state, setState] = useState<WizardState>({
    currentStep: 1,
    totalSteps: TOTAL_STEPS,
    data: initialWizardData,
    isValid: false,
    errors: {},
  });
  
  // Carregar dados iniciais se fornecido
  useEffect(() => {
    if (initialData) {
      setState(prev => ({
        ...prev,
        data: { ...INITIAL_DATA, ...initialData }
      }));
    }
  }, [initialData]);
  
  // Inicializar currentProductId quando productId é fornecido
  useEffect(() => {
    if (productId && !currentProductId) {
      setCurrentProductId(productId);
    }
  }, [productId, currentProductId]);

  // Verificação de segurança
  if (!state || !state.data) {
    console.error('❌ ERRO: state ou state.data é undefined');
    setState(prev => ({
      ...prev,
      data: INITIAL_DATA
    }));
  }

  // Atualizar dados do wizard
  const updateData = useCallback((updates: Partial<WizardData>) => {
    console.log('🔍 DEBUG updateData recebido:', updates);
    setState(prev => {
      // Verificação de segurança
      if (!prev.data) {
        console.error('❌ ERRO: prev.data é undefined');
        return {
          ...prev,
          data: INITIAL_DATA
        };
      }
      
      const newData = { ...prev.data, ...updates };
      
      // Limpeza automática de dados dependentes (apenas quando há mudança real)
      const cleanedData = { ...newData };
      
      // Se categoria mudou, limpar subcategoria e tamanhos
      if (updates.categoryId !== undefined && 
          updates.categoryId !== prev.data.categoryId && 
          updates.categoryId !== null) {
        cleanedData.subcategoryId = null;
        cleanedData.subcategoryName = null;
        cleanedData.selectedSizes = [];
        cleanedData.sizeTableId = undefined;
        cleanedData.subcategorySizeTableId = undefined;
      }
      
      // Se subcategoria mudou, limpar tamanhos
      if (updates.subcategoryId !== undefined && 
          updates.subcategoryId !== prev.data.subcategoryId && 
          updates.subcategoryId !== null) {
        cleanedData.selectedSizes = [];
        cleanedData.sizeTableId = undefined;
        cleanedData.subcategorySizeTableId = undefined;
      }
      
      console.log('🔍 DEBUG updateData novo estado:', cleanedData);
      return {
        ...prev,
        data: cleanedData,
      };
    });
  }, []);

  // =====================================================
  // FUNÇÕES ESPECÍFICAS PARA IMAGENS
  // =====================================================
  
  // Adicionar imagens ao produto
  const addImages = useCallback((newImages: string[]) => {
    setState(prev => ({
      ...prev,
      data: {
        ...prev.data,
        images: [...prev.data.images, ...newImages],
        // Se é a primeira imagem, automaticamente vira capa
        coverImageIndex: prev.data.images.length === 0 ? 0 : prev.data.coverImageIndex,
      },
    }));
  }, []);

  // Remover imagem do produto
  const removeImage = useCallback((imageIndex: number) => {
    setState(prev => {
      const newImages = prev.data.images.filter((_, index) => index !== imageIndex);
      let newCoverIndex = prev.data.coverImageIndex;
      
      // Ajustar índice da capa se necessário
      if (imageIndex === prev.data.coverImageIndex) {
        // Se removeu a imagem de capa, escolher a primeira disponível
        newCoverIndex = newImages.length > 0 ? 0 : 0;
      } else if (imageIndex < prev.data.coverImageIndex) {
        // Se removeu uma imagem antes da capa, ajustar índice
        newCoverIndex = Math.max(0, prev.data.coverImageIndex - 1);
      }
      
      return {
        ...prev,
        data: {
          ...prev.data,
          images: newImages,
          coverImageIndex: newCoverIndex,
        },
      };
    });
  }, []);

  // Definir imagem de capa
  const setCoverImage = useCallback((imageIndex: number) => {
    setState(prev => ({
      ...prev,
      data: {
        ...prev.data,
        coverImageIndex: imageIndex,
      },
    }));
  }, []);

  // Reordenar imagens
  const reorderImages = useCallback((fromIndex: number, toIndex: number) => {
    setState(prev => {
      const newImages = [...prev.data.images];
      const [movedImage] = newImages.splice(fromIndex, 1);
      newImages.splice(toIndex, 0, movedImage);
      
      let newCoverIndex = prev.data.coverImageIndex;
      
      // Ajustar índice da capa baseado na nova ordem
      if (fromIndex === prev.data.coverImageIndex) {
        newCoverIndex = toIndex;
      } else if (fromIndex < prev.data.coverImageIndex && toIndex >= prev.data.coverImageIndex) {
        newCoverIndex = prev.data.coverImageIndex - 1;
      } else if (fromIndex > prev.data.coverImageIndex && toIndex <= prev.data.coverImageIndex) {
        newCoverIndex = prev.data.coverImageIndex + 1;
      }
      
      return {
        ...prev,
        data: {
          ...prev.data,
          images: newImages,
          coverImageIndex: newCoverIndex,
        },
      };
    });
  }, []);

  // Obter imagem de capa
  const getCoverImage = useCallback(() => {
    const { images, coverImageIndex } = state.data;
    return images.length > 0 && coverImageIndex < images.length 
      ? images[coverImageIndex] 
      : null;
  }, [state.data.images, state.data.coverImageIndex]);

  // Validar imagens
  const validateImages = useCallback(() => {
    const { images, coverImageIndex } = state.data;
    const errors: string[] = [];
    
    if (images.length === 0) {
      errors.push('Pelo menos uma imagem é obrigatória');
    }
    
    if (images.length > 4) {
      errors.push('Máximo 4 imagens permitidas');
    }
    
    if (images.length > 0 && (coverImageIndex < 0 || coverImageIndex >= images.length)) {
      errors.push('Índice da imagem de capa inválido');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }, [state.data.images, state.data.coverImageIndex]);

  // Avançar para próximo passo
  const nextStep = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentStep: Math.min(prev.currentStep + 1, TOTAL_STEPS),
    }));
  }, []);

  // Voltar para passo anterior
  const previousStep = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentStep: Math.max(prev.currentStep - 1, 1),
    }));
  }, []);

  // Ir para passo específico
  const goToStep = useCallback((step: number) => {
    setState(prev => ({
      ...prev,
      currentStep: Math.max(1, Math.min(step, TOTAL_STEPS)),
    }));
  }, []);

  // Resetar wizard
  const resetWizard = useCallback(() => {
    setState({
      currentStep: 1,
      totalSteps: TOTAL_STEPS,
      data: INITIAL_DATA,
      isValid: false,
      errors: {},
    });
  }, []);

  // Validar passo atual
  const validateCurrentStep = useCallback((): boolean => {
    const { currentStep, data } = state;
    
    // Verificação de segurança
    if (!data) {
      console.error('❌ ERRO: data é undefined na validação');
      return false;
    }
    
    switch (currentStep) {
      case 1: // Gênero
        return data.gender !== null;
      
      case 2: // Categoria
        return data.categoryId !== null;
      
      case 3: // Subcategoria
        return data.subcategoryId !== null;
      
      case 4: // Informações Básicas
        const nameValid = data.name.length >= 3;
        const descValid = data.description.length >= 10;
        const priceValid = data.price > 0;
        const step4Valid = nameValid && descValid && priceValid;
        
        console.log('🔍 DEBUG Passo 4:', {
          name: data.name,
          nameLength: data.name.length,
          nameValid,
          description: data.description,
          descLength: data.description.length,
          descValid,
          price: data.price,
          priceValid,
          step4Valid
        });
        
        return step4Valid;
      
            case 5: // Tamanhos
              // Se não há tabela de tamanho, passo é opcional
              if (!data.sizeTableId && !data.subcategorySizeTableId && !data.customSizeTableId) {
                return true;
              }
              return data.selectedSizes.length > 0;
      
      case 6: // Cores
        return data.selectedColors.length > 0;
      
      case 7: // Estoque
        return Object.keys(data.stock).length > 0 && 
               Object.values(data.stock).some(qty => qty > 0);
      
      case 8: // Imagens
        return data.images.length > 0;
      
      case 9: // Exclusividade (opcional)
        return true; // Sempre válido pois é opcional
      
      case 10: // Envio
        return data.weight && data.packageLength && data.packageWidth && data.packageHeight;
      
      case 11: // Qualidade (opcional)
        return true; // Sempre válido pois é opcional
        
      case 12: // Preview
        return true; // Sempre válido
      
      default:
        return false;
    }
  }, [state]);

  // Verificar se pode avançar
  const canGoNext = useCallback((): boolean => {
    const isValid = validateCurrentStep();
    const canAdvance = state.currentStep < TOTAL_STEPS;
    const result = isValid && canAdvance;
    
    console.log('🔍 DEBUG canGoNext:', {
      currentStep: state.currentStep,
      totalSteps: TOTAL_STEPS,
      isValid,
      canAdvance,
      result,
      data: {
        name: state.data.name,
        description: state.data.description,
        price: state.data.price,
        gender: state.data.gender,
        categoryId: state.data.categoryId,
        subcategoryId: state.data.subcategoryId
      }
    });
    
    return result;
  }, [state, validateCurrentStep]);

  // Verificar se pode voltar
  const canGoPrevious = useCallback((): boolean => {
    return state.currentStep > 1;
  }, [state.currentStep]);

  // Calcular progresso
  const getProgress = useCallback((): number => {
    return (state.currentStep / TOTAL_STEPS) * 100;
  }, [state.currentStep]);

  // Obter título do passo atual
  const getCurrentStepTitle = useCallback((): string => {
    const titles = [
      'Gênero',
      'Categoria',
      'Subcategoria', 
      'Informações Básicas',
      'Tamanhos',
      'Cores',
      'Estoque',
      'Fotos do produto',
      'Exclusividade',
      'Envio',
      'Qualidade',
      'Preview'
    ];
    
    return titles[state.currentStep - 1] || '';
  }, [state.currentStep]);

  // Obter descrição do passo atual
  const getCurrentStepDescription = useCallback((): string => {
    const descriptions = [
      'Para quem é este produto?',
      'Qual categoria melhor descreve seu produto?',
      'Especifique o tipo de produto',
      'Informações básicas do produto',
      'Selecione os tamanhos que você oferece',
      'Selecione as cores disponíveis',
      'Configure o estoque por combinação',
      'Adicione as imagens do produto',
      'Como você quer vender esta peça?',
      'Informe peso e tamanho para calcular o frete',
      'Selos de qualidade',
      'Confira tudo antes de publicar'
    ];
    
    return descriptions[state.currentStep - 1] || '';
  }, [state.currentStep]);

  // =====================================================
  // FUNÇÕES DE PERSISTÊNCIA COM BANCO DE DADOS
  // =====================================================
  
  // Salvar como rascunho (CRUD COMPLETO COM TODAS AS TABELAS)
  const saveAsDraft = useCallback(async () => {
    try {
      // Verificação de segurança
      if (!state.data) {
        console.error('❌ ERRO: state.data é undefined no saveAsDraft');
        return;
      }

      // A política RLS de INSERT verifica:
      // EXISTS (SELECT 1 FROM seller_profiles WHERE seller_profiles.id = products.seller_id AND seller_profiles.user_id = auth.uid())
      // Precisamos garantir que o seller_id corresponde ao seller_profile.id do usuário autenticado (auth.uid())
      
      // Verificar sessão ativa do Supabase - CRÍTICO para RLS funcionar
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) {
        console.error('❌ ERRO: Sessão não encontrada', { 
          sessionError,
          hasSession: !!session 
        });
        throw new Error("Sessão expirada. Por favor, faça login novamente.");
      }

      const authUser = session.user;
      if (!authUser) {
        console.error('❌ ERRO: Usuário não encontrado na sessão');
        throw new Error("Usuário não autenticado. Por favor, faça login novamente.");
      }

      console.log('✅ DEBUG Auth Session ATIVA:', {
        userId: authUser.id,
        sessionExpiry: session.expires_at,
        hasAccessToken: !!session.access_token
      });

      // Buscar sellerProfile usando auth.uid() para garantir correspondência com a política RLS
      const { data: sellerProfile, error: profileError } = await supabase
        .from("seller_profiles")
        .select("id, user_id")
        .eq("user_id", authUser.id) // DEVE corresponder a auth.uid() usado na política RLS
        .single();

      if (profileError || !sellerProfile?.id) {
        console.error('❌ ERRO: sellerProfile não encontrado', { 
          profileError, 
          authUserId: authUser.id,
          sellerProfile 
        });
        throw new Error("Perfil de vendedor não encontrado. Por favor, faça login novamente.");
      }

      // Verificar se o seller_profile.user_id corresponde ao auth.uid() (exigido pela política RLS)
      if (sellerProfile.user_id !== authUser.id) {
        console.error('❌ ERRO: seller_profile.user_id não corresponde a auth.uid()', {
          sellerProfileUserId: sellerProfile.user_id,
          authUserId: authUser.id
        });
        throw new Error("Erro de autenticação: perfil não corresponde ao usuário autenticado.");
      }

      console.log('✅ DEBUG RLS - Autenticação verificada:', {
        authUserId: authUser.id,
        sellerProfileId: sellerProfile.id,
        sellerProfileUserId: sellerProfile.user_id,
        match: authUser.id === sellerProfile.user_id
      });

      // 1. CRIAR/ATUALIZAR PRODUTO PRINCIPAL
      // Determinar qual campo de tabela usar
      // Se há customSizeTableId, ele já está salvo no campo correto (sizeTableId ou subcategorySizeTableId)
      
      // Validar campos obrigatórios (NOT NULL) - mesmo para rascunhos precisam ter valores válidos
      const validName = (state.data.name || '').trim() || 'Produto sem nome'; // name é NOT NULL
      const validDescription = (state.data.description || '').trim() || 'Descrição não informada'; // description é NOT NULL
      
      // Validar e normalizar o preço (limite: 99.999.999,99)
      let validPrice = state.data.price || 0;
      if (isNaN(validPrice) || !isFinite(validPrice)) {
        validPrice = 0;
      }
      // Limitar o preço ao máximo permitido pelo banco (precision 10, scale 2 = 99.999.999,99)
      const MAX_PRICE = 99999999.99;
      if (validPrice > MAX_PRICE) {
        validPrice = MAX_PRICE;
      }
      if (validPrice < 0) {
        validPrice = 0;
      }
      // Arredondar para 2 casas decimais
      validPrice = Math.round(validPrice * 100) / 100;
      
      const productData = {
        name: validName, // NOT NULL - sempre terá um valor
        description: validDescription, // NOT NULL - sempre terá um valor
        price: validPrice, // NOT NULL - sempre terá um valor (mínimo 0)
        category_id: state.data.categoryId || null,
        subcategory_id: state.data.subcategoryId || null,
        gender: state.data.gender || null,
        status: 'DRAFT' as const,
        cuidados_conservacao: state.data.cuidadosConservacao || null,
        size_chart_id: state.data.sizeTableId || null,
        subcategory_size_chart_id: state.data.subcategorySizeTableId || null,
        size_data: {
          selectedSizes: state.data.selectedSizes,
          sizeTableId: state.data.sizeTableId,
          subcategorySizeTableId: state.data.subcategorySizeTableId,
          customSizeTableId: state.data.customSizeTableId,
        },
        color_data: {
          selectedColors: state.data.selectedColors,
          customColors: state.data.customColors,
        },
        exclusivity_type: state.data.exclusivityType,
        exclusivity_data: state.data.exclusivityData,
        exclusivity_metadata: state.data.exclusivityMetadata,
        track_inventory: state.data.trackInventory,
        is_featured: state.data.isFeatured,
      };

      let productId = currentProductId;
      
      if (currentProductId) {
        // Atualizar produto existente
        await new Promise<void>((resolve, reject) => {
          updateProduct({
            id: currentProductId,
            data: productData,
          }, {
            onSuccess: () => {
              // Invalidar cache de produtos do seller para atualizar a lista
              if (sellerProfile?.id) {
                queryClient.invalidateQueries({ 
                  queryKey: ['seller-products', sellerProfile.id] 
                });
                console.log('✅ Cache invalidado para seller:', sellerProfile.id);
              }
              resolve();
            },
            onError: (error) => reject(error),
          });
        });
        productId = currentProductId;
      } else {
        // Criar novo produto usando Supabase diretamente para obter o ID
        if (!sellerProfile?.id) {
          console.error('❌ ERRO: sellerProfile não encontrado', { sellerProfile });
          throw new Error("Perfil de vendedor não encontrado. Por favor, faça login novamente.");
        }

        console.log('🔍 DEBUG saveAsDraft - Criando produto:', {
          seller_id: sellerProfile.id,
          seller_user_id: sellerProfile.user_id,
          auth_user_id: authUser.id,
          name: productData.name,
          price: productData.price,
          category_id: productData.category_id,
        });

        // Usar função RPC para contornar problema de RLS com cliente JavaScript
        // A função usa SECURITY DEFINER para garantir o contexto de autenticação correto
        const { data: newProduct, error: createError } = await supabase
          .rpc('create_product_draft', {
            p_name: productData.name,
            p_description: productData.description,
            p_price: productData.price,
            p_category_id: productData.category_id,
            p_subcategory_id: productData.subcategory_id,
            p_gender: productData.gender,
            p_cuidados_conservacao: productData.cuidados_conservacao,
            p_size_chart_id: productData.size_chart_id,
            p_subcategory_size_chart_id: productData.subcategory_size_chart_id,
            p_size_data: productData.size_data,
            p_color_data: productData.color_data,
            p_exclusivity_type: productData.exclusivity_type,
            p_exclusivity_data: productData.exclusivity_data,
            p_exclusivity_metadata: productData.exclusivity_metadata,
            p_track_inventory: productData.track_inventory,
            p_is_featured: productData.is_featured,
            p_slug: (productData.name || 'produto').toLowerCase().replace(/\s+/g, "-"),
          })
          .single();

        if (createError) {
          console.error('❌ ERRO ao criar produto via RPC:', createError);
          throw createError;
        }
        
        if (newProduct && newProduct.id) {
          productId = newProduct.id;
          setCurrentProductId(productId);
          console.log('✅ Produto criado com sucesso via RPC:', productId);
          
          // Invalidar cache de produtos do seller para atualizar a lista
          if (sellerProfile?.id) {
            queryClient.invalidateQueries({ 
              queryKey: ['seller-products', sellerProfile.id] 
            });
            console.log('✅ Cache invalidado para seller:', sellerProfile.id);
          }
        } else {
          throw new Error('Erro ao criar produto: ID não retornado');
        }
      }

      // 2. CRIAR/ATUALIZAR EXCLUSIVIDADE
      if (state.data.exclusivityType && productId) {
        const { error: exclusivityError } = await supabase
          .from('product_exclusivity')
          .upsert({
            product_id: productId,
            exclusivity_type: state.data.exclusivityType,
            display_tag: state.data.exclusivityType.toUpperCase(),
            is_highlighted: false,
            allow_restock: true,
          }, {
            onConflict: 'product_id'
          });

        if (exclusivityError) throw exclusivityError;
      }

      // 3. CRIAR/ATUALIZAR SISTEMA DE QUALIDADE (se preenchido)
      if (state.data.qualityLevel && state.data.fabricId && productId) {
        const { error: qualityError } = await supabase
          .from('product_quality')
          .upsert({
            product_id: productId,
            quality_level_id: state.data.qualityLevel,
            fabric_id: state.data.fabricId,
            finishing_points: state.data.finishingIds.length * 1.0,
            performance_points: state.data.performanceIds.length * 1.0,
            construction_points: state.data.constructionIds.length * 1.0,
            grammage_points: state.data.grammage ? 1.0 : 0.0,
            total_points: (state.data.finishingIds.length + state.data.performanceIds.length + state.data.constructionIds.length + (state.data.grammage ? 1 : 0)) * 1.0,
            is_verified: false,
          }, {
            onConflict: 'product_id'
          });

        if (qualityError) throw qualityError;
      }

      // 4. CRIAR/ATUALIZAR IMAGENS COM IMAGEM DE CAPA
      if (state.data.images.length > 0 && productId) {
        // Primeiro, limpar imagens existentes
        await supabase
          .from('product_images')
          .delete()
          .eq('product_id', productId);

        // Inserir novas imagens com indicação de capa
        const imageData = state.data.images.map((imageUrl, index) => ({
          product_id: productId,
          image: imageUrl,
          image_type: 'GALLERY' as const,
          is_primary: index === state.data.coverImageIndex,
          order: index,
          alt_text: `${state.data.name} - Imagem ${index + 1}`,
          caption: index === state.data.coverImageIndex ? 'Imagem de capa' : null,
        }));

        const { error: imagesError } = await supabase
          .from('product_images')
          .insert(imageData);

        if (imagesError) throw imagesError;
      }

      // 5. CRIAR/ATUALIZAR INVENTÁRIO MULTI-DIMENSIONAL
      if (state.data.inventory.length > 0 && productId) {
        // Primeiro, limpar inventário existente
        await supabase
          .from('product_inventory')
          .delete()
          .eq('product_id', productId);

        // Inserir novo inventário
        const inventoryData = state.data.inventory.map(item => ({
          product_id: productId,
          size_name: item.sizeName,
          color_name: item.colorName,
          standard_color_id: item.standardColorId,
          seller_custom_color_id: item.sellerCustomColorId,
          quantity: item.quantity,
          reserved_quantity: 0,
          available_quantity: item.quantity,
          is_active: true,
        }));

        const { error: inventoryError } = await supabase
          .from('product_inventory')
          .insert(inventoryData);

        if (inventoryError) throw inventoryError;
      }
      
      return { success: true, productId };
    } catch (error) {
      console.error('Erro ao salvar rascunho:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' };
    }
  }, [state.data, currentProductId, createProduct, updateProduct]);

  // Criar produto final (ativa o produto)
  const finalizeProduct = useCallback(async () => {
    try {
      // Verificação de segurança
      if (!state.data) {
        console.error('❌ ERRO: state.data é undefined no finalizeProduct');
        return { success: false, error: 'Dados não disponíveis' };
      }

      // Primeiro salva como rascunho se necessário
      if (!currentProductId) {
        const draftResult = await saveAsDraft();
        if (!draftResult.success) {
          throw new Error(draftResult.error);
        }
      }

      // Ativa o produto
      updateProduct({
        id: currentProductId!,
        data: {
          status: 'ACTIVE',
          published_at: new Date().toISOString(),
        },
      });

      return { success: true, productId: currentProductId };
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' };
    }
  }, [currentProductId, saveAsDraft, updateProduct]);

  // Função para carregar dados de produto (usado quando retomando rascunho)
  const loadProductData = useCallback((data: Partial<WizardData>) => {
    setState(prev => ({
      ...prev,
      data: { ...INITIAL_DATA, ...data }
    }));
  }, []);

  return {
    // Estado
    state,
    
    // Ações
    updateData,
    nextStep,
    previousStep,
    goToStep,
    resetWizard,
    loadProductData,
    
    // Gestão de Imagens
    addImages,
    removeImage,
    setCoverImage,
    reorderImages,
    getCoverImage,
    validateImages,
    
    // Validações
    validateCurrentStep,
    canGoNext,
    canGoPrevious,
    
    // Persistência
    saveAsDraft,
    finalizeProduct,
    
    // Utilitários
    getProgress,
    getCurrentStepTitle,
    getCurrentStepDescription,
  };
}
