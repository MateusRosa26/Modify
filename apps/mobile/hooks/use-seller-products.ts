import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuthSupabase } from "./use-auth-supabase";

export interface SellerProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  sale_price: number | null;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  views_count: number;
  sales_count: number;
  favorites_count: number;
  stock_quantity: number;
  created_at: string;
  updated_at: string;
  // Relacionamentos
  category_id: string;
  brand_id: string;
  seller_id: string;
  company_id: string;
  // Dados da categoria (opcional)
  categories?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  // Gênero do produto
  gender?: "FEMININO" | "MASCULINO" | "UNISEX" | null;

}

export interface CreateProductData {
  name: string;
  description: string;
  short_description: string;
  price: number;
  stock_quantity: number;
  category_id: string;
  brand_id: string;
}

export function useSellerProducts() {
  const { user } = useAuthSupabase();
  const queryClient = useQueryClient();

  const {
    data: products,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["seller-products", user?.id],
    queryFn: async (): Promise<SellerProduct[]> => {
      if (!user?.id) {
        throw new Error("Usuário não autenticado");
      }

      // Buscar o designer_profile do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from("seller_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (sellerError) {
        console.error("Erro ao buscar designer profile:", sellerError);
        throw new Error("Erro ao buscar perfil do vendedor");
      }

      if (!sellerProfile) {
        throw new Error("Perfil de vendedor não encontrado");
      }

      // Buscar produtos do vendedor com dados da categoria (LEFT JOIN)
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select(
          `
          id,
          name,
          slug,
          description,
          short_description,
          price,
          sale_price,
          status,
          views_count,
          sales_count,
          favorites_count,
          stock_quantity,
          created_at,
          updated_at,
          category_id,
          brand_id,
          seller_id,
          company_id,
          gender,
          categories!left(
            id,
            name,
            slug
          )
        `
        )
        .eq("seller_id", sellerProfile.id)
        .order("created_at", { ascending: false });

      if (productsError) {
        console.error("Erro ao buscar produtos:", productsError);
        throw new Error("Erro ao buscar produtos");
      }

      // Mapear dados para corrigir tipos
      const mappedProducts = (productsData || []).map(product => ({
        ...product,
        categories: product.categories?.[0] || null
      }));
      
      return mappedProducts;
    },
    enabled: !!user?.id,
  });

  const createProductMutation = useMutation({
    mutationFn: async (productData: CreateProductData) => {
      if (!user?.id) {
        throw new Error("Usuário não autenticado");
      }

      // Buscar o designer_profile do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from("seller_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (sellerError) {
        throw new Error("Erro ao buscar perfil do vendedor");
      }

      const { data, error } = await supabase
        .from("products")
        .insert({
          ...productData,
          seller_id: sellerProfile.id,
          company_id: user.id, // Usar user.id como company_id
          slug: productData.name.toLowerCase().replace(/\s+/g, "-"),
          status: "DRAFT",
          views_count: 0,
          sales_count: 0,
          favorites_count: 0,
        })
        .select()
        .single();

      if (error) {
        console.error("Erro ao criar produto:", error);
        throw new Error("Erro ao criar produto");
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-products"] });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<SellerProduct>;
    }) => {
      const { data: updatedProduct, error } = await supabase
        .from("products")
        .update(data)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        console.error("Erro ao atualizar produto:", error);
        throw new Error("Erro ao atualizar produto");
      }

      return updatedProduct;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-products"] });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", productId);

      if (error) {
        console.error("Erro ao deletar produto:", error);
        throw new Error("Erro ao deletar produto");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-products"] });
    },
  });

  return {
    products,
    isLoading,
    error,
    refetch,
    createProduct: createProductMutation.mutate,
    updateProduct: updateProductMutation.mutate,
    deleteProduct: deleteProductMutation.mutate,
    isCreating: createProductMutation.isPending,
    isUpdating: updateProductMutation.isPending,
    isDeleting: deleteProductMutation.isPending,
  };
}
