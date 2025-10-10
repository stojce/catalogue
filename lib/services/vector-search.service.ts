import { Product } from '../types/product';

interface VectorSearchResult {
  product: Product;
  similarityScore: number;
}

export class VectorSearchService {
  private readonly embeddingEndpoint: string;
  private readonly apiKey: string;

  constructor() {
    this.embeddingEndpoint = process.env.VECTOR_EMBEDDING_ENDPOINT || '';
    this.apiKey = process.env.VECTOR_SEARCH_API_KEY || '';

    if (!this.embeddingEndpoint) {
      throw new Error('VECTOR_EMBEDDING_ENDPOINT is required');
    }
    if (!this.apiKey) {
      throw new Error('VECTOR_SEARCH_API_KEY is required');
    }
  }

  async findSimilarProducts(
    query: string,
    limit: number = 10
  ): Promise<VectorSearchResult[]> {
    try {
      // Validate inputs
      if (!query || query.trim().length === 0) {
        throw new Error('Query cannot be empty');
      }

      if (limit <= 0 || limit > 100) {
        throw new Error('Limit must be between 1 and 100');
      }

      const queryEmbedding = await this.getEmbedding(query);
      
      // In a real implementation, this would call the vector database
      // For now we return empty results as placeholder
      return [];
    } catch (error) {
      console.error('Vector search failed:', error);
      throw new Error(`Vector search failed: ${error.message}`);
    }
  }

  private async getEmbedding(text: string): Promise<number[]> {
    try {
      const response = await fetch(this.embeddingEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error(`Embedding API request failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      if (!Array.isArray(result.embedding)) {
        throw new Error('Invalid embedding response format');
      }

      return result.embedding;
    } catch (error) {
      console.error('Failed to get embedding:', error);
      throw new Error(`Embedding generation failed: ${error.message}`);
    }
  }
}
