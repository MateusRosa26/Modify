// =====================================================
// TELA DO WIZARD DE CADASTRO DE PRODUTOS
// =====================================================

import React, { useEffect, useState } from 'react';
import { View, Alert, ActivityIndicator, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeLayout } from '../../../../components/SafeLayout';
import ProductWizard from '../../../../components/product-wizard/ProductWizard';
import { supabase } from '../../../../lib/supabase';
import { WizardData } from '../../../../types/product-wizard';

export default function ProductWizardScreen() {
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  const [isLoadingDraft, setIsLoadingDraft] = useState(!!productId);
  const [draftData, setDraftData] = useState<any>(null);
  
  // Carregar dados do rascunho se productId foi fornecido
  useEffect(() => {
    const loadDraftData = async () => {
      if (!productId) {
        setIsLoadingDraft(false);
        return;
      }

      try {
        setIsLoadingDraft(true);
        
        // Buscar produto completo com todos os relacionamentos
        const { data: product, error } = await supabase
          .from('products')
          .select(`
            *,
            categories:category_id(id, name, slug),
            product_subcategories:subcategory_id(id, name),
            product_images(id, image, alt_text, is_primary, order),
            product_inventory(
              id,
              size_name,
              color_name,
              quantity,
              available_quantity,
              is_active,
              size_table_id,
              subcategory_size_table_id,
              standard_color_id,
              seller_custom_color_id
            )
          `)
          .eq('id', productId)
          .single();

        if (error) throw error;
        if (!product) {
          throw new Error('Produto não encontrado');
        }

        // Converter produto para formato do wizard
        const wizardData = convertProductToWizardData(product);
        setDraftData(wizardData);
      } catch (error) {
        console.error('Erro ao carregar rascunho:', error);
        Alert.alert(
          'Erro',
          'Não foi possível carregar o rascunho. Tente novamente.',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } finally {
        setIsLoadingDraft(false);
      }
    };

    loadDraftData();
  }, [productId]);

  // Função para converter produto do banco para formato do wizard
  const convertProductToWizardData = (product: any): WizardData => {
    // Extrair tamanhos selecionados do size_data
    const sizeData = product.size_data || {};
    const selectedSizes = sizeData.sizes || [];
    
    // Extrair cores do color_data
    const colorData = product.color_data || {};
    const selectedColors = colorData.colors || [];
    
    // Converter imagens
    const images = (product.product_images || []).map((img: any) => img.image || img);
    const coverImageIndex = (product.product_images || []).findIndex((img: any) => img.is_primary) || 0;
    
    // Converter inventory para o formato do wizard
    const inventory = (product.product_inventory || []).map((inv: any) => ({
      sizeName: inv.size_name,
      colorName: inv.color_name,
      standardColorId: inv.standard_color_id,
      sellerCustomColorId: inv.seller_custom_color_id,
      quantity: inv.quantity || 0,
      sizeTableId: inv.size_table_id,
      subcategorySizeTableId: inv.subcategory_size_table_id,
    }));
    
    // Converter stock para o formato de Record<string, number>
    const stock: Record<string, number> = {};
    inventory.forEach((inv: any) => {
      const key = `${inv.sizeName}-${inv.colorName}`;
      stock[key] = inv.quantity || 0;
    });
    
    // Extrair dados de exclusividade (vem direto do produto)
    const exclusivityType = product.exclusivity_type;
    
    // Extrair dados de qualidade (vem direto do produto ou precisa buscar separadamente)
    // Por enquanto, vamos usar os dados que estão no produto
    
    return {
      gender: product.gender as any,
      categoryId: product.category_id,
      categoryName: product.categories?.name || null,
      subcategoryId: product.subcategory_id,
      subcategoryName: product.product_subcategories?.name || null,
      name: product.name || '',
      description: product.description || '',
      price: Number(product.price) || 0,
      salePrice: product.sale_price ? Number(product.sale_price) : undefined,
      images,
      coverImageIndex: coverImageIndex >= 0 ? coverImageIndex : 0,
      sku: product.sku,
      slug: product.slug,
      cuidadosConservacao: product.cuidados_conservacao,
      tipoEstampa: product.tipo_estampa,
      selectedSizes,
      sizeTableId: product.size_chart_id,
      subcategorySizeTableId: product.subcategory_size_chart_id,
      customSizeTableId: product.size_data?.customSizeTableId,
      selectedColors,
      customColors: colorData.customColors || [],
      colorImages: product.color_images || [],
      colorVariants: product.color_variants || [],
      inventory,
      stock,
      stock_quantity: product.total_stock || 0,
      weight: product.weight ? Number(product.weight) : null,
      packageLength: product.package_length ? Number(product.package_length) : null,
      packageWidth: product.package_width ? Number(product.package_width) : null,
      packageHeight: product.package_height ? Number(product.package_height) : null,
      packageType: product.package_type || '',
      fragility: product.fragility || '',
      exclusivityType: exclusivityType as any,
      exclusivityData: product.exclusivity_data || {},
      exclusivityMetadata: product.exclusivity_metadata || {},
      exclusivityId: product.exclusivity_id,
      qualityLevel: null, // Será preenchido quando o step de qualidade for carregado
      fabricId: null,
      finishingIds: [],
      performanceIds: [],
      constructionIds: [],
      grammage: null,
      status: product.status as any,
      publishDate: product.published_at ? new Date(product.published_at) : undefined,
      isFeatured: product.is_featured || false,
      trackInventory: product.track_inventory !== false,
      totalVariations: inventory.length,
      totalStock: product.total_stock || 0,
      isInStock: product.is_in_stock || false,
      skus: [],
    };
  };

  // Lidar com conclusão do wizard
  const handleComplete = (data: any) => {
    console.log('Dados do produto:', data);
    
    Alert.alert(
      'Produto Criado!',
      'Seu produto foi criado com sucesso!',
      [
        {
          text: 'Ver Produtos',
          onPress: () => router.push('/seller-dashboard/products/'),
        },
        {
          text: 'Criar Outro',
          onPress: () => router.replace('/seller-dashboard/products/wizard/'),
        },
      ]
    );
  };

  // Lidar com cancelamento
  const handleCancel = () => {
    router.push('/seller-dashboard/products/');
  };

  // Lidar com salvamento de rascunho
  const handleSaveDraft = () => {
    router.push('/seller-dashboard/products/');
  };

  if (isLoadingDraft) {
    return (
      <SafeLayout className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#FF9552" />
          <Text className="mt-4 text-text-secondary">Carregando rascunho...</Text>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background">
      <ProductWizard
        onComplete={handleComplete}
        onCancel={handleCancel}
        onSaveDraft={handleSaveDraft}
        initialData={draftData}
        productId={productId}
      />
    </SafeLayout>
  );
}
