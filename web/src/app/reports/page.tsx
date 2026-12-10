import Link from 'next/link';
import { ReportTabs } from '@/components/ReportTabs';
import { formatUsd, getDailyRevenueReport, getDashboardStats, getProductSalesReport } from '@/lib/queries';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function ReportsHubPage() {
  const { db } = await readDatabase();
  const dash = getDashboardStats(db);
  const daily = getDailyRevenueReport(db).rows.slice(0, 7);
  const topProducts = getProductSalesReport(db).slice(0, 5);
  const avgOrder = dash.totalTransactions > 0 ? dash.totalSalesRevenue / dash.totalTransactions : 0;

  return (
    <div>
      <ReportTabs />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '0.9rem',
          marginBottom: '1.25rem',
        }}
      >
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Cumulative Revenue</div>
            <div className="sf-kpi-value" style={{ color: '#2563eb' }}>{formatUsd(dash.totalSalesRevenue)}</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Today: {formatUsd(dash.todaysRevenue)}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Invoices</div>
            <div className="sf-kpi-value">{dash.totalTransactions}</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Avg: {formatUsd(avgOrder)}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Units Sold</div>
            <div className="sf-kpi-value">{dash.totalUnitsSold.toLocaleString()}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Top Performer</div>
            <div className="sf-kpi-value" style={{ fontSize: '1.05rem' }}>{topProducts[0]?.productName ?? 'N/A'}</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {topProducts[0]?.totalQuantitySold ?? 0} units sold
            </div>
          </div>
        </div>
      </div>

      <div className="sf-grid-2">
        <div className="sf-card">
          <div className="sf-card-header">
            <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Recent Daily Revenue</h2>
            <Link href="/reports/daily" className="sf-btn sf-btn-outline sf-btn-sm">Full View</Link>
          </div>
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th style={{ textAlign: 'center' }}>Txns</th>
                  <th style={{ textAlign: 'center' }}>Items</th>
                  <th style={{ textAlign: 'right' }}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {daily.map((row) => (
                  <tr key={row.saleDate}>
                    <td style={{ fontWeight: 600 }}>{row.saleDate}</td>
                    <td style={{ textAlign: 'center' }}>{row.transactions}</td>
                    <td style={{ textAlign: 'center' }}>{row.itemsSold}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>{formatUsd(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sf-card">
          <div className="sf-card-header">
            <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Top Products by Revenue</h2>
            <Link href="/reports/products" className="sf-btn sf-btn-outline sf-btn-sm">Full View</Link>
          </div>
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th style={{ textAlign: 'right' }}>Qty Sold</th>
                  <th style={{ textAlign: 'right' }}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p) => (
                  <tr key={p.productId}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.productName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {p.sku} &middot; {p.category}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>{p.totalQuantitySold}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>
                      {formatUsd(p.totalRevenueGenerated)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
