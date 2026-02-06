import { Product } from '../types/product';

interface AISearchResult {
  products: Product[];
  confidenceScore: number;
  searchTerms: string[];
}

export class AISearchService {
  private readonly API_BASE_URL: string;
  private readonly API_KEY: string;

  constructor() {
    if (!process.env.AI_SEARCH_API_URL) {
      throw new Error('AI_SEARCH_API_URL environment variable is required');
    }
    if (!process.env.AI_SEARCH_API_KEY) {
      throw new Error('AI_SEARCH_API_KEY environment variable is required');
    }
    
    this.API_BASE_URL = process.env.AI_SEARCH_API_URL;
    this.API_KEY = process.env.AI_SEARCH_API_KEY;
  }

  async search(query: string, filters?: Record<string, any>): Promise<AISearchResult> {
    try {
      const response = await fetch(`${this.API_BASE_URL}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({ query, filters }),
      });

      if (!response.ok) {
        const errorMessage = `AI Search API error: ${response.status} - ${response.statusText}`;
        console.error(errorMessage);
        throw new Error(errorMessage);
      }

      const result = await response.json();
      
      // Validate the response structure
      if (!result.products || !Array.isArray(result.products)) {
        throw new Error('Invalid response format from AI search API');
      }

      return {
        products: result.products,
        confidenceScore: result.confidenceScore || 0,
        searchTerms: result.searchTerms || [],
      };
    } catch (error) {
      console.error('Error in AI search:', error);
      throw error;
    }
  }

  async generateSearchQuery(userInput: string): Promise<string[]> {
    try {
      const response = await fetch(`${this.API_BASE_URL}/generate-query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({ userInput }),
      });

      if (!response.ok) {
        const errorMessage = `AI Query Generation API error: ${response.status} - ${response.statusText}`;
        console.error(errorMessage);
        throw new Error(errorMessage);
      }

      const result = await response.json();
      
      if (!Array.isArray(result.querySuggestions)) {
        throw new Error('Invalid response format from AI query generation API');
      }

      return result.querySuggestions;
    } catch (error) {
      console.error('Error generating search query:', error);
      throw error;
    }
  }
}