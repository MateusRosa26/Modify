export interface SellerTag {
  value: string;
  label: string;
  color: string;
  backgroundColor: string;
  category: string[];
}

export const SELLER_TAGS: SellerTag[] = [
  // 20 Tags de Lojas (Atualizadas)
  {
    value: 'casual',
    label: 'Casual',
    color: 'text-blue-700',
    backgroundColor: 'bg-blue-50 border-blue-200',
    category: ['estilo'],
  },
  {
    value: 'streetwear',
    label: 'Streetwear',
    color: 'text-gray-700',
    backgroundColor: 'bg-gray-50 border-gray-200',
    category: ['estilo'],
  },
  {
    value: 'alfaiataria',
    label: 'Alfaiataria',
    color: 'text-slate-700',
    backgroundColor: 'bg-slate-50 border-slate-200',
    category: ['estilo'],
  },
  {
    value: 'praia',
    label: 'Praia',
    color: 'text-cyan-700',
    backgroundColor: 'bg-cyan-50 border-cyan-200',
    category: ['estilo'],
  },
  {
    value: 'minimalista',
    label: 'Minimalista',
    color: 'text-gray-700',
    backgroundColor: 'bg-gray-50 border-gray-200',
    category: ['estilo'],
  },
  {
    value: 'surf-skate',
    label: 'Surf/Skate',
    color: 'text-blue-700',
    backgroundColor: 'bg-blue-50 border-blue-200',
    category: ['estilo'],
  },
  {
    value: 'esportivo',
    label: 'Esportivo',
    color: 'text-orange-700',
    backgroundColor: 'bg-orange-50 border-orange-200',
    category: ['estilo'],
  },
  {
    value: 'festa',
    label: 'Festa',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['estilo'],
  },
  {
    value: 'vintage',
    label: 'Vintage',
    color: 'text-amber-700',
    backgroundColor: 'bg-amber-50 border-amber-200',
    category: ['estilo'],
  },
  {
    value: 'fantasia',
    label: 'Fantasia',
    color: 'text-purple-700',
    backgroundColor: 'bg-purple-50 border-purple-200',
    category: ['estilo'],
  },
  {
    value: 'acessorios',
    label: 'Acessórios',
    color: 'text-teal-700',
    backgroundColor: 'bg-teal-50 border-teal-200',
    category: ['estilo'],
  },
  {
    value: 'homewear',
    label: 'Homewear',
    color: 'text-indigo-700',
    backgroundColor: 'bg-indigo-50 border-indigo-200',
    category: ['estilo'],
  },
  {
    value: 'intima',
    label: 'Íntima',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['estilo'],
  },
  {
    value: 'sustentavel',
    label: 'Sustentável',
    color: 'text-green-700',
    backgroundColor: 'bg-green-50 border-green-200',
    category: ['estilo'],
  },
  {
    value: 'calcados',
    label: 'Calçados',
    color: 'text-red-700',
    backgroundColor: 'bg-red-50 border-red-200',
    category: ['estilo'],
  },
  {
    value: 'luxo',
    label: 'Luxo',
    color: 'text-yellow-700',
    backgroundColor: 'bg-yellow-50 border-yellow-200',
    category: ['estilo'],
  },
  {
    value: 'infantil',
    label: 'Infantil',
    color: 'text-amber-700',
    backgroundColor: 'bg-amber-50 border-amber-200',
    category: ['estilo'],
  },
  {
    value: 'criativo',
    label: 'Criativo',
    color: 'text-purple-700',
    backgroundColor: 'bg-purple-50 border-purple-200',
    category: ['estilo'],
  },
  {
    value: 'moda-pet',
    label: 'Moda Pet',
    color: 'text-rose-700',
    backgroundColor: 'bg-rose-50 border-rose-200',
    category: ['estilo'],
  },
  {
    value: 'artesanal',
    label: 'Artesanal',
    color: 'text-orange-700',
    backgroundColor: 'bg-orange-50 border-orange-200',
    category: ['estilo'],
  },
];

// Função para obter tag por valor
export const getTagByValue = (value: string): SellerTag | undefined => {
  return SELLER_TAGS.find(tag => tag.value === value);
};

// Função para obter estilo de tag por valor
export const getTagStyle = (value: string): { color: string; backgroundColor: string } => {
  const tag = getTagByValue(value);
  if (tag) {
    return {
      color: tag.color,
      backgroundColor: tag.backgroundColor,
    };
  }
  
  // Fallback para tags não encontradas
  return {
    color: 'text-gray-700',
    backgroundColor: 'bg-gray-50 border-gray-200',
  };
};

// Função para obter todas as tags de uma categoria
export const getTagsByCategory = (category: string): SellerTag[] => {
  return SELLER_TAGS.filter(tag => tag.category.includes(category));
};

// Função para buscar tags por termo
export const searchTags = (query: string): SellerTag[] => {
  const lowerQuery = query.toLowerCase();
  return SELLER_TAGS.filter(tag => 
    tag.value.toLowerCase().includes(lowerQuery) ||
    tag.label.toLowerCase().includes(lowerQuery)
  );
};

