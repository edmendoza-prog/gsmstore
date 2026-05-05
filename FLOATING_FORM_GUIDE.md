# Floating Form Page for Admin

A reusable floating form component for admin editing interfaces. The form appears as a modal overlay while keeping the main list view visible in the background.

## Features

- ✨ **Smooth animations** - Fade in overlay and slide up form
- 🎨 **Consistent styling** - Matches your existing admin theme
- 🔄 **Flexible fields** - Support for text, email, number, select, textarea inputs
- 📋 **Error handling** - Display validation errors inline and globally
- ♿ **Accessible** - Keyboard navigation and focus management
- 📱 **Responsive** - Works on mobile and desktop

## Components

### FloatingFormEdit

The main floating form component located at:
```
resources/js/pages/admin/modules/FloatingFormEdit.tsx
```

#### Props

```typescript
type FloatingFormEditProps = {
  title: string;                    // Page title in layout
  subtitle: string;                 // Page subtitle
  activeModule: string;             // Active module name for navigation
  formTitle: string;                // Title displayed in the floating form
  isEditing: boolean;               // True for edit, false for create
  formFields: FormField[];          // Array of form fields
  submitUrl: string;                // URL to submit the form to
  submitText: string;               // Text for submit button
  onCancel?: () => void;            // Callback when canceling
};

type FormField = {
  name: string;                     // Field name (form data key)
  label: string;                    // Display label
  type?: "text" | "email" | "number" | "textarea" | "select" | "hidden";
  required?: boolean;               // Whether field is required
  placeholder?: string;             // Placeholder text
  rows?: number;                    // Rows for textarea
  options?: Array<{id: string|number, name: string}>; // For select fields
  value?: string | number;          // Field value
};
```

## Usage Example

### Basic Setup

1. **Import the component:**

```typescript
import FloatingFormEdit from "./FloatingFormEdit";
import { useState } from "react";

export default function ProductsAdmin() {
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  if (showForm && editingProduct) {
    return (
      <FloatingFormEdit
        title="Manage Products"
        subtitle="Create and maintain products"
        activeModule="products"
        formTitle={`Edit: ${editingProduct.name}`}
        isEditing={true}
        formFields={[
          {
            name: "product_name",
            label: "Product Name",
            type: "text",
            required: true,
            value: editingProduct.name,
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            required: true,
            rows: 4,
            value: editingProduct.description,
          },
          {
            name: "category_id",
            label: "Category",
            type: "select",
            required: true,
            value: editingProduct.categoryId,
            options: categories,
          },
        ]}
        submitUrl={route("admin.products.update", { product: editingProduct.id })}
        submitText="Save Product"
        onCancel={handleCancel}
      />
    );
  }

  // Render your list view here
  return (
    <div>
      <button onClick={() => setShowForm(true)}>Add Product</button>
      {/* Product table/list */}
    </div>
  );
}
```

### Complete Integration Example

See `FloatingFormEditExample.tsx` for a complete working example with:
- Product list display
- Floating form modal for editing
- State management
- All field types

## CSS Classes

The component includes the following CSS classes for styling:

- `.floating-form-overlay` - Backdrop overlay
- `.floating-form-container` - Main form container
- `.floating-form-header` - Header with close button
- `.floating-form-content` - Form content area
- `.floating-form-fields` - Fields container
- `.floating-form-actions` - Action buttons area
- `.floating-form-close` - Close button
- `.form-error` - Error message styling
- `.form-error-message` - Global error messages

## Custom Styling

To customize the appearance, modify these CSS variables in `resources/css/app.css`:

```css
:root {
  --primary: #0d9488;           /* Primary color */
  --surface: #ffffff;           /* Form background */
  --text: #15263f;              /* Text color */
  --muted: #5c728f;             /* Muted text */
  --line: #d7e2f0;              /* Border color */
  --radius-md: 16px;            /* Border radius */
}
```

## Animations

The form includes smooth animations:

- **Overlay**: Fade in (0.2s)
- **Form**: Slide up (0.3s)
- **Transitions**: All form inputs have smooth focus transitions

## Form Submission

The component handles both **create** and **update** operations:

- **Create**: POSTs form data to `submitUrl`
- **Update**: PUTs form data to `submitUrl`
- **Success**: Reloads the current page
- **Errors**: Displays inline and global error messages

## Keyboard Navigation

- **Escape**: Close form (if supported by modal implementation)
- **Tab**: Navigate through form fields
- **Enter**: Submit form when focused on submit button

## Browser Compatibility

Works in all modern browsers that support:
- CSS Grid and Flexbox
- CSS Animations
- ES2020+ JavaScript

## Accessibility

- Semantic HTML with proper labels
- ARIA attributes for screen readers
- Focus management with proper z-index
- Clear error messages

## Migration from Inline Forms

To convert from inline forms to floating forms:

1. Extract form state to parent component
2. Add `showForm` and `editingItem` state
3. Render `FloatingFormEdit` conditionally
4. Keep list view logic unchanged
5. Update event handlers for edit/cancel actions

## Troubleshooting

**Form not submitting?**
- Check route URL is correct
- Verify form method (POST for create, PUT for update)
- Check browser console for errors

**Form not closing?**
- Ensure `onCancel` callback is provided
- Check that form submission was successful

**Styling issues?**
- Verify CSS is loaded (check browser DevTools)
- Clear browser cache and rebuild
- Check for CSS specificity conflicts
