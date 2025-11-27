import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

// Cache para categorias (são dados estáticos)
let categoriesCache: ProductCategory[] | null = null;
let subcategoriesCache: ProductSubcategory[] | null = null;

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  gender: string | null;
  is_active: boolean;
}

export interface ProductSubcategory {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  gender: string | null;
  is_active: boolean;
}

export function useProductCategories() {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [subcategories, setSubcategories] = useState<ProductSubcategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Verificar cache primeiro
        if (categoriesCache && subcategoriesCache) {
          console.log('🚀 Usando cache para categorias');
          setCategories(categoriesCache);
          setSubcategories(subcategoriesCache);
          setIsLoading(false);
          return;
        }

        console.log('📂 Buscando categorias e subcategorias...');

        // Buscar categorias
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('product_categories')
          .select('id, name, slug, gender, is_active')
          .eq('is_active', true)
          .order('name');

        if (categoriesError) {
          throw categoriesError;
        }

        // Buscar subcategorias
        const { data: subcategoriesData, error: subcategoriesError } = await supabase
          .from('product_subcategories')
          .select('id, name, slug, category_id, gender, is_active')
          .eq('is_active', true)
          .order('name');

        if (subcategoriesError) {
          throw subcategoriesError;
        }

        console.log(`✅ ${categoriesData?.length || 0} categorias encontradas`);
        console.log(`✅ ${subcategoriesData?.length || 0} subcategorias encontradas`);

        // Salvar no cache
        categoriesCache = categoriesData || [];
        subcategoriesCache = subcategoriesData || [];

        setCategories(categoriesCache);
        setSubcategories(subcategoriesCache);
      } catch (err) {
        console.error('❌ Erro ao buscar categorias:', err);
        setError(err instanceof Error ? err : new Error('Erro desconhecido'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Função para filtrar categorias por gênero
  const getCategoriesByGender = useCallback((gender: string | null) => {
    if (!gender) return categories;
    
    // Quando UNISEX for selecionado, mostrar TODAS as categorias
    if (gender === 'UNISEX') {
      return categories;
    }
    
    // Para outros gêneros, mostrar categorias do gênero específico + UNISEX
    return categories.filter(category => 
      category.gender === gender || category.gender === 'UNISEX' || category.gender === null
    );
  }, [categories]);

  // Função para filtrar subcategorias por categoria e gênero
  const getSubcategoriesByCategoryAndGender = useCallback((categoryId: string, gender: string | null) => {
    let filtered = subcategories.filter(sub => sub.category_id === categoryId);
    
    if (gender) {
      // Quando UNISEX for selecionado, mostrar TODAS as subcategorias da categoria
      if (gender === 'UNISEX') {
        return filtered;
      }
      
      // Para outros gêneros, mostrar subcategorias do gênero específico + UNISEX
      filtered = filtered.filter(sub => 
        sub.gender === gender || sub.gender === 'UNISEX' || sub.gender === null
      );
    }
    
    return filtered;
  }, [subcategories]);

  // Função para obter gêneros únicos
  const getAvailableGenders = useCallback(() => {
    const genders = new Set<string>();
    categories.forEach(category => {
      if (category.gender) {
        genders.add(category.gender);
      }
    });
    return Array.from(genders).sort();
  }, [categories]);

  return {
    categories,
    subcategories,
    isLoading,
    error,
    getCategoriesByGender,
    getSubcategoriesByCategoryAndGender,
    getAvailableGenders,
  };
}
