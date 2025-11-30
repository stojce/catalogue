import { Product } from '@/types/product';

export interface Catalog {
  products: Product[];
  schemaVersion?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  productId?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export class CatalogValidationService {
  private static readonly MAX_NAME_LENGTH = 255;
  private static readonly MIN_PRICE = 0.01;
  private static readonly REQUIRED_FIELDS = ['id', 'name', 'price'];

  static validateCatalog(catalog: Catalog): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];

    if (!catalog.products || !Array.isArray(catalog.products)) {
      errors.push({
        field: 'products',
        message: 'Catalog must contain a products array'
      });
      return { isValid: false, errors, warnings };
    }

    catalog.products.forEach((product, index) => {
      // Check required fields
      this.REQUIRED_FIELDS.forEach(field => {
        if (!(field in product)) {
          errors.push({
            field,
            message: `Product at index ${index} is missing required field: ${field}`,
            productId: product.id
          });
        }
      });

      // Validate name length
      if (typeof product.name === 'string') {
        if (product.name.length === 0) {
          errors.push({
            field: 'name',
            message: 'Product name cannot be empty',
            productId: product.id
          });
        } else if (product.name.length > this.MAX_NAME_LENGTH) {
          errors.push({
            field: 'name',
            message: `Product name exceeds maximum length of ${this.MAX_NAME_LENGTH} characters`,
            productId: product.id
          });
        }
      }

      // Validate price
      if (typeof product.price === 'number') {
        if (product.price < this.MIN_PRICE) {
          errors.push({
            field: 'price',
            message: `Product price must be at least $${this.MIN_PRICE}`,
            productId: product.id
          });
        }
      } else {
        errors.push({
          field: 'price',
          message: 'Product price must be a number',
          productId: product.id
        });
      }

      // Validate inventory
      if (typeof product.inventory === 'number' && product.inventory < 0) {
        errors.push({
          field: 'inventory',
          message: 'Product inventory cannot be negative',
          productId: product.id
        });
      }

      // Warn on potential issues
      if (product.tags && Array.isArray(product.tags) && product.tags.length === 0) {
        warnings.push({
          field: 'tags',
          message: 'Product has no tags - consider adding for better searchability',
          productId: product.id
        });
      }

      if (product.images && Array.isArray(product.images) && product.images.length === 0) {
        warnings.push({
          field: 'images',
          message: 'Product has no images - consider adding for better user experience',
          productId: product.id
        });
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}
