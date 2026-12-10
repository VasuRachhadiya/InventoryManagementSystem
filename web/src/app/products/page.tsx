import { ProductsManager } from '@/components/ProductsManager';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ stockFilter?: string }>;
}) {
  const { db } = await readDatabase();
  const params = await searchParams;
  return <ProductsManager initialProducts={db.products} initialStockFilter={params.stockFilter ?? ''} />;
}
