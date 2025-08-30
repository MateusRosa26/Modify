export interface SellerTag {
  value: string;
  label: string;
  color: string;
  backgroundColor: string;
  category: string[];
}

export const SELLER_TAGS: SellerTag[] = [
  // Tags Sustentáveis
  {
    value: 'sustentável',
    label: 'Sustentável',
    color: 'text-green-700',
    backgroundColor: 'bg-green-50 border-green-200',
    category: ['sustentavel'],
  },
  {
    value: 'eco-friendly',
    label: 'Eco-friendly',
    color: 'text-green-700',
    backgroundColor: 'bg-green-50 border-green-200',
    category: ['sustentavel'],
  },
  {
    value: 'upcycling',
    label: 'Upcycling',
    color: 'text-green-700',
    backgroundColor: 'bg-green-50 border-green-200',
    category: ['sustentavel'],
  },
  {
    value: 'orgânico',
    label: 'Orgânico',
    color: 'text-green-700',
    backgroundColor: 'bg-green-50 border-green-200',
    category: ['sustentavel'],
  },
  {
    value: 'zero waste',
    label: 'Zero Waste',
    color: 'text-green-700',
    backgroundColor: 'bg-green-50 border-green-200',
    category: ['sustentavel'],
  },
  {
    value: 'consciente',
    label: 'Consciente',
    color: 'text-green-700',
    backgroundColor: 'bg-green-50 border-green-200',
    category: ['sustentavel'],
  },

  // Tags Premium/Luxo
  {
    value: 'luxo',
    label: 'Luxo',
    color: 'text-purple-700',
    backgroundColor: 'bg-purple-50 border-purple-200',
    category: ['premium', 'exclusivo'],
  },
  {
    value: 'premium',
    label: 'Premium',
    color: 'text-purple-700',
    backgroundColor: 'bg-purple-50 border-purple-200',
    category: ['premium'],
  },
  {
    value: 'sofisticado',
    label: 'Sofisticado',
    color: 'text-purple-700',
    backgroundColor: 'bg-purple-50 border-purple-200',
    category: ['premium'],
  },
  {
    value: 'alta costura',
    label: 'Alta Costura',
    color: 'text-purple-700',
    backgroundColor: 'bg-purple-50 border-purple-200',
    category: ['premium', 'exclusivo'],
  },
  {
    value: 'elegante',
    label: 'Elegante',
    color: 'text-purple-700',
    backgroundColor: 'bg-purple-50 border-purple-200',
    category: ['premium', 'formal'],
  },

  // Tags Exclusivas/Artesanais
  {
    value: 'exclusivo',
    label: 'Exclusivo',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['exclusivo'],
  },
  {
    value: 'artesanal',
    label: 'Artesanal',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['exclusivo', 'sustentavel'],
  },
  {
    value: 'sob medida',
    label: 'Sob Medida',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['exclusivo'],
  },
  {
    value: 'peças únicas',
    label: 'Peças Únicas',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['exclusivo'],
  },
  {
    value: 'custom',
    label: 'Custom',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['exclusivo'],
  },
  {
    value: 'criativo',
    label: 'Criativo',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['exclusivo'],
  },
  {
    value: 'experimental',
    label: 'Experimental',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['exclusivo'],
  },
  {
    value: 'inovador',
    label: 'Inovador',
    color: 'text-pink-700',
    backgroundColor: 'bg-pink-50 border-pink-200',
    category: ['exclusivo'],
  },

  // Tags Casuais
  {
    value: 'casual',
    label: 'Casual',
    color: 'text-blue-700',
    backgroundColor: 'bg-blue-50 border-blue-200',
    category: ['casual'],
  },
  {
    value: 'jovem',
    label: 'Jovem',
    color: 'text-blue-700',
    backgroundColor: 'bg-blue-50 border-blue-200',
    category: ['casual', 'streetwear'],
  },
  {
    value: 'tendências',
    label: 'Tendências',
    color: 'text-blue-700',
    backgroundColor: 'bg-blue-50 border-blue-200',
    category: ['casual', 'streetwear'],
  },
  {
    value: 'contemporâneo',
    label: 'Contemporâneo',
    color: 'text-blue-700',
    backgroundColor: 'bg-blue-50 border-blue-200',
    category: ['casual'],
  },
  {
    value: 'acessível',
    label: 'Acessível',
    color: 'text-blue-700',
    backgroundColor: 'bg-blue-50 border-blue-200',
    category: ['casual'],
  },

  // Tags Vintage
  {
    value: 'vintage',
    label: 'Vintage',
    color: 'text-amber-700',
    backgroundColor: 'bg-amber-50 border-amber-200',
    category: ['vintage'],
  },
  {
    value: 'retrô',
    label: 'Retrô',
    color: 'text-amber-700',
    backgroundColor: 'bg-amber-50 border-amber-200',
    category: ['vintage'],
  },
  {
    value: 'clássico',
    label: 'Clássico',
    color: 'text-amber-700',
    backgroundColor: 'bg-amber-50 border-amber-200',
    category: ['vintage', 'premium'],
  },
  {
    value: 'timeless',
    label: 'Timeless',
    color: 'text-amber-700',
    backgroundColor: 'bg-amber-50 border-amber-200',
    category: ['vintage'],
  },

  // Tags Streetwear
  {
    value: 'streetwear',
    label: 'Streetwear',
    color: 'text-gray-700',
    backgroundColor: 'bg-gray-50 border-gray-200',
    category: ['streetwear'],
  },
  {
    value: 'urbano',
    label: 'Urbano',
    color: 'text-gray-700',
    backgroundColor: 'bg-gray-50 border-gray-200',
    category: ['streetwear'],
  },

  // Tags Formais
  {
    value: 'formal',
    label: 'Formal',
    color: 'text-slate-700',
    backgroundColor: 'bg-slate-50 border-slate-200',
    category: ['formal'],
  },
  {
    value: 'business',
    label: 'Business',
    color: 'text-slate-700',
    backgroundColor: 'bg-slate-50 border-slate-200',
    category: ['formal'],
  },
  {
    value: 'profissional',
    label: 'Profissional',
    color: 'text-slate-700',
    backgroundColor: 'bg-slate-50 border-slate-200',
    category: ['formal'],
  },

  // Tags Esportivas
  {
    value: 'esportivo',
    label: 'Esportivo',
    color: 'text-orange-700',
    backgroundColor: 'bg-orange-50 border-orange-200',
    category: ['esportivo'],
  },
  {
    value: 'fitness',
    label: 'Fitness',
    color: 'text-orange-700',
    backgroundColor: 'bg-orange-50 border-orange-200',
    category: ['esportivo'],
  },
  {
    value: 'confortável',
    label: 'Confortável',
    color: 'text-orange-700',
    backgroundColor: 'bg-orange-50 border-orange-200',
    category: ['esportivo', 'casual'],
  },
  {
    value: 'funcional',
    label: 'Funcional',
    color: 'text-orange-700',
    backgroundColor: 'bg-orange-50 border-orange-200',
    category: ['esportivo'],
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

