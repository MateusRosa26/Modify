import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '../../lib/supabase';

// ============================================================================
// INTERFACES UNIFICADAS
// ============================================================================

export interface ProductBase {
  id: string;
  name: string;
  description: string;
  price: number;
  sale_price?: number | null;
  short_description?: string | null;
  status: string;
  is_featured?: boolean | null;
  stock_quantity?: number | null;
  track_inventory?: boolean | null;
  gender?: string | null;
  created_at: string;
  updated_at: string;
  published_at?: string | null;
  sales_count?: number | null;
  favorites_count?: number | null;
  views_count?: number | null;
  category_id?: string | null;
  seller_id?: string | null;
  subcategory_id?: string | null;
  size_chart_id?: string | null;
  subcategory_size_chart_id?: string | null;
  exclusivity_id?: string | null;
  sku?: string | null;
  slug?: string | null;
  total_stock?: number | null;
  is_in_stock?: boolean | null;
  exclusivity_type?: string | null;
  cuidados_conservacao?: string | null;
  tipo_estampa?: string | null;
  size_data?: any;
  color_data?: any;
  color_images?: any;
  color_variants?: any;
  inventory_data?: any;
  exclusivity_data?: any;
  exclusivity_metadata?: any;
  
  // Relacionamentos opcionais (baseados no include)
  category?: {
    id: string;
    name: string;
    slug?: string;
    gender?: string;
  } | null;
  seller?: {
    id: string;
    brand_name?: string | null;
    profile_image?: string | null;
    bio?: string | null;
    average_rating?: number | null;
    total_orders?: number | null;
  } | null;
  size_table?: {
    id: string;
    name: string;
    sizes?: any;
  } | null;
  images?: {
    id: string;
    image: string;
    alt_text?: string | null;
    is_primary: boolean;
    image_type?: string;
    order?: number;
  }[];
  inventory?: {
    id: string;
    size_name?: string | null;
    color_name?: string | null;
    quantity: number;
    available_quantity?: number | null;
    is_active?: boolean | null;
    standard_colors?: {
      name: string;
      hex_code: string;
    } | null;
  }[];
  exclusivity?: {
    id: string;
    exclusivity_type: string;
    display_tag: string;
    is_highlighted?: boolean | null;
    allow_restock?: boolean | null;
    max_quantity?: number | null;
    delivery_days?: number | null;
  } | null;
  quality?: {
    id: string;
    finishing_points?: number | null;
    performance_points?: number | null;
    construction_points?: number | null;
    grammage_points?: number | null;
    total_points?: number | null;
    is_verified?: boolean | null;
    quality_levels?: {
      id: string;
      name: string;
      description?: string | null;
      display_name?: string | null;
    } | null;
    fabric_matrix?: {
      id: string;
      name: string;
      description?: string | null;
      fabric_type?: string | null;
      display_name?: string | null;
    } | null;
  } | null;
  
  // Campos calculados
  rating?: number;
  trending_score?: number;
  recommendation_score?: number;
}

export interface ProductsOptions {
  // Filtros
  filter?: {
    sellerId?: string;
    categoryId?: string;
    subcategoryId?: string;
    gender?: string;
    status?: string;
    isPublic?: boolean;
    isNew?: boolean;
    trending?: boolean;
    recommended?: boolean;
    isFeatured?: boolean;
    // Removidos campos que não existem na tabela: isUpcycled, productType, condition
    priceMin?: number;
    priceMax?: number;
    stockMin?: number;
  };
  
  // Paginação
  pagination?: {
    page?: number;
    limit?: number;
    offset?: number;
  };
  
  // Ordenação
  orderBy?: {
    field: string;
    direction: 'asc' | 'desc';
  };
  
  // Campos a incluir
  include?: {
    category?: boolean;
    seller?: boolean;
    sizeTable?: boolean;
    images?: boolean;
    inventory?: boolean;
    exclusivity?: boolean;
    quality?: boolean;
    reviews?: boolean;
  };
  
  // Cache
  cache?: {
    enabled?: boolean;
    duration?: number; // em ms
    key?: string;
  };
  
  // Callbacks
  onLoadingChange?: (loading: boolean) => void;
  onError?: (error: Error) => void;
}

