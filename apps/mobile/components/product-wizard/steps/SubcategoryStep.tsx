// =====================================================
// PASSO 3: SELEÇÃO DE SUBCATEGORIA
// =====================================================

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepProps } from '../../../types/product-wizard';
import { supabase } from '../../../lib/supabase';
import SvgIcon from '../../SvgIcon';
// Importar todos os ícones SVG de subcategorias
import OutrosIcon from '../../../assets/Icons/SubCategorias/Outros.svg';
// Vestidos
import VestidoFestaIcon from '../../../assets/Icons/SubCategorias/Vestidos/Vestido de festa.svg';
import VestidoLongoIcon from '../../../assets/Icons/SubCategorias/Vestidos/Vestido longo.svg';
import VestidoMidiIcon from '../../../assets/Icons/SubCategorias/Vestidos/Vestido mid.svg';
import VestidoCurtoIcon from '../../../assets/Icons/SubCategorias/Vestidos/Vestido curto.svg';
import VestidoTranspassadoIcon from '../../../assets/Icons/SubCategorias/Vestidos/Vestido transpassado.svg';
// Blusas e Camisas
import BlusaFemininaIcon from '../../../assets/Icons/SubCategorias/Blusas e Camisas/Blusa feminina.svg';
import CamisaCasualIcon from '../../../assets/Icons/SubCategorias/Blusas e Camisas/Camisa casual.svg';
import CamisaDeTimeIcon from '../../../assets/Icons/SubCategorias/Blusas e Camisas/Camisa de time.svg';
import CamisaSocialIcon from '../../../assets/Icons/SubCategorias/Blusas e Camisas/Camisa social.svg';
// Camisetas e Tops
import BodyIcon from '../../../assets/Icons/SubCategorias/Camisetas e Tops/Body.svg';
import CroppedIcon from '../../../assets/Icons/SubCategorias/Camisetas e Tops/Cropped.svg';
import MangaLongaIcon from '../../../assets/Icons/SubCategorias/Camisetas e Tops/Manga longa.svg';
import OutrasCamisetasTopsIcon from '../../../assets/Icons/SubCategorias/Camisetas e Tops/Outras Camisetas e tops.svg';
import PoloIcon from '../../../assets/Icons/SubCategorias/Camisetas e Tops/Polo.svg';
import RegataIcon from '../../../assets/Icons/SubCategorias/Camisetas e Tops/regata.svg';
import TopFemininoIcon from '../../../assets/Icons/SubCategorias/Camisetas e Tops/Top feminino.svg';
import TshirtIcon from '../../../assets/Icons/SubCategorias/Camisetas e Tops/Camiseta.svg';
// Casacos e Jaquetas
import BomberJacketIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Bomber jacket.svg';
import CasacoMoletomIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Casaco moletom.svg';
import CasacoTecnicoIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Casaco tecnico.svg';
import ColeteIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Colete.svg';
import FleeceIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/fleece.svg';
import JaquetaIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Jaqueta.svg';
import PaletoBlazerIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Paleto e blazer.svg';
import PufferJacketIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Puffer jacket.svg';
import SegundaPeleIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Segunda pele.svg';
import SueterIcon from '../../../assets/Icons/SubCategorias/Casacos e Jaquetas/Sueter.svg';
// Íntima e Homewear
import BodyIntimoIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/Body intimo.svg';
import CalcinhaIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/Calcinha.svg';
import CamisolaIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/Camisola.svg';
import CuecaIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/Cueca.svg';
import MeiaCalcaIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/Meia calca.svg';
import MeiaIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/Meia.svg';
import PantufaIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/Pantufa.svg';
import PijamasIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/pijamas.svg';
import RobeIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/Robe.svg';
import SutiaIcon from '../../../assets/Icons/SubCategorias/Intima e Homewear/Sutia.svg';
// Macacões
import JardineiraIcon from '../../../assets/Icons/SubCategorias/Macacoes/Jardineira.svg';
import MacacaoIcon from '../../../assets/Icons/SubCategorias/Macacoes/macacao.svg';
import MacaquinhoIcon from '../../../assets/Icons/SubCategorias/Macacoes/macaquinho.svg';
// Praia
import BikiniConjuntoIcon from '../../../assets/Icons/SubCategorias/Praia/bikini conjunto.svg';
import BikiniIcon from '../../../assets/Icons/SubCategorias/Praia/Bikini.svg';
import MaioPraiaIcon from '../../../assets/Icons/SubCategorias/Praia/Maio de praia.svg';
import SaidaPraiaIcon from '../../../assets/Icons/SubCategorias/Praia/saida de praia.svg';
import SungaIcon from '../../../assets/Icons/SubCategorias/Praia/Sunga.svg';
// Saias
import SaiaCurtaIcon from '../../../assets/Icons/SubCategorias/Saias/Saia curta.svg';
import SaiaJeansIcon from '../../../assets/Icons/SubCategorias/Saias/Saia Jeans.svg';
import SaiaLapisIcon from '../../../assets/Icons/SubCategorias/Saias/Saia Lapis.svg';
import SaiaLongaIcon from '../../../assets/Icons/SubCategorias/Saias/Saia longa.svg';
import SaiaMidIcon from '../../../assets/Icons/SubCategorias/Saias/Saia mid.svg';
import SaiaPlissadaIcon from '../../../assets/Icons/SubCategorias/Saias/Saia plissada.svg';
import SaiaIcon from '../../../assets/Icons/SubCategorias/Saias/Saia.svg';
// Shorts e Bermudas
import BermudaCargoIcon from '../../../assets/Icons/SubCategorias/Shorts e Bermudas/Bermuda cargo.svg';
import BermudaEsportivaIcon from '../../../assets/Icons/SubCategorias/Shorts e Bermudas/bermuda esportiva.svg';
import BermudaJeansIcon from '../../../assets/Icons/SubCategorias/Shorts e Bermudas/bermuda jeans.svg';
import BermudaMoletomIcon from '../../../assets/Icons/SubCategorias/Shorts e Bermudas/Bermuda moletom.svg';
import BermudaSarjaIcon from '../../../assets/Icons/SubCategorias/Shorts e Bermudas/Bermuda sarja.svg';
import ShortPraiaIcon from '../../../assets/Icons/SubCategorias/Shorts e Bermudas/Short de praia.svg';
// Bolsas e Acessórios
import AnelIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/anel.svg';
import BijuteriaIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/bijuteria.svg';
import BolsaIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Bolsa.svg';
import BoneIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Bone.svg';
import BrincoIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Brinco.svg';
import CachecolIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Cachecol.svg';
import CarteiraIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/carteira.svg';
import ChapeuIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Chapeu.svg';
import CintoIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/cinto.svg';
import GorroIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/gorro.svg';
import GravataIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Gravata.svg';
import JoiasIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/joias.svg';
import LuvaIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/luva.svg';
import MochilaIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/Mochila.svg';
import OculosIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/oculos.svg';
import RelogioIcon from '../../../assets/Icons/SubCategorias/Bolsas e Acessorios/relogio.svg';
// Calçados
import BotaIcon from '../../../assets/Icons/SubCategorias/Calcados/bota.svg';
import ChineloIcon from '../../../assets/Icons/SubCategorias/Calcados/Chinelo.svg';
import MocassimIcon from '../../../assets/Icons/SubCategorias/Calcados/Mocassim.svg';
import PapeteIcon from '../../../assets/Icons/SubCategorias/Calcados/papete.svg';
import SaltoAltoIcon from '../../../assets/Icons/SubCategorias/Calcados/Salto alto.svg';
import SandaliaRasteiraIcon from '../../../assets/Icons/SubCategorias/Calcados/Sandalia rasteira.svg';
import SapatenisIcon from '../../../assets/Icons/SubCategorias/Calcados/sapatenis.svg';
import SapatoCorridaIcon from '../../../assets/Icons/SubCategorias/Descontinuados/Sapato de corrida.svg';
import SapatoSocialIcon from '../../../assets/Icons/SubCategorias/Calcados/Sapato social.svg';
import ScarpinIcon from '../../../assets/Icons/SubCategorias/Calcados/scarpin.svg';
import TenisIcon from '../../../assets/Icons/SubCategorias/Calcados/Tenis.svg';
// Calças
import calcaCargo from '../../../assets/Icons/SubCategorias/Calcas/Calca Cargo.svg';
import calcaJeans from '../../../assets/Icons/SubCategorias/Calcas/Calca jeans.svg';
import calcaMoletom from '../../../assets/Icons/SubCategorias/Calcas/Calca Moletom.svg';
import calcaPantalona from '../../../assets/Icons/SubCategorias/Calcas/Calca pantalona.svg';
import calcaSarjaSocial from '../../../assets/Icons/SubCategorias/Calcas/Calca sarja e social.svg';
import legging from '../../../assets/Icons/SubCategorias/Calcas/legging.svg';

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
  const prevCategoryRef = useRef<string | null>(data.categoryId);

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
        setError('Categoria não selecionada');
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
        setError('Erro ao carregar subcategorias');
      } finally {
        setLoading(false);
      }
    };

    loadSubcategories();
  }, [data.categoryId, data.gender]);

  const handleSubcategorySelect = (subcategory: Subcategory) => {
    onUpdate({
      subcategoryId: subcategory.id,
      subcategoryName: subcategory.name,
    });
  };

  const canGoNext = data.subcategoryId && data.subcategoryName;

  // Helper para obter a imagem da subcategoria
  const getSubcategoryIcon = (subcategoryName: string, categoryName: string): React.ComponentType<any> | null => {
    const normalizedCategoryName = categoryName?.toLowerCase().trim() || data.categoryName?.toLowerCase().trim() || '';
    const normalizedSubcategoryName = subcategoryName.trim();
    const lowerSubcategoryName = normalizedSubcategoryName.toLowerCase();

    // Verificar se é "Outros" - aplica para todas as categorias
    if (lowerSubcategoryName === 'outro' || lowerSubcategoryName === 'outros') {
      return OutrosIcon;
    }

    // Verificar se é categoria de Vestidos
    const isVestidoCategory = 
      normalizedCategoryName === 'vestido' || 
      normalizedCategoryName.includes('vestido') ||
      data.categoryId === 'vestido';

    if (isVestidoCategory) {
      // Ícones SVG de vestidos
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Vestido de Festa': VestidoFestaIcon,
        'Vestido Festa': VestidoFestaIcon,
        'vestido de festa': VestidoFestaIcon,
        'vestido festa': VestidoFestaIcon,
        'Vestido Longo': VestidoLongoIcon,
        'vestido longo': VestidoLongoIcon,
        'Vestido Midi': VestidoMidiIcon,
        'Vestido Mid': VestidoMidiIcon,
        'vestido midi': VestidoMidiIcon,
        'vestido mid': VestidoMidiIcon,
        'Vestido Curto': VestidoCurtoIcon,
        'vestido curto': VestidoCurtoIcon,
        'Vestido Transpassado': VestidoTranspassadoIcon,
        'vestido transpassado': VestidoTranspassadoIcon,
      };

      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      if (lowerSubcategoryName.includes('festa')) return VestidoFestaIcon;
      if (lowerSubcategoryName.includes('longo')) return VestidoLongoIcon;
      if (lowerSubcategoryName.includes('midi') || lowerSubcategoryName.includes('mid')) return VestidoMidiIcon;
      if (lowerSubcategoryName.includes('curto')) return VestidoCurtoIcon;
      if (lowerSubcategoryName.includes('transpassado')) return VestidoTranspassadoIcon;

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
      // Ícones SVG de Blusas e Camisas
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Blusa': BlusaFemininaIcon,
        'Blusa feminina': BlusaFemininaIcon,
        'blusa': BlusaFemininaIcon,
        'blusa feminina': BlusaFemininaIcon,
        'Camisa Casual': CamisaCasualIcon,
        'Camisa casual': CamisaCasualIcon,
        'camisa casual': CamisaCasualIcon,
        'Camisa de Time': CamisaDeTimeIcon,
        'Camisa de time': CamisaDeTimeIcon,
        'camisa de time': CamisaDeTimeIcon,
        'Camisa Social': CamisaSocialIcon,
        'Camisa social': CamisaSocialIcon,
        'camisa social': CamisaSocialIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('blusa')) {
        return BlusaFemininaIcon;
      }
      if (lowerSubcategoryName.includes('casual')) {
        return CamisaCasualIcon;
      }
      if (lowerSubcategoryName.includes('time')) {
        return CamisaDeTimeIcon;
      }
      if (lowerSubcategoryName.includes('social')) {
        return CamisaSocialIcon;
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
      // Ícones SVG de Camisetas e Tops
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Body': BodyIcon,
        'body': BodyIcon,
        'Cropped': CroppedIcon,
        'cropped': CroppedIcon,
        'Manga Longa': MangaLongaIcon,
        'Manga longa': MangaLongaIcon,
        'manga longa': MangaLongaIcon,
        'Outras Camisetas e Tops': OutrasCamisetasTopsIcon,
        'Outras camisetas e tops': OutrasCamisetasTopsIcon,
        'outras camisetas e tops': OutrasCamisetasTopsIcon,
        'Polo': PoloIcon,
        'polo': PoloIcon,
        'Regata': RegataIcon,
        'regata': RegataIcon,
        'Top Feminino': TopFemininoIcon,
        'Top feminino': TopFemininoIcon,
        'top feminino': TopFemininoIcon,
        'Top': TopFemininoIcon,
        'top': TopFemininoIcon,
        'Camiseta': TshirtIcon,
        'camiseta': TshirtIcon,
        'T-Shirt': TshirtIcon,
        'T-shirt': TshirtIcon,
        't-shirt': TshirtIcon,
        'tshirt': TshirtIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('body')) return BodyIcon;
      if (lowerSubcategoryName.includes('cropped')) return CroppedIcon;
      if (lowerSubcategoryName.includes('manga longa') || lowerSubcategoryName.includes('manga longa')) return MangaLongaIcon;
      if (lowerSubcategoryName.includes('outras')) return OutrasCamisetasTopsIcon;
      if (lowerSubcategoryName.includes('polo')) return PoloIcon;
      if (lowerSubcategoryName.includes('regata')) return RegataIcon;
      if (lowerSubcategoryName.includes('top')) return TopFemininoIcon;
      if (lowerSubcategoryName.includes('camiseta') || lowerSubcategoryName.includes('tshirt') || lowerSubcategoryName.includes('t-shirt')) return TshirtIcon;

      return null;
    }

    // Verificar se é categoria de Casacos e Jaquetas
    const isCasacosJaquetasCategory = 
      normalizedCategoryName === 'casacos e JaquetaIcons' || 
      normalizedCategoryName.includes('casacos') ||
      normalizedCategoryName.includes('JaquetaIcons') ||
      data.categoryName?.toLowerCase().includes('casacos') ||
      data.categoryName?.toLowerCase().includes('JaquetaIcons');

    if (isCasacosJaquetasCategory) {
      // Ícones SVG de Casacos e Jaquetas
      
      
      
      
      
      
      
      
      
      
      
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Bomber Jacket': BomberJacketIcon,
        'Bomber jacket': BomberJacketIcon,
        'bomber jacket': BomberJacketIcon,
        'Jaqueta Bomber': BomberJacketIcon,
        'JaquetaIcon bomber': BomberJacketIcon,
        'Casaco Moletom': CasacoMoletomIcon,
        'Casaco moletom': CasacoMoletomIcon,
        'casaco moletom': CasacoMoletomIcon,
        'Moletom': CasacoMoletomIcon,
        'moletom': CasacoMoletomIcon,
        'Casaco Técnico': CasacoTecnicoIcon,
        'Casaco tecnico': CasacoTecnicoIcon,
        'casaco tecnico': CasacoTecnicoIcon,
        'Colete': ColeteIcon,
        'ColeteIcon': ColeteIcon,
        'Fleece': FleeceIcon,
        'FleeceIcon': FleeceIcon,
        'Jaqueta': JaquetaIcon,
        'JaquetaIcon': JaquetaIcon,
        'Paleto e Blazer': PaletoBlazerIcon,
        'Paleto e blazer': PaletoBlazerIcon,
        'paleto e blazer': PaletoBlazerIcon,
        'Paleto': PaletoBlazerIcon,
        'paleto': PaletoBlazerIcon,
        'Blazer': PaletoBlazerIcon,
        'blazer': PaletoBlazerIcon,
        'Puffer Jacket': PufferJacketIcon,
        'Puffer jacket': PufferJacketIcon,
        'puffer jacket': PufferJacketIcon,
        'Jaqueta Puffer': PufferJacketIcon,
        'JaquetaIcon puffer': PufferJacketIcon,
        'Segunda Pele': SegundaPeleIcon,
        'Segunda pele': SegundaPeleIcon,
        'segunda pele': SegundaPeleIcon,
        'Suéter': SueterIcon,
        'Sueter': SueterIcon,
        'suéter': SueterIcon,
        'SueterIcon': SueterIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('bomber')) return BomberJacketIcon;
      if (lowerSubcategoryName.includes('moletom') && !lowerSubcategoryName.includes('casaco')) return CasacoMoletomIcon;
      if (lowerSubcategoryName.includes('casaco moletom')) return CasacoMoletomIcon;
      if (lowerSubcategoryName.includes('técnico') || lowerSubcategoryName.includes('tecnico')) return CasacoTecnicoIcon;
      if (lowerSubcategoryName.includes('ColeteIcon')) return ColeteIcon;
      if (lowerSubcategoryName.includes('fleece')) return FleeceIcon;
      if (lowerSubcategoryName.includes('JaquetaIcon') && !lowerSubcategoryName.includes('bomber') && !lowerSubcategoryName.includes('puffer')) return JaquetaIcon;
      if (lowerSubcategoryName.includes('paleto') || lowerSubcategoryName.includes('blazer')) return PaletoBlazerIcon;
      if (lowerSubcategoryName.includes('puffer')) return PufferJacketIcon;
      if (lowerSubcategoryName.includes('segunda pele') || lowerSubcategoryName.includes('segunda pele')) return SegundaPeleIcon;
      if (lowerSubcategoryName.includes('suéter') || lowerSubcategoryName.includes('SueterIcon')) return SueterIcon;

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
      // Ícones SVG de Íntima e Homewear
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Body Íntimo': BodyIntimoIcon,
        'Body intimo': BodyIntimoIcon,
        'body intimo': BodyIntimoIcon,
        'body íntimo': BodyIntimoIcon,
        'Calcinha': CalcinhaIcon,
        'CalcinhaIcon': CalcinhaIcon,
        'Camisola': CamisolaIcon,
        'CamisolaIcon': CamisolaIcon,
        'Cueca': CuecaIcon,
        'CuecaIcon': CuecaIcon,
        'Meia Calça': MeiaCalcaIcon,
        'Meia calça': MeiaCalcaIcon,
        'Meia Calca': MeiaCalcaIcon,
        'Meia calca': MeiaCalcaIcon,
        'MeiaIcon calça': MeiaCalcaIcon,
        'MeiaIcon calca': MeiaCalcaIcon,
        'Meia': MeiaIcon,
        'MeiaIcon': MeiaIcon,
        'Pantufa': PantufaIcon,
        'PantufaIcon': PantufaIcon,
        'Pijama': PijamasIcon,
        'Pijamas': PijamasIcon,
        'pijama': PijamasIcon,
        'PijamasIcon': PijamasIcon,
        'Robe': RobeIcon,
        'RobeIcon': RobeIcon,
        'Sutiã': SutiaIcon,
        'Sutia': SutiaIcon,
        'sutiã': SutiaIcon,
        'SutiaIcon': SutiaIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('body') && (lowerSubcategoryName.includes('intimo') || lowerSubcategoryName.includes('íntimo'))) return BodyIntimoIcon;
      if (lowerSubcategoryName.includes('CalcinhaIcon')) return CalcinhaIcon;
      if (lowerSubcategoryName.includes('CamisolaIcon')) return CamisolaIcon;
      if (lowerSubcategoryName.includes('CuecaIcon')) return CuecaIcon;
      if (lowerSubcategoryName.includes('MeiaIcon calça') || lowerSubcategoryName.includes('MeiaIcon calca')) return MeiaCalcaIcon;
      if (lowerSubcategoryName.includes('MeiaIcon') && !lowerSubcategoryName.includes('calça') && !lowerSubcategoryName.includes('calca')) return MeiaIcon;
      if (lowerSubcategoryName.includes('PantufaIcon')) return PantufaIcon;
      if (lowerSubcategoryName.includes('pijama')) return PijamasIcon;
      if (lowerSubcategoryName.includes('RobeIcon')) return RobeIcon;
      if (lowerSubcategoryName.includes('sutiã') || lowerSubcategoryName.includes('SutiaIcon')) return SutiaIcon;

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
      // Ícones SVG de Macacões
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Jardineira': JardineiraIcon,
        'JardineiraIcon': JardineiraIcon,
        'Macacão': MacacaoIcon,
        'Macacao': MacacaoIcon,
        'macacão': MacacaoIcon,
        'MacacaoIcon': MacacaoIcon,
        'Macaquinho': MacaquinhoIcon,
        'MacaquinhoIcon': MacaquinhoIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('JardineiraIcon')) return JardineiraIcon;
      if (lowerSubcategoryName.includes('macacão') || lowerSubcategoryName.includes('macacao')) {
        if (lowerSubcategoryName.includes('macaquinho')) return MacaquinhoIcon;
        return MacacaoIcon;
      }
      if (lowerSubcategoryName.includes('macaquinho')) return MacaquinhoIcon;

      return null;
    }

    // Verificar se é categoria de Praia
    const isPraiaCategory = 
      normalizedCategoryName === 'praia' ||
      normalizedCategoryName.includes('praia') ||
      data.categoryName?.toLowerCase().includes('praia');

    if (isPraiaCategory) {
      // Ícones SVG de Praia
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Bikini Conjunto': BikiniConjuntoIcon,
        'Bikini conjunto': BikiniConjuntoIcon,
        'BikiniIcon conjunto': BikiniConjuntoIcon,
        'Biquíni (conjunto)': BikiniConjuntoIcon,
        'Biquíni conjunto': BikiniConjuntoIcon,
        'Biquini (conjunto)': BikiniConjuntoIcon,
        'Biquini conjunto': BikiniConjuntoIcon,
        'biquíni (conjunto)': BikiniConjuntoIcon,
        'biquíni conjunto': BikiniConjuntoIcon,
        'biquini (conjunto)': BikiniConjuntoIcon,
        'biquini conjunto': BikiniConjuntoIcon,
        'Conjunto Bikini': BikiniConjuntoIcon,
        'conjunto BikiniIcon': BikiniConjuntoIcon,
        'Bikini': BikiniIcon,
        'BikiniIcon': BikiniIcon,
        'Biquíni': BikiniIcon,
        'Biquini': BikiniIcon,
        'biquíni': BikiniIcon,
        'biquini': BikiniIcon,
        'Maio de Praia': MaioPraiaIcon,
        'Maio de praia': MaioPraiaIcon,
        'maio de praia': MaioPraiaIcon,
        'Maiô de Praia': MaioPraiaIcon,
        'Maiô de praia': MaioPraiaIcon,
        'maiô de praia': MaioPraiaIcon,
        'Maio': MaioPraiaIcon,
        'maio': MaioPraiaIcon,
        'Maiô': MaioPraiaIcon,
        'maiô': MaioPraiaIcon,
        'Saída de Praia': SaidaPraiaIcon,
        'Saida de Praia': SaidaPraiaIcon,
        'Saída de praia': SaidaPraiaIcon,
        'Saida de praia': SaidaPraiaIcon,
        'saída de praia': SaidaPraiaIcon,
        'saida de praia': SaidaPraiaIcon,
        'Saída Praia': SaidaPraiaIcon,
        'Saida Praia': SaidaPraiaIcon,
        'saída praia': SaidaPraiaIcon,
        'saida praia': SaidaPraiaIcon,
        'Sunga': SungaIcon,
        'SungaIcon': SungaIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if ((lowerSubcategoryName.includes('BikiniIcon') || lowerSubcategoryName.includes('biquíni') || lowerSubcategoryName.includes('biquini')) && (lowerSubcategoryName.includes('conjunto') || lowerSubcategoryName.includes('('))) return BikiniConjuntoIcon;
      if (lowerSubcategoryName.includes('BikiniIcon') || lowerSubcategoryName.includes('biquíni') || lowerSubcategoryName.includes('biquini')) return BikiniIcon;
      if (lowerSubcategoryName.includes('maio') || lowerSubcategoryName.includes('maiô')) return MaioPraiaIcon;
      if (lowerSubcategoryName.includes('saída') || lowerSubcategoryName.includes('saida')) return SaidaPraiaIcon;
      if (lowerSubcategoryName.includes('SungaIcon')) return SungaIcon;

      return null;
    }

    // Verificar se é categoria de Saias
    const isSaiasCategory = 
      normalizedCategoryName === 'saias' ||
      normalizedCategoryName.includes('SaiaIcon') ||
      data.categoryName?.toLowerCase().includes('saias');

    if (isSaiasCategory) {
      // Ícones SVG de Saias
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Saia Curta': SaiaCurtaIcon,
        'Saia curta': SaiaCurtaIcon,
        'SaiaIcon curta': SaiaCurtaIcon,
        'Saia Jeans': SaiaJeansIcon,
        'Saia jeans': SaiaJeansIcon,
        'SaiaIcon jeans': SaiaJeansIcon,
        'Saia Lápis': SaiaLapisIcon,
        'Saia Lapis': SaiaLapisIcon,
        'Saia lápis': SaiaLapisIcon,
        'Saia lapis': SaiaLapisIcon,
        'SaiaIcon lápis': SaiaLapisIcon,
        'SaiaIcon lapis': SaiaLapisIcon,
        'Saia Longa': SaiaLongaIcon,
        'Saia longa': SaiaLongaIcon,
        'SaiaIcon longa': SaiaLongaIcon,
        'Saia Midi': SaiaMidIcon,
        'Saia midi': SaiaMidIcon,
        'Saia Mid': SaiaMidIcon,
        'Saia mid': SaiaMidIcon,
        'SaiaIcon midi': SaiaMidIcon,
        'SaiaIcon mid': SaiaMidIcon,
        'Saia Plissada': SaiaPlissadaIcon,
        'Saia plissada': SaiaPlissadaIcon,
        'SaiaIcon plissada': SaiaPlissadaIcon,
        'Saia': SaiaIcon,
        'SaiaIcon': SaiaIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('curta')) return SaiaCurtaIcon;
      if (lowerSubcategoryName.includes('jeans')) return SaiaJeansIcon;
      if (lowerSubcategoryName.includes('lápis') || lowerSubcategoryName.includes('lapis')) return SaiaLapisIcon;
      if (lowerSubcategoryName.includes('longa')) return SaiaLongaIcon;
      if (lowerSubcategoryName.includes('midi') || lowerSubcategoryName.includes('mid')) return SaiaMidIcon;
      if (lowerSubcategoryName.includes('plissada')) return SaiaPlissadaIcon;
      if (lowerSubcategoryName.includes('SaiaIcon')) return SaiaIcon;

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
      // Ícones SVG de Shorts e Bermudas
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Bermuda Cargo': BermudaCargoIcon,
        'Bermuda cargo': BermudaCargoIcon,
        'bermuda cargo': BermudaCargoIcon,
        'Cargo': BermudaCargoIcon,
        'cargo': BermudaCargoIcon,
        'Bermuda Esportiva': BermudaEsportivaIcon,
        'Bermuda esportiva': BermudaEsportivaIcon,
        'bermuda esportiva': BermudaEsportivaIcon,
        'Esportiva': BermudaEsportivaIcon,
        'Esportivo': BermudaEsportivaIcon,
        'esportiva': BermudaEsportivaIcon,
        'esportivo': BermudaEsportivaIcon,
        'Bermuda Jeans': BermudaJeansIcon,
        'Bermuda jeans': BermudaJeansIcon,
        'bermuda jeans': BermudaJeansIcon,
        'Jeans': BermudaJeansIcon,
        'jeans': BermudaJeansIcon,
        'Bermuda Moletom': BermudaMoletomIcon,
        'Bermuda moletom': BermudaMoletomIcon,
        'bermuda moletom': BermudaMoletomIcon,
        'Moletom': BermudaMoletomIcon,
        'moletom': BermudaMoletomIcon,
        'Bermuda Sarja': BermudaSarjaIcon,
        'Bermuda sarja': BermudaSarjaIcon,
        'bermuda sarja': BermudaSarjaIcon,
        'Sarja': BermudaSarjaIcon,
        'sarja': BermudaSarjaIcon,
        'Short de Praia': ShortPraiaIcon,
        'Short de praia': ShortPraiaIcon,
        'short de praia': ShortPraiaIcon,
        'Short Praia': ShortPraiaIcon,
        'Short praia': ShortPraiaIcon,
        'short praia': ShortPraiaIcon,
        'Praia': ShortPraiaIcon,
        'praia': ShortPraiaIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('cargo')) return BermudaCargoIcon;
      if (lowerSubcategoryName.includes('esportiva') || lowerSubcategoryName.includes('esportivo')) return BermudaEsportivaIcon;
      if (lowerSubcategoryName.includes('jeans')) return BermudaJeansIcon;
      if (lowerSubcategoryName.includes('moletom')) return BermudaMoletomIcon;
      if (lowerSubcategoryName.includes('sarja')) return BermudaSarjaIcon;
      if (lowerSubcategoryName.includes('praia') || lowerSubcategoryName.includes('short')) return ShortPraiaIcon;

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
      // Ícones SVG de Bolsas e Acessórios
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Anéis': AnelIcon,
        'Anel': AnelIcon,
        'AnelIcon': AnelIcon,
        'aneis': AnelIcon,
        'Bijuterias': BijuteriaIcon,
        'Bijuteria': BijuteriaIcon,
        'bijuterias': BijuteriaIcon,
        'BijuteriaIcon': BijuteriaIcon,
        'Bolsa': BolsaIcon,
        'BolsaIcon': BolsaIcon,
        'Boné': BoneIcon,
        'Bone': BoneIcon,
        'boné': BoneIcon,
        'BoneIcon': BoneIcon,
        'Brinco': BrincoIcon,
        'BrincoIcon': BrincoIcon,
        'Cachecol': CachecolIcon,
        'CachecolIcon': CachecolIcon,
        'Carteira': CarteiraIcon,
        'CarteiraIcon': CarteiraIcon,
        'Chapeu': ChapeuIcon,
        'Chapeu e Gorro': ChapeuIcon, // Assumindo que usa o ícone de chapéu
        'ChapeuIcon': ChapeuIcon,
        'ChapeuIcon e GorroIcon': ChapeuIcon,
        'Cinto': CintoIcon,
        'CintoIcon': CintoIcon,
        'Gorro': GorroIcon,
        'GorroIcon': GorroIcon,
        'Gravata': GravataIcon,
        'GravataIcon': GravataIcon,
        'Joias': JoiasIcon,
        'Joia': JoiasIcon,
        'JoiasIcon': JoiasIcon,
        'joia': JoiasIcon,
        'Luva': LuvaIcon,
        'LuvaIcon': LuvaIcon,
        'Mochila': MochilaIcon,
        'MochilaIcon': MochilaIcon,
        'Óculos': OculosIcon,
        'Oculos': OculosIcon,
        'OculosIcon': OculosIcon,
        'Relógio': RelogioIcon,
        'Relogio': RelogioIcon,
        'relógio': RelogioIcon,
        'RelogioIcon': RelogioIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('AnelIcon') || lowerSubcategoryName.includes('anéis')) return AnelIcon;
      if (lowerSubcategoryName.includes('BijuteriaIcon')) return BijuteriaIcon;
      if (lowerSubcategoryName.includes('BolsaIcon')) return BolsaIcon;
      if (lowerSubcategoryName.includes('boné') || lowerSubcategoryName.includes('BoneIcon')) return BoneIcon;
      if (lowerSubcategoryName.includes('BrincoIcon')) return BrincoIcon;
      if (lowerSubcategoryName.includes('CachecolIcon')) return CachecolIcon;
      if (lowerSubcategoryName.includes('CarteiraIcon')) return CarteiraIcon;
      if (lowerSubcategoryName.includes('ChapeuIcon')) return ChapeuIcon;
      if (lowerSubcategoryName.includes('CintoIcon')) return CintoIcon;
      if (lowerSubcategoryName.includes('GorroIcon')) return GorroIcon;
      if (lowerSubcategoryName.includes('GravataIcon')) return GravataIcon;
      if (lowerSubcategoryName.includes('joia')) return JoiasIcon;
      if (lowerSubcategoryName.includes('LuvaIcon')) return LuvaIcon;
      if (lowerSubcategoryName.includes('MochilaIcon')) return MochilaIcon;
      if (lowerSubcategoryName.includes('OculosIcon') || lowerSubcategoryName.includes('óculos')) return OculosIcon;
      if (lowerSubcategoryName.includes('RelogioIcon') || lowerSubcategoryName.includes('relógio')) return RelogioIcon;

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
      // Ícones SVG de Calçados
      const iconMap: Record<string, React.ComponentType<any>> = {
        'Bota': BotaIcon,
        'BotaIcon': BotaIcon,
        'Chinelo': ChineloIcon,
        'ChineloIcon': ChineloIcon,
        'Mocassim': MocassimIcon,
        'MocassimIcon': MocassimIcon,
        'Papete': PapeteIcon,
        'PapeteIcon': PapeteIcon,
        'Salto alto': SaltoAltoIcon,
        'Salto Alto': SaltoAltoIcon,
        'salto alto': SaltoAltoIcon,
        'Sandália Salto': SaltoAltoIcon,
        'Sandalia Salto': SaltoAltoIcon,
        'sandália salto': SaltoAltoIcon,
        'sandalia salto': SaltoAltoIcon,
        'Sandália Rasteira': SandaliaRasteiraIcon,
        'Sandalia Rasteira': SandaliaRasteiraIcon,
        'sandália rasteira': SandaliaRasteiraIcon,
        'sandalia rasteira': SandaliaRasteiraIcon,
        'Sapatenis': SapatenisIcon,
        'Sapatênis': SapatenisIcon,
        'SapatenisIcon': SapatenisIcon,
        'sapatênis': SapatenisIcon,
        'Sapato de Corrida': SapatoCorridaIcon,
        'Sapato de corrida': SapatoCorridaIcon,
        'sapato de corrida': SapatoCorridaIcon,
        'Sapato Social': SapatoSocialIcon,
        'Sapato social': SapatoSocialIcon,
        'sapato social': SapatoSocialIcon,
        'Scarpin': ScarpinIcon,
        'ScarpinIcon': ScarpinIcon,
        'Tênis': TenisIcon,
        'Tenis': TenisIcon,
        'tênis': TenisIcon,
        'TenisIcon': TenisIcon,
      };

      // Tentar correspondência exata primeiro
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
        if (key.toLowerCase() === lowerSubcategoryName) {
          return value;
        }
      }

      // Tentar correspondência parcial
      if (lowerSubcategoryName.includes('BotaIcon')) return BotaIcon;
      if (lowerSubcategoryName.includes('ChineloIcon')) return ChineloIcon;
      if (lowerSubcategoryName.includes('MocassimIcon')) return MocassimIcon;
      if (lowerSubcategoryName.includes('PapeteIcon')) return PapeteIcon;
      if (lowerSubcategoryName.includes('salto')) return SaltoAltoIcon;
      if (lowerSubcategoryName.includes('rasteira')) return SandaliaRasteiraIcon;
      if (lowerSubcategoryName.includes('SapatenisIcon') || lowerSubcategoryName.includes('sapatênis')) return SapatenisIcon;
      if (lowerSubcategoryName.includes('corrida')) return SapatoCorridaIcon;
      if (lowerSubcategoryName.includes('social') && lowerSubcategoryName.includes('sapato')) return SapatoSocialIcon;
      if (lowerSubcategoryName.includes('ScarpinIcon')) return ScarpinIcon;
      if (lowerSubcategoryName.includes('TenisIcon') || lowerSubcategoryName.includes('tênis')) return TenisIcon;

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
      // Ícones SVG de Calças
      const iconMap: Record<string, React.ComponentType<any>> = {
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
      if (iconMap[normalizedSubcategoryName]) {
        return iconMap[normalizedSubcategoryName];
      }

      // Tentar correspondência case-insensitive
      for (const [key, value] of Object.entries(iconMap)) {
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
  };

  const renderSubcategory = ({ item }: { item: Subcategory }) => {
    const isSelected = data.subcategoryId === item.id;
    const subcategoryIcon = getSubcategoryIcon(item.name, data.categoryName || '');

    // Validar se o ícone é um componente válido
    const isValidIcon = subcategoryIcon && typeof subcategoryIcon === 'function';
    
    // Tamanho menor para o ícone "Outro", maior para o ícone "Body"
    const isOutroIcon = subcategoryIcon === OutrosIcon;
    const isBodyIcon = subcategoryIcon === BodyIcon;
    const iconSize = isOutroIcon ? 48 : (isBodyIcon ? 75 : 56);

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
          <View className="w-20 h-20 bg-transparent rounded-lg items-center justify-center mr-4 overflow-hidden">
            {isValidIcon ? (
              <SvgIcon
                Svg={subcategoryIcon}
                width={iconSize}
                height={iconSize}
                color="#000000"
              />
            ) : (
              <Ionicons 
                name="shirt-outline" 
                size={iconSize}
                color="#000000" 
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
            // Recarregar subcategorias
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
