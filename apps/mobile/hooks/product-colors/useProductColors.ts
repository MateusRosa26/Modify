import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { getStandardColors, StandardColor } from '../../lib/colors';
import { useSellerColors, SellerCustomColor } from './useSellerColors';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ProductColor {
  id: string;
  product_id: string;
  variation_type: 'COLOR';
  name: string;
  value: string; // hex code
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ColorOption {
  id: string;
  name: string;
  displayName: string;
  hexCode: string;
  category: 'standard' | 'custom' | 'product';
  isCustom: boolean;
  isAvailable: boolean;
  sellerId?: string;
  sortOrder: number;
}

interface UseProductColorsReturn {
  // Dados
  productColors: ColorOption[];
  isLoading: boolean;
  error: string | null;
  
  // Ações CRUD
  addProductColor: (colorId: string, colorName: string, hexCode: string) => Promise<void>;
  removeProductColor: (colorId: string) => Promise<void>;
  updateColorAvailability: (colorId: string, isAvailable: boolean) => Promise<void>;
  updateColorOrder: (colorId: string, sortOrder: number) => Promise<void>;
  
  // Utilitários
  refreshColors: () => Promise<void>;
  getAvailableColors: () => ColorOption[];
  getUnavailableColors: () => ColorOption[];
  searchColors: (query: string) => ColorOption[];
  getColorsByCategory: (category: 'standard' | 'custom' | 'product') => ColorOption[];
  
  // Mapeamento
  mapProductColors: (product: any) => Promise<ColorOption[]>;
  
  // Estatísticas
  getColorStats: () => {
    total: number;
    available: number;
    unavailable: number;
    standard: number;
    custom: number;
    product: number;
  };
}

export function useProductColors(productId: string, sellerId?: string): UseProductColorsReturn {
  const [productColors, setProductColors] = useState<ColorOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Hook para cores customizadas do vendedor (se sellerId fornecido)
  const { sellerColors } = useSellerColors(sellerId || '');

  // Buscar cores específicas do produto
  const fetchProductColors = async () => {
    if (!productId) {
      setError('ID do produto é obrigatório');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      // 1. Buscar cores padrão
      const standardColors = await getStandardColors();
      
      // 2. Buscar cores específicas do produto
      const { data: productVariations, error: variationsError } = await supabase
        .from('product_variations')
        .select('*')
        .eq('product_id', productId)
        .eq('variation_type', 'COLOR')
        .order('sort_order', { ascending: true });

      if (variationsError) throw variationsError;

      // 3. Mapear cores padrão
      const standardColorOptions: ColorOption[] = standardColors.map(color => ({
        id: `standard-${color.id}`,
        name: color.name,
        displayName: color.name.charAt(0).toUpperCase() + color.name.slice(1),
        hexCode: color.hex_code,
        category: 'standard',
        isCustom: false,
        isAvailable: color.is_active,
        sortOrder: 0
      }));

      // 4. Mapear cores customizadas do vendedor
      const customColorOptions: ColorOption[] = sellerColors.map(color => ({
        id: `custom-${color.id}`,
        name: color.name,
        displayName: color.name,
        hexCode: color.hex_code,
        category: 'custom',
        isCustom: true,
        isAvailable: color.is_active,
        sellerId: color.seller_id,
        sortOrder: 1000
      }));

      // 5. Mapear cores específicas do produto
      const productColorOptions: ColorOption[] = (productVariations || []).map(variation => ({
        id: `product-${variation.id}`,
        name: variation.name,
        displayName: variation.name,
        hexCode: variation.value || getColorHexByName(variation.name),
        category: 'product',
        isCustom: false,
        isAvailable: variation.is_available,
        sortOrder: 2000 + variation.sort_order
      }));

      // 6. Combinar e ordenar todas as cores
      const allColors = [
        ...standardColorOptions,
        ...customColorOptions,
        ...productColorOptions
      ].sort((a, b) => a.sortOrder - b.sortOrder);

      setProductColors(allColors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar cores do produto');
    } finally {
      setIsLoading(false);
    }
  };

  // Adicionar cor ao produto
  const addProductColor = async (colorId: string, colorName: string, hexCode: string) => {
    if (!productId) {
      throw new Error('ID do produto é obrigatório');
    }

    try {
      // Verificar se cor já existe no produto
      const existingColor = productColors.find(c => 
        c.name.toLowerCase() === colorName.toLowerCase() && c.category === 'product'
      );
      if (existingColor) {
        throw new Error('Esta cor já está associada ao produto');
      }

      // Buscar próximo sort_order
      const productSpecificColors = productColors.filter(c => c.category === 'product');
      const nextSortOrder = productSpecificColors.length;

      const { data, error } = await supabase
        .from('product_variations')
        .insert({
          product_id: productId,
          variation_type: 'COLOR',
          name: colorName.trim(),
          value: hexCode.toUpperCase(),
          is_available: true,
          sort_order: nextSortOrder
        })
        .select()
        .single();

      if (error) throw error;

      // Atualizar estado local
      const newColorOption: ColorOption = {
        id: `product-${data.id}`,
        name: data.name,
        displayName: data.name,
        hexCode: data.value,
        category: 'product',
        isCustom: false,
        isAvailable: data.is_available,
        sortOrder: 2000 + data.sort_order
      };

      setProductColors(prev => [...prev, newColorOption].sort((a, b) => a.sortOrder - b.sortOrder));
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Erro ao adicionar cor ao produto');
    }
  };

  // Remover cor do produto
  const removeProductColor = async (colorId: string) => {
    if (!colorId.startsWith('product-')) {
      throw new Error('Apenas cores específicas do produto podem ser removidas');
    }

    const variationId = colorId.replace('product-', '');

    try {
      const { error } = await supabase
        .from('product_variations')
        .delete()
        .eq('id', variationId)
        .eq('product_id', productId);

      if (error) throw error;

      // Atualizar estado local
      setProductColors(prev => prev.filter(color => color.id !== colorId));
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Erro ao remover cor do produto');
    }
  };

  // Atualizar disponibilidade da cor
  const updateColorAvailability = async (colorId: string, isAvailable: boolean) => {
    if (!colorId.startsWith('product-')) {
      throw new Error('Apenas cores específicas do produto podem ter disponibilidade alterada');
    }

    const variationId = colorId.replace('product-', '');

    try {
      const { error } = await supabase
        .from('product_variations')
        .update({ is_available: isAvailable })
        .eq('id', variationId)
        .eq('product_id', productId);

      if (error) throw error;

      // Atualizar estado local
      setProductColors(prev => 
        prev.map(color => 
          color.id === colorId 
            ? { ...color, isAvailable }
            : color
        )
      );
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Erro ao atualizar disponibilidade da cor');
    }
  };

  // Atualizar ordem da cor
  const updateColorOrder = async (colorId: string, sortOrder: number) => {
    if (!colorId.startsWith('product-')) {
      throw new Error('Apenas cores específicas do produto podem ter ordem alterada');
    }

    const variationId = colorId.replace('product-', '');

    try {
      const { error } = await supabase
        .from('product_variations')
        .update({ sort_order: sortOrder })
        .eq('id', variationId)
        .eq('product_id', productId);

      if (error) throw error;

      // Atualizar estado local
      setProductColors(prev => 
        prev.map(color => 
          color.id === colorId 
            ? { ...color, sortOrder: 2000 + sortOrder }
            : color
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Erro ao atualizar ordem da cor');
    }
  };

  // Buscar cores disponíveis
  const getAvailableColors = (): ColorOption[] => {
    return productColors.filter(color => color.isAvailable);
  };

  // Buscar cores indisponíveis
  const getUnavailableColors = (): ColorOption[] => {
    return productColors.filter(color => !color.isAvailable);
  };

  // Buscar cores por nome
  const searchColors = (query: string): ColorOption[] => {
    if (!query.trim()) return productColors;
    return productColors.filter(color => 
      color.name.toLowerCase().includes(query.toLowerCase()) ||
      color.displayName.toLowerCase().includes(query.toLowerCase())
    );
  };

  // Buscar cores por categoria
  const getColorsByCategory = (category: 'standard' | 'custom' | 'product'): ColorOption[] => {
    return productColors.filter(color => color.category === category);
  };

  // Obter estatísticas das cores
  const getColorStats = () => {
    const total = productColors.length;
    const available = productColors.filter(c => c.isAvailable).length;
    const unavailable = total - available;
    const standard = productColors.filter(c => c.category === 'standard').length;
    const custom = productColors.filter(c => c.category === 'custom').length;
    const product = productColors.filter(c => c.category === 'product').length;
    
    return { total, available, unavailable, standard, custom, product };
  };

  // Mapear cores de um produto (função utilitária)
  const mapProductColors = async (product: any): Promise<ColorOption[]> => {
    // Esta função pode ser usada para mapear cores de produtos externos
    // Por enquanto, retorna as cores atuais do produto
    return productColors;
  };

  // Refresh das cores
  const refreshColors = async () => {
    await fetchProductColors();
  };

  // Effect para buscar cores quando productId mudar
  useEffect(() => {
    if (productId) {
      fetchProductColors();
    }
  }, [productId, sellerId]);

  return {
    productColors,
    isLoading,
    error,
    addProductColor,
    removeProductColor,
    updateColorAvailability,
    updateColorOrder,
    refreshColors,
    getAvailableColors,
    getUnavailableColors,
    searchColors,
    getColorsByCategory,
    mapProductColors,
    getColorStats
  };
}

// Função auxiliar para obter hex code por nome
function getColorHexByName(colorName: string): string {
  const colorMap: { [key: string]: string } = {
    'preto': '#000000',
    'branco': '#FFFFFF',
    'cinza': '#808080',
    'azul': '#0066CC',
    'vermelho': '#CC0000',
    'verde': '#009900',
    'bege': '#F5F5DC',
    'marrom': '#8B4513',
    'rosa': '#FF69B4',
    'azul-marinho': '#003366',
    'coral': '#FF7F50',
    'turquesa': '#40E0D0',
    'mostarda': '#FFDB58',
    'vinho': '#722F37',
    'terracota': '#E2725B',
    'sage': '#9CAF88',
    'lavanda': '#E6E6FA',
    'caramelo': '#D2691E'
  };
  
  return colorMap[colorName.toLowerCase()] || '#808080'; // Default para cinza
}
