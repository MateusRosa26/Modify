import { CategoryItem, ProductTypeItem } from '../types/search';

export const CATEGORIES: CategoryItem[] = [
  {
    label: 'Feminino',
    value: 'feminino',
    icon: 'venus',
    iconLib: 'fa'
  },
  {
    label: 'Masculino',
    value: 'masculino',
    icon: 'mars',
    iconLib: 'fa'
  },
  {
    label: 'Sob Medida',
    value: 'sob-medida',
    icon: 'tape-measure',
    iconLib: 'mci'
  },
  {
    label: 'Customização',
    value: 'customizacao',
    icon: 'brush',
    iconLib: 'fa'
  },
  {
    label: 'Upcycling',
    value: 'upcycling',
    icon: 'recycle',
    iconLib: 'fa'
  }
];

export const PRODUCT_TYPES: ProductTypeItem[] = [
  {
    label: 'Vestidos',
    value: 'vestidos',
    category: ['feminino', 'sob-medida', 'customizacao', 'upcycling']
  },
  {
    label: 'Calças',
    value: 'calcas',
    category: ['feminino', 'masculino', 'sob-medida', 'customizacao', 'upcycling']
  },
  {
    label: 'Camisetas',
    value: 'camisetas',
    category: ['feminino', 'masculino', 'sob-medida', 'customizacao', 'upcycling']
  },
  {
    label: 'Blusas',
    value: 'blusas',
    category: ['feminino', 'sob-medida', 'customizacao', 'upcycling']
  },
  {
    label: 'Casacos',
    value: 'casacos',
    category: ['feminino', 'masculino', 'sob-medida', 'customizacao', 'upcycling']
  },
  {
    label: 'Saias',
    value: 'saias',
    category: ['feminino', 'sob-medida', 'customizacao', 'upcycling']
  },
  {
    label: 'Bolsas',
    value: 'bolsas',
    category: ['feminino', 'masculino', 'customizacao', 'upcycling']
  },
  {
    label: 'Sapatos',
    value: 'sapatos',
    category: ['feminino', 'masculino', 'customizacao', 'upcycling']
  },
  {
    label: 'Acessórios',
    value: 'acessorios',
    category: ['feminino', 'masculino', 'customizacao', 'upcycling']
  },
  {
    label: 'Íntimos',
    value: 'intimos',
    category: ['feminino', 'masculino', 'sob-medida']
  },
  {
    label: 'Jaquetas',
    value: 'jaquetas',
    category: ['feminino', 'masculino', 'sob-medida', 'customizacao', 'upcycling']
  }
]; 