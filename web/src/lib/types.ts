export interface Product {
  productId: number;
  productName: string;
  sku: string;
  description: string;
  category: string;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel: number;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  saleItemId: number;
  saleId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Sale {
  saleId: number;
  invoiceNumber: string;
  customerName: string;
  saleDate: string;
  subTotal: number;
  discount: number;
  tax: number;
  grandTotal: number;
  paymentMethod: string;
  paymentStatus: string;
  items: SaleItem[];
}

export interface StockFlowDatabase {
  nextProductId: number;
  nextSaleId: number;
  nextSaleItemId: number;
  products: Product[];
  sales: Sale[];
}

export interface SaleSubmissionInput {
  customerName: string;
  saleDate?: string;
  discount: number;
  tax: number;
  paymentMethod: string;
  paymentStatus: string;
  items: Array<{
    productId: number;
    quantity: number;
  }>;
}
