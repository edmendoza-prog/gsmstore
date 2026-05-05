# Contributing to GSM Store

Thank you for considering contributing to GSM Store! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

## Code of Conduct

### Our Pledge

We pledge to make participation in our project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity, experience level, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards

**Positive behavior includes:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Unacceptable behavior includes:**
- Trolling, insulting/derogatory comments, and personal attacks
- Public or private harassment
- Publishing others' private information
- Other conduct which could reasonably be considered inappropriate

## Getting Started

### Prerequisites

Before contributing, ensure you have:

- PHP >= 8.2
- Composer
- Node.js >= 18.x
- MySQL/MariaDB
- Git
- Code editor (VS Code recommended)

### Fork and Clone

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/your-username/gsmstore-web.git
   cd gsmstore-web
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/original-owner/gsmstore-web.git
   ```

### Set Up Development Environment

1. **Install dependencies**:
   ```bash
   composer install
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Set up database**:
   ```bash
   # Create database
   mysql -u root -p -e "CREATE DATABASE gsmstore_dev;"
   
   # Update .env with database credentials
   # Run migrations
   php artisan migrate
   php artisan db:seed
   ```

4. **Start development servers**:
   ```bash
   # Terminal 1
   php artisan serve
   
   # Terminal 2
   npm run dev
   ```

### Create a Branch

Always create a new branch for your work:

```bash
git checkout -b feature/your-feature-name
```

Branch naming conventions:
- `feature/` - New features (e.g., `feature/user-wishlist`)
- `fix/` - Bug fixes (e.g., `fix/login-validation`)
- `docs/` - Documentation changes (e.g., `docs/api-examples`)
- `refactor/` - Code refactoring (e.g., `refactor/product-service`)
- `test/` - Adding tests (e.g., `test/order-controller`)

## Development Process

### Workflow

1. **Check for existing issues** before starting work
2. **Create or comment on an issue** describing what you'll work on
3. **Create a branch** from the latest `main`
4. **Make your changes** following coding standards
5. **Write tests** for new functionality
6. **Test thoroughly** in multiple scenarios
7. **Commit your changes** with clear messages
8. **Push to your fork** and create a pull request
9. **Respond to feedback** during code review
10. **Celebrate** when your PR is merged! 🎉

### Keep Your Fork Updated

Regularly sync with the upstream repository:

```bash
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

## Coding Standards

### PHP Standards

We follow **PSR-12** coding standard with Laravel conventions.

#### General Rules

- Use 4 spaces for indentation (not tabs)
- Maximum line length of 120 characters
- Use type hints for parameters and return types
- Add PHPDoc blocks for complex methods
- Use meaningful variable and method names

#### Examples

**Good:**
```php
<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * Display a listing of products.
     */
    public function index(Request $request): Response
    {
        $products = Product::with(['brand', 'category'])
            ->when($request->search, function ($query, $search) {
                $query->where('product_name', 'like', "%{$search}%");
            })
            ->paginate(20);

        return Inertia::render('Products/Index', [
            'products' => $products,
        ]);
    }
}
```

**Bad:**
```php
<?php
// Missing namespace, no type hints, poor naming

class productcontroller {
    function get($r) {
        $p = Product::all();
        return view('products', ['data' => $p]);
    }
}
```

#### Laravel Conventions

- Use Eloquent ORM instead of raw queries
- Follow RESTful resource naming
- Use form requests for validation
- Keep controllers thin, use services for complex logic
- Use Laravel helpers (`collect()`, `optional()`, etc.)

#### Run PHP Linter

Before committing:

```bash
./vendor/bin/pint
```

This will automatically fix code style issues.

### JavaScript/TypeScript Standards

We use **ESLint** and **Prettier** for JavaScript/TypeScript.

#### General Rules

- Use 2 spaces for indentation
- Use single quotes for strings
- Add semicolons at end of statements
- Use const/let, never var
- Use arrow functions for callbacks
- Destructure props in components

#### React Best Practices

**Good:**
```tsx
import { useState } from 'react';
import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (id: number) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    onAddToCart(product.product_id);
  };

  return (
    <div className="rounded-lg border p-4">
      <h3 className="text-lg font-semibold">{product.product_name}</h3>
      <p className="text-gray-600">${product.base_price}</p>
      <button onClick={handleAddToCart}>Add to Cart</button>
    </div>
  );
}
```

**Bad:**
```jsx
// No TypeScript, no proper formatting, no types
import React from 'react'

function ProductCard(props) {
  var qty = 1
  return <div>
    <h3>{props.product.name}</h3>
    <button onClick={() => props.onAdd(props.product.id)}>Add</button>
    </div>
}
```

#### Run Linter and Formatter

```bash
# Check formatting
npm run format:check

# Fix formatting
npm run format

# Run ESLint
npm run lint
```

### CSS/Tailwind Standards

- Use Tailwind utility classes
- Avoid custom CSS unless necessary
- Group utilities logically (layout, spacing, colors, typography)
- Use design system variables
- Extract repeated patterns into components

**Good:**
```tsx
<div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md">
  <h2 className="text-xl font-semibold text-gray-900">Product Title</h2>
  <span className="text-lg text-blue-600">$99.99</span>
</div>
```

### Database Standards

#### Migrations

- Use descriptive migration names
- Include rollback methods
- Add foreign key constraints
- Set appropriate indexes
- Use soft deletes where applicable

**Example:**
```php
public function up(): void
{
    Schema::create('products', function (Blueprint $table) {
        $table->id('product_id');
        $table->foreignId('brand_id')->constrained('brands', 'brand_id')->onDelete('restrict');
        $table->string('product_name');
        $table->string('slug')->unique();
        $table->text('description');
        $table->decimal('base_price', 10, 2);
        $table->enum('status', ['active', 'inactive'])->default('active');
        $table->timestamps();
        
        $table->index('status');
        $table->index('created_at');
    });
}

