import type { NextApiRequest, NextApiResponse } from 'next';
import { CatalogExportService } from '../../../lib/services/catalog-export.service';
import { ProductService } from '../../../lib/services/product-processing.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { format, filters, options } = req.body;

    // Get all products or apply filters
    let products = await ProductService.getAllProducts();
    
    if (filters) {
      if (filters.category) {
        products = products.filter(p => p.category === filters.category);
      }
      if (filters.tag) {
        products = products.filter(p => 
          p.tags && p.tags.includes(filters.tag)
        );
      }
      if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        products = products.filter(p => {
          const price = p.price;
          if (filters.minPrice !== undefined && price < filters.minPrice) return false;
          if (filters.maxPrice !== undefined && price > filters.maxPrice) return false;
          return true;
        });
      }
    }

    const exportOptions = {
      format: format || 'json',
      includeImages: options?.includeImages || false,
      includePricing: options?.includePricing || true,
      includeCategories: options?.includeCategories || true,
    };

    const exportedData = await CatalogExportService.exportCatalog(
      products,
      exportOptions
    );

    let contentType;
    let filename;
    
    switch (exportOptions.format) {
      case 'csv':
        contentType = 'text/csv';
        filename = 'catalog.csv';
        break;
      case 'json':
        contentType = 'application/json';
        filename = 'catalog.json';
        break;
      default:
        contentType = 'application/octet-stream';
        filename = 'catalog.dat';
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    res.send(exportedData);
  } catch (error) {
    console.error('Catalog export error:', error);
    res.status(500).json({ error: 'Failed to export catalog' });
  }
}
