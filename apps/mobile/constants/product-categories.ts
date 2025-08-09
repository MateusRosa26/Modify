export interface ProductMainCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface ProductSubcategory {
  id: string;
  name: string;
  description: string;
  mainCategoryId: string;
}

// Categorias principais (obrigatórias) - mais abrangentes
export const MAIN_CATEGORIES: ProductMainCategory[] = [
  {
    id: 'camisa',
    name: 'Camisa',
    icon: 'shirt-outline',
    description: 'Camisas sociais, casuais, polo, regatas'
  },
  {
    id: 'camiseta',
    name: 'Camiseta',
    icon: 'shirt',
    description: 'Camisetas básicas, estampadas, baby look'
  },
  {
    id: 'vestido',
    name: 'Vestido',
    icon: 'dress-outline',
    description: 'Vestidos casuais, formais, longos, curtos'
  },
  {
    id: 'calca',
    name: 'Calça',
    icon: 'pants-outline',
    description: 'Calças sociais, jeans, leggings, shorts'
  },
  {
    id: 'saia',
    name: 'Saia',
    icon: 'skirt-outline',
    description: 'Saias curtas, longas, midi, plissadas'
  },
  {
    id: 'jaqueta',
    name: 'Jaqueta',
    icon: 'jacket-outline',
    description: 'Casacos, blazers, cardigãs, moletons'
  },
  {
    id: 'blusa',
    name: 'Blusa',
    icon: 'top-outline',
    description: 'Blusas femininas, tops, regatas'
  },
  {
    id: 'bolsa',
    name: 'Bolsa',
    icon: 'accessories-outline',
    description: 'Bolsas de mão, mochilas, carteiras'
  },
  {
    id: 'sapato',
    name: 'Sapato',
    icon: 'shoes-outline',
    description: 'Tênis, sandálias, sapatos sociais, botas'
  },
  {
    id: 'bone',
    name: 'Boné',
    icon: 'hat-outline',
    description: 'Bonés, chapéus, gorros'
  },
  {
    id: 'lingerie',
    name: 'Lingerie',
    icon: 'underwear-outline',
    description: 'Sutiãs, calcinhas, conjuntos íntimos'
  },
  {
    id: 'pijama',
    name: 'Pijama',
    icon: 'moon-outline',
    description: 'Pijamas, camisolas, roupões'
  },
  {
    id: 'meia',
    name: 'Meia',
    icon: 'footsteps',
    description: 'Meias femininas e masculinas'
  },
  {
    id: 'joia',
    name: 'Joia',
    icon: 'diamond-outline',
    description: 'Colares, brincos, pulseiras, anéis'
  }
];

