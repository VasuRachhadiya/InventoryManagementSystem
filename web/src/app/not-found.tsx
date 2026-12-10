import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="sf-card" style={{ maxWidth: 520, margin: '2rem auto', padding: '2.5rem', textAlign: 'center' }}>
      <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.5rem' }}>Resource Not Found (404)</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        The requested invoice, product, or report page could not be located.
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
        <Link href="/" className="sf-btn sf-btn-primary">Dashboard</Link>
        <Link href="/products" className="sf-btn sf-btn-outline">Products</Link>
        <Link href="/sales" className="sf-btn sf-btn-outline">Sales</Link>
      </div>
    </div>
  );
}
