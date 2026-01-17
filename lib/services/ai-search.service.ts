import { Product } from '../types/product';

interface AISearchRequest {
  query: string;
  filters?: Record<string, any>;
  limit?: number;
}

interface AISearchResponse {
  products: Product[];
  confidenceScore: number;
  searchTermsUsed: string[];
}

export class AISearchService {
  private readonly API_BASE_URL = process.env.AI_SEARCH_API_URL || 'http://localhost:3001';
  private readonly API_KEY = process.env.AI_SEARCH_API_KEY;

  constructor() {
    if (!this.API_KEY) {
      console.warn('AI Search API key not found - search functionality may be limited');
    }
  }

  async searchProducts(request: AISearchRequest): Promise<AISearchResponse> {
    try {
      const response = await fetch(`${this.API_BASE_URL}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({
          query: request.query,
          filters: request.filters,
          limit: request.limit || 20,
        }),
      });

      if (!response.ok) {
        throw new Error(`AI search failed with status: ${response.status} - ${response.statusText}`);
      }

      const result: AISearchResponse = await response.json();
      
      // Validate response structure
      if (!Array.isArray(result.products)) {
        throw new Error('Invalid response format: products array missing');
      }

      return {
        ...result,
        products: result.products.map(this.validateProduct),
      };
    } catch (error) {
      console.error('Error in AI search service:', error);
      
      // Fallback to basic search if AI fails
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.warn('Network error occurred, attempting fallback search...');
        return this.fallbackSearch(request);
      }
      
      throw error;
    }
  }

  private validateProduct(product: any): Product {
    if (!product.id || !product.name) {
      throw new Error('Invalid product object: missing required fields');
    }
    
    return {
      id: String(product.id),
      name: String(product.name),
      description: product.description || '',
      price: parseFloat(product.price) || 0,
      category: product.category || 'uncategorized',
      tags: Array.isArray(product.tags) ? product.tags : [],
      createdAt: product.createdAt || new Date().toISOString(),
      updatedAt: product.updatedAt || new Date().toISOString(),
    };
  }

  private async fallbackSearch(request: AISearchRequest): Promise<AISearchResponse> {
    // Implementation of basic fallback search
    console.log('Using fallback search for query:', request.query);
    return {
      products: [],
      confidenceScore: 0.5,
      searchTermsUsed: [request.query],
    };
  }
}
