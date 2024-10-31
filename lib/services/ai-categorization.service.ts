import { Product } from '@/types/product';

interface CategorizationResult {
  category: string;
  tags: string[];
  confidence: number;
}

export class AICategorizationService {
  private static readonly API_ENDPOINT = process.env.AI_CATEGORIZATION_API_URL || '';
  private static readonly API_KEY = process.env.AI_CATEGORIZATION_API_KEY || '';

  static async categorizeProduct(product: Product): Promise<CategorizationResult> {
    if (!this.API_ENDPOINT || !this.API_KEY) {
      throw new Error('AI categorization service not configured');
    }

    try {
      const response = await fetch(this.API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({
          name: product.name,
          description: product.description,
          brand: product.brand,
          price: product.price,
          attributes: product.attributes,
        }),
      });

      if (!response.ok) {
        throw new Error(`AI categorization failed: ${response.status}`);
      }

      const result = await response.json();
      return {
        category: result.category,
        tags: result.tags,
        confidence: result.confidence,
      };
    } catch (error) {
      console.error('Error in AI categorization:', error);
      // Fallback to basic categorization
      return this.fallbackCategorization(product);
    }
  }

  private static fallbackCategorization(product: Product): CategorizationResult {
    // Basic fallback logic based on product name
    const lowerName = product.name.toLowerCase();
    let category = 'General';
    
    if (lowerName.includes('phone') || lowerName.includes('mobile')) {
      category = 'Electronics > Mobile Devices';
    } else if (lowerName.includes('laptop') || lowerName.includes('computer')) {
      category = 'Electronics > Computers';
    } else if (lowerName.includes('shirt') || lowerName.includes('t-shirt')) {
      category = 'Clothing > Shirts';
    } else if (lowerName.includes('book')) {
      category = 'Books';
    }
    
    return {
      category,
      tags: [category.split(' > ')[0]],
      confidence: 0.5,
    };
  }
}