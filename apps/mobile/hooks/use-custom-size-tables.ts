import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useSellerProfile } from './use-seller-profile';

export interface CustomSizeTable {
  id: string;
  name: string;
  description?: string;
  gender: 'MASCULINO' | 'FEMININO' | 'UNISEX';
  sizes: Array<{
    size: string;
    measurements: string;
  }>;
  category_id?: string;
  subcategory_id?: string;
  created_by: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UseCustomSizeTablesReturn {
  customTables: CustomSizeTable[];
  loading: boolean;
  error: string | null;
  createTable: (data: CreateCustomTableData) => Promise<CustomSizeTable>;
  updateTable: (id: string, data: Partial<CreateCustomTableData>) => Promise<CustomSizeTable>;
  deleteTable: (id: string) => Promise<void>;
  refetch: () => Promise<void>;
}

export interface CreateCustomTableData {
  name: string;
  description?: string;
  gender: 'MASCULINO' | 'FEMININO' | 'UNISEX';
  sizes: Array<{
    size: string;
    measurements: string;
  }>;
  category_id?: string;
  subcategory_id?: string;
}

export function useCustomSizeTables(
  categoryId?: string | null,
  subcategoryId?: string | null
): UseCustomSizeTablesReturn {
  const { sellerProfile } = useSellerProfile();
  const [customTables, setCustomTables] = useState<CustomSizeTable[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isMockId = (id: string | null | undefined) => id && (id.startsWith('mock-') || id.startsWith('mock-sub-'));

  const fetchCustomTables = async () => {
    if (!sellerProfile?.id) {
      setCustomTables([]);
      return;
    }
    if (isMockId(categoryId) || isMockId(subcategoryId)) {
      setCustomTables([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const tables: CustomSizeTable[] = [];

      // Buscar tabelas customizadas de categoria
      if (categoryId) {
        const { data: categoryTables, error: categoryError } = await supabase
          .from('category_size_tables')
          .select('*')
          .eq('category_id', categoryId)
          .eq('created_by', sellerProfile.id)
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (categoryError) throw categoryError;

        if (categoryTables) {
          tables.push(...categoryTables.map(table => ({
            ...table,
            category_id: table.category_id,
            subcategory_id: undefined,
          })));
        }
      }

      // Buscar tabelas customizadas de subcategoria
      if (subcategoryId) {
        const { data: subcategoryTables, error: subcategoryError } = await supabase
          .from('subcategory_size_tables')
          .select('*')
          .eq('subcategory_id', subcategoryId)
          .eq('created_by', sellerProfile.id)
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (subcategoryError) throw subcategoryError;

        if (subcategoryTables) {
          tables.push(...subcategoryTables.map(table => ({
            ...table,
            category_id: undefined,
            subcategory_id: table.subcategory_id,
          })));
        }
      }

      setCustomTables(tables);
    } catch (err) {
      console.error('Erro ao buscar tabelas customizadas:', err);
      setError(err instanceof Error ? err.message : 'Erro ao buscar tabelas');
      setCustomTables([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomTables();
  }, [sellerProfile?.id, categoryId, subcategoryId]);

  const createTable = async (data: CreateCustomTableData): Promise<CustomSizeTable> => {
    console.log('🔍 DEBUG createTable - dados recebidos (raw):', JSON.stringify(data, null, 2));
    console.log('🔍 DEBUG createTable - dados recebidos (parsed):', {
      hasSubcategoryId: !!data.subcategory_id,
      hasCategoryId: !!data.category_id,
      subcategory_id: data.subcategory_id,
      category_id: data.category_id,
      name: data.name,
      gender: data.gender,
      sizesCount: data.sizes.length,
    });

    if (!sellerProfile?.id) {
      throw new Error('Vendedor não autenticado');
    }

    // Validar que temos pelo menos um ID
    if (!data.subcategory_id && !data.category_id) {
      console.error('❌ Erro: category_id ou subcategory_id é obrigatório', {
        subcategory_id: data.subcategory_id,
        category_id: data.category_id,
      });
      throw new Error('category_id ou subcategory_id é obrigatório');
    }

    setLoading(true);
    setError(null);

    try {
      if (data.subcategory_id) {
        console.log('📝 Criando tabela de subcategoria no banco:', data.subcategory_id);
        // Criar tabela de subcategoria
        const { data: newTable, error: createError } = await supabase
          .from('subcategory_size_tables')
          .insert({
            subcategory_id: data.subcategory_id,
            name: data.name,
            description: data.description,
            gender: data.gender,
            sizes: data.sizes,
            created_by: sellerProfile.id,
            is_active: true,
            is_default: false,
            sort_order: 0,
          })
          .select()
          .single();

        if (createError) throw createError;

        const customTable: CustomSizeTable = {
          ...newTable,
          category_id: undefined,
          subcategory_id: newTable.subcategory_id,
        };

        await fetchCustomTables();
        console.log('✅ Tabela de subcategoria criada com sucesso:', customTable.id);
        return customTable;
      } else if (data.category_id) {
        console.log('📝 Criando tabela de categoria no banco:', data.category_id);
        // Criar tabela de categoria
        const { data: newTable, error: createError } = await supabase
          .from('category_size_tables')
          .insert({
            category_id: data.category_id,
            name: data.name,
            description: data.description,
            gender: data.gender,
            sizes: data.sizes,
            created_by: sellerProfile.id,
            is_active: true,
            is_default: false,
            sort_order: 0,
          })
          .select()
          .single();

        if (createError) throw createError;

        const customTable: CustomSizeTable = {
          ...newTable,
          category_id: newTable.category_id,
          subcategory_id: undefined,
        };

        await fetchCustomTables();
        console.log('✅ Tabela de categoria criada com sucesso:', customTable.id);
        return customTable;
      } else {
        console.error('❌ Erro: Nenhum ID válido encontrado');
        throw new Error('category_id ou subcategory_id é obrigatório');
      }
    } catch (err) {
      console.error('Erro ao criar tabela customizada:', err);
      setError(err instanceof Error ? err.message : 'Erro ao criar tabela');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateTable = async (
    id: string,
    data: Partial<CreateCustomTableData>
  ): Promise<CustomSizeTable> => {
    if (!sellerProfile?.id) {
      throw new Error('Vendedor não autenticado');
    }

    setLoading(true);
    setError(null);

    try {
      // Verificar se a tabela pertence ao vendedor
      const table = customTables.find(t => t.id === id);
      if (!table || table.created_by !== sellerProfile.id) {
        throw new Error('Tabela não encontrada ou sem permissão para editar');
      }

      const updateData: any = {
        updated_at: new Date().toISOString(),
      };

      if (data.name !== undefined) updateData.name = data.name;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.gender !== undefined) updateData.gender = data.gender;
      if (data.sizes !== undefined) updateData.sizes = data.sizes;

      let updatedTable: CustomSizeTable;

      if (table.subcategory_id) {
        // Atualizar tabela de subcategoria
        const { data: result, error: updateError } = await supabase
          .from('subcategory_size_tables')
          .update(updateData)
          .eq('id', id)
          .eq('created_by', sellerProfile.id)
          .select()
          .single();

        if (updateError) throw updateError;
        updatedTable = { ...result, category_id: undefined, subcategory_id: result.subcategory_id };
      } else {
        // Atualizar tabela de categoria
        const { data: result, error: updateError } = await supabase
          .from('category_size_tables')
          .update(updateData)
          .eq('id', id)
          .eq('created_by', sellerProfile.id)
          .select()
          .single();

        if (updateError) throw updateError;
        updatedTable = { ...result, category_id: result.category_id, subcategory_id: undefined };
      }

      await fetchCustomTables();
      return updatedTable;
    } catch (err) {
      console.error('Erro ao atualizar tabela customizada:', err);
      setError(err instanceof Error ? err.message : 'Erro ao atualizar tabela');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteTable = async (id: string): Promise<void> => {
    if (!sellerProfile?.id) {
      throw new Error('Vendedor não autenticado');
    }

    setLoading(true);
    setError(null);

    try {
      // Verificar se a tabela pertence ao vendedor
      const table = customTables.find(t => t.id === id);
      if (!table || table.created_by !== sellerProfile.id) {
        throw new Error('Tabela não encontrada ou sem permissão para deletar');
      }

      if (table.subcategory_id) {
        // Deletar tabela de subcategoria
        const { error: deleteError } = await supabase
          .from('subcategory_size_tables')
          .delete()
          .eq('id', id)
          .eq('created_by', sellerProfile.id);

        if (deleteError) throw deleteError;
      } else {
        // Deletar tabela de categoria
        const { error: deleteError } = await supabase
          .from('category_size_tables')
          .delete()
          .eq('id', id)
          .eq('created_by', sellerProfile.id);

        if (deleteError) throw deleteError;
      }

      await fetchCustomTables();
    } catch (err) {
      console.error('Erro ao deletar tabela customizada:', err);
      setError(err instanceof Error ? err.message : 'Erro ao deletar tabela');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    customTables,
    loading,
    error,
    createTable,
    updateTable,
    deleteTable,
    refetch: fetchCustomTables,
  };
}

