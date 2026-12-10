import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  let connected = false;
  let statusMessage = 'Online';
  let productCount = 0;
  let saleCount = 0;
  let saleItemCount = 0;

  try {
    const { db } = await readDatabase();
    connected = true;
    productCount = db.products.length;
    saleCount = db.sales.length;
    saleItemCount = db.sales.reduce((acc, s) => acc + s.items.length, 0);
  } catch (err) {
    statusMessage = err instanceof Error ? err.message : 'Storage unavailable';
  }

  return (
    <div className="sf-grid-2">
      <div className="sf-card">
        <div className="sf-card-header">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Vercel Storage Diagnostics</h2>
          <span className={`sf-badge ${connected ? 'sf-badge-success' : 'sf-badge-danger'}`}>
            {connected ? 'Online' : 'Offline'}
          </span>
        </div>
        <div style={{ padding: '1.25rem' }}>
          <dl style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '0.75rem', margin: 0 }}>
            <dt style={{ color: '#64748b', fontWeight: 600 }}>Storage Backend</dt>
            <dd style={{ margin: 0 }}>Vercel Blob (Private Store, OIDC Auth)</dd>

            <dt style={{ color: '#64748b', fontWeight: 600 }}>Blob Store ID</dt>
            <dd style={{ margin: 0 }}><code>{process.env.BLOB_STORE_ID || 'Configured via Runtime'}</code></dd>

            <dt style={{ color: '#64748b', fontWeight: 600 }}>Status</dt>
            <dd style={{ margin: 0 }}>{statusMessage}</dd>

            <dt style={{ color: '#64748b', fontWeight: 600 }}>Products Count</dt>
            <dd style={{ margin: 0 }}>{productCount}</dd>

            <dt style={{ color: '#64748b', fontWeight: 600 }}>Sales Transactions</dt>
            <dd style={{ margin: 0 }}>{saleCount}</dd>

            <dt style={{ color: '#64748b', fontWeight: 600 }}>Sale Line Items</dt>
            <dd style={{ margin: 0 }}>{saleItemCount}</dd>
          </dl>
        </div>
      </div>

      <div className="sf-card">
        <div className="sf-card-header">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>Dual-Stack Repository Architecture</h2>
          <span className="sf-badge sf-badge-primary">Production</span>
        </div>
        <div style={{ padding: '1.25rem' }}>
          <div className="sf-alert sf-alert-info" style={{ marginBottom: '0.9rem' }}>
            <strong>Vercel Live Web App (`web/`):</strong> Built with Next.js 16 App Router and first-party Private Vercel Blob persistence (zero third-party DB fees or terms).
          </div>
          <p style={{ color: '#475569', marginBottom: 0 }}>
            <strong>Windows IIS Edition (`StockFlow/`):</strong> The full ASP.NET MVC 5 (.NET Framework 4.8 + Entity Framework 6 + SQL Server `StockFlowDB`) application resides in the same GitHub repository (`VasuRachhadiya/InventoryManagementSystem`) for Windows Server / IIS Express hosting, as `.NET Framework 4.8` cannot run natively on Vercel.
          </p>
        </div>
      </div>
    </div>
  );
}
