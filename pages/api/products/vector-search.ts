import { NextApiRequest, NextApiResponse } from 'next';
import { VectorSearchService } from '../../../lib/services/vector-search.service';

const vectorSearchService = new VectorSearchService();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { queryVector, limit } = req.body;

    if (!Array.isArray(queryVector) || queryVector.length === 0) {
      return res.status(400).json({ message: 'Query vector is required and must be a non-empty array' });
    }

    const results = await vectorSearchService.searchByVector(queryVector, limit);
    
    res.status(200).json(results);
  } catch (error) {
    console.error('Vector search API error:', error);
    res.status(500).json({ 
      message: 'Internal server error during vector search',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb'
    }
  }
};