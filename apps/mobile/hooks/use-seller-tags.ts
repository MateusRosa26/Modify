import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface SellerTag {
  id: string;
  label: string;
  value: string;
  color: string;
  background_color: string;
}

export function useSellerTags() {
  const [tags, setTags] = useState<SellerTag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const { data, error: tagsError } = await supabase
          .from('seller_tags')
          .select('id, label, value, color, background_color')
          .order('label');

        if (tagsError) {
          throw tagsError;
        }

        setTags(data || []);
      } catch (err) {
        console.error('Erro ao buscar seller_tags:', err);
        setError(err instanceof Error ? err : new Error('Erro desconhecido'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchTags();
  }, []);

  return {
    tags,
    isLoading,
    error,
  };
}