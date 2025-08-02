import type { NextApiRequest, NextApiResponse } from 'next';
import { Product } from '@/types/product';
import { CatalogValidationService } from '@/lib/services/catalog-validation.service';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { products }: { products: Product[] } = req.body;

    if (!products || !Array.isArray(products)) {
      return res.status(400).json({ error: 'Products array is required' });
    }

    const validation = CatalogValidationService.validateCatalog(products);

    res.status(200).json(validation);
  } catch (error) {
    console.error('Catalog validation error:', error);
    res.status(500).json({ error: 'Internal server error during validation' });
  }
}