import { NextApiRequest, NextApiResponse } from 'next';
import { Product } from '@/types/product';
import { AISearchService } from '@/lib/services/ai-search.service';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { query, filters = {}, limit = 20 } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Query is required and must be a string' });
    }

    const searchResults = await AISearchService.searchProducts(query, filters, limit);
    
    res.status(200).json({ results: searchResults });
  } catch (error) {
    console.error('AI Search API Error:', error);
    res.status(500).json({ error: 'Internal server error during AI search' });
  }
}
