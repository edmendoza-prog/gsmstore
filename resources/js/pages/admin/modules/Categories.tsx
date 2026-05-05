import { router, useForm } from "@inertiajs/react";
import { FormEvent, useState } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";

type CategoryItem = {
  id: number;
  name: string;
  slug: string;
};

type CategoriesProps = {
  categories: CategoryItem[];
};

type CategoryForm = {
  category_name: string;
  slug: string;
};

export default function Categories({ categories }: CategoriesProps) {
  const createForm = useForm<CategoryForm>({ category_name: "", slug: "" });
  const editForm = useForm<CategoryForm>({ category_name: "", slug: "" });
  const [editingId, setEditingId] = useState<number | null>(null);

  const onCreate = (event: FormEvent) => {
    event.preventDefault();
    createForm.post(route("admin.modules.categories.store"), {
      onSuccess: () => createForm.reset(),
    });
  };

  const beginEdit = (category: CategoryItem) => {
    setEditingId(category.id);
    editForm.setData({ category_name: category.name, slug: category.slug ?? "" });
  };

  const onUpdate = (event: FormEvent) => {
    event.preventDefault();
    if (editingId === null) return;

    editForm.put(route("admin.modules.categories.update", { category: editingId }), {
      onSuccess: () => {
        setEditingId(null);
        editForm.reset();
      },
    });
  };

  return (
    <ModuleLayout
      title="Manage Categories"
      subtitle="Organize products by category so filtering and merchandising stay clean."
      activeModule="categories"
    >
      <section className="workspace-grid">
        <article className="workspace-panel">
          <div className="workspace-panel-head"><h2>Add Category</h2></div>
          <form className="workspace-form" onSubmit={onCreate}>
            <label>
              <span>Category name</span>
              <input value={createForm.data.category_name} onChange={(e) => createForm.setData("category_name", e.target.value)} />
              {createForm.errors.category_name && <small>{createForm.errors.category_name}</small>}
            </label>
            <label>
              <span>Slug (optional)</span>
              <input value={createForm.data.slug} onChange={(e) => createForm.setData("slug", e.target.value)} />
              {createForm.errors.slug && <small>{createForm.errors.slug}</small>}
            </label>
            <button className="btn btn-primary" disabled={createForm.processing}>Create Category</button>
          </form>
        </article>

        <article className="workspace-panel">
          <div className="workspace-panel-head"><h2>{editingId ? "Edit Category" : "Select a Category"}</h2></div>
          {editingId ? (
            <form className="workspace-form" onSubmit={onUpdate}>
              <label>
                <span>Category name</span>
                <input value={editForm.data.category_name} onChange={(e) => editForm.setData("category_name", e.target.value)} />
                {editForm.errors.category_name && <small>{editForm.errors.category_name}</small>}
              </label>
              <label>
                <span>Slug</span>
                <input value={editForm.data.slug} onChange={(e) => editForm.setData("slug", e.target.value)} />
                {editForm.errors.slug && <small>{editForm.errors.slug}</small>}
              </label>
              <div className="workspace-form-actions">
                <button className="btn btn-primary" disabled={editForm.processing}>Save Changes</button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            </form>
          ) : (
            <p className="dashboard-copy">Pick a category from the table below to edit it.</p>
          )}
        </article>
      </section>

      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head"><h2>Categories</h2></div>
        <div className="workspace-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>{category.name}</td>
                  <td>{category.slug}</td>
                  <td>
                    <div className="workspace-row-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => beginEdit(category)}>Edit</button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => router.delete(route("admin.modules.categories.destroy", { category: category.id }))}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </ModuleLayout>
  );
}
