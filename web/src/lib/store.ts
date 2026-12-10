import { BlobPreconditionFailedError, get, put } from '@vercel/blob';
import { createSeedDatabase } from './seed';
import type { Product, Sale, SaleItem, SaleSubmissionInput, StockFlowDatabase } from './types';

const DB_BLOB_PATH = 'stockflow/database-v1.json';

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export class StoreValidationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function readDatabase(): Promise<{ db: StockFlowDatabase; etag: string }> {
  const existing = await get(DB_BLOB_PATH, {
    access: 'private',
    useCache: false,
  });

  if (existing && existing.statusCode === 200 && existing.stream) {
    const raw = await new Response(existing.stream).text();
    const parsed = JSON.parse(raw) as StockFlowDatabase;
    // Vercel Blob get() may return a weak ETag (W/"...") over compressed transport; normalize to strong ETag for ifMatch.
    return { db: parsed, etag: existing.blob.etag.replace(/^W\//, '') };
  }

  const seeded = createSeedDatabase();
  const created = await put(DB_BLOB_PATH, JSON.stringify(seeded), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  });

  return { db: seeded, etag: created.etag };
}

async function mutateDatabase<T>(
  mutator: (db: StockFlowDatabase) => T
): Promise<{ result: T; db: StockFlowDatabase }> {
  const maxAttempts = 5;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const { db, etag } = await readDatabase();
    const cloned = structuredClone(db);
    const result = mutator(cloned);

    try {
      await put(DB_BLOB_PATH, JSON.stringify(cloned), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        ifMatch: etag,
      });
      return { result, db: cloned };
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError && attempt < maxAttempts) {
        continue;
      }
      throw error;
    }
  }
  throw new Error('Failed to persist state due to concurrent updates.');
}

export async function createProductRecord(input: {
  productName: string;
  sku: string;
  description?: string;
  category: string;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel: number;
}): Promise<Product> {
  const productName = (input.productName ?? '').trim();
  const sku = (input.sku ?? '').trim().toUpperCase();
  const category = (input.category ?? '').trim();
  const description = (input.description ?? '').trim();
  const unitPrice = round2(Number(input.unitPrice));
  const stockQuantity = Math.trunc(Number(input.stockQuantity));
  const reorderLevel = Math.trunc(Number(input.reorderLevel));

  if (productName.length < 2) throw new StoreValidationError('Product name must be at least 2 characters.');
  if (!/^[A-Z0-9\-_]{2,50}$/.test(sku)) {
    throw new StoreValidationError('SKU must be 2–50 characters using letters, numbers, hyphens, or underscores.');
  }
  if (category.length < 2) throw new StoreValidationError('Category is required.');
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
    throw new StoreValidationError('Unit price must be greater than zero.');
  }
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
    throw new StoreValidationError('Stock quantity cannot be negative.');
  }
  if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
    throw new StoreValidationError('Reorder level cannot be negative.');
  }

  const { result } = await mutateDatabase((db) => {
    if (db.products.some((p) => p.sku.toUpperCase() === sku)) {
      throw new StoreValidationError(`A product with SKU '${sku}' already exists. SKU must be unique.`, 409);
    }

    const now = new Date().toISOString();
    const product: Product = {
      productId: db.nextProductId++,
      productName,
      sku,
      description,
      category,
      unitPrice,
      stockQuantity,
      reorderLevel,
      createdAt: now,
      updatedAt: now,
    };
    db.products.push(product);
    return product;
  });

  return result;
}

export async function updateProductRecord(
  productId: number,
  input: {
    productName: string;
    sku: string;
    description?: string;
    category: string;
    unitPrice: number;
    stockQuantity: number;
    reorderLevel: number;
  }
): Promise<Product> {
  const productName = (input.productName ?? '').trim();
  const sku = (input.sku ?? '').trim().toUpperCase();
  const category = (input.category ?? '').trim();
  const description = (input.description ?? '').trim();
  const unitPrice = round2(Number(input.unitPrice));
  const stockQuantity = Math.trunc(Number(input.stockQuantity));
  const reorderLevel = Math.trunc(Number(input.reorderLevel));

  if (productName.length < 2) throw new StoreValidationError('Product name must be at least 2 characters.');
  if (!/^[A-Z0-9\-_]{2,50}$/.test(sku)) {
    throw new StoreValidationError('SKU must be 2–50 characters using letters, numbers, hyphens, or underscores.');
  }
  if (category.length < 2) throw new StoreValidationError('Category is required.');
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
    throw new StoreValidationError('Unit price must be greater than zero.');
  }
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
    throw new StoreValidationError('Stock quantity cannot be negative.');
  }
  if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
    throw new StoreValidationError('Reorder level cannot be negative.');
  }

  const { result } = await mutateDatabase((db) => {
    const existing = db.products.find((p) => p.productId === productId);
    if (!existing) throw new StoreValidationError('Product not found.', 404);

    if (db.products.some((p) => p.productId !== productId && p.sku.toUpperCase() === sku)) {
      throw new StoreValidationError(`Another product already uses SKU '${sku}'.`, 409);
    }

    existing.productName = productName;
    existing.sku = sku;
    existing.description = description;
    existing.category = category;
    existing.unitPrice = unitPrice;
    existing.stockQuantity = stockQuantity;
    existing.reorderLevel = reorderLevel;
    existing.updatedAt = new Date().toISOString();
    return existing;
  });

  return result;
}

