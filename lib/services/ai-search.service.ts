import { Product } from '../../types/product';

interface SearchFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  tags?: string[];
}

interface SearchOptions {
  filters?: SearchFilters;
  limit?: number;
  offset?: number;
}

interface SearchResult {
  products: Product[];
  total: number;
  queryVector?: number[];
}

class AISearchService {
  private readonly apiEndpoint: string;
  private readonly apiKey: string;

  constructor() {
    this.apiEndpoint = process.env.AI_SEARCH_API_ENDPOINT || '';
    this.apiKey = process.env.AI_SEARCH_API_KEY || '';
  }

  async semanticSearch(query: string, options: SearchOptions = {}): Promise<SearchResult> {
    // Fallback to basic search if AI service is not configured
    if (!this.apiEndpoint || !this.apiKey) {
      return this.fallbackSearch(query, options);
    }

    try {
      // Get embedding for the query
      const queryEmbedding = await this.getEmbedding(query);
      
      // Perform similarity search against product embeddings
      const products = await this.searchByEmbedding(queryEmbedding, options);
      
      // Rerank results based on semantic relevance
      const rerankedProducts = await this.rerankResults(query, products);
      
      return {
        products: rerankedProducts.slice(options.offset || 0, (options.offset || 0) + (options.limit || 20)),
        total: rerankedProducts.length,
        queryVector: queryEmbedding
      };
    } catch (error) {
      console.warn('Semantic search failed, falling back to regular search:', error);
      return this.fallbackSearch(query, options);
    }
  }

  private async getEmbedding(text: string): Promise<number[]> {
    const response = await fetch(`${this.apiEndpoint}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({ input: text })
    });

    if (!response.ok) {
      throw new Error(`Embedding API request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.data[0].embedding as number[];
  }

  private async searchByEmbedding(embedding: number[], options: SearchOptions): Promise<Product[]> {
    // In a real implementation, this would connect to a vector database
    // For now, we'll simulate by comparing with mock product embeddings
    const allProductsResponse = await fetch('/api/products');
    const allProducts: Product[] = await allProductsResponse.json();

    // Apply filters first
    let filteredProducts = this.applyFilters(allProducts, options.filters || {});

    // Calculate similarity scores based on embedding distance
    const productsWithScore = filteredProducts.map(product => {
      // Simulate similarity calculation
      const simScore = this.calculateSimilarity(embedding, product);
      return { product, score: simScore };
    });

    // Sort by similarity score (descending)
    productsWithScore.sort((a, b) => b.score - a.score);
    
    return productsWithScore.map(item => item.product);
  }

  private calculateSimilarity(queryEmbedding: number[], product: Product): number {
    // Simple cosine similarity simulation
    // In a real system, this would use actual embeddings
    const combinedText = `${product.name} ${product.description} ${product.tags?.join(' ')}`;
    
    // Mock similarity based on text overlap
    const queryWords = query.toLowerCase().split(/\s+/);
    const productWords = combinedText.toLowerCase().split(/\s+/);
    
    let matches = 0;
    for (const word of queryWords) {
      if (productWords.some(pw => pw.includes(word))) {
        matches++;
      }
    }
    
    return matches / queryWords.length;
  }

  private async rerankResults(query: string, products: Product[]): Promise<Product[]> {
    // In a real implementation, this would use AI to rerank based on semantic relevance
    return products; // Return as-is for now
  }

  private async fallbackSearch(query: string, options: SearchOptions): Promise<SearchResult> {
    // Perform traditional search
    const allProductsResponse = await fetch('/api/products');
    const allProducts: Product[] = await allProductsResponse.json();

    // Apply filters
    let filteredProducts = this.applyFilters(allProducts, options.filters || {});
    
    // Apply text-based search
    if (query) {
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.description?.toLowerCase().includes(query.toLowerCase()) ||
        product.tags?.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
      );
    }

    return {
      products: filteredProducts.slice(options.offset || 0, (options.offset || 0) + (options.limit || 20)),
      total: filteredProducts.length
    };
  }

  private applyFilters(products: Product[], filters: SearchFilters): Product[] {
    return products.filter(product => {
      if (filters.category && product.category !== filters.category) return false;
      if (filters.minPrice !== undefined && product.price < filters.minPrice) return false;
      if (filters.maxPrice !== undefined && product.price > filters.maxPrice) return false;
      if (filters.brand && product.brand !== filters.brand) return false;
      if (filters.tags && filters.tags.length > 0) {
        const hasAllTags = filters.tags.every(filterTag =>
          product.tags?.some(productTag => productTag.toLowerCase().includes(filterTag.toLowerCase()))
        );
        if (!hasAllTags) return false;
      }
      return true;
    });
  }
}

export { AISearchService };
