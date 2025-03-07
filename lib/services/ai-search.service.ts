import { Product } from '../../types/product';
import { ProductProcessingService } from './product-processing.service';
import { AICategorizationService } from './ai-categorization.service';

interface SearchFilters {
  query?: string;
  category?: string;
  tags?: string[];
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
}

interface SearchResult {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

class AISearchService {
  private productService: ProductProcessingService;
  private aiCategorizationService: AICategorizationService;

  constructor() {
    this.productService = new ProductProcessingService();
    this.aiCategorizationService = new AICategorizationService();
  }

  async searchProducts(filters: SearchFilters): Promise<SearchResult> {
    // Get all products
    const allProducts = await this.productService.getAllProducts();
    
    // Apply filters
    let filteredProducts = allProducts.filter(product => {
      // Text search filter
      if (filters.query) {
        const searchQuery = filters.query.toLowerCase();
        const matchesText = 
          product.name.toLowerCase().includes(searchQuery) ||
          product.description?.toLowerCase().includes(searchQuery) ||
          product.sku.toLowerCase().includes(searchQuery);
          
        if (!matchesText) return false;
      }
      
      // Category filter
      if (filters.category && product.category !== filters.category) {
        return false;
      }
      
      // Tags filter
      if (filters.tags.length > 0) {
        const hasAllTags = filters.tags.every(tag => 
          product.tags?.includes(tag.trim())
        );
        if (!hasAllTags) return false;
      }
      
      // Price range filter
      if (filters.minPrice !== undefined && product.price < filters.minPrice) {
        return false;
      }
      
      if (filters.maxPrice !== undefined && product.price > filters.maxPrice) {
        return false;
      }
      
      return true;
    });
    
    // Sort by relevance if there's a query
    if (filters.query) {
      filteredProducts = this.sortByRelevance(filteredProducts, filters.query);
    }
    
    // Pagination
    const total = filteredProducts.length;
    const startIndex = (filters.page - 1) * filters.limit;
    const endIndex = startIndex + filters.limit;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    return {
      products: paginatedProducts,
      total,
      page: filters.page,
      totalPages: Math.ceil(total / filters.limit),
    };
  }

  private sortByRelevance(products: Product[], query: string): Product[] {
    const lowerQuery = query.toLowerCase();
    
    return [...products].sort((a, b) => {
      // Calculate relevance scores
      let scoreA = 0;
      let scoreB = 0;
      
      // Exact match in name
      if (a.name.toLowerCase() === lowerQuery) scoreA += 100;
      if (b.name.toLowerCase() === lowerQuery) scoreB += 100;
      
      // Partial match in name
      if (a.name.toLowerCase().includes(lowerQuery)) scoreA += 50;
      if (b.name.toLowerCase().includes(lowerQuery)) scoreB += 50;
      
      // Match in description
      if (a.description?.toLowerCase().includes(lowerQuery)) scoreA += 20;
      if (b.description?.toLowerCase().includes(lowerQuery)) scoreB += 20;
      
      // Match in SKU
      if (a.sku.toLowerCase().includes(lowerQuery)) scoreA += 30;
      if (b.sku.toLowerCase().includes(lowerQuery)) scoreB += 30;
      
      // Tag matches
      if (a.tags) {
        scoreA += a.tags.filter(tag => tag.toLowerCase().includes(lowerQuery)).length * 10;
      }
      if (b.tags) {
        scoreB += b.tags.filter(tag => tag.toLowerCase().includes(lowerQuery)).length * 10;
      }
      
      return scoreB - scoreA; // Higher score first
    });
  }
}

export { AISearchService };
