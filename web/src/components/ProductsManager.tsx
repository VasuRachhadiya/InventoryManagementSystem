'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import type { Product } from '@/lib/types';

interface ProductsManagerProps {
  initialProducts: Product[];
  initialStockFilter?: string;
}

const emptyForm = {
  productName: '',
  sku: '',
  category: 'Electronics',
  unitPrice: '0.00',
  stockQuantity: '0',
  reorderLevel: '5',
  description: '',
};

export function ProductsManager({ initialProducts, initialStockFilter = '' }: ProductsManagerProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [stockFilter, setStockFilter] = useState(initialStockFilter);

  const [banner, setBanner] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).sort((a, b) => a.localeCompare(b)),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (q && !p.productName.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
        if (category && p.category !== category) return false;
        if (stockFilter === 'alert' && p.stockQuantity > p.reorderLevel) return false;
        if (stockFilter === 'low' && !(p.stockQuantity > 0 && p.stockQuantity <= p.reorderLevel)) return false;
        if (stockFilter === 'out' && p.stockQuantity > 0) return false;
        if (stockFilter === 'healthy' && p.stockQuantity <= p.reorderLevel) return false;
        return true;
      })
      .sort((a, b) => {
        const aAlert = a.stockQuantity <= a.reorderLevel ? 0 : 1;
        const bAlert = b.stockQuantity <= b.reorderLevel ? 0 : 1;
        return aAlert - bAlert || a.productName.localeCompare(b.productName);
      });
  }, [products, search, category, stockFilter]);

  const inventoryValue = useMemo(
    () => products.reduce((sum, p) => sum + p.unitPrice * p.stockQuantity, 0),
    [products]
  );
  const lowStockCount = useMemo(
    () => products.filter((p) => p.stockQuantity <= p.reorderLevel).length,
    [products]
  );
  const outOfStockCount = useMemo(
    () => products.filter((p) => p.stockQuantity <= 0).length,
    [products]
  );

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEdit(p: Product) {
    setEditingId(p.productId);
    setForm({
      productName: p.productName,
      sku: p.sku,
      category: p.category,
      unitPrice: p.unitPrice.toFixed(2),
      stockQuantity: String(p.stockQuantity),
      reorderLevel: String(p.reorderLevel),
      description: p.description || '',
    });
    setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setBanner(null);

    try {
      const payload = {
        productName: form.productName,
        sku: form.sku,
        category: form.category,
        unitPrice: Number(form.unitPrice),
        stockQuantity: Number(form.stockQuantity),
        reorderLevel: Number(form.reorderLevel),
        description: form.description,
      };

      const url = editingId ? `/api/products/${editingId}` : '/api/products';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: 'danger', text: data.error || 'Failed to save product.' });
        return;
      }

      if (editingId) {
        setProducts((prev) => prev.map((p) => (p.productId === editingId ? data.product : p)));
        setBanner({ type: 'success', text: `Updated product '${data.product.productName}' (${data.product.sku}).` });
      } else {
        setProducts((prev) => [...prev, data.product]);
        setBanner({ type: 'success', text: `Added product '${data.product.productName}' (${data.product.sku}).` });
      }

      setShowModal(false);
      router.refresh();
    } catch {
      setBanner({ type: 'danger', text: 'Network error while saving product.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(p: Product) {
    if (!confirm(`Delete '${p.productName}' (${p.sku})?`)) return;
    setBanner(null);

    try {
      const res = await fetch(`/api/products/${p.productId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: 'danger', text: data.error || 'Unable to delete product.' });
        return;
      }
      setProducts((prev) => prev.filter((item) => item.productId !== p.productId));
      setBanner({ type: 'success', text: `Deleted product '${p.productName}' (${p.sku}).` });
      router.refresh();
    } catch {
      setBanner({ type: 'danger', text: 'Network error while deleting product.' });
    }
  }

  return (
    <div>
      {banner && <div className={`sf-alert sf-alert-${banner.type}`}>{banner.text}</div>}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '0.9rem',
          marginBottom: '1.25rem',
        }}
      >
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Catalog SKUs</div>
            <div className="sf-kpi-value">{products.length}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Inventory Valuation</div>
            <div className="sf-kpi-value" style={{ color: '#2563eb' }}>
              ${inventoryValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Low Stock Alerts</div>
            <div className="sf-kpi-value" style={{ color: lowStockCount > 0 ? '#b45309' : '#059669' }}>
              {lowStockCount}
            </div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Out of Stock</div>
            <div className="sf-kpi-value" style={{ color: outOfStockCount > 0 ? '#dc2626' : '#059669' }}>
              {outOfStockCount}
            </div>
          </div>
        </div>
      </div>

      <div className="sf-card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.75rem',
            alignItems: 'end',
          }}
        >
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Search Name or SKU
            </label>
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: '#94a3b8' }} />
              <input
                type="text"
                className="sf-input"
                style={{ paddingLeft: 32 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Laptop or SF-LAP-001"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Category
            </label>
            <select className="sf-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Stock Availability
            </label>
            <select className="sf-select" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
              <option value="">All Stock Levels</option>
              <option value="alert">Low &amp; Out of Stock</option>
              <option value="low">Low Stock Only</option>
              <option value="out">Out of Stock Only</option>
              <option value="healthy">Healthy Stock</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="sf-btn sf-btn-outline"
              onClick={() => {
                setSearch('');
                setCategory('');
                setStockFilter('');
              }}
            >
              <RotateCcw size={15} /> Reset
            </button>
            <button type="button" className="sf-btn sf-btn-primary" style={{ flex: 1 }} onClick={openCreate}>
              <Plus size={15} /> Add Product
            </button>
          </div>
        </div>
      </div>

      <div className="sf-card">
        <div className="sf-card-header">
          <div>
            <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Products Catalog ({filtered.length})</h2>
            <small style={{ color: '#64748b' }}>Low-stock and out-of-stock rows are highlighted automatically</small>
          </div>
        </div>
        <div className="sf-table-wrap">
          <table className="sf-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>Category</th>
                <th style={{ textAlign: 'right' }}>Unit Price</th>
                <th style={{ textAlign: 'center' }}>Stock</th>
                <th style={{ textAlign: 'center' }}>Reorder</th>
                <th>Availability</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const isOut = item.stockQuantity <= 0;
                const isLow = item.stockQuantity <= item.reorderLevel;
                return (
                  <tr key={item.productId} className={isOut ? 'sf-row-out' : isLow ? 'sf-row-low' : ''}>
                    <td>
                      <code style={{ fontWeight: 700, color: '#2563eb' }}>{item.sku}</code>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.productName}</div>
                      {item.description && (
                        <div style={{ fontSize: '0.78rem', color: '#64748b', maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="sf-badge sf-badge-neutral">{item.category}</span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      ${item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{item.stockQuantity}</td>
                    <td style={{ textAlign: 'center', color: '#64748b' }}>{item.reorderLevel}</td>
                    <td>
                      {isOut ? (
                        <span className="sf-badge sf-badge-danger">Out of Stock</span>
                      ) : isLow ? (
                        <span className="sf-badge sf-badge-warning">Low Stock</span>
                      ) : (
                        <span className="sf-badge sf-badge-success">In Stock</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="sf-btn sf-btn-outline sf-btn-sm"
                        style={{ marginRight: 6 }}
                        onClick={() => openEdit(item)}
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="sf-btn sf-btn-danger sf-btn-sm"
                        onClick={() => handleDelete(item)}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                    No products match your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div className="sf-card" style={{ width: '100%', maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="sf-card-header">
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" className="sf-btn sf-btn-outline sf-btn-sm" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSave} style={{ padding: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.9rem' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Product Name</label>
                  <input
                    className="sf-input"
                    required
                    value={form.productName}
                    onChange={(e) => setForm({ ...form, productName: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>SKU (Unique)</label>
                  <input
                    className="sf-input"
                    required
                    style={{ textTransform: 'uppercase' }}
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Category</label>
                  <input
                    className="sf-input"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Unit Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    className="sf-input"
                    value={form.unitPrice}
                    onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Stock Quantity</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    className="sf-input"
                    value={form.stockQuantity}
                    onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Reorder Level</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    className="sf-input"
                    value={form.reorderLevel}
                    onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
                  />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Description</label>
                  <textarea
                    rows={3}
                    className="sf-input"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.25rem' }}>
                <button type="button" className="sf-btn sf-btn-outline" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="sf-btn sf-btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
