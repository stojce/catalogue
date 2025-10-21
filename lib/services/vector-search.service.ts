import { Product } from '../types/product';

export interface VectorSearchResult {
  product: Product;
  similarityScore: number;
}

export class VectorSearchService {
  private static readonly MAX_SEARCH_RESULTS = 20;
  
  async searchByVector(
    queryVector: number[], 
    limit: number = 5
  ): Promise<VectorSearchResult[]> {
    try {
      if (!queryVector || queryVector.length === 0) {
        throw new Error('Query vector cannot be empty');
      }
      
      // Validate limit parameter
      const validatedLimit = Math.min(limit, VectorSearchService.MAX_SEARCH_RESULTS);
      
      console.log(`[VectorSearch] Searching with vector length ${queryVector.length}, limit: ${validatedLimit}`);
      
      // In a real implementation, we would query a vector database here
      // For now, returning mock results
      const mockResults: VectorSearchResult[] = [
        {
          product: {
            id: 'prod-1',
            name: 'Wireless Headphones',
            description: 'High-quality wireless headphones with noise cancellation',
            price: 99.99,
            category: 'Electronics',
            tags: ['audio', 'wireless'],
            inventoryCount: 15,
            imageUrl: '/images/headphones.jpg',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          similarityScore: 0.85
        },
        {
          product: {
            id: 'prod-2',
            name: 'Bluetooth Speaker',
            description: 'Portable Bluetooth speaker with rich sound quality',
            price: 79.99,
            category: 'Electronics',
            tags: ['audio', 'portable'],
            inventoryCount: 8,
            imageUrl: '/images/speaker.jpg',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          similarityScore: 0.78
        }
      ];
      
      return mockResults.slice(0, validatedLimit);
    } catch (error) {
      console.error('[VectorSearch] Error performing vector search:', error);
      throw new Error(`Vector search failed: ${error.message}`);
    }
  }
  
  async batchSearch(
    queryVectors: number[][], 
    limit: number = 3
  ): Promise<VectorSearchResult[][]> {
    try {
      if (!Array.isArray(queryVectors) || queryVectors.length === 0) {
        throw new Error('Query vectors must be a non-empty array');
      }
      
      console.log(`[VectorSearch] Performing batch search with ${queryVectors.length} queries`);
      
      const results = await Promise.all(
        queryVectors.map(vector => this.searchByVector(vector, limit))
      );
      
      return results;
    } catch (error) {
      console.error('[VectorSearch] Batch search failed:', error);
      throw new Error(`Batch vector search failed: ${error.message}`);
    }
  }
  
  calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same dimension');
    }
    
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      magnitudeA += vecA[i] ** 2;
      magnitudeB += vecB[i] ** 2;
    }
    
    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);
    
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }
    
    return dotProduct / (magnitudeA * magnitudeB);
  }
}