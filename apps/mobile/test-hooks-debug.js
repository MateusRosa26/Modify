const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// ============================================================================
// CONFIGURAÇÃO DO SUPABASE - USANDO AS CONFIGURAÇÕES EXISTENTES
// ============================================================================

const supabaseUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM';

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ ERRO: Variáveis de ambiente do Supabase não encontradas!');
  console.error('SUPABASE_URL e SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ============================================================================
// FUNÇÕES DE TESTE DOS HOOKS
// ============================================================================

/**
 * Simula o useAllProducts com todos os relacionamentos
 */
async function testUseAllProducts() {
  console.log('🔄 Testando useAllProducts...');
  
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        id,
        name,
        description,
        price,
        sale_price,
        short_description,
        status,
        is_featured,
        sku,
        track_inventory,
        total_stock,
        is_in_stock,
        gender,
        views_count,
        favorites_count,
        sales_count,
        exclusivity_type,
        exclusivity_data,
        exclusivity_metadata,
        size_data,
        color_data,
        color_images,
        color_variants,
        inventory_data,
        cuidados_conservacao,
        tipo_estampa,
        category_id,
        seller_id,
        subcategory_id,
        size_chart_id,
        subcategory_size_chart_id,
        exclusivity_id,
        created_at,
        updated_at,
        published_at,
        slug,
        category:product_categories!category_id(
          id,
          name,
          slug,
          description
        ),
        seller:seller_profiles!seller_id(
          id,
          brand_name,
          bio,
          profile_image,
          average_rating,
          total_orders
        ),
        sizeTable:category_size_tables!size_chart_id(
          id,
          name,
          gender,
          sizes
        ),
        images:product_images!product_id(
          id,
          image,
          is_primary,
          order
        ),
        inventory:product_inventory!product_id(
          id,
          size_name,
          color_name,
          quantity,
          available_quantity,
          is_active,
          standard_colors!standard_color_id(
            name,
            hex_code
          )
        ),
        exclusivity:product_exclusivity!product_id(
          id,
          exclusivity_type,
          display_tag,
          is_highlighted,
          allow_restock,
          max_quantity,
          delivery_days
        ),
        quality:product_quality!product_id(
          id,
          finishing_points,
          performance_points,
          construction_points,
          grammage_points,
          total_points,
          is_verified,
          quality_levels!quality_level_id(
            id,
            name,
            description,
            display_name
          ),
          fabric_matrix!fabric_id(
            id,
            name,
            description,
            fabric_type,
            display_name
          )
        )
      `)
      .limit(3);

    if (error) {
      throw error;
    }

    console.log(`✅ useAllProducts: ${data?.length || 0} produtos encontrados`);
    return {
      success: true,
      count: data?.length || 0,
      products: data || [],
      error: null
    };
  } catch (error) {
    console.error(`❌ useAllProducts: ${error.message}`);
    return {
      success: false,
      count: 0,
      products: [],
      error: error.message
    };
  }
}

/**
 * Simula o useTrendingProducts
 */
async function testUseTrendingProducts() {
  console.log('🔄 Testando useTrendingProducts...');
  
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        id,
        name,
        price,
        sale_price,
        short_description,
        status,
        is_featured,
        seller_id,
        gender,
        views_count,
        favorites_count,
        sales_count,
        published_at,
        slug,
        category:product_categories!category_id(
          id,
          name
        ),
        seller:seller_profiles!seller_id(
          id,
          brand_name
        ),
        images:product_images!product_id(
          id,
          image,
          is_primary
        ),
        inventory:product_inventory!product_id(
          id,
          size_name,
          color_name,
          available_quantity,
          is_active
        ),
        exclusivity:product_exclusivity!product_id(
          id,
          exclusivity_type,
          display_tag
        )
      `)
      .order('views_count', { ascending: false })
      .limit(2);

    if (error) {
      throw error;
    }

    console.log(`✅ useTrendingProducts: ${data?.length || 0} produtos encontrados`);
    return {
      success: true,
      count: data?.length || 0,
      products: data || [],
      error: null
    };
  } catch (error) {
    console.error(`❌ useTrendingProducts: ${error.message}`);
    return {
      success: false,
      count: 0,
      products: [],
      error: error.message
    };
  }
}

