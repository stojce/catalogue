import { Product } from '@/types/product';
import { AICategorizationService } from './ai-categorization.service';

export interface ProcessedProduct extends Product {
  aiCategory: string;
  aiTags: string[];
  aiConfidence: number;
}

export class ProductProcessingService {
  static async processProduct(product: Product): Promise<ProcessedProduct> {
    // Apply AI categorization
    const categorizationResult = await AICategorizationService.categorizeProduct(product);
    
    return {
      ...product,
      aiCategory: categorizationResult.category,
      aiTags: categorizationResult.tags,
      aiConfidence: categorizationResult.confidence,
    };
  }

  static async processProducts(products: Product[]): Promise<ProcessedProduct[]> {
    return Promise.all(
      products.map((product) => this.processProduct(product))
    );
  }
}