import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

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
}

export interface SizeTableResult {
  table: SizeTable | null;
  type: 'subcategory' | 'category' | 'none';
  loading: boolean;
  error: string | null;
}

export function useSizeTables(categoryId: string | null, subcategoryId: string | null, gender: string | null) {
  const [result, setResult] = useState<SizeTableResult>({
    table: null,
    type: 'none',
    loading: false,
    error: null
  });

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

    const fetchSizeTable = async () => {
      setResult(prev => ({ ...prev, loading: true, error: null }));

      try {
        // 1. PRIORIDADE: Buscar tabela da subcategoria
        if (subcategoryId) {
          const { data: subcategoryTable, error: subcategoryError } = await supabase
            .from('subcategory_size_tables')
            .select('*')
            .eq('subcategory_id', subcategoryId)
            .eq('gender', gender)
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
                type: 'subcategory'
              },
              type: 'subcategory',
              loading: false,
              error: null
            });
            return;
          }
        }

        // 2. FALLBACK: Buscar tabela da categoria
        const { data: categoryTable, error: categoryError } = await supabase
          .from('category_size_tables')
          .select('*')
          .eq('category_id', categoryId)
          .eq('gender', gender)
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
              type: 'category'
            },
            type: 'category',
            loading: false,
            error: null
          });
          return;
        }

        // 3. SEM TAMANHO: Nenhuma tabela encontrada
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
  }, [categoryId, subcategoryId, gender]);

  return result;
}