// Subcategorias (opcionais) - mais específicas
export const SUBCATEGORIES: ProductSubcategory[] = [
  // Camisas
  { id: 'camisa-social', name: 'Camisa Social', description: 'Camisas formais para trabalho', mainCategoryId: 'camisa' },
  { id: 'camisa-casual', name: 'Camisa Casual', description: 'Camisas informais do dia a dia', mainCategoryId: 'camisa' },
  { id: 'camisa-linho', name: 'Camisa de Linho', description: 'Camisas de linho para verão', mainCategoryId: 'camisa' },
  { id: 'camisa-polo', name: 'Camisa Polo', description: 'Camisas polo esportivas', mainCategoryId: 'camisa' },
  
  // Camisetas
  { id: 'camiseta-basica', name: 'Camiseta Básica', description: 'Camisetas lisas básicas', mainCategoryId: 'camiseta' },
  { id: 'camiseta-estampada', name: 'Camiseta Estampada', description: 'Camisetas com estampas', mainCategoryId: 'camiseta' },
  { id: 'baby-look', name: 'Baby Look', description: 'Camisetas femininas ajustadas', mainCategoryId: 'camiseta' },
  { id: 'regata', name: 'Regata', description: 'Camisetas sem manga', mainCategoryId: 'camiseta' },
  
  // Vestidos
  { id: 'vestido-curto', name: 'Vestido Curto', description: 'Vestidos acima do joelho', mainCategoryId: 'vestido' },
  { id: 'vestido-longo', name: 'Vestido Longo', description: 'Vestidos até o tornozelo', mainCategoryId: 'vestido' },
  { id: 'vestido-midi', name: 'Vestido Midi', description: 'Vestidos na altura do joelho', mainCategoryId: 'vestido' },
  { id: 'vestido-festa', name: 'Vestido de Festa', description: 'Vestidos para ocasiões especiais', mainCategoryId: 'vestido' },
  
  // Calças
  { id: 'calca-jeans', name: 'Calça Jeans', description: 'Calças de denim', mainCategoryId: 'calca' },
  { id: 'calca-social', name: 'Calça Social', description: 'Calças formais para trabalho', mainCategoryId: 'calca' },
  { id: 'legging', name: 'Legging', description: 'Calças justas elásticas', mainCategoryId: 'calca' },
  { id: 'shorts', name: 'Shorts', description: 'Calças curtas', mainCategoryId: 'calca' },
  
  // Saias
  { id: 'saia-curta', name: 'Saia Curta', description: 'Saias acima do joelho', mainCategoryId: 'saia' },
  { id: 'saia-longa', name: 'Saia Longa', description: 'Saias até o tornozelo', mainCategoryId: 'saia' },
  { id: 'saia-midi', name: 'Saia Midi', description: 'Saias na altura do joelho', mainCategoryId: 'saia' },
  { id: 'saia-plissada', name: 'Saia Plissada', description: 'Saias com pregas', mainCategoryId: 'saia' },
  
  // Jaquetas
  { id: 'blazer', name: 'Blazer', description: 'Casacos formais', mainCategoryId: 'jaqueta' },
  { id: 'cardiga', name: 'Cardigã', description: 'Casacos de tricô', mainCategoryId: 'jaqueta' },
  { id: 'moletom', name: 'Moletom', description: 'Casacos casuais com capuz', mainCategoryId: 'jaqueta' },
  { id: 'jaqueta-jeans', name: 'Jaqueta Jeans', description: 'Jaquetas de denim', mainCategoryId: 'jaqueta' },
  
  // Blusas
  { id: 'blusa-social', name: 'Blusa Social', description: 'Blusas formais femininas', mainCategoryId: 'blusa' },
  { id: 'blusa-casual', name: 'Blusa Casual', description: 'Blusas informais femininas', mainCategoryId: 'blusa' },
  { id: 'top', name: 'Top', description: 'Blusas curtas femininas', mainCategoryId: 'blusa' },
  { id: 'cropped', name: 'Cropped', description: 'Blusas curtinhas femininas', mainCategoryId: 'blusa' },
  
  // Bolsas
  { id: 'bolsa-mao', name: 'Bolsa de Mão', description: 'Bolsas pequenas de mão', mainCategoryId: 'bolsa' },
  { id: 'mochila', name: 'Mochila', description: 'Bolsas para as costas', mainCategoryId: 'bolsa' },
  { id: 'carteira', name: 'Carteira', description: 'Carteiras e porta-documentos', mainCategoryId: 'bolsa' },
  { id: 'bolsa-tiracolo', name: 'Bolsa Tiracolo', description: 'Bolsas para usar no ombro', mainCategoryId: 'bolsa' },
  
  // Sapatos
  { id: 'tenis', name: 'Tênis', description: 'Calçados esportivos', mainCategoryId: 'sapato' },
  { id: 'sandalia', name: 'Sandália', description: 'Calçados abertos', mainCategoryId: 'sapato' },
  { id: 'sapato-social', name: 'Sapato Social', description: 'Calçados formais', mainCategoryId: 'sapato' },
  { id: 'bota', name: 'Bota', description: 'Calçados que cobrem o tornozelo', mainCategoryId: 'sapato' },
  
  // Bonés
  { id: 'bone-aba-reta', name: 'Boné Aba Reta', description: 'Bonés com aba reta', mainCategoryId: 'bone' },
  { id: 'bone-aba-curva', name: 'Boné Aba Curva', description: 'Bonés com aba curva', mainCategoryId: 'bone' },
  { id: 'chapeu', name: 'Chapéu', description: 'Chapéus de aba larga', mainCategoryId: 'bone' },
  { id: 'gorro', name: 'Gorro', description: 'Gorros de lã', mainCategoryId: 'bone' },
  
  // Lingerie
  { id: 'sutia', name: 'Sutiã', description: 'Sutiãs diversos', mainCategoryId: 'lingerie' },
  { id: 'calcinha', name: 'Calcinha', description: 'Calcinhas diversas', mainCategoryId: 'lingerie' },
  { id: 'conjunto-intimo', name: 'Conjunto Íntimo', description: 'Conjuntos de lingerie', mainCategoryId: 'lingerie' },
  
  // Pijamas
  { id: 'pijama-feminino', name: 'Pijama Feminino', description: 'Pijamas para mulheres', mainCategoryId: 'pijama' },
  { id: 'pijama-masculino', name: 'Pijama Masculino', description: 'Pijamas para homens', mainCategoryId: 'pijama' },
  { id: 'camisola', name: 'Camisola', description: 'Camisolas femininas', mainCategoryId: 'pijama' },
  { id: 'roupao', name: 'Roupão', description: 'Roupões de banho', mainCategoryId: 'pijama' },
  
  // Meias
  { id: 'meia-social', name: 'Meia Social', description: 'Meias formais', mainCategoryId: 'meia' },
  { id: 'meia-esportiva', name: 'Meia Esportiva', description: 'Meias para esporte', mainCategoryId: 'meia' },
  { id: 'meia-casual', name: 'Meia Casual', description: 'Meias do dia a dia', mainCategoryId: 'meia' },
  
  // Joias
  { id: 'colar', name: 'Colar', description: 'Colares diversos', mainCategoryId: 'joia' },
  { id: 'brinco', name: 'Brinco', description: 'Brincos diversos', mainCategoryId: 'joia' },
  { id: 'pulseira', name: 'Pulseira', description: 'Pulseiras diversas', mainCategoryId: 'joia' },
  { id: 'anel', name: 'Anel', description: 'Anéis diversos', mainCategoryId: 'joia' },
];

