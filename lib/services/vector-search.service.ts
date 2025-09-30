import { Product } from '../types/product';

interface VectorSearchResult {
  product: Product;
  similarityScore: number;
}

export class VectorSearchService {
  private readonly embeddingDimension = 256;
  
  async searchByEmbedding(queryEmbedding: number[], products: Product[]): Promise<VectorSearchResult[]> {
    if (queryEmbedding.length !== this.embeddingDimension) {
      throw new Error(`Invalid embedding dimension. Expected ${this.embeddingDimension}, got ${queryEmbedding.length}`);
    }
    
    if (!products || products.length === 0) {
      return [];
    }
    
    try {
      const results: VectorSearchResult[] = [];
      
      for (const product of products) {
        // Check if product has embeddings before calculating similarity
        if (!product.metadata?.embeddings || !Array.isArray(product.metadata.embeddings)) {
          continue;
        }
        
        const similarity = this.cosineSimilarity(queryEmbedding, product.metadata.embeddings);
        
        if (similarity > 0.3) { // Threshold to filter low-similarity results
          results.push({
            product,
            similarityScore: similarity
          });
        }
      }
      
      return results.sort((a, b) => b.similarityScore - a.similarityScore);
    } catch (error) {
      console.error('Vector search failed:', error);
      throw new Error('Vector search failed: ' + error.message);
    }
  }
  
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error(`Cannot calculate similarity between vectors of different dimensions (${vecA.length} vs ${vecB.length})`);
    }
    
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      magnitudeA += Math.pow(vecA[i], 2);
      magnitudeB += Math.pow(vecB[i], 2);
    }
    
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0; // If one of the vectors is zero vector, similarity is 0
    }
    
    return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
  }
}