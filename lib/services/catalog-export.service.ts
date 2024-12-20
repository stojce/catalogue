import { Product } from '../types/product';

export interface CatalogExportOptions {
  format: 'csv' | 'json' | 'excel';
  includePricing?: boolean;
  includeCategories?: boolean;
  includeTags?: boolean;
}

export class CatalogExportService {
  static async exportCatalog(
    products: Product[], 
    options: CatalogExportOptions
  ): Promise<{ data: Buffer | string; filename: string }> {
    const { format, includePricing = true, includeCategories = true, includeTags = true } = options;
    
    switch (format) {
      case 'csv':
        return {
          data: this.generateCSV(products, { includePricing, includeCategories, includeTags }),
          filename: `catalog-${new Date().toISOString().split('T')[0]}.csv`
        };
      case 'json':
        return {
          data: JSON.stringify(this.formatForExport(products, { includePricing, includeCategories, includeTags }), null, 2),
          filename: `catalog-${new Date().toISOString().split('T')[0]}.json`
        };
      case 'excel':
        // For now we'll return CSV as excel since Excel can open CSVs
        return {
          data: this.generateCSV(products, { includePricing, includeCategories, includeTags }),
          filename: `catalog-${new Date().toISOString().split('T')[0]}.xlsx`
        };
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  private static generateCSV(
    products: Product[], 
    options: { includePricing: boolean; includeCategories: boolean; includeTags: boolean }
  ): string {
    const headers = ['ID', 'Name', 'Description', 'SKU'];
    
    if (options.includePricing) {
      headers.push('Price', 'CompareAtPrice');
    }
    
    if (options.includeCategories) {
      headers.push('Category', 'Subcategory');
    }
    
    if (options.includeTags) {
      headers.push('Tags');
    }
    
    headers.push('Inventory Count', 'Status', 'CreatedAt', 'UpdatedAt');
    
    const rows = [headers.join(',')];
    
    for (const product of products) {
      const row: string[] = [
        product.id,
        this.escapeCSVField(product.name),
        this.escapeCSVField(product.description || ''),
        product.sku
      ];
      
      if (options.includePricing) {
        row.push(
          product.price ? product.price.toString() : '',
          product.compareAtPrice ? product.compareAtPrice.toString() : ''
        );
      }
      
      if (options.includeCategories) {
        row.push(
          product.category || '',
          product.subcategory || ''
        );
      }
      
      if (options.includeTags) {
        row.push(product.tags ? product.tags.join('|') : '');
      }
      
      row.push(
        product.inventoryCount.toString(),
        product.status,
        product.createdAt.toISOString(),
        product.updatedAt.toISOString()
      );
      
      rows.push(row.join(','));
    }
    
    return rows.join('\n');
  }

  private static escapeCSVField(field: string): string {
    if (field.includes(',') || field.includes('\n') || field.includes('"')) {
      return `"${field.replace(/"/g, '""')}"`;
    }
    return field;
  }

  private static formatForExport(
    products: Product[], 
    options: { includePricing: boolean; includeCategories: boolean; includeTags: boolean }
  ): any[] {
    return products.map(product => {
      const formattedProduct: any = {
        id: product.id,
        name: product.name,
        description: product.description,
        sku: product.sku,
        inventoryCount: product.inventoryCount,
        status: product.status,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      };
      
      if (options.includePricing) {
        formattedProduct.price = product.price;
        formattedProduct.compareAtPrice = product.compareAtPrice;
      }
      
      if (options.includeCategories) {
        formattedProduct.category = product.category;
        formattedProduct.subcategory = product.subcategory;
      }
      
      if (options.includeTags) {
        formattedProduct.tags = product.tags;
      }
      
      return formattedProduct;
    });
  }
}