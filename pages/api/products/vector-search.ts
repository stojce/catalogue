// pages/api/products/vector-search.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { VectorSearchService } from '../../../lib/services/vector-search.service';
import { ProductService } from '../../../lib/services/product-processing.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { query, limit = 10 } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const productService = new ProductService();
    const allProducts = await productService.getAllProducts();
    
    const vectorSearchService = VectorSearchService.getInstance();
    // Initialize embeddings if needed
    if (vectorSearchService['embeddings'].size === 0) {
      await vectorSearchService.initializeFromProducts(allProducts);
    }
    
    const results = await vectorSearchService.search(query, allProducts, limit);
    
    res.status(200).json({ results });
  } catch (error) {
    console.error('Error performing vector search:', error);
    res.status(500).json({ error: 'Failed to perform vector search' });
  }
}