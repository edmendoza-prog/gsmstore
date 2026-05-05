import { router, useForm } from "@inertiajs/react";
import { FormEvent, useState } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";

type ReviewItem = {
  id: number;
  buyerName: string;
  productName: string;
  rating: number;
  comment: string | null;
  createdAt: string | null;
};

type ReviewsProps = {
  reviews: ReviewItem[];
};

type ReviewForm = {
  rating: string;
  comment: string;
};

export default function Reviews({ reviews }: ReviewsProps) {
  const form = useForm<ReviewForm>({ rating: "5", comment: "" });
  const [editingId, setEditingId] = useState<number | null>(null);

  const startEdit = (review: ReviewItem) => {
    setEditingId(review.id);
    form.setData({
      rating: review.rating.toString(),
      comment: review.comment ?? "",
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (editingId === null) return;

    form.put(route("admin.modules.reviews.update", { review: editingId }), {
      onSuccess: () => {
        setEditingId(null);
        form.reset();
      },
    });
  };

  return (
    <ModuleLayout
      title="Manage Customer Reviews"
      subtitle="Moderate ratings and comments to keep product feedback healthy and relevant."
      activeModule="reviews"
    >
      <section className="workspace-grid">
        <article className="workspace-panel">
          <div className="workspace-panel-head"><h2>{editingId ? "Edit Review" : "Select a Review"}</h2></div>
          {editingId ? (
            <form className="workspace-form" onSubmit={submit}>
              <label>
                <span>Rating</span>
                <select value={form.data.rating} onChange={(e) => form.setData("rating", e.target.value)}>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                </select>
                {form.errors.rating && <small>{form.errors.rating}</small>}
              </label>
              <label>
                <span>Comment</span>
                <textarea rows={4} value={form.data.comment} onChange={(e) => form.setData("comment", e.target.value)} />
                {form.errors.comment && <small>{form.errors.comment}</small>}
              </label>
              <div className="workspace-form-actions">
                <button className="btn btn-primary" disabled={form.processing}>Save Review</button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            </form>
          ) : (
            <p className="dashboard-copy">Choose a row below to edit review content or rating.</p>
          )}
        </article>

        <article className="workspace-panel">
          <div className="workspace-panel-head"><h2>Moderation Tips</h2></div>
          <ul className="admin-module-note-list">
            <li>Keep ratings between 1 and 5.</li>
            <li>Remove spam or abusive comments quickly.</li>
            <li>Do not alter customer sentiment unless policy requires action.</li>
          </ul>
        </article>
      </section>

      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head"><h2>Reviews</h2></div>
        <div className="workspace-table">
          <table>
            <thead>
              <tr>
                <th>Buyer</th>
                <th>Product</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => (
                <tr key={review.id}>
                  <td>{review.buyerName}</td>
                  <td>{review.productName}</td>
                  <td>{review.rating}</td>
                  <td>{review.comment || "-"}</td>
                  <td>
                    <div className="workspace-row-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => startEdit(review)}>Edit</button>
                      <button type="button" className="btn btn-ghost" onClick={() => router.delete(route("admin.modules.reviews.destroy", { review: review.id }))}>Delete</button>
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
