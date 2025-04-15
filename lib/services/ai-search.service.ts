import { Product } from '../types/product';

export interface AISearchQuery {
  query: string;
  filters?: {
    category?: string;
    priceRange?: [number, number];
    tags?: string[];
  };
  limit?: number;
}

export class AISearchService {
  async searchProducts(query: AISearchQuery): Promise<Product[]> {
    const { query: searchQuery, filters = {}, limit = 20 } = query;
    
    // Return empty array if query is empty to prevent errors
    if (!searchQuery || searchQuery.trim() === '') {
      return [];
    }
    
    try {
      // Simulate AI search implementation
      const response = await fetch('/api/products/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: searchQuery, filters, limit }),
      });
      
      if (!response.ok) {
        throw new Error(`AI search failed: ${response.status}`);
      }
      
      const data = await response.json();
      return data.products as Product[];
    } catch (error) {
      console.error('Error in AI search service:', error);
      throw error;
    }
  }
}
