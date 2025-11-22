import { supabase } from "../lib/supabase";

/**
 * Cria ou atualiza seção AUTO baseada na categoria do produto
 * Esta função deve ser chamada quando um produto é criado ou atualizado
 */
export async function ensureAutoSectionForCategory(
  sellerId: string,
  categoryId: string,
  categoryName: string,
  userId: string
): Promise<string | null> {
  try {
    // Gerar slug a partir do nome da categoria
    const slug = categoryName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    // Verificar se já existe seção AUTO para esta categoria
    const { data: existingSection, error: checkError } = await supabase
      .from("seller_store_sections")
      .select("id")
      .eq("seller_id", sellerId)
      .eq("slug", slug)
      .eq("section_type", "AUTO")
      .single();

    if (checkError && checkError.code !== "PGRST116") {
      // PGRST116 = nenhum resultado encontrado (é esperado)
      console.error("Erro ao verificar seção existente:", checkError);
      return null;
    }

    // Se já existe, retornar o ID
    if (existingSection) {
      return existingSection.id;
    }

    // Criar nova seção AUTO
      const { data: newSection, error: createError } = await supabase
        .from("seller_store_sections")
        .insert({
          seller_id: sellerId,
          name: categoryName,
          slug: slug,
          description: null,
          section_type: "AUTO",
          created_by: userId,
          is_active: true,
          sort_order: 0,
        })
        .select("id")
        .single();

    if (createError) {
      console.error("Erro ao criar seção AUTO:", createError);
      return null;
    }

    console.log(`✅ Seção AUTO criada: ${categoryName} (${newSection.id})`);
    return newSection.id;
  } catch (error) {
    console.error("Erro ao garantir seção AUTO:", error);
    return null;
  }
}

/**
 * Sincroniza produtos com seções AUTO baseadas em categoria
 * Adiciona produtos às seções AUTO correspondentes
 */
export async function syncProductToAutoSections(
  sellerId: string,
  productId: string,
  categoryId: string | null
): Promise<void> {
  if (!categoryId) return;

  try {
    // Buscar categoria do produto
    const { data: category, error: categoryError } = await supabase
      .from("product_categories")
      .select("id, name")
      .eq("id", categoryId)
      .single();

    if (categoryError || !category) {
      console.error("Erro ao buscar categoria:", categoryError);
      return;
    }

    // Buscar seção AUTO correspondente
    const slug = category.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const { data: section, error: sectionError } = await supabase
      .from("seller_store_sections")
      .select("id")
      .eq("seller_id", sellerId)
      .eq("slug", slug)
      .eq("section_type", "AUTO")
      .single();

    if (sectionError || !section) {
      console.log("Seção AUTO não encontrada, será criada na próxima sincronização");
      return;
    }

    // Verificar se produto já está na seção
    const { data: existing, error: checkError } = await supabase
      .from("seller_store_section_products")
      .select("id")
      .eq("section_id", section.id)
      .eq("product_id", productId)
      .single();

    if (checkError && checkError.code !== "PGRST116") {
      // Produto já está na seção ou erro real
      if (checkError.code === "PGRST116") {
        // Produto não está na seção, vamos adicionar
        const { error: insertError } = await supabase
          .from("seller_store_section_products")
          .insert({
            section_id: section.id,
            product_id: productId,
          });

        if (insertError) {
          console.error("Erro ao adicionar produto à seção AUTO:", insertError);
        }
      } else {
        console.error("Erro ao verificar produto na seção:", checkError);
      }
    }
  } catch (error) {
    console.error("Erro ao sincronizar produto com seções AUTO:", error);
  }
}

