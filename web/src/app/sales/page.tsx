import Link from 'next/link';
import { Plus } from 'lucide-react';
import { filterSalesByDate, formatUsd } from '@/lib/queries';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function SalesHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; paymentMethod?: string; paymentStatus?: string; startDate?: string; endDate?: string }>;
}) {
  const { db } = await readDatabase();
  const params = await searchParams;
  const search = (params.search ?? '').trim();
  const paymentMethod = (params.paymentMethod ?? '').trim();
  const paymentStatus = (params.paymentStatus ?? '').trim();

  let sales = filterSalesByDate(db.sales, params.startDate, params.endDate);
  if (search) {
    const q = search.toLowerCase();
    sales = sales.filter(
      (s) => s.invoiceNumber.toLowerCase().includes(q) || s.customerName.toLowerCase().includes(q)
    );
  }
  if (paymentMethod) {
    sales = sales.filter((s) => s.paymentMethod === paymentMethod);
  }
  if (paymentStatus) {
    sales = sales.filter((s) => s.paymentStatus === paymentStatus);
  }

  sales = [...sales].sort(
    (a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime() || b.saleId - a.saleId
  );

  const totalRevenue = sales.reduce((acc, s) => acc + s.grandTotal, 0);
  const methods = Array.from(new Set(db.sales.map((s) => s.paymentMethod))).sort();

  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0.9rem',
          marginBottom: '1.25rem',
        }}
      >
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Matching Invoices</div>
            <div className="sf-kpi-value">{sales.length}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Filtered Revenue</div>
            <div className="sf-kpi-value" style={{ color: '#2563eb' }}>{formatUsd(totalRevenue)}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Average Invoice</div>
            <div className="sf-kpi-value">{formatUsd(sales.length > 0 ? totalRevenue / sales.length : 0)}</div>
          </div>
        </div>
      </div>

      <div className="sf-card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <form method="GET" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Invoice # or Customer
            </label>
            <input name="search" defaultValue={search} className="sf-input" placeholder="INV- or Customer..." />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Method
            </label>
            <select name="paymentMethod" defaultValue={paymentMethod} className="sf-select">
              <option value="">All Methods</option>
              {methods.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Status
            </label>
            <select name="paymentStatus" defaultValue={paymentStatus} className="sf-select">
              <option value="">All</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              From Date
            </label>
            <input type="date" name="startDate" defaultValue={params.startDate ?? ''} className="sf-input" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              To Date
            </label>
            <input type="date" name="endDate" defaultValue={params.endDate ?? ''} className="sf-input" />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="sf-btn sf-btn-primary" style={{ flex: 1 }}>Filter</button>
            <Link href="/sales" className="sf-btn sf-btn-outline">Reset</Link>
          </div>
        </form>
      </div>

      <div className="sf-card">
        <div className="sf-card-header">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Transactions Ledger ({sales.length})</h2>
          <Link href="/sales/new" className="sf-btn sf-btn-primary sf-btn-sm">
            <Plus size={15} /> New Sale
          </Link>
        </div>
        <div className="sf-table-wrap">
          <table className="sf-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer Name</th>
                <th>Sale Date</th>
                <th style={{ textAlign: 'center' }}>Items</th>
                <th style={{ textAlign: 'right' }}>Subtotal</th>
                <th style={{ textAlign: 'right' }}>Discount</th>
                <th style={{ textAlign: 'right' }}>Tax</th>
                <th style={{ textAlign: 'right' }}>Grand Total</th>
                <th>Payment</th>
                <th style={{ textAlign: 'right' }}>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.saleId}>
                  <td>
                    <Link href={`/sales/${sale.saleId}/invoice`} style={{ fontWeight: 600, color: '#2563eb', textDecoration: 'none' }}>
                      {sale.invoiceNumber}
                    </Link>
                  </td>
                  <td>{sale.customerName}</td>
                  <td style={{ color: '#64748b', whiteSpace: 'nowrap' }}>
                    {new Date(sale.saleDate).toISOString().slice(0, 16).replace('T', ' ')}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="sf-badge sf-badge-neutral">
                      {sale.items.reduce((acc, i) => acc + i.quantity, 0)}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>{formatUsd(sale.subTotal)}</td>
                  <td style={{ textAlign: 'right', color: '#64748b' }}>{formatUsd(sale.discount)}</td>
                  <td style={{ textAlign: 'right', color: '#64748b' }}>{formatUsd(sale.tax)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>{formatUsd(sale.grandTotal)}</td>
                  <td>
                    <div style={{ fontSize: '0.82rem' }}>{sale.paymentMethod}</div>
                    <span className={`sf-badge ${sale.paymentStatus === 'Paid' ? 'sf-badge-success' : 'sf-badge-warning'}`}>
                      {sale.paymentStatus}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Link href={`/sales/${sale.saleId}/invoice`} className="sf-btn sf-btn-outline sf-btn-sm">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
