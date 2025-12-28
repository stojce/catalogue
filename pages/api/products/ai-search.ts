import type { NextApiRequest, NextApiResponse } from 'next';
import { AISearchService } from '../../../lib/services/ai-search.service';
import { Product } from '../../../types/product';

const aiSearchService = new AISearchService();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Product[] | { error: string }>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { q, limit, minConfidence } = req.query;
    
    // Extract query string and ensure it's a string
    const queryString = typeof q === 'string' ? q : '';
    
    // Parse optional parameters
    const parsedLimit = limit ? parseInt(limit as string, 10) : undefined;
    const parsedMinConfidence = minConfidence ? parseFloat(minConfidence as string) : undefined;
    
    // Validate parameters
    if (parsedLimit && isNaN(parsedLimit)) {
      return res.status(400).json({ error: 'Invalid limit parameter' });
    }
    
    if (parsedMinConfidence && isNaN(parsedMinConfidence)) {
      return res.status(400).json({ error: 'Invalid minConfidence parameter' });
    }
    
    const options = {
      limit: parsedLimit,
      minConfidence: parsedMinConfidence,
    };
    
    // Filter out undefined values
    Object.keys(options).forEach(key => {
      if (options[key as keyof typeof options] === undefined) {
        delete options[key as keyof typeof options];
      }
    });
    
    const results = await aiSearchService.searchProducts(queryString, options);
    
    res.status(200).json(results);
  } catch (error) {
    console.error('AI Search API Error:', error);
    res.status(500).json({ error: 'Internal server error during AI search' });
  }
}
