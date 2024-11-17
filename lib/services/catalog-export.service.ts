import { Product } from '../types/product';

export interface CatalogExportOptions {
  format: 'json' | 'csv' | 'xml' | 'pdf';
  includePricing?: boolean;
  includeMetadata?: boolean;
  filters?: {
    category?: string;
    tags?: string[];
    priceRange?: { min: number; max: number };
  };
}

export class CatalogExportService {
  static async exportProducts(
    products: Product[],
    options: CatalogExportOptions
  ): Promise<Blob> {
    const filteredProducts = this.applyFilters(products, options.filters);
    
    switch (options.format) {
      case 'json':
        return this.exportToJson(filteredProducts, options);
      case 'csv':
        return this.exportToCsv(filteredProducts, options);
      case 'xml':
        return this.exportToXml(filteredProducts, options);
      case 'pdf':
        return this.exportToPdf(filteredProducts, options);
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  private static applyFilters(
    products: Product[],
    filters?: CatalogExportOptions['filters']
  ): Product[] {
    if (!filters) return products;
    
    return products.filter(product => {
      if (filters.category && product.category !== filters.category) {
        return false;
      }
      
      if (filters.tags && filters.tags.length > 0) {
        const hasMatchingTag = filters.tags.some(tag => 
          product.tags?.includes(tag)
        );
        if (!hasMatchingTag) return false;
      }
      
      if (filters.priceRange) {
        if (
          product.price < filters.priceRange.min || 
          product.price > filters.priceRange.max
        ) {
          return false;
        }
      }
      
      return true;
    });
  }

  private static async exportToJson(
    products: Product[],
    options: CatalogExportOptions
  ): Promise<Blob> {
    const processedProducts = products.map(p => ({
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      tags: p.tags,
      images: p.images,
      ...(options.includePricing && { price: p.price }),
      ...(options.includeMetadata && { metadata: p.metadata }),
    }));
    
    const jsonString = JSON.stringify(processedProducts, null, 2);
    return new Blob([jsonString], { type: 'application/json' });
  }

  private static async exportToCsv(
    products: Product[],
    options: CatalogExportOptions
  ): Promise<Blob> {
    // Build CSV header
    let headers = ['ID', 'Name', 'Description', 'Category'];
    if (options.includePricing) headers.push('Price');
    if (options.includeMetadata) headers.push('Metadata');
    
    const csvRows = [headers.join(',')];
    
    for (const product of products) {
      const row = [
        this.escapeCsvValue(product.id),
        this.escapeCsvValue(product.name),
        this.escapeCsvValue(product.description),
        this.escapeCsvValue(product.category),
      ];
      
      if (options.includePricing) {
        row.push(this.escapeCsvValue(String(product.price)));
      }
      
      if (options.includeMetadata) {
        row.push(this.escapeCsvValue(JSON.stringify(product.metadata)));
      }
      
      csvRows.push(row.join(','));
    }
    
    return new Blob([csvRows.join('\n')], { type: 'text/csv' });
  }

  private static escapeCsvValue(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  private static async exportToXml(
    products: Product[],
    options: CatalogExportOptions
  ): Promise<Blob> {
    let xmlString = '<?xml version="1.0" encoding="UTF-8"?>\n<catalog>\n';
    
    for (const product of products) {
      xmlString += '  <product>\n';
      xmlString += `    <id>${this.escapeXmlValue(product.id)}</id>\n`;
      xmlString += `    <name>${this.escapeXmlValue(product.name)}</name>\n`;
      xmlString += `    <description>${this.escapeXmlValue(product.description)}</description>\n`;
      xmlString += `    <category>${this.escapeXmlValue(product.category)}</category>\n`;
      
      if (options.includePricing) {
        xmlString += `    <price>${product.price}</price>\n`;
      }
      
      if (options.includeMetadata && product.metadata) {
        xmlString += `    <metadata>${JSON.stringify(product.metadata)}</metadata>\n`;
      }
      
      xmlString += '  </product>\n';
    }
    
    xmlString += '</catalog>';
    return new Blob([xmlString], { type: 'application/xml' });
  }

  private static escapeXmlValue(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  private static async exportToPdf(
    products: Product[],
    options: CatalogExportOptions
  ): Promise<Blob> {
    // This would require a PDF library like jsPDF or Puppeteer
    // For now, we'll return a placeholder implementation
    const pdfContent = `Catalog Export\n${products.length} Products\n\n` + 
      products.map(p => `${p.name} - $${p.price}`).join('\n');
      
    return new Blob([pdfContent], { type: 'application/pdf' });
  }
}