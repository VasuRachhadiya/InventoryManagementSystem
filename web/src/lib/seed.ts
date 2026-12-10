import type { Product, Sale, SaleItem, StockFlowDatabase } from './types';

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function daysOffsetIso(offsetDays: number, hour: number, minute = 15): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

export function createSeedDatabase(): StockFlowDatabase {
  const seedProducts: Omit<Product, 'productId'>[] = [
    {
      productName: 'ThinkPro X14 Business Laptop',
      sku: 'SF-LAP-001',
      description: '14-inch enterprise ultrabook with 16GB RAM, 512GB NVMe SSD, and Intel Core Ultra processor.',
      category: 'Electronics',
      unitPrice: 1249.0,
      stockQuantity: 18,
      reorderLevel: 5,
      createdAt: daysOffsetIso(-140, 9, 0),
      updatedAt: daysOffsetIso(-2, 10, 0),
    },
    {
      productName: 'UltraView 27" 4K IPS Monitor',
      sku: 'SF-MON-002',
      description: '27-inch UHD 3840x2160 USB-C hub display with 99% sRGB calibration and height-adjustable stand.',
      category: 'Electronics',
      unitPrice: 429.0,
      stockQuantity: 14,
      reorderLevel: 4,
      createdAt: daysOffsetIso(-138, 9, 0),
      updatedAt: daysOffsetIso(-1, 10, 0),
    },
    {
      productName: 'MechType Pro Wireless Keyboard',
      sku: 'SF-KEY-003',
      description: 'Low-profile hot-swappable mechanical keyboard with multi-device Bluetooth and USB-C receiver.',
      category: 'Peripherals',
      unitPrice: 129.99,
      stockQuantity: 26,
      reorderLevel: 8,
      createdAt: daysOffsetIso(-135, 9, 0),
      updatedAt: daysOffsetIso(-3, 10, 0),
    },
    {
      productName: 'Precision Ergonomic Mouse',
      sku: 'SF-MOU-004',
      description: 'Wireless contoured productivity mouse with 8000 DPI optical sensor and silent magnetic scroll wheel.',
      category: 'Peripherals',
      unitPrice: 59.99,
      stockQuantity: 3,
      reorderLevel: 10,
      createdAt: daysOffsetIso(-132, 9, 0),
      updatedAt: daysOffsetIso(-1, 10, 0),
    },
    {
      productName: 'Thunderbolt 4 USB-C Dock',
      sku: 'SF-DOC-005',
      description: '11-in-1 aluminum workstation dock with dual 4K display output, 96W host charging, and 2.5GbE LAN.',
      category: 'Accessories',
      unitPrice: 189.0,
      stockQuantity: 4,
      reorderLevel: 6,
      createdAt: daysOffsetIso(-130, 9, 0),
      updatedAt: daysOffsetIso(-2, 10, 0),
    },
    {
      productName: 'Velocity NVMe 2TB External SSD',
      sku: 'SF-SSD-006',
      description: 'Rugged IP65 USB 3.2 Gen 2x2 portable SSD delivering up to 2000 MB/s read and write speeds.',
      category: 'Storage',
      unitPrice: 219.5,
      stockQuantity: 22,
      reorderLevel: 6,
      createdAt: daysOffsetIso(-128, 9, 0),
      updatedAt: daysOffsetIso(-4, 10, 0),
    },
    {
      productName: 'ArchiveVault 8TB Desktop HDD',
      sku: 'SF-HDD-007',
      description: '7200 RPM enterprise-grade desktop backup drive with hardware encryption and USB-C interface.',
      category: 'Storage',
      unitPrice: 179.0,
      stockQuantity: 12,
      reorderLevel: 5,
      createdAt: daysOffsetIso(-125, 9, 0),
      updatedAt: daysOffsetIso(-5, 10, 0),
    },
    {
      productName: 'NetCore Wi-Fi 6E Mesh Router',
      sku: 'SF-RTR-008',
      description: 'Tri-band AXE5400 office router with dedicated 6GHz backhaul and WPA3 enterprise security.',
      category: 'Networking',
      unitPrice: 299.0,
      stockQuantity: 9,
      reorderLevel: 4,
      createdAt: daysOffsetIso(-122, 9, 0),
      updatedAt: daysOffsetIso(-6, 10, 0),
    },
    {
      productName: 'GigaSwitch 24-Port Managed Switch',
      sku: 'SF-SWT-009',
      description: 'Rackmount Layer 2+ Gigabit Ethernet switch with 4 SFP+ 10G uplinks and VLAN support.',
      category: 'Networking',
      unitPrice: 349.0,
      stockQuantity: 2,
      reorderLevel: 4,
      createdAt: daysOffsetIso(-120, 9, 0),
      updatedAt: daysOffsetIso(-2, 10, 0),
    },
    {
      productName: 'ErgoFlex Mesh Task Chair',
      sku: 'SF-CHR-010',
      description: 'Breathable lumbar-support office chair with 4D armrests and synchronous tilt mechanism.',
      category: 'Office Furniture',
      unitPrice: 389.0,
      stockQuantity: 7,
      reorderLevel: 3,
      createdAt: daysOffsetIso(-118, 9, 0),
      updatedAt: daysOffsetIso(-3, 10, 0),
    },
    {
      productName: 'Apex Standing Desk 60"',
      sku: 'SF-DSK-011',
      description: 'Dual-motor electric sit-stand desk frame with bamboo top and 4 memory height presets.',
      category: 'Office Furniture',
      unitPrice: 649.0,
      stockQuantity: 5,
      reorderLevel: 3,
      createdAt: daysOffsetIso(-115, 9, 0),
      updatedAt: daysOffsetIso(-7, 10, 0),
    },
    {
      productName: 'StudioClear ANC Headset',
      sku: 'SF-HDS-012',
      description: 'Active noise-canceling conference headset with dual-mic AI noise suppression and charging dock.',
      category: 'Peripherals',
      unitPrice: 159.0,
      stockQuantity: 0,
      reorderLevel: 5,
      createdAt: daysOffsetIso(-112, 9, 0),
      updatedAt: daysOffsetIso(-1, 10, 0),
    },
    {
      productName: 'StreamPro 4K Webcam',
      sku: 'SF-CAM-013',
      description: 'Sony STARVIS 4K HDR conference camera with dual stereo mics and magnetic privacy cover.',
      category: 'Peripherals',
      unitPrice: 119.0,
      stockQuantity: 19,
      reorderLevel: 6,
      createdAt: daysOffsetIso(-110, 9, 0),
      updatedAt: daysOffsetIso(-8, 10, 0),
    },
    {
      productName: 'PowerGuard 1500VA Smart UPS',
      sku: 'SF-UPS-014',
      description: 'Pure sine wave battery backup with LCD telemetry and 10 surge-protected outlets.',
      category: 'Electronics',
      unitPrice: 249.0,
      stockQuantity: 4,
      reorderLevel: 5,
      createdAt: daysOffsetIso(-108, 9, 0),
      updatedAt: daysOffsetIso(-2, 10, 0),
    },
    {
      productName: 'Braided USB-C 100W Cable (2m)',
      sku: 'SF-CBL-015',
      description: 'Nylon-braided USB-C to USB-C Power Delivery cable supporting 100W fast charging and 10Gbps data.',
      category: 'Accessories',
      unitPrice: 24.99,
      stockQuantity: 55,
      reorderLevel: 15,
      createdAt: daysOffsetIso(-105, 9, 0),
      updatedAt: daysOffsetIso(-1, 10, 0),
    },
    {
      productName: 'WoolDesk Extended Desk Mat',
      sku: 'SF-PAD-016',
      description: '900x400mm merino felt and vegan leather desk pad with stitched edges.',
      category: 'Accessories',
      unitPrice: 39.99,
      stockQuantity: 30,
      reorderLevel: 10,
      createdAt: daysOffsetIso(-102, 9, 0),
      updatedAt: daysOffsetIso(-4, 10, 0),
    },
    {
      productName: 'CloudBox 4-Bay NAS Enclosure',
      sku: 'SF-NAS-017',
      description: 'Diskless 4-bay network attached storage server with dual 2.5GbE ports and RAID 5/6 support.',
      category: 'Storage',
      unitPrice: 499.0,
      stockQuantity: 6,
      reorderLevel: 2,
      createdAt: daysOffsetIso(-98, 9, 0),
      updatedAt: daysOffsetIso(-5, 10, 0),
    },
    {
      productName: 'DualLift Pneumatic Monitor Arm',
      sku: 'SF-ARM-018',
      description: 'Heavy-duty dual-monitor gas-spring mount supporting two 32-inch VESA displays.',
      category: 'Office Furniture',
      unitPrice: 139.0,
      stockQuantity: 3,
      reorderLevel: 5,
      createdAt: daysOffsetIso(-95, 9, 0),
      updatedAt: daysOffsetIso(-2, 10, 0),
    },
  ];

  const products: Product[] = seedProducts.map((p, index) => ({
    ...p,
    productId: index + 1,
  }));

  const bySku = new Map(products.map((p) => [p.sku, p]));

  const plan: Array<{
    offsetDays: number;
    hour: number;
    customer: string;
    method: string;
    status: string;
    discount: number;
    taxRate: number;
    lines: Array<[string, number]>;
  }> = [
    { offsetDays: -112, hour: 10, customer: 'Apex Logistics Group', method: 'Bank Transfer', status: 'Paid', discount: 150, taxRate: 0.08, lines: [['SF-LAP-001', 3], ['SF-MON-002', 3], ['SF-DOC-005', 3]] },
    { offsetDays: -105, hour: 14, customer: 'Northstar Financial', method: 'Credit Card', status: 'Paid', discount: 50, taxRate: 0.08, lines: [['SF-CHR-010', 4], ['SF-DSK-011', 2]] },
    { offsetDays: -97, hour: 11, customer: 'BlueRidge Studios', method: 'Credit Card', status: 'Paid', discount: 0, taxRate: 0.08, lines: [['SF-SSD-006', 5], ['SF-CAM-013', 3], ['SF-PAD-016', 6]] },
    { offsetDays: -89, hour: 16, customer: 'Summit Healthcare IT', method: 'Bank Transfer', status: 'Paid', discount: 100, taxRate: 0.07, lines: [['SF-RTR-008', 2], ['SF-SWT-009', 2], ['SF-UPS-014', 2]] },
    { offsetDays: -81, hour: 9, customer: 'Vertex Architecture', method: 'Debit Card', status: 'Paid', discount: 25, taxRate: 0.08, lines: [['SF-MON-002', 4], ['SF-ARM-018', 2]] },
    { offsetDays: -74, hour: 15, customer: 'Cascade Retail Labs', method: 'Credit Card', status: 'Paid', discount: 0, taxRate: 0.08, lines: [['SF-KEY-003', 6], ['SF-MOU-004', 6], ['SF-CBL-015', 10]] },
    { offsetDays: -66, hour: 13, customer: 'Horizon Cloud Ops', method: 'Bank Transfer', status: 'Paid', discount: 200, taxRate: 0.08, lines: [['SF-NAS-017', 2], ['SF-HDD-007', 6], ['SF-UPS-014', 1]] },
    { offsetDays: -58, hour: 10, customer: 'Harbor Legal Partners', method: 'Credit Card', status: 'Paid', discount: 40, taxRate: 0.08, lines: [['SF-LAP-001', 2], ['SF-HDS-012', 2], ['SF-DOC-005', 2]] },
    { offsetDays: -51, hour: 17, customer: 'Metro Design Collective', method: 'Digital Wallet', status: 'Paid', discount: 0, taxRate: 0.08, lines: [['SF-DSK-011', 3], ['SF-CHR-010', 3], ['SF-PAD-016', 4]] },
    { offsetDays: -43, hour: 12, customer: 'Crescent BioLabs', method: 'Bank Transfer', status: 'Paid', discount: 75, taxRate: 0.07, lines: [['SF-LAP-001', 2], ['SF-SSD-006', 4], ['SF-CAM-013', 2]] },
    { offsetDays: -36, hour: 11, customer: 'Oakwood Engineering', method: 'Credit Card', status: 'Paid', discount: 0, taxRate: 0.08, lines: [['SF-MON-002', 3], ['SF-KEY-003', 3], ['SF-MOU-004', 3]] },
    { offsetDays: -29, hour: 15, customer: 'Redwood Media Group', method: 'Credit Card', status: 'Paid', discount: 60, taxRate: 0.08, lines: [['SF-NAS-017', 1], ['SF-HDD-007', 4], ['SF-CBL-015', 8]] },
    { offsetDays: -22, hour: 10, customer: 'Silverline Freight', method: 'Cash', status: 'Paid', discount: 15, taxRate: 0.08, lines: [['SF-RTR-008', 2], ['SF-CBL-015', 12], ['SF-PAD-016', 5]] },
    { offsetDays: -16, hour: 14, customer: 'Ironclad Security Corp', method: 'Bank Transfer', status: 'Paid', discount: 120, taxRate: 0.08, lines: [['SF-SWT-009', 2], ['SF-UPS-014', 3], ['SF-LAP-001', 1]] },
    { offsetDays: -12, hour: 9, customer: 'BrightPath Academy', method: 'Credit Card', status: 'Paid', discount: 30, taxRate: 0.08, lines: [['SF-CAM-013', 5], ['SF-HDS-012', 4], ['SF-KEY-003', 4]] },
    { offsetDays: -9, hour: 16, customer: 'Beacon Analytics', method: 'Debit Card', status: 'Paid', discount: 0, taxRate: 0.08, lines: [['SF-MON-002', 2], ['SF-ARM-018', 2], ['SF-DOC-005', 2]] },
    { offsetDays: -7, hour: 11, customer: 'Kestrel Robotics', method: 'Bank Transfer', status: 'Paid', discount: 100, taxRate: 0.08, lines: [['SF-LAP-001', 2], ['SF-SSD-006', 3], ['SF-MOU-004', 4]] },
    { offsetDays: -5, hour: 13, customer: 'Evergreen Ventures', method: 'Credit Card', status: 'Paid', discount: 25, taxRate: 0.08, lines: [['SF-CHR-010', 2], ['SF-DSK-011', 1], ['SF-PAD-016', 3]] },
    { offsetDays: -4, hour: 15, customer: 'Pulse Telemetry Ltd', method: 'Digital Wallet', status: 'Paid', discount: 0, taxRate: 0.08, lines: [['SF-KEY-003', 4], ['SF-CAM-013', 2], ['SF-CBL-015', 6]] },
    { offsetDays: -3, hour: 10, customer: 'Pacific Dental Clinic', method: 'Credit Card', status: 'Paid', discount: 50, taxRate: 0.08, lines: [['SF-LAP-001', 1], ['SF-MON-002', 2], ['SF-UPS-014', 1]] },
    { offsetDays: -2, hour: 17, customer: 'Vanguard Logistics', method: 'Bank Transfer', status: 'Paid', discount: 0, taxRate: 0.08, lines: [['SF-RTR-008', 1], ['SF-HDD-007', 2], ['SF-SSD-006', 2]] },
    { offsetDays: -1, hour: 12, customer: 'Clearwater Advisors', method: 'Credit Card', status: 'Paid', discount: 35, taxRate: 0.08, lines: [['SF-DOC-005', 2], ['SF-KEY-003', 3], ['SF-MOU-004', 3]] },
    { offsetDays: 0, hour: 9, customer: 'Skyline Software Inc', method: 'Credit Card', status: 'Paid', discount: 75, taxRate: 0.08, lines: [['SF-LAP-001', 2], ['SF-MON-002', 2], ['SF-CBL-015', 4]] },
    { offsetDays: 0, hour: 11, customer: 'Atlas Coworking Hub', method: 'Digital Wallet', status: 'Paid', discount: 0, taxRate: 0.08, lines: [['SF-CHR-010', 2], ['SF-CAM-013', 3], ['SF-PAD-016', 4]] },
  ];

  let nextSaleId = 1;
  let nextSaleItemId = 1;
  const dailyCounters = new Map<string, number>();

  const sales: Sale[] = plan.map((entry) => {
    const saleId = nextSaleId++;
    const saleDate = daysOffsetIso(entry.offsetDays, entry.hour);
    const dayKey = saleDate.slice(0, 10).replace(/-/g, '');
    const seq = (dailyCounters.get(dayKey) ?? 0) + 1;
    dailyCounters.set(dayKey, seq);

    const invoiceNumber = `INV-${dayKey}-${String(seq).padStart(4, '0')}`;
    let subTotal = 0;

    const items: SaleItem[] = entry.lines.map(([sku, quantity]) => {
      const prod = bySku.get(sku)!;
      const totalPrice = round2(prod.unitPrice * quantity);
      subTotal += totalPrice;
      return {
        saleItemId: nextSaleItemId++,
        saleId,
        productId: prod.productId,
        quantity,
        unitPrice: prod.unitPrice,
        totalPrice,
      };
    });

    subTotal = round2(subTotal);
    const discount = Math.min(entry.discount, subTotal);
    const tax = round2((subTotal - discount) * entry.taxRate);
    const grandTotal = round2(subTotal - discount + tax);

    return {
      saleId,
      invoiceNumber,
      customerName: entry.customer,
      saleDate,
      subTotal,
      discount,
      tax,
      grandTotal,
      paymentMethod: entry.method,
      paymentStatus: entry.status,
      items,
    };
  });

  return {
    nextProductId: products.length + 1,
    nextSaleId,
    nextSaleItemId,
    products,
    sales,
  };
}
