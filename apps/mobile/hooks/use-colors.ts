import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface StandardColor {
  id: string;
  name: string;
  hex_code: string;
  is_active: boolean;
  is_system_default: boolean;
}

export interface CustomColor {
  id: string;
  name: string;
  hex_code: string;
  is_active: boolean;
  seller_id: string;
  created_at: string;
}

export interface ColorResult {
  standardColors: StandardColor[];
  customColors: CustomColor[];
  loading: boolean;
  error: string | null;
}

export function useColors(userId?: string) {
  const [result, setResult] = useState<ColorResult>({
    standardColors: [],
    customColors: [],
    loading: false,
    error: null
  });

  useEffect(() => {
    const fetchColors = async () => {
      setResult(prev => ({ ...prev, loading: true, error: null }));

      try {
        // Buscar cores padrão
        const { data: standardColors, error: standardError } = await supabase
          .from('standard_colors')
          .select('*')
          .eq('is_active', true)
          .order('name');

        if (standardError) throw standardError;

        // Buscar cores customizadas do vendedor (se userId fornecido)
        let customColors: CustomColor[] = [];
        if (userId) {
          // Primeiro, buscar o seller_id do usuário
          const { data: sellerProfile, error: sellerError } = await supabase
            .from('seller_profiles')
            .select('id')
            .eq('user_id', userId)
            .eq('is_active', true)
            .single();

          if (sellerError && sellerError.code !== 'PGRST116') {
            console.log('❌ Erro ao buscar seller profile:', sellerError);
            throw sellerError;
          }

          if (sellerProfile) {
            const { data: customColorsData, error: customError } = await supabase
              .from('seller_custom_colors')
              .select('id, name, hex_code, is_active, created_at')
              .eq('seller_id', sellerProfile.id)
              .eq('is_active', true)
              .order('created_at', { ascending: false });

            if (customError) throw customError;
            customColors = customColorsData || [];
          }
        }

        setResult({
          standardColors: standardColors || [],
          customColors,
          loading: false,
          error: null
        });

      } catch (error) {
        setResult({
          standardColors: [],
          customColors: [],
          loading: false,
          error: error instanceof Error ? error.message : 'Erro ao carregar cores'
        });
      }
    };

    fetchColors();
  }, [userId]);

  return result;
}

// Hook para criar cor customizada
export function useCreateCustomColor() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createCustomColor = async (userId: string, name: string, hexCode: string) => {
    setLoading(true);
    setError(null);

    try {
      // Validar hex code
      if (!/^#[0-9A-Fa-f]{6}$/.test(hexCode)) {
        throw new Error('Código de cor inválido. Use o formato #RRGGBB');
      }

      // Buscar o seller_id do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single();

      if (sellerError) {
        throw new Error('Perfil de vendedor não encontrado. Faça login novamente.');
      }

      if (!sellerProfile) {
        throw new Error('Perfil de vendedor não encontrado. Faça login novamente.');
      }

      // Verificar se já existe cor com mesmo nome para o vendedor
      const { data: existingColor, error: checkError } = await supabase
        .from('seller_custom_colors')
        .select('id')
        .eq('seller_id', sellerProfile.id)
        .eq('name', name.trim())
        .eq('is_active', true)
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError;
      }

      if (existingColor) {
        throw new Error('Já existe uma cor com este nome');
      }

      // Criar cor customizada
      const { data, error } = await supabase
        .from('seller_custom_colors')
        .insert({
          seller_id: sellerProfile.id,
          name: name.trim(),
          hex_code: hexCode.toUpperCase(),
          is_active: true
        })
        .select()
        .single();

      if (error) {
        throw error;
      }
      setLoading(false);
      return data;

    } catch (error) {
      setError(error instanceof Error ? error.message : 'Erro ao criar cor customizada');
      setLoading(false);
      throw error;
    }
  };

  return { createCustomColor, loading, error };
}

// Hook para deletar cor customizada
export function useDeleteCustomColor() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteCustomColor = async (userId: string, colorId: string) => {
    setLoading(true);
    setError(null);

    try {
      // Buscar o seller_id do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single();

      if (sellerError) {
        throw new Error('Perfil de vendedor não encontrado. Faça login novamente.');
      }

      if (!sellerProfile) {
        throw new Error('Perfil de vendedor não encontrado. Faça login novamente.');
      }

      // Verificar se a cor pertence ao vendedor
      const { data: existingColor, error: checkError } = await supabase
        .from('seller_custom_colors')
        .select('id, name')
        .eq('id', colorId)
        .eq('seller_id', sellerProfile.id)
        .eq('is_active', true)
        .single();

      if (checkError) {
        throw new Error('Cor não encontrada ou não pertence a você.');
      }

      if (!existingColor) {
        throw new Error('Cor não encontrada ou não pertence a você.');
      }

      // Deletar cor (soft delete - marcar como inativa)
      const { error: deleteError } = await supabase
        .from('seller_custom_colors')
        .update({ is_active: false })
        .eq('id', colorId)
        .eq('seller_id', sellerProfile.id);

      if (deleteError) {
        throw deleteError;
      }

      setLoading(false);
      return { success: true, colorName: existingColor.name };

    } catch (error) {
      setError(error instanceof Error ? error.message : 'Erro ao deletar cor');
      setLoading(false);
      throw error;
    }
  };

  return { deleteCustomColor, loading, error };
}