export interface ProductsResult {
  products: ProductBase[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  hasMore?: boolean;
  fetchMore?: () => void;
  isFetchingMore?: boolean;
}

// ============================================================================
// CACHE INTELIGENTE
// ============================================================================

class ProductsCache {
  private cache = new Map<string, { data: ProductBase[]; timestamp: number; duration: number }>();
  private maxSize = 20;

  set(key: string, data: ProductBase[], duration: number = 5 * 60 * 1000) {
    // Limpar cache antigo se necessário
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      duration
    });
  }

  get(key: string): ProductBase[] | null {
    const cached = this.cache.get(key);
    if (!cached) return null;
    
    const isExpired = Date.now() - cached.timestamp > cached.duration;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data;
  }

  clear() {
    this.cache.clear();
  }

  generateKey(options: ProductsOptions): string {
    return JSON.stringify({
      filter: options.filter || {},
      pagination: options.pagination || {},
      orderBy: options.orderBy || {},
      include: options.include || {}
    });
  }
}

const productsCache = new ProductsCache();

// ============================================================================
// HOOK BASE UNIFICADO
// ============================================================================

export function useProductsBase(options: ProductsOptions = {}): ProductsResult {
  const [products, setProducts] = useState<ProductBase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Configurações padrão
  const config = useMemo(() => ({
    filter: {
      status: 'ACTIVE',
      ...options.filter
    },
    pagination: {
      page: 1,
      limit: 20,
      ...options.pagination
    },
    orderBy: {
      field: 'created_at',
      direction: 'desc' as const,
      ...options.orderBy
    },
    include: {
      category: true,
      seller: true,
      sizeTable: true,
      images: true,
      inventory: true,
      exclusivity: true,
      quality: true,
      reviews: false,
      ...options.include
    },
    cache: {
      enabled: true,
      duration: 5 * 60 * 1000, // 5 minutos
      ...options.cache
    }
  }), [options]);

  // Memoizar chave de cache
  const cacheKey = useMemo(() => {
    return config.cache?.enabled ? productsCache.generateKey(config) : null;
  }, [config]);

  // Função para construir query Supabase
  const buildQuery = useCallback(() => {
    let selectFields = `
      id,
      name,
      description,
      price,
      sale_price,
      short_description,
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
      inventory_data,
      exclusivity_type,
      exclusivity_data,
      exclusivity_metadata,
      created_at,
      updated_at,
      published_at,
      sales_count,
      favorites_count,
      views_count,
      category_id,
      seller_id,
      subcategory_id,
      size_chart_id,
      subcategory_size_chart_id,
      exclusivity_id,
      sku,
      slug`;

    if (config.include.category) {
      selectFields += `,
        category:product_categories!category_id(
          id,
          name,
          slug,
          gender
        )`;
    }
    // Removido brand - tabela não existe
    if (config.include.seller) {
      selectFields += `,
        seller:seller_profiles!seller_id(
          id,
          brand_name,
          profile_image,
          bio,
          average_rating,
          total_orders
        )`;
    }
    if (config.include.sizeTable) {
      selectFields += `,
        size_table:category_size_tables!size_chart_id(
          id,
          name,
          sizes
        )`;
    }
    if (config.include.images) {
      selectFields += `,
        images:product_images(
          id,
          image,
          alt_text,
          is_primary,
          image_type,
          order
        )`;
    }
    if (config.include.inventory) {
      selectFields += `,
        inventory:product_inventory(
          id,
          size_name,
          color_name,
          quantity,
          available_quantity,
          is_active,
          standard_colors!standard_color_id(
            name,
            hex_code
          )
        )`;
    }
    if (config.include.exclusivity) {
      selectFields += `,
        exclusivity:product_exclusivity!product_id(
          id,
          exclusivity_type,
          display_tag,
          is_highlighted,
          allow_restock,
          max_quantity,
          delivery_days
        )`;
    }
    if (config.include.quality) {
      selectFields += `,
        quality:product_quality!product_id(
          id,
          finishing_points,
          performance_points,
          construction_points,
          grammage_points,
          total_points,
          is_verified,
          quality_levels!quality_level_id(
            id,
            name,
            description,
            display_name
          ),
          fabric_matrix!fabric_id(
            id,
            name,
            description,
            fabric_type,
            display_name
          )
        )`;
    }

    let query = supabase.from('products').select(selectFields);

    // Aplicar filtros
    if (config.filter.sellerId) {
      query = query.eq('seller_id', config.filter.sellerId);
    }
    if (config.filter.categoryId) {
      query = query.eq('category_id', config.filter.categoryId);
    }
    if (config.filter.gender) {
      query = query.eq('gender', config.filter.gender);
    }
    if (config.filter.status) {
      query = query.eq('status', config.filter.status);
    }
    if (config.filter.isFeatured !== undefined) {
      query = query.eq('is_featured', config.filter.isFeatured);
    }
    // Removidos filtros para campos que não existem: isUpcycled, productType, condition
    if (config.filter.priceMin !== undefined) {
      query = query.gte('price', config.filter.priceMin);
    }
    if (config.filter.priceMax !== undefined) {
      query = query.lte('price', config.filter.priceMax);
    }
    if (config.filter.stockMin !== undefined) {
      query = query.gte('stock_quantity', config.filter.stockMin);
    }

    // Aplicar ordenação
    query = query.order(config.orderBy.field, { ascending: config.orderBy.direction === 'asc' });

    // Aplicar paginação
    if (config.pagination.limit) {
      const offset = config.pagination.offset || ((config.pagination.page || 1) - 1) * config.pagination.limit;
      query = query.range(offset, offset + config.pagination.limit - 1);
    }

    return query;
  }, [config]);

  // Função para buscar produtos
  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      options.onLoadingChange?.(true);

      // Verificar cache primeiro
      if (cacheKey && config.cache?.enabled) {
        const cachedData = productsCache.get(cacheKey);
        if (cachedData) {
          console.log('🚀 Usando cache para produtos');
          setProducts(cachedData);
          setIsLoading(false);
          options.onLoadingChange?.(false);
          return;
        }
      }

      console.log('🛍️ Buscando produtos com configuração:', config);

      const { data: productsData, error: productsError } = await buildQuery();

      if (productsError) {
        console.error('❌ Erro ao buscar produtos:', productsError);
        throw productsError;
      }

      console.log(`✅ ${productsData?.length || 0} produtos encontrados`);

      // Mapear dados para interface unificada
      const mappedProducts = (productsData || []).map((product: any) => {
        const mapped: any = { ...product };
        
        if (config.include.category && product.category) {
          mapped.category = Array.isArray(product.category) ? product.category[0] || null : product.category;
        }
        // Removido brand - tabela não existe
        if (config.include.seller && product.seller) {
          mapped.seller = Array.isArray(product.seller) ? product.seller[0] || null : product.seller;
        }
        if (config.include.sizeTable && product.size_table) {
          mapped.size_table = Array.isArray(product.size_table) ? product.size_table[0] || null : product.size_table;
        }
        if (config.include.images && product.images) {
          mapped.images = product.images;
        }
        
        return mapped;
      }) as ProductBase[];

      // Salvar no cache
      if (cacheKey && config.cache?.enabled) {
        productsCache.set(cacheKey, mappedProducts, config.cache.duration);
      }

      setProducts(mappedProducts);
    } catch (err) {
      console.error('❌ Erro ao buscar produtos:', err);
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      options.onError?.(error);
    } finally {
      setIsLoading(false);
      options.onLoadingChange?.(false);
    }
  }, [config, buildQuery, cacheKey, options]);

  // Função para refetch
  const refetch = useCallback(() => {
    if (cacheKey && config.cache?.enabled) {
      productsCache.clear();
    }
    fetchProducts();
  }, [fetchProducts, cacheKey, config.cache?.enabled]);

  // Effect para buscar produtos
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchProducts();
    }, 300); // Debounce de 300ms

    return () => clearTimeout(timeoutId);
  }, [fetchProducts]);

  return {
    products,
    isLoading,
    error,
    refetch
  };
}

// ============================================================================
// UTILITÁRIOS
// ============================================================================

export function clearProductsCache() {
  productsCache.clear();
}

export function getCacheStats() {
  return {
    size: productsCache['cache'].size,
    maxSize: productsCache['maxSize']
  };
}