export async function deleteProductRecord(productId: number): Promise<void> {
  await mutateDatabase((db) => {
    const idx = db.products.findIndex((p) => p.productId === productId);
    if (idx === -1) throw new StoreValidationError('Product not found.', 404);

    const referenced = db.sales.some((s) => s.items.some((si) => si.productId === productId));
    if (referenced) {
      throw new StoreValidationError(
        'Cannot delete this product because it appears in historical sales invoices. Set stock quantity to 0 instead.',
        409
      );
    }

    db.products.splice(idx, 1);
  });
}

export async function processSaleRecord(input: SaleSubmissionInput): Promise<Sale> {
  const customerName = (input.customerName ?? '').trim();
  if (customerName.length < 2) throw new StoreValidationError('Customer name is required.');

  const discount = round2(Number(input.discount ?? 0));
  const tax = round2(Number(input.tax ?? 0));
  if (!Number.isFinite(discount) || discount < 0) throw new StoreValidationError('Discount cannot be negative.');
  if (!Number.isFinite(tax) || tax < 0) throw new StoreValidationError('Tax cannot be negative.');

  const rawItems = Array.isArray(input.items) ? input.items : [];
  if (rawItems.length === 0) throw new StoreValidationError('Please add at least one product to the sale.');

  // Reject any invalid/negative line item BEFORE grouping duplicate products
  for (const item of rawItems) {
    const pid = Math.trunc(Number(item.productId));
    const qty = Math.trunc(Number(item.quantity));
    if (!Number.isInteger(pid) || pid <= 0) {
      throw new StoreValidationError('All sale lines must have a valid product selected.');
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new StoreValidationError('Item quantity must be at least 1 (negative or zero quantities are not allowed).');
    }
  }

  // Consolidate duplicate product entries
  const consolidated = new Map<number, number>();
  for (const item of rawItems) {
    const pid = Math.trunc(Number(item.productId));
    const qty = Math.trunc(Number(item.quantity));
    consolidated.set(pid, (consolidated.get(pid) ?? 0) + qty);
  }

  const { result } = await mutateDatabase((db) => {
    const productMap = new Map(db.products.map((p) => [p.productId, p]));
    const nowIso = new Date().toISOString();
    const saleDateObj = input.saleDate ? new Date(input.saleDate) : new Date();
    const saleDate = Number.isNaN(saleDateObj.getTime()) ? nowIso : saleDateObj.toISOString();

    const deductions: Array<{ product: Product; qty: number }> = [];
    let subTotal = 0;

    for (const [productId, qty] of consolidated.entries()) {
      const product = productMap.get(productId);
      if (!product) {
        throw new StoreValidationError(`Selected product (ID: ${productId}) could not be found.`, 404);
      }
      if (product.stockQuantity <= 0) {
        throw new StoreValidationError(`'${product.productName}' (${product.sku}) is currently out of stock.`);
      }
      if (qty > product.stockQuantity) {
        throw new StoreValidationError(
          `Insufficient stock for '${product.productName}' (${product.sku}). Requested: ${qty}, Available: ${product.stockQuantity}.`
        );
      }
      subTotal += round2(product.unitPrice * qty);
      deductions.push({ product, qty });
    }

    subTotal = round2(subTotal);
    if (discount > subTotal) {
      throw new StoreValidationError(`Discount ($${discount.toFixed(2)}) cannot exceed subtotal ($${subTotal.toFixed(2)}).`);
    }

    const saleId = db.nextSaleId++;
    const dateKey = saleDate.slice(0, 10).replace(/-/g, '');
    const prefix = `INV-${dateKey}-`;
    let seq = db.sales.filter((s) => s.invoiceNumber.startsWith(prefix)).length + 1;
    let invoiceNumber = `${prefix}${String(seq).padStart(4, '0')}`;
    while (db.sales.some((s) => s.invoiceNumber === invoiceNumber)) {
      seq++;
      invoiceNumber = `${prefix}${String(seq).padStart(4, '0')}`;
    }

    const saleItems: SaleItem[] = deductions.map(({ product, qty }) => {
      product.stockQuantity -= qty;
      product.updatedAt = nowIso;
      return {
        saleItemId: db.nextSaleItemId++,
        saleId,
        productId: product.productId,
        quantity: qty,
        unitPrice: product.unitPrice,
        totalPrice: round2(product.unitPrice * qty),
      };
    });

    const grandTotal = round2(subTotal - discount + tax);

    const sale: Sale = {
      saleId,
      invoiceNumber,
      customerName,
      saleDate,
      subTotal,
      discount,
      tax,
      grandTotal,
      paymentMethod: (input.paymentMethod || 'Credit Card').trim(),
      paymentStatus: (input.paymentStatus || 'Paid').trim(),
      items: saleItems,
    };

    db.sales.push(sale);
    return sale;
  });

  return result;
}
