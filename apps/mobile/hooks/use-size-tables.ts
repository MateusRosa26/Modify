import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthSupabase } from './use-auth-supabase';

export interface SizeMeasurement {
  size: string;
  bust_min: number;
  bust_max: number;
  waist_min: number;
  waist_max: number;
  hips_min: number;
  hips_max: number;
  length_min?: number;
  length_max?: number;
  description: string;
}

export interface SizeTable {
  id: string;
  seller_id: string;
  name: string;
  type: 'standard' | 'custom';
  fit_type: 'regular' | 'slim' | 'oversized' | 'custom';
  is_default: boolean;
  sizes: SizeMeasurement[];
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSizeTableData {
  name: string;
  type: 'standard' | 'custom';
  fit_type: 'regular' | 'slim' | 'oversized' | 'custom';
  is_default?: boolean;
  sizes: SizeMeasurement[];
  description?: string;
}

// Tabelas padrão sempre disponíveis
const STANDARD_TABLES: SizeTable[] = [
  {
    id: 'standard-regular',
    seller_id: 'global',
    name: 'Regular Fit',
    type: 'standard',
    fit_type: 'regular',
    is_default: true,
    sizes: [
      {size: "PP", bust_min: 78, bust_max: 82, waist_min: 60, waist_max: 64, hips_min: 84, hips_max: 88, length_min: 60, length_max: 65, description: "Muito pequeno"},
      {size: "P", bust_min: 82, bust_max: 86, waist_min: 64, waist_max: 68, hips_min: 88, hips_max: 92, length_min: 62, length_max: 67, description: "Pequeno"},
      {size: "M", bust_min: 86, bust_max: 90, waist_min: 68, waist_max: 72, hips_min: 92, hips_max: 96, length_min: 64, length_max: 69, description: "Médio"},
      {size: "G", bust_min: 90, bust_max: 94, waist_min: 72, waist_max: 76, hips_min: 96, hips_max: 100, length_min: 66, length_max: 71, description: "Grande"},
      {size: "GG", bust_min: 94, bust_max: 98, waist_min: 76, waist_max: 80, hips_min: 100, hips_max: 104, length_min: 68, length_max: 73, description: "Muito grande"},
      {size: "XG", bust_min: 98, bust_max: 102, waist_min: 80, waist_max: 84, hips_min: 104, hips_max: 108, length_min: 70, length_max: 75, description: "Extra grande"}
    ],
    description: 'Corte regular - mais comum e versátil',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'standard-slim',
    seller_id: 'global',
    name: 'Slim Fit',
    type: 'standard',
    fit_type: 'slim',
    is_default: false,
    sizes: [
      {size: "PP", bust_min: 76, bust_max: 80, waist_min: 58, waist_max: 62, hips_min: 82, hips_max: 86, length_min: 60, length_max: 65, description: "Muito pequeno - ajustado"},
      {size: "P", bust_min: 80, bust_max: 84, waist_min: 62, waist_max: 66, hips_min: 86, hips_max: 90, length_min: 62, length_max: 67, description: "Pequeno - ajustado"},
      {size: "M", bust_min: 84, bust_max: 88, waist_min: 66, waist_max: 70, hips_min: 90, hips_max: 94, length_min: 64, length_max: 69, description: "Médio - ajustado"},
      {size: "G", bust_min: 88, bust_max: 92, waist_min: 70, waist_max: 74, hips_min: 94, hips_max: 98, length_min: 66, length_max: 71, description: "Grande - ajustado"},
      {size: "GG", bust_min: 92, bust_max: 96, waist_min: 74, waist_max: 78, hips_min: 98, hips_max: 102, length_min: 68, length_max: 73, description: "Muito grande - ajustado"},
      {size: "XG", bust_min: 96, bust_max: 100, waist_min: 78, waist_max: 82, hips_min: 102, hips_max: 106, length_min: 70, length_max: 75, description: "Extra grande - ajustado"}
    ],
    description: 'Corte slim - mais ajustado ao corpo',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'standard-oversized',
    seller_id: 'global',
    name: 'Oversized',
    type: 'standard',
    fit_type: 'oversized',
    is_default: false,
    sizes: [
      {size: "PP", bust_min: 82, bust_max: 86, waist_min: 64, waist_max: 68, hips_min: 88, hips_max: 92, length_min: 58, length_max: 63, description: "Muito pequeno - amplo"},
      {size: "P", bust_min: 86, bust_max: 90, waist_min: 68, waist_max: 72, hips_min: 92, hips_max: 96, length_min: 60, length_max: 65, description: "Pequeno - amplo"},
      {size: "M", bust_min: 90, bust_max: 94, waist_min: 72, waist_max: 76, hips_min: 96, hips_max: 100, length_min: 62, length_max: 67, description: "Médio - amplo"},
      {size: "G", bust_min: 94, bust_max: 98, waist_min: 76, waist_max: 80, hips_min: 100, hips_max: 104, length_min: 64, length_max: 69, description: "Grande - amplo"},
      {size: "GG", bust_min: 98, bust_max: 102, waist_min: 80, waist_max: 84, hips_min: 104, hips_max: 108, length_min: 66, length_max: 71, description: "Muito grande - amplo"},
      {size: "XG", bust_min: 102, bust_max: 106, waist_min: 84, waist_max: 88, hips_min: 108, hips_max: 112, length_min: 68, length_max: 73, description: "Extra grande - amplo"}
    ],
    description: 'Corte oversized - mais amplo e confortável',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

export function useSizeTables() {
  const { user } = useAuthSupabase();
  const queryClient = useQueryClient();

  // Buscar tabelas personalizadas do vendedor
  const {
    data: customTablesData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['custom-size-tables', user?.id],
    queryFn: async (): Promise<SizeTable[]> => {
      if (!user?.id) {
        return [];
      }

      // Buscar o seller_profile do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (sellerError) {
        console.error('Erro ao buscar perfil do vendedor:', sellerError);
        return [];
      }

      // Buscar apenas tabelas personalizadas (custom)
      const { data: tablesData, error: tablesError } = await supabase
        .from('size_tables')
        .select('*')
        .eq('seller_id', sellerProfile.id)
        .eq('type', 'custom')
        .order('created_at', { ascending: true });

      if (tablesError) {
        console.error('Erro ao buscar tabelas personalizadas:', tablesError);
        return [];
      }

      return tablesData || [];
    },
    enabled: !!user?.id,
  });

  // Combinar tabelas padrão com personalizadas
  const sizeTables = [
    ...STANDARD_TABLES,
    ...(customTablesData || [])
  ];

  // Buscar tabela padrão do vendedor
  const {
    data: userDefaultTable,
    isLoading: isLoadingDefault,
  } = useQuery({
    queryKey: ['default-size-table', user?.id],
    queryFn: async (): Promise<SizeTable | null> => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }

      // Buscar o seller_profile do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (sellerError) {
        return null;
      }

      // Buscar tabela padrão
      const { data: tableData, error: tableError } = await supabase
        .from('size_tables')
        .select('*')
        .eq('seller_id', sellerProfile.id)
        .eq('is_default', true)
        .single();

      if (tableError) {
        return null;
      }

      return tableData;
    },
    enabled: !!user?.id,
  });

  // Criar nova tabela
  const createTableMutation = useMutation({
    mutationFn: async (tableData: CreateSizeTableData) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }

      // Buscar o seller_profile do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (sellerError) {
        throw new Error('Erro ao buscar perfil do vendedor');
      }

      const { data, error } = await supabase
        .from('size_tables')
        .insert({
          ...tableData,
          seller_id: sellerProfile.id,
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar tabela de tamanhos:', error);
        throw new Error('Erro ao criar tabela de tamanhos');
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-size-tables'] });
      queryClient.invalidateQueries({ queryKey: ['default-size-table'] });
      queryClient.invalidateQueries({ queryKey: ['size-table'] });
    },
  });

  // Atualizar tabela
  const updateTableMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateSizeTableData>;
    }) => {
      const { data: updatedTable, error } = await supabase
        .from('size_tables')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar tabela de tamanhos:', error);
        throw new Error('Erro ao atualizar tabela de tamanhos');
      }

      return updatedTable;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-size-tables'] });
      queryClient.invalidateQueries({ queryKey: ['default-size-table'] });
      queryClient.invalidateQueries({ queryKey: ['size-table'] });
    },
  });

  // Deletar tabela
  const deleteTableMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('size_tables')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro ao deletar tabela de tamanhos:', error);
        throw new Error('Erro ao deletar tabela de tamanhos');
      }

      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-size-tables'] });
      queryClient.invalidateQueries({ queryKey: ['default-size-table'] });
      queryClient.invalidateQueries({ queryKey: ['size-table'] });
    },
  });

  // Definir tabela como padrão
  const setDefaultTableMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from('size_tables')
        .update({ is_default: true })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Erro ao definir tabela padrão:', error);
        throw new Error('Erro ao definir tabela padrão');
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-size-tables'] });
      queryClient.invalidateQueries({ queryKey: ['default-size-table'] });
      queryClient.invalidateQueries({ queryKey: ['size-table'] });
    },
  });

  // Tabela padrão é sempre Regular Fit se o usuário não tiver definido uma
  const defaultSizeTable = userDefaultTable || STANDARD_TABLES[0];

  return {
    // Data
    sizeTables: sizeTables || [],
    defaultSizeTable,
    
    // Loading states
    isLoading: isLoading || isLoadingDefault,
    isCreating: createTableMutation.isPending,
    isUpdating: updateTableMutation.isPending,
    isDeleting: deleteTableMutation.isPending,
    isSettingDefault: setDefaultTableMutation.isPending,
    
    // Error states
    error,
    createError: createTableMutation.error,
    updateError: updateTableMutation.error,
    deleteError: deleteTableMutation.error,
    
    // Actions
    createTable: createTableMutation.mutateAsync,
    updateTable: updateTableMutation.mutateAsync,
    deleteTable: deleteTableMutation.mutateAsync,
    setDefaultTable: setDefaultTableMutation.mutateAsync,
    refetch,
  };
}

