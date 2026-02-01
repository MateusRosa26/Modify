import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useSellerProfile } from './use-seller-profile';

export interface SizeTable {
  id: string;
  name: string;
  gender: string;
  sizes: Array<{
    size: string;
    measurements: string;
  }>;
  description?: string;
  type: 'subcategory' | 'category';
  isCustom?: boolean;
  created_by?: string | null;
}

export interface SizeTableResult {
  table: SizeTable | null;
  type: 'subcategory' | 'category' | 'none';
  loading: boolean;
  error: string | null;
}

export function useSizeTables(
  categoryId: string | null, 
  subcategoryId: string | null, 
  gender: string | null,
  customTableId?: string | null
) {
  const { sellerProfile } = useSellerProfile();
  const [result, setResult] = useState<SizeTableResult>({
    table: null,
    type: 'none',
    loading: false,
    error: null
  });

  const isMockId = (id: string | null) => id && (id.startsWith('mock-') || id.startsWith('mock-sub-'));

  useEffect(() => {
    if (!categoryId || !gender) {
      setResult({
        table: null,
        type: 'none',
        loading: false,
        error: null
      });
      return;
    }

    // Quando IDs são mock, usar tabela padrão para visualizar layout
    if (isMockId(categoryId) || isMockId(subcategoryId)) {
      const mockTable: SizeTable = {
        id: 'mock-size-table',
        name: 'Tamanhos Padrão',
        gender: gender,
        sizes: [
          { size: 'P', measurements: 'Peito: 86-90cm | Cintura: 70-74cm | Quadril: 90-94cm' },
          { size: 'M', measurements: 'Peito: 90-94cm | Cintura: 74-78cm | Quadril: 94-98cm' },
          { size: 'G', measurements: 'Peito: 94-98cm | Cintura: 78-82cm | Quadril: 98-102cm' },
          { size: 'GG', measurements: 'Peito: 98-102cm | Cintura: 82-86cm | Quadril: 102-106cm' },
        ],
        type: 'category',
        isCustom: false,
      };
      setResult({ table: mockTable, type: 'category', loading: false, error: null });
      return;
    }

    const fetchSizeTable = async () => {
      setResult(prev => ({ ...prev, loading: true, error: null }));

      try {
        // Se uma tabela customizada foi selecionada, buscar ela
        if (customTableId && sellerProfile?.id) {
          // Tentar buscar na subcategoria primeiro
          if (subcategoryId) {
            const { data: customSubcategoryTable, error: customSubError } = await supabase
              .from('subcategory_size_tables')
              .select('*')
              .eq('id', customTableId)
              .eq('subcategory_id', subcategoryId)
              .eq('created_by', sellerProfile.id)
              .eq('is_active', true)
              .single();

            if (!customSubError && customSubcategoryTable) {
              setResult({
                table: {
                  id: customSubcategoryTable.id,
                  name: customSubcategoryTable.name,
                  gender: customSubcategoryTable.gender,
                  sizes: customSubcategoryTable.sizes || [],
                  description: customSubcategoryTable.description,
                  type: 'subcategory',
                  isCustom: true,
                  created_by: customSubcategoryTable.created_by,
                },
                type: 'subcategory',
                loading: false,
                error: null
              });
              return;
            }
          }

          // Tentar buscar na categoria
          const { data: customCategoryTable, error: customCatError } = await supabase
            .from('category_size_tables')
            .select('*')
            .eq('id', customTableId)
            .eq('category_id', categoryId)
            .eq('created_by', sellerProfile.id)
            .eq('is_active', true)
            .single();

          if (!customCatError && customCategoryTable) {
            setResult({
              table: {
                id: customCategoryTable.id,
                name: customCategoryTable.name,
                gender: customCategoryTable.gender,
                sizes: customCategoryTable.sizes || [],
                description: customCategoryTable.description,
                type: 'category',
                isCustom: true,
                created_by: customCategoryTable.created_by,
              },
              type: 'category',
              loading: false,
              error: null
            });
            return;
          }
        }

        // 1. Buscar tabela padrão da subcategoria (sempre priorizar padrão quando não há customTableId)
        if (subcategoryId) {
          const { data: subcategoryTable, error: subcategoryError } = await supabase
            .from('subcategory_size_tables')
            .select('*')
            .eq('subcategory_id', subcategoryId)
            .eq('gender', gender)
            .is('created_by', null)
            .eq('is_active', true)
            .single();

          if (!subcategoryError && subcategoryTable) {
            setResult({
              table: {
                id: subcategoryTable.id,
                name: subcategoryTable.name,
                gender: subcategoryTable.gender,
                sizes: subcategoryTable.sizes || [],
                description: subcategoryTable.description,
                type: 'subcategory',
                isCustom: false,
                created_by: null,
              },
              type: 'subcategory',
              loading: false,
              error: null
            });
            return;
          }
        }

        // 3. FALLBACK: Buscar tabela padrão da categoria
        const { data: categoryTable, error: categoryError } = await supabase
          .from('category_size_tables')
          .select('*')
          .eq('category_id', categoryId)
          .eq('gender', gender)
          .is('created_by', null)
          .eq('is_active', true)
          .single();

        if (!categoryError && categoryTable) {
          setResult({
            table: {
              id: categoryTable.id,
              name: categoryTable.name,
              gender: categoryTable.gender,
              sizes: categoryTable.sizes || [],
              description: categoryTable.description,
              type: 'category',
              isCustom: false,
              created_by: null,
            },
            type: 'category',
            loading: false,
            error: null
          });
          return;
        }

        // 5. SEM TAMANHO: Nenhuma tabela encontrada
        setResult({
          table: null,
          type: 'none',
          loading: false,
          error: null
        });

      } catch (error) {
        setResult({
          table: null,
          type: 'none',
          loading: false,
          error: error instanceof Error ? error.message : 'Erro ao buscar tabela de tamanhos'
        });
      }
    };

    fetchSizeTable();
  }, [categoryId, subcategoryId, gender, customTableId, sellerProfile?.id]);

  return result;
}
