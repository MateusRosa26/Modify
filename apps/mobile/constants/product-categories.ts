export interface ProductCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  subcategories?: string[];
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: 'vestidos',
    name: 'Vestidos',
    icon: 'dress-outline',
    description: 'Vestidos para todas as ocasiões',
    subcategories: ['Vestido Casual', 'Vestido Festa', 'Vestido Praia', 'Vestido Longo', 'Vestido Curto']
  },
  {
    id: 'calcas',
    name: 'Calças',
    icon: 'pants-outline',
    description: 'Calças e bermudas',
    subcategories: ['Calça Jeans', 'Calça Social', 'Calça Legging', 'Calça Cargo', 'Bermuda', 'Calça Wide Leg']
  },
  {
    id: 'blusas',
    name: 'Blusas',
    icon: 'shirt-outline',
    description: 'Blusas e camisetas',
    subcategories: ['Blusa Básica', 'Blusa Social', 'Camiseta', 'Blusa Cropped', 'Blusa Transparente', 'Blusa Estampada']
  },
  {
    id: 'jaquetas',
    name: 'Jaquetas',
    icon: 'jacket-outline',
    description: 'Jaquetas e casacos',
    subcategories: ['Jaqueta Jeans', 'Jaqueta Couro', 'Casaco', 'Blazer', 'Jaqueta Bomber', 'Jaqueta Oversized']
  },
  {
    id: 'saias',
    name: 'Saias',
    icon: 'skirt-outline',
    description: 'Saias de todos os estilos',
    subcategories: ['Saia Longa', 'Saia Curta', 'Saia Midi', 'Saia Plissada', 'Saia Lápis', 'Saia Evasê']
  },
  {
    id: 'tops',
    name: 'Tops',
    icon: 'top-outline',
    description: 'Tops e croppeds',
    subcategories: ['Top Básico', 'Top Cropped', 'Top Transparente', 'Top Estampado', 'Top Social']
  },
  {
    id: 'acessorios',
    name: 'Acessórios',
    icon: 'accessories-outline',
    description: 'Acessórios diversos',
    subcategories: ['Bolsa', 'Carteira', 'Cinto', 'Lenço', 'Cachecol', 'Luvas']
  },
  {
    id: 'calcados',
    name: 'Calçados',
    icon: 'shoes-outline',
    description: 'Sapatos e tênis',
    subcategories: ['Tênis', 'Sapato Social', 'Sandália', 'Bota', 'Mocassim', 'Salto Alto']
  },
  {
    id: 'roupas-intimas',
    name: 'Roupas Íntimas',
    icon: 'underwear-outline',
    description: 'Lingerie e roupas íntimas',
    subcategories: ['Sutiã', 'Calcinha', 'Conjunto', 'Lingerie', 'Pijama']
  },
  {
    id: 'roupas-esportivas',
    name: 'Roupas Esportivas',
    icon: 'sport-outline',
    description: 'Roupas para esporte',
    subcategories: ['Legging', 'Top Esportivo', 'Shorts', 'Jaqueta Esportiva', 'Conjunto Esportivo']
  },
  {
    id: 'roupas-praia',
    name: 'Roupas de Praia',
    icon: 'beach-outline',
    description: 'Roupas para praia',
    subcategories: ['Biquíni', 'Maiô', 'Sunga', 'Canga', 'Shorts de Praia']
  },
  {
    id: 'outros',
    name: 'Outros',
    icon: 'more-outline',
    description: 'Outros tipos de roupas',
    subcategories: ['Macacão', 'Jardineira', 'Overalls', 'Kimono', 'Cardigan']
  }
];

export const getCategoryById = (id: string): ProductCategory | undefined => {
  return PRODUCT_CATEGORIES.find(category => category.id === id);
};

export const getCategoryByName = (name: string): ProductCategory | undefined => {
  return PRODUCT_CATEGORIES.find(category => 
    category.name.toLowerCase() === name.toLowerCase() ||
    category.subcategories?.some(sub => sub.toLowerCase() === name.toLowerCase())
  );
};

export const getAllSubcategories = (): string[] => {
  return PRODUCT_CATEGORIES.flatMap(category => 
    category.subcategories || []
  );
};

export const searchCategories = (query: string): ProductCategory[] => {
  const lowerQuery = query.toLowerCase();
  return PRODUCT_CATEGORIES.filter(category => 
    category.name.toLowerCase().includes(lowerQuery) ||
    category.description.toLowerCase().includes(lowerQuery) ||
    category.subcategories?.some(sub => sub.toLowerCase().includes(lowerQuery))
  );
};
