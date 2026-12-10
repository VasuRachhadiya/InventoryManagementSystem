'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function ReportTabs() {
  const pathname = usePathname();
  const tabs = [
    { href: '/reports', label: 'Reports Hub' },
    { href: '/reports/daily', label: 'Daily Revenue' },
    { href: '/reports/summary', label: 'Itemized Summary' },
    { href: '/reports/products', label: 'Product Sales' },
    { href: '/reports/monthly', label: 'Monthly Revenue' },
  ];

  return (
    <div className="sf-tabs sf-no-print">
      {tabs.map((tab) => (
        <Link key={tab.href} href={tab.href} className={`sf-tab ${pathname === tab.href ? 'active' : ''}`}>
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
