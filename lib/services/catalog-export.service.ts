import { Product } from '../types/product';

export interface CatalogExportOptions {
  format: 'csv' | 'json' | 'excel';
  includeImages?: boolean;
  includePricing?: boolean;
  includeCategories?: boolean;
}

export class CatalogExportService {
  static async exportCatalog(
    products: Product[],
    options: CatalogExportOptions
  ): Promise<string> {
    switch (options.format) {
      case 'csv':
        return this.exportToCSV(products, options);
      case 'json':
        return this.exportToJSON(products, options);
      case 'excel':
        throw new Error('Excel export not yet implemented');
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  private static exportToCSV(
    products: Product[],
    options: CatalogExportOptions
  ): string {
    const headers = ['ID', 'Name', 'Description'];
    
    if (options.includePricing) {
      headers.push('Price', 'Compare At Price');
    }
    
    if (options.includeCategories) {
      headers.push('Category', 'Tags');
    }
    
    if (options.includeImages) {
      headers.push('Image URL');
    }

    const rows = [headers.join(',')];

    for (const product of products) {
      const row: string[] = [
        product.id.toString(),
        this.escapeCsvField(product.name),
        this.escapeCsvField(product.description || ''),
      ];

      if (options.includePricing) {
        row.push(
          product.price.toString(),
          product.compareAtPrice?.toString() || ''
        );
      }

      if (options.includeCategories) {
        row.push(
          product.category || '',
          product.tags?.join('|') || ''
        );
      }

      if (options.includeImages) {
        row.push(product.imageUrl || '');
      }

      rows.push(row.join(','));
    }

    return rows.join('\n');
  }

  private static exportToJSON(
    products: Product[],
    options: CatalogExportOptions
  ): string {
    // Apply filters based on options
    const filteredProducts = products.map(product => {
      const result: Partial<Product> = {
        id: product.id,
        name: product.name,
        description: product.description,
      };

      if (options.includePricing) {
        result.price = product.price;
        result.compareAtPrice = product.compareAtPrice;
      }

      if (options.includeCategories) {
        result.category = product.category;
        result.tags = product.tags;
      }

      if (options.includeImages) {
        result.imageUrl = product.imageUrl;
      }

      return result;
    });

    return JSON.stringify(filteredProducts, null, 2);
  }

  private static escapeCsvField(field: string): string {
    if (field.includes(',') || field.includes('\n') || field.includes('"')) {
      return `"${field.replace(/"/g, '""')}"`;
    }
    return field;
  }
}
