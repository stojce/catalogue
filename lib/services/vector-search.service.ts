// lib/services/vector-search.service.ts
import { Product } from '../types/product';

interface VectorSearchResult {
  id: string;
  score: number;
  product: Product;
}

export class VectorSearchService {
  private static instance: VectorSearchService;
  private embeddings: Map<string, number[]> = new Map();
  
  private constructor() {}
  
  public static getInstance(): VectorSearchService {
    if (!VectorSearchService.instance) {
      VectorSearchService.instance = new VectorSearchService();
    }
    return VectorSearchService.instance;
  }
  
  async generateEmbedding(text: string): Promise<number[]> {
    // In a real implementation, this would call an embedding API
    // For now, we'll simulate with a simple hash-based approach
    const encoder = new TextEncoder();
    const buffer = encoder.encode(text.toLowerCase());
    
    const embedding: number[] = [];
    let hash = 0;
    
    for (let i = 0; i < buffer.length; i++) {
      const charCode = buffer[i];
      hash = ((hash << 5) - hash) + charCode;
      hash |= 0; // Convert to 32-bit integer
    }
    
    // Create a 16-dimensional embedding based on the hash
    for (let i = 0; i < 16; i++) {
      embedding.push(Math.sin(hash * (i + 1)));
    }
    
    return embedding;
  }
  
  calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same length');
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
  
  async indexProduct(product: Product): Promise<void> {
    const text = `${product.title} ${product.description} ${product.tags?.join(' ') || ''}`;
    const embedding = await this.generateEmbedding(text);
    this.embeddings.set(product.id, embedding);
  }
  
  async search(query: string, products: Product[], topK: number = 5): Promise<VectorSearchResult[]> {
    const queryEmbedding = await this.generateEmbedding(query);
    
    const results: VectorSearchResult[] = [];
    
    for (const product of products) {
      const productEmbedding = this.embeddings.get(product.id);
      if (productEmbedding) {
        const similarity = this.calculateCosineSimilarity(queryEmbedding, productEmbedding);
        results.push({
          id: product.id,
          score: similarity,
          product
        });
      }
    }
    
    // Sort by similarity score descending
    results.sort((a, b) => b.score - a.score);
    
    return results.slice(0, topK);
  }
  
  async initializeFromProducts(products: Product[]): Promise<void> {
    for (const product of products) {
      await this.indexProduct(product);
    }
  }
}