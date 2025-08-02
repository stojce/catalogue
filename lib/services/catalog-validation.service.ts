import { Product } from '@/types/product';

export interface CatalogValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class CatalogValidationService {
  static validateProduct(product: Product): CatalogValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Required fields validation
    if (!product.id || product.id.trim() === '') {
      errors.push('Product ID is required');
    }

    if (!product.name || product.name.trim() === '') {
      errors.push('Product name is required');
    }

    if (!product.description || product.description.trim() === '') {
      errors.push('Product description is required');
    }

    if (typeof product.price !== 'number' || product.price < 0) {
      errors.push('Product price must be a positive number');
    }

    if (!Array.isArray(product.categories) || product.categories.length === 0) {
      errors.push('Product must have at least one category');
    }

    // Optional field validations
    if (product.images && !Array.isArray(product.images)) {
      errors.push('Product images must be an array');
    }

    if (product.tags && !Array.isArray(product.tags)) {
      errors.push('Product tags must be an array');
    }

    if (product.metadata && typeof product.metadata !== 'object') {
      errors.push('Product metadata must be an object');
    }

    // Warnings for potentially problematic values
    if (product.price > 999999) {
      warnings.push(`High price value detected for ${product.name}`);
    }

    if (product.description.length > 2000) {
      warnings.push(`Long description for ${product.name} (${product.description.length} chars)`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  static validateCatalog(products: Product[]): CatalogValidationResult {
    const allErrors: string[] = [];
    const allWarnings: string[] = [];
    let isValid = true;

    products.forEach((product, index) => {
      const result = this.validateProduct(product);
      
      result.errors.forEach(error => {
        allErrors.push(`Product ${index + 1} (${product.name || 'unnamed'}): ${error}`);
      });
      
      result.warnings.forEach(warning => {
        allWarnings.push(`Product ${index + 1} (${product.name || 'unnamed'}): ${warning}`);
      });

      if (!result.isValid) {
        isValid = false;
      }
    });

    return {
      isValid,
      errors: allErrors,
      warnings: allWarnings,
    };
  }
}