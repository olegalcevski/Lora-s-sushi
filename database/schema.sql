CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(64) PRIMARY KEY,
  status VARCHAR(40) NOT NULL DEFAULT 'checkout_created',
  currency VARCHAR(8) NOT NULL DEFAULT 'MKD',
  customer_name VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(80) NOT NULL,
  customer_address VARCHAR(255) NOT NULL,
  customer_notes TEXT NULL,
  subtotal INT NOT NULL DEFAULT 0,
  grand_total INT NOT NULL DEFAULT 0,
  payload_json LONGTEXT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
