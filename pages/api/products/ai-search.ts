import { NextApiRequest, NextApiResponse } from 'next';
import { AISearchService } from '../../../lib/services/ai-search.service';

const aiSearchService = new AISearchService();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { query, filters, limit } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }
    
    // Validate the query to prevent XSS and other attacks
    const isValidQuery = await aiSearchService.validateQuery(query);
    if (!isValidQuery) {
      return res.status(400).json({ error: 'Invalid query provided' });
    }

    const result = await aiSearchService.search({
      query,
      filters,
      limit,
    });

    res.status(200).json(result);
  } catch (error) {
    console.error('AI Search API error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('Rate limit')) {
        return res.status(429).json({ error: error.message });
      }
      
      return res.status(500).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Internal server error during AI search' });
  }
}