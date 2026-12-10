import Link from 'next/link';
import { ChartCanvas } from '@/components/ChartCanvas';
import { PrintButton } from '@/components/PrintButton';
import { ReportTabs } from '@/components/ReportTabs';
import { formatUsd, getMonthlyRevenueReport } from '@/lib/queries';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function MonthlyRevenuePage({
  searchParams,
}: {
  searchParams: Promise<{ startDate?: string; endDate?: string }>;
}) {
  const { db } = await readDatabase();
  const params = await searchParams;
  const report = getMonthlyRevenueReport(db, params.startDate, params.endDate);
  const chronological = [...report.rows].sort((a, b) => a.year - b.year || a.month - b.month);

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
          <button type="submit" className="sf-btn sf-btn-primary">Apply Date Range</button>
          <Link href="/reports/monthly" className="sf-btn sf-btn-outline">Reset</Link>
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
            <div className="sf-kpi-label">Period Revenue</div>
            <div className="sf-kpi-value" style={{ color: '#2563eb' }}>{formatUsd(report.totalRevenue)}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Transactions</div>
            <div className="sf-kpi-value">{report.totalTransactions}</div>
          </div>
        </div>
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Items Sold</div>
            <div className="sf-kpi-value">{report.totalItemsSold}</div>
          </div>
        </div>
      </div>

      {chronological.length > 0 && (
        <div className="sf-card" style={{ marginBottom: '1.25rem' }}>
          <div className="sf-card-header">
            <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Monthly Revenue Trend</h2>
          </div>
          <div style={{ padding: '1rem' }}>
            <ChartCanvas
              type="bar"
              labels={chronological.map((r) => r.monthLabel)}
              values={chronological.map((r) => r.totalRevenue)}
              datasetLabel="Monthly Revenue"
              height={250}
            />
          </div>
        </div>
      )}

      <div className="sf-card">
        <div className="sf-card-header">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>
            Monthly Revenue Summary ({report.rows.length} months)
          </h2>
        </div>
        <div className="sf-table-wrap">
          <table className="sf-table">
            <thead>
              <tr>
                <th>Year / Month</th>
                <th style={{ textAlign: 'center' }}>Transactions</th>
                <th style={{ textAlign: 'center' }}>Items Sold</th>
                <th style={{ textAlign: 'right' }}>Total Revenue</th>
                <th style={{ textAlign: 'right' }}>Avg Transaction</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((row) => (
                <tr key={`${row.year}-${row.month}`}>
                  <td style={{ fontWeight: 600 }}>{row.monthLabel}</td>
                  <td style={{ textAlign: 'center' }}>{row.totalTransactions}</td>
                  <td style={{ textAlign: 'center' }}>{row.totalItemsSold}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>{formatUsd(row.totalRevenue)}</td>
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
