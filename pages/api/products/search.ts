import { NextApiRequest, NextApiResponse } from 'next';
import { Product } from '../../../types/product';
import { AISearchService } from '../../../lib/services/ai-search.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { query, category, tags, minPrice, maxPrice, page = '1', limit = '20' } = req.query;

  try {
    const searchService = new AISearchService();
    
    const filters = {
      query: query ? String(query) : undefined,
      category: category ? String(category) : undefined,
      tags: tags ? String(tags).split(',') : [],
      minPrice: minPrice ? parseFloat(String(minPrice)) : undefined,
      maxPrice: maxPrice ? parseFloat(String(maxPrice)) : undefined,
      page: parseInt(String(page), 10),
      limit: Math.min(parseInt(String(limit), 10), 100), // Max 100 items per request
    };

    const result = await searchService.searchProducts(filters);
    
    res.status(200).json(result);
  } catch (error) {
    console.error('Search API Error:', error);
    res.status(500).json({ error: 'Failed to search products' });
  }
}
