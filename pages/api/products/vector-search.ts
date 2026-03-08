import { NextApiRequest, NextApiResponse } from 'next';
import { VectorSearchService } from '../../../lib/services/vector-search.service';
import { Product } from '../../../types/product';

// In a real application, this would come from your database
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Premium Wireless Headphones',
    description: 'High-quality wireless headphones with noise cancellation',
    price: 299.99,
    category: 'Electronics',
    tags: ['audio', 'wireless'],
    inventory: 50,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    name: 'Smart Fitness Watch',
    description: 'Track your health and fitness with this advanced smartwatch',
    price: 199.99,
    category: 'Wearables',
    tags: ['fitness', 'health'],
    inventory: 30,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { query, topK = 10 } = req.body;

  if (!query) {
    return res.status(400).json({ error: 'Query parameter is required' });
  }

  try {
    const searchService = new VectorSearchService(process.env.OPENAI_API_KEY || '');
    const results = await searchService.search(query, mockProducts, topK);
    
    res.status(200).json(results);
  } catch (error) {
    console.error('Vector search error:', error);
    res.status(500).json({ error: 'Failed to perform vector search' });
  }
}