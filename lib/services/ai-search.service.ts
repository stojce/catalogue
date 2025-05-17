import { Product } from '../types/product';

interface AISearchRequest {
  query: string;
  filters?: {
    category?: string;
    priceRange?: [number, number];
    tags?: string[];
  };
  limit?: number;
}

interface AISearchResponse {
  products: Product[];
  relevanceScore: number[];
  metadata: {
    queryTokens: string[];
    searchVectors: number[];
    processingTime: number;
  };
}

export class AISearchService {
  private static readonly API_ENDPOINT = process.env.AI_SEARCH_API_URL || 'http://localhost:3001/ai/search';
  private static readonly API_KEY = process.env.AI_SEARCH_API_KEY;

  static async searchProducts(request: AISearchRequest): Promise<AISearchResponse> {
    const startTime = Date.now();
    
    try {
      if (!this.API_KEY) {
        throw new Error('AI Search API key is not configured');
      }

      const response = await fetch(this.API_ENDPOINT, {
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
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`AI search failed: ${response.status} - ${errorData.message || response.statusText}`);
      }

      const data: AISearchResponse = await response.json();
      
      // Validate response structure
      if (!Array.isArray(data.products) || typeof data.relevanceScore !== 'object') {
        throw new Error('Invalid response format from AI search service');
      }

      return {
        ...data,
        metadata: {
          ...data.metadata,
          processingTime: Date.now() - startTime,
        },
      };
    } catch (error) {
      console.error('AI Search Service Error:', {
        query: request.query,
        filters: request.filters,
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : String(error),
      });
      
      // Return empty results on error but log for monitoring
      return {
        products: [],
        relevanceScore: [],
        metadata: {
          queryTokens: [],
          searchVectors: [],
          processingTime: Date.now() - startTime,
        },
      };
    }
  }

  static async generateSearchRecommendations(userId: string, recentSearches: string[]): Promise<string[]> {
    try {
      if (!this.API_KEY) {
        throw new Error('AI Search API key is not configured');
      }

      const response = await fetch(`${this.API_ENDPOINT}/recommendations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({ userId, recentSearches }),
      });

      if (!response.ok) {
        throw new Error(`Recommendations API failed: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data.recommendations) ? data.recommendations : [];
    } catch (error) {
      console.error('AI Recommendations Service Error:', error);
      return [];
    }
  }
}