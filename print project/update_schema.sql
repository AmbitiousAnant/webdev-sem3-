ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check
  CHECK (status IN ('Pending', 'Accepted', 'Rejected', 'Printed', 'Out for Delivery', 'Completed'));

ALTER TABLE orders ADD COLUMN IF NOT EXISTS item_type TEXT DEFAULT 'Print';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS item_details TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS total_price NUMERIC DEFAULT 0;

ALTER TABLE orders ALTER COLUMN print_type DROP NOT NULL;
ALTER TABLE orders ALTER COLUMN sides DROP NOT NULL;
ALTER TABLE orders ALTER COLUMN document_url DROP NOT NULL;
