import { NextResponse } from 'next/server';
import { readDatabase } from '@/lib/store';

export async function GET() {
  try {
    const { db } = await readDatabase();
    return NextResponse.json({
      status: 'Online',
      storage: 'Vercel Blob (Private Store)',
      storeConfigured: Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN),
      productsCount: db.products.length,
      salesCount: db.sales.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Storage connection error';
    return NextResponse.json({ status: 'Error', error: message }, { status: 500 });
  }
}
