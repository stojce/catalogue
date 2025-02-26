import { NextApiRequest, NextApiResponse } from 'next';
import { Product } from '../../../types/product';
import { catalogGenerationService } from '../../../lib/services/catalog-generation.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      q = '',
      category,
      minPrice,
      maxPrice,
      tags,
      sortBy = 'name',
      sortOrder = 'asc',
      page = '1',
      limit = '20',
    } = req.query;

    // Parse numeric values
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const minPriceNum = minPrice ? parseFloat(minPrice as string) : undefined;
    const maxPriceNum = maxPrice ? parseFloat(maxPrice as string) : undefined;
    
    // Parse tags array
    const tagList = Array.isArray(tags) ? tags : [tags];
    
    const products = await catalogGenerationService.searchProducts({
      query: q as string,
      category: category as string,
      minPrice: minPriceNum,
      maxPrice: maxPriceNum,
      tags: tagList.filter(tag => tag !== undefined) as string[],
      sortBy: sortBy as keyof Product | 'relevance',
      sortOrder: sortOrder === 'desc' ? 'desc' : 'asc',
      page: pageNum,
      limit: limitNum,
    });

    res.status(200).json(products);
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ error: 'Failed to search products' });
  }
}
