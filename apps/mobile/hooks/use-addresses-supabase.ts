import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuthSupabase } from "./use-auth-supabase";

// Interface baseada na estrutura REAL do Supabase
export interface Address {
  id: string;
  user_id: string;
  address_type: 'HOME' | 'WORK' | 'SHIPPING' | 'BILLING';
  label: string | null;
  street_address: string;
  address_line_2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  is_active: boolean;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
}

// Interface para criação (campos obrigatórios)
export interface CreateAddressData {
  label: string;
  street_address: string;
  address_line_2?: string;
  city: string;
  state: string;
  postal_code: string;
  country?: string;
  address_type?: 'HOME' | 'WORK' | 'SHIPPING' | 'BILLING';
  is_default?: boolean;
}

// Interface para edição (todos opcionais)
export interface UpdateAddressData extends Partial<CreateAddressData> {}

export function useAddresses() {
  const queryClient = useQueryClient();
  const { user } = useAuthSupabase();

  // 1. READ - Buscar endereços do usuário
  const {
    data: addresses,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["addresses", user?.id],
    queryFn: async (): Promise<Address[]> => {
      console.log("🔍 Buscando endereços do usuário...");

      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      const { data, error } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false }) // Padrão primeiro
        .order("created_at", { ascending: false }); // Mais recentes primeiro

      if (error) {
        console.error("❌ Erro ao buscar endereços:", error);
        throw new Error("Erro ao carregar endereços");
      }

      console.log(`✅ ${data?.length || 0} endereços encontrados`);
      return data || [];
    },
    enabled: !!user,
  });

  // 2. CREATE - Criar novo endereço
  const createAddress = useMutation({
    mutationFn: async (addressData: CreateAddressData): Promise<Address> => {
      console.log("🔄 Criando novo endereço...", addressData);

      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      // Se for marcado como padrão, remover padrão dos outros
      if (addressData.is_default) {
        await supabase
          .from("addresses")
          .update({ is_default: false })
          .eq("user_id", user.id)
          .eq("address_type", addressData.address_type || "HOME");
      }

      // Inserir novo endereço (sem ID - deixar banco gerar)
      const { data, error } = await supabase
        .from("addresses")
        .insert({
          user_id: user.id,
          address_type: addressData.address_type || "HOME",
          label: addressData.label,
          street_address: addressData.street_address,
          address_line_2: addressData.address_line_2 || null,
          city: addressData.city,
          state: addressData.state,
          postal_code: addressData.postal_code,
          country: addressData.country || "Brasil",
          is_default: addressData.is_default || false,
          is_active: true,
        })
        .select()
        .single();

      if (error) {
        console.error("❌ Erro ao criar endereço:", error);
        throw new Error("Erro ao salvar endereço");
      }

      console.log("✅ Endereço criado:", data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
  });

  // 3. UPDATE - Atualizar endereço existente
  const updateAddress = useMutation({
    mutationFn: async ({ 
      addressId, 
      updates 
    }: { 
      addressId: string; 
      updates: UpdateAddressData 
    }): Promise<Address> => {
      console.log("🔄 Atualizando endereço...", addressId, updates);

      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      // Se marcando como padrão, remover padrão dos outros
      if (updates.is_default) {
        await supabase
          .from("addresses")
          .update({ is_default: false })
          .eq("user_id", user.id)
          .eq("address_type", updates.address_type || "HOME")
          .neq("id", addressId);
      }

      const { data, error } = await supabase
        .from("addresses")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", addressId)
        .eq("user_id", user.id) // Segurança: só edita próprios endereços
        .select()
        .single();

      if (error) {
        console.error("❌ Erro ao atualizar endereço:", error);
        throw new Error("Erro ao atualizar endereço");
      }

      console.log("✅ Endereço atualizado:", data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
  });

  // 4. DELETE - Deletar endereço (DELETE REAL)
  const deleteAddress = useMutation({
    mutationFn: async (addressId: string): Promise<void> => {
      console.log("🗑️ Deletando endereço...", addressId);

      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      // DELETE REAL - remover completamente do banco
      const { error } = await supabase
        .from("addresses")
        .delete()
        .eq("id", addressId)
        .eq("user_id", user.id); // Segurança: só deleta próprios endereços

      if (error) {
        console.error("❌ Erro ao deletar endereço:", error);
        throw new Error("Erro ao deletar endereço");
      }

      console.log("✅ Endereço deletado permanentemente do banco");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
  });

  // 5. SET DEFAULT - Tornar endereço padrão
  const setDefaultAddress = useMutation({
    mutationFn: async (addressId: string): Promise<Address> => {
      console.log("⭐ Tornando endereço padrão...", addressId);

      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      // Primeiro, remover padrão de todos os outros endereços do usuário
      const { error: unsetError } = await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id)
        .neq("id", addressId);

      if (unsetError) {
        console.error("❌ Erro ao remover padrão dos outros endereços:", unsetError);
        throw new Error("Erro ao atualizar endereços");
      }

      // Depois, definir este endereço como padrão
      const { data, error } = await supabase
        .from("addresses")
        .update({ 
          is_default: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", addressId)
        .eq("user_id", user.id) // Segurança: só edita próprios endereços
        .select()
        .single();

      if (error) {
        console.error("❌ Erro ao definir endereço como padrão:", error);
        throw new Error("Erro ao definir endereço como padrão");
      }

      console.log("✅ Endereço definido como padrão:", data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
  });

  // 6. READ SINGLE - Buscar endereço específico
  const useAddress = (addressId: string) => {
    return useQuery({
      queryKey: ["addresses", addressId],
      queryFn: async (): Promise<Address | null> => {
        if (!addressId) return null;

        const { data, error } = await supabase
          .from("addresses")
          .select("*")
          .eq("id", addressId)
          .single();

        if (error) {
          console.error("❌ Erro ao buscar endereço:", error);
          return null;
        }

        return data;
      },
      enabled: !!addressId,
    });
  };

  return {
    // Dados
    addresses: addresses || [],
    
    // Estados de loading
    isLoading,
    error,
    
    // Ações CRUD
    createAddress: createAddress.mutate,
    updateAddress: updateAddress.mutate,
    deleteAddress: deleteAddress.mutate,
    setDefaultAddress: setDefaultAddress.mutate,
    
    // Estados das ações
    isCreating: createAddress.isPending,
    isUpdating: updateAddress.isPending,
    isDeleting: deleteAddress.isPending,
    isSettingDefault: setDefaultAddress.isPending,
    
    // Erros das ações
    createError: createAddress.error,
    updateError: updateAddress.error,
    deleteError: deleteAddress.error,
    setDefaultError: setDefaultAddress.error,
    
    // Métodos auxiliares
    refetch,
    useAddress,
  };
}
