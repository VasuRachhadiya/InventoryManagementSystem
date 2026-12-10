import type { Product, Sale, StockFlowDatabase } from './types';

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatUsd(amount: number): string {
  return '$' + Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function filterSalesByDate(sales: Sale[], startDate?: string, endDate?: string): Sale[] {
  let result = sales;
  if (startDate) {
    const startMs = new Date(`${startDate}T00:00:00.000Z`).getTime();
    if (!Number.isNaN(startMs)) {
      result = result.filter((s) => new Date(s.saleDate).getTime() >= startMs);
    }
  }
  if (endDate) {
    const endDateObj = new Date(`${endDate}T00:00:00.000Z`);
    endDateObj.setUTCDate(endDateObj.getUTCDate() + 1);
    const endExclusiveMs = endDateObj.getTime();
    if (!Number.isNaN(endExclusiveMs)) {
      result = result.filter((s) => new Date(s.saleDate).getTime() < endExclusiveMs);
    }
  }
  return result;
}

export function getDashboardStats(db: StockFlowDatabase) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const totalProducts = db.products.length;
  const totalUnitsInStock = db.products.reduce((acc, p) => acc + p.stockQuantity, 0);
  const totalSalesRevenue = round2(db.sales.reduce((acc, s) => acc + s.grandTotal, 0));
  const totalUnitsSold = db.sales.reduce(
    (acc, s) => acc + s.items.reduce((sum, item) => sum + item.quantity, 0),
    0
  );

  const todaysSales = db.sales.filter((s) => s.saleDate.slice(0, 10) === todayStr);
  const todaysRevenue = round2(todaysSales.reduce((acc, s) => acc + s.grandTotal, 0));
  const todaysTransactions = todaysSales.length;
  const totalTransactions = db.sales.length;

  const lowStockAlerts = db.products
    .filter((p) => p.stockQuantity <= p.reorderLevel)
    .sort((a, b) => a.stockQuantity - b.stockQuantity || a.productName.localeCompare(b.productName));

  const outOfStockProductsCount = db.products.filter((p) => p.stockQuantity <= 0).length;

  // Last 14 calendar days
  const dailyMap = new Map<string, number>();
  for (const s of db.sales) {
    const day = s.saleDate.slice(0, 10);
    dailyMap.set(day, round2((dailyMap.get(day) ?? 0) + s.grandTotal));
  }

  const dailyChartLabels: string[] = [];
  const dailyChartRevenue: number[] = [];
  for (let offset = -13; offset <= 0; offset++) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const key = d.toISOString().slice(0, 10);
    dailyChartLabels.push(d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }));
    dailyChartRevenue.push(dailyMap.get(key) ?? 0);
  }

  // Monthly chart (last 6 months)
  const monthlyMap = new Map<string, { year: number; month: number; label: string; revenue: number }>();
  for (const s of db.sales) {
    const dt = new Date(s.saleDate);
    const year = dt.getUTCFullYear();
    const month = dt.getUTCMonth();
    const key = `${year}-${String(month + 1).padStart(2, '0')}`;
    const existing = monthlyMap.get(key);
    if (existing) {
      existing.revenue = round2(existing.revenue + s.grandTotal);
    } else {
      monthlyMap.set(key, {
        year,
        month,
        label: new Date(Date.UTC(year, month, 1)).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
        revenue: s.grandTotal,
      });
    }
  }
  const monthlySorted = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([, val]) => val);

  const productSales = getProductSalesReport(db);
  const recentTransactions = [...db.sales]
    .sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime() || b.saleId - a.saleId)
    .slice(0, 8);

  return {
    totalProducts,
    totalUnitsInStock,
    totalSalesRevenue,
    totalUnitsSold,
    todaysRevenue,
    todaysTransactions,
    totalTransactions,
    lowStockProductsCount: lowStockAlerts.length,
    outOfStockProductsCount,
    dailyChartLabels,
    dailyChartRevenue,
    monthlyChartLabels: monthlySorted.map((m) => m.label),
    monthlyChartRevenue: monthlySorted.map((m) => m.revenue),
    topSellingProducts: productSales.slice(0, 5),
    recentTransactions,
    lowStockAlerts,
  };
}

export function getDailyRevenueReport(db: StockFlowDatabase, startDate?: string, endDate?: string) {
  const filtered = filterSalesByDate(db.sales, startDate, endDate);
  const grouped = new Map<string, { saleDate: string; transactions: number; itemsSold: number; revenue: number }>();

  for (const s of filtered) {
    const day = s.saleDate.slice(0, 10);
    const itemQty = s.items.reduce((acc, i) => acc + i.quantity, 0);
    const cur = grouped.get(day);
    if (cur) {
      cur.transactions += 1;
      cur.itemsSold += itemQty;
      cur.revenue = round2(cur.revenue + s.grandTotal);
    } else {
      grouped.set(day, {
        saleDate: day,
        transactions: 1,
        itemsSold: itemQty,
        revenue: s.grandTotal,
      });
    }
  }

  const rows = Array.from(grouped.values())
    .sort((a, b) => b.saleDate.localeCompare(a.saleDate))
    .map((r) => ({
      ...r,
      averageTransactionValue: r.transactions > 0 ? round2(r.revenue / r.transactions) : 0,
    }));

  const totalRevenue = round2(rows.reduce((acc, r) => acc + r.revenue, 0));
  const totalTransactions = rows.reduce((acc, r) => acc + r.transactions, 0);
  const totalItemsSold = rows.reduce((acc, r) => acc + r.itemsSold, 0);

  return {
    rows,
    totalRevenue,
    totalTransactions,
    totalItemsSold,
    overallAverageTransaction: totalTransactions > 0 ? round2(totalRevenue / totalTransactions) : 0,
  };
}

