import { Product } from '../../types/product';
import { aiCategorizationService } from './ai-categorization.service';
import { pricingOptimizationService } from './pricing-optimization.service';

interface SearchParams {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  tags?: string[];
  sortBy?: keyof Product | 'relevance';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

interface SearchResult {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export class CatalogGenerationService {
  private products: Product[] = [];

  public async generateCatalogFromFeed(feedUrl: string): Promise<Product[]> {
    // In a real implementation, this would fetch from the feed URL
    // For now, we'll simulate processing
    console.log(`Processing feed from: ${feedUrl}`);
    
    // Process and enrich each product with AI categorization and pricing
    this.products = [];
    
    // Return some mock data for demonstration
    for (let i = 0; i < 10; i++) {
      const baseProduct: Product = {
        id: `mock-${i + 1}`,
        name: `Mock Product ${i + 1}`,
        description: `This is a mock product ${i + 1} for testing purposes`,
        price: 10 + Math.random() * 100,
        category: await aiCategorizationService.categorizeProduct({
          name: `Mock Product ${i + 1}`,
          description: `This is a mock product ${i + 1} for testing purposes`
        }),
        tags: await aiCategorizationService.tagProduct({
          name: `Mock Product ${i + 1}`,
          description: `This is a mock product ${i + 1} for testing purposes`
        }),
        inventory: Math.floor(Math.random() * 100),
        createdAt: new Date(),
        updatedAt: new Date(),
        optimizedPrice: await pricingOptimizationService.optimizePrice({
          name: `Mock Product ${i + 1}`,
          basePrice: 10 + Math.random() * 100,
          category: await aiCategorizationService.categorizeProduct({
            name: `Mock Product ${i + 1}`,
            description: `This is a mock product ${i + 1} for testing purposes`
          }),
          tags: [],
        })
      };
      this.products.push(baseProduct);
    }
    
    return this.products;
  }

  public async searchProducts(params: SearchParams): Promise<SearchResult> {
    let filteredProducts = [...this.products];

    // Apply text search
    if (params.query) {
      const query = params.query.toLowerCase();
      filteredProducts = filteredProducts.filter(product => 
        product.name.toLowerCase().includes(query) || 
        product.description.toLowerCase().includes(query) ||
        product.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Apply category filter
    if (params.category) {
      filteredProducts = filteredProducts.filter(product => 
        product.category.toLowerCase() === params.category?.toLowerCase()
      );
    }

    // Apply price range filter
    if (params.minPrice !== undefined) {
      filteredProducts = filteredProducts.filter(product => 
        product.price >= params.minPrice!
      );
    }
    if (params.maxPrice !== undefined) {
      filteredProducts = filteredProducts.filter(product => 
        product.price <= params.maxPrice!
      );
    }

    // Apply tags filter
    if (params.tags && params.tags.length > 0) {
      filteredProducts = filteredProducts.filter(product => 
        params.tags!.every(tag => 
          product.tags.includes(tag)
        )
      );
    }

    // Apply sorting
    if (params.sortBy) {
      filteredProducts.sort((a, b) => {
        let aValue: any = a[params.sortBy as keyof Product];
        let bValue: any = b[params.sortBy as keyof Product];
        
        if (params.sortBy === 'relevance') {
          // For now, relevance is treated like name
          aValue = a.name;
          bValue = b.name;
        }
        
        if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }
        
        if (params.sortOrder === 'desc') {
          return aValue < bValue ? 1 : -1;
        }
        return aValue > bValue ? 1 : -1;
      });
    }

    // Apply pagination
    const total = filteredProducts.length;
    const start = (params.page! - 1) * params.limit!;
    const end = start + params.limit!;
    
    return {
      products: filteredProducts.slice(start, end),
      total,
      page: params.page!,
      totalPages: Math.ceil(total / params.limit!),
    };
  }

  public getProducts(): Product[] {
    return this.products;
  }
}

export const catalogGenerationService = new CatalogGenerationService();
