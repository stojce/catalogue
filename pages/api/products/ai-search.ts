import type { NextApiRequest, NextApiResponse } from 'next';
import { AISearchService } from '../../../lib/services/ai-search.service';
import { Product } from '../../../types/product';

interface AISearchResponse {
  products: Product[];
  relevanceScore: number;
  searchTerms: string[];
  count: number;
}

const aiSearchService = new AISearchService();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AISearchResponse | { error: string }>
) {
  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const { q } = req.query;
    
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const result = await aiSearchService.searchProducts(q);
    
    return res.status(200).json({
      ...result,
      count: result.products.length
    });
  } catch (error) {
    console.error('AI Search Error:', error);
    return res.status(500).json({ error: 'Internal server error during AI search' });
  }
}