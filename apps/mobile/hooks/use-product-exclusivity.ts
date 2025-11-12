import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { ProductExclusivity } from '../types/product';

export function useProductExclusivity(productId: string) {
  const [exclusivity, setExclusivity] = useState<ProductExclusivity | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchExclusivity = useCallback(async () => {
    if (!productId) {
      setLoading(false);
      setExclusivity(null);
      return;
    }

    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('product_exclusivity')
        .select('exclusivity_type, display_tag, is_highlighted')
        .eq('product_id', productId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows
        console.error('❌ Erro ao buscar exclusivity:', error);
        setExclusivity(null);
        return;
      }

      // Filtrar apenas unique_piece e upcycling
      if (data && (data.exclusivity_type === 'unique_piece' || data.exclusivity_type === 'upcycling')) {
        setExclusivity(data);
      } else {
        setExclusivity(null);
      }
    } catch (err) {
      console.error('❌ Erro inesperado ao buscar exclusivity:', err);
      setExclusivity(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchExclusivity();
  }, [fetchExclusivity]);

  return { exclusivity, loading };
}
