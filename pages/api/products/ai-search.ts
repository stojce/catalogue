import { NextApiRequest, NextApiResponse } from 'next';
import { Product } from '@/types/product';
import { AISearchService } from '@/lib/services/ai-search.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { query, filters = {}, limit = 20 } = req.body;

  if (!query) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  try {
    const results = await AISearchService.searchProducts(query, filters, limit);
    
    res.status(200).json({
      query,
      results,
      total: results.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI Search Error:', error);
    res.status(500).json({ error: 'Internal server error during AI search' });
  }
}
