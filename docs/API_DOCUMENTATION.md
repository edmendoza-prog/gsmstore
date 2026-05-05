# API Documentation

Complete API documentation for GSM Store E-Commerce Platform.

## Table of Contents

- [Authentication](#authentication)
- [Admin/Seller Endpoints](#adminseller-endpoints)
- [Buyer Endpoints](#buyer-endpoints)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)

## Authentication

GSM Store uses Laravel Sanctum for authentication with session-based cookies.

### Login

**Endpoint**: `POST /login`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**:
```json
{
  "user": {
    "id": 1,
    "full_name": "John Doe",
    "email": "user@example.com",
    "role": "buyer"
  }
}
```

**Status Codes**:
- `200 OK` - Login successful
- `422 Unprocessable Entity` - Validation errors
- `401 Unauthorized` - Invalid credentials

### Register

**Endpoint**: `POST /register`

**Request Body**:
```json
{
  "full_name": "John Doe",
  "email": "user@example.com",
  "phone_number": "09123456789",
  "password": "password123",
  "password_confirmation": "password123",
  "role": "buyer"
}
```

**Response**:
```json
{
  "user": {
    "id": 1,
    "full_name": "John Doe",
    "email": "user@example.com",
    "role": "buyer"
  }
}
```

### Logout

**Endpoint**: `POST /logout`

**Headers**:
```
Authorization: Bearer {token}
```

**Response**:
```json
{
  "message": "Logged out successfully"
}
```

## Admin/Seller Endpoints

All admin endpoints require authentication and `admin` or `seller` role.

### Brands

#### List Brands

**Endpoint**: `GET /admin/modules/brands`

**Response**:
```json
{
  "brands": [
    {
      "brand_id": 1,
      "brand_name": "Samsung",
      "slug": "samsung"
    },
    {
      "brand_id": 2,
      "brand_name": "Apple",
      "slug": "apple"
    }
  ]
}
```

#### Create Brand

**Endpoint**: `POST /admin/modules/brands`

**Request Body**:
```json
{
  "brand_name": "Xiaomi"
}
```

**Response**:
```json
{
  "brand": {
    "brand_id": 3,
    "brand_name": "Xiaomi",
    "slug": "xiaomi"
  },
  "message": "Brand created successfully"
}
```

#### Update Brand

**Endpoint**: `PUT /admin/modules/brands/{brand}`

**Request Body**:
```json
{
  "brand_name": "Xiaomi Corporation"
}
```

**Response**:
```json
{
  "brand": {
    "brand_id": 3,
    "brand_name": "Xiaomi Corporation",
    "slug": "xiaomi-corporation"
  },
  "message": "Brand updated successfully"
}
```

#### Delete Brand

**Endpoint**: `DELETE /admin/modules/brands/{brand}`

**Response**:
```json
{
  "message": "Brand deleted successfully"
}
```

### Categories

#### List Categories

**Endpoint**: `GET /admin/modules/categories`

**Response**:
```json
{
  "categories": [
    {
      "category_id": 1,
      "category_name": "Smartphones",
      "slug": "smartphones"
    },
    {
      "category_id": 2,
      "category_name": "Tablets",
      "slug": "tablets"
    }
  ]
}
```

#### Create Category

**Endpoint**: `POST /admin/modules/categories`

**Request Body**:
```json
{
  "category_name": "Accessories"
}
```

#### Update Category

**Endpoint**: `PUT /admin/modules/categories/{category}`

**Request Body**:
```json
{
  "category_name": "Phone Accessories"
}
```

#### Delete Category

**Endpoint**: `DELETE /admin/modules/categories/{category}`

### Products

#### List Products

**Endpoint**: `GET /admin/modules/products`

**Query Parameters**:
- `page` (int) - Page number for pagination
- `per_page` (int) - Items per page
- `search` (string) - Search term
- `brand_id` (int) - Filter by brand
- `category_id` (int) - Filter by category
- `status` (string) - Filter by status (active/inactive)

**Response**:
```json
{
  "products": {
    "data": [
      {
        "product_id": 1,
        "product_name": "Samsung Galaxy S24",
        "slug": "samsung-galaxy-s24",
        "description": "Latest Samsung flagship phone",
        "base_price": 999.99,
        "status": "active",
        "brand": {
          "brand_id": 1,
          "brand_name": "Samsung"
        },
        "category": {
          "category_id": 1,
          "category_name": "Smartphones"
        },
        "images": [
          {
            "image_id": 1,
            "image_url": "/storage/products/galaxy-s24-1.jpg",
            "display_order": 1
          }
        ],
        "created_at": "2026-04-20T10:30:00Z"
      }
    ],
    "current_page": 1,
    "per_page": 20,
    "total": 50
  }
}
```

#### Create Product

**Endpoint**: `POST /admin/modules/products`

**Request Body** (multipart/form-data):
```json
{
  "product_name": "iPhone 15 Pro",
  "brand_id": 2,
  "category_id": 1,
  "description": "Latest iPhone with A17 Pro chip",
  "base_price": 1199.99,
  "status": "active",
  "images": ["file1.jpg", "file2.jpg"]
}
```

**Response**:
```json
{
  "product": {
    "product_id": 2,
    "product_name": "iPhone 15 Pro",
    "slug": "iphone-15-pro",
    "brand_id": 2,
    "category_id": 1,
    "description": "Latest iPhone with A17 Pro chip",
    "base_price": 1199.99,
    "status": "active"
  },
  "message": "Product created successfully"
}
```

#### Update Product

**Endpoint**: `PUT /admin/modules/products/{product}`

**Request Body**:
```json
{
  "product_name": "iPhone 15 Pro Max",
  "base_price": 1299.99,
  "status": "active"
}
```

#### Delete Product

**Endpoint**: `DELETE /admin/modules/products/{product}`

**Response**:
```json
{
  "message": "Product deleted successfully"
}
```

### Product Variants

#### List Variants

**Endpoint**: `GET /admin/modules/variants`

**Query Parameters**:
- `product_id` (int) - Filter by product

**Response**:
```json
{
  "variants": [
    {
      "variant_id": 1,
      "product_id": 1,
      "ram": "8GB",
      "storage": "256GB",
      "color": "Phantom Black",
      "price": 999.99,
      "stock_quantity": 50
    }
  ]
}
```

#### Create Variant

**Endpoint**: `POST /admin/modules/variants`

**Request Body**:
```json
{
  "product_id": 1,
  "ram": "12GB",
  "storage": "512GB",
  "color": "Titanium Blue",
  "price": 1299.99,
  "stock_quantity": 30
}
```

#### Update Variant

**Endpoint**: `PUT /admin/modules/variants/{variant}`

**Request Body**:
```json
{
  "price": 1199.99,
  "stock_quantity": 45
}
```

#### Delete Variant

**Endpoint**: `DELETE /admin/modules/variants/{variant}`

### Stock Management

#### List Stock

**Endpoint**: `GET /admin/modules/stock`

**Response**:
```json
{
  "stock": [
    {
      "variant_id": 1,
      "product_name": "Samsung Galaxy S24",
      "ram": "8GB",
      "storage": "256GB",
      "color": "Phantom Black",
      "stock_quantity": 50,
      "status": "in_stock"
    }
  ]
}
```

#### Update Stock

**Endpoint**: `PUT /admin/modules/stock/{variant}`

**Request Body**:
```json
{
  "stock_quantity": 75,
  "adjustment_type": "restock",
  "notes": "New shipment received"
}
```

### Orders

#### List Orders

**Endpoint**: `GET /admin/modules/orders`

**Query Parameters**:
- `status` (string) - Filter by order status
- `date_from` (date) - Filter from date
- `date_to` (date) - Filter to date

**Response**:
```json
{
  "orders": {
    "data": [
      {
        "order_id": 1,
        "buyer": {
          "buyer_id": 1,
          "full_name": "John Doe"
        },
        "total_amount": 999.99,
        "order_status": "pending",
        "created_at": "2026-04-25T14:30:00Z",
        "items": [
          {
            "order_item_id": 1,
            "product_name": "Samsung Galaxy S24",
            "variant": "8GB/256GB/Black",
            "quantity": 1,
            "price": 999.99
          }
        ]
      }
    ]
  }
}
```

#### Update Order Status

**Endpoint**: `PUT /admin/modules/orders/{order}`

**Request Body**:
```json
{
  "order_status": "processing"
}
```

**Status Options**:
- `pending` - Order placed, awaiting payment
- `processing` - Payment received, preparing order
- `shipped` - Order dispatched
- `delivered` - Order delivered
- `cancelled` - Order cancelled

### Payments

#### List Payments

**Endpoint**: `GET /admin/modules/payments`

**Response**:
```json
{
  "payments": [
    {
      "payment_id": 1,
      "order_id": 1,
      "method": "credit_card",
      "status": "completed",
      "paid_at": "2026-04-25T14:35:00Z"
    }
  ]
}
```

#### Update Payment Status

**Endpoint**: `PUT /admin/modules/payments/{payment}`

**Request Body**:
```json
{
  "status": "completed"
}
```

### Shipments

#### List Shipments

**Endpoint**: `GET /admin/modules/shipments`

**Response**:
```json
{
  "shipments": [
    {
      "shipment_id": 1,
      "order_id": 1,
      "tracking_number": "TRACK123456",
      "status": "in_transit"
    }
  ]
}
```

#### Update Shipment

**Endpoint**: `PUT /admin/modules/shipments/{shipment}`

**Request Body**:
```json
{
  "tracking_number": "TRACK123456",
  "status": "delivered"
}
```

### Reviews

#### List Reviews

**Endpoint**: `GET /admin/modules/reviews`

**Response**:
```json
{
  "reviews": [
    {
      "review_id": 1,
      "product_id": 1,
      "buyer": {
        "full_name": "John Doe"
      },
      "rating": 5,
      "comment": "Excellent phone!",
      "status": "approved",
      "created_at": "2026-04-26T10:00:00Z"
    }
  ]
}
```

#### Update Review

**Endpoint**: `PUT /admin/modules/reviews/{review}`

**Request Body**:
```json
{
  "status": "approved"
}
```

#### Delete Review

**Endpoint**: `DELETE /admin/modules/reviews/{review}`

## Buyer Endpoints

All buyer endpoints require authentication with `buyer` role.

### Browse Products

#### Get Product Feed

**Endpoint**: `GET /buyer/dashboard`

**Query Parameters**:
- `search` (string) - Search term
- `brand` (int) - Filter by brand ID
- `category` (int) - Filter by category ID
- `min_price` (decimal) - Minimum price
- `max_price` (decimal) - Maximum price
- `sort` (string) - Sort by (newest, price_asc, price_desc, popular)

**Response**:
```json
{
  "products": {
    "data": [
      {
        "product_id": 1,
        "product_name": "Samsung Galaxy S24",
        "slug": "samsung-galaxy-s24",
        "base_price": 999.99,
        "brand": {
          "brand_name": "Samsung"
        },
        "images": [
          {
            "image_url": "/storage/products/galaxy-s24-1.jpg"
          }
        ]
      }
    ]
  },
  "brands": [...],
  "categories": [...]
}
```

#### Get Product Details

**Endpoint**: `GET /buyer/products/{slug}`

**Response**:
```json
{
  "product": {
    "product_id": 1,
    "product_name": "Samsung Galaxy S24",
    "slug": "samsung-galaxy-s24",
    "description": "Latest Samsung flagship phone",
    "base_price": 999.99,
    "brand": {
      "brand_name": "Samsung"
    },
    "category": {
      "category_name": "Smartphones"
    },
    "images": [
      {
        "image_url": "/storage/products/galaxy-s24-1.jpg",
        "display_order": 1
      }
    ],
    "variants": [
      {
        "variant_id": 1,
        "ram": "8GB",
        "storage": "256GB",
        "color": "Phantom Black",
        "price": 999.99,
        "stock_quantity": 50
      }
    ]
  }
}
```

### Shopping Cart

#### Add to Cart

**Endpoint**: `POST /buyer/cart-items`

**Request Body**:
```json
{
  "variant_id": 1,
  "quantity": 1
}
```

**Response**:
```json
{
  "cart_item": {
    "cart_item_id": 1,
    "variant_id": 1,
    "quantity": 1
  },
  "message": "Item added to cart"
}
```

#### View Cart

**Endpoint**: `GET /buyer/cart`

**Response**:
```json
{
  "cart": {
    "cart_id": 1,
    "items": [
      {
        "cart_item_id": 1,
        "product_name": "Samsung Galaxy S24",
        "variant": {
          "ram": "8GB",
          "storage": "256GB",
          "color": "Phantom Black",
          "price": 999.99
        },
        "quantity": 1,
        "subtotal": 999.99
      }
    ],
    "total": 999.99
  }
}
```

### Checkout

#### Checkout from Cart

**Endpoint**: `POST /buyer/cart/checkout`

**Response**:
```json
{
  "checkout": {
    "items": [...],
    "total": 999.99,
    "addresses": [...]
  }
}
```

#### Buy Now (Skip Cart)

**Endpoint**: `POST /buyer/orders/buy-now`

**Request Body**:
```json
{
  "variant_id": 1,
  "quantity": 1
}
```

**Response**:
```json
{
  "checkout": {
    "items": [...],
    "total": 999.99,
    "addresses": [...]
  }
}
```

#### Place Order

**Endpoint**: `POST /buyer/checkout/place-order`

**Request Body**:
```json
{
  "address_id": 1,
  "payment_method": "credit_card",
  "items": [
    {
      "variant_id": 1,
      "quantity": 1
    }
  ]
}
```

**Response**:
```json
{
  "order": {
    "order_id": 1,
    "total_amount": 999.99,
    "order_status": "pending"
  },
  "message": "Order placed successfully"
}
```

### Orders

#### View Orders

**Endpoint**: `GET /buyer/orders`

**Response**:
```json
{
  "orders": [
    {
      "order_id": 1,
      "total_amount": 999.99,
      "order_status": "processing",
      "created_at": "2026-04-25T14:30:00Z",
      "items": [...],
      "payment": {
        "status": "completed"
      },
      "shipment": {
        "tracking_number": "TRACK123456",
        "status": "in_transit"
      }
    }
  ]
}
```

#### Cancel Order

**Endpoint**: `POST /buyer/orders/{order}/cancel`

**Response**:
```json
{
  "order": {
    "order_id": 1,
    "order_status": "cancelled"
  },
  "message": "Order cancelled successfully"
}
```

**Note**: Orders can only be cancelled if status is `pending` or `processing`.

## Response Format

### Success Response

```json
{
  "data": {},
  "message": "Operation successful"
}
```

### Error Response

```json
{
  "message": "Error message",
  "errors": {
    "field_name": [
      "Validation error message"
    ]
  }
}
```

## Error Handling

### HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created
- `204 No Content` - Successful with no response body
- `400 Bad Request` - Invalid request
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `422 Unprocessable Entity` - Validation failed
- `500 Internal Server Error` - Server error

### Common Error Scenarios

#### Validation Error (422)

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "email": [
      "The email field is required."
    ],
    "password": [
      "The password must be at least 8 characters."
    ]
  }
}
```

#### Unauthorized (401)

```json
{
  "message": "Unauthenticated."
}
```

#### Forbidden (403)

```json
{
  "message": "This action is unauthorized."
}
```

#### Not Found (404)

```json
{
  "message": "Resource not found."
}
```

## Rate Limiting

API requests are limited to:
- **Authenticated requests**: 60 requests per minute
- **Guest requests**: 30 requests per minute

Rate limit headers:
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 59
X-RateLimit-Reset: 1619712000
```

When rate limit is exceeded:

**Status**: `429 Too Many Requests`

```json
{
  "message": "Too many requests. Please try again later."
}
```

## Webhooks

### Order Status Update

Webhook notifications are sent when order status changes.

**Payload**:
```json
{
  "event": "order.status_updated",
  "order_id": 1,
  "old_status": "pending",
  "new_status": "processing",
  "timestamp": "2026-04-25T14:35:00Z"
}
```

### Payment Received

**Payload**:
```json
{
  "event": "payment.received",
  "payment_id": 1,
  "order_id": 1,
  "amount": 999.99,
  "method": "credit_card",
  "timestamp": "2026-04-25T14:35:00Z"
}
```

## Postman Collection

Import the Postman collection for easy API testing:

[Download Postman Collection](./postman_collection.json)

## SDKs

Official SDKs available:
- PHP SDK
- JavaScript SDK
- Python SDK

---

**API Version**: 1.0.0  
**Last Updated**: May 5, 2026
