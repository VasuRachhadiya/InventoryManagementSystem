import { NewSaleForm } from '@/components/NewSaleForm';
import { readDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function NewSalePage() {
  const { db } = await readDatabase();
  const sortedProducts = [...db.products].sort((a, b) => a.productName.localeCompare(b.productName));
  return <NewSaleForm products={sortedProducts} />;
}
