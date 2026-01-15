-- ============================================
-- INVENTORY MANAGEMENT FUNCTIONS
-- Run these after running schema.sql
-- ============================================

-- Function to reserve inventory during checkout
CREATE OR REPLACE FUNCTION reserve_inventory(variant_id UUID, quantity INT)
RETURNS VOID AS $$
DECLARE
  current_available INT;
  current_reserved INT;
BEGIN
  SELECT quantity_available, quantity_reserved 
  INTO current_available, current_reserved
  FROM inventory
  WHERE product_variant_id = variant_id
  FOR UPDATE;

  IF current_available - current_reserved < quantity THEN
    RAISE EXCEPTION 'Insufficient stock available';
  END IF;

  UPDATE inventory
  SET 
    quantity_reserved = quantity_reserved + quantity,
    updated_at = NOW()
  WHERE product_variant_id = variant_id;
END;
$$ LANGUAGE plpgsql;

-- Function to finalize inventory (on successful payment)
CREATE OR REPLACE FUNCTION finalize_inventory(variant_id UUID, quantity INT)
RETURNS VOID AS $$
BEGIN
  UPDATE inventory
  SET 
    quantity_available = quantity_available - quantity,
    quantity_reserved = quantity_reserved - quantity,
    updated_at = NOW()
  WHERE product_variant_id = variant_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Variant not found in inventory';
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to release inventory (on payment failure or cancellation)
CREATE OR REPLACE FUNCTION release_inventory(variant_id UUID, quantity INT)
RETURNS VOID AS $$
BEGIN
  UPDATE inventory
  SET 
    quantity_reserved = GREATEST(0, quantity_reserved - quantity),
    updated_at = NOW()
  WHERE product_variant_id = variant_id;
END;
$$ LANGUAGE plpgsql;

-- Function to check if product is in stock
CREATE OR REPLACE FUNCTION is_in_stock(variant_id UUID, required_quantity INT)
RETURNS BOOLEAN AS $$
DECLARE
  available_stock INT;
BEGIN
  SELECT (quantity_available - quantity_reserved) 
  INTO available_stock
  FROM inventory
  WHERE product_variant_id = variant_id;
  
  RETURN available_stock >= required_quantity;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- ORDER MANAGEMENT FUNCTIONS
-- ============================================

-- Function to calculate order totals
CREATE OR REPLACE FUNCTION calculate_order_total(
  p_subtotal DECIMAL,
  p_discount DECIMAL,
  p_tax_rate DECIMAL DEFAULT 0.18,
  p_shipping DECIMAL DEFAULT 50
)
RETURNS TABLE(
  subtotal DECIMAL,
  discount DECIMAL,
  tax DECIMAL,
  shipping DECIMAL,
  total DECIMAL
) AS $$
DECLARE
  taxable_amount DECIMAL;
  calculated_tax DECIMAL;
  final_total DECIMAL;
  final_shipping DECIMAL;
BEGIN
  taxable_amount := p_subtotal - p_discount;
  calculated_tax := taxable_amount * p_tax_rate;
  
  -- Free shipping over ₹5000
  IF p_subtotal >= 5000 THEN
    final_shipping := 0;
  ELSE
    final_shipping := p_shipping;
  END IF;
  
  final_total := taxable_amount + calculated_tax + final_shipping;
  
  RETURN QUERY SELECT 
    p_subtotal,
    p_discount,
    calculated_tax,
    final_shipping,
    final_total;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- ANALYTICS & REPORTING FUNCTIONS
-- ============================================

-- Get product stock status
CREATE OR REPLACE VIEW product_stock_status AS
SELECT 
  p.id as product_id,
  p.name,
  pv.id as variant_id,
  pv.size,
  pv.color,
  pv.sku,
  COALESCE(inv.quantity_available, 0) as quantity_available,
  COALESCE(inv.quantity_reserved, 0) as quantity_reserved,
  COALESCE(inv.quantity_available - inv.quantity_reserved, 0) as quantity_sellable,
  CASE 
    WHEN COALESCE(inv.quantity_available - inv.quantity_reserved, 0) <= 0 THEN 'out_of_stock'
    WHEN COALESCE(inv.quantity_available - inv.quantity_reserved, 0) <= 10 THEN 'low_stock'
    ELSE 'in_stock'
  END as stock_status
