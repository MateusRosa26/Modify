import { supabase } from '../lib/supabase';

/**
 * Gera URL pública do Supabase Storage
 * @param bucket Nome do bucket
 * @param path Caminho do arquivo
 * @returns URL pública completa
 */
export const getStoragePublicUrl = (bucket: string, path: string): string => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};

/**
 * URLs específicas para logos e imagens do projeto
 */
export const STORAGE_URLS = {
  LOGO_MAIN: () => getStoragePublicUrl('logos', 'LOGO C EFEITOS S_ BG.png'),
  LOGO_SMALL: () => getStoragePublicUrl('logos', 'LOGO C EFEITOS S_ BG.png'),
  FOTO_LOJA_CTA: () => 'https://ubbihsxoyvkprmtaqile.supabase.co/storage/v1/object/public/Imagens-Do-App/Foto%20Lojas%20CTA.webp',
  FOTO_PRODUTO_CTA: () => 'https://ubbihsxoyvkprmtaqile.supabase.co/storage/v1/object/public/Imagens-Do-App/Foto%20Produto%20CTA.webp',
} as const;
