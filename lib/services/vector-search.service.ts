import { Product } from '../types/product';

export interface VectorSearchResult {
  id: string;
  score: number;
}

export class VectorSearchService {
  private static readonly COLLECTION_NAME = 'products';

  async search(query: string, limit: number = 20): Promise<VectorSearchResult[]> {
    try {
      // Simulate vector search - in a real implementation this would call to a vector database
      const response = await fetch('/api/internal/vector-embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query, limit }),
      });

      if (!response.ok) {
        throw new Error(`Vector search failed: ${response.status}`);
      }

      const data = await response.json();
      
      // Handle case where data is null or undefined
      if (!data || !Array.isArray(data.results)) {
        return [];
      }
      
      return data.results.map((item: any) => ({
        id: item.id,
        score: item.score || 0,
      }));
    } catch (error) {
      console.error('Error in vector search:', error);
      return [];
    }
  }

  async getProductsByIds(ids: string[]): Promise<Product[]> {
    if (!ids || ids.length === 0) {
      return [];
    }
    
    const productsResponse = await fetch(`/api/products?ids=${ids.join(',')}`);
    
    if (!productsResponse.ok) {
      console.error('Failed to fetch products by IDs');
      return [];
    }
    
    const products = await productsResponse.json();
    return Array.isArray(products) ? products : [];
  }
}