import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuthSupabase } from "./use-auth-supabase";

export interface SellerStoreSection {
  id: string;
  seller_id: string;
  name: string;
  slug: string;
  description: string | null;
  section_type: 'AUTO' | 'MANUAL' | 'FILTER';
  is_active: boolean;
  sort_order: number;
  display_limit: number | null;
  filter_criteria: any | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  // Relacionamentos
  products_count?: number;
}

export interface CreateSectionData {
  name: string;
  description?: string;
  section_type: 'AUTO' | 'MANUAL' | 'FILTER';
  display_limit?: number;
  filter_criteria?: any;
}

export interface UpdateSectionData {
  name?: string;
  description?: string;
  is_active?: boolean;
  sort_order?: number;
  display_limit?: number;
  filter_criteria?: any;
}

export function useSellerStoreSections() {
  const { user } = useAuthSupabase();
  const queryClient = useQueryClient();

  // Buscar seller_profile do usuário
  const { data: sellerProfile } = useQuery({
    queryKey: ["seller-profile", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from("seller_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

      // Buscar seções do vendedor
      const {
        data: sections,
        isLoading,
        error,
        refetch,
      } = useQuery({
        queryKey: ["seller-store-sections", sellerProfile?.id],
        queryFn: async (): Promise<SellerStoreSection[]> => {
          if (!sellerProfile?.id) return [];

          // 1. Buscar seções existentes no banco
          const { data, error } = await supabase
            .from("seller_store_sections")
            .select("*")
            .eq("seller_id", sellerProfile.id)
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: false });

          if (error) {
            console.error("Erro ao buscar seções:", error);
            throw new Error("Erro ao carregar seções");
          }

          console.log("📦 Seções encontradas no banco:", data?.length || 0);

          // 2. Buscar categorias dos produtos para criar seções AUTO que faltam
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
            .eq("seller_id", sellerProfile.id)
            .eq("status", "ACTIVE")
            .not("category_id", "is", null);

          if (productsError) {
            console.error("Erro ao buscar produtos para categorias:", productsError);
          }

          // 3. Extrair categorias únicas
          const categoryMap = new Map<string, { id: string; name: string; slug: string }>();
          if (products) {
            products.forEach((p: any) => {
              if (p.categories && p.category_id) {
                categoryMap.set(p.category_id, p.categories);
              }
            });
          }

          // 4. Verificar quais categorias já têm seção AUTO
          const existingAutoSections = (data || []).filter((s: any) => s.section_type === "AUTO");
          const existingCategoryNames = new Set(
            existingAutoSections.map((s: any) => s.name.toLowerCase())
          );

          // 5. Criar seções AUTO que faltam no banco
          const sectionsToCreate: any[] = [];
          categoryMap.forEach((category, categoryId) => {
            if (!existingCategoryNames.has(category.name.toLowerCase())) {
              const slug = category.name
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-+|-+$/g, "");

              sectionsToCreate.push({
                seller_id: sellerProfile.id,
                name: category.name,
                slug: slug,
                description: null,
                section_type: "AUTO",
                created_by: user?.id || null,
                is_active: true,
                sort_order: 0,
              });
            }
          });

          // 6. Criar seções AUTO que faltam
          if (sectionsToCreate.length > 0) {
            console.log(`📦 Criando ${sectionsToCreate.length} seções AUTO que faltam...`);
            const { data: newSections, error: createError } = await supabase
              .from("seller_store_sections")
              .insert(sectionsToCreate)
              .select();

            if (createError) {
              console.error("Erro ao criar seções AUTO:", createError);
            } else {
              console.log(`✅ ${newSections?.length || 0} seções AUTO criadas`);
              // Adicionar às seções existentes
              if (newSections) {
                data?.push(...newSections);
              }
            }
          }

          console.log("📦 Tipos de seções:", data?.map((s: any) => ({ name: s.name, type: s.section_type })));

      // Buscar contagem de produtos para cada seção
      const sectionsWithCount = await Promise.all(
        (data || []).map(async (section: any) => {
          if (section.section_type === "AUTO") {
            // Para seções AUTO, contar produtos pela categoria
            // Buscar categoria pelo nome da seção
            const { data: category } = await supabase
              .from("product_categories")
              .select("id")
              .ilike("name", section.name)
              .single();

            if (!category) {
              return { ...section, products_count: 0 };
            }

            // Contar produtos do vendedor com essa categoria
            const { count, error: countError } = await supabase
              .from("products")
              .select("*", { count: "exact", head: true })
              .eq("seller_id", sellerProfile.id)
              .eq("category_id", category.id)
              .eq("status", "ACTIVE");

            return {
              ...section,
              products_count: countError ? 0 : (count || 0),
            };
          } else {
            // Para MANUAL e FILTER, contar da tabela de relacionamento
            const { count, error: countError } = await supabase
              .from("seller_store_section_products")
              .select("*", { count: "exact", head: true })
              .eq("section_id", section.id);

            return {
              ...section,
              products_count: countError ? 0 : (count || 0),
            };
          }
        })
      );

      return sectionsWithCount;
    },
    enabled: !!sellerProfile?.id,
  });

  // Criar seção
  const createSection = useMutation({
    mutationFn: async (sectionData: CreateSectionData): Promise<SellerStoreSection> => {
      if (!sellerProfile?.id || !user?.id) {
        throw new Error("Usuário não autenticado");
      }

      // Gerar slug a partir do nome
      const slug = sectionData.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      // Verificar se slug já existe
      const { data: existing } = await supabase
        .from("seller_store_sections")
        .select("id")
        .eq("seller_id", sellerProfile.id)
        .eq("slug", slug)
        .single();

      if (existing) {
        throw new Error("Já existe uma seção com esse nome");
      }

      const { data, error } = await supabase
        .from("seller_store_sections")
        .insert({
          seller_id: sellerProfile.id,
          name: sectionData.name,
          slug: slug,
          description: sectionData.description || null,
          section_type: sectionData.section_type,
          display_limit: sectionData.display_limit || null,
          filter_criteria: sectionData.filter_criteria || null,
          created_by: user.id,
          is_active: true,
          sort_order: 0,
        })
        .select()
        .single();

      if (error) {
        console.error("❌ Erro ao criar seção:", error);
        console.error("❌ Código do erro:", error.code);
        console.error("❌ Mensagem:", error.message);
        console.error("❌ Detalhes:", JSON.stringify(error, null, 2));
        throw new Error(`Erro ao criar seção: ${error.message}`);
      }

      console.log("✅ Seção criada com sucesso no banco:", {
        id: data.id,
        name: data.name,
        seller_id: data.seller_id,
        is_active: data.is_active,
        section_type: data.section_type
      });

      return { ...data, products_count: 0 };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-store-sections"] });
    },
  });

  // Atualizar seção
  const updateSection = useMutation({
    mutationFn: async ({
      sectionId,
      updates,
    }: {
      sectionId: string;
      updates: UpdateSectionData;
    }): Promise<SellerStoreSection> => {
      if (!sellerProfile?.id) {
        throw new Error("Usuário não autenticado");
      }

      // Se mudou o nome, atualizar slug (mas não para seções AUTO - manter slug original)
      const updateData: any = { ...updates };
      
      // Buscar seção atual para verificar o tipo
      const { data: currentSection } = await supabase
        .from("seller_store_sections")
        .select("section_type")
        .eq("id", sectionId)
        .single();

      // Só atualizar slug se não for AUTO (seções AUTO devem manter slug baseado na categoria)
      if (updates.name && currentSection?.section_type !== "AUTO") {
        const slug = updates.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");

        // Verificar se novo slug já existe (exceto a própria seção)
        const { data: existing } = await supabase
          .from("seller_store_sections")
          .select("id")
          .eq("seller_id", sellerProfile.id)
          .eq("slug", slug)
          .neq("id", sectionId)
          .single();

        if (existing) {
          throw new Error("Já existe uma seção com esse nome");
        }

        updateData.slug = slug;
      }

      const { data, error } = await supabase
        .from("seller_store_sections")
        .update({
          ...updateData,
          updated_at: new Date().toISOString(),
        })
        .eq("id", sectionId)
        .eq("seller_id", sellerProfile.id)
        .select()
        .single();

      if (error) {
        console.error("Erro ao atualizar seção:", error);
        throw new Error("Erro ao atualizar seção");
      }

      return { ...data, products_count: 0 };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-store-sections"] });
    },
  });

  // Deletar seção
  const deleteSection = useMutation({
    mutationFn: async (sectionId: string): Promise<void> => {
      if (!sellerProfile?.id) {
        throw new Error("Usuário não autenticado");
      }

      const { error } = await supabase
        .from("seller_store_sections")
        .delete()
        .eq("id", sectionId)
        .eq("seller_id", sellerProfile.id);

      if (error) {
        console.error("Erro ao deletar seção:", error);
        throw new Error("Erro ao deletar seção");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-store-sections"] });
    },
  });

  // Adicionar produto à seção (MANUAL)
  const addProductToSection = useMutation({
    mutationFn: async ({
      sectionId,
      productId,
    }: {
      sectionId: string;
      productId: string;
    }): Promise<void> => {
      const { error } = await supabase
        .from("seller_store_section_products")
        .insert({
          section_id: sectionId,
          product_id: productId,
        });

      if (error) {
        console.error("Erro ao adicionar produto:", error);
        throw new Error("Erro ao adicionar produto à seção");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-store-sections"] });
    },
  });

  // Remover produto da seção (MANUAL)
  const removeProductFromSection = useMutation({
    mutationFn: async ({
      sectionId,
      productId,
    }: {
      sectionId: string;
      productId: string;
    }): Promise<void> => {
      const { error } = await supabase
        .from("seller_store_section_products")
        .delete()
        .eq("section_id", sectionId)
        .eq("product_id", productId);

      if (error) {
        console.error("Erro ao remover produto:", error);
        throw new Error("Erro ao remover produto da seção");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-store-sections"] });
    },
  });

  // Buscar produtos de uma seção
  const useSectionProducts = (sectionId: string) => {
    return useQuery({
      queryKey: ["section-products", sectionId],
      queryFn: async () => {
        if (!sectionId) return [];

        // Buscar a seção para verificar o tipo
        const { data: sectionData } = await supabase
          .from("seller_store_sections")
          .select("section_type, seller_id")
          .eq("id", sectionId)
          .single();

        if (!sectionData) return [];

        // Se for AUTO, buscar produtos pela categoria
        if (sectionData.section_type === "AUTO") {
          // Buscar produtos do vendedor que têm a mesma categoria da seção
          // A seção AUTO tem slug baseado no nome da categoria
          const { data: section } = await supabase
            .from("seller_store_sections")
            .select("name, slug")
            .eq("id", sectionId)
            .single();

          if (!section) return [];

          // Buscar categoria pelo nome (slug)
          const { data: category } = await supabase
            .from("product_categories")
            .select("id, name")
            .ilike("name", section.name)
            .single();

          if (!category) return [];

          // Buscar produtos do vendedor com essa categoria
          const { data: products, error: productsError } = await supabase
            .from("products")
            .select(`
              id,
              name,
              price,
              sale_price,
              status,
              images:product_images(
                id,
                image,
                is_primary
              )
            `)
            .eq("seller_id", sectionData.seller_id)
            .eq("category_id", category.id)
            .eq("status", "ACTIVE")
            .order("created_at", { ascending: false });

          if (productsError) {
            console.error("Erro ao buscar produtos AUTO:", productsError);
            return [];
          }

          return (products || []).map((product: any) => ({
            id: `auto-${product.id}`,
            product_id: product.id,
            sort_order: 0,
            product: product,
          }));
        } else {
          // Para MANUAL e FILTER, buscar da tabela de relacionamento
          const { data, error } = await supabase
            .from("seller_store_section_products")
            .select(`
              id,
              product_id,
              sort_order,
              product:products(
                id,
                name,
                price,
                sale_price,
                status,
                images:product_images(
                  id,
                  image,
                  is_primary
                )
              )
            `)
            .eq("section_id", sectionId)
            .order("sort_order", { ascending: true });

          if (error) {
            console.error("Erro ao buscar produtos da seção:", error);
            return [];
          }

          return (data || []).map((item: any) => ({
            id: item.id,
            product_id: item.product_id,
            sort_order: item.sort_order,
            product: item.product,
          }));
        }
      },
      enabled: !!sectionId,
    });
  };

  return {
    sections: sections || [],
    isLoading,
    error,
    refetch,
    createSection: createSection.mutateAsync,
    updateSection: updateSection.mutateAsync,
    deleteSection: deleteSection.mutateAsync,
    addProductToSection: addProductToSection.mutateAsync,
    removeProductFromSection: removeProductFromSection.mutateAsync,
    useSectionProducts,
    isCreating: createSection.isPending,
    isUpdating: updateSection.isPending,
    isDeleting: deleteSection.isPending,
  };
}

