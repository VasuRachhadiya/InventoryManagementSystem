import type { Metadata } from 'next';
import './globals.css';
import { SidebarShell } from '@/components/SidebarShell';

export const metadata: Metadata = {
  title: 'StockFlow - Inventory & Sales Management System',
  description: 'Real-time Inventory, Transactional Sales, and Revenue Analytics System',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SidebarShell>{children}</SidebarShell>
      </body>
    </html>
  );
}
