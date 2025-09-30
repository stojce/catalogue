import { NextApiRequest, NextApiResponse } from 'next';
import { VectorSearchService } from '../../../lib/services/vector-search.service';
import { Product } from '../../../types/product';

const vectorSearchService = new VectorSearchService();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { queryEmbedding, products } = req.body;

    if (!queryEmbedding || !Array.isArray(queryEmbedding)) {
      return res.status(400).json({ error: 'Query embedding is required and must be an array' });
    }
    
    if (!products || !Array.isArray(products)) {
      return res.status(400).json({ error: 'Products array is required' });
    }
    
    const results = await vectorSearchService.searchByEmbedding(queryEmbedding, products);
    
    res.status(200).json({ results });
  } catch (error) {
    console.error('Vector search API error:', error);
    
    if (error.message.includes('dimension')) {
      return res.status(400).json({ error: error.message });
    }
    
    return res.status(500).json({ error: 'Internal server error during vector search' });
  }
}