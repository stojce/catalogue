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
    
    const searchResults = await aiSearchService.search({
      query,
      filters,
      limit: limit || 20
    });
    
    res.status(200).json(searchResults);
  } catch (error) {
    console.error('AI Search Error:', error);
    res.status(500).json({ error: 'Internal server error during AI search' });
  }
}