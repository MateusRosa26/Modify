import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface SellerCustomColor {
  id: string;
  seller_id: string;
  name: string;
  hex_code: string;
  is_active: boolean;
  created_at: string;
}

export interface CustomColorForm {
  name: string;
  hex_code: string;
  description?: string;
}

interface UseSellerColorsReturn {
  // Dados
  sellerColors: SellerCustomColor[];
  isLoading: boolean;
  error: string | null;
  
  // Ações CRUD
  addCustomColor: (color: CustomColorForm) => Promise<void>;
  removeCustomColor: (colorId: string) => Promise<void>;
  updateCustomColor: (colorId: string, updates: Partial<CustomColorForm>) => Promise<void>;
  toggleColorStatus: (colorId: string) => Promise<void>;
  
  // Utilitários
  refreshColors: () => Promise<void>;
  getColorsByStatus: (isActive: boolean) => SellerCustomColor[];
  searchColors: (query: string) => SellerCustomColor[];
  validateHexCode: (hexCode: string) => boolean;
  
  // Estatísticas
  getColorStats: () => {
    total: number;
    active: number;
    inactive: number;
  };
}

export function useSellerColors(sellerId: string): UseSellerColorsReturn {
  const [sellerColors, setSellerColors] = useState<SellerCustomColor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Buscar cores customizadas do vendedor
  const fetchSellerColors = async () => {
    if (!sellerId) {
      setError('ID do vendedor é obrigatório');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('seller_custom_colors')
        .select('*')
        .eq('seller_id', sellerId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSellerColors(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar cores customizadas');
    } finally {
      setIsLoading(false);
    }
  };

  // Adicionar nova cor customizada
  const addCustomColor = async (color: CustomColorForm) => {
    if (!sellerId) {
      throw new Error('ID do vendedor é obrigatório');
    }

    // Validar código hex
    if (!validateHexCode(color.hex_code)) {
      throw new Error('Código hex inválido');
    }

    // Verificar se já existe cor com mesmo nome
    const existingColor = sellerColors.find(c => 
      c.name.toLowerCase() === color.name.toLowerCase()
    );
    if (existingColor) {
      throw new Error('Já existe uma cor com este nome');
    }

    try {
      const { data, error } = await supabase
        .from('seller_custom_colors')
        .insert({
          seller_id: sellerId,
          name: color.name.trim(),
          hex_code: color.hex_code.toUpperCase(),
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;
      
      // Atualizar estado local
      setSellerColors(prev => [data, ...prev]);
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Erro ao adicionar cor');
    }
  };

  // Remover cor customizada
  const removeCustomColor = async (colorId: string) => {
    try {
      const { error } = await supabase
        .from('seller_custom_colors')
        .delete()
        .eq('id', colorId)
        .eq('seller_id', sellerId);

      if (error) throw error;
      
      // Atualizar estado local
      setSellerColors(prev => prev.filter(color => color.id !== colorId));
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Erro ao remover cor');
    }
  };

  // Atualizar cor customizada
  const updateCustomColor = async (colorId: string, updates: Partial<CustomColorForm>) => {
    if (updates.hex_code && !validateHexCode(updates.hex_code)) {
      throw new Error('Código hex inválido');
    }

    // Verificar se nome já existe (se estiver sendo alterado)
    if (updates.name) {
      const existingColor = sellerColors.find(c => 
        c.id !== colorId && 
        c.name.toLowerCase() === updates.name!.toLowerCase()
      );
      if (existingColor) {
        throw new Error('Já existe uma cor com este nome');
      }
    }

    try {
      const updateData: any = {};
      if (updates.name) updateData.name = updates.name.trim();
      if (updates.hex_code) updateData.hex_code = updates.hex_code.toUpperCase();

      const { error } = await supabase
        .from('seller_custom_colors')
        .update(updateData)
        .eq('id', colorId)
        .eq('seller_id', sellerId);

      if (error) throw error;
      
      // Atualizar estado local
      setSellerColors(prev => 
        prev.map(color => 
          color.id === colorId 
            ? { ...color, ...updateData }
            : color
        )
      );
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Erro ao atualizar cor');
    }
  };

  // Alternar status da cor (ativa/inativa)
  const toggleColorStatus = async (colorId: string) => {
    const color = sellerColors.find(c => c.id === colorId);
    if (!color) return;

    try {
      const { error } = await supabase
        .from('seller_custom_colors')
        .update({ is_active: !color.is_active })
        .eq('id', colorId)
        .eq('seller_id', sellerId);

      if (error) throw error;
      
      // Atualizar estado local
      setSellerColors(prev => 
        prev.map(c => 
          c.id === colorId 
            ? { ...c, is_active: !c.is_active }
            : c
        )
      );
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Erro ao alterar status da cor');
    }
  };

  // Validar código hex
  const validateHexCode = (hexCode: string): boolean => {
    const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexPattern.test(hexCode);
  };

  // Buscar cores por status
  const getColorsByStatus = (isActive: boolean): SellerCustomColor[] => {
    return sellerColors.filter(color => color.is_active === isActive);
  };

  // Buscar cores por nome
  const searchColors = (query: string): SellerCustomColor[] => {
    if (!query.trim()) return sellerColors;
    return sellerColors.filter(color => 
      color.name.toLowerCase().includes(query.toLowerCase())
    );
  };

  // Obter estatísticas das cores
  const getColorStats = () => {
    const total = sellerColors.length;
    const active = sellerColors.filter(c => c.is_active).length;
    const inactive = total - active;
    
    return { total, active, inactive };
  };

  // Refresh das cores
  const refreshColors = async () => {
    await fetchSellerColors();
  };

  // Effect para buscar cores quando sellerId mudar
  useEffect(() => {
    if (sellerId) {
      fetchSellerColors();
    }
  }, [sellerId]);

  return {
    sellerColors,
    isLoading,
    error,
    addCustomColor,
    removeCustomColor,
    updateCustomColor,
    toggleColorStatus,
    refreshColors,
    getColorsByStatus,
    searchColors,
    validateHexCode,
    getColorStats
  };
}