// Hook para buscar uma tabela específica
export function useSizeTable(tableId: string | undefined) {
  const { user } = useAuthSupabase();

  return useQuery({
    queryKey: ['size-table', tableId],
    queryFn: async (): Promise<SizeTable | null> => {
      if (!tableId || !user?.id) {
        return null;
      }

      // Primeiro verificar se é uma tabela padrão
      const standardTable = STANDARD_TABLES.find(table => table.id === tableId);
      if (standardTable) {
        return standardTable;
      }

      // Buscar o seller_profile do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (sellerError) {
        console.error('Erro ao buscar perfil do vendedor:', sellerError);
        return null;
      }

      // Buscar tabela personalizada
      const { data, error } = await supabase
        .from('size_tables')
        .select('*')
        .eq('id', tableId)
        .eq('seller_id', sellerProfile.id)
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar tabela de tamanhos:', error);
        return null;
      }

      return data;
    },
    enabled: !!tableId && !!user?.id,
  });
}

// Hook para validar se vendedor pode usar uma tabela
export function useCanUseSizeTable() {
  const { user } = useAuthSupabase();

  const validateAccess = async (tableId: string): Promise<boolean> => {
    if (!user?.id || !tableId) {
      return false;
    }

    try {
      // Buscar o seller_profile do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (sellerError) {
        return false;
      }

      // Verificar se a tabela pertence ao vendedor
      const { data: table, error: tableError } = await supabase
        .from('size_tables')
        .select('seller_id')
        .eq('id', tableId)
        .single();

      if (tableError || !table) {
        return false;
      }

      return table.seller_id === sellerProfile.id;
    } catch (error) {
      console.error('Erro ao validar acesso à tabela:', error);
      return false;
    }
  };

  return { validateAccess };
}
