// =====================================================
// PASSO 3: SELEÇÃO DE SUBCATEGORIA
// =====================================================

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Image, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepProps } from '../../../types/product-wizard';
import { supabase } from '../../../lib/supabase';

interface Subcategory {
  id: string;
  name: string;
  gender: string;
  description?: string;
  category_id: string;
}

export function SubcategoryStep({ data, onUpdate, onNext, errors }: StepProps) {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const prevCategoryRef = useRef<string | null>(data.categoryId);

  // Mapeamento para mock quando API falha ou categoryId é mock
  const SUBCATEGORY_ORDER_MAP: Record<string, string[]> = {
    'Camisetas e Tops': ['Camiseta', 'Manga Longa', 'Regata', 'Polo', 'Top', 'Cropped', 'Body', 'Outro'],
    'Blusas e Camisas': ['Camisa Social', 'Camisa Casual', 'Camisa de Time', 'Blusa', 'Outro'],
    'Casacos e Jaquetas': ['Moletom', 'Jaqueta', 'Jaqueta Bomber', 'Jaqueta Puffer', 'Paleto e Blazer', 'Colete', 'Sueter', 'Outro'],
    'Calças': ['Jeans', 'Sarja', 'Social', 'Jogger', 'Moletom', 'Cargo', 'Legging', 'Pantalona', 'Outro'],
    'Shorts e Bermudas': ['Jeans', 'Sarja', 'Moletom', 'Esportivo', 'Praia', 'Cargo', 'Outro'],
    'Calçados': ['Tenis', 'Sapato Social', 'Sapatenis', 'Mocassim', 'Scarpin', 'Sandalia Salto', 'Bota', 'Chinelo', 'Outro'],
    'Saias': ['Saia Curta', 'Saia Midi', 'Saia Longa', 'Saia Lapis', 'Saia Plissada', 'Saia Jeans', 'Outro'],
    'Vestidos': ['Vestido Curto', 'Vestido Midi', 'Vestido Longo', 'Vestido Transpassado', 'Vestido Festa', 'Outro'],
    'Macacões': ['Macacao', 'Macaquinho', 'Jardineira', 'Outro'],
    'Praia': ['Biquini (conjunto)', 'Maio', 'Sunga', 'Saida de Praia', 'Outro'],
    'Bolsas e Acessórios': ['Bolsa', 'Mochila', 'Carteira', 'Relogio', 'Cinto', 'Outro'],
    'Íntima e Homewear': ['Sutia', 'Calcinha', 'Cueca', 'Body Intimo', 'Pijama', 'Camisola', 'Robe', 'Outro'],
    'Infantil': ['Body Bebe', 'Conjunto', 'Camiseta', 'Vestido', 'Moletom', 'Calcado', 'Acessorios', 'Outro'],
    'Moda Pet': ['Roupa', 'Fantasia', 'Capa de Chuva', 'Bandana e Laço', 'Outro'],
  };

  const getMockSubcategories = (categoryName: string): Subcategory[] => {
    const names = SUBCATEGORY_ORDER_MAP[categoryName] ?? SUBCATEGORY_ORDER_MAP['Camisetas e Tops']!;
    return names.map((name, i) => ({
      id: `mock-sub-${i}`,
      name,
      gender: data.gender || 'UNISEX',
      category_id: data.categoryId || '',
    }));
  };

  // Limpar subcategoria selecionada quando categoria mudar
  useEffect(() => {
    const categoryChanged = prevCategoryRef.current !== data.categoryId;
    
    if (categoryChanged && data.subcategoryId) {
      onUpdate({ subcategoryId: null, subcategoryName: null });
    }
    
    // Atualizar ref
    prevCategoryRef.current = data.categoryId;
  }, [data.categoryId, data.subcategoryId, onUpdate]);

  // Carregar subcategorias filtradas por categoria e gênero
  useEffect(() => {
    const loadSubcategories = async () => {
      if (!data.categoryId) {
        // Fallback para visualizar layout
        const catName = data.categoryName || 'Camisetas e Tops';
        setSubcategories(getMockSubcategories(catName));
        setError(null);
        setLoading(false);
        return;
      }

      // Quando categoryId é mock (ex: mock-0), usar dados mock - evita erro 22P02 no Supabase
      const isMockCategory = String(data.categoryId).startsWith('mock-');
      if (isMockCategory) {
        const catName = data.categoryName || 'Camisetas e Tops';
        setSubcategories(getMockSubcategories(catName));
        setError(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Lógica ajustada:
        // - FEMININO = feminino + unisex
        // - MASCULINO = masculino + unisex
        // - UNISEX = TODAS as subcategorias da categoria (não filtrar por gênero)
        let query = supabase
          .from('product_subcategories')
          .select('id, name, gender, description, category_id')
          .eq('category_id', data.categoryId)
          .eq('is_active', true);

        if (data.gender === 'UNISEX') {
          // Quando UNISEX, buscar TODAS as subcategorias da categoria (sem filtro de gênero)
          // Não aplicar filtro .in('gender', ...)
        } else if (data.gender === 'FEMININO') {
          query = query.in('gender', ['FEMININO', 'UNISEX']);
        } else if (data.gender === 'MASCULINO') {
          query = query.in('gender', ['MASCULINO', 'UNISEX']);
        } else {
          query = query.in('gender', [data.gender, 'UNISEX']);
        }

        const { data: subcategoriesData, error: subcategoriesError } = await query;

        if (subcategoriesError) {
          throw subcategoriesError;
        }

        // Mapeamento de categorias para subcategorias ordenadas
        const subcategoryOrderMap: Record<string, string[]> = {
          'Camisetas e Tops': [
            'Camiseta',
            'Manga Longa',
            'Regata',
            'Polo',
            'Top',
            'Cropped',
            'Body',
            'Outro'
          ],
          'Blusas e Camisas': [
            'Camisa Social',
            'Camisa Casual',
            'Camisa de Time',
            'Blusa',
            'Outro'
          ],
          'Casacos e Jaquetas': [
            'Moletom',
            'Jaqueta',
            'Jaqueta Bomber',
            'Jaqueta Puffer',
            'Paleto e Blazer',
            'Colete',
            'Sueter',
            'Casacos Tecnicos',
            'Fleece',
            'Segunda Pele',
            'Outro'
          ],
          'Calças': [
            'Jeans',
            'Sarja',
            'Social',
            'Jogger',
            'Moletom',
            'Cargo',
            'Legging',
            'Pantalona',
            'Outro'
          ],
          'Shorts e Bermudas': [
            'Jeans',
            'Sarja',
            'Moletom',
            'Esportivo',
            'Praia',
            'Cargo',
            'Outro'
          ],
          'Calçados': [
            'Tenis',
            'Sapato Social',
            'Sapatenis',
            'Mocassim',
            'Scarpin',
            'Sandalia Salto',
            'Sandalia Rasteira',
            'Bota',
            'Chinelo',
            'Papete',
            'Outro'
          ],
          'Saias': [
            'Saia Curta',
            'Saia Midi',
            'Saia Longa',
            'Saia Lapis',
            'Saia Plissada',
            'Saia Jeans',
            'Outro'
          ],
          'Vestidos': [
            'Vestido Curto',
            'Vestido Midi',
            'Vestido Longo',
            'Vestido Transpassado',
            'Vestido Festa',
            'Outro'
          ],
          'Macacões': [
            'Macacao',
            'Macaquinho',
            'Jardineira',
            'Outro'
          ],
          'Praia': [
            'Biquini (conjunto)',
            'Maio',
            'Sunga',
            'Saida de Praia',
            'Outro'
          ],
          'Bolsas e Acessórios': [
            'Bolsa',
            'Mochila',
            'Carteira',
            'Relogio',
            'Cinto',
            'Bone',
            'Chapeu e Gorro',
            'Cachecol',
            'Luva',
            'Oculos',
            'Joias',
            'Bijuterias',
            'Gravata',
            'Outro'
          ],
          'Íntima e Homewear': [
            'Sutia',
            'Calcinha',
            'Cueca',
            'Body Intimo',
            'Pijama',
            'Camisola',
            'Robe',
            'Meia Calca',
            'Pantufa',
            'Meias',
            'Outro'
          ],
          'Infantil': [
            'Body Bebe',
            'Conjunto',
            'Camiseta',
            'Vestido',
            'Moletom',
            'Calcado',
            'Acessorios',
            'Outro'
          ],
          'Moda Pet': [
            'Roupa',
            'Fantasia',
            'Capa de Chuva',
            'Bandana e Laço',
            'Acessorios Pet',
            'Botinha',
            'Outro'
          ]
        };

        // Função para normalizar nomes (remover acentos, converter para lowercase)
        const normalizeName = (name: string): string => {
          return name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();
        };

        // Função para encontrar correspondência entre nome da subcategoria e ordem
        const findOrderIndex = (subcategoryName: string, categoryName: string | null): number => {
          const categoryKey = categoryName || data.categoryName || '';
          const orderList = subcategoryOrderMap[categoryKey] || [];
          
          const normalizedSubcategory = normalizeName(subcategoryName);
          
          for (let i = 0; i < orderList.length; i++) {
            const orderItem = orderList[i];
            const normalizedOrder = normalizeName(orderItem);
            
            // Correspondência exata
            if (normalizedSubcategory === normalizedOrder) {
              return i;
            }
            
            // Correspondência parcial (subcategoria contém item da ordem ou vice-versa)
            if (normalizedSubcategory.includes(normalizedOrder) || normalizedOrder.includes(normalizedSubcategory)) {
              return i;
            }
          }
          
          return Infinity; // Se não encontrar, coloca no final
        };

        // Ordenar subcategorias
        const sortedSubcategories = (subcategoriesData || []).sort((a, b) => {
          const categoryName = data.categoryName || '';
          const indexA = findOrderIndex(a.name, categoryName);
          const indexB = findOrderIndex(b.name, categoryName);

          // Se ambas estão na lista de ordem, ordenar por índice
          if (indexA !== Infinity && indexB !== Infinity) {
            return indexA - indexB;
          }
          // Se apenas A está na lista, A vem primeiro
          if (indexA !== Infinity) {
            return -1;
          }
          // Se apenas B está na lista, B vem primeiro
          if (indexB !== Infinity) {
            return 1;
          }
          // Se nenhuma está na lista, manter ordem alfabética
          return a.name.localeCompare(b.name);
        });

        setSubcategories(sortedSubcategories);
      } catch (err) {
        console.error('Erro ao carregar subcategorias:', err);
        // Fallback: usar mock para visualizar layout
        const catName = data.categoryName || 'Camisetas e Tops';
        setSubcategories(getMockSubcategories(catName));
        setError(null);
      } finally {
        setLoading(false);
      }
    };

    loadSubcategories();
  }, [data.categoryId, data.categoryName, data.gender, retryKey]);

  const handleSubcategorySelect = (subcategory: Subcategory) => {
    onUpdate({
      subcategoryId: subcategory.id,
      subcategoryName: subcategory.name,
    });
  };

  const canGoNext = data.subcategoryId && data.subcategoryName;

  // Helper para obter a imagem da subcategoria
  const getSubcategoryImage = (subcategoryName: string, categoryName: string): ImageSourcePropType | null => {
    try {
    const normalizedCategoryName = categoryName?.toLowerCase().trim() || data.categoryName?.toLowerCase().trim() || '';
    const normalizedSubcategoryName = subcategoryName.trim();
    const lowerSubcategoryName = normalizedSubcategoryName.toLowerCase();

    // Verificar se é "Outros" - aplica para todas as categorias
    if (lowerSubcategoryName === 'outro' || lowerSubcategoryName === 'outros') {
      try {
        return require('../../../assets/Icons/SubCategorias/Outros.webp');
      } catch (error) {
        return null;
      }
    }

    // Verificar se é categoria de Vestidos
    const isVestidoCategory = 
      normalizedCategoryName === 'vestido' || 
      normalizedCategoryName.includes('vestido') ||
      data.categoryId === 'vestido';

    if (isVestidoCategory) {
      // Carregar imagens de vestidos
      const vestidoFesta = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido de festa.webp');
      const vestidoLongo = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido longo.webp');
      const vestidoMidi = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido mid.webp');
      const vestidoCurto = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido curto.webp');
      const vestidoTranspassado = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido transpassado.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Vestido de Festa': vestidoFesta,
        'Vestido Festa': vestidoFesta,
        'vestido de festa': vestidoFesta,
        'vestido festa': vestidoFesta,
        'Vestido Longo': vestidoLongo,
        'vestido longo': vestidoLongo,
        'Vestido Midi': vestidoMidi,
        'Vestido Mid': vestidoMidi,
        'vestido midi': vestidoMidi,
        'vestido mid': vestidoMidi,
        'Vestido Curto': vestidoCurto,
        'vestido curto': vestidoCurto,
        'Vestido Transpassado': vestidoTranspassado,
        'vestido transpassado': vestidoTranspassado,
      };

      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      if (lowerSubcategoryName.includes('festa')) return vestidoFesta;
      if (lowerSubcategoryName.includes('longo')) return vestidoLongo;
      if (lowerSubcategoryName.includes('midi') || lowerSubcategoryName.includes('mid')) return vestidoMidi;
      if (lowerSubcategoryName.includes('curto')) return vestidoCurto;
      if (lowerSubcategoryName.includes('transpassado')) return vestidoTranspassado;

      return null;
    }

    // Verificar se é categoria de Blusas e Camisas
    const isBlusasCamisasCategory = 
      normalizedCategoryName === 'blusas e camisas' || 
      normalizedCategoryName.includes('blusas') ||
      normalizedCategoryName.includes('camisas') ||
      data.categoryName?.toLowerCase().includes('blusas') ||
      data.categoryName?.toLowerCase().includes('camisas');

    if (isBlusasCamisasCategory) {
      // Carregar imagens de Blusas e Camisas
      const blusaFeminina = require('../../../assets/Icons/SubCategorias/Blusas e Camisas/Blusa feminina.webp');
      const camisaCasual = require('../../../assets/Icons/SubCategorias/Blusas e Camisas/Camisa casual.webp');
      const camisaDeTime = require('../../../assets/Icons/SubCategorias/Blusas e Camisas/Camisa de time.webp');
      const camisaSocial = require('../../../assets/Icons/SubCategorias/Blusas e Camisas/Camisa social.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Blusa': blusaFeminina,
        'Blusa feminina': blusaFeminina,
        'blusa': blusaFeminina,
        'blusa feminina': blusaFeminina,
        'Camisa Casual': camisaCasual,
        'Camisa casual': camisaCasual,
        'camisa casual': camisaCasual,
        'Camisa de Time': camisaDeTime,
        'Camisa de time': camisaDeTime,
        'camisa de time': camisaDeTime,
        'Camisa Social': camisaSocial,
        'Camisa social': camisaSocial,
        'camisa social': camisaSocial,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('blusa')) {
        return blusaFeminina;
      }
      if (lowerSubcategoryName.includes('casual')) {
        return camisaCasual;
      }
      if (lowerSubcategoryName.includes('time')) {
        return camisaDeTime;
      }
      if (lowerSubcategoryName.includes('social')) {
        return camisaSocial;
      }

      return null;
    }

    // Verificar se é categoria de Camisetas e Tops
    const isCamisetasTopsCategory = 
      normalizedCategoryName === 'camisetas e tops' || 
      normalizedCategoryName === 'camisetas e tops' ||
      normalizedCategoryName.includes('camisetas') ||
      normalizedCategoryName.includes('tops') ||
      data.categoryName?.toLowerCase().includes('camisetas') ||
      data.categoryName?.toLowerCase().includes('tops');

    if (isCamisetasTopsCategory) {
      // Carregar imagens de Camisetas e Tops
      const body = require('../../../assets/Icons/SubCategorias/Camisetas e Tops/Body.webp');
      const cropped = require('../../../assets/Icons/SubCategorias/Camisetas e Tops/Cropped.webp');
      const mangaLonga = require('../../../assets/Icons/SubCategorias/Camisetas e Tops/Manga longa.webp');
      const outrasCamisetasTops = require('../../../assets/Icons/SubCategorias/Camisetas e Tops/Outras Camisetas e tops.webp');
      const polo = require('../../../assets/Icons/SubCategorias/Camisetas e Tops/Polo.webp');
      const regata = require('../../../assets/Icons/SubCategorias/Camisetas e Tops/regata.webp');
      const topFeminino = require('../../../assets/Icons/SubCategorias/Camisetas e Tops/Top feminino.webp');
      const tshirt = require('../../../assets/Icons/SubCategorias/Camisetas e Tops/tshirt.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Body': body,
        'body': body,
        'Cropped': cropped,
        'cropped': cropped,
        'Manga Longa': mangaLonga,
        'Manga longa': mangaLonga,
        'manga longa': mangaLonga,
        'Outras Camisetas e Tops': outrasCamisetasTops,
        'Outras camisetas e tops': outrasCamisetasTops,
        'outras camisetas e tops': outrasCamisetasTops,
        'Polo': polo,
        'polo': polo,
        'Regata': regata,
        'regata': regata,
        'Top Feminino': topFeminino,
        'Top feminino': topFeminino,
        'top feminino': topFeminino,
        'Top': topFeminino,
        'top': topFeminino,
        'Camiseta': tshirt,
        'camiseta': tshirt,
        'T-Shirt': tshirt,
        'T-shirt': tshirt,
        't-shirt': tshirt,
        'tshirt': tshirt,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('body')) return body;
      if (lowerSubcategoryName.includes('cropped')) return cropped;
      if (lowerSubcategoryName.includes('manga longa') || lowerSubcategoryName.includes('manga longa')) return mangaLonga;
      if (lowerSubcategoryName.includes('outras')) return outrasCamisetasTops;
      if (lowerSubcategoryName.includes('polo')) return polo;
      if (lowerSubcategoryName.includes('regata')) return regata;
      if (lowerSubcategoryName.includes('top')) return topFeminino;
      if (lowerSubcategoryName.includes('camiseta') || lowerSubcategoryName.includes('tshirt') || lowerSubcategoryName.includes('t-shirt')) return tshirt;

      return null;
    }

    // Verificar se é categoria de Casacos e Jaquetas
    const isCasacosJaquetasCategory = 
      normalizedCategoryName === 'casacos e jaquetas' || 
      normalizedCategoryName.includes('casacos') ||
      normalizedCategoryName.includes('jaquetas') ||
      data.categoryName?.toLowerCase().includes('casacos') ||
      data.categoryName?.toLowerCase().includes('jaquetas');

    if (isCasacosJaquetasCategory) {
      // Carregar imagens de Casacos e Jaquetas
      const bomberJacket = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Bomber jacket.webp');
      const casacoMoletom = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Casaco moletom.webp');
      const casacoTecnico = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Casaco tecnico.webp');
      const colete = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Colete.webp');
      const fleece = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/fleece.webp');
      const jaqueta = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Jaqueta.webp');
      const paletoBlazer = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Paleto e blazer.webp');
      const pufferJacket = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Puffer jacket.webp');
      const segundaPele = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Segunda pele.webp');
      const sueter = require('../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Sueter.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Bomber Jacket': bomberJacket,
        'Bomber jacket': bomberJacket,
        'bomber jacket': bomberJacket,
        'Jaqueta Bomber': bomberJacket,
        'jaqueta bomber': bomberJacket,
        'Casaco Moletom': casacoMoletom,
        'Casaco moletom': casacoMoletom,
        'casaco moletom': casacoMoletom,
        'Moletom': casacoMoletom,
        'moletom': casacoMoletom,
        'Casaco Técnico': casacoTecnico,
        'Casaco tecnico': casacoTecnico,
        'casaco tecnico': casacoTecnico,
        'Colete': colete,
        'colete': colete,
        'Fleece': fleece,
        'fleece': fleece,
        'Jaqueta': jaqueta,
        'jaqueta': jaqueta,
        'Paleto e Blazer': paletoBlazer,
        'Paleto e blazer': paletoBlazer,
        'paleto e blazer': paletoBlazer,
        'Paleto': paletoBlazer,
        'paleto': paletoBlazer,
        'Blazer': paletoBlazer,
        'blazer': paletoBlazer,
        'Puffer Jacket': pufferJacket,
        'Puffer jacket': pufferJacket,
        'puffer jacket': pufferJacket,
        'Jaqueta Puffer': pufferJacket,
        'jaqueta puffer': pufferJacket,
        'Segunda Pele': segundaPele,
        'Segunda pele': segundaPele,
        'segunda pele': segundaPele,
        'Suéter': sueter,
        'Sueter': sueter,
        'suéter': sueter,
        'sueter': sueter,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('bomber')) return bomberJacket;
      if (lowerSubcategoryName.includes('moletom') && !lowerSubcategoryName.includes('casaco')) return casacoMoletom;
      if (lowerSubcategoryName.includes('casaco moletom')) return casacoMoletom;
      if (lowerSubcategoryName.includes('técnico') || lowerSubcategoryName.includes('tecnico')) return casacoTecnico;
      if (lowerSubcategoryName.includes('colete')) return colete;
      if (lowerSubcategoryName.includes('fleece')) return fleece;
      if (lowerSubcategoryName.includes('jaqueta') && !lowerSubcategoryName.includes('bomber') && !lowerSubcategoryName.includes('puffer')) return jaqueta;
      if (lowerSubcategoryName.includes('paleto') || lowerSubcategoryName.includes('blazer')) return paletoBlazer;
      if (lowerSubcategoryName.includes('puffer')) return pufferJacket;
      if (lowerSubcategoryName.includes('segunda pele') || lowerSubcategoryName.includes('segunda pele')) return segundaPele;
      if (lowerSubcategoryName.includes('suéter') || lowerSubcategoryName.includes('sueter')) return sueter;

      return null;
    }

    // Verificar se é categoria de Íntima e Homewear
    const isIntimaHomewearCategory = 
      normalizedCategoryName === 'íntima e homewear' || 
      normalizedCategoryName === 'intima e homewear' ||
      normalizedCategoryName.includes('íntima') ||
      normalizedCategoryName.includes('intima') ||
      normalizedCategoryName.includes('homewear') ||
      data.categoryName?.toLowerCase().includes('íntima') ||
      data.categoryName?.toLowerCase().includes('intima') ||
      data.categoryName?.toLowerCase().includes('homewear');

    if (isIntimaHomewearCategory) {
      // Carregar imagens de Íntima e Homewear
      const bodyIntimo = require('../../../assets/Icons/SubCategorias/Intima e Homewear/Body intimo.webp');
      const calcinha = require('../../../assets/Icons/SubCategorias/Intima e Homewear/Calcinha.webp');
      const camisola = require('../../../assets/Icons/SubCategorias/Intima e Homewear/Camisola.webp');
      const cueca = require('../../../assets/Icons/SubCategorias/Intima e Homewear/Cueca.webp');
      const meiaCalca = require('../../../assets/Icons/SubCategorias/Intima e Homewear/Meia calca.webp');
      const meia = require('../../../assets/Icons/SubCategorias/Intima e Homewear/Meia.webp');
      const pantufa = require('../../../assets/Icons/SubCategorias/Intima e Homewear/Pantufa.webp');
      const pijamas = require('../../../assets/Icons/SubCategorias/Intima e Homewear/pijamas.webp');
      const robe = require('../../../assets/Icons/SubCategorias/Intima e Homewear/Robe.webp');
      const sutia = require('../../../assets/Icons/SubCategorias/Intima e Homewear/Sutia.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Body Íntimo': bodyIntimo,
        'Body intimo': bodyIntimo,
        'body intimo': bodyIntimo,
        'body íntimo': bodyIntimo,
        'Calcinha': calcinha,
        'calcinha': calcinha,
        'Camisola': camisola,
        'camisola': camisola,
        'Cueca': cueca,
        'cueca': cueca,
        'Meia Calça': meiaCalca,
        'Meia calça': meiaCalca,
        'Meia Calca': meiaCalca,
        'Meia calca': meiaCalca,
        'meia calça': meiaCalca,
        'meia calca': meiaCalca,
        'Meia': meia,
        'meia': meia,
        'Pantufa': pantufa,
        'pantufa': pantufa,
        'Pijama': pijamas,
        'Pijamas': pijamas,
        'pijama': pijamas,
        'pijamas': pijamas,
        'Robe': robe,
        'robe': robe,
        'Sutiã': sutia,
        'Sutia': sutia,
        'sutiã': sutia,
        'sutia': sutia,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('body') && (lowerSubcategoryName.includes('intimo') || lowerSubcategoryName.includes('íntimo'))) return bodyIntimo;
      if (lowerSubcategoryName.includes('calcinha')) return calcinha;
      if (lowerSubcategoryName.includes('camisola')) return camisola;
      if (lowerSubcategoryName.includes('cueca')) return cueca;
      if (lowerSubcategoryName.includes('meia calça') || lowerSubcategoryName.includes('meia calca')) return meiaCalca;
      if (lowerSubcategoryName.includes('meia') && !lowerSubcategoryName.includes('calça') && !lowerSubcategoryName.includes('calca')) return meia;
      if (lowerSubcategoryName.includes('pantufa')) return pantufa;
      if (lowerSubcategoryName.includes('pijama')) return pijamas;
      if (lowerSubcategoryName.includes('robe')) return robe;
      if (lowerSubcategoryName.includes('sutiã') || lowerSubcategoryName.includes('sutia')) return sutia;

      return null;
    }

    // Verificar se é categoria de Macacões
    const isMacacoesCategory = 
      normalizedCategoryName === 'macacões' || 
      normalizedCategoryName === 'macacoes' ||
      normalizedCategoryName.includes('macacão') ||
      normalizedCategoryName.includes('macacao') ||
      data.categoryName?.toLowerCase().includes('macacões') ||
      data.categoryName?.toLowerCase().includes('macacoes');

    if (isMacacoesCategory) {
      // Carregar imagens de Macacões
      const jardineira = require('../../../assets/Icons/SubCategorias/Macacoes/Jardineira.webp');
      const macacao = require('../../../assets/Icons/SubCategorias/Macacoes/macacao.webp');
      const macaquinho = require('../../../assets/Icons/SubCategorias/Macacoes/macaquinho.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Jardineira': jardineira,
        'jardineira': jardineira,
        'Macacão': macacao,
        'Macacao': macacao,
        'macacão': macacao,
        'macacao': macacao,
        'Macaquinho': macaquinho,
        'macaquinho': macaquinho,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('jardineira')) return jardineira;
      if (lowerSubcategoryName.includes('macacão') || lowerSubcategoryName.includes('macacao')) {
        if (lowerSubcategoryName.includes('macaquinho')) return macaquinho;
        return macacao;
      }
      if (lowerSubcategoryName.includes('macaquinho')) return macaquinho;

      return null;
    }

    // Verificar se é categoria de Praia
    const isPraiaCategory = 
      normalizedCategoryName === 'praia' ||
      normalizedCategoryName.includes('praia') ||
      data.categoryName?.toLowerCase().includes('praia');

    if (isPraiaCategory) {
      // Carregar imagens de Praia
      const bikiniConjunto = require('../../../assets/Icons/SubCategorias/Praia/bikini conjunto.webp');
      const bikini = require('../../../assets/Icons/SubCategorias/Praia/Bikini.webp');
      const maioPraia = require('../../../assets/Icons/SubCategorias/Praia/Maio de praia.webp');
      const saidaPraia = require('../../../assets/Icons/SubCategorias/Praia/saida de praia.webp');
      const sunga = require('../../../assets/Icons/SubCategorias/Praia/Sunga.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Bikini Conjunto': bikiniConjunto,
        'Bikini conjunto': bikiniConjunto,
        'bikini conjunto': bikiniConjunto,
        'Biquíni (conjunto)': bikiniConjunto,
        'Biquíni conjunto': bikiniConjunto,
        'Biquini (conjunto)': bikiniConjunto,
        'Biquini conjunto': bikiniConjunto,
        'biquíni (conjunto)': bikiniConjunto,
        'biquíni conjunto': bikiniConjunto,
        'biquini (conjunto)': bikiniConjunto,
        'biquini conjunto': bikiniConjunto,
        'Conjunto Bikini': bikiniConjunto,
        'conjunto bikini': bikiniConjunto,
        'Bikini': bikini,
        'bikini': bikini,
        'Biquíni': bikini,
        'Biquini': bikini,
        'biquíni': bikini,
        'biquini': bikini,
        'Maio de Praia': maioPraia,
        'Maio de praia': maioPraia,
        'maio de praia': maioPraia,
        'Maiô de Praia': maioPraia,
        'Maiô de praia': maioPraia,
        'maiô de praia': maioPraia,
        'Maio': maioPraia,
        'maio': maioPraia,
        'Maiô': maioPraia,
        'maiô': maioPraia,
        'Saída de Praia': saidaPraia,
        'Saida de Praia': saidaPraia,
        'Saída de praia': saidaPraia,
        'Saida de praia': saidaPraia,
        'saída de praia': saidaPraia,
        'saida de praia': saidaPraia,
        'Saída Praia': saidaPraia,
        'Saida Praia': saidaPraia,
        'saída praia': saidaPraia,
        'saida praia': saidaPraia,
        'Sunga': sunga,
        'sunga': sunga,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if ((lowerSubcategoryName.includes('bikini') || lowerSubcategoryName.includes('biquíni') || lowerSubcategoryName.includes('biquini')) && (lowerSubcategoryName.includes('conjunto') || lowerSubcategoryName.includes('('))) return bikiniConjunto;
      if (lowerSubcategoryName.includes('bikini') || lowerSubcategoryName.includes('biquíni') || lowerSubcategoryName.includes('biquini')) return bikini;
      if (lowerSubcategoryName.includes('maio') || lowerSubcategoryName.includes('maiô')) return maioPraia;
      if (lowerSubcategoryName.includes('saída') || lowerSubcategoryName.includes('saida')) return saidaPraia;
      if (lowerSubcategoryName.includes('sunga')) return sunga;

      return null;
    }

    // Verificar se é categoria de Saias
    const isSaiasCategory = 
      normalizedCategoryName === 'saias' ||
      normalizedCategoryName.includes('saia') ||
      data.categoryName?.toLowerCase().includes('saias');

    if (isSaiasCategory) {
      // Carregar imagens de Saias
      const saiaCurta = require('../../../assets/Icons/SubCategorias/Saias/Saia curta.webp');
      const saiaJeans = require('../../../assets/Icons/SubCategorias/Saias/Saia Jeans.webp');
      const saiaLapis = require('../../../assets/Icons/SubCategorias/Saias/Saia Lapis.webp');
      const saiaLonga = require('../../../assets/Icons/SubCategorias/Saias/Saia longa.webp');
      const saiaMid = require('../../../assets/Icons/SubCategorias/Saias/Saia mid.webp');
      const saiaPlissada = require('../../../assets/Icons/SubCategorias/Saias/Saia plissada.webp');
      const saia = require('../../../assets/Icons/SubCategorias/Saias/Saia.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Saia Curta': saiaCurta,
        'Saia curta': saiaCurta,
        'saia curta': saiaCurta,
        'Saia Jeans': saiaJeans,
        'Saia jeans': saiaJeans,
        'saia jeans': saiaJeans,
        'Saia Lápis': saiaLapis,
        'Saia Lapis': saiaLapis,
        'Saia lápis': saiaLapis,
        'Saia lapis': saiaLapis,
        'saia lápis': saiaLapis,
        'saia lapis': saiaLapis,
        'Saia Longa': saiaLonga,
        'Saia longa': saiaLonga,
        'saia longa': saiaLonga,
        'Saia Midi': saiaMid,
        'Saia midi': saiaMid,
        'Saia Mid': saiaMid,
        'Saia mid': saiaMid,
        'saia midi': saiaMid,
        'saia mid': saiaMid,
        'Saia Plissada': saiaPlissada,
        'Saia plissada': saiaPlissada,
        'saia plissada': saiaPlissada,
        'Saia': saia,
        'saia': saia,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('curta')) return saiaCurta;
      if (lowerSubcategoryName.includes('jeans')) return saiaJeans;
      if (lowerSubcategoryName.includes('lápis') || lowerSubcategoryName.includes('lapis')) return saiaLapis;
      if (lowerSubcategoryName.includes('longa')) return saiaLonga;
      if (lowerSubcategoryName.includes('midi') || lowerSubcategoryName.includes('mid')) return saiaMid;
      if (lowerSubcategoryName.includes('plissada')) return saiaPlissada;
      if (lowerSubcategoryName.includes('saia')) return saia;

      return null;
    }

    // Verificar se é categoria de Shorts e Bermudas
    const isShortsBermudasCategory = 
      normalizedCategoryName === 'shorts e bermudas' ||
      normalizedCategoryName.includes('shorts') ||
      normalizedCategoryName.includes('bermudas') ||
      normalizedCategoryName.includes('bermuda') ||
      data.categoryName?.toLowerCase().includes('shorts') ||
      data.categoryName?.toLowerCase().includes('bermudas') ||
      data.categoryName?.toLowerCase().includes('bermuda');

    if (isShortsBermudasCategory) {
      // Carregar imagens de Shorts e Bermudas
      const bermudaCargo = require('../../../assets/Icons/SubCategorias/Shorts e Bermudas/Bermuda cargo.webp');
      const bermudaEsportiva = require('../../../assets/Icons/SubCategorias/Shorts e Bermudas/bermuda esportiva.webp');
      const bermudaJeans = require('../../../assets/Icons/SubCategorias/Shorts e Bermudas/bermuda jeans.webp');
      const bermudaMoletom = require('../../../assets/Icons/SubCategorias/Shorts e Bermudas/Bermuda moletom.webp');
      const bermudaSarja = require('../../../assets/Icons/SubCategorias/Shorts e Bermudas/Bermuda sarja.webp');
      const shortPraia = require('../../../assets/Icons/SubCategorias/Shorts e Bermudas/Short de praia.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Bermuda Cargo': bermudaCargo,
        'Bermuda cargo': bermudaCargo,
        'bermuda cargo': bermudaCargo,
        'Cargo': bermudaCargo,
        'cargo': bermudaCargo,
        'Bermuda Esportiva': bermudaEsportiva,
        'Bermuda esportiva': bermudaEsportiva,
        'bermuda esportiva': bermudaEsportiva,
        'Esportiva': bermudaEsportiva,
        'Esportivo': bermudaEsportiva,
        'esportiva': bermudaEsportiva,
        'esportivo': bermudaEsportiva,
        'Bermuda Jeans': bermudaJeans,
        'Bermuda jeans': bermudaJeans,
        'bermuda jeans': bermudaJeans,
        'Jeans': bermudaJeans,
        'jeans': bermudaJeans,
        'Bermuda Moletom': bermudaMoletom,
        'Bermuda moletom': bermudaMoletom,
        'bermuda moletom': bermudaMoletom,
        'Moletom': bermudaMoletom,
        'moletom': bermudaMoletom,
        'Bermuda Sarja': bermudaSarja,
        'Bermuda sarja': bermudaSarja,
        'bermuda sarja': bermudaSarja,
        'Sarja': bermudaSarja,
        'sarja': bermudaSarja,
        'Short de Praia': shortPraia,
        'Short de praia': shortPraia,
        'short de praia': shortPraia,
        'Short Praia': shortPraia,
        'Short praia': shortPraia,
        'short praia': shortPraia,
        'Praia': shortPraia,
        'praia': shortPraia,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('cargo')) return bermudaCargo;
      if (lowerSubcategoryName.includes('esportiva') || lowerSubcategoryName.includes('esportivo')) return bermudaEsportiva;
      if (lowerSubcategoryName.includes('jeans')) return bermudaJeans;
      if (lowerSubcategoryName.includes('moletom')) return bermudaMoletom;
      if (lowerSubcategoryName.includes('sarja')) return bermudaSarja;
      if (lowerSubcategoryName.includes('praia') || lowerSubcategoryName.includes('short')) return shortPraia;

      return null;
    }

    // Verificar se é categoria de Bolsas e Acessórios
    const isBolsasAcessoriosCategory = 
      normalizedCategoryName === 'bolsas e acessórios' || 
      normalizedCategoryName === 'bolsas e acessorios' ||
      normalizedCategoryName.includes('bolsas') ||
      normalizedCategoryName.includes('acessórios') ||
      normalizedCategoryName.includes('acessorios') ||
      data.categoryName?.toLowerCase().includes('bolsas') ||
      data.categoryName?.toLowerCase().includes('acessórios') ||
      data.categoryName?.toLowerCase().includes('acessorios');

    if (isBolsasAcessoriosCategory) {
      // Carregar imagens de Bolsas e Acessórios
      const anel = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/anel.webp');
      const bijuteria = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/bijuteria.webp');
      const bolsa = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Bolsa.webp');
      const bone = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Bone.webp');
      const brinco = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Brinco.webp');
      const cachecol = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Cachecol.webp');
      const carteira = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/carteira.webp');
      const chapeu = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Chapeu.webp');
      const cinto = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/cinto.webp');
      const gorro = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/gorro.webp');
      const gravata = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Gravata.webp');
      const joias = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/joias.webp');
      const luva = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/luva.webp');
      const mochila = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Mochila.webp');
      const oculos = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/oculos.webp');
      const relogio = require('../../../assets/Icons/SubCategorias/Bolsas e Acessorios/relogio.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Anéis': anel,
        'Anel': anel,
        'anel': anel,
        'aneis': anel,
        'Bijuterias': bijuteria,
        'Bijuteria': bijuteria,
        'bijuterias': bijuteria,
        'bijuteria': bijuteria,
        'Bolsa': bolsa,
        'bolsa': bolsa,
        'Boné': bone,
        'Bone': bone,
        'boné': bone,
        'bone': bone,
        'Brinco': brinco,
        'brinco': brinco,
        'Cachecol': cachecol,
        'cachecol': cachecol,
        'Carteira': carteira,
        'carteira': carteira,
        'Chapeu': chapeu,
        'Chapeu e Gorro': chapeu, // Assumindo que usa o ícone de chapéu
        'chapeu': chapeu,
        'chapeu e gorro': chapeu,
        'Cinto': cinto,
        'cinto': cinto,
        'Gorro': gorro,
        'gorro': gorro,
        'Gravata': gravata,
        'gravata': gravata,
        'Joias': joias,
        'Joia': joias,
        'joias': joias,
        'joia': joias,
        'Luva': luva,
        'luva': luva,
        'Mochila': mochila,
        'mochila': mochila,
        'Óculos': oculos,
        'Oculos': oculos,
        'oculos': oculos,
        'Relógio': relogio,
        'Relogio': relogio,
        'relógio': relogio,
        'relogio': relogio,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('anel') || lowerSubcategoryName.includes('anéis')) return anel;
      if (lowerSubcategoryName.includes('bijuteria')) return bijuteria;
      if (lowerSubcategoryName.includes('bolsa')) return bolsa;
      if (lowerSubcategoryName.includes('boné') || lowerSubcategoryName.includes('bone')) return bone;
      if (lowerSubcategoryName.includes('brinco')) return brinco;
      if (lowerSubcategoryName.includes('cachecol')) return cachecol;
      if (lowerSubcategoryName.includes('carteira')) return carteira;
      if (lowerSubcategoryName.includes('chapeu')) return chapeu;
      if (lowerSubcategoryName.includes('cinto')) return cinto;
      if (lowerSubcategoryName.includes('gorro')) return gorro;
      if (lowerSubcategoryName.includes('gravata')) return gravata;
      if (lowerSubcategoryName.includes('joia')) return joias;
      if (lowerSubcategoryName.includes('luva')) return luva;
      if (lowerSubcategoryName.includes('mochila')) return mochila;
      if (lowerSubcategoryName.includes('oculos') || lowerSubcategoryName.includes('óculos')) return oculos;
      if (lowerSubcategoryName.includes('relogio') || lowerSubcategoryName.includes('relógio')) return relogio;

      return null;
    }

    // Verificar se é categoria de Calçados
    const isCalcadosCategory = 
      normalizedCategoryName === 'calçados' || 
      normalizedCategoryName === 'calcados' ||
      normalizedCategoryName.includes('calçado') ||
      normalizedCategoryName.includes('calcado') ||
      data.categoryName?.toLowerCase().includes('calçados') ||
      data.categoryName?.toLowerCase().includes('calcados');

    if (isCalcadosCategory) {
      // Carregar imagens de Calçados
      const bota = require('../../../assets/Icons/SubCategorias/Calcados/bota.webp');
      const chinelo = require('../../../assets/Icons/SubCategorias/Calcados/Chinelo.webp');
      const mocassim = require('../../../assets/Icons/SubCategorias/Calcados/Mocassim.webp');
      const papete = require('../../../assets/Icons/SubCategorias/Calcados/papete.webp');
      const saltoAlto = require('../../../assets/Icons/SubCategorias/Calcados/Salto alto.webp');
      const sandaliaRasteira = require('../../../assets/Icons/SubCategorias/Calcados/Sandalia rasteira.webp');
      const sapatenis = require('../../../assets/Icons/SubCategorias/Calcados/sapatenis.webp');
      const sapatoCorrida = require('../../../assets/Icons/SubCategorias/Calcados/Sapato de corrida.webp');
      const sapatoSocial = require('../../../assets/Icons/SubCategorias/Calcados/Sapato social.webp');
      const scarpin = require('../../../assets/Icons/SubCategorias/Calcados/scarpin.webp');
      const tenis = require('../../../assets/Icons/SubCategorias/Calcados/Tenis.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Bota': bota,
        'bota': bota,
        'Chinelo': chinelo,
        'chinelo': chinelo,
        'Mocassim': mocassim,
        'mocassim': mocassim,
        'Papete': papete,
        'papete': papete,
        'Salto alto': saltoAlto,
        'Salto Alto': saltoAlto,
        'salto alto': saltoAlto,
        'Sandália Salto': saltoAlto,
        'Sandalia Salto': saltoAlto,
        'sandália salto': saltoAlto,
        'sandalia salto': saltoAlto,
        'Sandália Rasteira': sandaliaRasteira,
        'Sandalia Rasteira': sandaliaRasteira,
        'sandália rasteira': sandaliaRasteira,
        'sandalia rasteira': sandaliaRasteira,
        'Sapatenis': sapatenis,
        'Sapatênis': sapatenis,
        'sapatenis': sapatenis,
        'sapatênis': sapatenis,
        'Sapato de Corrida': sapatoCorrida,
        'Sapato de corrida': sapatoCorrida,
        'sapato de corrida': sapatoCorrida,
        'Sapato Social': sapatoSocial,
        'Sapato social': sapatoSocial,
        'sapato social': sapatoSocial,
        'Scarpin': scarpin,
        'scarpin': scarpin,
        'Tênis': tenis,
        'Tenis': tenis,
        'tênis': tenis,
        'tenis': tenis,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('bota')) return bota;
      if (lowerSubcategoryName.includes('chinelo')) return chinelo;
      if (lowerSubcategoryName.includes('mocassim')) return mocassim;
      if (lowerSubcategoryName.includes('papete')) return papete;
      if (lowerSubcategoryName.includes('salto')) return saltoAlto;
      if (lowerSubcategoryName.includes('rasteira')) return sandaliaRasteira;
      if (lowerSubcategoryName.includes('sapatenis') || lowerSubcategoryName.includes('sapatênis')) return sapatenis;
      if (lowerSubcategoryName.includes('corrida')) return sapatoCorrida;
      if (lowerSubcategoryName.includes('social') && lowerSubcategoryName.includes('sapato')) return sapatoSocial;
      if (lowerSubcategoryName.includes('scarpin')) return scarpin;
      if (lowerSubcategoryName.includes('tenis') || lowerSubcategoryName.includes('tênis')) return tenis;

      return null;
    }

    // Verificar se é categoria de Calças
    const isCalcasCategory = 
      normalizedCategoryName === 'calças' || 
      normalizedCategoryName === 'calcas' ||
      normalizedCategoryName.includes('calça') ||
      normalizedCategoryName.includes('calca') ||
      data.categoryName?.toLowerCase().includes('calças') ||
      data.categoryName?.toLowerCase().includes('calcas');

    if (isCalcasCategory) {
      // Carregar imagens de Calças
      const calcaCargo = require('../../../assets/Icons/SubCategorias/Calcas/Calca Cargo.webp');
      const calcaJeans = require('../../../assets/Icons/SubCategorias/Calcas/Calca jeans.webp');
      const calcaMoletom = require('../../../assets/Icons/SubCategorias/Calcas/Calca Moletom.webp');
      const calcaPantalona = require('../../../assets/Icons/SubCategorias/Calcas/Calca pantalona.webp');
      const calcaSarjaSocial = require('../../../assets/Icons/SubCategorias/Calcas/Calca sarja e social.webp');
      const legging = require('../../../assets/Icons/SubCategorias/Calcas/legging.webp');
      
      const imageMap: Record<string, ImageSourcePropType> = {
        'Cargo': calcaCargo,
        'Calça Cargo': calcaCargo,
        'Calca Cargo': calcaCargo,
        'cargo': calcaCargo,
        'calça cargo': calcaCargo,
        'calca cargo': calcaCargo,
        'Jeans': calcaJeans,
        'Calça Jeans': calcaJeans,
        'Calca Jeans': calcaJeans,
        'Calca jeans': calcaJeans,
        'jeans': calcaJeans,
        'calça jeans': calcaJeans,
        'calca jeans': calcaJeans,
        'Moletom': calcaMoletom,
        'Calça Moletom': calcaMoletom,
        'Calca Moletom': calcaMoletom,
        'moletom': calcaMoletom,
        'calça moletom': calcaMoletom,
        'calca moletom': calcaMoletom,
        'Jogger': calcaMoletom,
        'jogger': calcaMoletom,
        'Pantalona': calcaPantalona,
        'Calça Pantalona': calcaPantalona,
        'Calca Pantalona': calcaPantalona,
        'Calca pantalona': calcaPantalona,
        'pantalona': calcaPantalona,
        'calça pantalona': calcaPantalona,
        'calca pantalona': calcaPantalona,
        'Sarja': calcaSarjaSocial,
        'Calça Sarja': calcaSarjaSocial,
        'Calca Sarja': calcaSarjaSocial,
        'sarja': calcaSarjaSocial,
        'calça sarja': calcaSarjaSocial,
        'calca sarja': calcaSarjaSocial,
        'Social': calcaSarjaSocial,
        'Calça Social': calcaSarjaSocial,
        'Calca Social': calcaSarjaSocial,
        'social': calcaSarjaSocial,
        'calça social': calcaSarjaSocial,
        'calca social': calcaSarjaSocial,
        'Legging': legging,
        'legging': legging,
      };

      // Tentar correspondência exata primeiro
      if (imageMap[normalizedSubcategoryName]) {
        return imageMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(imageMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('cargo')) return calcaCargo;
      if (lowerSubcategoryName.includes('jeans')) return calcaJeans;
      if (lowerSubcategoryName.includes('moletom') || lowerSubcategoryName.includes('jogger')) return calcaMoletom;
      if (lowerSubcategoryName.includes('pantalona')) return calcaPantalona;
      if (lowerSubcategoryName.includes('sarja')) return calcaSarjaSocial;
      if (lowerSubcategoryName.includes('social') && !lowerSubcategoryName.includes('sarja')) return calcaSarjaSocial;
      if (lowerSubcategoryName.includes('legging')) return legging;

      return null;
    }

    return null;
    } catch {
      return null;
    }
  };

  const renderSubcategory = ({ item }: { item: Subcategory }) => {
    const isSelected = data.subcategoryId === item.id;
    const iconColor = isSelected ? "#3B82F6" : "#6B7280";
    const subcategoryImage = getSubcategoryImage(item.name, data.categoryName || '');

    return (
      <TouchableOpacity
        className={`p-4 rounded-xl border-2 mb-3 ${
          isSelected
            ? 'border-cta bg-cta/10'
            : 'border-neutral-200 bg-white'
        }`}
        onPress={() => handleSubcategorySelect(item)}
      >
        <View className="flex-row items-center">
          <View className="w-20 h-20 bg-neutral-100 rounded-lg items-center justify-center mr-4 overflow-hidden">
            {subcategoryImage ? (
              <Image
                source={subcategoryImage}
                style={{ 
                  width: 56, 
                  height: 56
                }}
                resizeMode="contain"
              />
            ) : (
              <Ionicons 
                name="shirt-outline" 
                size={56}
                color={iconColor} 
              />
            )}
          </View>
        
        <View className="flex-1">
          <Text className={`text-lg font-semibold ${
            data.subcategoryId === item.id ? 'text-cta' : 'text-text-primary'
          }`}>
            {item.name}
          </Text>
        </View>

        {isSelected && (
          <View className="w-6 h-6 bg-cta rounded-full items-center justify-center">
            <Ionicons name="checkmark" size={16} color="white" />
          </View>
        )}
      </View>
    </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center p-6">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="text-lg font-semibold text-text-primary mt-4">
          Carregando subcategorias...
        </Text>
        <Text className="text-text-secondary text-center mt-2">
          Buscando subcategorias para {data.categoryName}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center p-6">
        <View className="w-16 h-16 bg-error-100 rounded-full items-center justify-center mb-4">
          <Ionicons name="alert-circle" size={32} color="#EF4444" />
        </View>
        <Text className="text-lg font-semibold text-error-600 mb-2">
          Erro ao carregar subcategorias
        </Text>
        <Text className="text-text-secondary text-center mb-4">
          {error}
        </Text>
        <TouchableOpacity
          className="bg-error-500 rounded-xl px-6 py-3"
          onPress={() => {
            setError(null);
            setLoading(true);
            setRetryKey(k => k + 1);
          }}
        >
          <Text className="text-white font-medium">
            Tentar Novamente
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1">
      {/* Header Balanceado */}
      <View className="p-6 bg-cardBg-primary border-b border-neutral-100">
        <Text className="text-2xl font-bold text-text-primary mb-3">
          Escolha a Subcategoria
        </Text>
        <Text className="text-text-secondary mb-5 text-base leading-6">
          Escolha o tipo que melhor define o seu produto
        </Text>
        
        {/* Contexto mais legível */}
        <View className="flex-row items-center mt-1">
          <View className="flex-row items-center">
            <Text className="text-sm text-black mr-2 font-semibold">Categoria:</Text>
            <View className="px-3 py-1.5 bg-info-100 rounded-full border border-info-200">
              <Text className="text-sm text-info-700 font-semibold">
                {data.categoryName}
              </Text>
            </View>
          </View>
          
          <View className="flex-row items-center ml-6">
            <Text className="text-sm text-black mr-2 font-semibold">Gênero:</Text>
            <View className="px-3 py-1.5 bg-info-100 rounded-full border border-info-200">
              <Text className="text-sm text-info-700 font-semibold">
                {data.gender === 'FEMININO' ? 'Feminino' : 
                 data.gender === 'MASCULINO' ? 'Masculino' : 'Unisex'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Subcategories List */}
      <View className="flex-1 p-5">
        {subcategories.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <View className="w-16 h-16 bg-neutral-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="shirt-outline" size={32} color="#6B7280" />
            </View>
            <Text className="text-lg font-semibold text-text-primary mb-2">
              Nenhuma subcategoria encontrada
            </Text>
            <Text className="text-text-secondary text-center">
              Não há subcategorias disponíveis para a categoria selecionada
            </Text>
          </View>
        ) : (
          <FlatList
            data={subcategories}
            keyExtractor={(item) => item.id}
            renderItem={renderSubcategory}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}
      </View>

      {/* Erros */}
      {errors.subcategoryId && (
        <View className="p-3 bg-cardBg-primary border-t border-neutral-100">
          <Text className="text-error-500 text-sm text-center">
            {errors.subcategoryId.join(', ')}
          </Text>
        </View>
      )}
    </View>
  );
}
