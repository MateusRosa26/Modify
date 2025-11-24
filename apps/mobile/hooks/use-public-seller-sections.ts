import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { PublicSellerProduct } from "./products";

export interface PublicSellerSection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  section_type: 'AUTO' | 'MANUAL' | 'FILTER';
  display_limit: number | null;
  sort_order: number;
  products: PublicSellerProduct[];
}

export function usePublicSellerSections(sellerId: string) {
  console.log("🚀 usePublicSellerSections CHAMADO com sellerId:", sellerId);
  
  return useQuery({
    queryKey: ["public-seller-sections", sellerId],
    queryFn: async (): Promise<PublicSellerSection[]> => {
      console.log("🔥 usePublicSellerSections queryFn EXECUTANDO para sellerId:", sellerId);
      
      if (!sellerId) {
        console.log("❌ usePublicSellerSections: sellerId vazio");
        return [];
      }

      console.log("🔍 usePublicSellerSections: Buscando seções para sellerId:", sellerId);

      // 1. Buscar seções ativas do vendedor (MANUAL e AUTO existentes no banco)
      const { data: sections, error: sectionsError } = await supabase
        .from("seller_store_sections")
        .select("*")
        .eq("seller_id", sellerId)
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (sectionsError) {
        console.error("❌ Erro ao buscar seções:", sectionsError);
        console.error("❌ Código do erro:", sectionsError.code);
        console.error("❌ Mensagem do erro:", sectionsError.message);
        console.error("❌ Detalhes completos:", JSON.stringify(sectionsError, null, 2));
        return [];
      }

      console.log("📦 Seções encontradas no banco:", sections?.length || 0);
      if (sections && sections.length > 0) {
        sections.forEach((s: any) => {
          console.log(`  - ${s.name} (${s.section_type}) - ID: ${s.id} - Ativa: ${s.is_active} - Sort: ${s.sort_order}`);
        });
      } else {
        console.warn("⚠️ Nenhuma seção encontrada no banco para sellerId:", sellerId);
      }

      // 2. Buscar categorias dos produtos do vendedor para criar seções AUTO dinâmicas
      const { data: products, error: productsError } = await supabase
        .from("products")
        .select(`
          category_id,
          categories:category_id(
            id,
            name,
            slug
          )
        `)
        .eq("seller_id", sellerId)
        .eq("status", "ACTIVE")
        .not("category_id", "is", null);

      if (productsError) {
        console.error("❌ Erro ao buscar produtos para categorias:", productsError);
      }

      // 3. Extrair categorias únicas dos produtos
      const categoryMap = new Map<string, { id: string; name: string; slug: string }>();
      if (products) {
        products.forEach((p: any) => {
          if (p.categories && p.category_id) {
            categoryMap.set(p.category_id, p.categories);
          }
        });
      }

      console.log("📦 Categorias encontradas nos produtos:", categoryMap.size);

      // 4. Criar seções AUTO dinâmicas para categorias que não têm seção no banco
      const existingAutoSections = (sections || []).filter((s: any) => s.section_type === "AUTO");
      const existingAutoCategoryIds = new Set(
        existingAutoSections.map((s: any) => {
          // Tentar encontrar o category_id da seção AUTO pelo nome
          // Isso será feito na busca de produtos abaixo
          return s.name.toLowerCase();
        })
      );

      const dynamicAutoSections: any[] = [];
      categoryMap.forEach((category, categoryId) => {
        // Verificar se já existe seção AUTO para esta categoria
        const hasAutoSection = existingAutoSections.some((s: any) => 
          s.name.toLowerCase() === category.name.toLowerCase()
        );

        if (!hasAutoSection) {
          // Criar seção AUTO dinâmica (não salva no banco, apenas para exibição)
          const slug = category.name
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");

          dynamicAutoSections.push({
            id: `auto-dynamic-${categoryId}`,
            name: category.name,
            slug: slug,
            description: null,
            section_type: "AUTO" as const,
            display_limit: null,
            sort_order: 9999, // Colocar no final
            is_active: true,
            seller_id: sellerId,
            category_id: categoryId, // Guardar para busca de produtos
          });
        }
      });

      console.log("📦 Seções AUTO dinâmicas criadas:", dynamicAutoSections.length);

      // 5. Combinar seções do banco com seções AUTO dinâmicas
      const allSections = [...(sections || []), ...dynamicAutoSections];
      
      console.log("📦 Total de seções (banco + dinâmicas):", allSections.length);

      // 6. Para cada seção, buscar produtos
      const sectionsWithProducts = await Promise.all(
        allSections.map(async (section: any) => {
          let products: PublicSellerProduct[] = [];

          if (section.section_type === "AUTO") {
            // Para AUTO: buscar produtos pela categoria
            let categoryId = section.category_id; // Se for seção dinâmica, já temos o ID
            
            if (!categoryId) {
              // Se não tiver category_id, buscar pelo nome (seções do banco)
              const { data: category } = await supabase
                .from("product_categories")
                .select("id, name")
                .ilike("name", section.name)
                .single();
              
              if (category) {
                categoryId = category.id;
              } else {
                console.warn(`⚠️ Categoria não encontrada para seção AUTO: ${section.name}`);
                return {
                  id: section.id,
                  name: section.name,
                  slug: section.slug,
                  description: section.description,
                  section_type: section.section_type,
                  display_limit: section.display_limit,
                  sort_order: section.sort_order,
                  products: [],
                };
              }
            }

            if (categoryId) {
              const { data: productsData, error: productsError } = await supabase
                .from("products")
                .select(`
                  id,
                  name,
                  description,
                  price,
                  sale_price,
                  slug,
                  status,
                  gender,
                  category_id,
                  categories:category_id(
                    id,
                    name,
                    slug
                  ),
                  images:product_images(
                    id,
                    image,
                    alt_text,
                    is_primary
                  )
                `)
                .eq("seller_id", sellerId)
                .eq("category_id", categoryId)
                .eq("status", "ACTIVE")
                .order("is_featured", { ascending: false })
                .order("created_at", { ascending: false })
                .limit(section.display_limit || 50);

              if (!productsError && productsData) {
                products = productsData.map((p: any) => ({
                  ...p,
                  category: p.categories,
                })) as PublicSellerProduct[];
              }
            }
          } else if (section.section_type === "MANUAL") {
            // Para MANUAL: buscar produtos da tabela de relacionamento
            console.log(`🔍 Buscando produtos para seção MANUAL: ${section.name} (${section.id})`);
            
            const { data: sectionProducts, error: sectionProductsError } = await supabase
              .from("seller_store_section_products")
              .select(`
                product_id,
                sort_order,
                product:products(
                  id,
                  name,
                  description,
                  price,
                  sale_price,
                  slug,
                  status,
                  gender,
                  category_id,
                  categories:category_id(
                    id,
                    name,
                    slug
                  ),
                  images:product_images(
                    id,
                    image,
                    alt_text,
                    is_primary
                  )
                )
              `)
              .eq("section_id", section.id)
              .order("sort_order", { ascending: true })
              .limit(section.display_limit || 50);

            if (sectionProductsError) {
              console.error(`❌ Erro ao buscar produtos da seção ${section.name}:`, sectionProductsError);
              console.error(`❌ Detalhes do erro:`, JSON.stringify(sectionProductsError, null, 2));
            } else {
              console.log(`✅ Produtos encontrados para seção ${section.name}:`, sectionProducts?.length || 0);
            }

            if (!sectionProductsError && sectionProducts) {
              products = sectionProducts
                .map((sp: any) => {
                  if (!sp.product) {
                    console.warn("⚠️ Produto nulo na seção:", section.name, "product_id:", sp.product_id);
                    return null;
                  }
                  // Filtrar apenas produtos ativos
                  if (sp.product.status !== "ACTIVE") {
                    console.warn("⚠️ Produto inativo na seção:", section.name, "product_id:", sp.product.id);
                    return null;
                  }
                  return {
                    ...sp.product,
                    category: sp.product.categories,
                  };
                })
                .filter((p: any) => p !== null) as PublicSellerProduct[];
              
              console.log(`✅ Produtos ativos após filtro para seção ${section.name}:`, products.length);
            } else {
              console.warn(`⚠️ Nenhum produto encontrado ou erro na busca para seção ${section.name}`);
            }
          } else if (section.section_type === "FILTER") {
            // Para FILTER: aplicar critérios de filtro (implementar no futuro)
            // Por enquanto, retornar array vazio
            products = [];
          }

          // Filtrar produtos que têm pelo menos uma imagem válida
          const productsWithImages = products.filter((p) => {
            const hasValidImage = (
              p.images &&
              p.images.length > 0 &&
              p.images.some((img: any) => img && img.image && img.image.trim() !== "")
            );
            if (!hasValidImage && section.section_type === "MANUAL") {
              console.warn(`⚠️ Produto sem imagem válida na seção ${section.name}:`, p.id, p.name);
            }
            return hasValidImage;
          });
          
          if (section.section_type === "MANUAL" && products.length > 0 && productsWithImages.length === 0) {
            console.error(`❌ Seção MANUAL ${section.name} tem ${products.length} produtos mas nenhum com imagem válida!`);
          }
          
          return {
            id: section.id,
            name: section.name,
            slug: section.slug,
            description: section.description,
            section_type: section.section_type,
            display_limit: section.display_limit,
            sort_order: section.sort_order,
            products: productsWithImages,
          };
        })
      );

      // Filtrar seções que têm produtos
      // TEMPORÁRIO: Mostrar seções MANUAL mesmo sem produtos para debug
      // TODO: Remover isso depois de identificar o problema
      const filteredSections = sectionsWithProducts.filter((section) => {
        const hasProducts = section.products.length > 0;
        if (!hasProducts) {
          if (section.section_type === "MANUAL") {
            console.warn(`⚠️ Seção MANUAL sem produtos: ${section.name} (${section.id}) - MAS VAMOS MOSTRAR PARA DEBUG`);
            // TEMPORÁRIO: Mostrar seção MANUAL mesmo sem produtos
            return true;
          }
          return false;
        }
        return hasProducts;
      });
      
      console.log(`✅ Seções com produtos: ${filteredSections.length} de ${sectionsWithProducts.length}`);
      filteredSections.forEach((section) => {
        console.log(`  - ${section.name} (${section.section_type}): ${section.products.length} produtos`);
      });
      
      // Log de seções filtradas para debug
      const filteredOut = sectionsWithProducts.filter((section) => section.products.length === 0);
      if (filteredOut.length > 0) {
        console.warn(`⚠️ Seções filtradas (sem produtos): ${filteredOut.length}`);
        filteredOut.forEach((section) => {
          console.warn(`  - ${section.name} (${section.section_type}) - ID: ${section.id}`);
        });
      }
      
      return filteredSections;
    },
    enabled: !!sellerId,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

