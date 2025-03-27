// Service for AI-powered product categorization and tagging
import { Product } from '../types/product';

interface CategorizationResult {
  category: string;
  tags: string[];
  confidence: number;
}

class AICategorizationService {
  private readonly apiKey: string;
  
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is required for AI categorization');
    }
    this.apiKey = process.env.OPENAI_API_KEY;
  }

  async categorizeProduct(product: Product): Promise<CategorizationResult> {
    // Ensure product has valid description before processing
    const description = product.description || '';
    const name = product.name || '';
    
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a product categorization assistant. Analyze the product information and provide category, relevant tags, and confidence score.'
            },
            {
              role: 'user',
              content: `Categorize this product: Name: ${name}, Description: ${description}. Return in JSON format: {category: string, tags: string[], confidence: number} between 0 and 1.`
            }
          ],
          max_tokens: 300,
          temperature: 0.3
        })
      });

      if (!response.ok) {
        throw new Error(`AI categorization API request failed: ${response.status}`);
      }

      const data = await response.json();
      return JSON.parse(data.choices[0].message.content);
    } catch (error) {
      console.error('Error in AI categorization:', error);
      // Return default result when AI fails
      return {
        category: 'Uncategorized',
        tags: ['unknown'],
        confidence: 0
      };
    }
  }

  async batchCategorize(products: Product[]): Promise<Map<string, CategorizationResult>> {
    const results = new Map<string, CategorizationResult>();
    
    for (const product of products) {
      const result = await this.categorizeProduct(product);
      results.set(product.id, result);
    }
    
    return results;
  }
}

export const aiCategorizationService = new AICategorizationService();