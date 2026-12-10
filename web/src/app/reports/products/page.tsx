import Link from 'next/link';
import { ChartCanvas } from '@/components/ChartCanvas';
import { PrintButton } from '@/components/PrintButton';
import { ReportTabs } from '@/components/ReportTabs';
import { formatUsd, getProductSalesReport } from '@/lib/queries';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function ProductSalesPage({
  searchParams,
}: {
  searchParams: Promise<{ startDate?: string; endDate?: string; category?: string }>;
}) {
  const { db } = await readDatabase();
  const params = await searchParams;
  const rows = getProductSalesReport(db, params.startDate, params.endDate, params.category);
  const categories = Array.from(new Set(db.products.map((p) => p.category))).sort();
  const totalUnitsSold = rows.reduce((acc, r) => acc + r.totalQuantitySold, 0);
  const totalRevenue = rows.reduce((acc, r) => acc + r.totalRevenueGenerated, 0);
  const topTen = rows.slice(0, 10);

  return (
    <div>
      <ReportTabs />

      <div className="sf-card sf-no-print" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <form method="GET" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Category
            </label>
            <select name="category" defaultValue={params.category ?? ''} className="sf-select">
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Start Date
            </label>
            <input type="date" name="startDate" defaultValue={params.startDate ?? ''} className="sf-input" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              End Date
            </label>
            <input type="date" name="endDate" defaultValue={params.endDate ?? ''} className="sf-input" />
          </div>
          <button type="submit" className="sf-btn sf-btn-primary">Apply Filter</button>
          <Link href="/reports/products" className="sf-btn sf-btn-outline">Reset</Link>
          <div style={{ marginLeft: 'auto' }}>
            <PrintButton />
          </div>
        </form>
      </div>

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
            <div className="sf-kpi-label">Products Sold</div>
            <div className="sf-kpi-value">{rows.length}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Quantity Sold</div>
            <div className="sf-kpi-value">{totalUnitsSold}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Product Revenue</div>
            <div className="sf-kpi-value" style={{ color: '#2563eb' }}>{formatUsd(totalRevenue)}</div>
          </div>
        </div>
      </div>

      {topTen.length > 0 && (
        <div className="sf-card" style={{ marginBottom: '1.25rem' }}>
          <div className="sf-card-header">
            <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Top Products by Revenue</h2>
          </div>
          <div style={{ padding: '1rem' }}>
            <ChartCanvas
              type="bar"
              horizontal
              labels={topTen.map((r) => r.productName)}
              values={topTen.map((r) => r.totalRevenueGenerated)}
              datasetLabel="Revenue"
              height={260}
            />
          </div>
        </div>
      )}

      <div className="sf-card">
        <div className="sf-card-header">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Product Sales Ranking ({rows.length})</h2>
        </div>
        <div className="sf-table-wrap">
          <table className="sf-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th style={{ textAlign: 'center' }}>Invoices</th>
                <th style={{ textAlign: 'right' }}>Total Qty Sold</th>
                <th style={{ textAlign: 'right' }}>Total Revenue</th>
                <th style={{ textAlign: 'right' }}>Current Stock</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.productId}>
                  <td style={{ fontWeight: 600 }}>{row.productName}</td>
                  <td><code>{row.sku}</code></td>
                  <td><span className="sf-badge sf-badge-neutral">{row.category}</span></td>
                  <td style={{ textAlign: 'center' }}>{row.transactionCount}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>{row.totalQuantitySold}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>{formatUsd(row.totalRevenueGenerated)}</td>
                  <td style={{ textAlign: 'right' }}>{row.currentStock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
