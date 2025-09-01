import { Product } from '../types/product';

export interface AISearchResult {
  products: Product[];
  relevanceScore: number;
}

export class AISearchService {
  private static readonly SIMILARITY_THRESHOLD = 0.1;

  async search(query: string, allProducts: Product[]): Promise<AISearchResult[]> {
    if (!query.trim() || !allProducts.length) {
      return [];
    }

    const queryVector = await this.generateEmbedding(query.toLowerCase());
    
    const results = allProducts
      .map(product => {
        const productText = `${product.title} ${product.description} ${product.tags?.join(' ')}`.toLowerCase();
        const productVector = this.generateEmbeddingSync(productText);
        const similarity = this.cosineSimilarity(queryVector, productVector);
        
        return {
          product,
          similarity
        };
      })
      .filter(item => item.similarity >= AISearchService.SIMILARITY_THRESHOLD)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 20);

    return results.map(item => ({
      products: [item.product],
      relevanceScore: item.similarity
    }));
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    // Simulated embedding generation
    const encoder = new TextEncoder();
    const encoded = encoder.encode(text);
    const hash = Array.from(encoded).map(b => b / 255);
    
    // Pad or truncate to fixed size
    return hash.slice(0, 64).concat(new Array(64 - hash.length).fill(0));
  }

  private generateEmbeddingSync(text: string): number[] {
    // Synchronous version for internal use
    const encoder = new TextEncoder();
    const encoded = encoder.encode(text);
    const hash = Array.from(encoded).map(b => b / 255);
    
    // Pad or truncate to fixed size
    return hash.slice(0, 64).concat(new Array(64 - hash.length).fill(0));
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += Math.pow(vecA[i], 2);
      normB += Math.pow(vecB[i], 2);
    }

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}
