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
  semanticScore: number;
  relatedQueries: string[];
}

export class AISearchService {
  private readonly apiUrl: string;
  private readonly apiKey: string;
  private readonly defaultLimit = 20;

  constructor() {
    if (!process.env.AI_SEARCH_API_URL) {
      throw new Error('AI_SEARCH_API_URL environment variable is required');
    }
    if (!process.env.AI_SEARCH_API_KEY) {
      throw new Error('AI_SEARCH_API_KEY environment variable is required');
    }
    
    this.apiUrl = process.env.AI_SEARCH_API_URL;
    this.apiKey = process.env.AI_SEARCH_API_KEY;
  }

  async search(request: AISearchRequest): Promise<AISearchResponse> {
    const startTime = Date.now();
    
    try {
      const response = await fetch(`${this.apiUrl}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          query: request.query,
          filters: request.filters || {},
          limit: request.limit || this.defaultLimit,
        }),
      });

      if (!response.ok) {
        console.error(`AI Search API error: ${response.status} - ${response.statusText}`);
        
        if (response.status >= 500) {
          throw new Error('Search service temporarily unavailable');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded, please try again later');
        } else {
          throw new Error(`Search failed: ${response.statusText}`);
        }
      }

      const data: AISearchResponse = await response.json();
      
      console.log(`AI search completed in ${Date.now() - startTime}ms for query: ${request.query}`);
      
      return {
        products: data.products || [],
        semanticScore: data.semanticScore || 0,
        relatedQueries: data.relatedQueries || [],
      };
    } catch (error) {
      console.error('AISearchService.search error:', error);
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error occurred while searching');
      }
      
      throw error;
    }
  }

  async validateQuery(query: string): Promise<boolean> {
    if (!query || query.trim().length < 2) {
      return false;
    }
    
    // Basic validation for potentially malicious input
    const dangerousPatterns = [/javascript:/i, /data:/i, /vbscript:/i, /<script/i];
    return !dangerousPatterns.some(pattern => pattern.test(query));
  }
}