import { Product } from '../types/product';

export interface AISearchResult {
  products: Product[];
  query: string;
  confidence: number;
}

export class AISearchService {
  private static readonly API_ENDPOINT = process.env.AI_SEARCH_API_URL || 'http://localhost:8000';
  
  static async searchProducts(query: string): Promise<AISearchResult> {
    try {
      const response = await fetch(`${this.API_ENDPOINT}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.AI_SEARCH_API_KEY}`,
        },
        body: JSON.stringify({ query }),
      });
      
      if (!response.ok) {
        throw new Error(`AI search failed: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Ensure products array exists and handle potential undefined values
      const products = Array.isArray(data.products) ? data.products : [];
      
      return {
        products: products.map((product: any) => ({
          id: product.id || '',
          name: product.name || '',
          description: product.description || '',
          price: parseFloat(product.price) || 0,
          category: product.category || '',
          tags: Array.isArray(product.tags) ? product.tags : [],
          inventoryCount: parseInt(product.inventoryCount) || 0,
          createdAt: new Date(product.createdAt || new Date()),
          updatedAt: new Date(product.updatedAt || new Date()),
          aiGenerated: product.aiGenerated || false,
        })),
        query: data.query || query,
        confidence: parseFloat(data.confidence) || 0,
      };
    } catch (error) {
      console.error('Error in AI search:', error);
      
      // Return a default result when there's an error
      return {
        products: [],
        query,
        confidence: 0,
      };
    }
  }
}