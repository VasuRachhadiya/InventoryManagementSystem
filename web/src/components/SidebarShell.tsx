'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Boxes,
  CalendarCheck,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  Receipt,
  Settings,
  ShoppingCart,
  Trophy,
} from 'lucide-react';

export function SidebarShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/sales') return pathname === '/sales' || (pathname.startsWith('/sales/') && pathname !== '/sales/new');
    if (href === '/reports') {
      return pathname === '/reports' || pathname === '/reports/summary' || pathname === '/reports/monthly';
    }
    return pathname === href || pathname.startsWith(href + '/');
  };

  const navItems = [
    { section: 'Core Operations' },
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/products', label: 'Products', icon: Package },
    { href: '/sales', label: 'Sales', icon: Receipt },
    { href: '/sales/new', label: 'New Sale', icon: ShoppingCart },
    { section: 'Analytics & Reports' },
    { href: '/reports', label: 'Reports', icon: BarChart3 },
    { href: '/reports/daily', label: 'Daily Revenue', icon: CalendarCheck },
    { href: '/reports/products', label: 'Product Sales', icon: Trophy },
    { section: 'Administration' },
    { href: '/settings', label: 'Settings', icon: Settings },
  ] as const;

  const titles: Array<[string, string, string]> = [
    ['/products', 'Product Inventory', 'Manage catalog items, pricing, SKU uniqueness, and stock thresholds'],
    ['/sales/new', 'Process New Sale', 'Add multiple products; authoritative pricing & stock verified server-side'],
    ['/sales', 'Sales Transactions', 'Complete sales transaction ledger and printable customer invoices'],
    ['/reports/daily', 'Daily Revenue Report', 'Aggregated revenue, transaction counts, and average order value'],
    ['/reports/summary', 'Itemized Sales Summary', 'Detailed line-item breakdown across invoices and products'],
    ['/reports/products', 'Product Sales Performance', 'Units sold and revenue generated per SKU'],
    ['/reports/monthly', 'Monthly Revenue Report', 'Monthly revenue aggregation with date-range filtering'],
    ['/reports', 'Analytics & Reports', 'Real-time sales performance and product aggregations'],
    ['/settings', 'System & Storage Settings', 'Vercel Blob diagnostics and dual ASP.NET MVC 5 / Next.js architecture'],
    ['/', 'Executive Dashboard', 'Real-time inventory health, daily revenue, and sales analytics'],
  ];

  const matched = titles.find(([prefix]) => (prefix === '/' ? pathname === '/' : pathname.startsWith(prefix))) ?? titles[titles.length - 1];

  return (
    <>
      <div className={`sf-backdrop ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
      <div className="sf-shell">
        <aside className={`sf-sidebar ${open ? 'open' : ''}`}>
          <Link href="/" className="sf-brand" onClick={() => setOpen(false)}>
            <span className="sf-brand-icon">
              <Boxes size={20} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.08rem', lineHeight: 1.2 }}>StockFlow</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Inventory &amp; Sales
              </div>
            </div>
          </Link>

          <nav className="sf-nav">
            {navItems.map((item, index) => {
              if ('section' in item) {
                return (
                  <div key={`sec-${index}`} className="sf-nav-section">
                    {item.section}
                  </div>
                );
              }
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sf-nav-link ${isActive(item.href) ? 'active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="sf-sidebar-footer">
            <span>Next.js on Vercel</span>
            <span className="sf-badge" style={{ background: 'rgba(37,99,235,0.22)', color: '#93c5fd' }}>
              Vercel Blob
            </span>
          </div>
        </aside>

        <div className="sf-main">
          <header className="sf-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button
                type="button"
                className="sf-btn sf-btn-outline sf-btn-sm sf-mobile-toggle"
                onClick={() => setOpen(!open)}
                aria-label="Toggle navigation"
              >
                <Menu size={18} />
              </button>
              <div>
                <h1 style={{ fontSize: '1.18rem', fontWeight: 700, margin: 0 }}>{matched[1]}</h1>
                <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>{matched[2]}</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="sf-no-print">
              <Link href="/products" className="sf-btn sf-btn-outline sf-btn-sm">
                <Plus size={15} />
                <span>Products</span>
              </Link>
              <Link href="/sales/new" className="sf-btn sf-btn-primary sf-btn-sm">
                <ShoppingCart size={15} />
                <span>New Sale</span>
              </Link>
            </div>
          </header>

          <main className="sf-content">{children}</main>
        </div>
      </div>
    </>
  );
}
