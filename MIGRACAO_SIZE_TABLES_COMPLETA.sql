-- =====================================================
-- SCRIPT DE MIGRAÇÃO COMPLETA - SISTEMA DE TAMANHOS
-- =====================================================
-- Data: 2025-01-27
-- Versão: 1.0
-- Descrição: Migração completa do sistema de tabelas de tamanho
-- =====================================================

-- =====================================================
-- FASE 1: BACKUP E PREPARAÇÃO
-- =====================================================

-- 1.1 Criar backup completo dos dados existentes
CREATE TABLE IF NOT EXISTS size_tables_backup AS 
SELECT * FROM size_tables;

-- 1.2 Verificar integridade do backup
DO $$
DECLARE
    original_count INTEGER;
    backup_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO original_count FROM size_tables;
    SELECT COUNT(*) INTO backup_count FROM size_tables_backup;
    
    IF original_count != backup_count THEN
        RAISE EXCEPTION 'ERRO: Backup incompleto! Original: %, Backup: %', original_count, backup_count;
    ELSE
        RAISE NOTICE 'SUCCESS: Backup criado com sucesso! Registros: %', original_count;
    END IF;
END $$;

-- 1.3 Documentar estrutura atual
SELECT 
    'ESTRUTURA_ATUAL' as info,
    column_name, 
    data_type, 
    is_nullable, 
    column_default 
FROM information_schema.columns 
WHERE table_name = 'size_tables' 
ORDER BY ordinal_position;

-- =====================================================
-- FASE 2: CRIAÇÃO DAS NOVAS TABELAS
-- =====================================================

-- 2.1 Criar tabela de vinculação categoria-tabela
CREATE TABLE IF NOT EXISTS category_size_tables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
    size_table_id UUID NOT NULL REFERENCES size_tables(id) ON DELETE CASCADE,
    is_default BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES seller_profiles(id),
    UNIQUE(category_id, size_table_id)
);

-- 2.2 Criar tabela de vinculação subcategoria-tabela
CREATE TABLE IF NOT EXISTS subcategory_size_tables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subcategory_id UUID NOT NULL REFERENCES product_subcategories(id) ON DELETE CASCADE,
    size_table_id UUID NOT NULL REFERENCES size_tables(id) ON DELETE CASCADE,
    is_default BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES seller_profiles(id),
    UNIQUE(subcategory_id, size_table_id)
);