/**
 * Simula o useNewProducts
 */
async function testUseNewProducts() {
  console.log('🔄 Testando useNewProducts...');
  
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        id,
        name,
        price,
        sale_price,
        short_description,
        status,
        is_featured,
        seller_id,
        gender,
        created_at,
        published_at,
        slug,
        category:product_categories!category_id(
          id,
          name
        ),
        seller:seller_profiles!seller_id(
          id,
          brand_name
        ),
        images:product_images!product_id(
          id,
          image,
          is_primary
        ),
        inventory:product_inventory!product_id(
          id,
          size_name,
          color_name,
          available_quantity,
          is_active
        ),
        exclusivity:product_exclusivity!product_id(
          id,
          exclusivity_type,
          display_tag
        )
      `)
      .order('created_at', { ascending: false })
      .limit(2);

    if (error) {
      throw error;
    }

    console.log(`✅ useNewProducts: ${data?.length || 0} produtos encontrados`);
    return {
      success: true,
      count: data?.length || 0,
      products: data || [],
      error: null
    };
  } catch (error) {
    console.error(`❌ useNewProducts: ${error.message}`);
    return {
      success: false,
      count: 0,
      products: [],
      error: error.message
    };
  }
}

/**
 * Simula o useProductQuality
 */
async function testUseProductQuality() {
  console.log('🔄 Testando useProductQuality...');
  
  try {
    // Primeiro pegar alguns IDs de produtos
    const { data: products } = await supabase
      .from('products')
      .select('id')
      .limit(2);

    if (!products || products.length === 0) {
      return {
        success: true,
        count: 0,
        qualityData: new Map(),
        qualityLevels: [],
        fabrics: [],
        error: 'Nenhum produto encontrado para testar qualidade'
      };
    }

    const productIds = products.map(p => p.id);

    // Buscar dados de qualidade
    const { data: qualityData, error: qualityError } = await supabase
      .from('product_quality')
      .select(`
        id,
        product_id,
        finishing_points,
        performance_points,
        construction_points,
        grammage_points,
        total_points,
        quality_levels!quality_level_id(
          id,
          name,
          display_name,
          description
        ),
        fabric_matrix!fabric_id(
          id,
          name,
          display_name,
          fabric_type,
          description
        )
      `)
      .in('product_id', productIds);

    if (qualityError) {
      throw qualityError;
    }

    // Buscar níveis de qualidade
    const { data: qualityLevels, error: levelsError } = await supabase
      .from('quality_levels')
      .select('*')
      .limit(5);

    if (levelsError) {
      throw levelsError;
    }

    // Buscar tecidos
    const { data: fabrics, error: fabricsError } = await supabase
      .from('fabric_matrix')
      .select('*')
      .limit(10);

    if (fabricsError) {
      throw fabricsError;
    }

    console.log(`✅ useProductQuality: ${qualityData?.length || 0} dados de qualidade encontrados`);
    return {
      success: true,
      count: qualityData?.length || 0,
      qualityData: qualityData || [],
      qualityLevels: qualityLevels || [],
      fabrics: fabrics || [],
      error: null
    };
  } catch (error) {
    console.error(`❌ useProductQuality: ${error.message}`);
    return {
      success: false,
      count: 0,
      qualityData: [],
      qualityLevels: [],
      fabrics: [],
      error: error.message
    };
  }
}

/**
 * Testa a estrutura das tabelas
 */
async function testTableStructure() {
  console.log('🔄 Testando estrutura das tabelas...');
  
  const tables = [
    'products',
    'product_categories',
    'seller_profiles',
    'product_images',
    'product_inventory',
    'product_exclusivity',
    'quality_levels',
    'fabric_matrix',
    'product_quality',
    'category_size_tables',
    'standard_colors'
  ];

  const results = {};

  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);

      if (error) {
        results[table] = {
          exists: false,
          error: error.message,
          sampleData: null
        };
      } else {
        results[table] = {
          exists: true,
          error: null,
          sampleData: data?.[0] || null,
          columns: data?.[0] ? Object.keys(data[0]) : []
        };
      }
    } catch (error) {
      results[table] = {
        exists: false,
        error: error.message,
        sampleData: null
      };
    }
  }

  console.log('✅ Estrutura das tabelas verificada');
  return results;
}

// ============================================================================
// FUNÇÃO PRINCIPAL DE TESTE
// ============================================================================

async function runAllTests() {
  console.log('🚀 Iniciando testes dos hooks refatorados...\n');

  const startTime = Date.now();
  const results = {
    timestamp: new Date().toISOString(),
    duration: 0,
    tests: {}
  };

  try {
    // Executar todos os testes
    results.tests.allProducts = await testUseAllProducts();
    results.tests.trendingProducts = await testUseTrendingProducts();
    results.tests.newProducts = await testUseNewProducts();
    results.tests.productQuality = await testUseProductQuality();
    results.tests.tableStructure = await testTableStructure();

    // Calcular duração
    results.duration = Date.now() - startTime;

    // Salvar resultados em arquivo
    const outputPath = path.join(__dirname, 'hooks-test-results.json');
    fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));

    // Resumo dos resultados
    console.log('\n📊 RESUMO DOS TESTES:');
    console.log('================================');
    console.log(`⏱️  Duração total: ${results.duration}ms`);
    console.log(`📁 Resultados salvos em: ${outputPath}`);
    console.log('\n📈 Resultados por teste:');
    
    Object.entries(results.tests).forEach(([testName, result]) => {
      if (testName === 'tableStructure') {
        const existingTables = Object.values(result).filter(t => t.exists).length;
        const totalTables = Object.keys(result).length;
        console.log(`  ${testName}: ${existingTables}/${totalTables} tabelas existem`);
      } else {
        const status = result.success ? '✅' : '❌';
        const count = result.count || 0;
        console.log(`  ${status} ${testName}: ${count} itens encontrados`);
        if (result.error) {
          console.log(`    Erro: ${result.error}`);
        }
      }
    });

    // Análise detalhada do primeiro produto
    if (results.tests.allProducts.products.length > 0) {
      const firstProduct = results.tests.allProducts.products[0];
      console.log('\n🔍 ANÁLISE DO PRIMEIRO PRODUTO:');
      console.log('================================');
      console.log(`ID: ${firstProduct.id}`);
      console.log(`Nome: ${firstProduct.name}`);
      console.log(`Preço: R$ ${firstProduct.price}`);
      console.log(`Categoria: ${firstProduct.category ? '✅' : '❌'}`);
      console.log(`Vendedor: ${firstProduct.seller ? '✅' : '❌'}`);
      console.log(`Imagens: ${firstProduct.images?.length || 0}`);
      console.log(`Estoque: ${firstProduct.inventory?.length || 0} itens`);
      console.log(`Exclusividade: ${firstProduct.exclusivity ? '✅' : '❌'}`);
      console.log(`Qualidade: ${firstProduct.quality ? '✅' : '❌'}`);
      console.log(`Size Data: ${firstProduct.size_data ? '✅' : '❌'}`);
      console.log(`Color Data: ${firstProduct.color_data ? '✅' : '❌'}`);
      console.log(`Color Variants: ${firstProduct.color_variants ? '✅' : '❌'}`);
      console.log(`Inventory Data: ${firstProduct.inventory_data ? '✅' : '❌'}`);
    }

    console.log('\n🎉 Testes concluídos com sucesso!');
    console.log(`📄 Verifique o arquivo: ${outputPath}`);

  } catch (error) {
    console.error('\n💥 Erro durante os testes:', error.message);
    results.error = error.message;
    results.duration = Date.now() - startTime;
    
    const outputPath = path.join(__dirname, 'hooks-test-results.json');
    fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
    
    process.exit(1);
  }
}

// ============================================================================
// EXECUTAR TESTES
// ============================================================================

if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  runAllTests,
  testUseAllProducts,
  testUseTrendingProducts,
  testUseNewProducts,
  testUseProductQuality,
  testTableStructure
};
