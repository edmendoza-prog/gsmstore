import { router, useForm } from "@inertiajs/react";
import { FormEvent, useState } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";

type BrandItem = {
  id: number;
  name: string;
  slug: string;
};

type BrandsProps = {
  brands: BrandItem[];
};

type BrandForm = {
  brand_name: string;
  slug: string;
};

export default function Brands({ brands }: BrandsProps) {
  const createForm = useForm<BrandForm>({ brand_name: "", slug: "" });
  const editForm = useForm<BrandForm>({ brand_name: "", slug: "" });
  const [editingId, setEditingId] = useState<number | null>(null);

  const onCreate = (event: FormEvent) => {
    event.preventDefault();
    createForm.post(route("admin.modules.brands.store"), {
      onSuccess: () => createForm.reset(),
    });
  };

  const beginEdit = (brand: BrandItem) => {
    setEditingId(brand.id);
    editForm.setData({ brand_name: brand.name, slug: brand.slug ?? "" });
  };

  const onUpdate = (event: FormEvent) => {
    event.preventDefault();
    if (editingId === null) return;

    editForm.put(route("admin.modules.brands.update", { brand: editingId }), {
      onSuccess: () => {
        setEditingId(null);
        editForm.reset();
      },
    });
  };

  return (
    <ModuleLayout
      title="Manage Brands"
      subtitle="Create brand records and keep naming clean for product catalog consistency."
      activeModule="brands"
    >
      <section className="workspace-grid">
        <article className="workspace-panel">
          <div className="workspace-panel-head"><h2>Add Brand</h2></div>
          <form className="workspace-form" onSubmit={onCreate}>
            <label>
              <span>Brand name</span>
              <input value={createForm.data.brand_name} onChange={(e) => createForm.setData("brand_name", e.target.value)} />
              {createForm.errors.brand_name && <small>{createForm.errors.brand_name}</small>}
            </label>
            <label>
              <span>Slug (optional)</span>
              <input value={createForm.data.slug} onChange={(e) => createForm.setData("slug", e.target.value)} />
              {createForm.errors.slug && <small>{createForm.errors.slug}</small>}
            </label>
            <button className="btn btn-primary" disabled={createForm.processing}>Create Brand</button>
          </form>
        </article>

        <article className="workspace-panel">
          <div className="workspace-panel-head"><h2>{editingId ? "Edit Brand" : "Select a Brand"}</h2></div>
          {editingId ? (
            <form className="workspace-form" onSubmit={onUpdate}>
              <label>
                <span>Brand name</span>
                <input value={editForm.data.brand_name} onChange={(e) => editForm.setData("brand_name", e.target.value)} />
                {editForm.errors.brand_name && <small>{editForm.errors.brand_name}</small>}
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
            <p className="dashboard-copy">Pick a brand from the table below to edit it.</p>
          )}
        </article>
      </section>

      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head"><h2>Brands</h2></div>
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
              {brands.map((brand) => (
                <tr key={brand.id}>
                  <td>{brand.name}</td>
                  <td>{brand.slug}</td>
                  <td>
                    <div className="workspace-row-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => beginEdit(brand)}>Edit</button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => router.delete(route("admin.modules.brands.destroy", { brand: brand.id }))}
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
