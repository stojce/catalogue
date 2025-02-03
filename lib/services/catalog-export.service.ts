import fs from 'fs/promises';
import path from 'path';
import { Product } from '../types/product';
import { getProducts } from './product-processing.service';

interface ExportOptions {
  format: 'json' | 'csv' | 'xml';
  category?: string;
}

class CatalogExportService {
  async exportAll(format: string): Promise<any> {
    const products = await getProducts();
    return this.formatData(products, format);
  }

  async exportByCategory(category: string, format: string): Promise<any> {
    const products = await getProducts();
    const filteredProducts = products.filter(
      product => product.category.toLowerCase() === category.toLowerCase()
    );
    
    return this.formatData(filteredProducts, format);
  }

  private formatData(products: Product[], format: string): any {
    switch (format.toLowerCase()) {
      case 'csv':
        return this.toCSV(products);
      case 'xml':
        return this.toXML(products);
      case 'json':
      default:
        return products;
    }
  }

  private toCSV(products: Product[]): string {
    if (products.length === 0) return '';
    
    const headers = Object.keys(products[0]);
    const csvRows = [
      headers.join(','),
      ...products.map(product => {
        const values = headers.map(header => {
          const value = product[header as keyof Product];
          if (typeof value === 'object' && value !== null) {
            return `"${JSON.stringify(value)}"`;
          }
          return `"${String(value).replace(/"/g, '""')}"`;
        });
        return values.join(',');
      })
    ];
    
    return csvRows.join('\n');
  }

  private toXML(products: Product[]): string {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<catalog>\n';
    
    products.forEach(product => {
      xml += '  <product>\n';
      Object.entries(product).forEach(([key, value]) => {
        if (typeof value === 'object' && value !== null) {
          xml += `    <${key}>${JSON.stringify(value)}</${key}>\n`;
        } else {
          xml += `    <${key}>${value}</${key}>\n`;
        }
      });
      xml += '  </product>\n';
    });
    
    xml += '</catalog>';
    return xml;
  }
}

export { CatalogExportService };
