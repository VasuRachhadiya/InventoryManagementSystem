'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import type { Product } from '@/lib/types';

interface LineDraft {
  key: number;
  productId: string;
  quantity: number;
}

export function NewSaleForm({ products }: { products: Product[] }) {
  const router = useRouter();
  const productMap = useMemo(() => new Map(products.map((p) => [String(p.productId), p])), [products]);

  const [customerName, setCustomerName] = useState('');
  const [saleDate, setSaleDate] = useState(() => new Date().toISOString().slice(0, 16));
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [discount, setDiscount] = useState('0.00');
  const [tax, setTax] = useState('0.00');
  const [lines, setLines] = useState<LineDraft[]>([{ key: 1, productId: '', quantity: 1 }]);
  const [nextKey, setNextKey] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const requestedByProduct = useMemo(() => {
    const totals = new Map<string, number>();
    for (const line of lines) {
      if (line.productId && line.quantity > 0) {
        totals.set(line.productId, (totals.get(line.productId) ?? 0) + line.quantity);
      }
    }
    return totals;
  }, [lines]);

  const subTotal = useMemo(() => {
    let sum = 0;
    for (const line of lines) {
      const p = productMap.get(line.productId);
      if (p && line.quantity > 0) {
        sum += p.unitPrice * line.quantity;
      }
    }
    return Math.round((sum + Number.EPSILON) * 100) / 100;
  }, [lines, productMap]);

  const discountVal = Math.max(0, Number(discount) || 0);
  const taxVal = Math.max(0, Number(tax) || 0);
  const grandTotal = Math.round((subTotal - discountVal + taxVal + Number.EPSILON) * 100) / 100;

  function addRow() {
    setLines((prev) => [...prev, { key: nextKey, productId: '', quantity: 1 }]);
    setNextKey((k) => k + 1);
  }

  function removeRow(key: number) {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((l) => l.key !== key));
  }

  function apply8PercentTax() {
    const taxable = Math.max(0, subTotal - discountVal);
    setTax((taxable * 0.08).toFixed(2));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          saleDate,
          discount: Number(discount) || 0,
          tax: Number(tax) || 0,
          paymentMethod,
          paymentStatus,
          items: lines.map((l) => ({
            productId: Number(l.productId),
            quantity: Number(l.quantity),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to process sale.');
        return;
      }

      router.push(`/sales/${data.sale.saleId}/invoice`);
      router.refresh();
    } catch {
      setError('Network error while submitting sale.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="sf-alert sf-alert-danger">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(300px, 1fr)', gap: '1.25rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="sf-card">
            <div className="sf-card-header">
              <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Customer &amp; Payment Details</h2>
            </div>
            <div style={{ padding: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.9rem' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Customer Name</label>
                <input
                  className="sf-input"
                  required
                  placeholder="e.g. Acme Corporation"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Sale Date</label>
                <input
                  type="datetime-local"
                  className="sf-input"
                  required
                  value={saleDate}
                  onChange={(e) => setSaleDate(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Payment Method</label>
                <select className="sf-select" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Digital Wallet">Digital Wallet</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Payment Status</label>
                <select className="sf-select" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>
          </div>

          <div className="sf-card">
            <div className="sf-card-header">
              <div>
                <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Line Items</h2>
                <small style={{ color: '#64748b' }}>Authoritative prices &amp; stock are verified on the server</small>
              </div>
              <button type="button" className="sf-btn sf-btn-outline sf-btn-sm" onClick={addRow}>
                <Plus size={15} /> Add Product Line
              </button>
            </div>
            <div className="sf-table-wrap">
              <table className="sf-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th style={{ textAlign: 'center' }}>Stock</th>
                    <th style={{ width: 95 }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Unit Price</th>
                    <th style={{ textAlign: 'right' }}>Item Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line) => {
                    const p = productMap.get(line.productId);
                    const totalReq = requestedByProduct.get(line.productId) ?? 0;
                    const overStock = Boolean(p && totalReq > p.stockQuantity);
                    const outOfStock = Boolean(p && p.stockQuantity <= 0);
                    const lineTotal = p && line.quantity > 0 ? p.unitPrice * line.quantity : 0;

                    return (
                      <tr key={line.key}>
                        <td>
                          <select
                            className="sf-select"
                            required
                            value={line.productId}
                            onChange={(e) =>
                              setLines((prev) =>
                                prev.map((row) => (row.key === line.key ? { ...row, productId: e.target.value } : row))
                              )
                            }
                          >
                            <option value="">-- Select Product --</option>
                            {products.map((prod) => (
                              <option key={prod.productId} value={String(prod.productId)}>
                                {prod.productName} [{prod.sku}] - ${prod.unitPrice.toFixed(2)}{' '}
                                {prod.stockQuantity <= 0 ? '[OUT OF STOCK]' : `(Stock: ${prod.stockQuantity})`}
                              </option>
                            ))}
                          </select>
                          {outOfStock && (
                            <div style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4 }}>Out of stock</div>
                          )}
                          {!outOfStock && overStock && p && (
                            <div style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4 }}>
                              Total qty ({totalReq}) exceeds stock ({p.stockQuantity})
                            </div>
                          )}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {!p ? (
                            <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>-</span>
                          ) : outOfStock || overStock ? (
                            <span className="sf-badge sf-badge-danger">{p.stockQuantity}</span>
                          ) : p.stockQuantity <= p.reorderLevel ? (
                            <span className="sf-badge sf-badge-warning">{p.stockQuantity} (Low)</span>
                          ) : (
                            <span className="sf-badge sf-badge-success">{p.stockQuantity}</span>
                          )}
                        </td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            required
                            className="sf-input"
                            style={{ textAlign: 'right' }}
                            value={line.quantity}
                            onChange={(e) =>
                              setLines((prev) =>
                                prev.map((row) =>
                                  row.key === line.key ? { ...row, quantity: Number(e.target.value) } : row
                                )
                              )
                            }
                          />
                        </td>
                        <td style={{ textAlign: 'right', color: '#475569' }}>
                          ${p ? p.unitPrice.toFixed(2) : '0.00'}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>
                          ${lineTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="sf-btn sf-btn-danger sf-btn-sm"
                            onClick={() => removeRow(line.key)}
                            disabled={lines.length <= 1}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <div className="sf-card" style={{ position: 'sticky', top: 82 }}>
            <div className="sf-card-header">
              <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Order Summary</h2>
              <span className="sf-badge sf-badge-primary">Live Estimate</span>
            </div>
            <div style={{ padding: '1.25rem' }}>
              <div style={{ marginBottom: '0.9rem' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Discount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="sf-input"
                  style={{ textAlign: 'right' }}
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />
              </div>

              <div style={{ marginBottom: '1.1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ fontWeight: 600 }}>Tax ($)</label>
                  <button
                    type="button"
                    onClick={apply8PercentTax}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#2563eb',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Calc 8%
                  </button>
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="sf-input"
                  style={{ textAlign: 'right' }}
                  value={tax}
                  onChange={(e) => setTax(e.target.value)}
                />
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#64748b' }}>Subtotal</span>
                  <span style={{ fontWeight: 600 }}>
                    ${subTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#64748b' }}>Discount</span>
                  <span style={{ color: '#059669' }}>-${discountVal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ color: '#64748b' }}>Tax</span>
                  <span>+${taxVal.toFixed(2)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid #e2e8f0',
                    paddingTop: '0.8rem',
                    marginBottom: '1.1rem',
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>Grand Total</span>
                  <span style={{ fontWeight: 800, fontSize: '1.35rem', color: '#2563eb' }}>
                    ${grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="sf-btn sf-btn-primary"
                style={{ width: '100%', padding: '0.7rem 1rem', fontSize: '0.95rem' }}
                disabled={submitting}
              >
                <CheckCircle2 size={17} />
                {submitting ? 'Processing Sale...' : 'Complete Sale & Deduct Stock'}
              </button>

              <div style={{ display: 'flex', gap: 6, marginTop: '0.85rem', fontSize: '0.78rem', color: '#64748b' }}>
                <ShieldCheck size={16} style={{ color: '#059669', flexShrink: 0 }} />
                <span>Prices, stock limits, and totals are re-validated atomically before saving.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