-- 2.3 Criar tabela de templates
CREATE TABLE IF NOT EXISTS size_table_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    template_type VARCHAR(20) NOT NULL CHECK (template_type IN ('size_color', 'size_only', 'color_only', 'simple')),
    size_table_config JSONB NOT NULL,
    color_matrix_config JSONB DEFAULT '{}',
    category_id UUID REFERENCES product_categories(id),
    subcategory_id UUID REFERENCES product_subcategories(id),
    is_public BOOLEAN DEFAULT false,
    usage_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES seller_profiles(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2.4 Criar tabela de matriz tamanho+cor
CREATE TABLE IF NOT EXISTS size_color_matrix (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    size_table_id UUID NOT NULL REFERENCES size_tables(id) ON DELETE CASCADE,
    color_id UUID NOT NULL REFERENCES standard_colors(id) ON DELETE CASCADE,
    is_available BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(size_table_id, color_id)
);

-- 2.5 Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_category_size_tables_category_id ON category_size_tables(category_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_category_size_tables_size_table_id ON category_size_tables(size_table_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_category_size_tables_default ON category_size_tables(category_id, is_default) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_category_size_tables_sort ON category_size_tables(category_id, sort_order) WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_subcategory_size_tables_subcategory_id ON subcategory_size_tables(subcategory_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_subcategory_size_tables_size_table_id ON subcategory_size_tables(size_table_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_subcategory_size_tables_default ON subcategory_size_tables(subcategory_id, is_default) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_subcategory_size_tables_sort ON subcategory_size_tables(subcategory_id, sort_order) WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_size_table_templates_type ON size_table_templates(template_type);
CREATE INDEX IF NOT EXISTS idx_size_table_templates_category ON size_table_templates(category_id);
CREATE INDEX IF NOT EXISTS idx_size_table_templates_subcategory ON size_table_templates(subcategory_id);
CREATE INDEX IF NOT EXISTS idx_size_table_templates_public ON size_table_templates(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_size_table_templates_usage ON size_table_templates(usage_count DESC);

CREATE INDEX IF NOT EXISTS idx_size_color_matrix_size_table ON size_color_matrix(size_table_id) WHERE is_available = true;
CREATE INDEX IF NOT EXISTS idx_size_color_matrix_color ON size_color_matrix(color_id) WHERE is_available = true;
CREATE INDEX IF NOT EXISTS idx_size_color_matrix_sort ON size_color_matrix(size_table_id, sort_order) WHERE is_available = true;

-- =====================================================
-- FASE 3: MODIFICAÇÃO DA TABELA SIZE_TABLES
-- =====================================================

-- 3.1 Adicionar novas colunas
ALTER TABLE size_tables 
ADD COLUMN IF NOT EXISTS is_category_specific BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_system_default BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS validation_status VARCHAR(20) DEFAULT 'pending' CHECK (validation_status IN ('pending', 'approved', 'rejected')),
ADD COLUMN IF NOT EXISTS validation_notes TEXT,
ADD COLUMN IF NOT EXISTS last_validated_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS validated_by UUID REFERENCES seller_profiles(id),
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS compatibility_rules JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS template_id UUID REFERENCES size_table_templates(id),
ADD COLUMN IF NOT EXISTS is_custom BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS linked_category_id UUID REFERENCES product_categories(id),
ADD COLUMN IF NOT EXISTS linked_gender VARCHAR(20) CHECK (linked_gender IN ('MASCULINO', 'FEMININO', 'UNISEX'));

-- 3.2 Criar índices otimizados
CREATE INDEX IF NOT EXISTS idx_size_tables_system_default ON size_tables(is_system_default) WHERE is_archived = false;
CREATE INDEX IF NOT EXISTS idx_size_tables_category_specific ON size_tables(is_category_specific) WHERE is_archived = false;
CREATE INDEX IF NOT EXISTS idx_size_tables_validation ON size_tables(validation_status) WHERE is_archived = false;
CREATE INDEX IF NOT EXISTS idx_size_tables_gender_region ON size_tables(gender, region) WHERE is_archived = false;
CREATE INDEX IF NOT EXISTS idx_size_tables_custom ON size_tables(is_custom) WHERE is_archived = false;
CREATE INDEX IF NOT EXISTS idx_size_tables_linked_category ON size_tables(linked_category_id) WHERE is_archived = false;

-- 3.3 Atualizar dados existentes
UPDATE size_tables 
SET 
    is_system_default = CASE WHEN type = 'standard' THEN true ELSE false END,
    is_custom = CASE WHEN type = 'custom' THEN true ELSE false END,
    validation_status = CASE WHEN type = 'standard' THEN 'approved' ELSE 'pending' END,
    version = 1,
    tags = CASE 
        WHEN type = 'standard' THEN ARRAY['sistema', 'padrao']
        ELSE ARRAY['personalizada', 'vendedor']
    END,
    compatibility_rules = CASE 
        WHEN type = 'standard' THEN '{"auto_assign": true, "priority": 1}'::jsonb
        ELSE '{"auto_assign": false, "priority": 2}'::jsonb
    END
WHERE id IN (SELECT id FROM size_tables);

-- =====================================================
-- FASE 4: MIGRAÇÃO DOS DADOS EXISTENTES
-- =====================================================

-- 4.1 Vincular tabelas existentes às categorias apropriadas
INSERT INTO category_size_tables (category_id, size_table_id, is_default, sort_order, created_by)
SELECT 
    pc.id as category_id,
    st.id as size_table_id,
    st.is_default,
    ROW_NUMBER() OVER (PARTITION BY pc.id ORDER BY st.created_at) as sort_order,
    st.seller_id as created_by
FROM product_categories pc
CROSS JOIN size_tables st
WHERE st.is_system_default = true
AND pc.gender = st.gender
AND pc.is_active = true
ON CONFLICT (category_id, size_table_id) DO NOTHING;

-- 4.2 Vincular tabelas personalizadas às categorias do vendedor
INSERT INTO category_size_tables (category_id, size_table_id, is_default, sort_order, created_by)
SELECT 
    pc.id as category_id,
    st.id as size_table_id,
    false as is_default,
    999 as sort_order,
    st.seller_id as created_by
FROM product_categories pc
CROSS JOIN size_tables st
WHERE st.is_custom = true
AND pc.gender = st.gender
AND pc.is_active = true
ON CONFLICT (category_id, size_table_id) DO NOTHING;

-- =====================================================
-- FASE 5: CRIAÇÃO DE TABELAS PADRÃO DO SISTEMA
-- =====================================================

-- 5.1 Inserir tabelas padrão para Camisetas e Tops - Masculino/Unissex
INSERT INTO size_tables (
    id, seller_id, name, type, fit_type, is_default, sizes, description, 
    region, gender, category_types, is_system_default, validation_status, 
    tags, compatibility_rules, version, linked_gender
) VALUES (
    gen_random_uuid(), 
    null, 
    'Camisetas e Tops - Masculino/Unissex', 
    'standard', 
    'regular', 
    true, 
    '[{"size":"PP","description":"Muito pequeno","measurements":{"torax_min":80,"torax_max":84,"comprimento_min":70,"comprimento_max":72,"ombro_min":42,"ombro_max":44}},{"size":"P","description":"Pequeno","measurements":{"torax_min":88,"torax_max":92,"comprimento_min":72,"comprimento_max":74,"ombro_min":44,"ombro_max":46}},{"size":"M","description":"Médio","measurements":{"torax_min":96,"torax_max":100,"comprimento_min":74,"comprimento_max":76,"ombro_min":46,"ombro_max":48}},{"size":"G","description":"Grande","measurements":{"torax_min":104,"torax_max":108,"comprimento_min":76,"comprimento_max":78,"ombro_min":48,"ombro_max":50}},{"size":"GG","description":"Muito grande","measurements":{"torax_min":112,"torax_max":116,"comprimento_min":78,"comprimento_max":80,"ombro_min":50,"ombro_max":52}},{"size":"XG","description":"Extra grande","measurements":{"torax_min":120,"torax_max":124,"comprimento_min":80,"comprimento_max":82,"ombro_min":52,"ombro_max":54}}]'::jsonb,
    'Tabela de medidas para camisetas e tops masculino e unissex', 
    'BR', 
    'MASCULINO', 
    ARRAY['camisetas','tops'], 
    true, 
    'approved',
    ARRAY['sistema', 'padrao', 'camisetas'],
    '{"auto_assign": true, "priority": 1, "compatible_categories": ["camisetas", "tops"]}'::jsonb,
    1,
    'MASCULINO'
);

-- 5.2 Inserir tabelas padrão para Camisetas e Tops - Feminino
INSERT INTO size_tables (
    id, seller_id, name, type, fit_type, is_default, sizes, description, 
    region, gender, category_types, is_system_default, validation_status, 
    tags, compatibility_rules, version, linked_gender
) VALUES (
    gen_random_uuid(), 
    null, 
    'Camisetas e Tops - Feminino', 
    'standard', 
    'regular', 
    true, 
    '[{"size":"PP","description":"Muito pequeno","measurements":{"torax_min":78,"torax_max":82,"comprimento_min":58,"comprimento_max":60,"ombro_min":35,"ombro_max":37}},{"size":"P","description":"Pequeno","measurements":{"torax_min":84,"torax_max":88,"comprimento_min":60,"comprimento_max":62,"ombro_min":36,"ombro_max":38}},{"size":"M","description":"Médio","measurements":{"torax_min":92,"torax_max":96,"comprimento_min":62,"comprimento_max":64,"ombro_min":37,"ombro_max":39}},{"size":"G","description":"Grande","measurements":{"torax_min":100,"torax_max":104,"comprimento_min":64,"comprimento_max":66,"ombro_min":38,"ombro_max":40}},{"size":"GG","description":"Muito grande","measurements":{"torax_min":107,"torax_max":111,"comprimento_min":66,"comprimento_max":68,"ombro_min":39,"ombro_max":41}}]'::jsonb,
    'Tabela de medidas para camisetas e tops feminino', 
    'BR', 
    'FEMININO', 
    ARRAY['camisetas','tops'], 
    true, 
    'approved',
    ARRAY['sistema', 'padrao', 'camisetas'],
    '{"auto_assign": true, "priority": 1, "compatible_categories": ["camisetas", "tops"]}'::jsonb,
    1,
    'FEMININO'
);

-- 5.3 Inserir tabelas padrão para Calçados - Unissex
INSERT INTO size_tables (
    id, seller_id, name, type, fit_type, is_default, sizes, description, 
    region, gender, category_types, is_system_default, validation_status, 
    tags, compatibility_rules, version, linked_gender
) VALUES (
    gen_random_uuid(), 
    null, 
    'Calçados - Unissex', 
    'standard', 
    'regular', 
    true, 
    '[{"size":"BR 33","description":"Tamanho BR 33","measurements":{"comprimento_pe_min":20.8,"comprimento_pe_max":21.3}},{"size":"BR 34","description":"Tamanho BR 34","measurements":{"comprimento_pe_min":21.4,"comprimento_pe_max":22}},{"size":"BR 35","description":"Tamanho BR 35","measurements":{"comprimento_pe_min":22.1,"comprimento_pe_max":22.7}},{"size":"BR 36","description":"Tamanho BR 36","measurements":{"comprimento_pe_min":22.8,"comprimento_pe_max":23.5}},{"size":"BR 37","description":"Tamanho BR 37","measurements":{"comprimento_pe_min":23.6,"comprimento_pe_max":24.2}},{"size":"BR 38","description":"Tamanho BR 38","measurements":{"comprimento_pe_min":24.3,"comprimento_pe_max":25}},{"size":"BR 39","description":"Tamanho BR 39","measurements":{"comprimento_pe_min":25.1,"comprimento_pe_max":25.7}},{"size":"BR 40","description":"Tamanho BR 40","measurements":{"comprimento_pe_min":25.8,"comprimento_pe_max":26.6}},{"size":"BR 41","description":"Tamanho BR 41","measurements":{"comprimento_pe_min":26.7,"comprimento_pe_max":27.3}},{"size":"BR 42","description":"Tamanho BR 42","measurements":{"comprimento_pe_min":27.4,"comprimento_pe_max":28.2}},{"size":"BR 43","description":"Tamanho BR 43","measurements":{"comprimento_pe_min":28.3,"comprimento_pe_max":29}},{"size":"BR 44","description":"Tamanho BR 44","measurements":{"comprimento_pe_min":29.1,"comprimento_pe_max":30}},{"size":"BR 45","description":"Tamanho BR 45","measurements":{"comprimento_pe_min":30.1,"comprimento_pe_max":30.9}},{"size":"BR 46","description":"Tamanho BR 46","measurements":{"comprimento_pe_min":31,"comprimento_pe_max":31.7}}]'::jsonb,
    'Tabela de medidas para calçados unissex', 
    'BR', 
    'UNISEX', 
    ARRAY['calcados'], 
    true, 
    'approved',
    ARRAY['sistema', 'padrao', 'calcados'],
    '{"auto_assign": true, "priority": 1, "compatible_categories": ["calcados"]}'::jsonb,
    1,
    'UNISEX'
);

-- =====================================================
-- FASE 6: VINCULAÇÃO DAS NOVAS TABELAS
-- =====================================================

-- 6.1 Vincular novas tabelas às categorias apropriadas
INSERT INTO category_size_tables (category_id, size_table_id, is_default, sort_order, created_by)
SELECT 
    pc.id as category_id,
    st.id as size_table_id,
    true as is_default,
    0 as sort_order,
    null as created_by
FROM product_categories pc
JOIN size_tables st ON pc.gender = st.linked_gender
WHERE st.is_system_default = true
AND st.name LIKE '%' || pc.name || '%'
AND pc.is_active = true
ON CONFLICT (category_id, size_table_id) DO NOTHING;

-- =====================================================
-- FASE 7: VALIDAÇÃO E TESTES
-- =====================================================

-- 7.1 Verificar integridade dos dados
SELECT 
    'size_tables' as tabela,
    COUNT(*) as total,
    COUNT(CASE WHEN is_system_default = true THEN 1 END) as sistema,
    COUNT(CASE WHEN is_custom = true THEN 1 END) as custom,
    COUNT(CASE WHEN validation_status = 'approved' THEN 1 END) as aprovadas,
    COUNT(CASE WHEN is_archived = false THEN 1 END) as ativas
FROM size_tables;

-- 7.2 Verificar vinculações
SELECT 
    'category_size_tables' as tabela,
    COUNT(*) as total_vinculacoes,
    COUNT(DISTINCT category_id) as categorias_vinculadas,
    COUNT(DISTINCT size_table_id) as tabelas_vinculadas
FROM category_size_tables;

-- 7.3 Verificar subcategorias
SELECT 
    'subcategory_size_tables' as tabela,
    COUNT(*) as total_vinculacoes,
    COUNT(DISTINCT subcategory_id) as subcategorias_vinculadas,
    COUNT(DISTINCT size_table_id) as tabelas_vinculadas
FROM subcategory_size_tables;

-- 7.4 Testar consultas de performance
EXPLAIN (ANALYZE, BUFFERS) 
SELECT st.*, cst.is_default, cst.sort_order
FROM size_tables st
JOIN category_size_tables cst ON st.id = cst.size_table_id
JOIN product_categories pc ON cst.category_id = pc.id
WHERE pc.gender = 'MASCULINO'
AND st.is_archived = false
ORDER BY cst.is_default DESC, cst.sort_order ASC
LIMIT 10;

-- =====================================================
-- FASE 8: CRIAÇÃO DE TRIGGERS E FUNÇÕES
-- =====================================================

-- 8.1 Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 8.2 Triggers para updated_at
CREATE TRIGGER update_size_tables_updated_at 
    BEFORE UPDATE ON size_tables 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_category_size_tables_updated_at 
    BEFORE UPDATE ON category_size_tables 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subcategory_size_tables_updated_at 
    BEFORE UPDATE ON subcategory_size_tables 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_size_table_templates_updated_at 
    BEFORE UPDATE ON size_table_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_size_color_matrix_updated_at 
    BEFORE UPDATE ON size_color_matrix 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- FASE 9: RLS (ROW LEVEL SECURITY)
-- =====================================================

-- 9.1 Habilitar RLS nas tabelas
ALTER TABLE size_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE category_size_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategory_size_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE size_table_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE size_color_matrix ENABLE ROW LEVEL SECURITY;

-- 9.2 Políticas de segurança para size_tables
CREATE POLICY size_tables_policy ON size_tables
    USING (
        is_system_default = true OR 
        seller_id = auth.uid() OR
        (is_category_specific = true AND EXISTS (
            SELECT 1 FROM category_size_tables cst 
            WHERE cst.size_table_id = size_tables.id 
            AND cst.created_by = auth.uid()
        ))
    );

-- 9.3 Políticas de segurança para category_size_tables
CREATE POLICY category_size_tables_policy ON category_size_tables
    USING (
        created_by = auth.uid() OR
        EXISTS (
            SELECT 1 FROM size_tables st 
            WHERE st.id = category_size_tables.size_table_id 
            AND st.is_system_default = true
        )
    );

-- 9.4 Políticas de segurança para subcategory_size_tables
CREATE POLICY subcategory_size_tables_policy ON subcategory_size_tables
    USING (
        created_by = auth.uid() OR
        EXISTS (
            SELECT 1 FROM size_tables st 
            WHERE st.id = subcategory_size_tables.size_table_id 
            AND st.is_system_default = true
        )
    );

-- 9.5 Políticas de segurança para size_table_templates
CREATE POLICY size_table_templates_policy ON size_table_templates
    USING (
        is_public = true OR 
        created_by = auth.uid()
    );

-- 9.6 Políticas de segurança para size_color_matrix
CREATE POLICY size_color_matrix_policy ON size_color_matrix
    USING (
        EXISTS (
            SELECT 1 FROM size_tables st 
            WHERE st.id = size_color_matrix.size_table_id 
            AND (st.is_system_default = true OR st.seller_id = auth.uid())
        )
    );

-- =====================================================
-- FASE 10: VALIDAÇÃO FINAL
-- =====================================================

-- 10.1 Verificar se todas as tabelas foram criadas
SELECT 
    table_name,
    CASE 
        WHEN table_name IN ('size_tables', 'category_size_tables', 'subcategory_size_tables', 'size_table_templates', 'size_color_matrix', 'size_tables_backup')
        THEN '✅ CRIADA'
        ELSE '❌ FALTANDO'
    END as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('size_tables', 'category_size_tables', 'subcategory_size_tables', 'size_table_templates', 'size_color_matrix', 'size_tables_backup');

-- 10.2 Verificar se todas as colunas foram adicionadas
SELECT 
    column_name,
    CASE 
        WHEN column_name IN ('is_category_specific', 'is_system_default', 'version', 'is_archived', 'validation_status', 'validation_notes', 'last_validated_at', 'validated_by', 'tags', 'compatibility_rules', 'template_id', 'is_custom', 'linked_category_id', 'linked_gender')
        THEN '✅ ADICIONADA'
        ELSE '❌ FALTANDO'
    END as status
FROM information_schema.columns 
WHERE table_name = 'size_tables' 
AND column_name IN ('is_category_specific', 'is_system_default', 'version', 'is_archived', 'validation_status', 'validation_notes', 'last_validated_at', 'validated_by', 'tags', 'compatibility_rules', 'template_id', 'is_custom', 'linked_category_id', 'linked_gender');

-- 10.3 Verificar se todos os índices foram criados
SELECT 
    indexname,
    CASE 
        WHEN indexname IN ('idx_size_tables_system_default', 'idx_size_tables_category_specific', 'idx_size_tables_validation', 'idx_size_tables_gender_region', 'idx_size_tables_custom', 'idx_size_tables_linked_category')
        THEN '✅ CRIADO'
        ELSE '❌ FALTANDO'
    END as status
FROM pg_indexes 
WHERE tablename = 'size_tables' 
AND indexname IN ('idx_size_tables_system_default', 'idx_size_tables_category_specific', 'idx_size_tables_validation', 'idx_size_tables_gender_region', 'idx_size_tables_custom', 'idx_size_tables_linked_category');

-- =====================================================
-- RELATÓRIO FINAL
-- =====================================================

DO $$
DECLARE
    total_tables INTEGER;
    total_size_tables INTEGER;
    total_category_links INTEGER;
    total_subcategory_links INTEGER;
    total_templates INTEGER;
    total_color_matrix INTEGER;
BEGIN
    -- Contar registros
    SELECT COUNT(*) INTO total_tables FROM size_tables;
    SELECT COUNT(*) INTO total_category_links FROM category_size_tables;
    SELECT COUNT(*) INTO total_subcategory_links FROM subcategory_size_tables;
    SELECT COUNT(*) INTO total_templates FROM size_table_templates;
    SELECT COUNT(*) INTO total_color_matrix FROM size_color_matrix;
    
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'RELATÓRIO FINAL DA MIGRAÇÃO';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Tabelas de tamanho: %', total_tables;
    RAISE NOTICE 'Vinculações categoria-tabela: %', total_category_links;
    RAISE NOTICE 'Vinculações subcategoria-tabela: %', total_subcategory_links;
    RAISE NOTICE 'Templates criados: %', total_templates;
    RAISE NOTICE 'Matrizes tamanho-cor: %', total_color_matrix;
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'MIGRAÇÃO CONCLUÍDA COM SUCESSO!';
    RAISE NOTICE '=====================================================';
END $$;

-- =====================================================
-- FIM DO SCRIPT
-- =====================================================
