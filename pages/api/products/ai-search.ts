import type { NextApiRequest, NextApiResponse } from 'next';
import { AISearchService } from '../../../lib/services/ai-search.service';
import { Product } from '../../../types/product';

const aiSearchService = new AISearchService();

interface RequestBody {
  query: string;
  filters?: Record<string, any>;
  limit?: number;
}

interface APIResponse {
  products: Product[];
  confidenceScore: number;
  searchTermsUsed: string[];
  timestamp: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<APIResponse | { error: string }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { query, filters, limit }: RequestBody = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Query is required and must be a string' });
    }

    const result = await aiSearchService.searchProducts({
      query,
      filters,
      limit: limit ? Math.min(limit, 100) : 20, // Cap at 100 results
    });

    res.status(200).json({
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('AI Search API Error:', error);
    res.status(500).json({ 
      error: 'Internal server error during AI search',
      ...(process.env.NODE_ENV === 'development' && { details: error.message })
    });
  }
}