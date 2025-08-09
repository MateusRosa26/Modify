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
  designer_id: string;
  company_id: string;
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

      // Obter company_id (se existir) para filtrar produtos
      let companyId: string | null = null;
      try {
        const { data: companyUser } = await supabase
          .from("company_users")
          .select("company_id")
          .eq("user_id", user.id)
          .maybeSingle();
        companyId = companyUser?.company_id ?? null;
      } catch {}

      // Buscar produtos do vendedor
      let productsData: any[] | null = null;
      let productsError: any = null;
      try {
        const query = supabase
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
            company_id
          `
          )
          .order("created_at", { ascending: false });
        const { data } = await (companyId
          ? query.eq("company_id", companyId)
          : query);
        productsData = data || [];
      } catch (err: any) {
        if (err?.code === "42703") {
          // fallback para colunas antigas
          const { data, error } = await supabase
            .from("products")
            .select(
              `id,name,slug,description,short_description,price,sale_price,status,views_count,sales_count,favorites_count,stock_quantity,created_at,updated_at,category_id,brand_id,designer_id`
            )
            .eq("designer_id", user.id)
            .order("created_at", { ascending: false });
          productsData = data || [];
          productsError = error;
        } else {
          productsError = err;
        }
      }

      if (productsError) {
        console.error("Erro ao buscar produtos:", productsError);
        throw new Error("Erro ao buscar produtos");
      }

      return productsData || [];
    },
    enabled: !!user?.id,
  });

  const createProductMutation = useMutation({
    mutationFn: async (productData: CreateProductData) => {
      if (!user?.id) {
        throw new Error("Usuário não autenticado");
      }

      // Buscar o designer_profile do usuário
      const { data: designerProfile, error: designerError } = await supabase
        .from("designer_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (designerError) {
        throw new Error("Erro ao buscar perfil do vendedor");
      }

      const { data, error } = await supabase
        .from("products")
        .insert({
          ...productData,
          designer_id: designerProfile.id,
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
