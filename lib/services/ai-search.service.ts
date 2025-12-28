import { Product } from '../types/product';

export interface AISearchOptions {
  limit?: number;
  minConfidence?: number;
}

export class AISearchService {
  private static readonly MIN_CONFIDENCE = 0.3;
  private static readonly DEFAULT_LIMIT = 20;

  async searchProducts(query: string, options: AISearchOptions = {}): Promise<Product[]> {
    // Handle null, undefined, or empty query strings
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return [];
    }

    const processedQuery = query.trim();
    
    // Validate inputs
    if (options.minConfidence && (options.minConfidence < 0 || options.minConfidence > 1)) {
      throw new Error('minConfidence must be between 0 and 1');
    }

    // In a real implementation, we would call our AI search backend here
    // For now, simulate the search behavior
    try {
      // Mock search implementation
      const products: Product[] = [];
      
      // Add mock products if there's a meaningful query
      if (processedQuery.length > 0) {
        const confidence = Math.random();
        const minConfidence = options.minConfidence ?? AISearchService.MIN_CONFIDENCE;
        
        if (confidence >= minConfidence) {
          // Simulate finding matching products
          for (let i = 0; i < Math.min(options.limit ?? AISearchService.DEFAULT_LIMIT, 5); i++) {
            products.push({
              id: `mock-${i}-${Date.now()}`,
              name: `${processedQuery} Product ${i + 1}`,
              description: `This is a mock product related to your search for "${processedQuery}"`,
              price: 19.99 + (i * 5),
              category: 'mock-category',
              tags: [processedQuery.toLowerCase(), 'mock'],
              inventory: 100 - (i * 10),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
          }
        }
      }
      
      return products;
    } catch (error) {
      console.error('Error performing AI search:', error);
      return [];
    }
  }
}
