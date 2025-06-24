import { Product } from '../types/product';
import { ProductService } from './product-processing.service';

interface ExportOptions {
  category?: string;
  dateRange?: string[];
}

class CatalogExportService {
  private productService: ProductService;

  constructor() {
    this.productService = new ProductService();
  }

  async exportCatalogAsJSON(options?: ExportOptions): Promise<Product[]> {
    const products = await this.productService.getProducts({
      category: options?.category,
      limit: -1 // Get all products
    });
    
    // Filter by date range if specified
    if (options?.dateRange && options.dateRange.length === 2) {
      const [start, end] = options.dateRange;
      return products.filter(product => {
        const createdAt = new Date(product.createdAt || '').getTime();
        const startDate = new Date(start).getTime();
        const endDate = new Date(end).getTime();
        return createdAt >= startDate && createdAt <= endDate;
      });
    }
    
    return products;
  }

  async exportCatalogAsCSV(options?: ExportOptions): Promise<string> {
    const products = await this.exportCatalogAsJSON(options);
    
    if (products.length === 0) {
      return '';
    }

    // Define CSV headers
    const headers = [
      'ID',
      'Name',
      'Description',
      'Category',
      'Price',
      'Tags',
      'Stock Quantity',
      'Brand',
      'CreatedAt',
      'UpdatedAt'
    ];
    
    // Create CSV header row
    let csv = headers.join(',') + '\n';
    
    // Process each product
    for (const product of products) {
      const row = [
        this.escapeCsvField(product.id),
        this.escapeCsvField(product.name),
        this.escapeCsvField(product.description),
        this.escapeCsvField(product.category),
        product.price.toString(),
        this.escapeCsvField(product.tags?.join('; ') || ''),
        product.stockQuantity.toString(),
        this.escapeCsvField(product.brand || ''),
        this.escapeCsvField(product.createdAt || ''),
        this.escapeCsvField(product.updatedAt || '')
      ];
      
      csv += row.join(',') + '\n';
    }
    
    return csv;
  }
  
  private escapeCsvField(field: string): string {
    if (!field) return '';
    
    // If field contains commas, newlines, or quotes, wrap in quotes and escape inner quotes
    if (field.includes(',') || field.includes('\n') || field.includes('"')) {
      return `"${field.replace(/"/g, '""')}"`;
    }
    
    return field;
  }
}

export { CatalogExportService };
