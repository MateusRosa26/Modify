import { useState, useEffect } from 'react';
import { getStandardColors, StandardColor } from '../../lib/colors';

interface UseStandardColorsReturn {
  standardColors: StandardColor[];
  isLoading: boolean;
  error: string | null;
  refreshColors: () => Promise<void>;
  getColorsByCategory: (category: string) => StandardColor[];
  searchColors: (query: string) => StandardColor[];
}

export function useStandardColors(): UseStandardColorsReturn {
  const [standardColors, setStandardColors] = useState<StandardColor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchColors = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const colors = await getStandardColors();
      setStandardColors(colors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar cores padrão');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshColors = async () => {
    await fetchColors();
  };

  const getColorsByCategory = (category: string): StandardColor[] => {
    // Por enquanto retorna todas, depois podemos implementar categorias
    return standardColors;
  };

  const searchColors = (query: string): StandardColor[] => {
    if (!query.trim()) return standardColors;
    return standardColors.filter(color => 
      color.name.toLowerCase().includes(query.toLowerCase())
    );
  };

  useEffect(() => {
    fetchColors();
  }, []);

  return {
    standardColors,
    isLoading,
    error,
    refreshColors,
    getColorsByCategory,
    searchColors
  };
}
