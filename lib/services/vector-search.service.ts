import { Product } from '../types/product';

interface VectorResult {
  id: string;
  score: number;
}

export class VectorSearchService {
  private vectorIndex: Map<string, number[]>;

  constructor() {
    this.vectorIndex = new Map();
  }

  async initializeVectorIndex(products: Product[]): Promise<void> {
    // Initialize vector embeddings for products
    for (const product of products) {
      const embedding = await this.generateEmbedding(product);
      this.vectorIndex.set(product.id, embedding);
    }
  }

  async search(query: string, limit: number = 20): Promise<Product[]> {
    try {
      const queryEmbedding = await this.generateEmbedding({
        name: query,
        description: '',
        category: '',
        tags: [],
        price: 0,
        inventory: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const similarities = Array.from(this.vectorIndex.entries())
        .map(([id, vector]): VectorResult => ({
          id,
          score: this.cosineSimilarity(queryEmbedding, vector),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      // Return early if no similarities found
      if (!similarities || similarities.length === 0) {
        return [];
      }

      // Get actual products by IDs
      const productIds = similarities.map(result => result.id);
      
      // In a real implementation, you'd fetch from DB
      // For now, simulate by returning placeholder objects
      const matchedProducts = productIds.map(id => ({
        id,
        name: `Matched Product ${id}`,
        description: 'Product found through vector similarity',
        category: 'search_result',
        tags: ['vector_search'],
        price: 0,
        inventory: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      return matchedProducts;
    } catch (error) {
      console.error('Error in vector search:', error);
      // Return empty array instead of undefined
      return [];
    }
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    const dotProduct = vecA.reduce((sum, val, idx) => sum + val * vecB[idx], 0);
    const magnitudeA = Math.sqrt(vecA.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(vecB.reduce((sum, val) => sum + val * val, 0));

    if (magnitudeA === 0 || magnitudeB === 0) return 0;

    return dotProduct / (magnitudeA * magnitudeB);
  }

  private async generateEmbedding(product: Partial<Product>): Promise<number[]> {
    // Simulate generating vector embeddings
    const text = `${product.name} ${product.description} ${product.category}`;
    const hash = this.simpleHash(text);
    
    // Create deterministic "embedding" based on the hash
    const embedding = [];
    for (let i = 0; i < 16; i++) { // 16-dim vector
      embedding.push((hash >> i) % 100 / 100); // Normalize to 0-1 range
    }
    
    return embedding;
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }
}