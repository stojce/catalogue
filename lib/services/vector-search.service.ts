import { Product } from '../types/product';

interface VectorSearchResult {
  product: Product;
  similarity: number;
}

export class VectorSearchService {
  private readonly embeddingDimension = 256;
  
  constructor(private apiKey: string) {}
  
  async search(query: string, products: Product[], topK: number = 10): Promise<VectorSearchResult[]> {
    try {
      const queryEmbedding = await this.generateEmbedding(query);
      
      const similarities = products.map(product => ({
        product,
        similarity: this.cosineSimilarity(queryEmbedding, this.textToVector(product.name + ' ' + product.description || ''))
      }));
      
      return similarities
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, topK);
    } catch (error) {
      console.error('Vector search failed:', error);
      throw new Error(`Vector search failed: ${error.message}`);
    }
  }
  
  private async generateEmbedding(text: string): Promise<number[]> {
    // In a real implementation, this would call an actual embedding API
    // For demo purposes, we'll create a simple vector representation
    return this.textToVector(text);
  }
  
  private textToVector(text: string): number[] {
    const vector = new Array(this.embeddingDimension).fill(0);
    
    if (!text) return vector;
    
    const words = text.toLowerCase().split(/\s+/);
    
    words.forEach((word, index) => {
      const hash = this.simpleHash(word);
      const position = Math.abs(hash) % this.embeddingDimension;
      vector[position] += 1 / (index + 1); // Weight earlier words more heavily
    });
    
    // Normalize the vector
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    if (magnitude > 0) {
      return vector.map(val => val / magnitude);
    }
    
    return vector;
  }
  
  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0; // Convert to 32-bit integer
    }
    return hash;
  }
  
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error('Vector dimensions must match');
    }
    
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      magnitudeA += vecA[i] * vecA[i];
      magnitudeB += vecB[i] * vecB[i];
    }
    
    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);
    
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }
    
    return dotProduct / (magnitudeA * magnitudeB);
  }
}