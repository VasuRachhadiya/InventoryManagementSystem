import Link from 'next/link';
import { AlertTriangle, Banknote, Box, Receipt, TrendingUp } from 'lucide-react';
import { ChartCanvas } from '@/components/ChartCanvas';
import { formatUsd, getDashboardStats } from '@/lib/queries';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const { db } = await readDatabase();
  const stats = getDashboardStats(db);

  return (
    <div>
      <div className="sf-kpi-grid">
        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Products</div>
            <div className="sf-kpi-value">{stats.totalProducts}</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {stats.totalUnitsInStock.toLocaleString()} units on hand
            </div>
          </div>
          <span className="sf-kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Box size={20} />
          </span>
        </div>

        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Sales</div>
            <div className="sf-kpi-value">{formatUsd(stats.totalSalesRevenue)}</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {stats.totalUnitsSold.toLocaleString()} items sold
            </div>
          </div>
          <span className="sf-kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Banknote size={20} />
          </span>
        </div>

        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Today&apos;s Revenue</div>
            <div className="sf-kpi-value">{formatUsd(stats.todaysRevenue)}</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {stats.todaysTransactions} invoice(s) today
            </div>
          </div>
          <span className="sf-kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
            <TrendingUp size={20} />
          </span>
        </div>

        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Total Transactions</div>
            <div className="sf-kpi-value">{stats.totalTransactions}</div>
            <div style={{ fontSize: '0.8rem' }}>
              <Link href="/sales" style={{ color: '#2563eb', textDecoration: 'none' }}>
                View ledger &rarr;
              </Link>
            </div>
          </div>
          <span className="sf-kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Receipt size={20} />
          </span>
        </div>

        <div className="sf-kpi-card">
          <div>
            <div className="sf-kpi-label">Low Stock Products</div>
            <div
              className="sf-kpi-value"
              style={{ color: stats.lowStockProductsCount > 0 ? '#dc2626' : '#059669' }}
            >
              {stats.lowStockProductsCount}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {stats.outOfStockProductsCount} out of stock
            </div>
          </div>
          <span
            className="sf-kpi-icon"
            style={{
              background: stats.lowStockProductsCount > 0 ? '#fff1f2' : '#ecfdf5',
              color: stats.lowStockProductsCount > 0 ? '#e11d48' : '#059669',
            }}
          >
            <AlertTriangle size={20} />
          </span>
        </div>
      </div>

      <div className="sf-grid-charts">
        <div className="sf-card">
          <div className="sf-card-header">
            <div>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Daily Revenue (Last 14 Days)</h2>
              <small style={{ color: '#64748b' }}>Live transaction totals grouped by date</small>
            </div>
            <Link href="/reports/daily" className="sf-btn sf-btn-outline sf-btn-sm">
              Full Report
            </Link>
          </div>
          <div style={{ padding: '1rem' }}>
            <ChartCanvas
              type="line"
              labels={stats.dailyChartLabels}
              values={stats.dailyChartRevenue}
              datasetLabel="Daily Revenue"
            />
          </div>
        </div>

        <div className="sf-card">
          <div className="sf-card-header">
            <div>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Monthly Sales Performance</h2>
              <small style={{ color: '#64748b' }}>Monthly revenue aggregation</small>
            </div>
            <Link href="/reports/monthly" className="sf-btn sf-btn-outline sf-btn-sm">
              Monthly Report
            </Link>
          </div>
          <div style={{ padding: '1rem' }}>
            <ChartCanvas
              type="bar"
              labels={stats.monthlyChartLabels}
              values={stats.monthlyChartRevenue}
              datasetLabel="Monthly Revenue"
            />
          </div>
        </div>
      </div>

      <div className="sf-grid-2">
        <div className="sf-card">
          <div className="sf-card-header">
            <div>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Top-Selling Products</h2>
              <small style={{ color: '#64748b' }}>Ranked by revenue generated</small>
            </div>
            <Link href="/reports/products" className="sf-btn sf-btn-outline sf-btn-sm">
              View All
            </Link>
          </div>
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th style={{ textAlign: 'right' }}>Units</th>
                  <th style={{ textAlign: 'right' }}>Revenue</th>
                  <th style={{ textAlign: 'right' }}>Stock</th>
                </tr>
              </thead>
              <tbody>
                {stats.topSellingProducts.map((item) => (
                  <tr key={item.productId}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.productName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {item.sku} &middot; {item.category}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{item.totalQuantitySold}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>
                      {formatUsd(item.totalRevenueGenerated)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <span className={`sf-badge ${item.currentStock <= 0 ? 'sf-badge-danger' : 'sf-badge-neutral'}`}>
                        {item.currentStock <= 0 ? 'Out (0)' : item.currentStock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sf-card">
          <div className="sf-card-header">
            <div>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Low-Stock Product Alerts</h2>
              <small style={{ color: '#64748b' }}>Products at or below reorder level</small>
            </div>
            <Link href="/products?stockFilter=alert" className="sf-btn sf-btn-danger sf-btn-sm">
              Manage Alerts
            </Link>
          </div>
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th style={{ textAlign: 'center' }}>Stock</th>
                  <th style={{ textAlign: 'center' }}>Reorder</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.lowStockAlerts.length > 0 ? (
                  stats.lowStockAlerts.map((alert) => (
                    <tr key={alert.productId} className={alert.stockQuantity <= 0 ? 'sf-row-out' : 'sf-row-low'}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{alert.productName}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {alert.sku} &middot; {alert.category}
                        </div>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{alert.stockQuantity}</td>
                      <td style={{ textAlign: 'center', color: '#64748b' }}>{alert.reorderLevel}</td>
                      <td>
                        <span className={`sf-badge ${alert.stockQuantity <= 0 ? 'sf-badge-danger' : 'sf-badge-warning'}`}>
                          {alert.stockQuantity <= 0 ? 'Out of Stock' : 'Low Stock'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '1.5rem', color: '#059669' }}>
                      All products are above reorder levels.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="sf-card">
        <div className="sf-card-header">
          <div>
            <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Recent Sales Transactions</h2>
            <small style={{ color: '#64748b' }}>Latest completed customer invoices</small>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link href="/reports/summary" className="sf-btn sf-btn-outline sf-btn-sm">
              Itemized Summary
            </Link>
            <Link href="/sales" className="sf-btn sf-btn-primary sf-btn-sm">
              All Sales
            </Link>
          </div>
        </div>
        <div className="sf-table-wrap">
          <table className="sf-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Sale Date</th>
                <th>Payment</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Grand Total</th>
                <th style={{ textAlign: 'right' }}>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentTransactions.map((sale) => (
                <tr key={sale.saleId}>
                  <td>
                    <Link
                      href={`/sales/${sale.saleId}/invoice`}
                      style={{ fontWeight: 600, color: '#2563eb', textDecoration: 'none' }}
                    >
                      {sale.invoiceNumber}
                    </Link>
                  </td>
                  <td>{sale.customerName}</td>
                  <td style={{ color: '#64748b', whiteSpace: 'nowrap' }}>
                    {new Date(sale.saleDate).toISOString().slice(0, 16).replace('T', ' ')}
                  </td>
                  <td>{sale.paymentMethod}</td>
                  <td>
                    <span className={`sf-badge ${sale.paymentStatus === 'Paid' ? 'sf-badge-success' : 'sf-badge-warning'}`}>
                      {sale.paymentStatus}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(sale.grandTotal)}</td>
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
