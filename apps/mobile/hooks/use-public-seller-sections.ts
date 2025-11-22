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
  return useQuery({
    queryKey: ["public-seller-sections", sellerId],
    queryFn: async (): Promise<PublicSellerSection[]> => {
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
        return [];
      }

      console.log("📦 Seções encontradas no banco:", sections?.length || 0);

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
                product:products!inner(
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
              .eq("product.status", "ACTIVE")
              .order("sort_order", { ascending: true })
              .limit(section.display_limit || 50);

            if (sectionProductsError) {
              console.error(`❌ Erro ao buscar produtos da seção ${section.name}:`, sectionProductsError);
            } else {
              console.log(`✅ Produtos encontrados para seção ${section.name}:`, sectionProducts?.length || 0);
            }

            if (!sectionProductsError && sectionProducts) {
              products = sectionProducts
                .map((sp: any) => {
                  if (!sp.product) {
                    console.warn("⚠️ Produto nulo na seção:", section.name);
                    return null;
                  }
                  return {
                    ...sp.product,
                    category: sp.product.categories,
                  };
                })
                .filter((p: any) => p !== null) as PublicSellerProduct[];
            }
          } else if (section.section_type === "FILTER") {
            // Para FILTER: aplicar critérios de filtro (implementar no futuro)
            // Por enquanto, retornar array vazio
            products = [];
          }

          return {
            id: section.id,
            name: section.name,
            slug: section.slug,
            description: section.description,
            section_type: section.section_type,
            display_limit: section.display_limit,
            sort_order: section.sort_order,
            products: products.filter((p) => {
              // Filtrar produtos que têm pelo menos uma imagem válida
              return (
                p.images &&
                p.images.length > 0 &&
                p.images.some((img: any) => img && img.image && img.image.trim() !== "")
              );
            }),
          };
        })
      );

      // Filtrar seções que têm produtos
      const filteredSections = sectionsWithProducts.filter((section) => section.products.length > 0);
      
      console.log(`✅ Seções com produtos: ${filteredSections.length} de ${sectionsWithProducts.length}`);
      filteredSections.forEach((section) => {
        console.log(`  - ${section.name}: ${section.products.length} produtos`);
      });
      
      return filteredSections;
    },
    enabled: !!sellerId,
  });
}

