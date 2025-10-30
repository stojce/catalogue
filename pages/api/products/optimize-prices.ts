import type { NextApiRequest, NextApiResponse } from 'next';
import { PricingOptimizationService } from '../../../lib/services/pricing-optimization.service';
import { Product } from '../../../types/product';

const pricingService = new PricingOptimizationService();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { products }: { products: Product[] } = req.body;
    
    if (!products || !Array.isArray(products)) {
      return res.status(400).json({ message: 'Products array is required' });
    }
    
    console.log(`Starting optimization for ${products.length} products`);
    
    const optimizedProducts = await pricingService.optimizeProductPrices(products);
    
    console.log(`Successfully optimized prices for ${optimizedProducts.length} products`);
    
    return res.status(200).json({
      success: true,
      optimizedProducts,
      count: optimizedProducts.length,
    });
  } catch (error: any) {
    console.error('Error optimizing prices:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to optimize product prices',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}
