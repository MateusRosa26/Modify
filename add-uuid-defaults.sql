-- Migration: add uuid defaults to primary id columns
-- Requer extensão pgcrypto habilitada
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Lista de tabelas ajustadas para gerar UUID automaticamente
ALTER TABLE addresses            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE body_measurements    ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE brands               ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE budget_items         ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE budgets              ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE cart_items           ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE carts                ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE categories           ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE chats                ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE companies            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE materials            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE messages             ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE order_items          ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE orders               ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE product_images       ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE product_materials    ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE product_reviews      ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE product_tag_relations ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE product_tags         ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE product_variations   ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE products             ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE sale_items           ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE sales                ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE seller_profiles      ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE services             ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE social_profiles      ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE users                ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE wishlists            ALTER COLUMN id SET DEFAULT gen_random_uuid();
