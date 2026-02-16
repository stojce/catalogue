import { Product } from '../types/product';

export interface AISearchResult {
  products: Product[];
  relevanceScore: number;
  searchTerms: string[];
}

export class AISearchService {
  async searchProducts(query: string): Promise<AISearchResult> {
    if (!query.trim()) {
      return {
        products: [],
        relevanceScore: 0,
        searchTerms: []
      };
    }

    // Simulate AI search logic
    const searchTerms = this.extractSearchTerms(query);
    
    // Mock implementation - in real scenario would call external AI service
    const mockResults: Product[] = await this.fetchMockProducts(searchTerms);
    
    return {
      products: mockResults || [],
      relevanceScore: this.calculateRelevanceScore(query, mockResults),
      searchTerms
    };
  }

  private extractSearchTerms(query: string): string[] {
    return query.toLowerCase().split(/\s+/).filter(term => term.length > 2);
  }

  private async fetchMockProducts(searchTerms: string[]): Promise<Product[]> {
    // In a real implementation, this would fetch from database or API
    return [];
  }

  private calculateRelevanceScore(query: string, products: Product[] | null): number {
    if (!products || products.length === 0) {
      return 0;
    }
    
    const normalizedQuery = query.toLowerCase();
    let totalScore = 0;
    
    for (const product of products) {
      let score = 0;
      if (product.name.toLowerCase().includes(normalizedQuery)) {
        score += 0.4;
      }
      if (product.description?.toLowerCase().includes(normalizedQuery)) {
        score += 0.3;
      }
      if (product.tags?.some(tag => tag.toLowerCase().includes(normalizedQuery))) {
        score += 0.3;
      }
      totalScore += score;
    }
    
    return Math.min(1, totalScore / products.length);
  }
}