export function getSalesSummaryReport(db: StockFlowDatabase, search?: string, startDate?: string, endDate?: string) {
  const productMap = new Map<number, Product>(db.products.map((p) => [p.productId, p]));
  const filteredSales = filterSalesByDate(db.sales, startDate, endDate);
  const term = (search ?? '').trim().toLowerCase();

  const items: Array<{
    saleItemId: number;
    saleId: number;
    invoiceNumber: string;
    customerName: string;
    saleDate: string;
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }> = [];

  for (const s of filteredSales) {
    for (const si of s.items) {
      const p = productMap.get(si.productId);
      const productName = p?.productName ?? `Product #${si.productId}`;
      const sku = p?.sku ?? '-';

      if (
        term &&
        !s.invoiceNumber.toLowerCase().includes(term) &&
        !s.customerName.toLowerCase().includes(term) &&
        !productName.toLowerCase().includes(term) &&
        !sku.toLowerCase().includes(term)
      ) {
        continue;
      }

      items.push({
        saleItemId: si.saleItemId,
        saleId: s.saleId,
        invoiceNumber: s.invoiceNumber,
        customerName: s.customerName,
        saleDate: s.saleDate,
        productName,
        sku,
        quantity: si.quantity,
        unitPrice: si.unitPrice,
        totalPrice: si.totalPrice,
      });
    }
  }

  items.sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime() || b.saleId - a.saleId);

  return {
    items,
    totalUnits: items.reduce((acc, i) => acc + i.quantity, 0),
    totalLineRevenue: round2(items.reduce((acc, i) => acc + i.totalPrice, 0)),
  };
}

export function getProductSalesReport(
  db: StockFlowDatabase,
  startDate?: string,
  endDate?: string,
  category?: string
) {
  const productMap = new Map<number, Product>(db.products.map((p) => [p.productId, p]));
  const filteredSales = filterSalesByDate(db.sales, startDate, endDate);
  const catFilter = (category ?? '').trim().toLowerCase();

  const grouped = new Map<
    number,
    {
      productId: number;
      productName: string;
      sku: string;
      category: string;
      currentStock: number;
      totalQuantitySold: number;
      totalRevenueGenerated: number;
      saleIds: Set<number>;
    }
  >();

  for (const s of filteredSales) {
    for (const si of s.items) {
      const p = productMap.get(si.productId);
      if (!p) continue;
      if (catFilter && p.category.toLowerCase() !== catFilter) continue;

      const cur = grouped.get(p.productId);
      if (cur) {
        cur.totalQuantitySold += si.quantity;
        cur.totalRevenueGenerated = round2(cur.totalRevenueGenerated + si.totalPrice);
        cur.saleIds.add(s.saleId);
      } else {
        grouped.set(p.productId, {
          productId: p.productId,
          productName: p.productName,
          sku: p.sku,
          category: p.category,
          currentStock: p.stockQuantity,
          totalQuantitySold: si.quantity,
          totalRevenueGenerated: si.totalPrice,
          saleIds: new Set([s.saleId]),
        });
      }
    }
  }

  return Array.from(grouped.values())
    .map((entry) => ({
      productId: entry.productId,
      productName: entry.productName,
      sku: entry.sku,
      category: entry.category,
      currentStock: entry.currentStock,
      totalQuantitySold: entry.totalQuantitySold,
      totalRevenueGenerated: entry.totalRevenueGenerated,
      transactionCount: entry.saleIds.size,
    }))
    .sort((a, b) => b.totalRevenueGenerated - a.totalRevenueGenerated || b.totalQuantitySold - a.totalQuantitySold);
}

export function getMonthlyRevenueReport(db: StockFlowDatabase, startDate?: string, endDate?: string) {
  const filteredSales = filterSalesByDate(db.sales, startDate, endDate);
  const grouped = new Map<
    string,
    {
      year: number;
      month: number;
      monthLabel: string;
      totalTransactions: number;
      totalItemsSold: number;
      totalRevenue: number;
    }
  >();

  for (const s of filteredSales) {
    const dt = new Date(s.saleDate);
    const year = dt.getUTCFullYear();
    const month = dt.getUTCMonth() + 1;
    const key = `${year}-${String(month).padStart(2, '0')}`;
    const itemQty = s.items.reduce((acc, i) => acc + i.quantity, 0);

    const cur = grouped.get(key);
    if (cur) {
      cur.totalTransactions += 1;
      cur.totalItemsSold += itemQty;
      cur.totalRevenue = round2(cur.totalRevenue + s.grandTotal);
    } else {
      grouped.set(key, {
        year,
        month,
        monthLabel: new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        }),
        totalTransactions: 1,
        totalItemsSold: itemQty,
        totalRevenue: s.grandTotal,
      });
    }
  }

  const rows = Array.from(grouped.values())
    .sort((a, b) => b.year - a.year || b.month - a.month)
    .map((r) => ({
      ...r,
      averageTransactionValue: r.totalTransactions > 0 ? round2(r.totalRevenue / r.totalTransactions) : 0,
    }));

  return {
    rows,
    totalTransactions: rows.reduce((acc, r) => acc + r.totalTransactions, 0),
    totalItemsSold: rows.reduce((acc, r) => acc + r.totalItemsSold, 0),
    totalRevenue: round2(rows.reduce((acc, r) => acc + r.totalRevenue, 0)),
  };
}
