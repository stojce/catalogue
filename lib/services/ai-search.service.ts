import { Product } from '@/types/product';
import { productProcessingService } from './product-processing.service';

interface AISearchResult {
  product: Product;
  score: number;
  relevance: string[];
}

interface SearchFilters {
  category?: string;
  priceRange?: { min: number; max: number };
  tags?: string[];
  brand?: string;
}

class AISearchServiceClass {
  async searchProducts(
    query: string,
    filters: SearchFilters = {},
    limit: number = 20
  ): Promise<AISearchResult[]> {
    // Get all products first
    let products = await productProcessingService.getAllProducts();
    
    // Apply basic filters
    products = this.applyBasicFilters(products, filters);
    
    // Perform semantic matching
    const matchedProducts = await this.performSemanticMatching(query, products);
    
    // Sort by relevance score
    const sortedResults = matchedProducts
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
      
    return sortedResults;
  }

  private applyBasicFilters(products: Product[], filters: SearchFilters): Product[] {
    return products.filter(product => {
      if (filters.category && product.category !== filters.category) return false;
      if (filters.brand && product.brand !== filters.brand) return false;
      
      if (filters.priceRange) {
        const price = parseFloat(product.price as any);
        if (price < filters.priceRange.min || price > filters.priceRange.max) return false;
      }
      
      if (filters.tags && filters.tags.length > 0) {
        const productTags = product.tags || [];
        if (!filters.tags.some(tag => productTags.includes(tag))) return false;
      }
      
      return true;
    });
  }

  private async performSemanticMatching(query: string, products: Product[]): Promise<AISearchResult[]> {
    const results: AISearchResult[] = [];
    
    // Simple semantic matching based on keyword analysis
    for (const product of products) {
      const score = this.calculateRelevanceScore(query, product);
      
      if (score > 0) {
        results.push({
          product,
          score,
          relevance: this.getRelevanceExplanations(query, product)
        });
      }
    }
    
    return results;
  }

  private calculateRelevanceScore(query: string, product: Product): number {
    const lowerQuery = query.toLowerCase();
    let score = 0;
    
    // Title match
    if (product.title.toLowerCase().includes(lowerQuery)) {
      score += 40;
    }
    
    // Description match
    if (product.description?.toLowerCase().includes(lowerQuery)) {
      score += 30;
    }
    
    // Tags match
    if (product.tags) {
      const tagMatches = product.tags.filter(tag => 
        tag.toLowerCase().includes(lowerQuery)
      ).length;
      score += tagMatches * 10;
    }
    
    // Category match
    if (product.category?.toLowerCase().includes(lowerQuery)) {
      score += 20;
    }
    
    // Brand match
    if (product.brand?.toLowerCase().includes(lowerQuery)) {
      score += 15;
    }
    
    // Additional relevance boosters
    if (this.isExactWordMatch(lowerQuery, product.title)) {
      score += 25;
    }
    
    return Math.min(score, 100); // Cap at 100
  }

  private isExactWordMatch(query: string, text: string): boolean {
    const words = query.split(' ').filter(word => word.trim() !== '');
    const textWords = text.toLowerCase().split(/\s+/);
    
    return words.some(word => 
      textWords.some(textWord => textWord.startsWith(word.toLowerCase()))
    );
  }

  private getRelevanceExplanations(query: string, product: Product): string[] {
    const explanations: string[] = [];
    
    if (product.title.toLowerCase().includes(query.toLowerCase())) {
      explanations.push('Title match');
    }
    
    if (product.description?.toLowerCase().includes(query.toLowerCase())) {
      explanations.push('Description match');
    }
    
    if (product.tags?.some(tag => tag.toLowerCase().includes(query.toLowerCase()))) {
      explanations.push('Tag match');
    }
    
    if (product.category?.toLowerCase().includes(query.toLowerCase())) {
      explanations.push('Category match');
    }
    
    return explanations;
  }
}

export const AISearchService = new AISearchServiceClass();
