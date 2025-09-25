import { useInfiniteQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export interface PublicSellerProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  sale_price: number | null;
  short_description: string | null;
  status: string;
  is_featured: boolean;
  is_upcycled: boolean;
  product_type: string;
  condition: string;
  stock_quantity: number | null;
  gender: string | null;
  created_at: string;
  updated_at: string;
  // Relacionamentos
  category?: {
    id: string;
    name: string;
    slug: string;
    gender: string;
  } | null;
  brand?: {
    id: string;
    name: string;
    logo: string | null;
  } | null;
  // Tamanhos
  size_table_id?: string | null;
  size_table?: {
    id: string;
    name: string;
    sizes: Array<{
      size: string;
      description: string;
    }>;
  } | null;
  // Imagens
  images?: {
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }[];
}

export function usePublicSellerProducts(sellerId: string) {
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["public-seller-products", sellerId, "v2"], // v2 para forçar refetch
    queryFn: async ({ pageParam = 1 }) => {
      console.log("🛍️ Buscando produtos do vendedor público:", sellerId, "página:", pageParam);
      
      const pageSize = 10;
      const from = (pageParam - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select(
          `
          id,
          name,
          description,
          price,
          sale_price,
          short_description,
          status,
          is_featured,
          is_upcycled,
          product_type,
          condition,
          stock_quantity,
          gender,
          created_at,
          updated_at,
          category_id,
          brand:brands!brand_id(
            id,
            name,
            logo
          ),
          images:product_images(
            id,
            image,
            alt_text,
            is_primary
          ),
          size_table:category_size_tables!size_chart_id(
            id,
            name,
            sizes
          )
        `
        )
        .eq("seller_id", sellerId)
        .eq("status", "ACTIVE") // Apenas produtos ativos
        .order("is_featured", { ascending: false }) // Produtos em destaque primeiro
        .order("created_at", { ascending: false }) // Depois por data de criação
        .range(from, to);

      if (productsError) {
        console.error("❌ Erro ao buscar produtos:", productsError);
        throw new Error("Erro ao buscar produtos do vendedor");
      }

      // Buscar categorias dos produtos separadamente
      console.log('🔍 Iniciando busca de categorias...');
      console.log('📦 Produtos brutos:', productsData?.slice(0, 2)); // Mostrar 2 produtos para debug
      const productIds = (productsData || []).map(p => p.category_id).filter(Boolean);
      console.log('🆔 Category IDs encontrados:', productIds);
      
      let categoriesData: any[] = [];
      
      if (productIds.length > 0) {
        console.log('📡 Fazendo query para product_categories...');
        const { data: categoriesResponse, error: categoriesError } = await supabase
          .from('product_categories')
          .select('id, name, slug, gender')
          .in('id', productIds);
        
        if (categoriesError) {
          console.error('❌ Erro ao buscar categorias:', categoriesError);
        }
        
        categoriesData = categoriesResponse || [];
        console.log('📂 Categorias buscadas:', categoriesData);
      } else {
        console.log('⚠️ Nenhum category_id encontrado nos produtos');
      }

      // Mapear dados para corrigir tipos e adicionar categorias
      const products = (productsData || []).map(product => ({
        ...product,
        category: categoriesData.find(cat => cat.id === product.category_id) || null,
        brand: product.brand?.[0] || null,
        size_table: product.size_table?.[0] || null,
        images: product.images || []
      })) as PublicSellerProduct[];
      console.log(`✅ ${products.length} produtos encontrados na página ${pageParam}`);

      return {
        products,
        nextPage: products.length === pageSize ? pageParam + 1 : undefined,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: !!sellerId,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const products = data?.pages.flatMap(page => page.products) || [];

  return {
    products,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  };
}
