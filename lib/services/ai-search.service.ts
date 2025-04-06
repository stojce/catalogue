import { Product } from '@/types/product';

interface AISearchResult {
  product: Product;
  score: number; // Relevance score between 0 and 1
  highlights: string[];
}

interface SearchFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  tags?: string[];
}

export class AISearchService {
  static async searchProducts(
    query: string,
    filters: SearchFilters = {},
    limit: number = 20
  ): Promise<AISearchResult[]> {
    // In a real implementation, this would call an actual AI model
    // For now, we'll simulate AI-powered search by matching against product properties
    
    // This is a simplified implementation - in production, you'd likely use
    // a vector database, embedding model, or dedicated search service
    const productsRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/products`);
    const allProducts: Product[] = await productsRes.json();
    
    const normalizedQuery = query.toLowerCase().trim();
    
    const results = allProducts.map(product => {
      let score = 0;
      const highlights: string[] = [];
      
      // Check name match
      if (product.name.toLowerCase().includes(normalizedQuery)) {
        score += 0.8;
        highlights.push(product.name);
      }
      
      // Check description match
      if (product.description?.toLowerCase().includes(normalizedQuery)) {
        score += 0.6;
        highlights.push(product.description.substring(0, 100) + '...');
      }
      
      // Check category match
      if (product.category.toLowerCase().includes(normalizedQuery)) {
        score += 0.5;
      }
      
      // Check tags match
      if (product.tags && Array.isArray(product.tags)) {
        const matchingTags = product.tags.filter(tag => 
          tag.toLowerCase().includes(normalizedQuery)
        );
        if (matchingTags.length > 0) {
          score += 0.3;
          highlights.push(...matchingTags);
        }
      }
      
      // Apply filter conditions
      if (filters.category && product.category !== filters.category) {
        score = 0;
      }
      
      if (
        (filters.minPrice && product.price < filters.minPrice) || 
        (filters.maxPrice && product.price > filters.maxPrice)
      ) {
        score = 0;
      }
      
      if (filters.brand && product.brand !== filters.brand) {
        score = 0;
      }
      
      // Check specific tag filter
      if (filters.tags) {
        const hasAllTags = filters.tags.every(filterTag => 
          product.tags.includes(filterTag)
        );
        if (!hasAllTags) {
          score = 0;
        }
      }
      
      return {
        product,
        score,
        highlights: [...new Set(highlights)] // Remove duplicates
      };
    })
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score) // Sort by score descending
    .slice(0, limit); // Limit results
    
    return results;
  }
}
