import type { NextApiRequest, NextApiResponse } from 'next';
import { Product } from '../../../types/product';
import { AISearchService } from '../../../lib/services/ai-search.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{ products: Product[]; total: number; queryVector?: number[] }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ products: [], total: 0 });
  }

  const { query, filters = {}, limit = 20, offset = 0 } = req.body;

  try {
    const aiSearchService = new AISearchService();
    
    // Perform semantic search using AI embeddings
    const result = await aiSearchService.semanticSearch(query, {
      filters,
      limit,
      offset
    });

    res.status(200).json(result);
  } catch (error) {
    console.error('Semantic search error:', error);
    res.status(500).json({ 
      products: [], 
      total: 0,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
}
