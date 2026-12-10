import { NextResponse } from 'next/server';
import { processSaleRecord, readDatabase, StoreValidationError } from '@/lib/store';

export async function GET() {
  try {
    const { db } = await readDatabase();
    const sales = [...db.sales].sort(
      (a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime() || b.saleId - a.saleId
    );
    return NextResponse.json({ sales });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load sales.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sale = await processSaleRecord(body);
    return NextResponse.json({ sale }, { status: 201 });
  } catch (error) {
    if (error instanceof StoreValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    const message = error instanceof Error ? error.message : 'Failed to process sale.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
