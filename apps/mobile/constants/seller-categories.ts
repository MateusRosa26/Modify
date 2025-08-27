export interface SellerCategory {
  key: string;
  label: string;
  icon: string;
  description: string;
  color: string;
  backgroundColor: string;
}

export const SELLER_CATEGORIES: SellerCategory[] = [
  {
    key: 'sustentavel',
    label: 'Sustentável',
    icon: '🌱',
    description: 'Lojas focadas em moda eco-friendly e sustentável',
    color: 'text-green-700',
    backgroundColor: 'bg-green-50 border-green-200',
  },
  {
    key: 'exclusivo',
    label: 'Exclusivo',
    icon: '✨',
    description: 'Peças únicas e sob medida',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
  },
  {
    key: 'casual',
    label: 'Casual',
    icon: '👕',
    description: 'Estilo descontraído e confortável',
    color: 'text-blue-700',
    backgroundColor: 'bg-blue-50 border-blue-200',
  },
  {
    key: 'premium',
    label: 'Premium',
    icon: '💎',
    description: 'Luxo e sofisticação',
    color: 'text-purple-700',
    backgroundColor: 'bg-purple-50 border-purple-200',
  },
  {
    key: 'vintage',
    label: 'Vintage',
    icon: '🕰️',
    description: 'Estilo retrô e clássico',
    color: 'text-amber-700',
    backgroundColor: 'bg-amber-50 border-amber-200',
  },
  {
    key: 'streetwear',
    label: 'Street',
    icon: '🏙️',
    description: 'Moda urbana e contemporânea',
    color: 'text-gray-700',
    backgroundColor: 'bg-gray-50 border-gray-200',
  },
  {
    key: 'formal',
    label: 'Formal',
    icon: '👔',
    description: 'Roupas para trabalho e ocasiões especiais',
    color: 'text-slate-700',
    backgroundColor: 'bg-slate-50 border-slate-200',
  },
  {
    key: 'esportivo',
    label: 'Esportivo',
    icon: '🏃',
    description: 'Moda fitness e funcional',
    color: 'text-orange-700',
    backgroundColor: 'bg-orange-50 border-orange-200',
  },
];

// Função para obter categoria por chave
export const getCategoryByKey = (key: string): SellerCategory | undefined => {
  return SELLER_CATEGORIES.find(cat => cat.key === key);
};

// Função para obter todas as categorias
export const getAllCategories = (): SellerCategory[] => {
  return SELLER_CATEGORIES;
};

// Função para filtrar categorias por termo de busca
export const searchCategories = (query: string): SellerCategory[] => {
  const lowerQuery = query.toLowerCase();
  return SELLER_CATEGORIES.filter(cat => 
    cat.label.toLowerCase().includes(lowerQuery) ||
    cat.description.toLowerCase().includes(lowerQuery)
  );
};

