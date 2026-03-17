import { Product } from '../types/product';

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class CatalogValidationService {
  static validateProducts(products: Product[]): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    if (!Array.isArray(products)) {
      return {
        isValid: false,
        errors: ['Products must be an array'],
        warnings: []
      };
    }
    
    if (products.length === 0) {
      return {
        isValid: false,
        errors: ['Catalog cannot be empty'],
        warnings: []
      };
    }
    
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      const baseErrorPrefix = `Product at index ${i} (${product.id || 'unknown'}): `;
      
      // Validate required fields
      if (!product.id) {
        errors.push(`${baseErrorPrefix}ID is required`);
      }
      
      if (!product.name) {
        errors.push(`${baseErrorPrefix}Name is required`);
      }
      
      if (!product.category) {
        errors.push(`${baseErrorPrefix}Category is required`);
      }
      
      if (typeof product.price !== 'number' || product.price < 0) {
        errors.push(`${baseErrorPrefix}Price must be a non-negative number`);
      }
      
      if (product.description && typeof product.description !== 'string') {
        errors.push(`${baseErrorPrefix}Description must be a string`);
      }
      
      if (product.images && !Array.isArray(product.images)) {
        errors.push(`${baseErrorPrefix}Images must be an array`);
      }
      
      // Check for deprecated fields
      if (product.old_field) {
        warnings.push(`${baseErrorPrefix}old_field is deprecated and will be removed in future versions`);
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
  
  static async validateCatalogFromUrl(url: string): Promise<ValidationResult> {
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        return {
          isValid: false,
          errors: [`Response content type must be application/json, got ${contentType}`],
          warnings: []
        };
      }
      
      const products = await response.json();
      return this.validateProducts(products);
    } catch (error) {
      console.error('Error validating catalog from URL:', error);
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        return {
          isValid: false,
          errors: [`Failed to fetch catalog from URL: ${url}`],
          warnings: []
        };
      }
      
      return {
        isValid: false,
        errors: [error instanceof Error ? error.message : 'Unknown error occurred while validating catalog'],
        warnings: []
      };
    }
  }
}
