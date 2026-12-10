import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Boxes, Plus } from 'lucide-react';
import { PrintButton } from '@/components/PrintButton';
import { formatUsd } from '@/lib/queries';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const saleId = Number(id);
  const { db } = await readDatabase();
  const sale = db.sales.find((s) => s.saleId === saleId);
  if (!sale) notFound();

  const productMap = new Map(db.products.map((p) => [p.productId, p]));

  return (
    <div>
      <div
        className="sf-no-print"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}
      >
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/sales" className="sf-btn sf-btn-outline sf-btn-sm">
            <ArrowLeft size={15} /> Sales History
          </Link>
          <Link href="/sales/new" className="sf-btn sf-btn-outline sf-btn-sm">
            <Plus size={15} /> New Sale
          </Link>
        </div>
        <PrintButton />
      </div>

      <div className="sf-card" style={{ maxWidth: 880, margin: '0 auto', padding: '2rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
            paddingBottom: '1.25rem',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: 6 }}>
              <span className="sf-brand-icon" style={{ width: 34, height: 34 }}>
                <Boxes size={18} />
              </span>
              <span style={{ fontSize: '1.35rem', fontWeight: 700 }}>StockFlow</span>
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Inventory &amp; Sales Management System</div>
            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Official Sales Receipt &amp; Invoice</div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
              Invoice Number
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#2563eb' }}>{sale.invoiceNumber}</div>
            <span className={`sf-badge ${sale.paymentStatus === 'Paid' ? 'sf-badge-success' : 'sf-badge-warning'}`}>
              Status: {sale.paymentStatus}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            padding: '1.25rem 0',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 4 }}>
              Billed To
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{sale.customerName}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 4 }}>
              Transaction Info
            </div>
            <div>
              <strong>Date:</strong> {new Date(sale.saleDate).toISOString().slice(0, 16).replace('T', ' ')}
            </div>
            <div>
              <strong>Payment Method:</strong> {sale.paymentMethod}
            </div>
          </div>
        </div>

        <div className="sf-table-wrap" style={{ margin: '1.25rem 0' }}>
          <table className="sf-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>SKU</th>
                <th style={{ textAlign: 'right' }}>Unit Price</th>
                <th style={{ textAlign: 'center' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item, idx) => {
                const prod = productMap.get(item.productId);
                return (
                  <tr key={item.saleItemId}>
                    <td style={{ color: '#64748b' }}>{idx + 1}</td>
                    <td style={{ fontWeight: 600 }}>{prod?.productName ?? `Product #${item.productId}`}</td>
                    <td>
                      <code>{prod?.sku ?? '-'}</code>
                    </td>
                    <td style={{ textAlign: 'right' }}>{formatUsd(item.unitPrice)}</td>
                    <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatUsd(item.totalPrice)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
          <div style={{ width: '100%', maxWidth: 320 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: '#64748b' }}>Subtotal</span>
              <span style={{ fontWeight: 600 }}>{formatUsd(sale.subTotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: '#64748b' }}>Discount</span>
              <span style={{ color: '#059669' }}>-{formatUsd(sale.discount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ color: '#64748b' }}>Tax</span>
              <span>+{formatUsd(sale.tax)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px solid #e2e8f0',
                paddingTop: '0.8rem',
              }}
            >
              <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>Grand Total</span>
              <span style={{ fontWeight: 800, fontSize: '1.35rem', color: '#2563eb' }}>
                {formatUsd(sale.grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