FROM products p
JOIN product_variants pv ON p.id = pv.product_id
LEFT JOIN inventory inv ON pv.id = inv.product_variant_id;

-- Get order statistics by user
CREATE OR REPLACE VIEW user_order_stats AS
SELECT 
  u.id as user_id,
  u.name,
  u.email,
  COUNT(DISTINCT o.id) as total_orders,
  COALESCE(SUM(o.total_amount), 0) as total_spent,
  COALESCE(AVG(o.total_amount), 0) as average_order_value,
  MAX(o.created_at) as last_order_date
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.name, u.email;

-- Get product performance metrics
CREATE OR REPLACE VIEW product_performance AS
SELECT 
  p.id,
  p.name,
  p.brand,
  p.category,
  COUNT(DISTINCT oi.order_id) as times_ordered,
  SUM(oi.quantity) as total_units_sold,
  COALESCE(SUM(oi.price * oi.quantity), 0) as total_revenue,
  COALESCE(AVG(r.rating), 0) as average_rating,
  COUNT(DISTINCT r.id) as review_count
FROM products p
LEFT JOIN product_variants pv ON p.id = pv.product_id
LEFT JOIN order_items oi ON pv.id = oi.product_variant_id
LEFT JOIN reviews r ON p.id = r.product_id AND r.status = 'approved'
GROUP BY p.id, p.name, p.brand, p.category;

-- ============================================
-- CART CLEANUP FUNCTION
-- ============================================

-- Clean up abandoned carts (older than 7 days)
CREATE OR REPLACE FUNCTION cleanup_abandoned_carts()
RETURNS INT AS $$
DECLARE
  deleted_count INT;
BEGIN
  WITH deleted AS (
    DELETE FROM carts
    WHERE status = 'active'
    AND updated_at < NOW() - INTERVAL '7 days'
    RETURNING id
  )
  SELECT COUNT(*) INTO deleted_count FROM deleted;
  
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGER FUNCTIONS
-- ============================================

-- Automatically update product status based on inventory
CREATE OR REPLACE FUNCTION update_product_status_on_inventory_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if any variant has stock
  IF EXISTS (
    SELECT 1 
    FROM inventory i
    JOIN product_variants pv ON i.product_variant_id = pv.id
    WHERE pv.product_id IN (
      SELECT product_id 
      FROM product_variants 
      WHERE id = NEW.product_variant_id
    )
    AND (i.quantity_available - i.quantity_reserved) > 0
  ) THEN
    UPDATE products
    SET status = 'active'
    WHERE id = (SELECT product_id FROM product_variants WHERE id = NEW.product_variant_id);
  ELSE
    UPDATE products
    SET status = 'out_of_stock'
    WHERE id = (SELECT product_id FROM product_variants WHERE id = NEW.product_variant_id);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_product_status
AFTER UPDATE ON inventory
FOR EACH ROW
EXECUTE FUNCTION update_product_status_on_inventory_change();

-- ============================================
-- UTILITY FUNCTIONS
-- ============================================

-- Generate unique SKU
CREATE OR REPLACE FUNCTION generate_sku(brand_code TEXT, product_code TEXT, size_code TEXT, color_code TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN UPPER(CONCAT(
    SUBSTRING(brand_code, 1, 2),
    '-',
    SUBSTRING(product_code, 1, 3),
    '-',
    size_code,
    '-',
    SUBSTRING(color_code, 1, 3)
  ));
END;
$$ LANGUAGE plpgsql;

-- Validate email format
CREATE OR REPLACE FUNCTION is_valid_email(email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$';
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- SCHEDULED JOBS (for reference - set up in Supabase dashboard)
-- ============================================

-- 1. Daily: Clean up abandoned carts
-- SELECT cleanup_abandoned_carts();

-- 2. Daily: Update product stock status
-- (Handled by trigger, but can be run manually if needed)

-- 3. Weekly: Generate sales reports
-- (Create custom reports based on product_performance view)

COMMENT ON FUNCTION reserve_inventory IS 'Reserves stock for items in cart during checkout';
COMMENT ON FUNCTION finalize_inventory IS 'Finalizes inventory reduction after successful payment';
COMMENT ON FUNCTION release_inventory IS 'Releases reserved stock on payment failure or cancellation';
COMMENT ON FUNCTION cleanup_abandoned_carts IS 'Removes carts that have been inactive for 7+ days';
