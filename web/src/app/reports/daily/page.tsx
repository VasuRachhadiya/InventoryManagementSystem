import Link from 'next/link';
import { ChartCanvas } from '@/components/ChartCanvas';
import { PrintButton } from '@/components/PrintButton';
import { ReportTabs } from '@/components/ReportTabs';
import { formatUsd, getDailyRevenueReport } from '@/lib/queries';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function DailyRevenuePage({
  searchParams,
}: {
  searchParams: Promise<{ startDate?: string; endDate?: string }>;
}) {
  const { db } = await readDatabase();
  const params = await searchParams;
  const report = getDailyRevenueReport(db, params.startDate, params.endDate);
  const chronological = [...report.rows].sort((a, b) => a.saleDate.localeCompare(b.saleDate));

  return (
    <div>
      <ReportTabs />

      <div className="sf-card sf-no-print" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <form method="GET" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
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
          <Link href="/reports/daily" className="sf-btn sf-btn-outline">Reset</Link>
          <div style={{ marginLeft: 'auto' }}>
            <PrintButton />
          </div>
        </form>
      </div>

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
            <div className="sf-kpi-label">Total Revenue</div>
            <div className="sf-kpi-value" style={{ color: '#2563eb' }}>{formatUsd(report.totalRevenue)}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Transactions</div>
            <div className="sf-kpi-value">{report.totalTransactions}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Items Sold</div>
            <div className="sf-kpi-value">{report.totalItemsSold}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Avg Transaction Value</div>
            <div className="sf-kpi-value">{formatUsd(report.overallAverageTransaction)}</div>
          </div>
        </div>
      </div>

      {chronological.length > 0 && (
        <div className="sf-card" style={{ marginBottom: '1.25rem' }}>
          <div className="sf-card-header">
            <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Daily Revenue Trend</h2>
          </div>
          <div style={{ padding: '1rem' }}>
            <ChartCanvas
              type="bar"
              labels={chronological.map((r) => r.saleDate)}
              values={chronological.map((r) => r.revenue)}
              datasetLabel="Daily Revenue"
              height={240}
            />
          </div>
        </div>
      )}

      <div className="sf-card">
        <div className="sf-card-header">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>
            Daily Revenue Breakdown ({report.rows.length} days)
          </h2>
        </div>
        <div className="sf-table-wrap">
          <table className="sf-table">
            <thead>
              <tr>
                <th>Sale Date</th>
                <th style={{ textAlign: 'center' }}>Total Transactions</th>
                <th style={{ textAlign: 'center' }}>Total Items Sold</th>
                <th style={{ textAlign: 'right' }}>Total Revenue</th>
                <th style={{ textAlign: 'right' }}>Average Transaction Value</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((row) => (
                <tr key={row.saleDate}>
                  <td style={{ fontWeight: 600 }}>{row.saleDate}</td>
                  <td style={{ textAlign: 'center' }}>{row.transactions}</td>
                  <td style={{ textAlign: 'center' }}>{row.itemsSold}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>{formatUsd(row.revenue)}</td>
                  <td style={{ textAlign: 'right' }}>{formatUsd(row.averageTransactionValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
