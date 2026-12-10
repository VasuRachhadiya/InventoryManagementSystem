import { NextResponse } from 'next/server';
import { createProductRecord, readDatabase, StoreValidationError } from '@/lib/store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get('search') ?? '').trim().toLowerCase();
    const category = (searchParams.get('category') ?? '').trim().toLowerCase();
    const stockFilter = (searchParams.get('stockFilter') ?? '').trim().toLowerCase();

    const { db } = await readDatabase();
    let products = db.products;

    if (search) {
      products = products.filter(
        (p) => p.productName.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search)
      );
    }
    if (category) {
      products = products.filter((p) => p.category.toLowerCase() === category);
    }
    if (stockFilter === 'low') {
      products = products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= p.reorderLevel);
    } else if (stockFilter === 'out') {
      products = products.filter((p) => p.stockQuantity <= 0);
    } else if (stockFilter === 'alert') {
      products = products.filter((p) => p.stockQuantity <= p.reorderLevel);
    } else if (stockFilter === 'healthy') {
      products = products.filter((p) => p.stockQuantity > p.reorderLevel);
    }

    products = [...products].sort((a, b) => {
      const aAlert = a.stockQuantity <= a.reorderLevel ? 0 : 1;
      const bAlert = b.stockQuantity <= b.reorderLevel ? 0 : 1;
      return aAlert - bAlert || a.productName.localeCompare(b.productName);
    });

    return NextResponse.json({ products });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load products.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const created = await createProductRecord(body);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    if (error instanceof StoreValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    const message = error instanceof Error ? error.message : 'Failed to create product.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
