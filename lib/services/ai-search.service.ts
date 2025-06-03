import { Product } from '../../types/product';

interface EmbeddingResponse {
  embedding: number[];
}

export class AISearchService {
  private readonly embeddingEndpoint = process.env.EMBEDDING_API_URL || 'https://api.openai.com/v1/embeddings';
  private readonly apiKey = process.env.OPENAI_API_KEY;

  async semanticSearch(query: string, limit: number = 10): Promise<Product[]> {
    // Generate embedding for the search query
    const queryEmbedding = await this.getEmbedding(query);
    
    // Fetch all products
    const allProductsRes = await fetch(`${process.env.API_BASE_URL}/api/products`);
    const allProducts: Product[] = await allProductsRes.json();
    
    // Calculate cosine similarity between query embedding and each product's description embedding
    const scoredProducts = allProducts.map(product => {
      const productEmbedding = this.generateProductEmbedding(product);
      const similarity = this.cosineSimilarity(queryEmbedding, productEmbedding);
      return { product, similarity };
    });
    
    // Sort by similarity score and return top results
    scoredProducts.sort((a, b) => b.similarity - a.similarity);
    
    return scoredProducts.slice(0, limit).map(item => item.product);
  }

  private async getEmbedding(text: string): Promise<number[]> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is not configured');
    }
    
    const response = await fetch(this.embeddingEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        input: text,
        model: 'text-embedding-ada-002'
      })
    });
    
    if (!response.ok) {
      throw new Error(`Failed to generate embedding: ${response.statusText}`);
    }
    
    const data: EmbeddingResponse = await response.json();
    return data.embedding;
  }

  private generateProductEmbedding(product: Product): number[] {
    // Create a simple embedding based on product properties
    const text = `${product.name} ${product.description} ${product.category} ${product.tags?.join(' ') || ''}`;
    
    // Simple hash-based embedding for demonstration
    // In a real implementation, you'd use proper ML models or an embedding API
    const encoder = new TextEncoder();
    const encoded = encoder.encode(text.toLowerCase());
    
    const embedding: number[] = new Array(1536).fill(0);
    for (let i = 0; i < encoded.length; i++) {
      const index = i % 1536;
      embedding[index] += encoded[i] * Math.sin(i);
    }
    
    // Normalize the embedding
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => val / magnitude || 0);
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    const dotProduct = vecA.reduce((sum, a, idx) => sum + a * vecB[idx], 0);
    const magnitudeA = Math.sqrt(vecA.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(vecB.reduce((sum, val) => sum + val * val, 0));
    
    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    
    return dotProduct / (magnitudeA * magnitudeB);
  }
}