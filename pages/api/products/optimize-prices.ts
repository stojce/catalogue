import { NextApiRequest, NextApiResponse } from 'next';
import { PricingOptimizationService } from '@/lib/services/pricing-optimization.service';
import { Product } from '@/types/product';

const pricingService = new PricingOptimizationService();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { products }: { products: Product[] } = req.body;

    if (!products || !Array.isArray(products)) {
      return res.status(400).json({ error: 'Products array is required' });
    }

    const optimizedProducts = await pricingService.optimizeProductPrices(products);
    
    res.status(200).json({
      success: true,
      optimizedProducts,
      totalOptimized: optimizedProducts.length
    });
  } catch (error) {
    console.error('Error optimizing prices:', error);
    res.status(500).json({ error: 'Failed to optimize product prices' });
  }
}