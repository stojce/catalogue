import { Product } from '../types/product';

export interface CatalogExportOptions {
  format: 'json' | 'csv' | 'xml' | 'pdf';
  includeImages?: boolean;
  includePricing?: boolean;
  includeCategories?: boolean;
}

export class CatalogExportService {
  async exportProducts(
    products: Product[], 
    options: CatalogExportOptions
  ): Promise<Buffer> {
    switch (options.format) {
      case 'json':
        return this.exportToJson(products, options);
      case 'csv':
        return this.exportToCsv(products, options);
      case 'xml':
        return this.exportToXml(products, options);
      case 'pdf':
        return this.exportToPdf(products, options);
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  private async exportToJson(
    products: Product[], 
    options: CatalogExportOptions
  ): Promise<Buffer> {
    const filteredProducts = this.filterProductFields(products, options);
    const jsonContent = JSON.stringify(filteredProducts, null, 2);
    return Buffer.from(jsonContent);
  }

  private async exportToCsv(
    products: Product[], 
    options: CatalogExportOptions
  ): Promise<Buffer> {
    if (products.length === 0) {
      return Buffer.from('');
    }

    const filteredProducts = this.filterProductFields(products, options);
    const headers = Object.keys(filteredProducts[0]).join(',');
    const rows = filteredProducts.map(product => 
      Object.values(product).map(field => `
${field}`.replace(/\n/g, '').replace(/,/g, ';')).join(',')
    ).join('\n');

    const csvContent = `${headers}\n${rows}`;
    return Buffer.from(csvContent);
  }

  private async exportToXml(
    products: Product[], 
    options: CatalogExportOptions
  ): Promise<Buffer> {
    const filteredProducts = this.filterProductFields(products, options);
    let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n<catalog>\n';
    
    filteredProducts.forEach(product => {
      xmlContent += '  <product>\n';
      Object.entries(product).forEach(([key, value]) => {
        xmlContent += `    <${key}>${this.escapeXml(String(value))}</${key}>\n`;
      });
      xmlContent += '  </product>\n';
    });
    
    xmlContent += '</catalog>';
    return Buffer.from(xmlContent);
  }

  private async exportToPdf(
    products: Product[], 
    options: CatalogExportOptions
  ): Promise<Buffer> {
    // Placeholder for PDF generation - would use a library like pdf-lib
    // In a real implementation, this would generate actual PDF content
    const filteredProducts = this.filterProductFields(products, options);
    const pdfContent = `Catalog Export - ${filteredProducts.length} products`;
    return Buffer.from(pdfContent);
  }

  private filterProductFields(
    products: Product[], 
    options: CatalogExportOptions
  ): Partial<Product>[] {
    return products.map(product => {
      const filteredProduct: Partial<Product> = {};
      
      Object.entries(product).forEach(([key, value]) => {
        if (this.shouldIncludeField(key, options)) {
          (filteredProduct as any)[key] = value;
        }
      });
      
      return filteredProduct;
    });
  }

  private shouldIncludeField(key: string, options: CatalogExportOptions): boolean {
    if (key === 'image' && !options.includeImages) return false;
    if ((key === 'price' || key === 'compareAtPrice') && !options.includePricing) return false;
    if (key === 'categories' && !options.includeCategories) return false;
    return true;
  }

  private escapeXml(unsafe: string): string {
    return unsafe.replace(/[<>&'\"]/g, (c) => {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\"': return '&quot;';
        case "'": return '&apos;';
        default: return c;
      }
    });
  }
}