// Funções auxiliares
export const getMainCategoryById = (id: string): ProductMainCategory | undefined => {
  return MAIN_CATEGORIES.find(category => category.id === id);
};

export const getSubcategoriesByMainCategory = (mainCategoryId: string): ProductSubcategory[] => {
  return SUBCATEGORIES.filter(sub => sub.mainCategoryId === mainCategoryId);
};

export const getSubcategoryById = (id: string): ProductSubcategory | undefined => {
  return SUBCATEGORIES.find(sub => sub.id === id);
};

export const searchMainCategories = (query: string): ProductMainCategory[] => {
  const lowerQuery = query.toLowerCase();
  return MAIN_CATEGORIES.filter(category => 
    category.name.toLowerCase().includes(lowerQuery) ||
    category.description.toLowerCase().includes(lowerQuery)
  );
};

export const searchSubcategories = (query: string, mainCategoryId?: string): ProductSubcategory[] => {
  const lowerQuery = query.toLowerCase();
  let subcategories = SUBCATEGORIES;
  
  if (mainCategoryId) {
    subcategories = subcategories.filter(sub => sub.mainCategoryId === mainCategoryId);
  }
  
  return subcategories.filter(sub => 
    sub.name.toLowerCase().includes(lowerQuery) ||
    sub.description.toLowerCase().includes(lowerQuery)
  );
};