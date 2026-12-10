import Link from 'next/link';
import { PrintButton } from '@/components/PrintButton';
import { ReportTabs } from '@/components/ReportTabs';
import { formatUsd, getSalesSummaryReport } from '@/lib/queries';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function SalesSummaryPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; startDate?: string; endDate?: string }>;
}) {
  const { db } = await readDatabase();
  const params = await searchParams;
  const report = getSalesSummaryReport(db, params.search, params.startDate, params.endDate);

  return (
    <div>
      <ReportTabs />

      <div className="sf-card sf-no-print" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <form method="GET" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
          <div style={{ minWidth: 220, flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Search Invoice, Customer, Product, or SKU
            </label>
            <input name="search" defaultValue={params.search ?? ''} className="sf-input" placeholder="Search..." />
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
          <button type="submit" className="sf-btn sf-btn-primary">Filter</button>
          <Link href="/reports/summary" className="sf-btn sf-btn-outline">Reset</Link>
          <PrintButton />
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
            <div className="sf-kpi-label">Itemized Rows</div>
            <div className="sf-kpi-value">{report.items.length}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Units Sold</div>
            <div className="sf-kpi-value">{report.totalUnits}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Line Revenue</div>
            <div className="sf-kpi-value" style={{ color: '#2563eb' }}>{formatUsd(report.totalLineRevenue)}</div>
          </div>
        </div>
      </div>

      <div className="sf-card">
        <div className="sf-card-header">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Itemized Sales Lines ({report.items.length})</h2>
        </div>
        <div className="sf-table-wrap">
          <table className="sf-table">
            <thead>
              <tr>
                <th>Invoice Number</th>
                <th>Customer Name</th>
                <th>Sale Date</th>
                <th>Product Name</th>
                <th style={{ textAlign: 'center' }}>Quantity</th>
                <th style={{ textAlign: 'right' }}>Unit Price</th>
                <th style={{ textAlign: 'right' }}>Total Price</th>
              </tr>
            </thead>
            <tbody>
              {report.items.map((item) => (
                <tr key={item.saleItemId}>
                  <td>
                    <Link href={`/sales/${item.saleId}/invoice`} style={{ fontWeight: 600, color: '#2563eb', textDecoration: 'none' }}>
                      {item.invoiceNumber}
                    </Link>
                  </td>
                  <td>{item.customerName}</td>
                  <td style={{ color: '#64748b', whiteSpace: 'nowrap' }}>
                    {new Date(item.saleDate).toISOString().slice(0, 16).replace('T', ' ')}
                  </td>
                  <td>
                    <span style={{ fontWeight: 500 }}>{item.productName}</span>{' '}
                    <span style={{ color: '#64748b', fontSize: '0.8rem' }}>({item.sku})</span>
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 600 }}>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>{formatUsd(item.unitPrice)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>{formatUsd(item.totalPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