public function down(): void
{
    Schema::dropIfExists('products');
}
```

#### Eloquent Models

- Define relationships
- Set fillable or guarded properties
- Add casts for attributes
- Use accessors/mutators sparingly
- Document relationships in PHPDoc

## Testing Guidelines

### Writing Tests

We use **Pest PHP** for testing. All new features must include tests.

#### Feature Tests

Test user-facing functionality:

```php
use App\Models\User;
use App\Models\Product;

test('authenticated user can view products', function () {
    $user = User::factory()->create(['role' => 'buyer']);
    
    $response = $this->actingAs($user)->get('/buyer/dashboard');
    
    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => 
        $page->component('buyer/Dashboard')
    );
});

test('user can add product to cart', function () {
    $user = User::factory()->create(['role' => 'buyer']);
    $product = Product::factory()->create();
    $variant = $product->variants()->first();
    
    $response = $this->actingAs($user)
        ->post('/buyer/cart-items', [
            'variant_id' => $variant->variant_id,
            'quantity' => 1,
        ]);
    
    $response->assertStatus(200);
    $this->assertDatabaseHas('cart_items', [
        'variant_id' => $variant->variant_id,
        'quantity' => 1,
    ]);
});
```

#### Unit Tests

Test individual methods and classes:

```php
use App\Models\Order;

test('order calculates total correctly', function () {
    $order = Order::factory()->create([
        'total_amount' => 1000,
    ]);
    
    expect($order->total_amount)->toBe(1000.0);
});

test('order can be cancelled when pending', function () {
    $order = Order::factory()->create([
        'order_status' => 'pending',
    ]);
    
    $result = $order->cancel();
    
    expect($result)->toBeTrue();
    expect($order->order_status)->toBe('cancelled');
});
```

#### Running Tests

```bash
# Run all tests
php artisan test

# Run specific test file
php artisan test tests/Feature/ProductTest.php

# Run with coverage
php artisan test --coverage

# Run only unit tests
php artisan test --testsuite=Unit

# Run only feature tests
php artisan test --testsuite=Feature
```

### Test Coverage

- Aim for at least 80% code coverage
- All controllers should have tests
- Critical business logic must be tested
- Test both success and failure scenarios
- Test edge cases and validation

## Pull Request Process

### Before Submitting

1. **Ensure all tests pass**:
   ```bash
   php artisan test
   ```

2. **Run code formatters**:
   ```bash
   ./vendor/bin/pint
   npm run format
   ```

3. **Check for errors**:
   ```bash
   npm run lint
   npm run build
   ```

4. **Update documentation** if needed

5. **Commit your changes**:
   ```bash
   git add .
   git commit -m "Add feature: user wishlist functionality"
   ```

### Commit Message Guidelines

Follow the conventional commits format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples:**

```
feat(cart): add quantity update functionality

- Added +/- buttons to cart items
- Updated CartController to handle quantity changes
- Added tests for quantity validation

Closes #123
```

```
fix(auth): resolve login redirect issue

Fixed issue where users were redirected to wrong dashboard
based on their role after login.

Fixes #456
```

### Create Pull Request

1. **Push your branch**:
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Open pull request** on GitHub

3. **Fill in the PR template**:
   - Description of changes
   - Related issue numbers
   - Screenshots (if UI changes)
   - Testing notes

4. **Request review** from maintainers

### PR Template

```markdown
## Description
Brief description of what this PR does.

## Related Issue
Closes #123

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Changes Made
- Added wishlist functionality
- Updated user dashboard
- Added tests for wishlist operations

## Screenshots
(If applicable)

## Testing
- [ ] All tests pass
- [ ] Added new tests
- [ ] Manual testing completed

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
```

### Code Review

- Be patient and respectful
- Respond to feedback promptly
- Make requested changes in new commits
- Don't force-push after review starts
- Squash commits before merge (if requested)

## Reporting Bugs

### Before Reporting

1. Check if the bug has already been reported
2. Ensure you're using the latest version
3. Try to reproduce the bug consistently

### Bug Report Template

```markdown
**Bug Description**
Clear description of the bug.

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What you expected to happen.

**Actual Behavior**
What actually happened.

**Screenshots**
(If applicable)

**Environment**
- OS: [e.g., Windows 11]
- Browser: [e.g., Chrome 120]
- PHP Version: [e.g., 8.2]
- Laravel Version: [e.g., 12.0]

**Additional Context**
Any other relevant information.
```

## Suggesting Features

### Feature Request Template

```markdown
**Feature Description**
Clear description of the feature.

**Problem it Solves**
What problem does this feature address?

**Proposed Solution**
How do you think this should work?

**Alternative Solutions**
Any alternative approaches considered?

**Additional Context**
Mockups, examples, or references.
```

## Documentation

### Documentation Standards

- Write clear, concise documentation
- Include code examples
- Update README.md for major changes
- Add inline comments for complex logic
- Update API documentation for endpoint changes

### Documentation Structure

```
docs/
├── API_DOCUMENTATION.md      # API endpoints and examples
├── USER_GUIDE.md             # User-facing documentation
├── erd.md                    # Database schema
└── DEPLOYMENT.md             # Deployment instructions
```

## Community

### Communication Channels

- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: General questions and ideas
- **Email**: contact@gsmstore.com

### Getting Help

- Check existing documentation
- Search closed issues
- Ask in GitHub Discussions
- Be specific and provide context

## Recognition

Contributors are recognized in:
- GitHub contributors page
- Release notes (for significant contributions)
- Special thanks in README (for major features)

## License

By contributing to GSM Store, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to GSM Store! 🎉

**Last Updated**: May 5, 2026
