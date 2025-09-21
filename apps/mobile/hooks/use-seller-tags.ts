import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuthSupabase } from "./use-auth-supabase";

export interface SellerTag {
  id: string;
  value: string;
  label: string;
  color: string;
  background_color: string;
  category_keys: string[];
  created_at: string;
}

export interface SellerProfileTag {
  id: string;
  seller_profile_id: string;
  tag_value: string;
  created_at: string;
}

export const useSellerTags = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthSupabase();

  // Buscar todas as tags disponíveis
  const {
    data: availableTags,
    isLoading: isLoadingTags,
    error: tagsError,
  } = useQuery({
    queryKey: ["seller-tags"],
    queryFn: async (): Promise<SellerTag[]> => {
      console.log("🔍 Buscando tags disponíveis...");

      const { data, error } = await supabase
        .from("seller_tags")
        .select("*")
        .order("label");

      if (error) {
        console.log("❌ Erro ao buscar tags:", error);
        throw error;
      }

      console.log(`✅ ${data?.length || 0} tags encontradas`);
      return data || [];
    },
    staleTime: 10 * 60 * 1000, // 10 minutos - tags mudam pouco
  });

  // Buscar tags do vendedor atual
  const {
    data: sellerTags,
    isLoading: isLoadingSellerTags,
    error: sellerTagsError,
  } = useQuery({
    queryKey: ["seller-profile-tags", user?.id],
    queryFn: async (): Promise<SellerProfileTag[]> => {
      console.log("🔍 Buscando tags do vendedor...");

      if (!user) {
        console.log("❌ Usuário não autenticado");
        return [];
      }

      // Primeiro buscar o perfil do vendedor
      const { data: profile, error: profileError } = await supabase
        .from("seller_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (profileError || !profile) {
        console.log("ℹ️ Perfil do vendedor não encontrado");
        return [];
      }

      // Buscar tags do perfil
      const { data, error } = await supabase
        .from("seller_profile_tags")
        .select("*")
        .eq("seller_profile_id", profile.id)
        .order("created_at");

      if (error) {
        console.log("❌ Erro ao buscar tags do vendedor:", error);
        throw error;
      }

      console.log(`✅ ${data?.length || 0} tags do vendedor encontradas`);
      return data || [];
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Adicionar tag ao vendedor
  const addTag = useMutation({
    mutationFn: async (tagValue: string) => {
      console.log("🔄 Adicionando tag ao vendedor:", tagValue);

      if (!user) throw new Error("Usuário não autenticado");

      // Buscar o perfil do vendedor
      const { data: profile, error: profileError } = await supabase
        .from("seller_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (profileError || !profile) {
        throw new Error("Perfil do vendedor não encontrado");
      }

      // Verificar se já tem 3 tags (limite máximo)
      const { data: currentTags } = await supabase
        .from("seller_profile_tags")
        .select("id")
        .eq("seller_profile_id", profile.id);

      if (currentTags && currentTags.length >= 3) {
        throw new Error("Máximo de 3 tags permitidas");
      }

      // Verificar se a tag já existe
      const { data: existingTag } = await supabase
        .from("seller_profile_tags")
        .select("id")
        .eq("seller_profile_id", profile.id)
        .eq("tag_value", tagValue)
        .single();

      if (existingTag) {
        throw new Error("Tag já adicionada");
      }

      // Adicionar a tag
      const { data, error } = await supabase
        .from("seller_profile_tags")
        .insert({
          seller_profile_id: profile.id,
          tag_value: tagValue,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.log("❌ Erro ao adicionar tag:", error);
        throw error;
      }

      console.log("✅ Tag adicionada:", data);
      return data as SellerProfileTag;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-profile-tags", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["seller-profile", user?.id] });
    },
  });

  // Remover tag do vendedor
  const removeTag = useMutation({
    mutationFn: async (tagValue: string) => {
      console.log("🔄 Removendo tag do vendedor:", tagValue);

      if (!user) throw new Error("Usuário não autenticado");

      // Buscar o perfil do vendedor
      const { data: profile, error: profileError } = await supabase
        .from("seller_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (profileError || !profile) {
        throw new Error("Perfil do vendedor não encontrado");
      }

      // Remover a tag
      const { error } = await supabase
        .from("seller_profile_tags")
        .delete()
        .eq("seller_profile_id", profile.id)
        .eq("tag_value", tagValue);

      if (error) {
        console.log("❌ Erro ao remover tag:", error);
        throw error;
      }

      console.log("✅ Tag removida");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-profile-tags", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["seller-profile", user?.id] });
    },
  });

  // Buscar tags com informações completas (tags do vendedor + dados das tags)
  const getSellerTagsWithDetails = (): (SellerTag & { isSelected: boolean })[] => {
    if (!availableTags || !sellerTags) return [];

    return availableTags.map(tag => ({
      ...tag,
      isSelected: sellerTags.some(sellerTag => sellerTag.tag_value === tag.value)
    }));
  };

  return {
    // Dados
    availableTags,
    sellerTags,
    isLoadingTags,
    isLoadingSellerTags,
    tagsError,
    sellerTagsError,
    
    // Ações
    addTag: addTag.mutate,
    isAddingTag: addTag.isPending,
    addTagError: addTag.error,
    
    removeTag: removeTag.mutate,
    isRemovingTag: removeTag.isPending,
    removeTagError: removeTag.error,
    
    // Utilitários
    getSellerTagsWithDetails,
    
    // Função para limpar cache após migração
    clearCache: () => {
      queryClient.invalidateQueries(["seller-tags"]);
      queryClient.invalidateQueries(["seller-profile-tags"]);
      queryClient.invalidateQueries(["public-sellers-list"]);
    },
  };
};
