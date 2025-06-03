import type { NextApiRequest, NextApiResponse } from 'next';
import { Product } from '../../../types/product';
import { AISearchService } from '../../../lib/services/ai-search.service';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { query, limit = 10 } = req.body;

  if (!query) {
    return res.status(400).json({ error: 'Query parameter is required' });
  }

  try {
    const aiSearchService = new AISearchService();
    const results = await aiSearchService.semanticSearch(query, limit);
    
    res.status(200).json({ products: results });
  } catch (error) {
    console.error('Semantic search error:', error);
    res.status(500).json({ error: 'Failed to perform semantic search' });
  }
}
