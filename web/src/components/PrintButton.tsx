'use client';

import { Printer } from 'lucide-react';

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="sf-btn sf-btn-primary sf-btn-sm">
      <Printer size={15} /> Print Invoice
    </button>
  );
}
