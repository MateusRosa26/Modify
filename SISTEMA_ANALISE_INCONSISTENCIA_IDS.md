CREATE OR REPLACE FUNCTION validate_cart_item_availability()
RETURNS TRIGGER AS $$
DECLARE
    availability_result JSON;
    size_id_val UUID;
    color_id_val UUID;
    is_available BOOLEAN;
    reason TEXT;
    available_quantity INTEGER;
BEGIN
    -- Mapear nomes para IDs de forma simples
    IF NEW.selected_size IS NOT NULL THEN
        SELECT COALESCE(size_table_id, subcategory_size_table_id) 
        INTO size_id_val
        FROM product_inventory 
        WHERE product_id = NEW.product_id 
        AND size_name = NEW.selected_size 
        AND is_active = true
        LIMIT 1;
    END IF;

    IF NEW.selected_color IS NOT NULL THEN
        SELECT COALESCE(standard_color_id, seller_custom_color_id) 
        INTO color_id_val
        FROM product_inventory 
        WHERE product_id = NEW.product_id 
        AND color_name = NEW.selected_color 
        AND is_active = true
        LIMIT 1;
    END IF;

    -- Verificar disponibilidade
    SELECT check_availability(
        NEW.product_id,
        size_id_val,
        color_id_val,
        NEW.quantity
    ) INTO availability_result;

    -- Extrair campos do JSON corretamente
    is_available := (availability_result->>'isAvailable')::BOOLEAN;
    reason := availability_result->>'reason';
    available_quantity := (availability_result->>'availableQuantity')::INTEGER;

    -- Bloquear se indisponível
    IF NOT is_available THEN
        RAISE EXCEPTION 'Item indisponível: % (Disponível: %, Solicitado: %)', 
            reason, available_quantity, NEW.quantity;
    END IF;

    -- Atualizar campos
    NEW.is_available := is_available;
    NEW.availability_reason := reason;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;