# GSM Store - E-Commerce Web Application

A modern, full-stack e-commerce platform built with Laravel and React for selling mobile phones and accessories. The system features a multi-role architecture supporting Admin, Seller, and Buyer workflows with a clean, minimal design interface.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Installation](#installation)
- [User Roles](#user-roles)
- [Database Schema](#database-schema)
- [Project Structure](#project-structure)
- [Development](#development)
- [API Routes](#api-routes)
- [Testing](#testing)
- [Deployment](#deployment)

## Overview

GSM Store is a comprehensive e-commerce solution designed specifically for mobile phone retail. The platform provides a seamless shopping experience for customers while offering powerful management tools for administrators and sellers.

### Key Highlights

- **Modern UI/UX**: Clean, minimal design with Inter font and monochrome color palette
- **Multi-Role System**: Separate dashboards for Admin, Seller, and Buyer roles
- **Product Management**: Complete CRUD operations for products, variants, and inventory
- **Order Processing**: Full order lifecycle from cart to shipment tracking
- **Payment Integration**: Payment processing with multiple payment methods
- **Real-time Updates**: Built with Inertia.js for SPA-like experience
- **Responsive Design**: Mobile-first approach using Tailwind CSS

## Features

### For Buyers
- **Product Browsing**: Browse products by category, brand, and specifications
- **Product Details**: View detailed product information with multiple images
- **Variant Selection**: Choose from different RAM, storage, and color options
- **Shopping Cart**: Add multiple items and manage quantities
- **Checkout Process**: Streamlined checkout with address management
- **Order Management**: Track order status, payments, and shipments
- **Order Actions**: Cancel orders before processing

### For Admin/Sellers
- **Dashboard Overview**: Real-time statistics and insights
- **Product Management**: Create, update, and delete products
- **Inventory Control**: Manage stock levels for product variants
- **Brand Management**: Add and manage phone brands
- **Category Management**: Organize products into categories
- **Order Processing**: View and update order statuses
- **Payment Management**: Track and verify payments
- **Shipment Tracking**: Manage shipment status and tracking numbers
- **Review Moderation**: Approve or remove customer reviews
- **POS System**: Point of sale interface for in-store transactions

### System Features
- **Authentication**: Secure login and registration with role-based access
- **Session Management**: Persistent user sessions
- **File Upload**: Product image management
- **Email Verification**: Optional email verification system
- **Password Reset**: Secure password recovery flow
- **Search & Filtering**: Advanced product search capabilities
- **Responsive Design**: Optimized for desktop, tablet, and mobile

## Tech Stack

### Backend
- **Framework**: Laravel 12.x (PHP 8.2+)
- **Database**: MySQL/MariaDB
- **Authentication**: Laravel Sanctum/Breeze
- **API**: RESTful API with Inertia.js
- **Testing**: Pest PHP
- **Code Quality**: Laravel Pint (PSR-12)

### Frontend
- **UI Library**: React 19.x
- **Framework**: Inertia.js 2.0
- **Styling**: Tailwind CSS 4.x
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Routing**: React Router DOM
- **Type Safety**: TypeScript
- **Build Tool**: Vite
- **Code Quality**: ESLint + Prettier

### Additional Tools
- **Package Manager**: Composer (PHP), npm (JavaScript)
- **Version Control**: Git
- **Development Server**: Vite Dev Server
- **Code Formatting**: Prettier with Tailwind plugin

## System Architecture

### Design Pattern
The application follows the **MVC (Model-View-Controller)** pattern with Laravel backend and React frontend connected via Inertia.js for seamless SPA experience without building a separate API.

### Architecture Layers

```
┌─────────────────────────────────────────────┐
│           Presentation Layer                 │
│  (React Components + Inertia.js Pages)       │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│          Controller Layer                    │
│  (Laravel Controllers + Middleware)          │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│           Business Logic Layer               │
│     (Eloquent Models + Services)             │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│           Data Access Layer                  │
│      (Database + Eloquent ORM)               │
└─────────────────────────────────────────────┘
```

### Request Flow

1. **User Request** → Routes (web.php)
2. **Middleware** → Authentication & Role Check
3. **Controller** → Business Logic Processing
4. **Model** → Database Interaction
5. **Inertia Response** → React Component Rendering
6. **Client-Side** → Interactive UI Updates

## Installation

### Prerequisites

- PHP >= 8.2
- Composer
- Node.js >= 18.x
- npm or yarn
- MySQL/MariaDB
- Git

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd gsmstore-web
   ```

2. **Install PHP dependencies**
   ```bash
   composer install
   ```

3. **Install JavaScript dependencies**
   ```bash
   npm install
   ```

4. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   APP_NAME="GSM Store"
   APP_URL=http://localhost:8000
   
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=gsmstore
   DB_USERNAME=root
   DB_PASSWORD=
   ```

5. **Generate Application Key**
   ```bash
   php artisan key:generate
   ```

6. **Run Database Migrations**
   ```bash
   php artisan migrate
   ```

7. **Seed Database (Optional)**
   ```bash
   php artisan db:seed
   ```

8. **Create Storage Link**
   ```bash
   php artisan storage:link
   ```

9. **Build Frontend Assets**
   ```bash
   npm run build
   ```

10. **Start Development Servers**
    
    Terminal 1 - Backend:
    ```bash
    php artisan serve
    ```
    
    Terminal 2 - Frontend:
    ```bash
    npm run dev
    ```

11. **Access Application**
    
    Open your browser and navigate to `http://localhost:8000`

## User Roles

### Admin
- **Access Level**: Full system access
- **Capabilities**:
  - Manage all products, brands, and categories
  - View and process all orders
  - Manage payments and shipments
  - Access POS system
  - Moderate reviews
  - View system-wide statistics

### Seller
- **Access Level**: Admin dashboard access
- **Capabilities**:
  - Same as Admin (shared dashboard)
  - Manage inventory
  - Process orders
  - Update product information

### Buyer
- **Access Level**: Customer-facing features
- **Capabilities**:
  - Browse and search products
  - Add items to cart
  - Place orders
  - Track order status
  - Manage delivery addresses
  - Write product reviews

## Database Schema

The system uses a normalized relational database design. 

**Complete Documentation:**
- **[Database Fundamentals](docs/DATABASE_FUNDAMENTALS.md)** - Complete guide to database architecture, core entities, relationships, data flow, and query patterns
- **[Entity Relationship Diagram](docs/erd.md)** - Visual schema with Mermaid diagrams

### Core Tables

#### Users & Profiles
- `users` - Core user authentication
- `admins` - Admin profile data
- `buyers` - Buyer profile data
- `addresses` - User delivery addresses

#### Product Catalog
- `brands` - Phone brands (Samsung, Apple, etc.)
- `categories` - Product categories
- `products` - Base product information
- `product_variants` - RAM/Storage/Color variations
- `product_images` - Product image gallery

#### Shopping & Orders
- `carts` - User shopping carts
- `cart_items` - Items in cart
- `orders` - Order records
- `order_items` - Ordered products
- `payments` - Payment transactions
- `shipments` - Delivery tracking

#### Supporting Tables
- `reviews` - Product reviews (if implemented)
- `sessions` - User sessions
- `password_reset_tokens` - Password recovery
- `cache` / `cache_locks` - Application cache
- `jobs` / `job_batches` - Queue system

### Key Relationships

- Users have one Admin or Buyer profile
- Products belong to Brand and Category
- Products have many Variants and Images
- Buyers have Cart containing CartItems
- Orders contain OrderItems (product variants)
- Orders have Payment and Shipment records

## Project Structure

```
gsmstore-web/
├── app/
│   ├── Http/
│   │   ├── Controllers/          # Request handlers
│   │   │   ├── Admin/            # Admin controllers
│   │   │   └── Buyer/            # Buyer controllers
│   │   ├── Middleware/           # HTTP middleware
│   │   └── Requests/             # Form requests
│   ├── Models/                   # Eloquent models
│   └── Providers/                # Service providers
├── bootstrap/                    # Application bootstrap
├── config/                       # Configuration files
├── database/
│   ├── factories/                # Model factories
│   ├── migrations/               # Database migrations
│   └── seeders/                  # Database seeders
├── docs/                         # Documentation
│   └── erd.md                    # Database ERD
├── public/                       # Public assets
│   └── build/                    # Compiled assets
├── resources/
│   ├── css/                      # CSS files
│   ├── js/                       # React application
│   │   ├── components/           # Reusable components
│   │   ├── hooks/                # Custom React hooks
│   │   ├── layouts/              # Layout components
│   │   ├── lib/                  # Utility libraries
│   │   ├── pages/                # Inertia pages
│   │   │   ├── admin/            # Admin pages
│   │   │   ├── auth/             # Auth pages
│   │   │   └── buyer/            # Buyer pages
│   │   └── types/                # TypeScript types
│   └── views/                    # Blade templates
├── routes/
│   ├── auth.php                  # Authentication routes
│   ├── settings.php              # Settings routes
│   └── web.php                   # Web routes
├── storage/                      # Application storage
├── tests/                        # Test files
│   ├── Feature/                  # Feature tests
│   └── Unit/                     # Unit tests
├── vendor/                       # Composer dependencies
├── composer.json                 # PHP dependencies
├── package.json                  # JavaScript dependencies
├── phpunit.xml                   # PHPUnit configuration
├── tsconfig.json                 # TypeScript configuration
└── vite.config.js                # Vite configuration
```

## Development

### Development Workflow

1. **Start Development Servers**
   ```bash
   # Terminal 1 - Laravel backend
   php artisan serve
   
   # Terminal 2 - Vite dev server
   npm run dev
   ```

2. **Code Formatting**
   ```bash
   # Format JavaScript/React code
   npm run format
   
   # Check formatting
   npm run format:check
   
   # Lint and fix
   npm run lint
   
   # Format PHP code
   ./vendor/bin/pint
   ```

3. **Database Operations**
   ```bash
   # Create migration
   php artisan make:migration create_table_name
   
   # Run migrations
   php artisan migrate
   
   # Rollback migrations
   php artisan migrate:rollback
   
   # Fresh migration with seed
   php artisan migrate:fresh --seed
   ```

4. **Generate Code**
   ```bash
   # Create controller
   php artisan make:controller ControllerName
   
   # Create model with migration
   php artisan make:model ModelName -m
   
   # Create request validation
   php artisan make:request RequestName
   ```

### Coding Standards

#### PHP (Laravel)
- Follow PSR-12 coding standard
- Use Laravel Pint for automatic formatting
- Write descriptive method and variable names
- Document complex logic with comments
- Use type hints for method parameters and return types

#### JavaScript/TypeScript (React)
- Use functional components with hooks
- Follow React best practices
- Use TypeScript for type safety
- Organize imports with prettier-plugin-organize-imports
- Use Tailwind CSS utilities for styling
- Keep components small and focused

### Design System

The application uses a minimal design system:

#### Colors
- **Primary**: `#111827` (Dark gray-black)
- **Text**: `#374151` (Medium gray)
- **Accent**: `#3b82f6` (Blue)
- **Background**: `#fafafa` (Off-white)
- **Surface**: `#ffffff` (Pure white)

#### Typography
- **Font**: Inter (300-600 weight)
- **Spacing**: Minimal letter spacing (0-0.02em)

#### Borders & Shadows
- **Border Radius**: 4-8px (subtle rectangles)
- **Shadows**: Subtle, minimal depth

See [MINIMAL_DESIGN_SUMMARY.md](MINIMAL_DESIGN_SUMMARY.md) for complete design guidelines.

## API Routes

### Public Routes
- `GET /` - Landing page

### Authentication Routes (via auth.php)
- `GET /login` - Login page
- `POST /login` - Authenticate user
- `GET /register` - Registration page
- `POST /register` - Create new user
- `POST /logout` - Logout user
- `GET /forgot-password` - Password reset request
- `POST /forgot-password` - Send reset link
- `GET /reset-password/{token}` - Password reset form
- `POST /reset-password` - Update password

### Admin/Seller Routes (Prefix: `/admin`)

#### Dashboard
- `GET /admin/dashboard` - Admin overview
- `GET /admin/pos` - Point of sale system

#### Module Management
- `GET /admin/modules/overview` - Modules overview
- `GET /admin/modules/brands` - Brands list
- `POST /admin/modules/brands` - Create brand
- `PUT /admin/modules/brands/{brand}` - Update brand
- `DELETE /admin/modules/brands/{brand}` - Delete brand
- `GET /admin/modules/categories` - Categories list
- `POST /admin/modules/categories` - Create category
- `PUT /admin/modules/categories/{category}` - Update category
- `DELETE /admin/modules/categories/{category}` - Delete category
- `GET /admin/modules/products` - Products list
- `POST /admin/modules/products` - Create product
- `PUT /admin/modules/products/{product}` - Update product
- `DELETE /admin/modules/products/{product}` - Delete product
- `GET /admin/modules/variants` - Variants list
- `POST /admin/modules/variants` - Create variant
- `PUT /admin/modules/variants/{variant}` - Update variant
- `DELETE /admin/modules/variants/{variant}` - Delete variant
- `GET /admin/modules/stock` - Stock management
- `PUT /admin/modules/stock/{variant}` - Update stock
- `GET /admin/modules/orders` - Orders list
- `PUT /admin/modules/orders/{order}` - Update order
- `GET /admin/modules/payments` - Payments list
- `PUT /admin/modules/payments/{payment}` - Update payment
- `GET /admin/modules/shipments` - Shipments list
- `PUT /admin/modules/shipments/{shipment}` - Update shipment
- `GET /admin/modules/reviews` - Reviews list
- `PUT /admin/modules/reviews/{review}` - Update review
- `DELETE /admin/modules/reviews/{review}` - Delete review

### Buyer Routes (Prefix: `/buyer`)

#### Shopping
- `GET /buyer/dashboard` - Product browsing
- `GET /buyer/products/{slug}` - Product details
- `POST /buyer/cart-items` - Add to cart

#### Cart & Checkout
- `GET /buyer/cart` - View cart
- `POST /buyer/cart/checkout` - Checkout from cart
- `POST /buyer/orders/buy-now` - Buy now (skip cart)
- `GET /buyer/checkout` - Checkout page
- `POST /buyer/checkout/place-order` - Place order

#### Order Management
- `GET /buyer/orders` - View orders
- `POST /buyer/orders/{order}/cancel` - Cancel order

## Testing

### Running Tests

```bash
# Run all tests
php artisan test

# Run specific test file
php artisan test tests/Feature/ProductTest.php

# Run with coverage
php artisan test --coverage

# Run Pest tests
./vendor/bin/pest
```

### Test Structure

```
tests/
├── Feature/          # Feature/integration tests
│   ├── Auth/         # Authentication tests
│   ├── Admin/        # Admin feature tests
│   └── Buyer/        # Buyer feature tests
└── Unit/             # Unit tests
    └── Models/       # Model tests
```

### Writing Tests

The project uses Pest PHP for testing:

```php
test('user can create product', function () {
    $user = User::factory()->create(['role' => 'admin']);
    
    $response = $this->actingAs($user)
        ->post('/admin/modules/products', [
            'product_name' => 'iPhone 15',
            'brand_id' => 1,
            'category_id' => 1,
            'base_price' => 999.99,
        ]);
    
    $response->assertStatus(200);
    $this->assertDatabaseHas('products', [
        'product_name' => 'iPhone 15',
    ]);
});
```

## Deployment

### Production Build

1. **Optimize Dependencies**
   ```bash
   composer install --optimize-autoloader --no-dev
   ```

2. **Build Frontend Assets**
   ```bash
   npm run build
   ```

3. **Optimize Configuration**
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

4. **Set Permissions**
   ```bash
   chmod -R 775 storage bootstrap/cache
   ```

5. **Environment Configuration**
   - Set `APP_ENV=production`
   - Set `APP_DEBUG=false`
   - Update `APP_URL` to production URL
   - Configure production database
   - Set secure `APP_KEY`

### Server Requirements

- PHP >= 8.2
- MySQL >= 5.7 or MariaDB >= 10.3
- Nginx or Apache
- Composer
- Node.js (for building assets)

### Recommended Server Configuration

#### Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/gsmstore-web/public;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    index index.php;

    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

### Environment Variables

Key environment variables for production:

```env
APP_NAME="GSM Store"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=gsmstore_prod
DB_USERNAME=db_user
DB_PASSWORD=secure_password

MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=587
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME="${APP_NAME}"

SESSION_DRIVER=database
QUEUE_CONNECTION=database
```

## Contributing

### Development Guidelines

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Review Process

- All code must pass automated tests
- Follow coding standards (PSR-12 for PHP)
- Write meaningful commit messages
- Update documentation for new features
- Add tests for new functionality

## License

This project is licensed under the MIT License.

## Support

For questions or issues:
- Check existing documentation
- Review [docs/erd.md](docs/erd.md) for database schema
- Review [MINIMAL_DESIGN_SUMMARY.md](MINIMAL_DESIGN_SUMMARY.md) for design guidelines
- Create an issue in the repository

## Acknowledgments

- Built with [Laravel](https://laravel.com/)
- UI powered by [React](https://react.dev/)
- Seamless SPA experience with [Inertia.js](https://inertiajs.com/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Components from [Radix UI](https://www.radix-ui.com/)

---

**Version**: 1.0.0  
**Last Updated**: May 5, 2026
