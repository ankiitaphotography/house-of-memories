export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS clients (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    email VARCHAR(191) NOT NULL,
    phone VARCHAR(64) NOT NULL,
    venue VARCHAR(255) NOT NULL,
    events INT NOT NULL DEFAULT 0,
    created_at DATE NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id INT NOT NULL PRIMARY KEY,
    booking_code VARCHAR(32) NOT NULL UNIQUE,
    client_id INT NOT NULL,
    client_name VARCHAR(191) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    event_dates LONGTEXT NOT NULL,
    venue VARCHAR(255) NOT NULL,
    package_name VARCHAR(191) NOT NULL,
    addons LONGTEXT NOT NULL,
    booking_type VARCHAR(32) NOT NULL,
    referred_by VARCHAR(191) NOT NULL DEFAULT '',
    status VARCHAR(64) NOT NULL,
    amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    created_at DATE NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS services (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    category VARCHAR(32) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    duration VARCHAR(64) NOT NULL,
    price DECIMAL(12,2) NOT NULL DEFAULT 0,
    bookings INT NOT NULL DEFAULT 0,
    active TINYINT(1) NOT NULL DEFAULT 1
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS team_members (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    role VARCHAR(64) NOT NULL,
    email VARCHAR(191) NOT NULL,
    phone VARCHAR(64) NOT NULL,
    per_day_charge DECIMAL(12,2) NOT NULL DEFAULT 0,
    per_hour_charge DECIMAL(12,2) NOT NULL DEFAULT 0,
    assignments INT NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS assignments (
    id INT NOT NULL PRIMARY KEY,
    booking_code VARCHAR(32) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    event_date DATE NOT NULL,
    member_name VARCHAR(191) NOT NULL,
    role VARCHAR(64) NOT NULL,
    location VARCHAR(191) NOT NULL,
    status VARCHAR(32) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS payments (
    id INT NOT NULL PRIMARY KEY,
    invoice_no VARCHAR(32) NOT NULL UNIQUE,
    client_name VARCHAR(191) NOT NULL,
    booking_code VARCHAR(32) NOT NULL,
    amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    paid DECIMAL(12,2) NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL,
    due_date DATE NOT NULL,
    history LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS team_payments (
    id INT NOT NULL PRIMARY KEY,
    payout_no VARCHAR(32) NOT NULL UNIQUE,
    member_name VARCHAR(191) NOT NULL,
    booking_code VARCHAR(32) NOT NULL,
    event_date DATE NOT NULL,
    basis VARCHAR(32) NOT NULL,
    amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    paid DECIMAL(12,2) NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL,
    due_date DATE NOT NULL,
    history LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS deliveries (
    id INT NOT NULL PRIMARY KEY,
    booking_code VARCHAR(32) NOT NULL,
    client_name VARCHAR(191) NOT NULL,
    items VARCHAR(191) NOT NULL,
    editor VARCHAR(191) NOT NULL DEFAULT '',
    due_date DATE NOT NULL,
    status VARCHAR(32) NOT NULL,
    steps LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS enquiries (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    email VARCHAR(191) NOT NULL,
    phone VARCHAR(64) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    event_dates LONGTEXT NOT NULL,
    venue VARCHAR(255) NOT NULL,
    package_name VARCHAR(191) NOT NULL,
    amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    booking_type VARCHAR(32) NOT NULL,
    referred_by VARCHAR(191) NOT NULL DEFAULT '',
    source VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS portfolio_categories (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    cover TEXT NOT NULL,
    description TEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS portfolio_entries (
    id INT NOT NULL PRIMARY KEY,
    title VARCHAR(191) NOT NULL,
    slug VARCHAR(191) NOT NULL,
    category_id INT NOT NULL,
    category VARCHAR(191) NOT NULL,
    event_date DATE NOT NULL,
    location VARCHAR(191) NOT NULL,
    cover TEXT NOT NULL,
    description TEXT NOT NULL,
    featured TINYINT(1) NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL,
    photography_team VARCHAR(255) NOT NULL DEFAULT '',
    cinematography_team VARCHAR(255) NOT NULL DEFAULT '',
    drone TINYINT(1) NOT NULL DEFAULT 0,
    album_type VARCHAR(64) NOT NULL DEFAULT '',
    sections LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS package_events (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    icon VARCHAR(64) NOT NULL,
    description TEXT NOT NULL,
    cover TEXT NOT NULL,
    headline VARCHAR(255) NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    active TINYINT(1) NOT NULL DEFAULT 1
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS package_tiers (
    id INT NOT NULL PRIMARY KEY,
    event_id INT NOT NULL,
    name VARCHAR(191) NOT NULL,
    slug VARCHAR(191) NOT NULL,
    subtitle VARCHAR(255) NOT NULL,
    price DECIMAL(12,2) NOT NULL DEFAULT 0,
    duration VARCHAR(64) NOT NULL,
    features LONGTEXT NOT NULL,
    included LONGTEXT NOT NULL,
    popular TINYINT(1) NOT NULL DEFAULT 0,
    display_order INT NOT NULL DEFAULT 0,
    active TINYINT(1) NOT NULL DEFAULT 1
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS package_compare (
    id INT NOT NULL PRIMARY KEY,
    event_id INT NOT NULL,
    label VARCHAR(191) NOT NULL,
    values_json LONGTEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS package_addons (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    icon VARCHAR(64) NOT NULL,
    price_label VARCHAR(64) NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    active TINYINT(1) NOT NULL DEFAULT 1
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS package_meta (
    id TINYINT NOT NULL PRIMARY KEY DEFAULT 1,
    hero_title VARCHAR(255) NOT NULL,
    hero_copy TEXT NOT NULL,
    hero_image TEXT NOT NULL,
    payment_note VARCHAR(255) NOT NULL,
    delivery_photos VARCHAR(255) NOT NULL,
    delivery_video VARCHAR(255) NOT NULL,
    customizable_note VARCHAR(255) NOT NULL,
    process_steps LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS website_home (
    id TINYINT NOT NULL PRIMARY KEY DEFAULT 1,
    payload LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS dashboard_stats (
    id TINYINT NOT NULL PRIMARY KEY DEFAULT 1,
    payload LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS monthly_bookings (
    id INT NOT NULL PRIMARY KEY,
    month VARCHAR(16) NOT NULL,
    bookings INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS booking_status_slices (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(64) NOT NULL,
    value INT NOT NULL DEFAULT 0,
    color VARCHAR(32) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS report_monthly_revenue (
    id INT NOT NULL PRIMARY KEY,
    month VARCHAR(16) NOT NULL,
    revenue DECIMAL(14,2) NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS studio_users (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    password VARCHAR(191) NOT NULL,
    role VARCHAR(64) NOT NULL,
    initials VARCHAR(8) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

/** Safe alters for existing databases (duplicate-column errors are ignored). */
export const SCHEMA_MIGRATIONS = [
  "ALTER TABLE bookings ADD COLUMN addons LONGTEXT NULL",
];
