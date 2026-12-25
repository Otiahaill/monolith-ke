"use client";

import { FormEvent, useMemo, useState } from "react";
import { formatKes } from "@/lib/money";
import type { Product, ProductCategory, StoreSettings } from "@/lib/types";

const emptyForm = {
  name: "",
  slug: "",
  category: "candles" as ProductCategory,
  priceKes: 1800,
  description: "",
  badge: "",
  availability: "In stock",
  stock: 1,
  imageUrl: "",
  sortOrder: 100,
  supportsVipPass: false,
};

export function AdminApp({
  initialProducts,
  initialSettings,
}: {
  initialProducts: Product[];
  initialSettings: StoreSettings;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [settings, setSettings] = useState(initialSettings);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  const editing = useMemo(
    () => products.find((product) => product.id === editingId) ?? null,
    [editingId, products],
  );

  async function refresh() {
    const response = await fetch("/api/admin/products");
    const data = (await response.json()) as { products: Product[] };
    setProducts(data.products);
  }

  async function onUpload(file: File) {
    setUploading(true);
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/api/admin/upload", { method: "POST", body });
    const data = (await response.json()) as { url?: string; error?: string };
    setUploading(false);
    if (!response.ok || !data.url) {
      setMessage(data.error || "Upload failed");
      return;
    }
    setForm((current) => ({ ...current, imageUrl: data.url! }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const payload = {
      ...form,
      priceKes: Number(form.priceKes),
      stock: Number(form.stock),
      sortOrder: Number(form.sortOrder),
    };
    const response = await fetch(editingId ? `/api/admin/products/${editingId}` : "/api/admin/products", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setMessage(data.error || "Could not save product");
      return;
    }
    setMessage(editingId ? "Product updated" : "Product created");
    setForm(emptyForm);
    setEditingId(null);
    await refresh();
  }

  async function onDelete(id: string) {
    if (!window.confirm("Delete this product from the catalogue?")) return;
    const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setMessage("Could not delete product");
      return;
    }
    setMessage("Product deleted");
    await refresh();
  }

  async function saveSettings(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (!response.ok) {
      setMessage("Could not save settings");
      return;
    }
    setMessage("Settings saved");
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin";
  }

  return (
    <main id="main" className="wrap section">
      <div className="section-head">
        <div>
          <p className="eyebrow">Studio</p>
          <h1>Admin</h1>
        </div>
        <button className="btn" type="button" onClick={logout}>
          Sign out
        </button>
      </div>
      {message ? <p className="note">{message}</p> : null}

      <form className="panel stack" onSubmit={saveSettings}>
        <h2>Store settings</h2>
        <label>
          WhatsApp number
          <input
            type="text"
            value={settings.whatsappNumber}
            onChange={(event) =>
              setSettings((current) => ({ ...current, whatsappNumber: event.target.value }))
            }
          />
        </label>
        <label>
          Founding Batch 01 spots remaining
          <input
            type="number"
            value={settings.batchRemaining}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                batchRemaining: Number(event.target.value),
              }))
            }
          />
        </label>
        <button className="btn btn-amber" type="submit">
          Save settings
        </button>
      </form>

      <form className="panel stack" onSubmit={onSubmit} style={{ marginTop: 24 }}>
        <h2>{editing ? `Edit ${editing.name}` : "Create product"}</h2>
        <label>
          Name
          <input
            type="text"
            required
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
        </label>
        <label>
          Slug
          <input
            type="text"
            value={form.slug}
            onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
          />
        </label>
        <label>
          Category
          <select
            value={form.category}
            onChange={(event) =>
              setForm((current) => ({ ...current, category: event.target.value as ProductCategory }))
            }
          >
            <option value="candles">candles</option>
            <option value="lamps">lamps</option>
            <option value="b2b">b2b</option>
          </select>
        </label>
        <label>
          Price (KES)
          <input
            type="number"
            required
            value={form.priceKes}
            onChange={(event) =>
              setForm((current) => ({ ...current, priceKes: Number(event.target.value) }))
            }
          />
        </label>
        <label>
          Description
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({ ...current, description: event.target.value }))
            }
          />
        </label>
        <label>
          Badge
          <input
            type="text"
            value={form.badge}
            onChange={(event) => setForm((current) => ({ ...current, badge: event.target.value }))}
          />
        </label>
        <label>
          Availability
          <input
            type="text"
            value={form.availability}
            onChange={(event) =>
              setForm((current) => ({ ...current, availability: event.target.value }))
            }
          />
        </label>
        <label>
          Stock
          <input
            type="number"
            value={form.stock}
            onChange={(event) => setForm((current) => ({ ...current, stock: Number(event.target.value) }))}
          />
        </label>
        <label>
          Sort order
          <input
            type="number"
            value={form.sortOrder}
            onChange={(event) =>
              setForm((current) => ({ ...current, sortOrder: Number(event.target.value) }))
            }
          />
        </label>
        <label>
          Image URL
          <input
            type="text"
            value={form.imageUrl}
            onChange={(event) => setForm((current) => ({ ...current, imageUrl: event.target.value }))}
          />
        </label>
        <label>
          Upload image
          <input
            type="file"
            accept="image/*"
            data-testid="admin-upload"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void onUpload(file);
            }}
          />
        </label>
        {uploading ? <p className="muted">Uploading…</p> : null}
        <label>
          <input
            type="checkbox"
            checked={form.supportsVipPass}
            onChange={(event) =>
              setForm((current) => ({ ...current, supportsVipPass: event.target.checked }))
            }
          />{" "}
          Supports KES 500 VIP reservation pass
        </label>
        <div className="cta-row">
          <button className="btn btn-amber" type="submit">
            {editing ? "Save changes" : "Create product"}
          </button>
          {editing ? (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="panel" style={{ marginTop: 24, overflowX: "auto" }}>
        <h2>Catalogue</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} data-testid={`admin-row-${product.slug}`}>
                <td>
                  <strong>{product.name}</strong>
                  <div className="muted">{product.slug}</div>
                </td>
                <td>{formatKes(product.priceKes)}</td>
                <td>{product.stock}</td>
                <td>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      setEditingId(product.id);
                      setForm({
                        name: product.name,
                        slug: product.slug,
                        category: product.category,
                        priceKes: product.priceKes,
                        description: product.description,
                        badge: product.badge,
                        availability: product.availability,
                        stock: product.stock,
                        imageUrl: product.imageUrl,
                        sortOrder: product.sortOrder,
                        supportsVipPass: product.supportsVipPass,
                      });
                    }}
                  >
                    Edit
                  </button>{" "}
                  <button className="btn" type="button" onClick={() => void onDelete(product.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
