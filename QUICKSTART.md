# Quick Start Guide

Get GSM Store up and running in minutes!

## Prerequisites

Before you begin, ensure you have:

- ✅ PHP 8.2 or higher
- ✅ Composer
- ✅ Node.js 18.x or higher
- ✅ MySQL 5.7+ or MariaDB 10.3+
- ✅ Git

## Installation (5 minutes)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd gsmstore-web
```

### 2. Install Dependencies

```bash
# Install PHP dependencies
composer install

# Install JavaScript dependencies
npm install
```

### 3. Environment Setup

```bash
# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate
```

### 4. Configure Database

Edit `.env` file and update database credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=gsmstore
DB_USERNAME=root
DB_PASSWORD=your_password
```

Create the database:

```bash
# Using MySQL CLI
mysql -u root -p -e "CREATE DATABASE gsmstore;"

# Or using Laravel command (if supported)
php artisan db:create
```

### 5. Run Migrations

```bash
# Run all migrations
php artisan migrate

# Seed database with sample data (optional)
php artisan db:seed
```

### 6. Create Storage Link

```bash
php artisan storage:link
```

### 7. Build Frontend Assets

```bash
# Development build
npm run dev

# Or production build
npm run build
```

### 8. Start Development Servers

Open two terminal windows:

**Terminal 1 - Laravel Backend:**
```bash
php artisan serve
```

**Terminal 2 - Vite Dev Server:**
```bash
npm run dev
```

### 9. Access the Application

Open your browser and navigate to:

```
http://localhost:8000
```

## Default Users

After seeding, you can log in with:

### Admin Account
- **Email**: admin@gsmstore.com
- **Password**: password

### Seller Account
- **Email**: seller@gsmstore.com
- **Password**: password

### Buyer Account
- **Email**: buyer@gsmstore.com
- **Password**: password

## Common Commands

### Development

```bash
# Start Laravel server
php artisan serve

# Start Vite dev server
npm run dev

# Watch for file changes and rebuild
npm run dev

# Clear all caches
php artisan optimize:clear
```

### Database

```bash
# Run migrations
php artisan migrate

# Rollback last migration
php artisan migrate:rollback

# Fresh migration (drop all tables and re-migrate)
php artisan migrate:fresh

# Seed database
php artisan db:seed

# Fresh migration with seed
php artisan migrate:fresh --seed
```

### Code Quality

```bash
# Format PHP code
./vendor/bin/pint

# Format JavaScript/React code
npm run format

# Lint JavaScript
npm run lint

# Check formatting
npm run format:check
```

### Testing

```bash
# Run all tests
php artisan test

# Run with coverage
php artisan test --coverage

# Run specific test
php artisan test tests/Feature/ProductTest.php
```

### Cache Management

```bash
# Clear all caches
php artisan optimize:clear

# Cache configuration
php artisan config:cache

# Cache routes
php artisan route:cache

# Cache views
php artisan view:cache

# Clear specific cache
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear
```

## Project Structure

```
gsmstore-web/
├── app/                    # PHP application code
│   ├── Http/
│   │   ├── Controllers/    # Request handlers
│   │   ├── Middleware/     # HTTP middleware
│   │   └── Requests/       # Form validation
│   └── Models/             # Eloquent models
├── database/
│   ├── migrations/         # Database migrations
│   └── seeders/            # Database seeders
├── resources/
│   ├── css/                # CSS files
│   ├── js/                 # React application
│   │   ├── components/     # React components
│   │   ├── pages/          # Inertia pages
│   │   └── layouts/        # Layout components
│   └── views/              # Blade templates
├── routes/
│   ├── web.php             # Web routes
│   └── auth.php            # Auth routes
├── public/                 # Public assets
├── storage/                # File storage
└── tests/                  # Test files
```

## Key Features to Explore

### 1. Product Management (Admin)
- Navigate to `/admin/dashboard`
- Create brands and categories
- Add products with variants
- Upload product images
- Manage inventory

### 2. Shopping Experience (Buyer)
- Browse products at `/buyer/dashboard`
- View product details
- Add items to cart
- Complete checkout process
- Track orders

### 3. Point of Sale (Admin)
- Access POS at `/admin/pos`
- Quick product lookup
- Process in-store sales
- Print receipts

## Troubleshooting

### Issue: Cannot connect to database

**Solution:**
1. Verify MySQL is running: `sudo systemctl status mysql`
2. Check database credentials in `.env`
3. Ensure database exists: `mysql -u root -p -e "SHOW DATABASES;"`

### Issue: npm run dev fails

**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Issue: Storage link not working

**Solution:**
```bash
# Remove existing link and recreate
rm public/storage
php artisan storage:link
```

### Issue: Permission denied errors

**Solution:**
```bash
# On Unix/Linux/Mac
chmod -R 775 storage bootstrap/cache
sudo chown -R $USER:www-data storage bootstrap/cache

# On Windows (run as administrator)
# Usually not needed, but check folder permissions in properties
```

### Issue: Class not found errors

**Solution:**
```bash
# Regenerate autoload files
composer dump-autoload

# Clear and cache config
php artisan config:clear
php artisan config:cache
```

## Next Steps

1. **Read the Documentation**
   - [README.md](README.md) - Complete project overview
   - [API Documentation](docs/API_DOCUMENTATION.md) - API reference
   - [User Guide](docs/USER_GUIDE.md) - Feature guides

2. **Explore the Code**
   - Check out the Eloquent models in `app/Models/`
   - Review the controllers in `app/Http/Controllers/`
   - Look at React components in `resources/js/components/`

3. **Make Your First Changes**
   - Create a new feature branch: `git checkout -b feature/my-feature`
   - Make changes and test thoroughly
   - Submit a pull request

4. **Join the Community**
   - Read [CONTRIBUTING.md](CONTRIBUTING.md)
   - Check open issues
   - Participate in discussions

## Useful Resources

### Laravel
- [Laravel Documentation](https://laravel.com/docs)
- [Eloquent ORM](https://laravel.com/docs/eloquent)
- [Blade Templates](https://laravel.com/docs/blade)

### React & Inertia.js
- [React Documentation](https://react.dev/)
- [Inertia.js Documentation](https://inertiajs.com/)
- [Tailwind CSS](https://tailwindcss.com/)

### Tools
- [Composer](https://getcomposer.org/)
- [npm](https://www.npmjs.com/)
- [Vite](https://vitejs.dev/)

## Getting Help

- **Documentation Issues**: Check the [docs](docs/) folder
- **Bug Reports**: Open an issue on GitHub
- **Questions**: Use GitHub Discussions
- **Security Issues**: Email security@gsmstore.com

## Tips for Success

1. **Keep Dependencies Updated**
   ```bash
   composer update
   npm update
   ```

2. **Use Git Branches**
   - Never work directly on `main`
   - Create feature branches for new work

3. **Write Tests**
   - Test new features
   - Maintain code coverage

4. **Follow Coding Standards**
   - Run linters before committing
   - Use consistent code style

5. **Commit Often**
   - Make small, focused commits
   - Write clear commit messages

## Quick Reference Card

| Task | Command |
|------|---------|
| Start Laravel | `php artisan serve` |
| Start Vite | `npm run dev` |
| Run migrations | `php artisan migrate` |
| Clear cache | `php artisan optimize:clear` |
| Run tests | `php artisan test` |
| Format PHP | `./vendor/bin/pint` |
| Format JS | `npm run format` |
| Generate key | `php artisan key:generate` |
| Seed database | `php artisan db:seed` |
| Create link | `php artisan storage:link` |

---

Happy coding! 🚀

**Last Updated**: May 5, 2026
