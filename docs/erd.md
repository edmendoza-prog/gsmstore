# GSM Store ERD

This ERD is generated from the current migrations in `database/migrations` and aligned with Eloquent model relationships.

## Core Commerce Schema

```mermaid
erDiagram
    USERS {
        BIGINT id PK
        VARCHAR full_name
        VARCHAR email UK
        VARCHAR phone_number
        VARCHAR role
        TIMESTAMP email_verified_at
        VARCHAR password
        VARCHAR remember_token
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    ADDRESSES {
        BIGINT address_id PK
        BIGINT user_id FK
        VARCHAR full_name
        VARCHAR phone_number
        VARCHAR province
        VARCHAR city
        VARCHAR barangay
        VARCHAR street_address
        VARCHAR postal_code
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    BRANDS {
        BIGINT brand_id PK
        VARCHAR brand_name
        VARCHAR slug UK
    }

    CATEGORIES {
        BIGINT category_id PK
        VARCHAR category_name
        VARCHAR slug UK
    }

    PRODUCTS {
        BIGINT product_id PK
        BIGINT brand_id FK
        BIGINT category_id FK
        VARCHAR product_name
        VARCHAR slug UK
        TEXT description
        DECIMAL base_price
        VARCHAR status
        TIMESTAMP created_at
    }

    PRODUCT_VARIANTS {
        BIGINT variant_id PK
        BIGINT product_id FK
        VARCHAR ram
        VARCHAR storage
        VARCHAR color
        DECIMAL price
        INT stock_quantity
    }

    PRODUCT_IMAGES {
        BIGINT image_id PK
        BIGINT product_id FK
        VARCHAR image_url
        INT display_order
    }

    CARTS {
        BIGINT cart_id PK
        BIGINT user_id FK
    }

    CART_ITEMS {
        BIGINT cart_item_id PK
        BIGINT cart_id FK
        BIGINT variant_id FK
        INT quantity
    }

    ORDERS {
        BIGINT order_id PK
        BIGINT user_id FK
        DECIMAL total_amount
        VARCHAR order_status
        TIMESTAMP created_at
    }

    ORDER_ITEMS {
        BIGINT order_item_id PK
        BIGINT order_id FK
        BIGINT variant_id FK
        INT quantity
        DECIMAL price
    }

    PAYMENTS {
        BIGINT payment_id PK
        BIGINT order_id FK
        VARCHAR method
        VARCHAR status
        TIMESTAMP paid_at
    }

    SHIPMENTS {
        BIGINT shipment_id PK
        BIGINT order_id FK
        VARCHAR tracking_number UK
        VARCHAR status
    }

    USERS ||--o{ ADDRESSES : has
    USERS ||--o{ PRODUCTS : manages
    USERS ||--o{ CARTS : owns
    USERS ||--o{ ORDERS : places

    BRANDS ||--o{ PRODUCTS : branded as
    CATEGORIES ||--o{ PRODUCTS : categorized as

    PRODUCTS ||--o{ PRODUCT_VARIANTS : has
    PRODUCTS ||--o{ PRODUCT_IMAGES : has

    CARTS ||--o{ CART_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : selected as

    ORDERS ||--o{ ORDER_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : ordered as

    ORDERS ||--o{ PAYMENTS : paid by
    ORDERS ||--o{ SHIPMENTS : shipped via
```

## Framework/Support Tables

```mermaid
erDiagram
    PASSWORD_RESET_TOKENS {
        VARCHAR email PK
        VARCHAR token
        TIMESTAMP created_at
    }

    SESSIONS {
        VARCHAR id PK
        BIGINT user_id
        VARCHAR ip_address
        TEXT user_agent
        LONGTEXT payload
        INT last_activity
    }

    CACHE {
        VARCHAR key PK
        MEDIUMTEXT value
        INT expiration
    }

    CACHE_LOCKS {
        VARCHAR key PK
        VARCHAR owner
        INT expiration
    }

    JOBS {
        BIGINT id PK
        VARCHAR queue
        LONGTEXT payload
        TINYINT attempts
        INT reserved_at
        INT available_at
        INT created_at
    }

    JOB_BATCHES {
        VARCHAR id PK
        VARCHAR name
        INT total_jobs
        INT pending_jobs
        INT failed_jobs
        LONGTEXT failed_job_ids
        MEDIUMTEXT options
        INT cancelled_at
        INT created_at
        INT finished_at
    }

    FAILED_JOBS {
        BIGINT id PK
        VARCHAR uuid UK
        TEXT connection
        TEXT queue
        LONGTEXT payload
        LONGTEXT exception
        TIMESTAMP failed_at
    }

    USERS ||--o{ SESSIONS : authenticates
```

## Notes

- Seller role is merged into Admin in this ERD. Product ownership is represented as `admin_id` at the conceptual model level.
- Database-level cardinality is shown in the diagram. In Eloquent, `Buyer::cart()`, `Order::payment()`, and `Order::shipment()` are defined as `hasOne`, but `carts.buyer_id`, `payments.order_id`, and `shipments.order_id` are not unique in the schema.
- Most domain tables use custom primary keys (`*_id`) rather than `id`.
- Admin, Seller, and Buyer roles are managed through the `role` field in the USERS table. No separate profile tables are used.
- Product ownership and cart/order associations are directly linked to the USERS table via `user_id`.
- Database-level cardinality is shown in the diagram. In Eloquent, `User::cart()`, `Order::payment()`, and `Order::shipment()` are defined as `hasOne`, but `carts.us