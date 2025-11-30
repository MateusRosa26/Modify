// WRAPPER FINO - useSellerProducts usando useProductsBase
// Mantém interface idêntica ao hook original
import { useProductsBase, type ProductBase, type ProductsOptions } from './base';
import { useAuthSupabase } from '../use-auth-supabase';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from '../../lib/supabase';

export interface SellerProduct extends Omit<ProductBase, 'gender'> {
  // Manter compatibilidade com interface original
  slug: string;
  gender?: "FEMININO" | "MASCULINO" | "UNISEX" | null;
  categories?: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export interface CreateProductData {
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  category_id: string;
  // Removido brand_id - tabela brands não existe
}

export function useSellerProducts() {
  const { user } = useAuthSupabase();
  const queryClient = useQueryClient();

  // Buscar seller_id do usuário
  const { data: sellerProfile } = useQuery({
    queryKey: ["seller-profile", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from("seller_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const options: ProductsOptions = {
    filter: {
      sellerId: sellerProfile?.id,
      // Não filtrar por status - incluir todos os status (ACTIVE, DRAFT, ARCHIVED, etc) para o vendedor
    },
    orderBy: {
      field: 'created_at',
      direction: 'desc',
    },
    include: {
      category: true,
    },
  };

  // Usar React Query diretamente em vez do useProductsBase
  const { data: products, isLoading, error, refetch } = useQuery({
    queryKey: ['seller-products', sellerProfile?.id],
    queryFn: async () => {
      if (!sellerProfile?.id) return [];
      
      // Verificar sessão antes de fazer a query
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        console.warn('⚠️ Nenhuma sessão ativa ao buscar produtos');
      }
      
      console.log('🔍 Buscando produtos do seller:', {
        sellerId: sellerProfile.id,
        hasSession: !!session,
        userId: session?.user?.id
      });
      
      const { data, error } = await supabase
        .from('products')
        .select(`
          id,
          name,
          description,
          price,
          sale_price,
          status,
          is_featured,
          stock_quantity,
          track_inventory,
          total_stock,
          is_in_stock,
          gender,
          cuidados_conservacao,
          tipo_estampa,
          size_data,
          color_data,
          color_images,
          color_variants,
          created_at,
          updated_at,
          seller_id,
          category_id,
          discount_type,
          discount_value,
          discount_valid_until,
          discount_created_at,
          views_count,
          favorites_count,
          categories:category_id(
            id,
            name,
            slug
          ),
          images:product_images(
            id,
            image,
            alt_text,
            is_primary
          ),
          size_table:size_chart_id(
            id,
            name,
            sizes
          ),
          inventory:product_inventory(
            id,
            size_name,
            color_name,
            quantity,
            available_quantity,
            is_active,
            size_table_id,
            subcategory_size_table_id,
            standard_color_id,
            seller_custom_color_id
          )
        `)
        .eq('seller_id', sellerProfile.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Erro ao buscar produtos:', error);
        throw error;
      }
      
      console.log('✅ Produtos encontrados:', {
        total: data?.length || 0,
        drafts: data?.filter(p => p.status === 'DRAFT').length || 0,
        active: data?.filter(p => p.status === 'ACTIVE').length || 0,
        statuses: data?.map(p => p.status) || []
      });
      
      return data || [];
    },
    enabled: !!sellerProfile?.id,
    staleTime: 0, // Sempre buscar dados frescos
    cacheTime: 0, // Não cachear
  });

  // Mapear para interface original
  const mappedProducts = products?.map(product => ({
    ...product,
    categories: product.categories,
  })) as SellerProduct[] || [];

  // Mutations originais (manter lógica original)
  const createProductMutation = useMutation({
    mutationFn: async (productData: CreateProductData) => {
      if (!user?.id || !sellerProfile?.id) {
        throw new Error("Usuário não autenticado");
      }

      const { data, error } = await supabase
        .from("products")
        .insert({
          name: productData.name,
          description: productData.description,
          price: productData.price,
          stock_quantity: productData.stock_quantity,
          category_id: productData.category_id,
          seller_id: sellerProfile.id,
          slug: productData.name.toLowerCase().replace(/\s+/g, "-"),
          status: "DRAFT",
          views_count: 0,
          sales_count: 0,
          favorites_count: 0,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-products", sellerProfile?.id] });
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

      if (error) throw error;
      return updatedProduct;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-products", sellerProfile?.id] });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", productId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-products", sellerProfile?.id] });
    },
  });

  return {
    products: mappedProducts,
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
