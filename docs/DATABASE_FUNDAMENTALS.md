# Database System Fundamentals

Complete guide to the GSM Store database architecture, core entities, and relationship model.

## Table of Contents

- [Overview](#overview)
- [Database Design Principles](#database-design-principles)
- [Core Entities](#core-entities)
- [Relationship Model](#relationship-model)
- [Entity Details](#entity-details)
- [Referential Integrity](#referential-integrity)
- [Indexing Strategy](#indexing-strategy)
- [Data Flow](#data-flow)
- [Query Patterns](#query-patterns)

## Overview

The GSM Store database is designed following **relational database principles** with a focus on:

- **Normalization**: Data is normalized to 3rd Normal Form (3NF) to minimize redundancy
- **Referential Integrity**: Foreign key constraints ensure data consistency
- **Scalability**: Designed to handle growth in products, users, and orders
- **Performance**: Strategic indexing for common query patterns
- **Flexibility**: Support for product variants and multiple user roles

### Database Technology

- **DBMS**: MySQL 8.0 / MariaDB 10.6+
- **Character Set**: UTF8MB4 (full Unicode support)
- **Collation**: utf8mb4_unicode_ci
- **Storage Engine**: InnoDB (ACID compliance, foreign keys)

## Database Design Principles

### 1. Normalization

The database follows **Third Normal Form (3NF)**:

- **1NF**: Atomic values, no repeating groups
- **2NF**: No partial dependencies on composite keys
- **3NF**: No transitive dependencies

**Example**: Product pricing is stored in `product_variants` table rather than `products` because price depends on specific variant (RAM/Storage/Color), not just the base product.

### 2. Single Responsibility

Each table has a clear, single purpose:

- `products` - Base product information
- `product_variants` - Specific configurations
- `product_images` - Image gallery
- `orders` - Order header information
- `order_items` - Individual order line items

### 3. Referential Integrity

All relationships are enforced through **foreign key constraints**:

```sql
-- Example: Product variants must reference valid products
FOREIGN KEY (product_id) 
  REFERENCES products(product_id) 
  ON DELETE CASCADE
```

### 4. Soft Deletes vs Hard Deletes

- **Hard Delete**: Used for most entities (with CASCADE)
- **Soft Delete**: Can be implemented for orders and products (add `deleted_at` column)

## Core Entities

The system is built around **7 core entity groups**:

### 1. User Management Entities

```
users (base authentication)
  ├── admins (admin profiles)
  ├── buyers (customer profiles)
  └── addresses (delivery addresses)
```

**Purpose**: Handle user authentication, authorization, and profiles

### 2. Product Catalog Entities

```
brands (manufacturers)
categories (product types)
products (base product info)
  ├── product_variants (RAM/Storage/Color combinations)
  └── product_images (product gallery)
```

**Purpose**: Manage product information and catalog structure

### 3. Shopping Entities

```
carts (user shopping carts)
  └── cart_items (items in cart)
```

**Purpose**: Handle shopping cart functionality

### 4. Order Processing Entities

```
orders (order header)
  ├── order_items (ordered products)
  ├── payments (payment transactions)
  └── shipments (delivery tracking)
```

**Purpose**: Process and track customer orders

### 5. Review Entities

```
reviews (product reviews)
```

**Purpose**: Store customer feedback and ratings

### 6. System Entities

```
sessions (user sessions)
password_reset_tokens (password recovery)
cache / cache_locks (application cache)
jobs / job_batches (queue system)
```

**Purpose**: Support application functionality

## Relationship Model

### Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| ADMINS : "has profile"
    USERS ||--o| BUYERS : "has profile"
    USERS ||--o{ ADDRESSES : "has many"
    
    BRANDS ||--o{ PRODUCTS : "manufactures"
    CATEGORIES ||--o{ PRODUCTS : "contains"
    ADMINS ||--o{ PRODUCTS : "manages"
    
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "has variants"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "has images"
    
    BUYERS ||--|| CARTS : "owns"
    CARTS ||--o{ CART_ITEMS : "contains"
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : "selected in"
    
    BUYERS ||--o{ ORDERS : "places"
    ORDERS ||--o{ ORDER_ITEMS : "contains"
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "ordered as"
    
    ORDERS ||--|| PAYMENTS : "paid via"
    ORDERS ||--|| SHIPMENTS : "shipped via"
    
    BUYERS ||--o{ REVIEWS : "writes"
    PRODUCTS ||--o{ REVIEWS : "reviewed in"
```

### Relationship Types

#### One-to-One (1:1)

**Users ↔ Admins / Buyers**
- Each user has exactly one role profile (Admin OR Buyer)
- Implemented through `user_id` foreign key

```sql
-- User can be either admin or buyer
users.id → admins.user_id (1:1)
users.id → buyers.user_id (1:1)
```

**Orders ↔ Payments / Shipments**
- Each order has one payment record
- Each order has one shipment record

#### One-to-Many (1:N)

**Brands → Products**
- One brand has many products
- Each product belongs to one brand

```sql
brands.brand_id → products.brand_id (1:N)
```

**Products → Variants**
- One product has multiple variants (different RAM/Storage/Color)
- Each variant belongs to one product

```sql
products.product_id → product_variants.product_id (1:N)
```

**Buyers → Orders**
- One buyer can place many orders
- Each order belongs to one buyer

```sql
buyers.buyer_id → orders.buyer_id (1:N)
```

**Orders → Order Items**
- One order contains many items
- Each item belongs to one order

```sql
orders.order_id → order_items.order_id (1:N)
```

#### Many-to-Many (M:N)

**Products ↔ Cart Items ↔ Buyers**
- Buyers can have many products in cart
- Products can be in many buyers' carts
- Resolved through `cart_items` junction table

```sql
buyers → carts → cart_items ← product_variants
```

**Products ↔ Order Items ↔ Orders**
- Orders can contain many products
- Products can be in many orders
- Resolved through `order_items` junction table

```sql
orders → order_items ← product_variants
```

## Entity Details

### User Management

#### users

**Primary Key**: `id`

**Purpose**: Core authentication table for all users

**Key Columns**:
- `full_name` - User's complete name
- `email` - Unique email for login (indexed)
- `phone_number` - Contact number
- `role` - User role (admin/seller/buyer)
- `password` - Hashed password
- `email_verified_at` - Email verification timestamp

**Relationships**:
- Has one `admins` profile (if role = admin)
- Has one `buyers` profile (if role = buyer)
- Has many `addresses`

**Business Rules**:
- Email must be unique
- Password must be hashed (bcrypt)
- Role determines access level

#### admins

**Primary Key**: `admin_id`

**Purpose**: Extended profile for admin users

**Key Columns**:
- `user_id` - FK to users table
- `access_level` - Admin permission level

**Relationships**:
- Belongs to one `user`
- Manages many `products`

#### buyers

**Primary Key**: `buyer_id`

**Purpose**: Extended profile for customer users

**Key Columns**:
- `user_id` - FK to users table
- `default_address` - Default shipping address

**Relationships**:
- Belongs to one `user`
- Has one `cart`
- Places many `orders`
- Writes many `reviews`

#### addresses

**Primary Key**: `address_id`

**Purpose**: Store delivery addresses for users

**Key Columns**:
- `user_id` - FK to users table
- `full_name` - Recipient name
- `phone_number` - Contact number
- `province`, `city`, `barangay` - Location hierarchy
- `street_address` - Detailed address
- `postal_code` - ZIP code

**Relationships**:
- Belongs to one `user`
- Referenced by many `orders` (via address selection)

### Product Catalog

#### brands

**Primary Key**: `brand_id`

**Purpose**: Phone manufacturers (Samsung, Apple, Xiaomi, etc.)

**Key Columns**:
- `brand_name` - Brand display name
- `slug` - URL-friendly identifier (unique, indexed)

**Relationships**:
- Has many `products`

**Business Rules**:
- Slug is auto-generated from brand_name
- Cannot delete brand with associated products

#### categories

**Primary Key**: `category_id`

**Purpose**: Product classification (Smartphones, Tablets, Accessories)

**Key Columns**:
- `category_name` - Category display name
- `slug` - URL-friendly identifier (unique, indexed)

**Relationships**:
- Has many `products`

**Business Rules**:
- Slug is auto-generated from category_name
- Cannot delete category with associated products

#### products

**Primary Key**: `product_id`

**Purpose**: Base product information (e.g., "Samsung Galaxy S24")

**Key Columns**:
- `admin_id` - FK to admins (who created it)
- `brand_id` - FK to brands
- `category_id` - FK to categories
- `product_name` - Display name
- `slug` - URL-friendly identifier (unique, indexed)
- `description` - Product details (TEXT)
- `base_price` - Starting price (DECIMAL 10,2)
- `status` - active/inactive (ENUM)

**Relationships**:
- Belongs to one `brand`
- Belongs to one `category`
- Managed by one `admin`
- Has many `product_variants`
- Has many `product_images`
- Has many `reviews`

**Business Rules**:
- Slug is unique and auto-generated
- Base price is the lowest variant price
- Status controls visibility to buyers

**Indexes**:
- Primary: `product_id`
- Unique: `slug`
- Foreign Keys: `brand_id`, `category_id`, `admin_id`
- Regular: `status`, `created_at`

#### product_variants

**Primary Key**: `variant_id`

**Purpose**: Specific product configurations (8GB/256GB/Black)

**Key Columns**:
- `product_id` - FK to products
- `ram` - RAM specification (e.g., "8GB", "12GB")
- `storage` - Storage specification (e.g., "256GB", "512GB")
- `color` - Color variant (e.g., "Phantom Black")
- `price` - Variant-specific price (DECIMAL 10,2)
- `stock_quantity` - Available inventory (INT)

**Relationships**:
- Belongs to one `product`
- Referenced in many `cart_items`
- Referenced in many `order_items`

**Business Rules**:
- Combination of (product_id, ram, storage, color) should be unique
- Stock cannot be negative
- Price must be positive

**Indexes**:
- Primary: `variant_id`
- Foreign Key: `product_id`
- Composite: `(product_id, ram, storage, color)` for uniqueness
- Regular: `stock_quantity` for inventory queries

#### product_images

**Primary Key**: `image_id`

**Purpose**: Product photo gallery

**Key Columns**:
- `product_id` - FK to products
- `image_url` - Path to image file (VARCHAR)
- `display_order` - Sort order (INT)

**Relationships**:
- Belongs to one `product`

**Business Rules**:
- First image (display_order = 1) is the main image
- Images stored in storage/app/public/products/

**Indexes**:
- Primary: `image_id`
- Foreign Key: `product_id`
- Composite: `(product_id, display_order)` for sorted retrieval

### Shopping

#### carts

**Primary Key**: `cart_id`

**Purpose**: User shopping cart container

**Key Columns**:
- `buyer_id` - FK to buyers (unique - one cart per buyer)

**Relationships**:
- Belongs to one `buyer`
- Has many `cart_items`

**Business Rules**:
- Each buyer has exactly one cart
- Cart persists across sessions

#### cart_items

**Primary Key**: `cart_item_id`

**Purpose**: Items added to shopping cart

**Key Columns**:
- `cart_id` - FK to carts
- `variant_id` - FK to product_variants
- `quantity` - Number of units (INT)

**Relationships**:
- Belongs to one `cart`
- References one `product_variant`

**Business Rules**:
- Quantity must be positive
- Cannot exceed available stock
- Combination of (cart_id, variant_id) should be unique

**Indexes**:
- Primary: `cart_item_id`
- Foreign Keys: `cart_id`, `variant_id`
- Composite: `(cart_id, variant_id)` for uniqueness

### Order Processing

#### orders

**Primary Key**: `order_id`

**Purpose**: Customer order header

**Key Columns**:
- `buyer_id` - FK to buyers
- `total_amount` - Order total (DECIMAL 10,2)
- `order_status` - Status enum (pending, processing, shipped, delivered, cancelled)
- `created_at` - Order timestamp

**Relationships**:
- Belongs to one `buyer`
- Has many `order_items`
- Has one `payment`
- Has one `shipment`

**Business Rules**:
- Total amount is calculated from order items
- Status follows workflow: pending → processing → shipped → delivered
- Can be cancelled only if pending or processing

**Status Workflow**:
```
pending (payment awaited)
   ↓
processing (payment confirmed)
   ↓
shipped (dispatched)
   ↓
delivered (completed)

cancelled (anytime before shipped)
```

**Indexes**:
- Primary: `order_id`
- Foreign Key: `buyer_id`
- Regular: `order_status`, `created_at`

#### order_items

**Primary Key**: `order_item_id`

**Purpose**: Individual line items in an order

**Key Columns**:
- `order_id` - FK to orders
- `variant_id` - FK to product_variants
- `quantity` - Units ordered (INT)
- `price` - Price at time of order (DECIMAL 10,2)

**Relationships**:
- Belongs to one `order`
- References one `product_variant`

**Business Rules**:
- Price is snapshot at order time (may differ from current price)
- Quantity must be positive
- Reduces stock when order is confirmed

**Indexes**:
- Primary: `order_item_id`
- Foreign Keys: `order_id`, `variant_id`

#### payments

**Primary Key**: `payment_id`

**Purpose**: Payment transaction records

**Key Columns**:
- `order_id` - FK to orders (unique)
- `method` - Payment method (credit_card, cash_on_delivery, bank_transfer, e_wallet)
- `status` - Payment status (pending, completed, failed, refunded)
- `paid_at` - Payment completion timestamp

**Relationships**:
- Belongs to one `order` (one-to-one)

**Business Rules**:
- Status 'completed' triggers order processing
- Refunds change status to 'refunded'

**Status Flow**:
```
pending → completed (successful)
pending → failed (unsuccessful)
completed → refunded (order cancelled)
```

**Indexes**:
- Primary: `payment_id`
- Unique Foreign Key: `order_id`
- Regular: `status`, `paid_at`

#### shipments

**Primary Key**: `shipment_id`

**Purpose**: Delivery tracking information

**Key Columns**:
- `order_id` - FK to orders (unique)
- `tracking_number` - Courier tracking ID (unique)
- `status` - Shipment status (pending, in_transit, out_for_delivery, delivered, failed)

**Relationships**:
- Belongs to one `order` (one-to-one)

**Business Rules**:
- Created when order status changes to 'shipped'
- Tracking number provided by courier
- Status updates trigger buyer notifications

**Status Flow**:
```
pending → in_transit → out_for_delivery → delivered
                    ↘ failed (delivery issue)
```

**Indexes**:
- Primary: `shipment_id`
- Unique: `tracking_number`
- Unique Foreign Key: `order_id`

### Reviews

#### reviews

**Primary Key**: `review_id`

**Purpose**: Customer product reviews and ratings

**Key Columns**:
- `product_id` - FK to products
- `buyer_id` - FK to buyers
- `rating` - Star rating (1-5, INT)
- `comment` - Review text (TEXT, nullable)
- `status` - Moderation status (pending, approved, rejected)
- `created_at` - Review timestamp

**Relationships**:
- Belongs to one `product`
- Belongs to one `buyer`

**Business Rules**:
- Buyer can review only purchased products
- Rating must be between 1 and 5
- Reviews require approval before display
- One review per buyer per product

**Indexes**:
- Primary: `review_id`
- Foreign Keys: `product_id`, `buyer_id`
- Composite: `(product_id, buyer_id)` for uniqueness
- Regular: `status`, `created_at`

## Referential Integrity

### Foreign Key Constraints

All foreign keys enforce referential integrity:

```sql
-- Example: Product variants
ALTER TABLE product_variants
ADD CONSTRAINT fk_variant_product
FOREIGN KEY (product_id) 
REFERENCES products(product_id)
ON DELETE CASCADE
ON UPDATE CASCADE;
```

### Cascade Rules

#### ON DELETE CASCADE
- `product_variants` → Delete variants when product deleted
- `product_images` → Delete images when product deleted
- `cart_items` → Delete items when cart deleted
- `order_items` → Keep items even if variant deleted (historical data)

#### ON DELETE RESTRICT
- `products` → Cannot delete brand with products
- `products` → Cannot delete category with products

#### ON DELETE SET NULL
- `orders` → Set buyer_id to NULL if buyer deleted (keep order history)

## Indexing Strategy

### Primary Indexes

Every table has a primary key:
- Single column auto-increment ID
- Clustered index for InnoDB

### Unique Indexes

Enforce uniqueness:
```sql
-- Email must be unique
CREATE UNIQUE INDEX idx_users_email ON users(email);

-- Product slugs must be unique
CREATE UNIQUE INDEX idx_products_slug ON products(slug);

-- Tracking numbers must be unique
CREATE UNIQUE INDEX idx_shipments_tracking ON shipments(tracking_number);
```

### Foreign Key Indexes

Automatically created for foreign keys:
```sql
-- Improves JOIN performance
INDEX idx_products_brand_id ON products(brand_id);
INDEX idx_products_category_id ON products(category_id);
INDEX idx_orders_buyer_id ON orders(buyer_id);
```

### Composite Indexes

For multi-column queries:
```sql
-- Product filtering
CREATE INDEX idx_products_status_created 
ON products(status, created_at);

-- Order lookup
CREATE INDEX idx_orders_buyer_status 
ON orders(buyer_id, order_status);

-- Variant uniqueness
CREATE UNIQUE INDEX idx_variant_unique 
ON product_variants(product_id, ram, storage, color);
```

### Full-Text Indexes

For search functionality:
```sql
-- Product search
CREATE FULLTEXT INDEX idx_products_search 
ON products(product_name, description);
```

## Data Flow

### Product Browsing Flow

```
1. Buyer visits storefront
2. Query products with filters:
   SELECT p.*, b.brand_name, c.category_name
   FROM products p
   JOIN brands b ON p.brand_id = b.brand_id
   JOIN categories c ON p.category_id = c.category_id
   WHERE p.status = 'active'
3. Display product cards with images
4. Buyer clicks product
5. Query product details with variants:
   SELECT p.*, v.*, i.*
   FROM products p
   LEFT JOIN product_variants v ON p.product_id = v.product_id
   LEFT JOIN product_images i ON p.product_id = i.product_id
   WHERE p.slug = ?
```

### Add to Cart Flow

```
1. Buyer selects variant
2. Check stock availability:
   SELECT stock_quantity 
   FROM product_variants 
   WHERE variant_id = ?
3. Insert or update cart item:
   INSERT INTO cart_items (cart_id, variant_id, quantity)
   VALUES (?, ?, ?)
   ON DUPLICATE KEY UPDATE quantity = quantity + ?
4. Return updated cart count
```

### Checkout Flow

```
1. Retrieve cart items:
   SELECT ci.*, v.*, p.product_name
   FROM cart_items ci
   JOIN product_variants v ON ci.variant_id = v.variant_id
   JOIN products p ON v.product_id = p.product_id
   WHERE ci.cart_id = ?

2. Calculate total amount

3. Create order:
   INSERT INTO orders (buyer_id, total_amount, order_status)
   VALUES (?, ?, 'pending')

4. Create order items:
   INSERT INTO order_items (order_id, variant_id, quantity, price)
   SELECT ?, variant_id, quantity, v.price
   FROM cart_items ci
   JOIN product_variants v ON ci.variant_id = v.variant_id
   WHERE cart_id = ?

5. Create payment record:
   INSERT INTO payments (order_id, method, status)
   VALUES (?, ?, 'pending')

6. Clear cart:
   DELETE FROM cart_items WHERE cart_id = ?

7. Reduce stock:
   UPDATE product_variants v
   JOIN order_items oi ON v.variant_id = oi.variant_id
   SET v.stock_quantity = v.stock_quantity - oi.quantity
   WHERE oi.order_id = ?
```

### Order Processing Flow

```
1. Payment confirmed:
   UPDATE payments 
   SET status = 'completed', paid_at = NOW()
   WHERE order_id = ?

2. Update order status:
   UPDATE orders 
   SET order_status = 'processing'
   WHERE order_id = ?

3. Admin ships order:
   UPDATE orders 
   SET order_status = 'shipped'
   WHERE order_id = ?
   
   INSERT INTO shipments (order_id, tracking_number, status)
   VALUES (?, ?, 'in_transit')

4. Delivery completed:
   UPDATE shipments 
   SET status = 'delivered'
   WHERE order_id = ?
   
   UPDATE orders 
   SET order_status = 'delivered'
   WHERE order_id = ?
```

## Query Patterns

### Common Queries

#### 1. Get Products with Stock

```sql
SELECT 
    p.product_id,
    p.product_name,
    p.slug,
    b.brand_name,
    c.category_name,
    MIN(v.price) as min_price,
    SUM(v.stock_quantity) as total_stock
FROM products p
JOIN brands b ON p.brand_id = b.brand_id
JOIN categories c ON p.category_id = c.category_id
LEFT JOIN product_variants v ON p.product_id = v.product_id
WHERE p.status = 'active'
GROUP BY p.product_id
HAVING total_stock > 0
ORDER BY p.created_at DESC;
```

#### 2. Get Order Details

```sql
SELECT 
    o.order_id,
    o.total_amount,
    o.order_status,
    o.created_at,
    u.full_name as buyer_name,
    p.status as payment_status,
    p.method as payment_method,
    s.tracking_number,
    s.status as shipment_status
FROM orders o
JOIN buyers b ON o.buyer_id = b.buyer_id
JOIN users u ON b.user_id = u.id
LEFT JOIN payments p ON o.order_id = p.order_id
LEFT JOIN shipments s ON o.order_id = s.order_id
WHERE o.order_id = ?;
```

#### 3. Get Order Items

```sql
SELECT 
    oi.order_item_id,
    p.product_name,
    CONCAT(v.ram, '/', v.storage, '/', v.color) as variant,
    oi.quantity,
    oi.price,
    (oi.quantity * oi.price) as subtotal
FROM order_items oi
JOIN product_variants v ON oi.variant_id = v.variant_id
JOIN products p ON v.product_id = p.product_id
WHERE oi.order_id = ?;
```

#### 4. Get Low Stock Items

```sql
SELECT 
    p.product_name,
    CONCAT(v.ram, '/', v.storage, '/', v.color) as variant,
    v.stock_quantity,
    v.price
FROM product_variants v
JOIN products p ON v.product_id = p.product_id
WHERE v.stock_quantity < 10
AND p.status = 'active'
ORDER BY v.stock_quantity ASC;
```

#### 5. Sales Report

```sql
SELECT 
    DATE(o.created_at) as order_date,
    COUNT(DISTINCT o.order_id) as total_orders,
    SUM(o.total_amount) as total_revenue,
    AVG(o.total_amount) as avg_order_value
FROM orders o
WHERE o.order_status IN ('delivered', 'shipped', 'processing')
AND o.created_at BETWEEN ? AND ?
GROUP BY DATE(o.created_at)
ORDER BY order_date DESC;
```

## Best Practices

### 1. Use Transactions

For multi-table operations:

```php
DB::transaction(function () {
    // Create order
    $order = Order::create([...]);
    
    // Create order items
    $order->items()->createMany([...]);
    
    // Update stock
    ProductVariant::where('variant_id', $variantId)
        ->decrement('stock_quantity', $quantity);
});
```

### 2. Use Eloquent Relationships

Instead of manual JOINs:

```php
// Load product with relationships
$product = Product::with([
    'brand',
    'category',
    'variants',
    'images'
])->findOrFail($id);
```

### 3. Eager Loading

Prevent N+1 queries:

```php
// Bad: N+1 queries
$orders = Order::all();
foreach ($orders as $order) {
    echo $order->buyer->user->full_name; // Query per iteration
}

// Good: Eager loading
$orders = Order::with('buyer.user')->get();
foreach ($orders as $order) {
    echo $order->buyer->user->full_name; // No additional queries
}
```

### 4. Use Query Scopes

Define reusable query logic:

```php
// In Product model
public function scopeActive($query) {
    return $query->where('status', 'active');
}

public function scopeInStock($query) {
    return $query->whereHas('variants', function($q) {
        $q->where('stock_quantity', '>', 0);
    });
}

// Usage
$products = Product::active()->inStock()->get();
```

### 5. Validate Before Save

Ensure data integrity:

```php
// In Request validation
public function rules() {
    return [
        'product_id' => 'required|exists:products,product_id',
        'quantity' => 'required|integer|min:1',
        'variant_id' => [
            'required',
            'exists:product_variants,variant_id',
            Rule::unique('cart_items')->where(function ($query) {
                return $query->where('cart_id', $this->cart_id);
            }),
        ],
    ];
}
```

---

**Version**: 1.0.0  
**Last Updated**: May 5, 2026  
**Related Documentation**:
- [Database ERD](erd.md) - Visual schema diagram
- [API Documentation](API_DOCUMENTATION.md) - API endpoints
- [README](../README.md) - Project overview
