import { Product } from '../types/product';

export interface CatalogExportOptions {
  format: 'csv' | 'json' | 'excel';
  includePricing?: boolean;
  includeCategories?: boolean;
  includeMetadata?: boolean;
}

export class CatalogExportService {
  static async exportCatalog(
    products: Product[],
    options: CatalogExportOptions = { format: 'json' }
  ): Promise<string> {
    switch (options.format) {
      case 'csv':
        return this.toCSV(products, options);
      case 'json':
        return this.toJSON(products, options);
      case 'excel':
        // Excel export requires additional dependencies
        throw new Error('Excel export not yet implemented');
      default:
        throw new Error(`Unsupported format: ${options.format}`);
    }
  }

  private static toJSON(products: Product[], options: CatalogExportOptions): string {
    const processedProducts = products.map(product => {
      const result: any = {
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        stockQuantity: product.stockQuantity,
      };

      if (options.includeCategories) {
        result.categories = product.categories;
        result.tags = product.tags;
      }

      if (options.includePricing) {
        result.pricingHistory = product.pricingHistory;
        result.optimizedPrice = product.optimizedPrice;
      }

      if (options.includeMetadata) {
        result.createdAt = product.createdAt;
        result.updatedAt = product.updatedAt;
        result.metadata = product.metadata;
      }

      return result;
    });

    return JSON.stringify(processedProducts, null, 2);
  }

  private static toCSV(products: Product[], options: CatalogExportOptions): string {
    if (products.length === 0) {
      return '';
    }

    const headers = ['id', 'name', 'description', 'price', 'stockQuantity'];
    
    if (options.includeCategories) {
      headers.push('categories', 'tags');
    }

    if (options.includePricing) {
      headers.push('pricingHistory', 'optimizedPrice');
    }

    if (options.includeMetadata) {
      headers.push('createdAt', 'updatedAt', 'metadata');
    }

    const rows = [headers.join(',')];

    products.forEach(product => {
      const row: string[] = [
        product.id.toString(),
        `"${product.name}"`,
        `"${product.description}"`,
        product.price.toString(),
        product.stockQuantity.toString(),
      ];

      if (options.includeCategories) {
        row.push(
          `"${product.categories?.join(';') || ''}"`,
          `"${product.tags?.join(';') || ''}"`
        );
      }

      if (options.includePricing) {
        row.push(
          `"${JSON.stringify(product.pricingHistory || [])}"`,
          product.optimizedPrice?.toString() || ''
        );
      }

      if (options.includeMetadata) {
        row.push(
          product.createdAt?.toISOString() || '',
          product.updatedAt?.toISOString() || '',
          `"${JSON.stringify(product.metadata || {})}"`
        );
      }

      rows.push(row.join(','));
    });

    return rows.join('\n');
  }
}